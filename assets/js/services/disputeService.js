/**
 * LogiFlow Enterprise Dispute Resolution Service
 * Manages freight disputes, claims, evidence upload, chat logs, and admin resolution workflow.
 */

const disputeService = {
  STORAGE_KEY: "logiflow_disputes",

  getInitialData() {
    return [
      {
        id: "DSP-5001",
        freightId: "FRG-2001",
        freightTitle: "Toshkent -> Samarqand (Paxta Tolasi 20 tonna)",
        factoryId: "FAC-1001",
        factoryName: "SilkRoad Logistics LLC",
        carrierId: "CAR-301",
        carrierName: "TransAsia Freight Corp",
        raisedBy: "factory",
        reason: "Cargo Damage",
        description: "Yuk manzilga yetib kelganda 2 ta poddon suv bilan ho'llangan holatda topshirildi.",
        evidenceFiles: ["damaged_cargo_photo1.jpg", "inspection_act.pdf"],
        status: "under_review", // open, under_review, resolved_factory, resolved_carrier, escalated
        amountInDispute: 450,
        createdAt: "2026-08-01T14:20:00Z",
        updatedAt: "2026-08-02T09:10:00Z",
        messages: [
          {
            sender: "SilkRoad Logistics LLC",
            role: "factory",
            text: "Yuk tushirilayotganda suv teggani aniqlandi. Yetkazilgan zarar $450 baholanmoqda.",
            timestamp: "2026-08-01T14:20:00Z"
          },
          {
            sender: "TransAsia Freight Corp",
            role: "carrier",
            text: "Yuk ortilayotganda tent yirtiq emas edi, yo'lda kuchli yomg'ir yog'di.",
            timestamp: "2026-08-01T16:45:00Z"
          },
          {
            sender: "LogiFlow Arbiter",
            role: "admin",
            text: "Hujjatlar va fotosuratlar tekshirilmoqda. Sug'urta kompaniyasi xulosasi kutilmoqda.",
            timestamp: "2026-08-02T09:10:00Z"
          }
        ]
      },
      {
        id: "DSP-5002",
        freightId: "FRG-2003",
        freightTitle: "Andijon -> Toshkent (Meva-sabzavot 18 tonna)",
        factoryId: "FAC-1002",
        factoryName: "Valley Agro Agroholding",
        carrierId: "CAR-304",
        carrierName: "FastExpress Fleet",
        raisedBy: "carrier",
        reason: "Delay in Unloading",
        description: "Yuk mashinasi omborda 18 soat kutib qoldi, bekordan-bekorga kutish kompensatsiyasi to'lanmadi.",
        evidenceFiles: ["gps_log.pdf", "warehouse_entry_receipt.jpg"],
        status: "resolved_carrier",
        amountInDispute: 150,
        createdAt: "2026-07-28T10:00:00Z",
        updatedAt: "2026-07-29T11:30:00Z",
        messages: [
          {
            sender: "FastExpress Fleet",
            role: "carrier",
            text: "Kutish standarti 4 soat edi, amalda 18 soat ushlab turildi.",
            timestamp: "2026-07-28T10:00:00Z"
          },
          {
            sender: "LogiFlow Arbiter",
            role: "admin",
            text: "GPS va darvoza qaydnomalari tasdiqlandi. $150 kompensatsiya Escrow'dan tashuvchiga o'tkazildi.",
            timestamp: "2026-07-29T11:30:00Z"
          }
        ]
      }
    ];
  },

  getAllDisputes() {
    if (typeof storageService !== "undefined") {
      let disputes = storageService.get(this.STORAGE_KEY);
      if (!disputes || disputes.length === 0) {
        disputes = this.getInitialData();
        storageService.set(this.STORAGE_KEY, disputes);
      }
      return disputes;
    }
    return this.getInitialData();
  },

  createDispute(disputeData) {
    const disputes = this.getAllDisputes();
    const newDispute = {
      id: "DSP-" + Math.floor(5000 + Math.random() * 4000),
      freightId: disputeData.freightId || "FRG-2001",
      freightTitle: disputeData.freightTitle || "Yuk Shartnomasi",
      factoryId: disputeData.factoryId || "FAC-1001",
      factoryName: disputeData.factoryName || "Buyurtmachi Zavod",
      carrierId: disputeData.carrierId || "CAR-301",
      carrierName: disputeData.carrierName || "Tashuvchi Kompaniya",
      raisedBy: disputeData.raisedBy || "factory",
      reason: disputeData.reason || "Kechikish / Shikastlanish",
      description: disputeData.description || "Nizo bo'yicha batafsil izoh.",
      evidenceFiles: disputeData.evidenceFiles || ["evidence_photo.jpg"],
      status: "open",
      amountInDispute: parseFloat(disputeData.amountInDispute) || 300,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          sender: disputeData.factoryName || "Da'vogar",
          role: disputeData.raisedBy || "factory",
          text: disputeData.description || "Nizo ochildi.",
          timestamp: new Date().toISOString()
        }
      ]
    };
    disputes.unshift(newDispute);
    if (typeof storageService !== "undefined") {
      storageService.set(this.STORAGE_KEY, disputes);
    }
    return newDispute;
  },

  addMessage(disputeId, sender, role, text) {
    const disputes = this.getAllDisputes();
    const dispute = disputes.find(d => d.id === disputeId);
    if (dispute) {
      dispute.messages.push({
        sender,
        role,
        text,
        timestamp: new Date().toISOString()
      });
      dispute.updatedAt = new Date().toISOString();
      if (typeof storageService !== "undefined") {
        storageService.set(this.STORAGE_KEY, disputes);
      }
    }
    return dispute;
  },

  resolveDispute(disputeId, resolutionStatus) {
    const disputes = this.getAllDisputes();
    const dispute = disputes.find(d => d.id === disputeId);
    if (dispute) {
      dispute.status = resolutionStatus; // resolved_factory, resolved_carrier, escalated
      dispute.updatedAt = new Date().toISOString();
      dispute.messages.push({
        sender: "LogiFlow Admin Arbiter",
        role: "admin",
        text: `Nizo hakamlik arbitraji tomonidan yakunlandi. Holat: ${resolutionStatus}`,
        timestamp: new Date().toISOString()
      });
      if (typeof storageService !== "undefined") {
        storageService.set(this.STORAGE_KEY, disputes);
      }
    }
    return dispute;
  },

  getStatusBadgeHTML(status) {
    switch (status) {
      case "open":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-500/15 text-blue-400 border border-blue-500/30"><i class="fa-solid fa-folder-open"></i> Ochiq Nizo</span>`;
      case "under_review":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-400 border border-amber-500/30"><i class="fa-solid fa-gavel"></i> Ko'rib Chiqilmoqda</span>`;
      case "resolved_factory":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"><i class="fa-solid fa-check-double"></i> Zavod Foydasiga Natija</span>`;
      case "resolved_carrier":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-400 border border-purple-500/30"><i class="fa-solid fa-truck"></i> Tashuvchi Foydasiga Natija</span>`;
      default:
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-400 border border-rose-500/30">Eskalatsiya</span>`;
    }
  }
};

if (typeof window !== "undefined") {
  window.disputeService = disputeService;
}
