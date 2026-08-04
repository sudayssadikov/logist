/**
 * LogiFlow Escrow Payment System (MVP Simulation)
 * Pure frontend logic with LocalStorage persistence, backend-ready for Click/Payme/Stripe integration.
 * Escrow Flow:
 * 1. Factory creates shipment & locks payment -> Status: 'Locked in escrow' (ESCROW HOLD)
 * 2. Driver starts delivery -> Status: 'Delivery started'
 * 3. Driver marks delivered -> Status: 'Waiting confirmation'
 * 4. Factory confirms delivery -> Status: 'Completed' (ESCROW RELEASED) -> Driver balance increases
 * 5. Admin can view, force release, or cancel transactions.
 */

const escrowService = {
  statuses: {
    PENDING: "Pending",
    LOCKED: "Locked in escrow",
    DELIVERY_STARTED: "Delivery started",
    WAITING_CONFIRMATION: "Waiting confirmation",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled"
  },

  getEscrows() {
    let list = storage.getCollection("nexus_escrow");
    if (!list || list.length === 0) {
      list = this._seedInitialEscrows();
      storage.setCollection("nexus_escrow", list);
    }
    return list;
  },

  getEscrowById(id) {
    const list = this.getEscrows();
    return list.find(e => e.id === id);
  },

  getEscrowsByFreight(freightId) {
    return this.getEscrows().filter(e => e.freightId === freightId);
  },

  getEscrowsByCompany(companyName) {
    return this.getEscrows().filter(e => e.companyName === companyName || e.companyId === companyName);
  },

  getEscrowsByDriver(driverName) {
    return this.getEscrows().filter(e => e.driverName === driverName || e.driverId === driverName);
  },

  /**
   * Step 1 & 3 & 4: Company creates shipment payment & locks funds in Escrow
   */
  createEscrow(data) {
    const amount = parseFloat(data.amount) || 5000000;
    const currency = data.currency || "UZS";
    const user = typeof authService !== "undefined" ? authService.getCurrentUser() : null;

    const escrow = {
      id: "ESC-" + Math.floor(100000 + Math.random() * 900000),
      freightId: data.freightId || "FRG-2001",
      freightTitle: data.freightTitle || "Tekstil mahsulotlari tashish",
      companyId: user ? user.id : "COMP-1000",
      companyName: data.companyName || (user ? `${user.firstName} ${user.lastName}` : "Tashkent Tex Global"),
      driverId: data.driverId || "DRV-1000",
      driverName: data.driverName || "Timur Alimov (Silk Road Express)",
      amount: amount,
      currency: currency,
      amountFormatted: this.formatMoney(amount, currency),
      status: this.statuses.LOCKED, // ESCROW HOLD
      holdDate: new Date().toISOString(),
      releaseDate: null,
      notes: data.notes || "Escrow hold created for freight shipment.",
      timeline: [
        { status: this.statuses.LOCKED, title: "Pul Eskrouda Muzlatildi", description: `${this.formatMoney(amount, currency)} hisobdan muzlatildi (ESCROW HOLD)`, time: new Date().toISOString() }
      ]
    };

    storage.post("nexus_escrow", escrow);

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("escrow_created", `Escrow payment of ${escrow.amountFormatted} locked for ${escrow.freightTitle}`, { escrowId: escrow.id });
    }

    if (typeof notificationService !== "undefined") {
      notificationService.addNotification(
        "Escrow Muzlatildi 🔒",
        `${escrow.companyName} sizga ${escrow.amountFormatted} miqdoridagi to'lovni eskrou tizimida kafolatladi.`,
        "payments",
        "high"
      );
    }

    return escrow;
  },

  /**
   * Step 5: Driver starts delivery
   */
  startDelivery(escrowId) {
    const escrow = this.getEscrowById(escrowId);
    if (!escrow) return null;

    escrow.status = this.statuses.DELIVERY_STARTED;
    escrow.timeline.push({
      status: this.statuses.DELIVERY_STARTED,
      title: "Yetkazib Berish Boshlandi",
      description: "Haydovchi yukni qabul qildi va yo'lga chiqdi",
      time: new Date().toISOString()
    });

    const updated = storage.put("nexus_escrow", escrowId, escrow);

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("escrow_delivery_started", `Delivery started for Escrow ${escrowId}`, { escrowId });
    }

    return updated;
  },

  /**
   * Step 5: Driver marks delivery completed -> Waiting Company Confirmation
   */
  markDeliveryCompleted(escrowId) {
    const escrow = this.getEscrowById(escrowId);
    if (!escrow) return null;

    escrow.status = this.statuses.WAITING_CONFIRMATION;
    escrow.timeline.push({
      status: this.statuses.WAITING_CONFIRMATION,
      title: "Yetkazish Yakunlandi (Tasdiq Kutilmoqda)",
      description: "Haydovchi yukni manzilga yetkazdi. Zavod tasdiqlashi kutilmoqda.",
      time: new Date().toISOString()
    });

    const updated = storage.put("nexus_escrow", escrowId, escrow);

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("escrow_waiting_confirmation", `Driver marked delivery complete for Escrow ${escrowId}`, { escrowId });
    }

    if (typeof notificationService !== "undefined") {
      notificationService.addNotification(
        "Yuk Yetkazildi! 🚚",
        `Haydovchi ${escrow.driverName} yukni yetkazganini bildirdi. Iltimos, to'lovni tasdiqlang.`,
        "payments",
        "high"
      );
    }

    return updated;
  },

  /**
   * Step 6 & 7: Company clicks "Confirm Delivery" -> ESCROW RELEASED -> Driver Balance Increases
   */
  confirmDeliveryAndRelease(escrowId) {
    const escrow = this.getEscrowById(escrowId);
    if (!escrow) return null;

    escrow.status = this.statuses.COMPLETED;
    escrow.releaseDate = new Date().toISOString();
    escrow.timeline.push({
      status: this.statuses.COMPLETED,
      title: "Eskrou O'tkazib Berildi (ESCROW RELEASED)",
      description: `${escrow.amountFormatted} miqdoridagi mablag' haydovchi balansi hisobiga o'tkazildi`,
      time: new Date().toISOString()
    });

    const updated = storage.put("nexus_escrow", escrowId, escrow);

    // Increase driver wallet balance if walletService is available
    if (typeof walletService !== "undefined") {
      walletService.deposit(escrow.amount, `Escrow Release: ${escrow.freightTitle}`);
    }

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("escrow_released", `Escrow payment of ${escrow.amountFormatted} released to driver ${escrow.driverName}`, { escrowId });
    }

    if (typeof notificationService !== "undefined") {
      notificationService.addNotification(
        "To'lov O'tkazildi! 💰",
        `${escrow.companyName} yukni tasdiqladi. ${escrow.amountFormatted} balansingizga tushdi!`,
        "payments",
        "high"
      );
    }

    return updated;
  },

  /**
   * Cancel Escrow transaction (Refund company)
   */
  cancelEscrow(escrowId, reason = "Buyurtma bekor qilindi") {
    const escrow = this.getEscrowById(escrowId);
    if (!escrow) return null;

    escrow.status = this.statuses.CANCELLED;
    escrow.timeline.push({
      status: this.statuses.CANCELLED,
      title: "Eskrou Bekor Qilindi (Mablag' Qaytarildi)",
      description: `Sabab: ${reason}`,
      time: new Date().toISOString()
    });

    const updated = storage.put("nexus_escrow", escrowId, escrow);

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("escrow_cancelled", `Escrow ${escrowId} cancelled. Reason: ${reason}`, { escrowId });
    }

    return updated;
  },

  /**
   * Admin Control Panel Actions
   */
  adminOverrideStatus(escrowId, newStatus) {
    if (newStatus === this.statuses.COMPLETED) {
      return this.confirmDeliveryAndRelease(escrowId);
    } else if (newStatus === this.statuses.CANCELLED) {
      return this.cancelEscrow(escrowId, "Admin tomonidan bekor qilindi");
    }

    const escrow = this.getEscrowById(escrowId);
    if (!escrow) return null;

    escrow.status = newStatus;
    escrow.timeline.push({
      status: newStatus,
      title: `Admin Maqomni O'zgartirdi: ${newStatus}`,
      description: `Administrator tomonidan o'zgartirildi`,
      time: new Date().toISOString()
    });

    return storage.put("nexus_escrow", escrowId, escrow);
  },

  /**
   * Statistics computation for Escrow Dashboard
   */
  getEscrowStats() {
    const escrows = this.getEscrows();
    const locked = escrows.filter(e => e.status === this.statuses.LOCKED || e.status === this.statuses.DELIVERY_STARTED);
    const waiting = escrows.filter(e => e.status === this.statuses.WAITING_CONFIRMATION);
    const completed = escrows.filter(e => e.status === this.statuses.COMPLETED);
    const pending = escrows.filter(e => e.status === this.statuses.PENDING);

    const totalLockedVolume = locked.reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalCompletedVolume = completed.reduce((sum, e) => sum + (e.amount || 0), 0);

    return {
      totalTransactions: escrows.length,
      activeEscrowMoney: totalLockedVolume,
      activeEscrowFormatted: this.formatMoney(totalLockedVolume, "UZS"),
      completedMoney: totalCompletedVolume,
      completedFormatted: this.formatMoney(totalCompletedVolume, "UZS"),
      lockedCount: locked.length,
      waitingCount: waiting.length,
      completedCount: completed.length,
      pendingCount: pending.length,
      recent: escrows.slice(0, 10)
    };
  },

  formatMoney(amount, currency = "UZS") {
    if (currency === "UZS") {
      return (amount || 0).toLocaleString("uz-UZ") + " UZS";
    }
    return "$" + (amount || 0).toLocaleString();
  },

  getStatusBadgeClass(status) {
    const map = {
      [this.statuses.LOCKED]: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      [this.statuses.DELIVERY_STARTED]: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      [this.statuses.WAITING_CONFIRMATION]: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      [this.statuses.COMPLETED]: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      [this.statuses.CANCELLED]: "bg-rose-500/20 text-rose-400 border-rose-500/30",
      [this.statuses.PENDING]: "bg-slate-500/20 text-slate-400 border-slate-500/30"
    };
    return map[status] || "bg-slate-500/20 text-slate-400 border-slate-500/30";
  },

  getStatusIcon(status) {
    const map = {
      [this.statuses.LOCKED]: "fa-lock text-amber-400",
      [this.statuses.DELIVERY_STARTED]: "fa-truck-fast text-blue-400",
      [this.statuses.WAITING_CONFIRMATION]: "fa-hourglass-half text-purple-400",
      [this.statuses.COMPLETED]: "fa-circle-check text-emerald-400",
      [this.statuses.CANCELLED]: "fa-ban text-rose-400",
      [this.statuses.PENDING]: "fa-clock text-slate-400"
    };
    return map[status] || "fa-circle-info text-slate-400";
  },

  _seedInitialEscrows() {
    return [
      {
        id: "ESC-884101",
        freightId: "FRG-2001",
        freightTitle: "Tekstil mahsulotlari tashish (Tashkent -> Samarkand)",
        companyId: "COMP-1000",
        companyName: "Tashkent Tex Global",
        driverId: "DRV-1000",
        driverName: "Timur Alimov (Silk Road Express)",
        amount: 5000000,
        currency: "UZS",
        amountFormatted: "5 000 000 UZS",
        status: this.statuses.LOCKED,
        holdDate: new Date(Date.now() - 86400000).toISOString(),
        releaseDate: null,
        notes: "Muzlatilgan to'lov: 5,000,000 UZS (ESCROW HOLD)",
        timeline: [
          { status: this.statuses.LOCKED, title: "Pul Eskrouda Muzlatildi", description: "5 000 000 UZS hisobdan muzlatildi (ESCROW HOLD)", time: new Date(Date.now() - 86400000).toISOString() }
        ]
      },
      {
        id: "ESC-884102",
        freightId: "FRG-2002",
        freightTitle: "Meva va sabzavotlar (Fergana -> Tashkent)",
        companyId: "COMP-1002",
        companyName: "Fergana Agro Export LLC",
        driverId: "DRV-1001",
        driverName: "Jasur Tursunov (Orient Express)",
        amount: 8500000,
        currency: "UZS",
        amountFormatted: "8 500 000 UZS",
        status: this.statuses.WAITING_CONFIRMATION,
        holdDate: new Date(Date.now() - 172800000).toISOString(),
        releaseDate: null,
        notes: "Haydovchi yukni yetkazdi. Zavod tasdiqlashi kutilmoqda.",
        timeline: [
          { status: this.statuses.LOCKED, title: "Pul Eskrouda Muzlatildi", description: "8 500 000 UZS muzlatildi", time: new Date(Date.now() - 172800000).toISOString() },
          { status: this.statuses.DELIVERY_STARTED, title: "Yetkazib Berish Boshlandi", description: "Haydovchi yola chiqdi", time: new Date(Date.now() - 86400000).toISOString() },
          { status: this.statuses.WAITING_CONFIRMATION, title: "Yetkazib Berildi (Tasdiq Kutilmoqda)", description: "Haydovchi yetkazganini ma'lum qildi", time: new Date(Date.now() - 18000000).toISOString() }
        ]
      },
      {
        id: "ESC-884103",
        freightId: "FRG-2003",
        freightTitle: "Sanoat uskunalari (Bukhara -> Navoi)",
        companyId: "COMP-1004",
        companyName: "Bukhara Trading Co",
        driverId: "DRV-1002",
        driverName: "Alisher Karimov",
        amount: 12000000,
        currency: "UZS",
        amountFormatted: "12 000 000 UZS",
        status: this.statuses.COMPLETED,
        holdDate: new Date(Date.now() - 432000000).toISOString(),
        releaseDate: new Date(Date.now() - 86400000).toISOString(),
        notes: "To'lov o'tkazib berildi (ESCROW RELEASED)",
        timeline: [
          { status: this.statuses.LOCKED, title: "Pul Muzlatildi", description: "12 000 000 UZS", time: new Date(Date.now() - 432000000).toISOString() },
          { status: this.statuses.COMPLETED, title: "Eskrou O'tkazildi (RELEASED)", description: "Haydovchi balansiga tushdi", time: new Date(Date.now() - 86400000).toISOString() }
        ]
      }
    ];
  }
};
