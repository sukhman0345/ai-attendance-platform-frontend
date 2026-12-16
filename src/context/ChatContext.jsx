import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useDataVersion } from '@/context/DataVersionContext'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { chatbotService } from '@/services/chatbotService'

/**
 * Global chatbot state: lives above the router so conversations survive navigation.
 *
 * The backend stores every conversation under its own ID. Here each one that was opened is
 * kept separately in `chats`, so a reply always lands in the conversation it belongs to,
 * even when the user has switched to another one meanwhile. Only the ID of the current
 * conversation is remembered in the browser; its messages are loaded from the backend.
 */
const ChatContext = createContext(null)
const storageKey = (s) => (s.signedIn ? `school.chat.${s.role}:${s.userId}` : 'school.chat.none')
const uid = () => crypto.randomUUID()
const newChat = (patch) => ({
  key: uid(), conversationId: null, messages: [], actions: {}, sending: false, loading: false, loadError: null, ...patch,
})

function initialState(storage) {
  let conversationId = null
  try {
    conversationId = JSON.parse(sessionStorage.getItem(storage))?.conversationId ?? null
  } catch {
    // ignore unreadable storage
  }
  const chat = newChat({ conversationId, loading: Boolean(conversationId) })
  return { storage, activeKey: chat.key, chats: { [chat.key]: chat } }
}

/** The backend's saved conversation in the shape the panel shows. */
function fromServer(view) {
  return {
    conversationId: view.conversation_id,
    messages: view.messages.map((m, i) => ({
      id: `${view.conversation_id}:${i}`, role: m.role, content: m.content, tools: m.tools_used, actionIds: m.action_ids,
    })),
    actions: Object.fromEntries(
      view.actions.map(({ status, message, ...a }) => [a.action_id, { ...a, state: status, resultMessage: message }]),
    ),
  }
}

