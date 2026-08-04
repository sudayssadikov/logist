/**
 * LogiFlow Enterprise Notification Center Service
 * Priority levels, categories, search, archive, pin, delete
 * Backend-ready: mirrors GET /api/notifications, PUT /api/notifications/:id
 */

const notificationService = {
  getNotifications() {
    let list = storage.getCollection(storage.keys.NOTIFICATIONS);
    if (!list || list.length === 0) {
      list = [
        { id: "NOTIF-1", title: "New Bid Received", message: "Silk Road Express submitted a bid of $1,250 on load FRG-1001.", category: "offers", priority: "high", timestamp: new Date(Date.now() - 900000).toISOString(), isRead: false, isPinned: false, isArchived: false },
        { id: "NOTIF-2", title: "Freight Status Updated", message: "Load FRG-1002 status changed to In Transit.", category: "freight", priority: "medium", timestamp: new Date(Date.now() - 3600000).toISOString(), isRead: false, isPinned: false, isArchived: false },
        { id: "NOTIF-3", title: "Smart Match Alert", message: "3 new high score (96% Match) freights posted near Tashkent.", category: "freight", priority: "low", timestamp: new Date(Date.now() - 7200000).toISOString(), isRead: true, isPinned: false, isArchived: false },
        { id: "NOTIF-4", title: "Payment Received", message: "$1,250 payment credited for freight FRG-1001.", category: "payments", priority: "high", timestamp: new Date(Date.now() - 10800000).toISOString(), isRead: false, isPinned: false, isArchived: false },
        { id: "NOTIF-5", title: "New Review", message: "Jasur Tursunov rated you 5 stars.", category: "reviews", priority: "low", timestamp: new Date(Date.now() - 14400000).toISOString(), isRead: true, isPinned: false, isArchived: false },
        { id: "NOTIF-6", title: "New Message", message: "Silk Road Express: 'We can pick up tomorrow morning!'", category: "messages", priority: "medium", timestamp: new Date(Date.now() - 18000000).toISOString(), isRead: false, isPinned: false, isArchived: false },
        { id: "NOTIF-7", title: "System Update", message: "Platform maintenance completed. All services are operational.", category: "system", priority: "low", timestamp: new Date(Date.now() - 86400000).toISOString(), isRead: true, isPinned: false, isArchived: false }
      ];
      storage.setCollection(storage.keys.NOTIFICATIONS, list);
    }
    return list;
  },

  getActiveNotifications() {
    return this.getNotifications().filter(n => !n.isArchived);
  },

  getUnreadCount() {
    return this.getActiveNotifications().filter(n => !n.isRead).length;
  },

  addNotification(title, message, category = "system", priority = "medium") {
    const item = {
      id: "NOTIF-" + Date.now(),
      title, message, category, priority,
      timestamp: new Date().toISOString(),
      isRead: false, isPinned: false, isArchived: false
    };
    return storage.post(storage.keys.NOTIFICATIONS, item);
  },

  markAsRead(id) {
    return storage.put(storage.keys.NOTIFICATIONS, id, { isRead: true });
  },

  markAsUnread(id) {
    return storage.put(storage.keys.NOTIFICATIONS, id, { isRead: false });
  },

  markAllAsRead() {
    const list = this.getNotifications();
    list.forEach(n => n.isRead = true);
    storage.setCollection(storage.keys.NOTIFICATIONS, list);
  },

  togglePin(id) {
    const n = storage.getById(storage.keys.NOTIFICATIONS, id);
    if (n) return storage.put(storage.keys.NOTIFICATIONS, id, { isPinned: !n.isPinned });
    return null;
  },

  archiveNotification(id) {
    return storage.put(storage.keys.NOTIFICATIONS, id, { isArchived: true });
  },

  unarchiveNotification(id) {
    return storage.put(storage.keys.NOTIFICATIONS, id, { isArchived: false });
  },

  getArchivedNotifications() {
    return this.getNotifications().filter(n => n.isArchived);
  },

  deleteNotification(id) {
    return storage.delete(storage.keys.NOTIFICATIONS, id);
  },

  searchNotifications(query) {
    const q = query.toLowerCase();
    return this.getActiveNotifications().filter(n =>
      (n.title || "").toLowerCase().includes(q) ||
      (n.message || "").toLowerCase().includes(q)
    );
  },

  getByCategory(category) {
    return this.getActiveNotifications().filter(n => n.category === category);
  },

  getByPriority(priority) {
    return this.getActiveNotifications().filter(n => n.priority === priority);
  },

  getPinnedNotifications() {
    return this.getActiveNotifications().filter(n => n.isPinned);
  },

  getCategoryIcon(category) {
    const icons = {
      messages: "fa-envelope text-blue-400",
      offers: "fa-hand-holding-dollar text-emerald-400",
      payments: "fa-credit-card text-indigo-400",
      system: "fa-gear text-slate-400",
      reviews: "fa-star text-amber-400",
      freight: "fa-boxes-stacked text-blue-400"
    };
    return icons[category] || "fa-bell text-slate-400";
  },

  getPriorityBadge(priority) {
    const badges = {
      high: { label: "High", class: "bg-rose-500/20 text-rose-400 border-rose-500/30" },
      medium: { label: "Medium", class: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
      low: { label: "Low", class: "bg-slate-500/20 text-slate-400 border-slate-500/30" }
    };
    return badges[priority] || badges.low;
  },

  getCategories() {
    return ["messages", "offers", "payments", "system", "reviews", "freight"];
  }
};
