/**
 * LogiFlow Activity Log Service
 * Tracks every user action for audit trail and system monitoring
 * Backend-ready: mirrors POST /api/activity-logs, GET /api/activity-logs
 */

const activityLogService = {
  log(action, description, metadata = {}) {
    const user = typeof authService !== "undefined" ? authService.getCurrentUser() : null;
    const entry = {
      id: "LOG-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      action,
      description,
      metadata,
      userId: user ? user.id : "system",
      userName: user ? `${user.firstName} ${user.lastName}` : "System",
      userRole: user ? user.role : "System",
      timestamp: new Date().toISOString(),
      ip: "127.0.0.1"
    };
    storage.post(storage.keys.ACTIVITY_LOGS, entry);
    return entry;
  },

  getLogs(limit = 100) {
    const logs = storage.getCollection(storage.keys.ACTIVITY_LOGS);
    return logs.slice(0, limit);
  },

  getLogsByUser(userId) {
    return storage.getByField(storage.keys.ACTIVITY_LOGS, "userId", userId);
  },

  getLogsByAction(action) {
    return storage.getByField(storage.keys.ACTIVITY_LOGS, "action", action);
  },

  getLogsByDateRange(startDate, endDate) {
    return storage.query(storage.keys.ACTIVITY_LOGS, log => {
      const d = new Date(log.timestamp);
      return d >= new Date(startDate) && d <= new Date(endDate);
    });
  },

  searchLogs(query) {
    const q = query.toLowerCase();
    return storage.query(storage.keys.ACTIVITY_LOGS, log =>
      (log.description || "").toLowerCase().includes(q) ||
      (log.action || "").toLowerCase().includes(q) ||
      (log.userName || "").toLowerCase().includes(q)
    );
  },

  clearLogs() {
    storage.setCollection(storage.keys.ACTIVITY_LOGS, []);
  },

  getActionIcon(action) {
    const icons = {
      user_login: "fa-right-to-bracket text-emerald-400",
      user_logout: "fa-right-from-bracket text-slate-400",
      freight_created: "fa-plus-circle text-blue-400",
      freight_updated: "fa-pen text-amber-400",
      freight_deleted: "fa-trash text-rose-400",
      offer_sent: "fa-hand-holding-dollar text-emerald-400",
      offer_accepted: "fa-check-circle text-emerald-400",
      offer_rejected: "fa-times-circle text-rose-400",
      review_added: "fa-star text-amber-400",
      message_sent: "fa-paper-plane text-blue-400",
      invoice_created: "fa-file-invoice text-indigo-400",
      wallet_deposit: "fa-arrow-down text-emerald-400",
      wallet_withdrawal: "fa-arrow-up text-rose-400",
      fleet_truck_added: "fa-truck text-blue-400",
      fleet_truck_updated: "fa-wrench text-amber-400",
      fleet_truck_deleted: "fa-truck text-rose-400",
      calendar_event_created: "fa-calendar-plus text-blue-400",
      permission_updated: "fa-shield text-amber-400",
      file_uploaded: "fa-cloud-arrow-up text-blue-400",
      file_deleted: "fa-file-circle-xmark text-rose-400"
    };
    return icons[action] || "fa-circle-info text-slate-400";
  }
};
