/**
 * LogiFlow Carrier Transport Requests & Driver Status Service
 */

const carrierService = {
  getRequests() {
    return storage.getCollection(storage.keys.REQUESTS);
  },

  createRequest(data) {
    const newReq = {
      id: "REQ-" + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
      status: "Active",
      isArchived: false,
      ...data
    };
    return storage.post(storage.keys.REQUESTS, newReq);
  },

  updateRequest(id, updateData) {
    return storage.put(storage.keys.REQUESTS, id, updateData);
  },

  deleteRequest(id) {
    return storage.delete(storage.keys.REQUESTS, id);
  },

  archiveRequest(id) {
    return storage.put(storage.keys.REQUESTS, id, { isArchived: true });
  },

  setDriverStatus(status) {
    const user = authService.getCurrentUser();
    if (user) {
      user.driverStatus = status;
      authService.setCurrentUser(user);
    }
  },

  getSavedSearches() {
    return storage.getCollection(storage.keys.SAVED_SEARCHES);
  },

  saveSearch(searchObj) {
    const list = this.getSavedSearches();
    searchObj.id = "SRCH-" + Date.now();
    list.unshift(searchObj);
    storage.setCollection(storage.keys.SAVED_SEARCHES, list);
    return searchObj;
  },

  deleteSavedSearch(id) {
    return storage.delete(storage.keys.SAVED_SEARCHES, id);
  }
};
