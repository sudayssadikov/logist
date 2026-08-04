/**
 * LogiFlow Enterprise Proof of Delivery (PoD) Service
 * Manages Cargo Inspection Photos, Signed Bills of Lading (CMR), Digital Signatures, and Receiver Verification.
 */

const deliveryProofService = {
  STORAGE_KEY: "logiflow_delivery_proofs",

  getInitialData() {
    return [
      {
        id: "POD-9001",
        freightId: "FRG-2001",
        driverName: "Rustam Qodirov",
        receiverName: "Shavkat Alimov",
        deliveredAt: "2026-08-01T16:40:00Z",
        cargoCondition: "perfect", // perfect, minor_issue, damaged
        cargoPhotos: [
          "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=600&q=80"
        ],
        signedDocumentUrl: "signed_cmr_frg2001.pdf",
        signatureDataUrl: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNTAiIGhlaWdodD0iNTAiPjxwYXRoIGQ9Ik0xMCAyMCBRIDUwIDUgOTAgMjAgVCAxNDAgMzAiIHN0cm9rZT0iIzJiNjNlYiIgc3Ryb2tlLXdpZHRoPSIyIiBmaWxsPSJub25lIi8+PC9zdmc+",
        notes: "Yuk to'liq miqdorda va benuqson holatda omborga tushirildi.",
        status: "verified"
      }
    ];
  },

  getAllProofs() {
    if (typeof storageService !== "undefined") {
      let proofs = storageService.get(this.STORAGE_KEY);
      if (!proofs || proofs.length === 0) {
        proofs = this.getInitialData();
        storageService.set(this.STORAGE_KEY, proofs);
      }
      return proofs;
    }
    return this.getInitialData();
  },

  getProofByFreightId(freightId) {
    const proofs = this.getAllProofs();
    return proofs.find(p => p.freightId === freightId) || null;
  },

  submitProof(proofData) {
    const proofs = this.getAllProofs();
    const newProof = {
      id: "POD-" + Math.floor(9000 + Math.random() * 1000),
      freightId: proofData.freightId || "FRG-2001",
      driverName: proofData.driverName || "Haydovchi",
      receiverName: proofData.receiverName || "Qabul Qiluvchi Mass'ul",
      deliveredAt: new Date().toISOString(),
      cargoCondition: proofData.cargoCondition || "perfect",
      cargoPhotos: proofData.cargoPhotos && proofData.cargoPhotos.length ? proofData.cargoPhotos : [
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80"
      ],
      signedDocumentUrl: proofData.signedDocumentUrl || "signed_bill_of_lading.pdf",
      signatureDataUrl: proofData.signatureDataUrl || null,
      notes: proofData.notes || "Yuk topshirildi va tekshiruvdan o'tdi.",
      status: "verified"
    };

    proofs.unshift(newProof);
    if (typeof storageService !== "undefined") {
      storageService.set(this.STORAGE_KEY, proofs);
    }
    return newProof;
  }
};

if (typeof window !== "undefined") {
  window.deliveryProofService = deliveryProofService;
}
