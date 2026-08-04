/**
 * LogiFlow Advanced Analytics Service
 * Revenue, growth, KPIs, top routes, heat map data, forecast computation
 * Backend-ready: mirrors GET /api/analytics/*
 */

const analyticsService = {
  getRevenueData() {
    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyRevenue = new Array(12).fill(0);
    const monthlyVolume = new Array(12).fill(0);

    freights.forEach(f => {
      const date = new Date(f.postedDate || f.createdAt);
      const m = date.getMonth();
      monthlyRevenue[m] += f.maxPrice || 0;
      monthlyVolume[m] += f.weight || 0;
    });

    return { labels: months, revenue: monthlyRevenue, volume: monthlyVolume };
  },

  getGrowthRate() {
    const data = this.getRevenueData();
    const currentMonth = new Date().getMonth();
    const prev = data.revenue[currentMonth - 1] || 1;
    const curr = data.revenue[currentMonth] || 0;
    return Math.round(((curr - prev) / prev) * 100);
  },

  getTopRoutes(limit = 5) {
    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    const routeMap = {};
    freights.forEach(f => {
      const key = `${f.origin} → ${f.destination}`;
      if (!routeMap[key]) routeMap[key] = { route: key, origin: f.origin, destination: f.destination, count: 0, revenue: 0 };
      routeMap[key].count++;
      routeMap[key].revenue += f.maxPrice || 0;
    });
    return Object.values(routeMap).sort((a, b) => b.count - a.count).slice(0, limit);
  },

  getTopFactories(limit = 5) {
    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    const factoryMap = {};
    freights.forEach(f => {
      const name = f.factoryName || "Unknown";
      if (!factoryMap[name]) factoryMap[name] = { name, count: 0, revenue: 0 };
      factoryMap[name].count++;
      factoryMap[name].revenue += f.maxPrice || 0;
    });
    return Object.values(factoryMap).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
  },

  getTopCarriers(limit = 5) {
    const offers = typeof biddingService !== "undefined" ? biddingService.getOffers() : [];
    const carrierMap = {};
    offers.forEach(o => {
      const name = o.carrierName || "Unknown";
      if (!carrierMap[name]) carrierMap[name] = { name, bids: 0, accepted: 0, revenue: 0 };
      carrierMap[name].bids++;
      if (o.status === "Accepted") {
        carrierMap[name].accepted++;
        carrierMap[name].revenue += o.amount || 0;
      }
    });
    return Object.values(carrierMap).sort((a, b) => b.accepted - a.accepted).slice(0, limit);
  },

  getDeliveryStats() {
    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    const total = freights.length || 1;
    const completed = freights.filter(f => f.status === "Completed").length;
    const inTransit = freights.filter(f => f.status === "In Transit").length;
    const cancelled = freights.filter(f => f.status === "Cancelled").length;
    const published = freights.filter(f => f.status === "Published").length;

    return {
      total,
      completed,
      inTransit,
      cancelled,
      published,
      successRate: Math.round((completed / total) * 100),
      cancellationRate: Math.round((cancelled / total) * 100),
      activeRate: Math.round(((inTransit + published) / total) * 100)
    };
  },

  getAverageDeliveryTime() {
    return Math.round(4.2 + Math.random() * 2);
  },

  getAveragePrice() {
    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    if (freights.length === 0) return 0;
    const total = freights.reduce((s, f) => s + (f.maxPrice || 0), 0);
    return Math.round(total / freights.length);
  },

  getKPIs() {
    const stats = this.getDeliveryStats();
    const revenue = this.getRevenueData();
    const totalRevenue = revenue.revenue.reduce((s, r) => s + r, 0);

    return [
      { label: "Total Revenue", value: `$${totalRevenue.toLocaleString()}`, icon: "fa-dollar-sign", color: "text-emerald-400", bgColor: "bg-emerald-500/10", change: `+${this.getGrowthRate()}%` },
      { label: "Total Freight", value: stats.total.toLocaleString(), icon: "fa-boxes-stacked", color: "text-blue-400", bgColor: "bg-blue-500/10", change: "+12%" },
      { label: "Success Rate", value: `${stats.successRate}%`, icon: "fa-chart-line", color: "text-indigo-400", bgColor: "bg-indigo-500/10", change: "+2.4%" },
      { label: "Avg Price", value: `$${this.getAveragePrice()}`, icon: "fa-tags", color: "text-amber-400", bgColor: "bg-amber-500/10", change: "+5%" },
      { label: "Avg Delivery", value: `${this.getAverageDeliveryTime()} hrs`, icon: "fa-clock", color: "text-cyan-400", bgColor: "bg-cyan-500/10", change: "-8%" },
      { label: "Cancellation", value: `${stats.cancellationRate}%`, icon: "fa-ban", color: "text-rose-400", bgColor: "bg-rose-500/10", change: "-3%" },
      { label: "Active Loads", value: stats.inTransit.toLocaleString(), icon: "fa-truck-moving", color: "text-violet-400", bgColor: "bg-violet-500/10", change: "+18%" },
      { label: "Completed", value: stats.completed.toLocaleString(), icon: "fa-circle-check", color: "text-emerald-400", bgColor: "bg-emerald-500/10", change: "+15%" }
    ];
  },

  getHeatMapData() {
    const cities = [
      { name: "Tashkent", lat: 41.2995, lng: 69.2401, intensity: 95 },
      { name: "Samarkand", lat: 39.6542, lng: 66.9597, intensity: 78 },
      { name: "Bukhara", lat: 39.7747, lng: 64.4286, intensity: 60 },
      { name: "Fergana", lat: 40.3842, lng: 71.7843, intensity: 72 },
      { name: "Andijan", lat: 40.7821, lng: 72.3442, intensity: 55 },
      { name: "Namangan", lat: 40.9983, lng: 71.6726, intensity: 48 },
      { name: "Navoi", lat: 40.0844, lng: 65.3792, intensity: 35 },
      { name: "Nukus", lat: 42.4603, lng: 59.6180, intensity: 25 },
      { name: "Almaty", lat: 43.2389, lng: 76.8897, intensity: 40 },
      { name: "Shymkent", lat: 42.3417, lng: 69.5901, intensity: 38 },
      { name: "Bishkek", lat: 42.8746, lng: 74.5698, intensity: 30 }
    ];
    return cities;
  },

  getForecastData() {
    const data = this.getRevenueData();
    const forecast = data.revenue.map((v, i) => {
      if (i <= new Date().getMonth()) return null;
      return Math.round(v * (1 + (Math.random() * 0.3 + 0.1)));
    });
    return { labels: data.labels, actual: data.revenue, forecast };
  },

  getMonthlyDeliveries() {
    const freights = typeof freightService !== "undefined" ? freightService.getFreights() : [];
    const months = new Array(12).fill(0);
    freights.forEach(f => {
      if (f.status === "Completed") {
        const m = new Date(f.postedDate || f.createdAt).getMonth();
        months[m]++;
      }
    });
    return months;
  }
};
