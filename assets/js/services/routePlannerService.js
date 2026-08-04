/**
 * LogiFlow Route Planner Service
 * Alternative routes, distance, ETA, fuel/toll costs, road conditions
 * Backend-ready: mirrors GET /api/routes/plan
 */

const routePlannerService = {
  calculateRoute(startCoords, endCoords) {
    if (!startCoords || !endCoords) return null;

    const R = 6371;
    const dLat = (endCoords[0] - startCoords[0]) * Math.PI / 180;
    const dLng = (endCoords[1] - startCoords[1]) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(startCoords[0] * Math.PI / 180) * Math.cos(endCoords[0] * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const straightLine = R * c;
    const distance = Math.round(straightLine * 1.3);
    const avgSpeed = 65;
    const etaHours = distance / avgSpeed;
    const etaMinutes = Math.round(etaHours * 60);

    return {
      distance,
      etaMinutes,
      etaFormatted: this.formatETA(etaMinutes),
      fuelConsumption: this.calculateFuel(distance),
      fuelCost: this.calculateFuelCost(distance),
      tollCost: this.calculateTollCost(distance),
      totalCost: this.calculateFuelCost(distance) + this.calculateTollCost(distance),
      weatherWarning: null,
      roadCondition: "Good"
    };
  },

  calculateFuel(distanceKm, consumptionPer100 = 32) {
    return Math.round((distanceKm / 100) * consumptionPer100);
  },

  calculateFuelCost(distanceKm, pricePerLiter = 1.2, consumptionPer100 = 32) {
    const liters = this.calculateFuel(distanceKm, consumptionPer100);
    return Math.round(liters * pricePerLiter);
  },

  calculateTollCost(distanceKm) {
    return Math.round(distanceKm * 0.05);
  },

  formatETA(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m} min`;
    return `${h}h ${m}m`;
  },

  getAlternativeRoutes(startCoords, endCoords) {
    const primary = this.calculateRoute(startCoords, endCoords);
    if (!primary) return [];

    const highway = {
      ...primary,
      name: "Highway Route",
      type: "highway",
      distance: Math.round(primary.distance * 0.95),
      etaMinutes: Math.round(primary.etaMinutes * 0.85),
      tollCost: Math.round(primary.tollCost * 1.8),
      fuelCost: Math.round(primary.fuelCost * 0.92),
      roadCondition: "Excellent"
    };
    highway.etaFormatted = this.formatETA(highway.etaMinutes);
    highway.totalCost = highway.fuelCost + highway.tollCost;

    const scenic = {
      ...primary,
      name: "Scenic Route",
      type: "scenic",
      distance: Math.round(primary.distance * 1.2),
      etaMinutes: Math.round(primary.etaMinutes * 1.35),
      tollCost: 0,
      fuelCost: Math.round(primary.fuelCost * 1.18),
      roadCondition: "Fair"
    };
    scenic.etaFormatted = this.formatETA(scenic.etaMinutes);
    scenic.totalCost = scenic.fuelCost + scenic.tollCost;

    primary.name = "Recommended Route";
    primary.type = "recommended";

    return [primary, highway, scenic];
  },

  getRouteSummaryHTML(route) {
    if (!route) return "";
    return `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="text-center p-3 rounded-xl bg-slate-800/40">
          <i class="fa-solid fa-road text-blue-400 text-lg mb-1"></i>
          <p class="text-[10px] text-slate-400 uppercase font-bold">Distance</p>
          <p class="text-sm font-extrabold text-white">${route.distance} km</p>
        </div>
        <div class="text-center p-3 rounded-xl bg-slate-800/40">
          <i class="fa-solid fa-clock text-amber-400 text-lg mb-1"></i>
          <p class="text-[10px] text-slate-400 uppercase font-bold">ETA</p>
          <p class="text-sm font-extrabold text-white">${route.etaFormatted}</p>
        </div>
        <div class="text-center p-3 rounded-xl bg-slate-800/40">
          <i class="fa-solid fa-gas-pump text-emerald-400 text-lg mb-1"></i>
          <p class="text-[10px] text-slate-400 uppercase font-bold">Fuel</p>
          <p class="text-sm font-extrabold text-white">$${route.fuelCost}</p>
        </div>
        <div class="text-center p-3 rounded-xl bg-slate-800/40">
          <i class="fa-solid fa-coins text-indigo-400 text-lg mb-1"></i>
          <p class="text-[10px] text-slate-400 uppercase font-bold">Total Cost</p>
          <p class="text-sm font-extrabold text-white">$${route.totalCost}</p>
        </div>
      </div>
    `;
  },

  printRoute(route) {
    const html = `
      <html><head><title>Route Summary</title>
      <style>body{font-family:sans-serif;padding:40px;} table{width:100%;border-collapse:collapse;} td,th{padding:8px 12px;border:1px solid #ddd;text-align:left;}</style>
      </head><body>
      <h1>Route Plan: ${route.name || "Route"}</h1>
      <table>
        <tr><th>Distance</th><td>${route.distance} km</td></tr>
        <tr><th>Estimated Time</th><td>${route.etaFormatted}</td></tr>
        <tr><th>Fuel Consumption</th><td>${route.fuelConsumption} L</td></tr>
        <tr><th>Fuel Cost</th><td>$${route.fuelCost}</td></tr>
        <tr><th>Toll Cost</th><td>$${route.tollCost}</td></tr>
        <tr><th>Total Cost</th><td>$${route.totalCost}</td></tr>
        <tr><th>Road Condition</th><td>${route.roadCondition}</td></tr>
      </table>
      <p style="color:#999;margin-top:20px;">Generated by LogiFlow © 2026</p>
      </body></html>
    `;
    const w = window.open("", "_blank");
    w.document.write(html);
    w.document.close();
    w.print();
  }
};