export function ChatProvider({ children }) {
  const session = useSession()
  const { bump } = useDataVersion()
  const toast = useToast()
  const storage = storageKey(session)
  const [open, setOpen] = useState(false)
  const [state, setState] = useState(() => initialState(storage))
  const [status, setStatus] = useState(null)
  const [historyVersion, setHistoryVersion] = useState(0) // changes when the chat history list is out of date
  const restored = useRef(null)
  const chat = state.chats[state.activeKey]

  /** Change one conversation. Ignored when it is gone (deleted, or another user signed in). */
  const patch = useCallback((key, change) => {
    setState((s) => {
      const current = s.chats[key]
      if (!current) return s
      const next = { ...current, ...(typeof change === 'function' ? change(current) : change) }
      return { ...s, chats: { ...s.chats, [key]: next } }
    })
  }, [])

  const fetchChat = useCallback(
    async (key, conversationId, shown) => {
      try {
        const saved = fromServer(await chatbotService.conversation(conversationId))
        // Not if the user wrote something or pressed a button while it was loading.
        patch(key, (c) => (shown && c.messages !== shown.messages) || c.sending || Object.values(c.actions).some((a) => a.busy)
          ? { loading: false }
          : { ...saved, loading: false, loadError: null })
      } catch (err) {
        if (err.status === 404) patch(key, { ...newChat(), key })
        else patch(key, { loading: false, loadError: err.message })
      }
    },
    [patch],
  )

  // Start again when the signed-in user changes (sign-out also clears the storage: SessionContext).
  useEffect(() => {
    if (state.storage === storage) return
    setState(initialState(storage))
    setOpen(false)
    setStatus(null)
  }, [state.storage, storage])

  // After a page reload: bring back the conversation that was open.
  useEffect(() => {
    if (!session.signedIn || state.storage !== storage || restored.current === storage) return
    restored.current = storage
    if (chat.loading) fetchChat(chat.key, chat.conversationId)
  }, [session.signedIn, state.storage, storage, chat, fetchChat])

  useEffect(() => {
    if (!session.signedIn) restored.current = null
    else if (state.storage === storage) {
      sessionStorage.setItem(storage, JSON.stringify({ conversationId: chat.conversationId }))
    }
  }, [session.signedIn, state.storage, storage, chat.conversationId])

  // Provider / model status, fetched when the panel is first opened.
  useEffect(() => {
    if (open && !status) {
      chatbotService.status().then(setStatus).catch(() => setStatus({ configured: false, unreachable: true }))
    }
  }, [open, status])

  const send = useCallback(
    async (text, { retryOf } = {}) => {
      const message = text.trim()
      const { key, conversationId, sending, loading } = chat
      if (!message || sending || loading) return
      patch(key, (c) => ({
        sending: true,
        messages: [
          ...c.messages.filter((m) => m.id !== retryOf),
          ...(retryOf ? [] : [{ id: uid(), role: 'user', content: message }]),
        ],
      }))
      try {
        const res = await chatbotService.send(message, conversationId)
        patch(key, (c) => {
          const actions = { ...c.actions }
          const fresh = []
          // The server lists every open action; one that is gone was corrected by a newer one, or is too old.
          const open = new Set(res.pending_actions.map((a) => a.action_id))
          for (const a of Object.values(actions)) {
            if (a.state === 'pending' && !a.busy && !open.has(a.action_id)) {
              actions[a.action_id] = { ...a, state: new Date(a.expires_at) < new Date() ? 'expired' : 'replaced' }
            }
          }
          for (const a of res.pending_actions) {
            if (!c.actions[a.action_id]) fresh.push(a.action_id)
            actions[a.action_id] = { ...actions[a.action_id], ...a, state: actions[a.action_id]?.state ?? 'pending' }
          }
          return {
            sending: false,
            conversationId: res.conversation_id,
            actions,
            messages: [
              ...c.messages,
              { id: uid(), role: 'assistant', content: res.reply, tools: res.tools_used, actionIds: fresh },
            ],
          }
        })
        setHistoryVersion((v) => v + 1)
      } catch (err) {
        patch(key, (c) => ({
          sending: false,
          // Deleted somewhere else: trying again starts a new conversation.
          conversationId: err.status === 404 ? null : c.conversationId,
          messages: [...c.messages, { id: uid(), role: 'assistant', error: err.message, code: err.code, retryText: message }],
        }))
      }
    },
    [chat, patch],
  )

  const retry = useCallback((msg) => send(msg.retryText, { retryOf: msg.id }), [send])

  const decide = useCallback(
    async (actionId, approve) => {
      const { key, conversationId } = chat
      const setAction = (change) =>
        patch(key, (c) => ({ actions: { ...c.actions, [actionId]: { ...c.actions[actionId], ...change } } }))
      setAction({ busy: true })
      try {
        const res = await chatbotService.confirm(conversationId, actionId, approve)
        setAction({ busy: false, state: res.status, resultMessage: res.message })
        if (res.status === 'executed') {
          bump()
          toast.success('Change saved', res.message.replace(/^Done: /, ''))
        } else if (res.status === 'failed') {
          toast.error('Change not saved', res.message)
        }
      } catch (err) {
        const closed = err.status === 409 || err.status === 404
        setAction({ busy: false, state: closed ? 'expired' : 'pending', resultMessage: err.message })
        if (err.status === 409) fetchChat(key, conversationId) // show what really happened to it
        if (!closed) toast.error('Could not confirm', err.message)
      }
    },
    [chat, patch, fetchChat, bump, toast],
  )

  /** Start a new conversation. The current one stays in the chat history. */
  const startNew = useCallback(() => {
    const next = newChat()
    setState((s) => ({ ...s, activeKey: next.key, chats: { ...s.chats, [next.key]: next } }))
  }, [])

  /** Continue a conversation from the chat history. */
  const openConversation = useCallback(
    (conversationId) => {
      const known = Object.values(state.chats).find((c) => c.conversationId === conversationId)
      const target = known ?? newChat({ conversationId, loading: true })
      const reload = !known || known.loadError
      setState((s) => ({
        ...s,
        activeKey: target.key,
        chats: { ...s.chats, [target.key]: reload ? { ...target, loading: true, loadError: null } : s.chats[target.key] },
      }))
      // One already opened shows at once; it may have been continued on another device, so check again.
      const hasError = known?.messages.some((m) => m.error)
      if (reload) fetchChat(target.key, conversationId)
      else if (!known.sending && !hasError) fetchChat(target.key, conversationId, known)
    },
    [state.chats, fetchChat],
  )

  const deleteConversation = useCallback(async (conversationId) => {
    await chatbotService.deleteConversation(conversationId).catch((err) => {
      if (err.status !== 404) throw err // already gone is fine
    })
    setState((s) => {
      const chats = Object.fromEntries(Object.entries(s.chats).filter(([, c]) => c.conversationId !== conversationId))
      if (chats[s.activeKey]) return { ...s, chats }
      const next = newChat()
      return { ...s, activeKey: next.key, chats: { ...chats, [next.key]: next } }
    })
  }, [])

  const pendingCount = Object.values(chat.actions).filter((a) => a.state === 'pending').length

  const value = useMemo(
    () => ({
      open, setOpen, ...chat, status, send, retry, decide, startNew, openConversation, deleteConversation, pendingCount,
      historyVersion,
    }),
    [open, chat, status, send, retry, decide, startNew, openConversation, deleteConversation, pendingCount, historyVersion],
  )
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used inside ChatProvider')
  return ctx
}
