/**
 * LogiFlow Driver Profile Service
 * Driver CRUD with truck info, experience, certificates, availability
 * Backend-ready: mirrors POST /api/drivers, GET /api/drivers, GET /api/drivers/:id
 */

const driverService = {
  getDrivers() {
    return storage.getCollection(storage.keys.DRIVERS);
  },

  getDriverById(id) {
    return storage.getById(storage.keys.DRIVERS, id);
  },

  createDriver(data) {
    const driver = {
      id: "DRV-" + Math.floor(1000 + Math.random() * 9000),
      status: "Available",
      rating: 4.8,
      reviewCount: 0,
      completedTrips: 0,
      experience: 0,
      languages: ["Uzbek"],
      certificates: [],
      isFavorite: false,
      ...data
    };
    return storage.post(storage.keys.DRIVERS, driver);
  },

  updateDriver(id, data) {
    return storage.put(storage.keys.DRIVERS, id, data);
  },

  deleteDriver(id) {
    return storage.delete(storage.keys.DRIVERS, id);
  },

  setStatus(id, status) {
    return storage.put(storage.keys.DRIVERS, id, { status });
  },

  getAvailableDrivers() {
    return storage.query(storage.keys.DRIVERS, d => d.status === "Available");
  },

  getDriversByCompany(companyId) {
    return storage.getByField(storage.keys.DRIVERS, "companyId", companyId);
  },

  toggleFavorite(id) {
    const driver = this.getDriverById(id);
    if (!driver) return false;
    const newState = !driver.isFavorite;
    storage.put(storage.keys.DRIVERS, id, { isFavorite: newState });
    return newState;
  },

  getFavoriteDrivers() {
    return storage.query(storage.keys.DRIVERS, d => d.isFavorite);
  },

  searchDrivers(query) {
    const q = query.toLowerCase();
    return storage.query(storage.keys.DRIVERS, d =>
      (d.firstName || "").toLowerCase().includes(q) ||
      (d.lastName || "").toLowerCase().includes(q) ||
      (d.companyName || "").toLowerCase().includes(q) ||
      (d.truckType || "").toLowerCase().includes(q)
    );
  },

  getDriverStats(driverId) {
    const driver = this.getDriverById(driverId);
    if (!driver) return null;
    return {
      completedTrips: driver.completedTrips || 0,
      rating: driver.rating || 0,
      reviewCount: driver.reviewCount || 0,
      experience: driver.experience || 0,
      status: driver.status
    };
  }
};
