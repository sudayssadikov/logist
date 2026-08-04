/**
 * LogiFlow Freight CRUD & Status Management Service
 */

const freightService = {
  getFreights() {
    let freights = storage.getCollection(storage.keys.FREIGHTS);
    if (!freights || freights.length === 0) {
      // Return fallback initial data if empty
      const demoData = [
        {
          id: "FRG-1001",
          name: "Textile Fabrics & Yarn Shipment",
          category: "Textiles",
          origin: "Tashkent, Uzbekistan",
          destination: "Samarkand, Uzbekistan",
          weight: 14500,
          volume: 68,
          truckType: "Trailer",
          maxPrice: 1250,
          urgency: "High",
          status: "Published",
          factoryName: "Tashkent Tex Global",
          postedDate: "2026-07-31",
          isArchived: false
        },
        {
          id: "FRG-1002",
          name: "Frozen Produce & Fresh Fruits",
          category: "Food",
          origin: "Fergana, Uzbekistan",
          destination: "Tashkent, Uzbekistan",
          weight: 18000,
          volume: 72,
          truckType: "Refrigerated Truck",
          maxPrice: 1800,
          urgency: "Urgent",
          status: "In Transit",
          factoryName: "Fergana Agro Export LLC",
          postedDate: "2026-07-31",
          isArchived: false
        }
      ];
      storage.setCollection(storage.keys.FREIGHTS, demoData);
      return demoData;
    }
    return freights;
  },

  getFreightById(id) {
    return storage.getById(storage.keys.FREIGHTS, id);
  },

  createFreight(data) {
    const newFreight = {
      id: "FRG-" + Math.floor(1000 + Math.random() * 9000),
      postedDate: new Date().toISOString().split('T')[0],
      status: data.status || "Published",
      isArchived: false,
      factoryName: data.factoryName || "Tashkent Tex Global",
      ...data
    };
    return storage.post(storage.keys.FREIGHTS, newFreight);
  },

  updateFreight(id, updateData) {
    return storage.put(storage.keys.FREIGHTS, id, updateData);
  },

  deleteFreight(id) {
    return storage.delete(storage.keys.FREIGHTS, id);
  },

  duplicateFreight(id) {
    const original = this.getFreightById(id);
    if (!original) return null;

    const copy = {
      ...original,
      id: "FRG-" + Math.floor(1000 + Math.random() * 9000),
      name: `${original.name} (Copy)`,
      postedDate: new Date().toISOString().split('T')[0],
      status: "Draft"
    };
    return storage.post(storage.keys.FREIGHTS, copy);
  },

  archiveFreight(id) {
    return storage.put(storage.keys.FREIGHTS, id, { isArchived: true });
  },

  restoreFreight(id) {
    return storage.put(storage.keys.FREIGHTS, id, { isArchived: false });
  },

  updateStatus(id, newStatus) {
    return storage.put(storage.keys.FREIGHTS, id, { status: newStatus });
  }
};
