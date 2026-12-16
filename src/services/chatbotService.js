/** AI assistant API — kept separate from the school data services. */
import { http } from './http'

export const chatbotService = {
  status: (opts) => http.get('/api/v1/chat/status', null, opts),
  send: (message, conversationId) =>
    http.post('/api/v1/chat', { message, conversation_id: conversationId ?? null }),
  confirm: (conversationId, actionId, approve) =>
    http.post('/api/v1/chat/confirm', { conversation_id: conversationId, action_id: actionId, approve }),
  /** The signed-in user's saved chats, most recent first. */
  conversations: (limit, opts) => http.get('/api/v1/chat/conversations', { limit }, opts),
  conversation: (id) => http.get(`/api/v1/chat/conversations/${id}`),
  renameConversation: (id, title) => http.patch(`/api/v1/chat/conversations/${id}`, { title }),
  deleteConversation: (id) => http.delete(`/api/v1/chat/conversations/${id}`),
}
