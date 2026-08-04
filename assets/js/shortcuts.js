/**
 * LogiFlow Enterprise Global Command Palette & Keyboard Shortcuts Engine
 * Ctrl+K Command Palette with fuzzy search across Drivers, Companies, Cargo, Invoices, Wallet, Reports, Users, Settings, Navigation.
 * Supports keyboard navigation (ArrowUp, ArrowDown, Enter, Escape) and quick action shortcuts.
 */

const shortcuts = {
  selectedIndex: 0,
  currentResults: [],

  init() {
    this.bindKeyboardShortcuts();
  },

  goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      const isHtmlSubdir = window.location.pathname.includes('/html/');
      window.location.href = isHtmlSubdir ? "../index.html" : "index.html";
    }
  },

  bindKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      // Alt + LeftArrow: Go Back
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        this.goBack();
      }

      // Ctrl+K or Cmd+K: Open Global Command Palette
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        this.openGlobalSearchModal();
      }

      // Ctrl+N or Cmd+N: Quick Action (New Freight)
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        window.location.href = "factory.html";
      }

      // Ctrl+Shift+N: Notifications
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        this.openNotificationCenterModal();
      }

      // Ctrl+D: Theme Toggle
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        if (typeof themeEngine !== "undefined") {
          themeEngine.toggleTheme();
        }
      }

      // Escape: Close active modals
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.add("hidden"));
      }
    });
  },

  openGlobalSearchModal() {
    let searchModal = document.getElementById("modal-global-search");
    if (!searchModal) {
      const modalHTML = `
        <div id="modal-global-search" class="fixed inset-0 z-50 modal-backdrop flex items-start justify-center pt-16 p-4">
          <div class="glass-panel w-full max-w-2xl rounded-3xl p-6 bg-slate-900/95 border border-slate-700 shadow-2xl relative flex flex-col max-h-[85vh]" role="dialog" aria-label="Global Command Palette">
            <div class="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-md bg-blue-600/20 text-blue-400 text-[10px] font-black uppercase tracking-wider">Command Palette</span>
                <span class="text-xs text-slate-400">Ctrl + K</span>
              </div>
              <button onclick="document.getElementById('modal-global-search').classList.add('hidden')" class="text-slate-400 hover:text-white" aria-label="Yopish">
                <i class="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>
            <div class="relative mb-3">
              <i class="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"></i>
              <input type="text" id="global-search-input" onkeyup="shortcuts.handleInputKey(event)" oninput="shortcuts.handleLiveSearch(this.value)" class="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-sm text-white font-bold placeholder-slate-500 focus:ring-2 focus:ring-blue-500" placeholder="Yuklar, haydovchilar, kompaniyalar, invoice, sozlamalar yoki tezkor amallar... (Ctrl+K)">
            </div>
            <div id="global-search-results" class="flex-1 overflow-y-auto space-y-1.5 pr-1">
              ${this.getQuickActionsHTML()}
            </div>
            <div class="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <div class="flex items-center gap-3">
                <span><kbd class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">↑↓</kbd> Navigatsiya</span>
                <span><kbd class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">↵</kbd> Tanlash</span>
                <span><kbd class="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">ESC</kbd> Chiqish</span>
              </div>
              <span class="text-blue-400 font-bold">LogiFlow 3.0 Enterprise</span>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML("beforeend", modalHTML);
      searchModal = document.getElementById("modal-global-search");
    }
    searchModal.classList.remove("hidden");
    const input = document.getElementById("global-search-input");
    input.value = "";
    this.selectedIndex = 0;
    document.getElementById("global-search-results").innerHTML = this.getQuickActionsHTML();
    setTimeout(() => input.focus(), 50);
  },

  navigateTo(page) {
    const isInHtmlFolder = window.location.pathname.includes('/html/');
    if (page === 'index.html') {
      window.location.href = isInHtmlFolder ? '../index.html' : 'index.html';
    } else {
      window.location.href = isInHtmlFolder ? page : `html/${page}`;
    }
  },

  getQuickActionsHTML() {
    const t = (key, fallback) => (typeof i18n !== "undefined" && i18n.t) ? i18n.t(key) : fallback;
    return `
      <div class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">${t("quickActionsTitle", "Tezkor Amallar va Sahifalar")}</div>
      <div onclick="shortcuts.navigateTo('factory.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center"><i class="fa-solid fa-plus"></i></div>
          <div><p class="text-xs font-bold text-white">${t("dashCreateFreight", "Yangi yuk e'lon qilish")}</p><p class="text-[10px] text-slate-400">Factory portal</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Ctrl + N</span>
      </div>
      <div onclick="shortcuts.navigateTo('settings.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center"><i class="fa-solid fa-sliders"></i></div>
          <div><p class="text-xs font-bold text-white">${t("settingsTitle", "Sozlamalar Markazi")}</p><p class="text-[10px] text-slate-400">Settings Center</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Settings</span>
      </div>
      <div onclick="shortcuts.navigateTo('disputes.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center"><i class="fa-solid fa-scale-unbalanced"></i></div>
          <div><p class="text-xs font-bold text-white">${t("disputeTitle", "Nizolar Markazi")}</p><p class="text-[10px] text-slate-400">Dispute Management</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Dispute</span>
      </div>
      <div onclick="shortcuts.navigateTo('file-manager.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center"><i class="fa-solid fa-folder-closed"></i></div>
          <div><p class="text-xs font-bold text-white">${t("fileManagerTitle", "Fayllar Boshqaruvi")}</p><p class="text-[10px] text-slate-400">File Manager UI</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Files</span>
      </div>
      <div onclick="shortcuts.navigateTo('help.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center"><i class="fa-solid fa-circle-question"></i></div>
          <div><p class="text-xs font-bold text-white">${t("helpTitle", "Yordam Markazi va Qo'llanma")}</p><p class="text-[10px] text-slate-400">Help Center & FAQ</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Help</span>
      </div>
      <div onclick="shortcuts.navigateTo('analytics.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center"><i class="fa-solid fa-chart-line"></i></div>
          <div><p class="text-xs font-bold text-white">${t("analyticsTitle", "Analitika va BI Boshqaruv Paneli")}</p><p class="text-[10px] text-slate-400">Analytics & BI Dashboard</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">BI Analytics</span>
      </div>
      <div onclick="shortcuts.navigateTo('telematics.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center"><i class="fa-solid fa-truck-microchip"></i></div>
          <div><p class="text-xs font-bold text-white">${t("telematicsTitle", "Transport Parki va Telemetriya Nazorati")}</p><p class="text-[10px] text-slate-400">Fleet Telematics & Diagnostics</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Fleet</span>
      </div>
      <div onclick="shortcuts.navigateTo('chat.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center"><i class="fa-solid fa-paper-plane"></i></div>
          <div><p class="text-xs font-bold text-white">${t("chatTitle", "Jonli Chat va Xabarlashuv")}</p><p class="text-[10px] text-slate-400">Direct Messenger & Voice Calls</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Direct Chat</span>
      </div>
      <div onclick="shortcuts.navigateTo('invoices.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center"><i class="fa-solid fa-file-invoice-dollar"></i></div>
          <div><p class="text-xs font-bold text-white">${t("invoiceTitle", "PDF Invoys va e-CMR Generatori")}</p><p class="text-[10px] text-slate-400">PDF Tax Invoice & e-CMR Consignment Note</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">PDF Invoices</span>
      </div>
      <div onclick="shortcuts.navigateTo('status.html')" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center"><i class="fa-solid fa-signal"></i></div>
          <div><p class="text-xs font-bold text-white">${t("navStatus", "Tizim Holati Monitori")}</p><p class="text-[10px] text-slate-400">System Status</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Status</span>
      </div>
      <div onclick="shortcuts.openNotificationCenterModal()" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center"><i class="fa-solid fa-bell"></i></div>
          <div><p class="text-xs font-bold text-white">${t("dashNotifications", "Bildirishnomalar Markazi")}</p><p class="text-[10px] text-slate-400">Notification Center</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Ctrl + Shift + N</span>
      </div>
      <div onclick="if(typeof onboardingService !== 'undefined') onboardingService.resetOnboarding()" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/50 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center"><i class="fa-solid fa-compass"></i></div>
          <div><p class="text-xs font-bold text-white">Platforma Bo'ylab Tur (Restart Tour)</p><p class="text-[10px] text-slate-400">Onboarding Tour</p></div>
        </div>
        <span class="text-[10px] font-mono text-slate-400">Tour</span>
      </div>
    `;
  },

  handleInputKey(e) {
    const items = document.querySelectorAll("#global-search-results .cmd-item");
    if (!items || items.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % items.length;
      this.updateSelection(items);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + items.length) % items.length;
      this.updateSelection(items);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items[this.selectedIndex]) {
        items[this.selectedIndex].click();
      }
    }
  },

  updateSelection(items) {
    items.forEach((item, idx) => {
      if (idx === this.selectedIndex) {
        item.classList.add("bg-blue-600/30", "border-blue-500");
        item.scrollIntoView({ block: "nearest" });
      } else {
        item.classList.remove("bg-blue-600/30", "border-blue-500");
      }
    });
  },

  handleLiveSearch(query) {
    const container = document.getElementById("global-search-results");
    if (!query || query.trim().length < 1) {
      container.innerHTML = this.getQuickActionsHTML();
      this.selectedIndex = 0;
      return;
    }

    const q = query.toLowerCase().trim();
    let results = [];

    // Search Freights
    if (typeof freightService !== "undefined") {
      const freights = freightService.getAllFreights();
      freights.forEach(f => {
        if ((f.name && f.name.toLowerCase().includes(q)) || (f.origin && f.origin.toLowerCase().includes(q)) || (f.destination && f.destination.toLowerCase().includes(q)) || (f.cargoType && f.cargoType.toLowerCase().includes(q))) {
          results.push({
            type: "Yuklar",
            icon: "fa-solid fa-box",
            title: f.name || `${f.origin} -> ${f.destination}`,
            subtitle: `${f.origin} -> ${f.destination} (${f.cargoType || 'Umumiy yuk'})`,
            price: `$${(f.maxPrice || 0).toLocaleString()}`,
            url: `freight-details.html?id=${f.id}`
          });
        }
      });
    }

    // Search Drivers
    if (typeof driverService !== "undefined") {
      const drivers = driverService.getAllDrivers ? driverService.getAllDrivers() : [];
      drivers.forEach(d => {
        if ((d.name && d.name.toLowerCase().includes(q)) || (d.phone && d.phone.toLowerCase().includes(q)) || (d.truckType && d.truckType.toLowerCase().includes(q))) {
          results.push({
            type: "Haydovchilar",
            icon: "fa-solid fa-user-gear",
            title: d.name,
            subtitle: `${d.truckType} • Tel: ${d.phone || '+998 90 123 45 67'}`,
            badge: "PRO",
            url: `driver-profile.html?id=${d.id}`
          });
        }
      });
    }

    // Search Companies
    if (typeof companyService !== "undefined") {
      const companies = companyService.getAllCompanies ? companyService.getAllCompanies() : [];
      companies.forEach(c => {
        if ((c.name && c.name.toLowerCase().includes(q)) || (c.city && c.city.toLowerCase().includes(q))) {
          results.push({
            type: "Kompaniyalar",
            icon: "fa-solid fa-building",
            title: c.name,
            subtitle: `${c.city || 'Toshkent'} • Logistika Hamkor`,
            badge: "Verified",
            url: `company-profile.html?id=${c.id}`
          });
        }
      });
    }

    // Search Invoices & Navigation
    const systemLinks = [
      { title: "Invoyslar va Hisob-fakturalar", subtitle: "Moliya hujjatlari", icon: "fa-solid fa-file-invoice-dollar", url: "factory.html#invoices" },
      { title: "Escrow Depozit Balansi", subtitle: "Xavfsiz hisob-kitob", icon: "fa-solid fa-shield-halved", url: "factory.html#escrow" },
      { title: "Hujjatlar Markazi", subtitle: "Litsenziya va pasportlar", icon: "fa-solid fa-folder-closed", url: "carrier.html#documents" },
      { title: "Nizo va Arbitraj Markazi", subtitle: "Da'volar va kompensatsiyalar", icon: "fa-solid fa-gavel", url: "admin.html#disputes" },
      { title: "Tizim Sozlamalari", subtitle: "Til, parollar, xavfsizlik", icon: "fa-solid fa-gear", url: "admin.html#settings" },
      { title: "Yordam va Support Markazi", subtitle: "FAQ, video qo'llanmalar", icon: "fa-solid fa-headset", url: "index.html#help" }
    ];

    systemLinks.forEach(link => {
      if (link.title.toLowerCase().includes(q) || link.subtitle.toLowerCase().includes(q)) {
        results.push({
          type: "Tizim Navigatsiyasi",
          icon: link.icon,
          title: link.title,
          subtitle: link.subtitle,
          url: link.url
        });
      }
    });

    if (results.length === 0) {
      container.innerHTML = `
        <div class="text-center py-8">
          <i class="fa-solid fa-magnifying-glass text-3xl text-slate-600 mb-2"></i>
          <p class="text-xs text-slate-400 font-bold">"${query}" bo'yicha hech narsa topilmadi</p>
          <p class="text-[10px] text-slate-500 mt-1">Boshqa so'z bilan qidirib ko'ring</p>
        </div>
      `;
      return;
    }

    this.currentResults = results;
    this.selectedIndex = 0;

    let html = "";
    results.slice(0, 10).forEach((res, idx) => {
      const isSelected = idx === 0;
      html += `
        <div onclick="window.location.href='${res.url}'" class="cmd-item flex items-center justify-between p-3 rounded-2xl bg-slate-800/40 hover:bg-blue-600/20 border border-slate-800 cursor-pointer transition-all ${isSelected ? 'bg-blue-600/30 border-blue-500' : ''}">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-xl bg-slate-700/50 text-blue-400 flex items-center justify-center text-sm">
              <i class="${res.icon}"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-white">${res.title}</p>
              <p class="text-[10px] text-slate-400">${res.subtitle}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            ${res.price ? `<span class="text-xs font-extrabold text-emerald-400">${res.price}</span>` : ''}
            <span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">${res.type}</span>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  openNotificationCenterModal() {
    let modal = document.getElementById("modal-notification-center");
    if (!modal) {
      const modalHTML = `
        <div id="modal-notification-center" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
          <div class="glass-panel w-full max-w-2xl rounded-3xl p-6 bg-slate-900/95 border border-slate-700 shadow-2xl relative flex flex-col max-h-[85vh]">
            <div class="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-bell text-amber-400 text-lg"></i>
                <h3 class="text-base font-extrabold text-white">Bildirishnomalar Markazi</h3>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="if(typeof notificationService !== 'undefined') { notificationService.markAllAsRead(); shortcuts.openNotificationCenterModal(); }" class="text-xs text-blue-400 hover:underline font-bold mr-2">Hamma o'qilgan</button>
                <button onclick="document.getElementById('modal-notification-center').classList.add('hidden')" class="text-slate-400 hover:text-white">
                  <i class="fa-solid fa-xmark text-lg"></i>
                </button>
              </div>
            </div>
            <div id="notif-center-list" class="flex-1 overflow-y-auto space-y-2 pr-1"></div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML("beforeend", modalHTML);
      modal = document.getElementById("modal-notification-center");
    }

    if (typeof notificationService !== "undefined") {
      const notifs = notificationService.getActiveNotifications();
      document.getElementById("notif-center-list").innerHTML = notifs.map(n => `
        <div class="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-800 flex items-start gap-3">
          <i class="fa-solid ${notificationService.getCategoryIcon(n.category)} text-base mt-0.5 text-blue-400"></i>
          <div class="flex-1">
            <div class="flex items-center justify-between mb-1">
              <h4 class="text-xs font-bold text-white">${n.title}</h4>
              <span class="text-[10px] text-slate-500">${new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <p class="text-xs text-slate-300">${n.message}</p>
          </div>
        </div>
      `).join('') || `<p class="text-xs text-slate-500 text-center py-6">Bildirishnomalar yo'q.</p>`;
    }

    modal.classList.remove("hidden");
  }
};

document.addEventListener("DOMContentLoaded", () => {
  shortcuts.init();
});
