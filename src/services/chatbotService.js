/** AI assistant API — kept separate from the school data services. */
import { http } from './http'

export const chatbotService = {
  status: (opts) => http.get('/api/v1/chat/status', null, opts),
  send: (message, conversationId) =>
    http.post('/api/v1/chat', { message, conversation_id: conversationId ?? null }),
  confirm: (conversationId, actionId, approve) =>
    http.post('/api/v1/chat/confirm', { conversation_id: conversationId, action_id: actionId, approve }),
  conversation: (id) => http.get(`/api/v1/chat/conversations/${id}`),
  deleteConversation: (id) => http.delete(`/api/v1/chat/conversations/${id}`),
}
