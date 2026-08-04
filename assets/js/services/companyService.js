/**
 * LogiFlow Company Profile Service
 * Company CRUD with full business profile, statistics, gallery, certificates
 * Backend-ready: mirrors POST /api/companies, GET /api/companies, GET /api/companies/:id
 */

const companyService = {
  getCompanies() {
    return storage.getCollection(storage.keys.COMPANIES);
  },

  getCompanyById(id) {
    return storage.getById(storage.keys.COMPANIES, id);
  },

  getCompanyByName(name) {
    const companies = this.getCompanies();
    return companies.find(c => c.name === name);
  },

  createCompany(data) {
    const company = {
      id: "COMP-" + Math.floor(1000 + Math.random() * 9000),
      isVerified: true,
      rating: 4.8,
      reviewCount: 0,
      completedDeliveries: 0,
      activeFreight: 0,
      fleetSize: 0,
      employeeCount: 0,
      certificates: [],
      gallery: [],
      businessHours: {
        monday: "09:00 - 18:00",
        tuesday: "09:00 - 18:00",
        wednesday: "09:00 - 18:00",
        thursday: "09:00 - 18:00",
        friday: "09:00 - 17:00",
        saturday: "10:00 - 14:00",
        sunday: "Closed"
      },
      ...data
    };
    return storage.post(storage.keys.COMPANIES, company);
  },

  updateCompany(id, data) {
    return storage.put(storage.keys.COMPANIES, id, data);
  },

  deleteCompany(id) {
    return storage.delete(storage.keys.COMPANIES, id);
  },

  getCompanyStats(companyId) {
    const company = this.getCompanyById(companyId);
    if (!company) return null;
    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    const companyFreights = freights.filter(f => f.factoryName === company.name);
    return {
      totalFreight: companyFreights.length,
      completed: companyFreights.filter(f => f.status === "Completed").length,
      active: companyFreights.filter(f => f.status === "Published" || f.status === "In Transit").length,
      totalVolume: companyFreights.reduce((s, f) => s + (f.weight || 0), 0),
      totalRevenue: companyFreights.reduce((s, f) => s + (f.maxPrice || 0), 0)
    };
  },

  searchCompanies(query) {
    const q = query.toLowerCase();
    return storage.query(storage.keys.COMPANIES, c =>
      (c.name || "").toLowerCase().includes(q) ||
      (c.city || "").toLowerCase().includes(q) ||
      (c.type || "").toLowerCase().includes(q)
    );
  },

  getVerifiedCompanies() {
    return storage.query(storage.keys.COMPANIES, c => c.isVerified);
  }
};
