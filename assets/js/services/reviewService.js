/**
 * LogiFlow 5-Star Rating & Review System Service
 */

const reviewService = {
  getReviews() {
    let list = storage.getCollection(storage.keys.REVIEWS);
    if (!list || list.length === 0) {
      list = [
        {
          id: "REV-1",
          authorName: "Jasur Tursunov (Tashkent Tex)",
          targetName: "Silk Road Express",
          rating: 5,
          comment: "Punctual driver, clean trailer, continuous temperature monitoring verified!",
          date: "2026-07-28"
        },
        {
          id: "REV-2",
          authorName: "Timur Alimov (Carrier)",
          targetName: "Fergana Agro Export LLC",
          rating: 5,
          comment: "Fast dock loading, instant payment release upon CMR signature.",
          date: "2026-07-25"
        }
      ];
      storage.setCollection(storage.keys.REVIEWS, list);
    }
    return list;
  },

  addReview(targetName, rating, comment) {
    const user = authService.getCurrentUser();
    const newRev = {
      id: "REV-" + Date.now(),
      authorName: user ? `${user.firstName} ${user.lastName}` : "Verified User",
      targetName,
      rating: Number(rating),
      comment,
      date: new Date().toISOString().split('T')[0]
    };
    return storage.post(storage.keys.REVIEWS, newRev);
  }
};
