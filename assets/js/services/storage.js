/**
 * LogiFlow LocalStorage REST-like Storage Abstraction Layer
 * Mirrors backend database tables for seamless future migration to Node.js + Express + PostgreSQL
 */

const storage = {
  keys: {
    USERS: "nexus_users",
    SESSION: "nexus_session",
    FREIGHTS: "nexus_freights",
    REQUESTS: "nexus_requests",
    OFFERS: "nexus_offers",
    MESSAGES: "nexus_messages",
    NOTIFICATIONS: "nexus_notifications",
    REVIEWS: "nexus_reviews",
    FAVORITES: "nexus_favorites",
    SAVED_SEARCHES: "nexus_saved_searches",
    SETTINGS: "nexus_settings",
    // Enterprise Upgrade Keys
    FLEET: "nexus_fleet",
    WALLET: "nexus_wallet",
    TRANSACTIONS: "nexus_transactions",
    INVOICES: "nexus_invoices",
    CALENDAR_EVENTS: "nexus_calendar_events",
    ACTIVITY_LOGS: "nexus_activity_logs",
    PERMISSIONS: "nexus_permissions",
    COMPANIES: "nexus_companies",
    DRIVERS: "nexus_drivers",
    FILES: "nexus_files",
    WIDGET_LAYOUT: "nexus_widget_layout",
    RECENT_SEARCHES: "nexus_recent_searches",
    ESCROW: "nexus_escrow"
  },

  getCollection(key) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  },

  setCollection(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },

  getById(key, id) {
    const list = this.getCollection(key);
    return list.find(item => item.id === id);
  },

  getByField(key, field, value) {
    const list = this.getCollection(key);
    return list.filter(item => item[field] === value);
  },

  post(key, itemData) {
    const list = this.getCollection(key);
    if (!itemData.id) {
      itemData.id = "ID-" + Math.floor(100000 + Math.random() * 900000);
    }
    itemData.createdAt = itemData.createdAt || new Date().toISOString();
    list.unshift(itemData);
    this.setCollection(key, list);
    return itemData;
  },

  put(key, id, updateData) {
    const list = this.getCollection(key);
    const idx = list.findIndex(item => item.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updateData, updatedAt: new Date().toISOString() };
      this.setCollection(key, list);
      return list[idx];
    }
    return null;
  },

  delete(key, id) {
    let list = this.getCollection(key);
    list = list.filter(item => item.id !== id);
    this.setCollection(key, list);
    return true;
  },

  count(key) {
    return this.getCollection(key).length;
  },

  query(key, filterFn) {
    const list = this.getCollection(key);
    return list.filter(filterFn);
  },

  getObject(key) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  },

  setObject(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }
};
