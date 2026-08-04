/**
 * LogiFlow Enterprise Contract Management Service
 * Generates smart digital logistics contracts, preview modals, digital signatures, and PDF print exports.
 */

const contractService = {
  STORAGE_KEY: "logiflow_contracts",

  getInitialData() {
    return [
      {
        id: "CTR-8001",
        contractNumber: "LF-2026-8001",
        freightId: "FRG-2001",
        freightName: "Toshkent -> Samarqand Paxta Tolasi 20 t",
        factoryName: "SilkRoad Logistics LLC",
        carrierName: "TransAsia Freight Corp",
        priceUSD: 1200,
        createdAt: "2026-07-30T10:00:00Z",
        validUntil: "2026-08-15T00:00:00Z",
        status: "accepted", // pending, accepted, rejected, terminated
        factorySigned: true,
        carrierSigned: true,
        terms: [
          "Tashuvchi yukni ko'rsatilgan manzilga o'z vaqtida butun holatda yetkazib berish majburiyatini oladi.",
          "Zavod yuk ortib bo'lingach va Escrow depozitiga mablag' kiritilgach to'lovni kafolatlaydi.",
          "Xalqaro CMR va yo'l-tashuv qoidalariga to'liq rioya etiladi.",
          "Barcha kelishmovchiliklar LogiFlow arbitraj markazi tomonidan ko'rib chiqiladi."
        ]
      },
      {
        id: "CTR-8002",
        contractNumber: "LF-2026-8002",
        freightId: "FRG-2002",
        freightName: "Farg'ona -> Buxoro Qurilish Materiallari 25 t",
        factoryName: "Fergana Building Materials LLC",
        carrierName: "Express Logistics Group",
        priceUSD: 1850,
        createdAt: "2026-08-01T15:30:00Z",
        validUntil: "2026-08-20T00:00:00Z",
        status: "pending",
        factorySigned: true,
        carrierSigned: false,
        terms: [
          "Tashuvchi transport vositasi texnik sozligini ta'minlaydi.",
          "Qurilish materiallari maxsus brezent bilan qoplanishi shart.",
          "To'lov yetkazib berilgach 24 soat ichida Escrow'dan yechib beriladi."
        ]
      }
    ];
  },

  getAllContracts() {
    if (typeof storageService !== "undefined") {
      let contracts = storageService.get(this.STORAGE_KEY);
      if (!contracts || contracts.length === 0) {
        contracts = this.getInitialData();
        storageService.set(this.STORAGE_KEY, contracts);
      }
      return contracts;
    }
    return this.getInitialData();
  },

  generateContractFromFreight(freight) {
    const contracts = this.getAllContracts();
    const existing = contracts.find(c => c.freightId === freight.id);
    if (existing) return existing;

    const newContract = {
      id: "CTR-" + Math.floor(8000 + Math.random() * 1000),
      contractNumber: "LF-2026-" + Math.floor(8000 + Math.random() * 1000),
      freightId: freight.id,
      freightName: freight.name || `${freight.origin} -> ${freight.destination}`,
      factoryName: freight.company || "Zavod Buyurtmachi",
      carrierName: freight.carrierName || "Tayinlangan Tashuvchi",
      priceUSD: freight.maxPrice || 1500,
      createdAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 15*24*60*60*1000).toISOString(),
      status: "pending",
      factorySigned: true,
      carrierSigned: false,
      terms: [
        "Tashuvchi yukni belgilangan marshrut bo'ylab xavfsiz tashish kafolatini beradi.",
        "Zavod yukni qabul qilib olgandan so'ng Escrow depozitini tasdiqlaydi.",
        "Yo'lda kelib chiqqan fors-major holatlari zudlik bilan bildirilishi shart."
      ]
    };

    contracts.unshift(newContract);
    if (typeof storageService !== "undefined") {
      storageService.set(this.STORAGE_KEY, contracts);
    }
    return newContract;
  },

  signContract(contractId, role = "carrier") {
    const contracts = this.getAllContracts();
    const contract = contracts.find(c => c.id === contractId);
    if (contract) {
      if (role === "carrier") contract.carrierSigned = true;
      if (role === "factory") contract.factorySigned = true;
      if (contract.factorySigned && contract.carrierSigned) {
        contract.status = "accepted";
      }
      if (typeof storageService !== "undefined") {
        storageService.set(this.STORAGE_KEY, contracts);
      }
    }
    return contract;
  },

  getStatusBadgeHTML(status) {
    switch (status) {
      case "accepted":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"><i class="fa-solid fa-file-contract"></i> Imzolangan va Kuchda</span>`;
      case "pending":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-400 border border-amber-500/30"><i class="fa-solid fa-signature"></i> Imzo Kutilmoqda</span>`;
      default:
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-400 border border-rose-500/30">Bekor Qilingan</span>`;
    }
  }
};

if (typeof window !== "undefined") {
  window.contractService = contractService;
}
