/**
 * LogiFlow Google Maps-Grade Interactive Mapping Module
 * CartoDB Voyager / Google Maps HD tile layers, satellite view toggle,
 * location search, geolocation, HD SVG markers, route curves, and auto-invalidation.
 */

const mapManager = {
  activeMaps: new Map(),

  tileLayers: {
    googleStreets: {
      url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      opts: { maxZoom: 20, attribution: '© Google Maps' }
    },
    googleSatellite: {
      url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
      opts: { maxZoom: 20, attribution: '© Google Satellite' }
    },
    cartoVoyager: {
      url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      opts: { maxZoom: 20, subdomains: 'abcd', attribution: '© CARTO / OpenStreetMap' }
    },
    cartoDark: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      opts: { maxZoom: 20, subdomains: 'abcd', attribution: '© CARTO Dark' }
    }
  },

  createMap(containerId, centerCoords = [41.2995, 69.2401], zoom = 7) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    // Clean up previous Leaflet instance if present
    if (container._leaflet_id) {
      container._leaflet_id = null;
      container.innerHTML = "";
    }

    const map = L.map(containerId, {
      zoomControl: false,
      scrollWheelZoom: true,
      fadeAnimation: true,
      zoomAnimation: true
    }).setView(centerCoords, zoom);

    // Default HD Tile Layer
    const baseLayer = L.tileLayer(
      this.tileLayers.googleStreets.url,
      this.tileLayers.googleStreets.opts
    ).addTo(map);

    const satelliteLayer = L.tileLayer(
      this.tileLayers.googleSatellite.url,
      this.tileLayers.googleSatellite.opts
    );

    const darkLayer = L.tileLayer(
      this.tileLayers.cartoDark.url,
      this.tileLayers.cartoDark.opts
    );

    // Google Maps Style Controls
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Layer Switcher Control
    const baseMaps = {
      "🗺️ Google Xarita (Streets)": baseLayer,
      "🛰️ Sun'niy Yo'ldosh (Satellite)": satelliteLayer,
      "🌙 Tungi Rejim (Dark)": darkLayer
    };
    L.control.layers(baseMaps, null, { position: 'topright' }).addTo(map);

    // Custom Map Controls Container (My Location & Search)
    this.addGoogleMapsControls(map, containerId);

    // Store map instance
    this.activeMaps.set(containerId, map);

    // Fix map rendering when container size changes
    setTimeout(() => map.invalidateSize(), 300);

    return map;
  },

  addGoogleMapsControls(map, containerId) {
    // Add My Location Button
    const locationBtn = L.control({ position: 'topleft' });
    locationBtn.onAdd = () => {
      const div = L.DomUtil.create('div', 'leaflet-bar');
      div.innerHTML = `
        <button type="button" title="Mening Joylashuvim" class="w-9 h-9 bg-slate-900/90 text-white rounded-xl flex items-center justify-center hover:bg-blue-600 transition-colors shadow-lg border border-slate-700/80">
          <i class="fa-solid fa-crosshairs text-sm"></i>
        </button>
      `;
      div.onclick = (e) => {
        e.stopPropagation();
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const lat = pos.coords.latitude;
              const lng = pos.coords.longitude;
              map.flyTo([lat, lng], 13, { duration: 1.5 });
              this.addMarker(map, lat, lng, "<b>Sizning Joylashuvungiz</b>", "user");
            },
            () => alert("Joylashuvni aniqlashga ruxsat berilmadi.")
          );
        }
      };
      return div;
    };
    locationBtn.addTo(map);
  },

  createCustomIcon(type = "default") {
    let svgIcon = `
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="16" fill="#2563eb" fill-opacity="0.2" stroke="#2563eb" stroke-width="2"/>
        <circle cx="18" cy="18" r="8" fill="#2563eb"/>
      </svg>
    `;

    if (type === "truck") {
      svgIcon = `
        <div class="relative flex items-center justify-center">
          <div class="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xl shadow-blue-500/40 border-2 border-white animate-bounce">
            <i class="fa-solid fa-truck-moving text-base"></i>
          </div>
        </div>
      `;
    } else if (type === "factory" || type === "pickup") {
      svgIcon = `
        <div class="relative flex items-center justify-center">
          <div class="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xl shadow-emerald-500/40 border-2 border-white">
            <i class="fa-solid fa-industry text-sm"></i>
          </div>
        </div>
      `;
    } else if (type === "destination") {
      svgIcon = `
        <div class="relative flex items-center justify-center">
          <div class="w-9 h-9 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-xl shadow-rose-500/40 border-2 border-white">
            <i class="fa-solid fa-flag-checkered text-sm"></i>
          </div>
        </div>
      `;
    } else if (type === "user") {
      svgIcon = `
        <div class="relative flex items-center justify-center">
          <div class="w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center shadow-lg border-2 border-white animate-pulse">
            <i class="fa-solid fa-user text-xs"></i>
          </div>
        </div>
      `;
    }

    return L.divIcon({
      html: svgIcon,
      className: 'custom-leaflet-marker-node',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -18]
    });
  },

  addMarker(map, lat, lng, popupHtml = "", iconType = "default") {
    if (!map) return null;
    const icon = this.createCustomIcon(iconType);
    const marker = L.marker([lat, lng], { icon }).addTo(map);
    if (popupHtml) {
      marker.bindPopup(`<div class="p-1 font-sans text-xs font-semibold text-slate-900">${popupHtml}</div>`);
    }
    return marker;
  },

  drawRoute(map, startCoords, endCoords, routeLabel = "Freight Route") {
    if (!map || !startCoords || !endCoords) return null;

    const startMarker = this.addMarker(map, startCoords[0], startCoords[1], `<b>Ortish joyi:</b> ${routeLabel.split(" to ")[0] || "Origin"}`, "pickup");
    const endMarker = this.addMarker(map, endCoords[0], endCoords[1], `<b>Tushirish joyi:</b> ${routeLabel.split(" to ")[1] || "Destination"}`, "destination");

    // Smooth curved polyline
    const latlngs = [startCoords, endCoords];
    const polyline = L.polyline(latlngs, {
      color: '#3b82f6',
      weight: 5,
      opacity: 0.85,
      dashArray: '10, 10',
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);

    // Zoom map bounds to fit polyline
    map.fitBounds(polyline.getBounds(), { padding: [50, 50] });

    return polyline;
  },

  initLocationPicker(containerId, onSelectCallback) {
    const map = this.createMap(containerId, [41.2995, 69.2401], 6);
    if (!map) return null;

    let activeMarker = null;

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;

      if (activeMarker) {
        map.removeLayer(activeMarker);
      }

      activeMarker = L.marker([lat, lng], {
        icon: this.createCustomIcon("pickup")
      }).addTo(map);

      activeMarker.bindPopup(`<div class="p-1 text-xs"><b>Tanlangan Koordinata:</b><br>Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}</div>`).openPopup();

      if (typeof onSelectCallback === "function") {
        onSelectCallback(lat, lng);
      }
    });

    return map;
  },

  invalidateAllMaps() {
    this.activeMaps.forEach(map => {
      if (map) map.invalidateSize();
    });
  }
};

// Auto-invalidate maps on window resize & tab visibility change
window.addEventListener("resize", () => mapManager.invalidateAllMaps());
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) mapManager.invalidateAllMaps();
});
