/**
 * LogiFlow Fake Live GPS Truck Simulation Service
 */

const trackingService = {
  activeIntervals: {},

  startLiveTracking(map, startCoords, endCoords, progressCallback) {
    if (!map || !startCoords || !endCoords) return;

    // Draw base route polyline
    const polyline = mapManager.drawRoute(map, startCoords, endCoords, "Live GPS Route");
    const truckMarker = mapManager.addMarker(map, startCoords[0], startCoords[1], "<b>Vehicle in Transit</b><br>Speed: 78 km/h", "truck");

    let step = 0;
    const totalSteps = 100;

    const intervalId = setInterval(() => {
      step++;
      const ratio = step / totalSteps;

      // Linear interpolation between start and end coords
      const currentLat = startCoords[0] + (endCoords[0] - startCoords[0]) * ratio;
      const currentLng = startCoords[1] + (endCoords[1] - startCoords[1]) * ratio;

      if (truckMarker) {
        truckMarker.setLatLng([currentLat, currentLng]);
      }

      // Calculate remaining distance & ETA
      const totalDistance = 320; // km
      const distRemaining = Math.max(0, Math.round(totalDistance * (1 - ratio)));
      const etaMinutes = Math.max(0, Math.round((totalDistance / 75) * 60 * (1 - ratio)));

      if (typeof progressCallback === "function") {
        progressCallback({
          progressPercent: Math.min(100, step),
          distRemaining,
          etaMinutes,
          currentCoords: [currentLat, currentLng]
        });
      }

      if (step >= totalSteps) {
        clearInterval(intervalId);
      }
    }, 2500);

    this.activeIntervals[map._container.id] = intervalId;
    return intervalId;
  },

  stopTracking(containerId) {
    if (this.activeIntervals[containerId]) {
      clearInterval(this.activeIntervals[containerId]);
      delete this.activeIntervals[containerId];
    }
  }
};
