/**
 * LogiFlow Freight Component & Rendering Engine
 * Render cards, filters, search, bookmarking, and link to standalone details page
 */

const freightComponent = {
  renderCard(freight) {
    const isHighMatch = (freight.matchScore || 90) >= 90;
    const isMediumMatch = (freight.matchScore || 90) >= 75 && (freight.matchScore || 90) < 90;
    const matchClass = isHighMatch ? "badge-match-high" : isMediumMatch ? "badge-match-medium" : "badge-match-low";

    return `
      <div class="glass-card rounded-3xl p-6 relative flex flex-col justify-between group">
        <div>
          <!-- Header info -->
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${matchClass}">
              <i class="fa-solid fa-sparkles mr-1"></i> ${freight.matchScore || 95}% Moslik
            </span>
            <div class="flex items-center gap-1">
              <button onclick="freightComponent.toggleBookmark('${freight.id}')" class="p-2 text-slate-400 hover:text-amber-400 transition-colors">
                <i class="fa-${freight.isBookmarked ? 'solid text-amber-400' : 'regular'} fa-bookmark text-sm"></i>
              </button>
              <button onclick="freightComponent.shareFreight('${freight.id}')" class="p-2 text-slate-400 hover:text-blue-400 transition-colors">
                <i class="fa-solid fa-share-nodes text-sm"></i>
              </button>
            </div>
          </div>

          <h3 class="text-base font-extrabold text-white mb-2 line-clamp-1 group-hover:text-blue-400 transition-colors">
            ${freight.name}
          </h3>

          <!-- Origin & Destination -->
          <div class="space-y-2 mb-4 text-xs">
            <div class="flex items-center gap-2 text-slate-300">
              <div class="w-2 h-2 rounded-full bg-emerald-400"></div>
              <span class="font-bold">${freight.origin}</span>
            </div>
            <div class="w-0.5 h-3 bg-slate-700 ml-0.75 my-0.5"></div>
            <div class="flex items-center gap-2 text-slate-300">
              <div class="w-2 h-2 rounded-full bg-blue-400"></div>
              <span class="font-bold">${freight.destination}</span>
            </div>
          </div>

          <!-- Specs pills -->
          <div class="flex items-center gap-2 flex-wrap mb-4">
            <span class="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-300">
              <i class="fa-solid fa-weight-hanging text-emerald-400 mr-1"></i>${(freight.weight || 0).toLocaleString()} kg
            </span>
            <span class="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-300">
              <i class="fa-solid fa-cube text-blue-400 mr-1"></i>${freight.volume || 0} m³
            </span>
            <span class="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-300">
              <i class="fa-solid fa-truck text-purple-400 mr-1"></i>${freight.truckType || "Truck"}
            </span>
          </div>
        </div>

        <!-- Footer & Action -->
        <div class="pt-4 border-t border-slate-800/80 flex items-center justify-between mt-2">
          <div>
            <span class="text-[10px] text-slate-400 block font-semibold">Maksimal Taklif</span>
            <span class="text-lg font-black text-emerald-400">$${(freight.maxPrice || 0).toLocaleString()}</span>
          </div>
          <a href="freight-details.html?id=${freight.id}" class="btn-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-blue-600/20">
            <span>Batafsil</span>
            <i class="fa-solid fa-arrow-right text-[10px]"></i>
          </a>
        </div>
      </div>
    `;
  },

  toggleBookmark(freightId) {
    const list = storage.getCollection(storage.keys.FAVORITES);
    const idx = list.indexOf(freightId);
    if (idx !== -1) {
      list.splice(idx, 1);
    } else {
      list.push(freightId);
      if (typeof activityLogService !== "undefined") {
        activityLogService.log("freight_bookmarked", `Freight ${freightId} bookmarked`, { freightId });
      }
    }
    storage.setCollection(storage.keys.FAVORITES, list);
    if (typeof dashboard !== "undefined") dashboard.loadFreightGrid();
  },

  shareFreight(freightId) {
    const url = `${window.location.origin}/freight-details.html?id=${freightId}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      if (typeof dashboard !== "undefined") dashboard.showToast("Yuk havolasi nusxalandi!", "success");
      else alert("Havola nusxalandi!");
    } else {
      alert(`Yuk havolasi: ${url}`);
    }
  }
};
