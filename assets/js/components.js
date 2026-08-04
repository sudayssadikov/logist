/**
 * LogiFlow Enterprise Reusable Component Library
 * Factory functions for buttons, cards, 10-step Shipment Timeline, Score Cards, Advanced Tables, Modals, Empty States, Skeletons, etc.
 */

const components = {
  // ============ BREADCRUMB ============
  breadcrumb(items) {
    return `<nav class="flex items-center gap-2 text-xs text-slate-400 mb-4">${items.map((item, i) =>
      i < items.length - 1
        ? `<a href="${item.href || '#'}" class="hover:text-blue-400 transition-colors">${item.label}</a><i class="fa-solid fa-chevron-right text-[8px]"></i>`
        : `<span class="text-white font-bold">${item.label}</span>`
    ).join('')}</nav>`;
  },

  // ============ TABS ============
  tabs(tabItems, activeId, onClickFnName) {
    return `<div class="flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-800 overflow-x-auto">${tabItems.map(t =>
      `<button onclick="${onClickFnName}('${t.id}')" class="px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${t.id === activeId ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'}">${t.icon ? `<i class="fa-solid ${t.icon} mr-1.5"></i>` : ''}${t.label}</button>`
    ).join('')}</div>`;
  },

  // ============ STAT CARD ============
  statCard(opts) {
    return `<div class="glass-card p-5 rounded-2xl">
      <div class="flex items-center justify-between mb-2">
        <span class="text-[11px] text-slate-400 font-semibold">${opts.label}</span>
        <div class="w-8 h-8 rounded-lg ${opts.bgColor || 'bg-blue-500/10'} flex items-center justify-center">
          <i class="fa-solid ${opts.icon} ${opts.color || 'text-blue-400'} text-sm"></i>
        </div>
      </div>
      <span class="text-2xl font-black text-white block">${opts.value}</span>
      ${opts.change ? `<span class="text-[10px] font-bold ${opts.change.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}">${opts.change} vs last month</span>` : ''}
    </div>`;
  },

  // ============ 10-STEP ANIMATED SHIPMENT TIMELINE ============
  shipmentTimeline(currentStepIndex = 5) {
    const steps = [
      { key: "created", title: "Yaratildi", icon: "fa-plus" },
      { key: "published", title: "E'lon Qilindi", icon: "fa-bullhorn" },
      { key: "driver_selected", title: "Haydovchi Tanlandi", icon: "fa-user-check" },
      { key: "escrow_secured", title: "Escrow Band Qilindi", icon: "fa-shield-halved" },
      { key: "loading", title: "Yuk Ortilmoqda", icon: "fa-dolly" },
      { key: "in_transit", title: "Yo'lda (In Transit)", icon: "fa-truck-fast" },
      { key: "checkpoint", title: "Nazorat Posti", icon: "fa-map-pin" },
      { key: "delivered", title: "Manzilga Yetdi", icon: "fa-location-dot" },
      { key: "confirmed", title: "PoD Tasdiqlandi", icon: "fa-file-signature" },
      { key: "escrow_released", title: "Escrow Yechildi", icon: "fa-money-bill-check" }
    ];

    return `
      <div class="w-full py-4 overflow-x-auto">
        <div class="flex items-center justify-between min-w-[750px] relative">
          <div class="absolute top-1/2 left-0 right-0 h-1 bg-slate-800 -translate-y-1/2 z-0"></div>
          <div class="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-blue-600 to-emerald-500 -translate-y-1/2 z-0 transition-all duration-700" style="width: ${(currentStepIndex / (steps.length - 1)) * 100}%"></div>
          
          ${steps.map((s, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            return `
              <div class="relative z-10 flex flex-col items-center group cursor-pointer">
                <div class="w-9 h-9 rounded-2xl flex items-center justify-center text-xs font-black transition-all duration-300 ${isCompleted ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30' : isCurrent ? 'bg-blue-600 text-white ring-4 ring-blue-500/30 animate-pulse' : 'bg-slate-900 text-slate-500 border border-slate-800'}">
                  <i class="fa-solid ${isCompleted ? 'fa-check' : s.icon}"></i>
                </div>
                <span class="text-[10px] font-extrabold mt-2 ${isCurrent ? 'text-blue-400' : isCompleted ? 'text-slate-300' : 'text-slate-500'} whitespace-nowrap">${s.title}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  // ============ DRIVER & COMPANY SCORE CARD ============
  scoreCard(scoreObj, title = "Haydovchi Balli (Driver Score)") {
    const score = scoreObj.totalScore || scoreObj.trustScore || 95;
    const grade = scoreObj.grade || "PRO ELITE";
    const color = score >= 90 ? "emerald" : score >= 75 ? "blue" : "amber";

    return `
      <div class="glass-card rounded-3xl p-5 border border-slate-800 relative overflow-hidden">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-extrabold text-white uppercase">${title}</span>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-${color}-500/20 text-${color}-400 border border-${color}-500/30">${grade}</span>
        </div>
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-${color}-500/10 border border-${color}-500/30 flex flex-col items-center justify-center">
            <span class="text-2xl font-black text-white">${score}</span>
            <span class="text-[9px] text-slate-400 font-bold">/ 100</span>
          </div>
          <div class="flex-1 space-y-1.5">
            ${scoreObj.metrics ? `
              ${this.progressBar(scoreObj.metrics.reliability, "emerald", "Ishonchlilik")}
              ${this.progressBar(scoreObj.metrics.completionRate, "blue", "Bajarilish Foizi")}
            ` : `
              <p class="text-xs text-slate-300 font-bold"><i class="fa-solid fa-shield-check text-emerald-400 mr-1.5"></i>Tizim va moliya tomonidan to'liq tasdiqlangan</p>
            `}
          </div>
        </div>
      </div>
    `;
  },

  // ============ EMPTY STATE ============
  emptyState(icon, title, subtitle, actionBtn = null) {
    return `<div class="flex flex-col items-center justify-center py-16 text-center">
      <div class="w-20 h-20 rounded-3xl bg-slate-800/60 flex items-center justify-center mb-4 border border-slate-800 shadow-xl">
        <i class="fa-solid ${icon} text-3xl text-slate-500"></i>
      </div>
      <h3 class="text-lg font-bold text-white mb-1">${title}</h3>
      <p class="text-xs text-slate-400 max-w-sm">${subtitle}</p>
      ${actionBtn ? `<button onclick="${actionBtn.onClick}" class="btn-primary px-6 py-2.5 rounded-xl text-xs font-bold mt-4"><i class="fa-solid ${actionBtn.icon} mr-1.5"></i>${actionBtn.label}</button>` : ''}
    </div>`;
  },

  // ============ LOADING SKELETON ============
  skeleton(type = "card", count = 3) {
    const items = [];
    for (let i = 0; i < count; i++) {
      if (type === "card") {
        items.push(`<div class="glass-card rounded-2xl p-6 animate-pulse"><div class="h-4 skeleton rounded w-3/4 mb-3"></div><div class="h-3 skeleton rounded w-1/2 mb-4"></div><div class="h-20 skeleton rounded mb-3"></div><div class="grid grid-cols-3 gap-2"><div class="h-8 skeleton rounded"></div><div class="h-8 skeleton rounded"></div><div class="h-8 skeleton rounded"></div></div></div>`);
      } else if (type === "row") {
        items.push(`<div class="flex items-center gap-4 p-4 animate-pulse"><div class="w-10 h-10 skeleton rounded-full"></div><div class="flex-1"><div class="h-3 skeleton rounded w-1/3 mb-2"></div><div class="h-2 skeleton rounded w-1/2"></div></div></div>`);
      } else if (type === "text") {
        items.push(`<div class="animate-pulse space-y-2"><div class="h-3 skeleton rounded w-full"></div><div class="h-3 skeleton rounded w-4/5"></div><div class="h-3 skeleton rounded w-3/5"></div></div>`);
      }
    }
    return items.join('');
  },

  // ============ PAGINATION ============
  pagination(currentPage, totalPages, onClickFnName) {
    if (totalPages <= 1) return '';
    let html = '<div class="flex items-center justify-center gap-1 mt-6">';
    html += `<button onclick="${onClickFnName}(${Math.max(1, currentPage - 1)})" class="w-8 h-8 rounded-lg flex items-center justify-center text-xs ${currentPage === 1 ? 'text-slate-600' : 'text-slate-300 hover:bg-slate-800'}" ${currentPage === 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>`;
    
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);
    for (let p = start; p <= end; p++) {
      html += `<button onclick="${onClickFnName}(${p})" class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${p === currentPage ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}">${p}</button>`;
    }
    
    html += `<button onclick="${onClickFnName}(${Math.min(totalPages, currentPage + 1)})" class="w-8 h-8 rounded-lg flex items-center justify-center text-xs ${currentPage === totalPages ? 'text-slate-600' : 'text-slate-300 hover:bg-slate-800'}" ${currentPage === totalPages ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button>`;
    html += '</div>';
    return html;
  },

  // ============ PROGRESS BAR ============
  progressBar(percent, color = "blue", label = "") {
    return `<div class="w-full">
      ${label ? `<div class="flex items-center justify-between mb-1"><span class="text-[10px] font-bold text-slate-400">${label}</span><span class="text-[10px] font-bold text-white">${percent}%</span></div>` : ''}
      <div class="w-full h-2 rounded-full bg-slate-800"><div class="h-2 rounded-full bg-${color}-500 transition-all" style="width:${percent}%"></div></div>
    </div>`;
  },

  // ============ TIMELINE ============
  timeline(items) {
    return `<div class="relative pl-6 space-y-4 border-l-2 border-slate-800">${items.map(item =>
      `<div class="relative">
        <div class="absolute -left-[25px] w-3 h-3 rounded-full ${item.color || 'bg-blue-500'} border-2 border-slate-900"></div>
        <div class="ml-2">
          <p class="text-xs font-bold text-white">${item.title}</p>
          <p class="text-[10px] text-slate-400">${item.description || ''}</p>
          <p class="text-[10px] text-slate-500 mt-0.5">${item.time || ''}</p>
        </div>
      </div>`
    ).join('')}</div>`;
  },

  // ============ ACCORDION ============
  accordion(items, groupId = "acc") {
    return `<div class="space-y-2">${items.map((item, i) =>
      `<div class="glass-card rounded-xl overflow-hidden border border-slate-800">
        <button onclick="document.getElementById('${groupId}-${i}').classList.toggle('hidden'); this.querySelector('i').classList.toggle('rotate-180')" class="w-full flex items-center justify-between p-4 text-left text-xs font-bold text-white hover:bg-slate-800/40 transition-colors">
          <span>${item.title}</span>
          <i class="fa-solid fa-chevron-down text-slate-400 transition-transform text-[10px]"></i>
        </button>
        <div id="${groupId}-${i}" class="hidden px-4 pb-4 text-xs text-slate-400">${item.content}</div>
      </div>`
    ).join('')}</div>`;
  },

  // ============ MODAL ============
  modal(id, title, content, footerHTML = "") {
    return `<div id="${id}" class="fixed inset-0 z-50 flex items-center justify-center modal-backdrop p-4 hidden" role="dialog" aria-label="${title}">
      <div class="glass-panel w-full max-w-2xl rounded-3xl p-6 bg-slate-900/95 shadow-2xl border border-slate-700 max-h-[90vh] overflow-y-auto relative">
        <button onclick="document.getElementById('${id}').classList.add('hidden')" class="absolute top-5 right-5 text-slate-400 hover:text-white text-xl" aria-label="Yopish"><i class="fa-solid fa-xmark"></i></button>
        <h3 class="text-xl font-extrabold text-white mb-4">${title}</h3>
        <div class="space-y-4">${content}</div>
        ${footerHTML ? `<div class="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-slate-800">${footerHTML}</div>` : ''}
      </div>
    </div>`;
  },

  // ============ BADGE ============
  badge(text, color = "blue") {
    const colors = {
      blue: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      green: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      red: "bg-rose-500/20 text-rose-400 border-rose-500/30",
      amber: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      purple: "bg-violet-500/20 text-violet-400 border-violet-500/30",
      slate: "bg-slate-500/20 text-slate-400 border-slate-500/30"
    };
    return `<span class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${colors[color] || colors.blue}">${text}</span>`;
  },

  // ============ STAR RATING ============
  starRating(rating, max = 5) {
    let html = '';
    for (let i = 1; i <= max; i++) {
      html += `<i class="fa-${i <= Math.round(rating) ? 'solid' : 'regular'} fa-star text-amber-400 text-xs"></i>`;
    }
    return `<div class="flex items-center gap-0.5">${html}<span class="text-xs font-bold text-white ml-1">${rating}</span></div>`;
  },

  // ============ TOAST ============
  showToast(message, type = "success") {
    if (typeof dashboard !== "undefined" && dashboard.showToast) {
      dashboard.showToast(message, type);
    } else {
      alert(message);
    }
  },

  // ============ PROFESSIONAL EMPTY STATE (FEATURE 5) ============
  emptyState(opts) {
    const t = (key, fallback) => (typeof i18n !== "undefined" && i18n.t) ? i18n.t(key) : fallback;
    const icon = opts.icon || "fa-box-open";
    const title = opts.title || t("emptyTitle", "Ma'lumotlar topilmadi");
    const description = opts.description || t("emptyDesc", "Hozircha hech qanday yozuv yoki natija mavjud emas.");
    const primaryBtn = opts.primaryBtn ? `<button onclick="${opts.primaryBtn.onClick}" class="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"><i class="fa-solid ${opts.primaryBtn.icon || 'fa-plus'}"></i> ${opts.primaryBtn.label}</button>` : "";
    const secondaryBtn = opts.secondaryBtn ? `<button onclick="${opts.secondaryBtn.onClick}" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors">${opts.secondaryBtn.label}</button>` : "";

    return `
      <div class="glass-card p-10 rounded-3xl text-center border border-slate-800/80 flex flex-col items-center justify-center my-4">
        <div class="w-20 h-20 rounded-3xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4 animate-warning">
          <i class="fa-solid ${icon} text-3xl"></i>
        </div>
        <h4 class="text-base font-extrabold text-white mb-1">${title}</h4>
        <p class="text-xs text-slate-400 max-w-sm mx-auto mb-6 leading-relaxed">${description}</p>
        <div class="flex items-center gap-3">
          ${primaryBtn}
          ${secondaryBtn}
        </div>
      </div>
    `;
  },

  // ============ SKELETON LOADING COMPONENTS (FEATURE 6) ============
  skeletonCards(count = 3) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="glass-card p-5 rounded-2xl animate-pulse space-y-4 border border-slate-800">
          <div class="flex items-center justify-between">
            <div class="h-4 bg-slate-800 rounded w-1/3"></div>
            <div class="w-8 h-8 bg-slate-800 rounded-lg"></div>
          </div>
          <div class="h-8 bg-slate-800 rounded w-1/2"></div>
          <div class="h-3 bg-slate-800/60 rounded w-2/3"></div>
        </div>
      `;
    }
    return html;
  },

  skeletonTable(rows = 4, cols = 5) {
    let trs = '';
    for (let r = 0; r < rows; r++) {
      let tds = '';
      for (let c = 0; c < cols; c++) {
        tds += `<td class="p-4"><div class="h-4 bg-slate-800/70 rounded ${c === 0 ? 'w-24' : 'w-16'}"></div></td>`;
      }
      trs += `<tr class="border-b border-slate-800/60 animate-pulse">${tds}</tr>`;
    }
    return `
      <div class="overflow-x-auto rounded-2xl glass-card border border-slate-800 p-2">
        <table class="w-full text-left">
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
  },

  skeletonMap() {
    return `
      <div class="w-full h-80 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse flex items-center justify-center">
        <div class="text-center text-slate-600 space-y-2">
          <i class="fa-solid fa-map-location-dot text-4xl animate-bounce"></i>
          <span class="block text-xs font-bold uppercase tracking-wider">Xarita yuklanmoqda...</span>
        </div>
      </div>
    `;
  },

  // ============ FILE MANAGER CARD GENERATOR (FEATURE 17) ============
  fileCard(file) {
    const iconMap = {
      pdf: "fa-file-pdf text-rose-400 bg-rose-500/10",
      doc: "fa-file-word text-blue-400 bg-blue-500/10",
      png: "fa-file-image text-emerald-400 bg-emerald-500/10",
      jpg: "fa-file-image text-emerald-400 bg-emerald-500/10",
      zip: "fa-file-zipper text-amber-400 bg-amber-500/10"
    };
    const iconClass = iconMap[file.ext] || "fa-file-lines text-slate-400 bg-slate-500/10";

    return `
      <div class="glass-card p-4 rounded-2xl border border-slate-800 hover-lift flex items-center justify-between group">
        <div class="flex items-center gap-3 overflow-hidden">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center ${iconClass.split(' ').slice(1).join(' ')}">
            <i class="fa-solid ${iconClass.split(' ')[0]} text-lg"></i>
          </div>
          <div class="truncate">
            <span class="text-xs font-bold text-white block truncate group-hover:text-blue-400 transition-colors">${file.name}</span>
            <span class="text-[10px] text-slate-400">${file.size || '1.2 MB'} • ${file.date || 'Bugun'}</span>
          </div>
        </div>
        <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onclick="alert('Fayl yuklab olindi: ${file.name}')" class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-xs"><i class="fa-solid fa-download"></i></button>
          <button onclick="alert('Fayl ko\\'rish: ${file.name}')" class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-xs"><i class="fa-solid fa-eye"></i></button>
        </div>
      </div>
    `;
  }
};

if (typeof window !== "undefined") {
  window.components = components;
}

