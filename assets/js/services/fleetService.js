/**
 * LogiFlow Fleet Management Service
 * CRUD for trucks, driver assignment, maintenance scheduling, insurance tracking
 * Backend-ready: mirrors POST /api/fleet, GET /api/fleet, PUT /api/fleet/:id, DELETE /api/fleet/:id
 */

const fleetService = {
  getTrucks() {
    return storage.getCollection(storage.keys.FLEET);
  },

  getTruckById(id) {
    return storage.getById(storage.keys.FLEET, id);
  },

  getTrucksByCarrier(carrierId) {
    return storage.getByField(storage.keys.FLEET, "carrierId", carrierId);
  },

  addTruck(data) {
    const truck = {
      id: "TRK-" + Math.floor(1000 + Math.random() * 9000),
      status: "Available",
      isActive: true,
      photos: data.photos || [],
      maintenanceHistory: [],
      ...data
    };
    const result = storage.post(storage.keys.FLEET, truck);
    if (typeof activityLogService !== "undefined") {
      activityLogService.log("fleet_truck_added", `Truck ${truck.plateNumber || truck.id} added to fleet`, { truckId: truck.id });
    }
    return result;
  },

  updateTruck(id, updateData) {
    const result = storage.put(storage.keys.FLEET, id, updateData);
    if (typeof activityLogService !== "undefined") {
      activityLogService.log("fleet_truck_updated", `Truck ${id} updated`, { truckId: id });
    }
    return result;
  },

  deleteTruck(id) {
    if (typeof activityLogService !== "undefined") {
      activityLogService.log("fleet_truck_deleted", `Truck ${id} removed from fleet`, { truckId: id });
    }
    return storage.delete(storage.keys.FLEET, id);
  },

  setTruckStatus(id, status) {
    return storage.put(storage.keys.FLEET, id, { status });
  },

  assignDriver(truckId, driverId, driverName) {
    return storage.put(storage.keys.FLEET, truckId, {
      assignedDriverId: driverId,
      assignedDriverName: driverName
    });
  },

  unassignDriver(truckId) {
    return storage.put(storage.keys.FLEET, truckId, {
      assignedDriverId: null,
      assignedDriverName: null
    });
  },

  addMaintenanceRecord(truckId, record) {
    const truck = this.getTruckById(truckId);
    if (!truck) return null;
    const history = truck.maintenanceHistory || [];
    history.unshift({
      id: "MNT-" + Date.now(),
      date: new Date().toISOString(),
      ...record
    });
    return storage.put(storage.keys.FLEET, truckId, { maintenanceHistory: history });
  },

  getAvailableTrucks() {
    return storage.query(storage.keys.FLEET, t => t.status === "Available" && t.isActive);
  },

  getTrucksByStatus(status) {
    return storage.getByField(storage.keys.FLEET, "status", status);
  },

  getExpiringInsurance(daysAhead = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + daysAhead);
    return storage.query(storage.keys.FLEET, t => {
      if (!t.insuranceExpiry) return false;
      return new Date(t.insuranceExpiry) <= cutoff;
    });
  },

  getExpiringLicense(daysAhead = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + daysAhead);
    return storage.query(storage.keys.FLEET, t => {
      if (!t.licenseExpiry) return false;
      return new Date(t.licenseExpiry) <= cutoff;
    });
  },

  getFleetStats() {
    const trucks = this.getTrucks();
    return {
      total: trucks.length,
      available: trucks.filter(t => t.status === "Available").length,
      inUse: trucks.filter(t => t.status === "In Use").length,
      maintenance: trucks.filter(t => t.status === "Maintenance").length,
      offline: trucks.filter(t => t.status === "Offline").length,
      totalCapacity: trucks.reduce((sum, t) => sum + (t.capacity || 0), 0)
    };
  }
};
