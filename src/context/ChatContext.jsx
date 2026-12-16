import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useDataVersion } from '@/context/DataVersionContext'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { chatbotService } from '@/services/chatbotService'

/**
 * Global chatbot state: lives above the router so the conversation survives
 * navigation. Each user/role has its own conversation (the backend enforces
 * the same), persisted for the browser session.
 */
const ChatContext = createContext(null)
const EMPTY = { conversationId: null, messages: [], actions: {} }
const storageKey = (s) => (s.signedIn ? `school.chat.${s.role}:${s.userId}` : 'school.chat.none')
const uid = () => crypto.randomUUID()

function load(key) {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(key)) }
  } catch {
    return EMPTY
  }
}

export function ChatProvider({ children }) {
  const session = useSession()
  const { bump } = useDataVersion()
  const toast = useToast()
  const key = storageKey(session)
  const [open, setOpen] = useState(false)
  const [chat, setChat] = useState(() => load(key))
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState(null)
  const keyRef = useRef(key)

  // Save under the key the conversation belongs to. Runs before the switch below, so a
  // conversation is never written under the next user's key when the user changes.
  useEffect(() => {
    if (keyRef.current === key && session.signedIn) sessionStorage.setItem(key, JSON.stringify(chat))
  }, [key, chat, session.signedIn])

  // Switch conversation when the signed-in user changes (sign-out clears them: SessionContext).
  useEffect(() => {
    if (keyRef.current !== key) {
      keyRef.current = key
      setChat(load(key))
      setOpen(false)
      setStatus(null)
    }
  }, [key])

  // Provider / model status, fetched when the panel is first opened.
  useEffect(() => {
    if (open && !status) {
      chatbotService.status().then(setStatus).catch(() => setStatus({ configured: false, unreachable: true }))
    }
  }, [open, status])

  const send = useCallback(
    async (text, { retryOf } = {}) => {
      const message = text.trim()
      if (!message || sending) return
      setSending(true)
      setChat((c) => ({
        ...c,
        messages: [
          ...c.messages.filter((m) => m.id !== retryOf),
          ...(retryOf ? [] : [{ id: uid(), role: 'user', content: message }]),
        ],
      }))
      const attempt = (conversationId) => chatbotService.send(message, conversationId)
      try {
        let res
        try {
          res = await attempt(chat.conversationId)
        } catch (err) {
          // Conversation expired on the server (e.g. restart): start a new one.
          if (err.status === 404 && chat.conversationId) res = await attempt(null)
          else throw err
        }
        setChat((c) => {
          const known = new Set(Object.keys(c.actions))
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
            if (!known.has(a.action_id)) fresh.push(a.action_id)
            actions[a.action_id] = { ...actions[a.action_id], ...a, state: actions[a.action_id]?.state ?? 'pending' }
          }
          return {
            conversationId: res.conversation_id,
            actions,
            messages: [
              ...c.messages,
              { id: uid(), role: 'assistant', content: res.reply, tools: res.tools_used, actionIds: fresh },
            ],
          }
        })
      } catch (err) {
        setChat((c) => ({
          ...c,
          messages: [...c.messages, { id: uid(), role: 'assistant', error: err.message, code: err.code, retryText: message }],
        }))
      } finally {
        setSending(false)
      }
    },
    [chat.conversationId, sending],
  )

  const retry = useCallback((msg) => send(msg.retryText, { retryOf: msg.id }), [send])

  const decide = useCallback(
    async (actionId, approve) => {
      const setAction = (patch) =>
        setChat((c) => ({ ...c, actions: { ...c.actions, [actionId]: { ...c.actions[actionId], ...patch } } }))
      setAction({ busy: true })
      try {
        const res = await chatbotService.confirm(chat.conversationId, actionId, approve)
        setAction({ busy: false, state: res.status, resultMessage: res.message })
        if (res.status === 'executed') {
          bump()
          toast.success('Change saved', res.message.replace(/^Done: /, ''))
        } else if (res.status === 'failed') {
          toast.error('Change not saved', res.message)
        }
      } catch (err) {
        const expired = err.status === 409 || err.status === 404
        setAction({ busy: false, state: expired ? 'expired' : 'pending', resultMessage: err.message })
        if (!expired) toast.error('Could not confirm', err.message)
      }
    },
    [chat.conversationId, bump, toast],
  )

  const clear = useCallback(() => {
    if (chat.conversationId) chatbotService.deleteConversation(chat.conversationId).catch(() => {})
    setChat(EMPTY)
  }, [chat.conversationId])

  const pendingCount = Object.values(chat.actions).filter((a) => a.state === 'pending').length

  const value = useMemo(
    () => ({ open, setOpen, ...chat, sending, status, send, retry, decide, clear, pendingCount }),
    [open, chat, sending, status, send, retry, decide, clear, pendingCount],
  )
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used inside ChatProvider')
  return ctx
}
