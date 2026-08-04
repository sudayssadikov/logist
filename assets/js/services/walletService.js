/**
 * LogiFlow Wallet & Payment Center Service
 * Wallet balance, deposits, withdrawals, payment history, transaction tracking
 * Backend-ready: mirrors POST /api/wallet, GET /api/wallet/balance, POST /api/transactions
 */

const walletService = {
  getWallet(userId) {
    const wallets = storage.getCollection(storage.keys.WALLET);
    let wallet = wallets.find(w => w.userId === userId);
    if (!wallet) {
      wallet = {
        id: "WLT-" + Math.floor(1000 + Math.random() * 9000),
        userId: userId || "current",
        balance: 25000,
        currency: "USD",
        isActive: true,
        createdAt: new Date().toISOString()
      };
      storage.post(storage.keys.WALLET, wallet);
    }
    return wallet;
  },

  getCurrentWallet() {
    const user = typeof authService !== "undefined" ? authService.getCurrentUser() : null;
    const userId = user ? user.id : "current";
    return this.getWallet(userId);
  },

  getBalance() {
    return this.getCurrentWallet().balance;
  },

  deposit(amount, description = "Manual deposit") {
    const wallet = this.getCurrentWallet();
    const newBalance = wallet.balance + amount;
    storage.put(storage.keys.WALLET, wallet.id, { balance: newBalance });

    this.addTransaction({
      type: "deposit",
      amount,
      description,
      balanceAfter: newBalance
    });

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("wallet_deposit", `Deposited $${amount}`, { amount });
    }
    return newBalance;
  },

  withdraw(amount, description = "Manual withdrawal") {
    const wallet = this.getCurrentWallet();
    if (wallet.balance < amount) {
      return { success: false, message: "Insufficient balance" };
    }
    const newBalance = wallet.balance - amount;
    storage.put(storage.keys.WALLET, wallet.id, { balance: newBalance });

    this.addTransaction({
      type: "withdrawal",
      amount,
      description,
      balanceAfter: newBalance
    });

    if (typeof activityLogService !== "undefined") {
      activityLogService.log("wallet_withdrawal", `Withdrew $${amount}`, { amount });
    }
    return { success: true, balance: newBalance };
  },

  addTransaction(data) {
    const user = typeof authService !== "undefined" ? authService.getCurrentUser() : null;
    const txn = {
      id: "TXN-" + Math.floor(10000 + Math.random() * 90000),
      userId: user ? user.id : "current",
      userName: user ? `${user.firstName} ${user.lastName}` : "System",
      status: "Completed",
      date: new Date().toISOString(),
      ...data
    };
    return storage.post(storage.keys.TRANSACTIONS, txn);
  },

  getTransactions(userId) {
    const txns = storage.getCollection(storage.keys.TRANSACTIONS);
    if (userId) return txns.filter(t => t.userId === userId);
    return txns;
  },

  getIncomingPayments() {
    return this.getTransactions().filter(t => t.type === "incoming" || t.type === "deposit");
  },

  getOutgoingPayments() {
    return this.getTransactions().filter(t => t.type === "outgoing" || t.type === "withdrawal");
  },

  getTransactionsByDateRange(startDate, endDate) {
    return storage.query(storage.keys.TRANSACTIONS, t => {
      const d = new Date(t.date);
      return d >= new Date(startDate) && d <= new Date(endDate);
    });
  },

  getPaymentStats() {
    const txns = this.getTransactions();
    const incoming = txns.filter(t => t.type === "incoming" || t.type === "deposit");
    const outgoing = txns.filter(t => t.type === "outgoing" || t.type === "withdrawal");
    return {
      totalIncoming: incoming.reduce((s, t) => s + (t.amount || 0), 0),
      totalOutgoing: outgoing.reduce((s, t) => s + (t.amount || 0), 0),
      transactionCount: txns.length,
      balance: this.getBalance()
    };
  }
};
