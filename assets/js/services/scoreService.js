/**
 * LogiFlow Enterprise Score & Achievement System Service
 * Calculates Driver Score (0-100), Company Trust Score (0-100), and manages Badges.
 */

const scoreService = {
  calculateDriverScore(driverData = {}) {
    const reliability = driverData.reliability || 96; // 30%
    const speed = driverData.speed || 92; // 20%
    const communication = driverData.communication || 95; // 15%
    const completionRate = driverData.completionRate || 98; // 20%
    const cancellationRate = driverData.cancellationRate || 2; // 10% (inverted)
    const experienceYears = Math.min(driverData.experienceYears || 6, 10); // 5%

    const score = Math.round(
      (reliability * 0.30) +
      (speed * 0.20) +
      (communication * 0.15) +
      (completionRate * 0.20) +
      ((100 - cancellationRate) * 0.10) +
      ((experienceYears / 10 * 100) * 0.05)
    );

    return {
      totalScore: Math.min(100, Math.max(0, score)),
      metrics: {
        reliability,
        speed,
        communication,
        completionRate,
        cancellationRate,
        experienceYears
      },
      grade: score >= 90 ? "PRO ELITE" : score >= 80 ? "EXCELLENT" : score >= 70 ? "GOOD" : "STANDARD"
    };
  },

  calculateCompanyTrustScore(companyData = {}) {
    const paymentHistory = companyData.paymentHistory || 98; // 30%
    const completedShipments = Math.min(companyData.completedShipments || 140, 200) / 200 * 100; // 25%
    const disputeRecord = companyData.disputesCount ? Math.max(0, 100 - companyData.disputesCount * 15) : 100; // 20%
    const reviewsRating = ((companyData.rating || 4.9) / 5) * 100; // 15%
    const verifiedStatus = companyData.verified ? 100 : 50; // 10%

    const trustScore = Math.round(
      (paymentHistory * 0.30) +
      (completedShipments * 0.25) +
      (disputeRecord * 0.20) +
      (reviewsRating * 0.15) +
      (verifiedStatus * 0.10)
    );

    return {
      trustScore: Math.min(100, Math.max(0, trustScore)),
      grade: trustScore >= 95 ? "AAA+ PLATINUM" : trustScore >= 85 ? "AA VERIFIED" : "A TRUSTED"
    };
  },

  getDriverBadges(deliveriesCount = 120) {
    const badges = [];
    if (deliveriesCount >= 10) {
      badges.push({ id: "bdg_10", title: "10 Deliveries", icon: "fa-solid fa-truck-ramp-box", color: "from-blue-500 to-indigo-600", desc: "10 ta muvaffaqiyatli reyse" });
    }
    if (deliveriesCount >= 100) {
      badges.push({ id: "bdg_100", title: "100 Deliveries Master", icon: "fa-solid fa-award", color: "from-amber-400 to-yellow-600", desc: "100+ professional reyse" });
    }
    if (deliveriesCount >= 500) {
      badges.push({ id: "bdg_500", title: "500 Legend Driver", icon: "fa-solid fa-crown", color: "from-purple-500 to-pink-600", desc: "500+ fantastik reyse" });
    }
    badges.push({ id: "bdg_fast", title: "Fast Delivery Star", icon: "fa-solid fa-bolt", color: "from-emerald-400 to-teal-600", desc: "Vaqtga qat'iy rioya qiluvchi" });
    badges.push({ id: "bdg_safe", title: "Zero Damage Hero", icon: "fa-solid fa-shield-halved", color: "from-cyan-500 to-blue-600", desc: "Shikastlanishsiz xavfsiz tashuv" });
    return badges;
  },

  getCompanyBadges() {
    return [
      { id: "cmp_top", title: "Top Shipper 2026", icon: "fa-solid fa-medal", color: "from-amber-400 to-orange-500", desc: "Eng ishonchli yuk egasi" },
      { id: "cmp_fast_pay", title: "Instant Escrow Payer", icon: "fa-solid fa-money-bill-wave", color: "from-emerald-400 to-green-600", desc: "Zudlik bilan to'lov qiluvchi" },
      { id: "cmp_zero_disp", title: "Zero Disputes", icon: "fa-solid fa-handshake-angle", color: "from-blue-400 to-indigo-600", desc: "Nizosiz mukammal hamkor" }
    ];
  }
};

if (typeof window !== "undefined") {
  window.scoreService = scoreService;
}
