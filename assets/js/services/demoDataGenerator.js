/**
 * LogiFlow Enterprise Demo Data Generator
 * Seeds all entity types: Freight, Companies, Drivers, Fleet, Wallet, Invoices, Calendar, Activity Logs
 */

const demoDataGenerator = {
  cities: [
    { name: "Tashkent, Uzbekistan", coords: [41.2995, 69.2401] },
    { name: "Samarkand, Uzbekistan", coords: [39.6542, 66.9597] },
    { name: "Bukhara, Uzbekistan", coords: [39.7747, 64.4286] },
    { name: "Fergana, Uzbekistan", coords: [40.3842, 71.7843] },
    { name: "Andijan, Uzbekistan", coords: [40.7821, 72.3442] },
    { name: "Namangan, Uzbekistan", coords: [40.9983, 71.6726] },
    { name: "Navoi, Uzbekistan", coords: [40.0844, 65.3792] },
    { name: "Nukus, Uzbekistan", coords: [42.4603, 59.6180] },
    { name: "Almaty, Kazakhstan", coords: [43.2389, 76.8897] },
    { name: "Shymkent, Kazakhstan", coords: [42.3417, 69.5901] },
    { name: "Bishkek, Kyrgyzstan", coords: [42.8746, 74.5698] }
  ],

  truckTypes: ["Truck", "Refrigerated Truck", "Container", "Trailer", "Lowbed", "Tanker"],
  categories: ["Textiles", "Food", "Industrial Equipment", "Building Materials", "Chemicals", "Electronics", "Medicine", "Furniture"],
  urgencies: ["Normal", "High", "Urgent"],
  statuses: ["Published", "In Transit", "Completed", "Cancelled"],
  firstNames: ["Jasur", "Timur", "Alisher", "Sardor", "Bobur", "Aziz", "Ulugbek", "Nodir", "Jamshid", "Sherzod", "Rustam", "Bekzod", "Otabek", "Dostonbek", "Kamol"],
  lastNames: ["Tursunov", "Alimov", "Karimov", "Yusupov", "Rakhimov", "Askarov", "Mirzoev", "Hasanov", "Abdullayev", "Nazarov", "Ismoilov", "Sharipov", "Akhmedov", "Saidov", "Umarov"],
  companyNames: ["Tashkent Tex Global", "Silk Road Express", "Fergana Agro Export LLC", "Central Asia Logistics", "Bukhara Trading Co", "Samarkand Freight Hub", "Navoi Industrial Group", "Andijan Transport LLC", "Namangan Carriers", "Nukus Shipping Co", "Golden Route Logistics", "Uzbekistan Cargo", "TashTrans Pro", "SilkWay Fleet", "Orient Express Carriers"],

  generateAll() {
    this.generateFreights();
    this.generateCompanies();
    this.generateDrivers();
    this.generateFleet();
    this.generateWalletData();
    this.generateInvoices();
    this.generateCalendarEvents();
    this.generateActivityLogs();
    return true;
  },

  generateFreights() {
    const freights = [];
    for (let i = 1; i <= 100; i++) {
      const originCity = this.cities[i % this.cities.length];
      const destCity = this.cities[(i + 3) % this.cities.length];
      const truck = this.truckTypes[i % this.truckTypes.length];
      const cat = this.categories[i % this.categories.length];

      freights.push({
        id: `FRG-${2000 + i}`,
        name: `${cat} Parcel Load #${i}`,
        category: cat,
        origin: originCity.name,
        destination: destCity.name,
        pickupCoords: originCity.coords,
        deliveryCoords: destCity.coords,
        weight: 5000 + (i * 250) % 25000,
        volume: 30 + (i * 2) % 60,
        truckType: truck,
        maxPrice: 800 + (i * 45) % 3500,
        urgency: this.urgencies[i % 3],
        status: this.statuses[i % 4],
        factoryName: this.companyNames[i % this.companyNames.length],
        postedDate: `2026-${String(((i % 7) + 1)).padStart(2, '0')}-${String(((i % 28) + 1)).padStart(2, '0')}`,
        loadingDate: "2026-08-02",
        description: `Standard bulk logistics load for ${cat}. Requires verified ${truck}.`,
        contactPerson: `${this.firstNames[i % this.firstNames.length]} ${this.lastNames[i % this.lastNames.length]}`,
        contactPhone: "+998 90 " + (100 + i) + " 45 67",
        insurance: true,
        isArchived: false
      });
    }
    storage.setCollection(storage.keys.FREIGHTS, freights);
    return freights;
  },

  generateCompanies() {
    const companies = this.companyNames.map((name, i) => ({
      id: `COMP-${1000 + i}`,
      name,
      type: i < 8 ? "Factory" : "Carrier",
      city: this.cities[i % this.cities.length].name.split(",")[0],
      address: `Industrial Zone ${i + 1}, ${this.cities[i % this.cities.length].name}`,
      phone: `+998 71 ${200 + i} ${10 + i} ${30 + i}`,
      email: `info@${name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z]/g, '')}.uz`,
      website: `www.${name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z-]/g, '')}.uz`,
      description: `${name} is a leading ${i < 8 ? 'manufacturing and shipping' : 'freight carrier'} company operating across Central Asia.`,
      isVerified: true,
      rating: (4.2 + (i % 8) * 0.1).toFixed(1),
      reviewCount: 15 + (i * 7) % 100,
      completedDeliveries: 50 + (i * 23) % 500,
      activeFreight: 3 + i % 12,
      fleetSize: i >= 8 ? 5 + (i * 3) % 20 : 0,
      employeeCount: 10 + (i * 5) % 200,
      certificates: ["ISO 9001:2015", "ADR Transport License", "Cargo Insurance Certificate"].slice(0, 1 + i % 3),
      gallery: [],
      businessHours: { monday: "09:00 - 18:00", tuesday: "09:00 - 18:00", wednesday: "09:00 - 18:00", thursday: "09:00 - 18:00", friday: "09:00 - 17:00", saturday: "10:00 - 14:00", sunday: "Closed" },
      createdAt: new Date(Date.now() - (i * 86400000 * 30)).toISOString()
    }));
    storage.setCollection(storage.keys.COMPANIES, companies);
    return companies;
  },

  generateDrivers() {
    const drivers = [];
    for (let i = 0; i < 20; i++) {
      drivers.push({
        id: `DRV-${1000 + i}`,
        firstName: this.firstNames[i % this.firstNames.length],
        lastName: this.lastNames[(i + 5) % this.lastNames.length],
        companyId: `COMP-${1008 + (i % 7)}`,
        companyName: this.companyNames[8 + (i % 7)],
        phone: `+998 9${i % 10} ${300 + i} 45 67`,
        status: ["Available", "Busy", "Driving", "Offline"][i % 4],
        truckType: this.truckTypes[i % this.truckTypes.length],
        truckPlate: `${String(i + 1).padStart(2, '0')} A ${700 + i} AA`,
        capacity: 15000 + (i * 1500) % 25000,
        experience: 2 + i % 15,
        languages: ["Uzbek", "Russian", "English"].slice(0, 1 + i % 3),
        certificates: ["ADR License", "International CMR", "Hazmat Certificate"].slice(0, 1 + i % 3),
        drivingLicense: "Category C+E",
        insurance: "Full Coverage - Uzbekiston Sugurta",
        insuranceExpiry: `2027-${String((i % 12) + 1).padStart(2, '0')}-15`,
        licenseExpiry: `2028-${String((i % 12) + 1).padStart(2, '0')}-01`,
        completedTrips: 30 + (i * 17) % 300,
        rating: (4.0 + (i % 10) * 0.1).toFixed(1),
        reviewCount: 5 + (i * 3) % 50,
        isFavorite: i % 5 === 0,
        avatar: null,
        truckPhotos: [],
        createdAt: new Date(Date.now() - (i * 86400000 * 15)).toISOString()
      });
    }
    storage.setCollection(storage.keys.DRIVERS, drivers);
    return drivers;
  },

  generateFleet() {
    const fleet = [];
    for (let i = 0; i < 15; i++) {
      fleet.push({
        id: `TRK-${1000 + i}`,
        plateNumber: `${String(i + 1).padStart(2, '0')} A ${700 + i} AA`,
        truckType: this.truckTypes[i % this.truckTypes.length],
        brand: ["MAN", "Volvo", "Mercedes", "Scania", "DAF", "KAMAZ"][i % 6],
        model: ["TGX", "FH16", "Actros", "R500", "XF", "6520"][i % 6],
        year: 2019 + (i % 5),
        capacity: 15000 + (i * 2000) % 30000,
        status: ["Available", "In Use", "Maintenance", "Offline"][i % 4],
        isActive: true,
        carrierId: "current",
        assignedDriverId: i < 10 ? `DRV-${1000 + i}` : null,
        assignedDriverName: i < 10 ? `${this.firstNames[i % this.firstNames.length]} ${this.lastNames[(i + 5) % this.lastNames.length]}` : null,
        fuelType: i % 3 === 0 ? "Diesel" : "LNG",
        mileage: 50000 + (i * 15000) % 300000,
        insuranceExpiry: `2027-${String((i % 12) + 1).padStart(2, '0')}-15`,
        licenseExpiry: `2028-${String((i % 12) + 1).padStart(2, '0')}-01`,
        nextMaintenance: `2026-${String((i % 3) + 8).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
        photos: [],
        maintenanceHistory: [
          { id: `MNT-${i}01`, type: "Oil Change", date: "2026-06-15", cost: 150, notes: "Regular maintenance" },
          { id: `MNT-${i}02`, type: "Tire Replacement", date: "2026-05-01", cost: 800, notes: "All tires replaced" }
        ],
        createdAt: new Date(Date.now() - (i * 86400000 * 20)).toISOString()
      });
    }
    storage.setCollection(storage.keys.FLEET, fleet);
    return fleet;
  },

  generateWalletData() {
    const wallet = {
      id: "WLT-1001",
      userId: "current",
      balance: 25430,
      currency: "USD",
      isActive: true,
      createdAt: new Date(Date.now() - 90 * 86400000).toISOString()
    };
    storage.setCollection(storage.keys.WALLET, [wallet]);

    const txns = [];
    const txnTypes = ["incoming", "outgoing", "deposit", "withdrawal"];
    const descs = ["Freight payment FRG-2001", "Platform fee", "Deposit via bank", "Driver salary", "Insurance payment", "Freight payment FRG-2015", "Fuel cost reimbursement", "Bonus for on-time delivery"];
    for (let i = 0; i < 25; i++) {
      txns.push({
        id: `TXN-${10000 + i}`,
        userId: "current",
        userName: "Current User",
        type: txnTypes[i % 4],
        amount: 100 + (i * 73) % 3000,
        description: descs[i % descs.length],
        status: i % 5 === 0 ? "Pending" : "Completed",
        balanceAfter: 25430 - (i * 100),
        date: new Date(Date.now() - (i * 86400000 * 3)).toISOString(),
        createdAt: new Date(Date.now() - (i * 86400000 * 3)).toISOString()
      });
    }
    storage.setCollection(storage.keys.TRANSACTIONS, txns);
  },

  generateInvoices() {
    const invoices = [];
    for (let i = 0; i < 12; i++) {
      const subtotal = 800 + (i * 150) % 3000;
      const taxAmount = Math.round(subtotal * 0.12);
      invoices.push({
        id: `INV-${10000 + i}`,
        freightId: `FRG-${2001 + i}`,
        freightName: `${this.categories[i % this.categories.length]} Parcel Load #${i + 1}`,
        origin: this.cities[i % this.cities.length].name,
        destination: this.cities[(i + 3) % this.cities.length].name,
        companyName: this.companyNames[i % this.companyNames.length],
        issuedBy: `${this.firstNames[i % this.firstNames.length]} ${this.lastNames[i % this.lastNames.length]}`,
        issuedDate: `2026-${String((i % 7) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
        dueDate: `2026-${String((i % 7) + 2).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
        subtotal,
        taxRate: 0.12,
        taxAmount,
        total: subtotal + taxAmount,
        currency: "USD",
        status: ["Paid", "Unpaid", "Overdue"][i % 3],
        lineItems: [
          { description: `Freight Transport: ${this.categories[i % this.categories.length]}`, qty: 1, unitPrice: subtotal, total: subtotal }
        ],
        notes: "Standard freight invoice.",
        createdAt: new Date(Date.now() - (i * 86400000 * 7)).toISOString()
      });
    }
    storage.setCollection(storage.keys.INVOICES, invoices);
  },

  generateCalendarEvents() {
    const events = [];
    const types = ["delivery", "loading", "driver_schedule", "truck_schedule", "maintenance", "meeting"];
    const titles = ["Delivery to Samarkand", "Loading at Tashkent Depot", "Driver Timur Shift", "Truck TRK-1001 Service", "Maintenance Check", "Team Meeting", "Client Pickup", "Route Planning Session", "Insurance Review", "Fleet Inspection"];

    for (let i = 0; i < 20; i++) {
      const dayOffset = -5 + (i % 15);
      const d = new Date();
      d.setDate(d.getDate() + dayOffset);
      events.push({
        id: `EVT-${10000 + i}`,
        title: titles[i % titles.length],
        type: types[i % types.length],
        date: d.toISOString().split("T")[0],
        time: `${String(8 + (i % 10)).padStart(2, '0')}:00`,
        duration: 60 + (i % 4) * 30,
        description: `Scheduled ${types[i % types.length]} event`,
        color: null,
        status: "Scheduled",
        assignedTo: `${this.firstNames[i % this.firstNames.length]} ${this.lastNames[i % this.lastNames.length]}`,
        createdAt: new Date().toISOString()
      });
    }
    storage.setCollection(storage.keys.CALENDAR_EVENTS, events);
  },

  generateActivityLogs() {
    const logs = [];
    const actions = ["user_login", "freight_created", "offer_sent", "offer_accepted", "message_sent", "review_added", "fleet_truck_added", "invoice_created", "wallet_deposit"];
    const descriptions = [
      "User logged in from IP 127.0.0.1",
      "Freight load FRG-2001 created",
      "Bid of $1,250 submitted on load FRG-2003",
      "Offer accepted for freight FRG-2005",
      "Message sent in conversation CONV-101",
      "5-star review added for Silk Road Express",
      "Truck TRK-1001 added to fleet",
      "Invoice INV-10001 generated",
      "Deposited $5,000 to wallet"
    ];

    for (let i = 0; i < 30; i++) {
      logs.push({
        id: `LOG-${Date.now() - i * 100000}-${i}`,
        action: actions[i % actions.length],
        description: descriptions[i % descriptions.length],
        userId: "current",
        userName: `${this.firstNames[i % this.firstNames.length]} ${this.lastNames[i % this.lastNames.length]}`,
        userRole: ["Factory", "Carrier", "Administrator"][i % 3],
        ip: "127.0.0.1",
        metadata: {},
        timestamp: new Date(Date.now() - (i * 3600000)).toISOString(),
        createdAt: new Date(Date.now() - (i * 3600000)).toISOString()
      });
    }
    storage.setCollection(storage.keys.ACTIVITY_LOGS, logs);
  }
};
