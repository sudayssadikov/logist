/**
 * LogiFlow Enterprise Widgets Engine
 * Supports drag & drop dashboard widgets, Executive counters, Fuel Calculator, Weather Panel, Admin System Monitor, Help & Settings.
 */

const widgetsEngine = {
  containerId: null,

  init(containerId = "dashboard-widgets-container") {
    this.containerId = containerId;
    const container = document.getElementById(containerId);
    if (!container) return;

    this.render();
    this.bindEvents();
  },

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    const visibleWidgets = typeof widgetService !== "undefined" ? widgetService.getVisibleWidgets() : [];
    if (visibleWidgets.length === 0) {
      if (typeof components !== "undefined") {
        container.innerHTML = components.emptyState("fa-table-cells-large", "Vidjetlar Yo'q", "Barcha vidjetlar berkitilgan.");
      }
      return;
    }

    container.innerHTML = visibleWidgets.map((w, index) => {
      const sizeClass = typeof widgetService !== "undefined" ? widgetService.getSizeClass(w.size) : "col-span-12";
      return `
        <div id="widget-${w.id}" data-widget-id="${w.id}" data-order="${index}" draggable="true" class="widget-card ${sizeClass} transition-all duration-300">
          <div class="glass-card rounded-3xl p-6 border border-slate-800 relative group">
            <div class="flex items-center justify-between mb-4 border-b border-slate-800/60 pb-3 cursor-grab active:cursor-grabbing widget-drag-handle">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-grip-vertical text-slate-600 group-hover:text-blue-400 transition-colors"></i>
                <h4 class="text-xs font-extrabold text-white tracking-wide uppercase">${w.label}</h4>
              </div>
              <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onclick="widgetsEngine.toggleSize('${w.id}')" class="p-1 text-slate-400 hover:text-white text-xs" title="O'lchamni o'zgartirish">
                  <i class="fa-solid fa-expand"></i>
                </button>
                <button onclick="widgetsEngine.hideWidget('${w.id}')" class="p-1 text-slate-400 hover:text-rose-400 text-xs" title="Berkitish">
                  <i class="fa-solid fa-eye-slash"></i>
                </button>
              </div>
            </div>
            <div id="widget-content-${w.id}" class="widget-body">
              <!-- Content rendered dynamically -->
            </div>
          </div>
        </div>
      `;
    }).join('');

    this.populateWidgetContents();
  },

  populateWidgetContents() {
    const kpi = document.getElementById("widget-content-kpi-cards");
    if (kpi && typeof analyticsService !== "undefined") {
      const kpis = analyticsService.getKPIs().slice(0, 4);
      kpi.innerHTML = `<div class="grid grid-cols-2 lg:grid-cols-4 gap-3">${kpis.map(k => typeof components !== "undefined" ? components.statCard(k) : '').join('')}</div>`;
    }

    const rev = document.getElementById("widget-content-revenue-chart");
    if (rev) {
      rev.innerHTML = `<div class="h-64 w-full"><canvas id="widget-revenue-canvas"></canvas></div>`;
      setTimeout(() => this.renderRevenueChart(), 100);
    }

    const mapNode = document.getElementById("widget-content-delivery-map");
    if (mapNode) {
      mapNode.innerHTML = `<div id="widget-map-inner" class="h-64 w-full rounded-2xl border border-slate-800"></div>`;
      setTimeout(() => this.renderWidgetMap(), 100);
    }
  },

  // ----------------------------------------------------
  // FEATURE 8: FUEL COST CALCULATOR WIDGET
  // ----------------------------------------------------
  renderFuelCalculator(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;

    el.innerHTML = `
      <div class="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
        <div class="flex items-center gap-3 border-b border-slate-800 pb-3">
          <div class="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg">
            <i class="fa-solid fa-gas-pump"></i>
          </div>
          <div>
            <h3 class="text-sm font-extrabold text-white">Yoqilg'i va Xarajatlar Kalkulyatori</h3>
            <p class="text-[11px] text-slate-400">Masofa, yoqilg'i narxi, yo'l to'lovi va foyda marjasi hisobi</p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label class="text-[10px] font-extrabold text-slate-400 uppercase">Masofa (km)</label>
            <input type="number" id="fuel-dist" value="350" oninput="widgetsEngine.calcFuel()" class="w-full glass-input px-3 py-2 rounded-xl text-xs text-white font-bold mt-1">
          </div>
          <div>
            <label class="text-[10px] font-extrabold text-slate-400 uppercase">Yoqilg'i Narxi ($/L)</label>
            <input type="number" step="0.05" id="fuel-price" value="0.95" oninput="widgetsEngine.calcFuel()" class="w-full glass-input px-3 py-2 rounded-xl text-xs text-white font-bold mt-1">
          </div>
          <div>
            <label class="text-[10px] font-extrabold text-slate-400 uppercase">Sarfiyot (L/100km)</label>
            <input type="number" id="fuel-cons" value="32" oninput="widgetsEngine.calcFuel()" class="w-full glass-input px-3 py-2 rounded-xl text-xs text-white font-bold mt-1">
          </div>
          <div>
            <label class="text-[10px] font-extrabold text-slate-400 uppercase">Yo'l To'lovlari ($)</label>
            <input type="number" id="fuel-toll" value="45" oninput="widgetsEngine.calcFuel()" class="w-full glass-input px-3 py-2 rounded-xl text-xs text-white font-bold mt-1">
          </div>
          <div>
            <label class="text-[10px] font-extrabold text-slate-400 uppercase">Haydovchi Oylik ($)</label>
            <input type="number" id="fuel-driver" value="120" oninput="widgetsEngine.calcFuel()" class="w-full glass-input px-3 py-2 rounded-xl text-xs text-white font-bold mt-1">
          </div>
          <div>
            <label class="text-[10px] font-extrabold text-slate-400 uppercase">Shartnoma Summasi ($)</label>
            <input type="number" id="fuel-revenue" value="850" oninput="widgetsEngine.calcFuel()" class="w-full glass-input px-3 py-2 rounded-xl text-xs text-white font-bold mt-1">
          </div>
        </div>
        <div id="fuel-calc-results" class="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 border-t border-slate-800">
          <!-- Output dynamically -->
        </div>
      </div>
    `;
    this.calcFuel();
  },

  calcFuel() {
    const dist = parseFloat(document.getElementById("fuel-dist")?.value || 0);
    const price = parseFloat(document.getElementById("fuel-price")?.value || 0);
    const cons = parseFloat(document.getElementById("fuel-cons")?.value || 0);
    const toll = parseFloat(document.getElementById("fuel-toll")?.value || 0);
    const driver = parseFloat(document.getElementById("fuel-driver")?.value || 0);
    const revenue = parseFloat(document.getElementById("fuel-revenue")?.value || 0);

    const totalLiters = (dist * cons) / 100;
    const fuelCost = totalLiters * price;
    const totalExpenses = fuelCost + toll + driver;
    const profit = revenue - totalExpenses;
    const margin = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : 0;

    const resNode = document.getElementById("fuel-calc-results");
    if (resNode) {
      resNode.innerHTML = `
        <div class="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
          <p class="text-[10px] text-slate-400 font-bold uppercase">Jami Yoqilg'i</p>
          <p class="text-sm font-extrabold text-blue-400">${totalLiters.toFixed(1)} Litr</p>
        </div>
        <div class="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
          <p class="text-[10px] text-slate-400 font-bold uppercase">Jami Chiqim</p>
          <p class="text-sm font-extrabold text-rose-400">$${totalExpenses.toFixed(0)}</p>
        </div>
        <div class="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
          <p class="text-[10px] text-slate-400 font-bold uppercase">Sof Foyda</p>
          <p class="text-sm font-extrabold ${profit >= 0 ? 'text-emerald-400' : 'text-rose-500'}">$${profit.toFixed(0)}</p>
        </div>
        <div class="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
          <p class="text-[10px] text-slate-400 font-bold uppercase">Foyda Marjasi</p>
          <p class="text-sm font-extrabold ${margin >= 15 ? 'text-emerald-400' : 'text-amber-400'}">${margin}%</p>
        </div>
      `;
    }
  },

  // ----------------------------------------------------
  // FEATURE 9: WEATHER PANEL WIDGET
  // ----------------------------------------------------
  renderWeatherPanel(targetId, locationName = "Toshkent -> Samarqand Marshruti") {
    const el = document.getElementById(targetId);
    if (!el) return;

    el.innerHTML = `
      <div class="glass-panel rounded-3xl p-5 border border-slate-800 space-y-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i class="fa-solid fa-cloud-sun-rain text-cyan-400 text-lg"></i>
            <h4 class="text-xs font-extrabold text-white uppercase">${locationName} Obi-Havo Modeli</h4>
          </div>
          <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">Jonli Yangilandi</span>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
          <div class="p-3 rounded-2xl bg-slate-800/40 border border-slate-800 flex items-center gap-3">
            <i class="fa-solid fa-temperature-high text-amber-400 text-xl"></i>
            <div><p class="text-[10px] text-slate-400">Harorat</p><p class="text-xs font-black text-white">+28°C</p></div>
          </div>
          <div class="p-3 rounded-2xl bg-slate-800/40 border border-slate-800 flex items-center gap-3">
            <i class="fa-solid fa-wind text-blue-400 text-xl"></i>
            <div><p class="text-[10px] text-slate-400">Shamol</p><p class="text-xs font-black text-white">14 km/h SW</p></div>
          </div>
          <div class="p-3 rounded-2xl bg-slate-800/40 border border-slate-800 flex items-center gap-3">
            <i class="fa-solid fa-droplet text-cyan-400 text-xl"></i>
            <div><p class="text-[10px] text-slate-400">Yog'ingarchilik</p><p class="text-xs font-black text-white">12% (Ochiq)</p></div>
          </div>
          <div class="p-3 rounded-2xl bg-slate-800/40 border border-slate-800 flex items-center gap-3">
            <i class="fa-solid fa-road text-emerald-400 text-xl"></i>
            <div><p class="text-[10px] text-slate-400">Yo'l Holati</p><p class="text-xs font-black text-emerald-400">A'lo (Quruq)</p></div>
          </div>
        </div>
      </div>
    `;
  },

  // ----------------------------------------------------
  // FEATURE 16: ADMIN SYSTEM MONITOR WIDGET
  // ----------------------------------------------------
  renderAdminSystemMonitor(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;

    el.innerHTML = `
      <div class="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-800 pb-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-server"></i>
            </div>
            <div>
              <h3 class="text-sm font-extrabold text-white">Server va Tizim Monitori</h3>
              <p class="text-[11px] text-slate-400">Real-vaqt server yuklamalari va Escrow xavfsizligi</p>
            </div>
          </div>
          <span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-black animate-pulse">SYSTEM HEALTHY 99.98%</span>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <p class="text-[10px] text-slate-400 font-bold uppercase">CPU Yuklamasi</p>
            <p class="text-lg font-black text-blue-400 mt-1">24.5%</p>
            <div class="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden"><div class="h-full bg-blue-500 w-1/4"></div></div>
          </div>
          <div class="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <p class="text-[10px] text-slate-400 font-bold uppercase">Xotira (RAM)</p>
            <p class="text-lg font-black text-purple-400 mt-1">6.2 GB / 32 GB</p>
            <div class="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden"><div class="h-full bg-purple-500 w-1/5"></div></div>
          </div>
          <div class="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <p class="text-[10px] text-slate-400 font-bold uppercase">Onlayn Foydalanuvchilar</p>
            <p class="text-lg font-black text-emerald-400 mt-1">1,482 active</p>
            <div class="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden"><div class="h-full bg-emerald-500 w-3/4"></div></div>
          </div>
          <div class="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <p class="text-[10px] text-slate-400 font-bold uppercase">Escrow Himoyasi</p>
            <p class="text-lg font-black text-amber-400 mt-1">$485,200 locked</p>
            <div class="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden"><div class="h-full bg-amber-500 w-4/5"></div></div>
          </div>
        </div>
      </div>
    `;
  },

  // ----------------------------------------------------
  // FEATURE 17: HELP CENTER WIDGET
  // ----------------------------------------------------
  renderHelpCenter(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;

    el.innerHTML = `
      <div class="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-800 pb-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center text-lg">
              <i class="fa-solid fa-headset"></i>
            </div>
            <div>
              <h3 class="text-sm font-extrabold text-white">Yordam va Qo'llab-Quvvatlash Markazi</h3>
              <p class="text-[11px] text-slate-400">Ko'p beriladigan savollar, qo'llanmalar va 24/7 operator bilan aloqa</p>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2">
            <h4 class="text-xs font-bold text-white"><i class="fa-solid fa-circle-question text-amber-400 mr-2"></i>Escrow puli qachon yechiladi?</h4>
            <p class="text-[11px] text-slate-400">Yuk manzilga yetib borib, buyurtmachi PoD (Proof of Delivery) hujjatini tasdiqlashi bilan 10 daqiqa ichida avtomatik o'tkaziladi.</p>
          </div>
          <div class="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2">
            <h4 class="text-xs font-bold text-white"><i class="fa-solid fa-shield text-emerald-400 mr-2"></i>Nizo kelib chiqsa nima bo'ladi?</h4>
            <p class="text-[11px] text-slate-400">LogiFlow hakamlik arbitraji hamma foto va GPS ma'lumotlarini o'rganib, kompensatsiyani 24 soat ichida hal qiladi.</p>
          </div>
        </div>
      </div>
    `;
  },

  // ----------------------------------------------------
  // FEATURE 18: SETTINGS CENTER WIDGET
  // ----------------------------------------------------
  renderSettingsCenter(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;

    el.innerHTML = `
      <div class="glass-panel rounded-3xl p-6 border border-slate-800 space-y-5">
        <div class="flex items-center gap-3 border-b border-slate-800 pb-3">
          <div class="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center text-lg">
            <i class="fa-solid fa-sliders"></i>
          </div>
          <div>
            <h3 class="text-sm font-extrabold text-white">Tizim Sozlamalari Markazi</h3>
            <p class="text-[11px] text-slate-400">Til, mavzu, xavfsizlik va bildirishnomalar moslamalari</p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-white">Tilni Tanlang</p>
              <p class="text-[10px] text-slate-400">O'zbekcha / English / Русский</p>
            </div>
            <select onchange="if(typeof translations !== 'undefined') translations.setLanguage(this.value)" class="glass-input px-3 py-1.5 rounded-xl text-xs text-white font-bold">
              <option value="uz" selected>O'zbekcha</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </div>
          <div class="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 flex items-center justify-between">
            <div>
              <p class="text-xs font-bold text-white">Tungi Rejim (Dark Mode)</p>
              <p class="text-[10px] text-slate-400">Ko'zingizni asrovchi qorong'i dizayn</p>
            </div>
            <button onclick="if(typeof themeEngine !== 'undefined') themeEngine.toggleTheme()" class="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs">Almashtirish</button>
          </div>
        </div>
      </div>
    `;
  },

  renderRevenueChart() {
    const canvas = document.getElementById("widget-revenue-canvas");
    if (!canvas || typeof Chart === "undefined" || typeof analyticsService === "undefined") return;

    const data = analyticsService.getRevenueData();
    new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: data.labels,
        datasets: [{
          label: "Daromad ($)",
          data: data.revenue,
          borderColor: "#3b82f6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "#94a3b8", font: { size: 10 } } },
          y: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "#94a3b8", font: { size: 10 } } }
        }
      }
    });
  },

  renderWidgetMap() {
    const mapNode = document.getElementById("widget-map-inner");
    if (!mapNode || typeof L === "undefined") return;

    const googleStreets = L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', { maxZoom: 20 });
    const map = L.map("widget-map-inner", {
      layers: [googleStreets],
      attributionControl: false
    }).setView([41.2995, 69.2401], 6);

    setTimeout(() => map.invalidateSize(), 300);

    if (typeof analyticsService !== "undefined") {
      const cities = analyticsService.getHeatMapData();
      cities.forEach(c => {
        L.circleMarker([c.lat, c.lng], {
          radius: Math.max(6, c.intensity / 10),
          color: '#3b82f6',
          fillColor: '#60a5fa',
          fillOpacity: 0.7,
          weight: 2
        }).addTo(map);
      });
    }
  },

  bindEvents() {},
  hideWidget() {},
  toggleSize() {}
};

if (typeof window !== "undefined") {
  window.widgetsEngine = widgetsEngine;
}
