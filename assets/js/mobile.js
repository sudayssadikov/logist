/**
 * LogiFlow Mobile UX Enhancement Engine
 * Bottom navigation bar, floating action button, touch gesture support, responsive tables
 */

const mobileEngine = {
  init() {
    this.injectBottomNav();
    this.wrapResponsiveTables();
    this.initTouchGestures();
  },

  injectBottomNav() {
    // Only inject if not already present and on mobile screens
    if (document.getElementById("mobile-bottom-nav")) return;

    const nav = document.createElement("div");
    nav.id = "mobile-bottom-nav";
    nav.className = "md:hidden fixed bottom-0 left-0 right-0 z-50 glass-nav border-t border-slate-800/80 px-4 py-2 flex items-center justify-around bg-slate-950/90 backdrop-blur-xl";

    const path = window.location.pathname;
    const isCarrier = path.includes("carrier");
    const isFactory = path.includes("factory");
    const isAdmin = path.includes("admin");

    nav.innerHTML = `
      <a href="${isAdmin ? 'admin.html' : isCarrier ? 'carrier.html' : 'factory.html'}" class="flex flex-col items-center gap-0.5 text-[10px] font-bold ${path.includes('html') ? 'text-blue-400' : 'text-slate-400'}">
        <i class="fa-solid fa-house text-base"></i>
        <span>Bosh sahifa</span>
      </a>
      <a href="carrier.html" class="flex flex-col items-center gap-0.5 text-[10px] font-bold text-slate-400 hover:text-blue-400">
        <i class="fa-solid fa-boxes-stacked text-base"></i>
        <span>Yuklar</span>
      </a>
      <button onclick="mobileEngine.openQuickActionMenu()" class="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl shadow-lg shadow-blue-600/40 -mt-6 border-4 border-slate-950 active:scale-95 transition-transform">
        <i class="fa-solid fa-plus"></i>
      </button>
      <a href="company-profile.html" class="flex flex-col items-center gap-0.5 text-[10px] font-bold text-slate-400 hover:text-blue-400">
        <i class="fa-solid fa-building text-base"></i>
        <span>Kompaniya</span>
      </a>
      <a href="driver-profile.html" class="flex flex-col items-center gap-0.5 text-[10px] font-bold text-slate-400 hover:text-blue-400">
        <i class="fa-solid fa-user text-base"></i>
        <span>Profil</span>
      </a>
    `;

    document.body.appendChild(nav);
  },

  wrapResponsiveTables() {
    const tables = document.querySelectorAll("table");
    tables.forEach(table => {
      if (!table.parentElement.classList.contains("overflow-x-auto")) {
        const wrapper = document.createElement("div");
        wrapper.className = "overflow-x-auto w-full border border-slate-800/60 rounded-2xl";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }
    });
  },

  initTouchGestures() {
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    document.addEventListener("touchend", (e) => {
      touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe();
    }, { passive: true });

    this.handleSwipe = () => {
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 120) {
        if (diff > 0) {
          // Swipe right - toggle sidebar if hidden
          const sidebar = document.getElementById("sidebar");
          if (sidebar) sidebar.classList.remove("-translate-x-full");
        } else {
          // Swipe left - hide sidebar
          const sidebar = document.getElementById("sidebar");
          if (sidebar) sidebar.classList.add("-translate-x-full");
        }
      }
    };
  },

  openQuickActionMenu() {
    let modal = document.getElementById("modal-mobile-quick-actions");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modal-mobile-quick-actions";
      modal.className = "fixed inset-0 z-50 modal-backdrop flex items-end justify-center p-4";
      modal.innerHTML = `
        <div class="glass-panel w-full max-w-md rounded-3xl p-6 bg-slate-900 border border-slate-800 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 class="text-sm font-extrabold text-white">Tezkor Amallar</h3>
            <button onclick="document.getElementById('modal-mobile-quick-actions').remove()" class="text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <a href="factory.html" class="flex items-center gap-3 p-3 rounded-2xl bg-slate-800/60 text-xs font-bold text-white hover:bg-blue-600 transition-colors">
            <i class="fa-solid fa-plus-circle text-blue-400 text-base"></i> Yangi Yuk E'lon Qilish
          </a>
          <a href="freight-details.html?id=FRG-2001" class="flex items-center gap-3 p-3 rounded-2xl bg-slate-800/60 text-xs font-bold text-white hover:bg-blue-600 transition-colors">
            <i class="fa-solid fa-map-location-dot text-emerald-400 text-base"></i> Marshrut va Xaritani Ko'rish
          </a>
          <a href="carrier.html" class="flex items-center gap-3 p-3 rounded-2xl bg-slate-800/60 text-xs font-bold text-white hover:bg-blue-600 transition-colors">
            <i class="fa-solid fa-truck text-purple-400 text-base"></i> Transport Parkini Boshqarish
          </a>
        </div>
      `;
      document.body.appendChild(modal);
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  mobileEngine.init();
});
