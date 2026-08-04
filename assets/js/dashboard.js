/**
 * LogiFlow Dashboard & Enterprise Component Integration Engine
 * Manages view switching, Escrow, Documents, Disputes, Contracts, Fuel Calc, and Admin System Monitors.
 */

const dashboard = {
  activeView: "overview",
  charts: {},

  initSidebar() {
    const sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
    const sidebar = document.getElementById("dashboard-sidebar");

    if (sidebarToggleBtn && sidebar) {
      sidebarToggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("-translate-x-full");
      });
    }
  },

  switchView(viewId) {
    this.activeView = viewId;

    const views = document.querySelectorAll(".dashboard-view");
    views.forEach(v => v.classList.add("hidden"));

    const targetView = document.getElementById(`view-${viewId}`);
    if (targetView) {
      targetView.classList.remove("hidden");
    }

    const links = document.querySelectorAll(".sidebar-nav-link");
    links.forEach(link => {
      if (link.getAttribute("data-view") === viewId) {
        link.classList.add("bg-blue-600/20", "text-blue-500", "border-r-4", "border-blue-600", "font-bold");
        link.classList.remove("text-slate-400", "hover:bg-slate-800/40");
      } else {
        link.classList.remove("bg-blue-600/20", "text-blue-500", "border-r-4", "border-blue-600", "font-bold");
        link.classList.add("text-slate-400", "hover:bg-slate-800/40");
      }
    });

    if (viewId === "documents") this.renderDocumentsView();
    if (viewId === "disputes") this.renderDisputesView();
    if (viewId === "contracts") this.renderContractsView();
    if (viewId === "fuel-calc") {
      if (typeof widgetsEngine !== "undefined") {
        widgetsEngine.renderFuelCalculator("carrier-fuel-calc-container");
      }
    }
    if (viewId === "driver-score") this.renderDriverScoreView();
    if (viewId === "system-monitor") {
      if (typeof widgetsEngine !== "undefined") {
        widgetsEngine.renderAdminSystemMonitor("admin-system-monitor-container");
      }
    }

    if (window.i18n) {
      window.i18n.setLanguage(window.i18n.currentLang);
    }
  },

  showToast(message, type = "success") {
    let toastContainer = document.getElementById("toast-container");
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.id = "toast-container";
      toastContainer.className = "fixed bottom-5 right-5 z-50 flex flex-col gap-3 pointer-events-none";
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement("div");
    const bgColor = type === "success" 
      ? "bg-emerald-600 border-emerald-400 text-white" 
      : type === "error" 
      ? "bg-rose-600 border-rose-400 text-white" 
      : "bg-blue-600 border-blue-400 text-white";

    toast.className = `${bgColor} border px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-sm font-semibold pointer-events-auto transition-all transform translate-y-4 opacity-0`;
    toast.innerHTML = `
      <i class="fa-solid fa-${type === 'success' ? 'circle-check' : 'circle-exclamation'} text-lg"></i>
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove("translate-y-4", "opacity-0");
    }, 50);

    setTimeout(() => {
      toast.classList.add("translate-y-4", "opacity-0");
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  // ----------------------------------------------------
  // FEATURE 4: DOCUMENT CENTER VIEW RENDERER
  // ----------------------------------------------------
  renderDocumentsView(targetId = "view-documents-container") {
    const el = document.getElementById(targetId) || document.getElementById("view-documents");
    if (!el || typeof documentService === "undefined") return;

    const docs = documentService.getAllDocuments();
    el.innerHTML = `
      <div class="space-y-6">
        <div class="glass-card rounded-3xl p-6 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-extrabold text-white"><i class="fa-solid fa-folder-closed text-blue-400 mr-2"></i>Hujjatlar va Litsenziyalar Markazi</h2>
            <p class="text-xs text-slate-400 mt-1">Haydovchilik guvohnomasi, CMR sug'urtasi, TIR Carnet va Soliq sertifikatlari</p>
          </div>
          <button onclick="dashboard.openUploadDocModal()" class="btn-primary px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2">
            <i class="fa-solid fa-cloud-arrow-up"></i> Yangi Hujjat Yuklash
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${docs.map(d => `
            <div class="glass-card rounded-3xl p-5 border border-slate-800 relative group flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-lg">
                    <i class="fa-solid ${d.type === 'driver_license' ? 'fa-id-card' : d.type === 'insurance' ? 'fa-shield-halved' : 'fa-file-pdf'}"></i>
                  </div>
                  ${documentService.getStatusBadgeHTML(d.status)}
                </div>
                <h4 class="text-sm font-bold text-white mb-1 line-clamp-1">${d.title}</h4>
                <p class="text-[10px] text-slate-400 font-mono mb-2">Raqam: ${d.documentNumber}</p>
                <div class="space-y-1 text-[11px] text-slate-400 border-t border-slate-800/60 pt-3 mb-4">
                  <p><i class="fa-solid fa-file text-slate-500 mr-1.5"></i>Fayl: <span class="text-slate-300 font-bold">${d.fileName} (${d.fileSize})</span></p>
                  <p><i class="fa-solid fa-calendar text-slate-500 mr-1.5"></i>Muddati: <span class="text-amber-400 font-bold">${new Date(d.expiresAt).toLocaleDateString()}</span></p>
                </div>
              </div>
              <div class="flex items-center gap-2 pt-2 border-t border-slate-800/60">
                <button onclick="dashboard.previewDoc('${d.id}')" class="flex-1 py-2 rounded-xl bg-slate-800/60 hover:bg-blue-600 text-white font-bold text-xs transition-colors">
                  <i class="fa-solid fa-eye mr-1"></i> Ko'rish
                </button>
                <button onclick="dashboard.verifyDoc('${d.id}')" class="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white font-bold text-xs transition-colors" title="Tasdiqlash">
                  <i class="fa-solid fa-check"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  openUploadDocModal() {
    let modal = document.getElementById("modal-upload-doc");
    if (!modal) {
      const html = `
        <div id="modal-upload-doc" class="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
          <div class="glass-panel w-full max-w-md rounded-3xl p-6 bg-slate-900 border border-slate-700 relative">
            <button onclick="document.getElementById('modal-upload-doc').classList.add('hidden')" class="absolute top-5 right-5 text-slate-400 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
            <h3 class="text-base font-extrabold text-white mb-3">Hujjat Yuklash</h3>
            <div class="space-y-3">
              <div>
                <label class="text-xs text-slate-400 font-bold">Hujjat Nomi</label>
                <input type="text" id="doc-title-in" class="w-full glass-input px-3 py-2 rounded-xl text-xs text-white mt-1" value="Texnik Ko'rik Guvohnomasi">
              </div>
              <div>
                <label class="text-xs text-slate-400 font-bold">Amal Qilish Muddati</label>
                <input type="date" id="doc-exp-in" class="w-full glass-input px-3 py-2 rounded-xl text-xs text-white mt-1" value="2027-12-31">
              </div>
              <button onclick="dashboard.submitUploadDoc()" class="w-full btn-primary py-2.5 rounded-xl text-xs font-bold mt-2">Yuklash va Tekshiruvga Yuborish</button>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML("beforeend", html);
      modal = document.getElementById("modal-upload-doc");
    }
    modal.classList.remove("hidden");
  },

  submitUploadDoc() {
    const title = document.getElementById("doc-title-in").value;
    const exp = document.getElementById("doc-exp-in").value;
    if (typeof documentService !== "undefined") {
      documentService.uploadDocument({ title, expiresAt: new Date(exp).toISOString() });
      this.showToast("Hujjat tekshirish uchun yuborildi!", "success");
      document.getElementById("modal-upload-doc").classList.add("hidden");
      this.renderDocumentsView();
    }
  },

  previewDoc(docId) {
    this.showToast(`Hujjat ${docId} skaner fayli tayyorlanmoqda...`, "info");
  },

  verifyDoc(docId) {
    if (typeof documentService !== "undefined") {
      documentService.verifyDocument(docId, true);
      this.showToast(`Hujjat ${docId} admin tomonidan tasdiqlandi!`, "success");
      this.renderDocumentsView();
    }
  },

  // ----------------------------------------------------
  // FEATURE 5: DISPUTE CENTER VIEW RENDERER
  // ----------------------------------------------------
  renderDisputesView(targetId = "view-disputes-container") {
    const el = document.getElementById(targetId) || document.getElementById("view-disputes");
    if (!el || typeof disputeService === "undefined") return;

    const disputes = disputeService.getAllDisputes();
    el.innerHTML = `
      <div class="space-y-6">
        <div class="glass-card rounded-3xl p-6 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-extrabold text-white"><i class="fa-solid fa-gavel text-amber-400 mr-2"></i>Nizo va Arbitraj Markazi</h2>
            <p class="text-xs text-slate-400 mt-1">Zavod va tashuvchilar o'rtasidagi kelishmovchiliklar va kompensatsiyalar</p>
          </div>
          <button onclick="dashboard.openNewDisputeModal()" class="btn-primary px-5 py-2.5 rounded-2xl text-xs font-bold">
            <i class="fa-solid fa-plus-circle mr-1"></i> Yangi Da'vo Ochish
          </button>
        </div>

        <div class="space-y-4">
          ${disputes.map(d => `
            <div class="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span class="text-[10px] font-mono text-blue-400 font-black">${d.id} • ${d.freightId}</span>
                  <h3 class="text-sm font-extrabold text-white">${d.freightTitle}</h3>
                </div>
                <div>${disputeService.getStatusBadgeHTML(d.status)}</div>
              </div>
              <p class="text-xs text-slate-300">${d.description}</p>
              <div class="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
                <p class="text-[10px] font-extrabold text-slate-400 uppercase">Muloqot va Qaydlar (${d.messages.length})</p>
                ${d.messages.map(m => `
                  <div class="text-xs border-b border-slate-800/40 pb-1.5 last:border-none">
                    <span class="font-bold text-white">${m.sender} (${m.role}):</span> <span class="text-slate-300">${m.text}</span>
                  </div>
                `).join('')}
              </div>
              <div class="flex items-center justify-between pt-2">
                <span class="text-xs font-black text-rose-400">Nizo Summasi: $${d.amountInDispute}</span>
                <button onclick="dashboard.resolveDispute('${d.id}')" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs">Arbitraj Karorini Chiqarish</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  openNewDisputeModal() {
    this.showToast("Nizo shakllantirish formasi ochildi", "info");
  },

  resolveDispute(disputeId) {
    if (typeof disputeService !== "undefined") {
      disputeService.resolveDispute(disputeId, "resolved_factory");
      this.showToast(`Nizo ${disputeId} hal qilindi va yopildi!`, "success");
      this.renderDisputesView();
    }
  },

  // ----------------------------------------------------
  // FEATURE 13: DIGITAL CONTRACTS VIEW RENDERER
  // ----------------------------------------------------
  renderContractsView(targetId = "view-contracts-container") {
    const el = document.getElementById(targetId) || document.getElementById("view-contracts");
    if (!el || typeof contractService === "undefined") return;

    const contracts = contractService.getAllContracts();
    el.innerHTML = `
      <div class="space-y-6">
        <div class="glass-card rounded-3xl p-6 border border-slate-800 flex items-center justify-between">
          <div>
            <h2 class="text-xl font-extrabold text-white"><i class="fa-solid fa-file-contract text-emerald-400 mr-2"></i>Raqamli Shartnomalar Markazi</h2>
            <p class="text-xs text-slate-400 mt-1">Avtomatik shakllangan va ikki tomonlama raqamli imzolangan hujjatlar</p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${contracts.map(c => `
            <div class="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
              <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                <span class="text-xs font-mono font-black text-blue-400">${c.contractNumber}</span>
                ${contractService.getStatusBadgeHTML(c.status)}
              </div>
              <h3 class="text-sm font-extrabold text-white">${c.freightName}</h3>
              <div class="text-xs text-slate-400 space-y-1">
                <p>Buyurtmachi: <span class="text-white font-bold">${c.factoryName}</span></p>
                <p>Tashuvchi: <span class="text-white font-bold">${c.carrierName}</span></p>
                <p>Kelishilgan Qiymat: <span class="text-emerald-400 font-black">$${c.priceUSD}</span></p>
              </div>
              <div class="flex items-center gap-2 pt-2 border-t border-slate-800">
                <button onclick="window.print()" class="flex-1 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs"><i class="fa-solid fa-print mr-1"></i> Chop Etish / PDF</button>
                <button onclick="dashboard.signContract('${c.id}')" class="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs"><i class="fa-solid fa-signature mr-1"></i> Imzolash</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  signContract(contractId) {
    if (typeof contractService !== "undefined") {
      contractService.signContract(contractId, "carrier");
      this.showToast("Shartnoma raqamli imzo bilan tasdiqlandi!", "success");
      this.renderContractsView();
    }
  },

  renderEscrowDashboard(containerId = "escrow-dashboard-container") {
    const container = document.getElementById(containerId);
    if (!container || typeof escrowService === "undefined") return;

    const stats = escrowService.getEscrowStats();
    const escrows = escrowService.getEscrows();

    container.innerHTML = `
      <div class="space-y-6">
        <div class="glass-card rounded-3xl p-6 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl font-extrabold text-white">Eskrou Xavfsiz To'lov Tizimi</h2>
            <p class="text-xs text-slate-400">Mablag'lar yetkazilgunga qadar xavfsiz saqlanadi.</p>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="glass-card rounded-2xl p-5 border border-slate-800">
            <span class="text-xs text-slate-400 font-bold uppercase">Muzlatilgan Jami Mablag'</span>
            <span class="text-xl font-black text-amber-400 block mt-1">${stats.activeEscrowFormatted}</span>
          </div>
          <div class="glass-card rounded-2xl p-5 border border-slate-800">
            <span class="text-xs text-slate-400 font-bold uppercase">Muvaffaqiyatli O'tkazilgan</span>
            <span class="text-xl font-black text-emerald-400 block mt-1">${stats.completedFormatted}</span>
          </div>
        </div>
      </div>
    `;
  },

  // ----------------------------------------------------
  // FEATURE 10: DRIVER SCORE VIEW
  // ----------------------------------------------------
  renderDriverScoreView(targetId = "carrier-driver-score-container") {
    const el = document.getElementById(targetId);
    if (!el || typeof scoreService === "undefined") return;

    const driverScore = scoreService.calculateDriverScore();
    const badges = scoreService.getDriverBadges(120);

    el.innerHTML = `
      <div class="space-y-6">
        <div class="glass-card rounded-3xl p-6 border border-slate-800">
          <h2 class="text-xl font-extrabold text-white mb-4"><i class="fa-solid fa-ranking-star text-cyan-400 mr-2"></i>Haydovchi Balli (Driver Score)</h2>
          ${typeof components !== "undefined" ? components.scoreCard(driverScore, "Haydovchi Balli (Driver Score)") : ''}
        </div>

        <div class="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <h3 class="text-base font-extrabold text-white"><i class="fa-solid fa-chart-bar text-blue-400 mr-2"></i>Batafsil Ko'rsatkichlar</h3>
          <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <p class="text-[10px] text-slate-400 font-bold uppercase">Ishonchlilik</p>
              <p class="text-lg font-black text-emerald-400">${driverScore.metrics.reliability}%</p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <p class="text-[10px] text-slate-400 font-bold uppercase">Tezlik</p>
              <p class="text-lg font-black text-blue-400">${driverScore.metrics.speed}%</p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <p class="text-[10px] text-slate-400 font-bold uppercase">Aloqa va Kommunikatsiya</p>
              <p class="text-lg font-black text-purple-400">${driverScore.metrics.communication}%</p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <p class="text-[10px] text-slate-400 font-bold uppercase">Bajarilish Foizi</p>
              <p class="text-lg font-black text-cyan-400">${driverScore.metrics.completionRate}%</p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <p class="text-[10px] text-slate-400 font-bold uppercase">Bekor Qilish</p>
              <p class="text-lg font-black text-rose-400">${driverScore.metrics.cancellationRate}%</p>
            </div>
            <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
              <p class="text-[10px] text-slate-400 font-bold uppercase">Tajriba</p>
              <p class="text-lg font-black text-amber-400">${driverScore.metrics.experienceYears} yil</p>
            </div>
          </div>
        </div>

        <div class="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <h3 class="text-base font-extrabold text-white"><i class="fa-solid fa-trophy text-amber-400 mr-2"></i>Yutuq Nishonlari va Badgelar</h3>
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            ${badges.map(b => `
              <div class="p-4 rounded-2xl bg-gradient-to-br ${b.color} bg-opacity-10 border border-slate-800 flex flex-col items-center text-center space-y-2 group hover:scale-105 transition-transform">
                <div class="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white text-xl">
                  <i class="${b.icon}"></i>
                </div>
                <p class="text-[11px] font-extrabold text-white">${b.title}</p>
                <p class="text-[10px] text-white/70">${b.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  // ----------------------------------------------------
  // CHART HELPER
  // ----------------------------------------------------
  initAnalyticsCharts(canvasId, type = "line", dataConfig = null) {
    const ctx = document.getElementById(canvasId);
    if (!ctx || typeof Chart === "undefined") return;

    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }

    const defaultData = {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
      datasets: [
        { label: "Freight Volume (T)", data: [12000, 19000, 15000, 25000, 22000, 30000, 38000], borderColor: "#3b82f6", backgroundColor: "rgba(59,130,246,0.15)", fill: true, tension: 0.4 },
        { label: "Revenue ($)", data: [85000, 110000, 95000, 140000, 160000, 210000, 245000], borderColor: "#10b981", backgroundColor: "rgba(16,185,129,0.15)", fill: true, tension: 0.4 }
      ]
    };

    this.charts[canvasId] = new Chart(ctx, {
      type,
      data: dataConfig || defaultData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: "#94a3b8", font: { family: "Plus Jakarta Sans", weight: "600" } } } },
        scales: {
          x: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "#94a3b8" } },
          y: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "#94a3b8" } }
        }
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  dashboard.initSidebar();
});
