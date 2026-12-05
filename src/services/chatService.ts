import type { ChatMessage } from '../types';
import { apiRequest, getWebSocketUrl, normalizeTimestamp } from './apiClient';

function normalizeMessage(m: ChatMessage): ChatMessage {
  return {
    ...m,
    id: String(m.id),
    senderId: String(m.senderId),
    receiverId: String(m.receiverId),
    createdAt: normalizeTimestamp(m.createdAt),
    read: Boolean(m.read),
  };
}

export const chatService = {
  async getAllMessagesForUser(_userId: string): Promise<ChatMessage[]> {
    const res = await apiRequest<{ messages: ChatMessage[] }>('/messages');
    return res.messages
      .map(normalizeMessage)
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  },

  async sendMessage(
    _senderId: string,
    receiverId: string,
    content: string
  ): Promise<ChatMessage> {
    const trimmed = content.trim();
    if (!trimmed) {
      throw new Error('Message cannot be empty.');
    }

    const res = await apiRequest<{ message: ChatMessage }>('/messages', {
      method: 'POST',
      body: JSON.stringify({
        receiverId,
        content: trimmed,
        createdAt: new Date().toISOString(),
      }),
    });
    return normalizeMessage(res.message);
  },

  async markConversationRead(_currentUserId: string, partnerId: string): Promise<void> {
    await apiRequest<{ message: string }>(`/messages/read/${partnerId}`, {
      method: 'PATCH',
    });
  },

  connectWebSocket(onMessageReceived: () => void): () => void {
    const wsUrl = getWebSocketUrl();
    if (!wsUrl) {
      return () => {};
    }

    try {
      const socket = new WebSocket(wsUrl);
      socket.onmessage = () => {
        onMessageReceived();
      };
      return () => {
        socket.close();
      };
    } catch {
      return () => {};
    }
  },
};
