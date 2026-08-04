/**
 * LogiFlow Offer & Bid Negotiation Service
 */

const biddingService = {
  getOffers() {
    return storage.getCollection(storage.keys.OFFERS);
  },

  getOffersForFreight(freightId) {
    const list = this.getOffers();
    return list.filter(o => o.freightId === freightId);
  },

  submitOffer(offerData) {
    const newOffer = {
      id: "BID-" + Math.floor(10000 + Math.random() * 90000),
      status: "Pending",
      createdAt: new Date().toISOString(),
      timeline: [
        { status: "Submitted", time: new Date().toISOString(), note: `Bid of $${offerData.amount} submitted by carrier.` }
      ],
      ...offerData
    };
    return storage.post(storage.keys.OFFERS, newOffer);
  },

  acceptOffer(id) {
    const offer = storage.getById(storage.keys.OFFERS, id);
    if (!offer) return null;

    offer.timeline.push({ status: "Accepted", time: new Date().toISOString(), note: "Offer accepted by shipper." });
    return storage.put(storage.keys.OFFERS, id, { status: "Accepted", timeline: offer.timeline });
  },

  rejectOffer(id) {
    const offer = storage.getById(storage.keys.OFFERS, id);
    if (!offer) return null;

    offer.timeline.push({ status: "Rejected", time: new Date().toISOString(), note: "Offer declined by shipper." });
    return storage.put(storage.keys.OFFERS, id, { status: "Rejected", timeline: offer.timeline });
  },

  counterOffer(id, counterAmount, note) {
    const offer = storage.getById(storage.keys.OFFERS, id);
    if (!offer) return null;

    offer.timeline.push({ status: "Countered", time: new Date().toISOString(), note: `Counter offer of $${counterAmount}: ${note}` });
    return storage.put(storage.keys.OFFERS, id, { 
      status: "Countered", 
      counterAmount: counterAmount,
      timeline: offer.timeline 
    });
  }
};
