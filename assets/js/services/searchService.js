/**
 * LogiFlow Advanced Search Service
 * Autocomplete, suggestions, recent/saved searches, cross-entity search
 * Backend-ready: mirrors GET /api/search, GET /api/search/suggestions
 */

const searchService = {
  search(query, options = {}) {
    if (!query || query.length < 2) return { freight: [], companies: [], drivers: [] };
    const q = query.toLowerCase();
    const results = {};

    if (!options.entityType || options.entityType === "freight") {
      const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
      results.freight = freights.filter(f =>
        (f.name || "").toLowerCase().includes(q) ||
        (f.origin || "").toLowerCase().includes(q) ||
        (f.destination || "").toLowerCase().includes(q) ||
        (f.truckType || "").toLowerCase().includes(q) ||
        (f.category || "").toLowerCase().includes(q) ||
        (f.factoryName || "").toLowerCase().includes(q) ||
        (f.id || "").toLowerCase().includes(q)
      ).slice(0, 10);
    }

    if (!options.entityType || options.entityType === "companies") {
      const companies = typeof companyService !== "undefined" ? companyService.getCompanies() : [];
      results.companies = companies.filter(c =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.city || "").toLowerCase().includes(q)
      ).slice(0, 5);
    }

    if (!options.entityType || options.entityType === "drivers") {
      const drivers = typeof driverService !== "undefined" ? driverService.getDrivers() : [];
      results.drivers = drivers.filter(d =>
        (d.firstName || "").toLowerCase().includes(q) ||
        (d.lastName || "").toLowerCase().includes(q) ||
        (d.companyName || "").toLowerCase().includes(q)
      ).slice(0, 5);
    }

    this.addRecentSearch(query);
    return results;
  },

  getAutocomplete(query) {
    if (!query || query.length < 1) return [];
    const q = query.toLowerCase();
    const suggestions = new Set();

    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    freights.forEach(f => {
      [f.origin, f.destination, f.name, f.truckType, f.category, f.factoryName].forEach(val => {
        if (val && val.toLowerCase().includes(q)) suggestions.add(val);
      });
    });

    return Array.from(suggestions).slice(0, 8);
  },

  getPopularRoutes() {
    return typeof analyticsService !== "undefined" ? analyticsService.getTopRoutes(5) : [];
  },

  getSuggestions() {
    const cities = ["Tashkent", "Samarkand", "Bukhara", "Fergana", "Andijan", "Namangan", "Navoi", "Nukus"];
    const truckTypes = ["Trailer", "Refrigerated Truck", "Container", "Lowbed", "Tanker"];
    const categories = ["Textiles", "Food", "Electronics", "Building Materials", "Chemicals"];
    return { cities, truckTypes, categories };
  },

  addRecentSearch(query) {
    if (!query || query.length < 2) return;
    let recent = storage.getCollection(storage.keys.RECENT_SEARCHES);
    recent = recent.filter(r => r.query !== query);
    recent.unshift({ query, timestamp: new Date().toISOString() });
    if (recent.length > 20) recent = recent.slice(0, 20);
    storage.setCollection(storage.keys.RECENT_SEARCHES, recent);
  },

  getRecentSearches(limit = 10) {
    return storage.getCollection(storage.keys.RECENT_SEARCHES).slice(0, limit);
  },

  clearRecentSearches() {
    storage.setCollection(storage.keys.RECENT_SEARCHES, []);
  },

  getSavedSearches() {
    return typeof carrierService !== "undefined" ? carrierService.getSavedSearches() : [];
  },

  saveSearch(searchObj) {
    return typeof carrierService !== "undefined" ? carrierService.saveSearch(searchObj) : null;
  },

  deleteSavedSearch(id) {
    return typeof carrierService !== "undefined" ? carrierService.deleteSavedSearch(id) : false;
  }
};
