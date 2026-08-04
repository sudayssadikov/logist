/**
 * LogiFlow Enterprise Document Management Service
 * Handles Driver & Factory document verification, previews, uploads, and expiration alerts.
 */

const documentService = {
  STORAGE_KEY: "logiflow_documents",

  getInitialData() {
    return [
      {
        id: "DOC-101",
        ownerId: "USR-DRV-01",
        ownerType: "driver",
        type: "driver_license",
        title: "Haydovchilik Guvohnomasi (CE)",
        fileName: "driver_license_ce.pdf",
        fileSize: "2.4 MB",
        uploadedAt: "2025-11-10T10:00:00Z",
        expiresAt: "2028-11-10T00:00:00Z",
        status: "verified", // verified, pending, expired, rejected
        verifiedBy: "Admin System",
        documentNumber: "AA-9876543"
      },
      {
        id: "DOC-102",
        ownerId: "USR-DRV-01",
        ownerType: "driver",
        type: "passport",
        title: "Fuqaro Pasporti / ID Karta",
        fileName: "passport_scan.pdf",
        fileSize: "1.8 MB",
        uploadedAt: "2025-10-05T14:30:00Z",
        expiresAt: "2030-05-15T00:00:00Z",
        status: "verified",
        verifiedBy: "Admin System",
        documentNumber: "FA-1234567"
      },
      {
        id: "DOC-103",
        ownerId: "USR-DRV-01",
        ownerType: "driver",
        type: "truck_license",
        title: "TIR Carnet & Transport Litsenziyasi",
        fileName: "tir_license_2026.pdf",
        fileSize: "3.1 MB",
        uploadedAt: "2026-01-15T09:20:00Z",
        expiresAt: "2027-01-15T00:00:00Z",
        status: "verified",
        verifiedBy: "Admin Compliance",
        documentNumber: "TL-55443322"
      },
      {
        id: "DOC-104",
        ownerId: "USR-DRV-01",
        ownerType: "driver",
        type: "insurance",
        title: "CMR Xalqaro Sug'urta Polisi",
        fileName: "cmr_insurance.pdf",
        fileSize: "4.0 MB",
        uploadedAt: "2026-02-01T11:00:00Z",
        expiresAt: "2026-12-31T00:00:00Z",
        status: "pending",
        verifiedBy: null,
        documentNumber: "INS-990011"
      },
      {
        id: "DOC-201",
        ownerId: "FAC-1001",
        ownerType: "factory",
        type: "company_license",
        title: "Kompaniya Davlat Ro'yxatidan O'tganlik Guvohnomasi",
        fileName: "company_registration.pdf",
        fileSize: "5.2 MB",
        uploadedAt: "2025-08-20T08:00:00Z",
        expiresAt: "2035-08-20T00:00:00Z",
        status: "verified",
        verifiedBy: "Admin Verification",
        documentNumber: "STIR-304958301"
      },
      {
        id: "DOC-202",
        ownerId: "FAC-1001",
        ownerType: "factory",
        type: "tax_certificate",
        title: "QQS Soliq To'lovchi Guvohnomasi",
        fileName: "vat_certificate.pdf",
        fileSize: "1.2 MB",
        uploadedAt: "2025-09-01T16:00:00Z",
        expiresAt: "2029-12-31T00:00:00Z",
        status: "verified",
        verifiedBy: "Tax System",
        documentNumber: "VAT-88776655"
      }
    ];
  },

  getAllDocuments() {
    if (typeof storageService !== "undefined") {
      let docs = storageService.get(this.STORAGE_KEY);
      if (!docs || docs.length === 0) {
        docs = this.getInitialData();
        storageService.set(this.STORAGE_KEY, docs);
      }
      return docs;
    }
    return this.getInitialData();
  },

  getDocumentsByOwner(ownerId) {
    const docs = this.getAllDocuments();
    return docs.filter(d => d.ownerId === ownerId || !ownerId);
  },

  uploadDocument(docData) {
    const docs = this.getAllDocuments();
    const newDoc = {
      id: "DOC-" + Math.floor(100 + Math.random() * 900),
      ownerId: docData.ownerId || "USR-DRV-01",
      ownerType: docData.ownerType || "driver",
      type: docData.type || "other",
      title: docData.title || "Hujjat",
      fileName: docData.fileName || "document_scan.pdf",
      fileSize: docData.fileSize || "2.0 MB",
      uploadedAt: new Date().toISOString(),
      expiresAt: docData.expiresAt || new Date(Date.now() + 365*24*60*60*1000).toISOString(),
      status: "pending",
      verifiedBy: null,
      documentNumber: docData.documentNumber || ("DOC-NUM-" + Math.floor(10000 + Math.random() * 90000))
    };
    docs.unshift(newDoc);
    if (typeof storageService !== "undefined") {
      storageService.set(this.STORAGE_KEY, docs);
    }
    return newDoc;
  },

  verifyDocument(docId, approved = true) {
    const docs = this.getAllDocuments();
    const doc = docs.find(d => d.id === docId);
    if (doc) {
      doc.status = approved ? "verified" : "rejected";
      doc.verifiedBy = "Admin Inspector";
      if (typeof storageService !== "undefined") {
        storageService.set(this.STORAGE_KEY, docs);
      }
    }
    return doc;
  },

  getStatusBadgeHTML(status) {
    switch (status) {
      case "verified":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"><i class="fa-solid fa-circle-check"></i> Tasdiqlangan</span>`;
      case "pending":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-400 border border-amber-500/30"><i class="fa-solid fa-clock"></i> Tekshirilmoqda</span>`;
      case "expired":
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-400 border border-rose-500/30"><i class="fa-solid fa-triangle-exclamation"></i> Muddati O'tgan</span>`;
      default:
        return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-500/15 text-slate-400 border border-slate-500/30">Rad etilgan</span>`;
    }
  }
};

if (typeof window !== "undefined") {
  window.documentService = documentService;
}
