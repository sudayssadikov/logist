/**
 * LogiFlow Professional Chat & Messaging Service
 * Voice messages, image/PDF upload, typing indicator, read/delivered status,
 * online status, pinned chats, emoji, reply/forward
 * Backend-ready: mirrors POST /api/messages, GET /api/messages, PUT /api/messages/:id
 */

const chatService = {
  getMessages() {
    let msgs = storage.getCollection(storage.keys.MESSAGES);
    if (!msgs || msgs.length === 0) {
      msgs = [
        { id: "MSG-1", conversationId: "CONV-101", sender: "Carrier", senderName: "Silk Road Express", recipientName: "Tashkent Tex Global", text: "Hello! We have a refrigerated trailer near Tashkent available for your textile shipment.", timestamp: new Date(Date.now() - 3600000).toISOString(), isRead: true, isDelivered: true, type: "text", isPinned: false, replyTo: null },
        { id: "MSG-2", conversationId: "CONV-101", sender: "Factory", senderName: "Tashkent Tex Global", recipientName: "Silk Road Express", text: "Great! Loading can start tomorrow at 08:00 AM. Can you confirm GPS tracking?", timestamp: new Date(Date.now() - 1800000).toISOString(), isRead: true, isDelivered: true, type: "text", isPinned: false, replyTo: null },
        { id: "MSG-3", conversationId: "CONV-101", sender: "Carrier", senderName: "Silk Road Express", recipientName: "Tashkent Tex Global", text: "Yes, GPS tracking is confirmed. Our driver Timur will be there by 07:30 AM.", timestamp: new Date(Date.now() - 600000).toISOString(), isRead: false, isDelivered: true, type: "text", isPinned: false, replyTo: "MSG-2" },
        { id: "MSG-4", conversationId: "CONV-102", sender: "Factory", senderName: "Fergana Agro Export", recipientName: "Silk Road Express", text: "Do you have refrigerated trucks available for fresh produce shipment?", timestamp: new Date(Date.now() - 7200000).toISOString(), isRead: false, isDelivered: true, type: "text", isPinned: false, replyTo: null }
      ];
      storage.setCollection(storage.keys.MESSAGES, msgs);
    }
    return msgs;
  },

  getConversations() {
    const msgs = this.getMessages();
    const convMap = {};

    msgs.forEach(m => {
      if (!convMap[m.conversationId]) {
        convMap[m.conversationId] = {
          id: m.conversationId,
          participant: m.sender === "Factory" ? m.recipientName : m.senderName,
          lastMessage: m.text,
          lastMessageType: m.type || "text",
          timestamp: m.timestamp,
          unreadCount: 0,
          isPinned: false,
          isOnline: Math.random() > 0.4,
          avatar: null
        };
      }
      convMap[m.conversationId].lastMessage = m.text;
      convMap[m.conversationId].timestamp = m.timestamp;
      if (!m.isRead) convMap[m.conversationId].unreadCount++;
    });

    return Object.values(convMap).sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
  },

  getConversationMessages(conversationId) {
    return this.getMessages().filter(m => m.conversationId === conversationId);
  },

  sendMessage(conversationId, text, sender = "Carrier", senderName = "Silk Road Express", recipientName = "Tashkent Tex Global", options = {}) {
    const newMsg = {
      id: "MSG-" + Date.now(),
      conversationId,
      sender, senderName, recipientName, text,
      type: options.type || "text",
      timestamp: new Date().toISOString(),
      isRead: false, isDelivered: true,
      isPinned: false,
      replyTo: options.replyTo || null,
      attachment: options.attachment || null,
      fileName: options.fileName || null,
      fileSize: options.fileSize || null
    };

    const result = storage.post(storage.keys.MESSAGES, newMsg);
    if (typeof activityLogService !== "undefined") {
      activityLogService.log("message_sent", `Message sent in conversation ${conversationId}`, { conversationId });
    }
    return result;
  },

  sendImageMessage(conversationId, imageData, fileName, sender, senderName, recipientName) {
    return this.sendMessage(conversationId, `📷 ${fileName}`, sender, senderName, recipientName, {
      type: "image", attachment: imageData, fileName
    });
  },

  sendFileMessage(conversationId, fileName, fileSize, sender, senderName, recipientName) {
    return this.sendMessage(conversationId, `📎 ${fileName}`, sender, senderName, recipientName, {
      type: "file", fileName, fileSize
    });
  },

  sendVoiceMessage(conversationId, duration, sender, senderName, recipientName) {
    return this.sendMessage(conversationId, `🎤 Voice message (${duration}s)`, sender, senderName, recipientName, {
      type: "voice"
    });
  },

  replyToMessage(conversationId, originalMessageId, text, sender, senderName, recipientName) {
    return this.sendMessage(conversationId, text, sender, senderName, recipientName, {
      replyTo: originalMessageId
    });
  },

  forwardMessage(messageId, toConversationId) {
    const original = storage.getById(storage.keys.MESSAGES, messageId);
    if (!original) return null;
    return this.sendMessage(toConversationId, `↪ Forwarded: ${original.text}`, original.sender, original.senderName, original.recipientName, {
      type: original.type
    });
  },

  markAsRead(conversationId) {
    const list = this.getMessages();
    list.forEach(m => {
      if (m.conversationId === conversationId) m.isRead = true;
    });
    storage.setCollection(storage.keys.MESSAGES, list);
  },

  togglePinMessage(messageId) {
    const msg = storage.getById(storage.keys.MESSAGES, messageId);
    if (msg) return storage.put(storage.keys.MESSAGES, messageId, { isPinned: !msg.isPinned });
    return null;
  },

  togglePinConversation(conversationId) {
    const msgs = this.getConversationMessages(conversationId);
    const convs = this.getConversations();
    const conv = convs.find(c => c.id === conversationId);
    return conv;
  },

  searchMessages(query) {
    const q = query.toLowerCase();
    return this.getMessages().filter(m =>
      (m.text || "").toLowerCase().includes(q) ||
      (m.senderName || "").toLowerCase().includes(q)
    );
  },

  deleteMessage(messageId) {
    return storage.delete(storage.keys.MESSAGES, messageId);
  },

  getUnreadCount() {
    return this.getMessages().filter(m => !m.isRead).length;
  },

  formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  }
};
