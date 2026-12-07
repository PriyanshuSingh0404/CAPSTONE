/**
 * SafeRoute — Multi-Corridor Interactive Frontend Application
 * Corridors: Jalandhar -> Ludhiana (NH-44) & Jalandhar -> Chandigarh (NH-44 -> NH-344A -> NH-205)
 * Real Leaflet/OSM/CARTO maps (zero-config) + optional Google Maps API key support.
 */

(function () {
  "use strict";

  const DATA = window.SAFEROUTE_DATA;
  if (!DATA || !DATA.corridors) return;

  const GMAPS_STORAGE_KEY = "saferoute_google_maps_api_key";
  const CORRIDOR_IDS = ["ludhiana", "chandigarh"];

  const state = {
    engine: "leaflet", // "leaflet" | "google"
    corridorMode: "ludhiana", // "ludhiana" | "chandigarh" | "both"
    timeMode: "day", // "day" | "night"
    activeTab: "overview",
    incidentFilter: "all",
    incidentQuery: "",
    serviceFilter: "all",
    serviceQuery: "",
    selectedSegmentId: null,
    selectedPointId: null,
    visibleLayers: {
      accident: true,
      crime: true,
      hazard: true,
      police: true,
      hospital: true,
      history: true
    },
    liveRouteCoordsByCorridor: {
      ludhiana: null,
      chandigarh: null
    },
    lastLeafletBasemap: "voyager"
  };

  // Leaflet references
  let lMap = null;
  let lTileLayer = null;
  let lEndpointGroup = null;
  let lRouteLayers = [];
  let lSegmentLayers = {};
  let lLayerGroups = {};
  let lMarkerById = {};

  // Google Maps references
  let gMap = null;
  let gInfoWindow = null;
  let gEndpointMarkers = [];
  let gRouteBaseLines = [];
  let gSegmentLines = {};
  let gMarkersByCat = {};
  let gMarkerById = {};

  // CARTO's raster tiles now require an API key (they show an "API KEY REQUIRED" watermark),
  // so only genuinely keyless providers are used here.
  const BASEMAPS = {
    voyager: {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: "&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors",
      subdomains: "abc"
    },
    osm: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      attribution: "Tiles &copy; Esri",
      subdomains: "abc"
    },
    dark: {
      // OpenStreetMap tiles, darkened with a CSS filter (class defined in index.html)
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: "&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors",
      subdomains: "abc",
      className: "tiles-dark"
    },
    satellite: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attribution: "Tiles &copy; Esri",
      subdomains: "abc"
    }
  };

  const CATEGORY_META = {
    accident: { label: "Road Accident Blackspot", short: "Accident", color: "#dc2626" },
    crime: { label: "Crime & Safety Advisory", short: "Safety Alert", color: "#ea580c" },
    hazard: { label: "Road Hazard", short: "Road Hazard", color: "#d97706" },
    police: { label: "Police Station", short: "Police", color: "#2563eb" },
    hospital: { label: "Hospital & Trauma", short: "Hospital", color: "#059669" },
    history: { label: "Historical Milestone", short: "Heritage", color: "#7c3aed" }
  };

  const RISK_COLORS = {
    low: "#059669",
    moderate: "#d97706",
    high: "#dc2626"
  };

  const GMAPS_DARK_STYLE = [
    { elementType: "geometry", stylers: [{ color: "#1e293b" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#0f172a" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#94a3b8" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#334155" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#475569" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#0f172a" }] }
  ];

  // ==================== HELPERS FOR MULTI-CORRIDOR DATA ====================
  function getActiveCorridorIds() {
    return state.corridorMode === "both" ? CORRIDOR_IDS : [state.corridorMode];
  }

  function getActivePoints() {
    const ids = getActiveCorridorIds();
    const list = [];
    ids.forEach((cid) => {
      const corridor = DATA.corridors[cid];
      corridor.points.forEach((pt) => {
        list.push(Object.assign({}, pt, { corridorId: cid, corridorName: corridor.shortLabel }));
      });
    });
    return list;
  }

  function getActiveSegments() {
    const ids = getActiveCorridorIds();
    const list = [];
    ids.forEach((cid) => {
      const corridor = DATA.corridors[cid];
      corridor.segments.forEach((seg) => {
        list.push(Object.assign({}, seg, { corridorId: cid, corridorName: corridor.shortLabel }));
      });
    });
    return list;
  }

  function getCorridorRouteCoords(cid) {
    return state.liveRouteCoordsByCorridor[cid] || DATA.corridors[cid].fallbackRouteCoords;
  }

  function getConfiguredGoogleKey() {
    const fromConfig =
      window.SAFEROUTE_CONFIG && typeof window.SAFEROUTE_CONFIG.googleMapsApiKey === "string"
        ? window.SAFEROUTE_CONFIG.googleMapsApiKey.trim()
        : "";
    if (fromConfig) return fromConfig;
    try {
      return (localStorage.getItem(GMAPS_STORAGE_KEY) || "").trim();
    } catch (_) {
      return "";
    }
  }

  // ==================== INITIALIZATION ====================
  function init() {
    // Dialogs must never be open on load
    ["gmapsModal", "sosModal"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
    bindEvents();
    renderAll();

    const gKey = getConfiguredGoogleKey();
    if (gKey) {
      activateGoogleMapsEngine(gKey);
    } else {
      initLeafletMap();
      fetchAllLiveOsmRoutes();
    }
  }

  // ==================== LEAFLET (FREE REAL MAP) ====================
  function destroyCurrentMapContainer() {
    if (lMap) {
      lMap.remove();
      lMap = null;
      lTileLayer = null;
      lEndpointGroup = null;
      lRouteLayers = [];
      lSegmentLayers = {};
      lLayerGroups = {};
      lMarkerById = {};
    }
    gMap = null;
    gInfoWindow = null;
    gEndpointMarkers = [];
    gRouteBaseLines = [];
    gSegmentLines = {};
    gMarkersByCat = {};
    gMarkerById = {};
    const mapEl = document.getElementById("map");
    if (mapEl) mapEl.innerHTML = "";
  }

  function initLeafletMap() {
    state.engine = "leaflet";
    destroyCurrentMapContainer();

    lMap = L.map("map", {
      zoomControl: false,
      scrollWheelZoom: true
    }).setView([31.05, 76.15], 9);

    L.control.zoom({ position: "bottomright" }).addTo(lMap);
    setLeafletBasemap(state.lastLeafletBasemap);

    lEndpointGroup = L.layerGroup().addTo(lMap);
    Object.keys(state.visibleLayers).forEach((cat) => {
      lLayerGroups[cat] = L.layerGroup().addTo(lMap);
    });

    redrawAllMapVisuals();
    fitFullRoute();
    // Map container may have been sized after init; make Leaflet re-measure it
    setTimeout(() => lMap && lMap.invalidateSize(), 0);
    setTimeout(() => lMap && lMap.invalidateSize(), 400);
    window.addEventListener("resize", () => lMap && lMap.invalidateSize());
  }

  function setLeafletBasemap(key) {
    if (!lMap) return;
    const resolvedKey = BASEMAPS[key] ? key : "voyager";
    state.lastLeafletBasemap = resolvedKey;
    const cfg = BASEMAPS[resolvedKey];
    if (lTileLayer) lMap.removeLayer(lTileLayer);
    let errorCount = 0;
    lTileLayer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
      subdomains: cfg.subdomains || "abc",
      className: cfg.className || ""
    });
    // If a tile provider is blocked/unreachable, fall back to plain OpenStreetMap automatically
    lTileLayer.on("tileerror", () => {
      errorCount += 1;
      if (errorCount === 6 && resolvedKey !== "osm") {
        console.warn("Tiles failing for", resolvedKey, "- falling back to OpenStreetMap");
        const sel = document.getElementById("basemapSelect");
        if (sel) sel.value = "osm";
        setLeafletBasemap("osm");
      }
    });
    lTileLayer.addTo(lMap);
  }

  function renderLeafletEndpoints() {
    if (!lMap || !lEndpointGroup) return;
    lEndpointGroup.clearLayers();

    const origin = DATA.corridors.ludhiana.origin;
    addLeafletEndpointMarker(origin, origin.short, "is-origin", "Origin Hub");

    if (state.corridorMode === "ludhiana" || state.corridorMode === "both") {
      const destL = DATA.corridors.ludhiana.destination;
      addLeafletEndpointMarker(destL, destL.short, "is-dest", "NH-44 Destination");
    }

    if (state.corridorMode === "chandigarh" || state.corridorMode === "both") {
      const destC = DATA.corridors.chandigarh.destination;
      addLeafletEndpointMarker(destC, destC.short, "is-dest-chd", "NH-344A / NH-205 Destination");
    }
  }

  function addLeafletEndpointMarker(point, label, cls, subtitle) {
    const icon = L.divIcon({
      className: "",
      html: `<div class="sr-endpoint-pill ${cls}">${escapeHtml(label)}</div>`,
      iconSize: [140, 26],
      iconAnchor: [70, 13]
    });
    L.marker([point.lat, point.lng], { icon, zIndexOffset: 900 })
      .bindPopup(
        `<div class="popup-card">
          <div class="popup-cat cat-police">${escapeHtml(subtitle)}</div>
          <h4 class="popup-title">${escapeHtml(point.name)}</h4>
          <p class="popup-desc">SafeRoute verified highway corridor endpoint.</p>
        </div>`
      )
      .addTo(lEndpointGroup);
  }

  function drawLeafletRoutes() {
    if (!lMap) return;
    lRouteLayers.forEach((l) => lMap.removeLayer(l));
    lRouteLayers = [];
    Object.values(lSegmentLayers).forEach((l) => lMap.removeLayer(l));
    lSegmentLayers = {};

    const activeIds = getActiveCorridorIds();

    // Draw inactive corridor as a subtle dashed reference path so regional geometry stays visible
    CORRIDOR_IDS.forEach((cid) => {
      if (activeIds.includes(cid)) return;
      const coords = getCorridorRouteCoords(cid);
      const refLine = L.polyline(coords, {
        color: "#64748b",
        weight: 4,
        opacity: 0.42,
        dashArray: "7, 8",
        lineCap: "round"
      }).addTo(lMap);
      refLine.bindTooltip(`Switch to ${DATA.corridors[cid].shortLabel} (${DATA.corridors[cid].distanceKm} km)`, {
        sticky: true
      });
      refLine.on("click", () => setCorridorMode(cid));
      lRouteLayers.push(refLine);
    });

    // Draw active corridor(s) with safety-colored segments
    activeIds.forEach((cid) => {
      const corridor = DATA.corridors[cid];
      const fullRouteCoords = getCorridorRouteCoords(cid);

      const casing = L.polyline(fullRouteCoords, {
        color: "#0f172a",
        weight: 9,
        opacity: 0.28,
        lineCap: "round",
        lineJoin: "round"
      }).addTo(lMap);
      lRouteLayers.push(casing);

      corridor.segments.forEach((seg) => {
        const slice = getSegmentSlice(fullRouteCoords, seg);
        const riskKey = state.timeMode === "day" ? seg.riskDay : seg.riskNight;
        const isSelected = state.selectedSegmentId === seg.id;

        const line = L.polyline(slice, {
          color: RISK_COLORS[riskKey],
          weight: isSelected ? 8 : 5.5,
          opacity: isSelected ? 1 : 0.92,
          lineCap: "round",
          lineJoin: "round"
        }).addTo(lMap);

        line.on("click", () => selectSegment(seg.id, true));
        line.bindTooltip(`${corridor.shortLabel}: ${seg.name} (${seg.kmRange})`, { sticky: true });
        lSegmentLayers[seg.id] = line;
      });
    });
  }

  function renderLeafletMarkers() {
    if (!lMap) return;
    Object.values(lLayerGroups).forEach((g) => g.clearLayers());
    lMarkerById = {};

    getActivePoints().forEach((pt) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="sr-marker cat-${pt.category}" title="${escapeHtml(pt.title)}">${getCategorySvg(pt.category)}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -14]
      });

      const marker = L.marker([pt.lat, pt.lng], { icon });
      marker.bindPopup(buildPopupHtml(pt));
      marker.on("click", () => {
        state.selectedPointId = pt.id;
        highlightPointCardInSidebar(pt);
      });

      lLayerGroups[pt.category].addLayer(marker);
      if (state.visibleLayers[pt.category]) {
        if (!lMap.hasLayer(lLayerGroups[pt.category])) lLayerGroups[pt.category].addTo(lMap);
      } else {
        lMap.removeLayer(lLayerGroups[pt.category]);
      }
      lMarkerById[pt.id] = marker;
    });
  }

  // ==================== GOOGLE MAPS ENGINE (OPTIONAL API KEY) ====================
  function activateGoogleMapsEngine(apiKey) {
    const statusEl = document.getElementById("routingStatus");
    if (statusEl) {
      statusEl.innerHTML = `<span class="status-dot" style="background:#2563eb"></span><span>Loading Google Maps...</span>`;
    }

    if (window.google && window.google.maps) {
      initGoogleMap();
      return;
    }

    window.gm_authFailure = function () {
      try {
        localStorage.removeItem(GMAPS_STORAGE_KEY);
      } catch (_) {}
      alert("Google Maps rejected the API key. Switching back to the free OpenStreetMap view.");
      restoreFreeOsmBasemapOptions();
      initLeafletMap();
      fetchAllLiveOsmRoutes();
    };

    const existingScript = document.getElementById("saferoute-gmaps-sdk");
    if (existingScript) existingScript.remove();

    const script = document.createElement("script");
    script.id = "saferoute-gmaps-sdk";
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.onload = () => {
      if (window.google && window.google.maps) {
        initGoogleMap();
      } else {
        initLeafletMap();
      }
    };
    script.onerror = () => {
      alert("Could not load Google Maps JavaScript API. Using free OpenStreetMap instead.");
      restoreFreeOsmBasemapOptions();
      initLeafletMap();
      fetchAllLiveOsmRoutes();
    };
    document.head.appendChild(script);
  }

  function initGoogleMap() {
    state.engine = "google";
    destroyCurrentMapContainer();

    const selectEl = document.getElementById("basemapSelect");
    if (selectEl) {
      selectEl.innerHTML = `
        <option value="gmaps-roadmap">Google Maps (Road)</option>
        <option value="gmaps-satellite">Google Satellite</option>
        <option value="gmaps-hybrid">Google Hybrid</option>
        <option value="gmaps-terrain">Google Terrain</option>
        <option value="gmaps-dark">Google Night Mode</option>
        <option value="voyager">Switch to Free OpenStreetMap</option>
      `;
      selectEl.value = state.timeMode === "night" ? "gmaps-dark" : "gmaps-roadmap";
    }

    gMap = new google.maps.Map(document.getElementById("map"), {
      center: { lat: 31.05, lng: 76.15 },
      zoom: 9,
      mapTypeId: "roadmap",
      styles: state.timeMode === "night" ? GMAPS_DARK_STYLE : null,
      mapTypeControl: false,
      streetViewControl: true,
      fullscreenControl: false
    });

    gInfoWindow = new google.maps.InfoWindow();
    Object.keys(state.visibleLayers).forEach((cat) => {
      gMarkersByCat[cat] = [];
    });

    redrawAllMapVisuals();
    fitFullRoute();
    fetchAllGoogleDirections();
  }

  function setGoogleBasemap(val) {
    if (!gMap) return;
    if (val === "voyager") {
      restoreFreeOsmBasemapOptions();
      initLeafletMap();
      fetchAllLiveOsmRoutes();
      return;
    }

    const typeMap = {
      "gmaps-roadmap": { type: "roadmap", styles: null },
      "gmaps-satellite": { type: "satellite", styles: null },
      "gmaps-hybrid": { type: "hybrid", styles: null },
      "gmaps-terrain": { type: "terrain", styles: null },
      "gmaps-dark": { type: "roadmap", styles: GMAPS_DARK_STYLE }
    };
    const cfg = typeMap[val] || typeMap["gmaps-roadmap"];
    gMap.setMapTypeId(cfg.type);
    gMap.setOptions({ styles: cfg.styles });
  }

  function restoreFreeOsmBasemapOptions() {
    const selectEl = document.getElementById("basemapSelect");
    if (!selectEl) return;
    selectEl.innerHTML = `
      <option value="voyager">OpenStreetMap</option>
      <option value="osm">Esri Streets</option>
      <option value="dark">Night Map (Dark)</option>
      <option value="satellite">Satellite (Esri)</option>
      <option value="gmaps-roadmap">Google Maps (API Key)</option>
    `;
    selectEl.value = state.timeMode === "night" ? "dark" : "voyager";
  }

  function renderGoogleEndpoints() {
    if (!gMap) return;
    gEndpointMarkers.forEach((m) => m.setMap(null));
    gEndpointMarkers = [];

    const addGEnd = (pt, text) => {
      const m = new google.maps.Marker({
        position: { lat: pt.lat, lng: pt.lng },
        map: gMap,
        title: pt.name,
        label: { text, color: "#ffffff", fontSize: "11px", fontWeight: "700" },
        zIndex: 900
      });
      gEndpointMarkers.push(m);
    };

    addGEnd(DATA.corridors.ludhiana.origin, "Jalandhar");
    if (state.corridorMode === "ludhiana" || state.corridorMode === "both") {
      addGEnd(DATA.corridors.ludhiana.destination, "Ludhiana");
    }
    if (state.corridorMode === "chandigarh" || state.corridorMode === "both") {
      addGEnd(DATA.corridors.chandigarh.destination, "Chandigarh");
    }
  }

  function fetchAllGoogleDirections() {
    if (!window.google || !google.maps.DirectionsService) {
      fetchAllLiveOsmRoutes();
      return;
    }

    const service = new google.maps.DirectionsService();
    let completed = 0;
    let successes = 0;

    CORRIDOR_IDS.forEach((cid) => {
      const corridor = DATA.corridors[cid];
      const waypoints = corridor.waypoints.slice(1, -1).map(([lat, lng]) => ({
        location: { lat, lng },
        stopover: false
      }));

      service.route(
        {
          origin: { lat: corridor.origin.lat, lng: corridor.origin.lng },
          destination: { lat: corridor.destination.lat, lng: corridor.destination.lng },
          waypoints,
          travelMode: google.maps.TravelMode.DRIVING
        },
        (result, status) => {
          completed += 1;
          if (status === "OK" && result.routes && result.routes[0]) {
            state.liveRouteCoordsByCorridor[cid] = result.routes[0].overview_path.map((p) => [p.lat(), p.lng()]);
            successes += 1;
          }
          if (completed === CORRIDOR_IDS.length) {
            if (successes > 0) {
              drawGoogleRoutes();
              updateRoutingStatus("Google Maps Live Highway Geometry");
            } else {
              fetchAllLiveOsmRoutes();
            }
          }
        }
      );
    });
  }

  function drawGoogleRoutes() {
    if (!gMap) return;
    gRouteBaseLines.forEach((l) => l.setMap(null));
    gRouteBaseLines = [];
    Object.values(gSegmentLines).forEach((l) => l.setMap(null));
    gSegmentLines = {};

    const activeIds = getActiveCorridorIds();

    CORRIDOR_IDS.forEach((cid) => {
      if (activeIds.includes(cid)) return;
      const coords = getCorridorRouteCoords(cid);
      const ref = new google.maps.Polyline({
        path: coords.map(([lat, lng]) => ({ lat, lng })),
        strokeColor: "#64748b",
        strokeOpacity: 0.45,
        strokeWeight: 4,
        map: gMap,
        zIndex: 1
      });
      ref.addListener("click", () => setCorridorMode(cid));
      gRouteBaseLines.push(ref);
    });

    activeIds.forEach((cid) => {
      const corridor = DATA.corridors[cid];
      const fullRouteCoords = getCorridorRouteCoords(cid);

      const casing = new google.maps.Polyline({
        path: fullRouteCoords.map(([lat, lng]) => ({ lat, lng })),
        strokeColor: "#0f172a",
        strokeOpacity: 0.28,
        strokeWeight: 9,
        map: gMap,
        zIndex: 2
      });
      gRouteBaseLines.push(casing);

      corridor.segments.forEach((seg) => {
        const slice = getSegmentSlice(fullRouteCoords, seg);
        const riskKey = state.timeMode === "day" ? seg.riskDay : seg.riskNight;
        const isSelected = state.selectedSegmentId === seg.id;

        const line = new google.maps.Polyline({
          path: slice.map(([lat, lng]) => ({ lat, lng })),
          strokeColor: RISK_COLORS[riskKey],
          strokeOpacity: isSelected ? 1 : 0.92,
          strokeWeight: isSelected ? 8 : 5.5,
          map: gMap,
          zIndex: isSelected ? 6 : 4
        });
        line.addListener("click", () => selectSegment(seg.id, true));
        gSegmentLines[seg.id] = line;
      });
    });
  }

  function renderGoogleMarkers() {
    if (!gMap) return;
    Object.keys(gMarkersByCat).forEach((cat) => {
      (gMarkersByCat[cat] || []).forEach((m) => m.setMap(null));
      gMarkersByCat[cat] = [];
    });
    gMarkerById = {};

    getActivePoints().forEach((pt) => {
      const meta = CATEGORY_META[pt.category];
      const marker = new google.maps.Marker({
        position: { lat: pt.lat, lng: pt.lng },
        map: state.visibleLayers[pt.category] ? gMap : null,
        title: pt.title,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8.5,
          fillColor: meta.color,
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2.5
        }
      });

      marker.addListener("click", () => {
        state.selectedPointId = pt.id;
        gInfoWindow.setContent(buildPopupHtml(pt));
        gInfoWindow.open(gMap, marker);
        highlightPointCardInSidebar(pt);
      });

      gMarkersByCat[pt.category].push(marker);
      gMarkerById[pt.id] = marker;
    });
  }

  // ==================== SHARED OSRM LIVE ROAD GEOMETRY ====================
  async function fetchSingleOsmRoute(cid) {
    const corridor = DATA.corridors[cid];
    const coordsStr = corridor.waypoints.map((pt) => `${pt[1]},${pt[0]}`).join(";");
    const url = `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error("OSRM response not ok");
    const json = await res.json();
    const route = json && json.routes && json.routes[0];
    if (!route || !route.geometry || !route.geometry.coordinates) {
      throw new Error("Missing OSRM geometry");
    }
    return route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  }

  async function fetchAllLiveOsmRoutes() {
    updateRoutingStatus("Loading real NH-44 & NH-344A road geometry...", "#2563eb");
    const results = await Promise.allSettled(
      CORRIDOR_IDS.map(async (cid) => {
        const coords = await fetchSingleOsmRoute(cid);
        state.liveRouteCoordsByCorridor[cid] = coords;
      })
    );

    const anyLive = results.some((r) => r.status === "fulfilled");
    redrawRoutesOnly();

    if (anyLive) {
      const prefix = state.engine === "google" ? "Google + OSM " : "Live OpenStreetMap ";
      updateRoutingStatus(`${prefix}Road Geometry Active`, "#059669");
    } else {
      updateRoutingStatus("Highway Corridor Geometry Active", "#2563eb");
    }
  }

  function updateRoutingStatus(text, color) {
    const statusEl = document.getElementById("routingStatus");
    if (!statusEl) return;
    statusEl.innerHTML = `<span class="status-dot" style="background:${color || "#2563eb"}"></span><span>${escapeHtml(text)}</span>`;
  }

  function findClosestCoordIndex(coords, target) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < coords.length; i++) {
      const dLat = coords[i][0] - target[0];
      const dLng = coords[i][1] - target[1];
      const dist = dLat * dLat + dLng * dLng;
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function getSegmentSlice(fullRouteCoords, seg) {
    const startPt = seg.coords[0];
    const endPt = seg.coords[seg.coords.length - 1];
    if (fullRouteCoords.length > 30) {
      const i1 = findClosestCoordIndex(fullRouteCoords, startPt);
      const i2 = findClosestCoordIndex(fullRouteCoords, endPt);
      if (i2 > i1) {
        return fullRouteCoords.slice(i1, i2 + 1);
      }
    }
    return seg.coords;
  }

  function redrawRoutesOnly() {
    if (state.engine === "google" && gMap) {
      drawGoogleRoutes();
    } else if (lMap) {
      drawLeafletRoutes();
    }
  }

  function redrawAllMapVisuals() {
    if (state.engine === "google" && gMap) {
      renderGoogleEndpoints();
      drawGoogleRoutes();
      renderGoogleMarkers();
    } else if (lMap) {
      renderLeafletEndpoints();
      drawLeafletRoutes();
      renderLeafletMarkers();
    }
  }

  function fitFullRoute() {
    const coords = [];
    getActiveCorridorIds().forEach((cid) => {
      coords.push(...getCorridorRouteCoords(cid));
    });
    if (!coords.length) return;

    if (state.engine === "google" && gMap) {
      const bounds = new google.maps.LatLngBounds();
      coords.forEach(([lat, lng]) => bounds.extend({ lat, lng }));
      gMap.fitBounds(bounds, 46);
    } else if (lMap) {
      lMap.fitBounds(L.latLngBounds(coords), { padding: [46, 46] });
    }
  }

  // ==================== MARKER ICONS & POPUPS ====================
  function getCategorySvg(cat) {
    switch (cat) {
      case "accident":
        return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
      case "crime":
        return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
      case "hazard":
        return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
      case "police":
        return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>`;
      case "hospital":
        return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 6v12M6 12h12"/></svg>`;
      case "history":
        return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M3 21h18M4 18h16M6 18V9M10 18V9M14 18V9M18 18V9M12 3l9 4H3l9-4z"/></svg>`;
      default:
        return "";
    }
  }

  function buildPopupHtml(pt) {
    const meta = CATEGORY_META[pt.category];
    let extraHtml = "";

    if (pt.guidance) {
      extraHtml = `<div class="popup-extra"><strong>Traveler Guidance:</strong> ${escapeHtml(pt.guidance)}</div>`;
    } else if (pt.phone) {
      extraHtml = `<div class="popup-extra"><strong>Contact:</strong> ${escapeHtml(pt.phone)} &bull; ${escapeHtml(pt.hours || "")}</div>`;
    } else if (pt.era) {
      extraHtml = `<div class="popup-extra"><strong>Historical Era:</strong> ${escapeHtml(pt.era)}</div>`;
    }

    return `
      <div class="popup-card">
        <div class="popup-cat cat-${pt.category}">${meta.label} &bull; ${escapeHtml(pt.corridorName || "")}</div>
        <h4 class="popup-title">${escapeHtml(pt.title)}</h4>
        <div class="popup-meta">km ${pt.km.toFixed(1)} &bull; ${escapeHtml(pt.location)}</div>
        <p class="popup-desc">${escapeHtml(pt.summary)}</p>
        ${extraHtml}
      </div>
    `;
  }

  // ==================== SIDEBAR RENDERING ====================
  function renderAll() {
    renderCorridorHeaderMeta();
    renderHeaderScore();
    renderOverviewTab();
    renderIncidentsTab();
    renderServicesTab();
    renderHistoryTab();
  }

  function renderCorridorHeaderMeta() {
    const metaEl = document.getElementById("corridorMetaText");
    if (!metaEl) return;
    if (state.corridorMode === "both") {
      metaEl.textContent = "NH-44 (61.4 km) & NH-344A/205 (144 km)";
    } else {
      const c = DATA.corridors[state.corridorMode];
      metaEl.textContent = `${c.highway} • ${c.distanceKm} km`;
    }
  }

  function getActiveScoreSummary() {
    if (state.corridorMode === "both") {
      const s1 = DATA.corridors.ludhiana.scores[state.timeMode];
      const s2 = DATA.corridors.chandigarh.scores[state.timeMode];
      const avg = Math.round((s1.overall + s2.overall) / 2);
      const tone = avg >= 78 ? "low" : avg >= 62 ? "moderate" : "high";
      const label = tone === "low" ? "Good Network" : tone === "moderate" ? "Moderate Caution" : "Elevated Caution";
      return {
        overall: avg,
        label,
        tone,
        duration: "1h 15m – 2h 55m",
        summary: `Combined network view. Jalandhar → Ludhiana (${s1.overall}/100) has heavy freight merges, while Jalandhar → Chandigarh (${s2.overall}/100) offers smoother 4-lane bypasses until Ropar–Kharar.`,
        metrics: {
          roadSafety: Math.round((s1.metrics.roadSafety + s2.metrics.roadSafety) / 2),
          crimeSecurity: Math.round((s1.metrics.crimeSecurity + s2.metrics.crimeSecurity) / 2),
          emergencyAccess: Math.round((s1.metrics.emergencyAccess + s2.metrics.emergencyAccess) / 2),
          surfaceVisibility: Math.round((s1.metrics.surfaceVisibility + s2.metrics.surfaceVisibility) / 2)
        }
      };
    }

    const c = DATA.corridors[state.corridorMode];
    const s = c.scores[state.timeMode];
    return {
      overall: s.overall,
      label: s.label,
      tone: s.tone,
      duration: state.timeMode === "day" ? c.estimatedDurationDay : c.estimatedDurationNight,
      summary: s.summary,
      metrics: s.metrics
    };
  }

  function renderHeaderScore() {
    const profile = getActiveScoreSummary();
    const badge = document.getElementById("headerScoreBadge");
    const valEl = document.getElementById("headerScoreValue");

    badge.className = `score-pill tone-${profile.tone}`;
    valEl.textContent = `${profile.overall}/100`;
  }

  function renderOverviewTab() {
    const profile = getActiveScoreSummary();
    const scoreCard = document.getElementById("safetyScoreCard");
    const routeTitle =
      state.corridorMode === "both"
        ? "Combined Regional Index"
        : DATA.corridors[state.corridorMode].shortLabel;

    scoreCard.innerHTML = `
      <div class="score-top">
        <div>
          <div class="score-heading">${state.timeMode === "day" ? "Daytime" : "Nighttime"} &bull; ${escapeHtml(routeTitle)}</div>
          <div class="score-title-row">
            <div class="score-big">${profile.overall}<span>/100</span></div>
            <span class="badge badge-${profile.tone}">${profile.label}</span>
          </div>
        </div>
        <div style="text-align:right;font-size:11.5px;color:var(--text-muted)">
          <div>Est. Drive</div>
          <strong style="color:var(--text-primary)">${profile.duration}</strong>
        </div>
      </div>
      <p class="score-summary">${escapeHtml(profile.summary)}</p>
      <div class="metrics-grid">
        <div class="metric-box">
          <span class="metric-label">Road Crash Safety</span>
          <div class="metric-val">${profile.metrics.roadSafety}/100</div>
        </div>
        <div class="metric-box">
          <span class="metric-label">Personal Security</span>
          <div class="metric-val">${profile.metrics.crimeSecurity}/100</div>
        </div>
        <div class="metric-box">
          <span class="metric-label">Emergency Access</span>
          <div class="metric-val">${profile.metrics.emergencyAccess}/100</div>
        </div>
        <div class="metric-box">
          <span class="metric-label">Visibility &amp; Lighting</span>
          <div class="metric-val">${profile.metrics.surfaceVisibility}/100</div>
        </div>
      </div>
    `;

    const segContainer = document.getElementById("segmentsList");
    const segs = getActiveSegments();
    segContainer.innerHTML = segs
      .map((seg) => {
        const risk = state.timeMode === "day" ? seg.riskDay : seg.riskNight;
        const score = state.timeMode === "day" ? seg.scoreDay : seg.scoreNight;
        const advisory = state.timeMode === "day" ? seg.advisoryDay : seg.advisoryNight;
        const riskLabel = risk === "high" ? "High Caution" : risk === "moderate" ? "Moderate" : "Low Risk";
        const selectedCls = state.selectedSegmentId === seg.id ? "is-selected" : "";
        const routePrefix = state.corridorMode === "both" ? `[${seg.corridorName}] ` : "";

        return `
          <article class="segment-card ${selectedCls}" data-seg-id="${seg.id}">
            <div class="segment-top">
              <div>
                <div class="segment-name">${escapeHtml(routePrefix + seg.name)}</div>
                <div class="segment-km">${escapeHtml(seg.kmRange)} &bull; Segment Score ${score}/100</div>
              </div>
              <span class="badge badge-${risk}">${riskLabel}</span>
            </div>
            <p class="segment-desc">${escapeHtml(seg.summary)}</p>
            <div class="segment-advisory">${escapeHtml(advisory)}</div>
          </article>
        `;
      })
      .join("");

    segContainer.querySelectorAll(".segment-card").forEach((el) => {
      el.addEventListener("click", () => selectSegment(el.dataset.segId, true));
    });
  }

  function renderIncidentsTab() {
    const container = document.getElementById("incidentsList");
    const q = state.incidentQuery.trim().toLowerCase();
    const incidentCats = ["accident", "crime", "hazard"];

    const items = getActivePoints()
      .filter((pt) => incidentCats.includes(pt.category))
      .filter((pt) => state.incidentFilter === "all" || pt.category === state.incidentFilter)
      .filter((pt) => {
        if (!q) return true;
        return (
          pt.title.toLowerCase().includes(q) ||
          pt.location.toLowerCase().includes(q) ||
          pt.summary.toLowerCase().includes(q) ||
          pt.corridorName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.km - b.km);

    if (!items.length) {
      container.innerHTML = `<div class="empty-state">No incidents or road hazards match your search.</div>`;
      return;
    }

    container.innerHTML = items
      .map((pt) => {
        const meta = CATEGORY_META[pt.category];
        const sevLabel = pt.severity.charAt(0).toUpperCase() + pt.severity.slice(1) + " Risk";
        const selectedCls = state.selectedPointId === pt.id ? "is-selected" : "";
        const routeChip = state.corridorMode === "both" ? ` &bull; ${escapeHtml(pt.corridorName)}` : "";

        return `
          <article class="info-card ${selectedCls}" data-point-id="${pt.id}">
            <div class="info-card-head">
              <span class="info-card-cat cat-${pt.category}">${meta.short}${routeChip}</span>
              <span class="badge badge-${pt.severity}">${sevLabel}</span>
            </div>
            <h3 class="info-card-title">${escapeHtml(pt.title)}</h3>
            <div class="info-card-meta">
              <span>km ${pt.km.toFixed(1)}</span>
              <span>&bull;</span>
              <span>${escapeHtml(pt.location)}</span>
            </div>
            <p class="info-card-desc">${escapeHtml(pt.summary)}</p>
            <div class="info-card-foot">
              <span>${escapeHtml(pt.reportedPeriod || "")}</span>
              <span class="locate-link">View on map &rarr;</span>
            </div>
          </article>
        `;
      })
      .join("");

    attachPointCardHandlers(container);
  }

  function renderServicesTab() {
    const container = document.getElementById("servicesList");
    const q = state.serviceQuery.trim().toLowerCase();
    const serviceCats = ["police", "hospital"];

    const allServicePoints = getActivePoints().filter((pt) => serviceCats.includes(pt.category));
    const allChip = document.querySelector('#serviceFilterChips .chip[data-filter="all"]');
    if (allChip) allChip.textContent = `All (${allServicePoints.length})`;

    const items = allServicePoints
      .filter((pt) => state.serviceFilter === "all" || pt.category === state.serviceFilter)
      .filter((pt) => {
        if (!q) return true;
        return (
          pt.title.toLowerCase().includes(q) ||
          pt.location.toLowerCase().includes(q) ||
          pt.summary.toLowerCase().includes(q) ||
          pt.corridorName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.km - b.km);

    if (!items.length) {
      container.innerHTML = `<div class="empty-state">No emergency services match your search.</div>`;
      return;
    }

    container.innerHTML = items
      .map((pt) => {
        const meta = CATEGORY_META[pt.category];
        const selectedCls = state.selectedPointId === pt.id ? "is-selected" : "";
        const routeChip = state.corridorMode === "both" ? ` &bull; ${escapeHtml(pt.corridorName)}` : "";

        return `
          <article class="info-card ${selectedCls}" data-point-id="${pt.id}">
            <div class="info-card-head">
              <span class="info-card-cat cat-${pt.category}">${meta.label}${routeChip}</span>
              <span class="badge badge-safe">${escapeHtml(pt.distanceFromRoute || "On Highway")}</span>
            </div>
            <h3 class="info-card-title">${escapeHtml(pt.title)}</h3>
            <div class="info-card-meta">
              <span>km ${pt.km.toFixed(1)}</span>
              <span>&bull;</span>
              <span>${escapeHtml(pt.location)}</span>
            </div>
            <p class="info-card-desc">${escapeHtml(pt.summary)}</p>
            <div class="info-card-foot">
              <span><strong>${escapeHtml(pt.phone || "112")}</strong> &bull; ${escapeHtml(pt.hours || "24/7")}</span>
              <span class="locate-link">Locate &rarr;</span>
            </div>
          </article>
        `;
      })
      .join("");

    attachPointCardHandlers(container);
  }

  function renderHistoryTab() {
    const container = document.getElementById("historyList");
    const items = getActivePoints()
      .filter((pt) => pt.category === "history")
      .sort((a, b) => a.km - b.km);

    container.innerHTML = items
      .map((pt) => {
        const selectedCls = state.selectedPointId === pt.id ? "is-selected" : "";
        const routeChip = state.corridorMode === "both" ? ` &bull; ${escapeHtml(pt.corridorName)}` : "";

        return `
          <article class="timeline-card ${selectedCls}" data-point-id="${pt.id}">
            <div class="timeline-era">${escapeHtml(pt.era || "Historical Site")} &bull; km ${pt.km.toFixed(1)}${routeChip}</div>
            <h3 class="info-card-title">${escapeHtml(pt.title)}</h3>
            <div class="info-card-meta">${escapeHtml(pt.location)}</div>
            <p class="info-card-desc">${escapeHtml(pt.summary)}</p>
            <div class="info-card-foot">
              <span>Historical Corridor Landmark</span>
              <span class="locate-link">Fly to site &rarr;</span>
            </div>
          </article>
        `;
      })
      .join("");

    attachPointCardHandlers(container);
  }

  function attachPointCardHandlers(container) {
    container.querySelectorAll("[data-point-id]").forEach((el) => {
      el.addEventListener("click", () => {
        focusPointOnMap(el.dataset.pointId);
      });
    });
  }

  // ==================== INTERACTION HELPERS ====================
  function setCorridorMode(mode) {
    if (mode === state.corridorMode) return;
    state.corridorMode = mode;
    state.selectedSegmentId = null;
    state.selectedPointId = null;

    document.querySelectorAll(".route-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.corridor === mode);
    });

    redrawAllMapVisuals();
    fitFullRoute();
    renderAll();
  }

  function selectSegment(segmentId, flyTo) {
    state.selectedSegmentId = state.selectedSegmentId === segmentId ? null : segmentId;
    redrawRoutesOnly();
    renderOverviewTab();

    if (flyTo && state.selectedSegmentId) {
      const seg = getActiveSegments().find((s) => s.id === segmentId);
      if (!seg) return;

      if (state.engine === "google" && gMap) {
        const bounds = new google.maps.LatLngBounds();
        seg.coords.forEach(([lat, lng]) => bounds.extend({ lat, lng }));
        gMap.fitBounds(bounds, 70);
      } else if (lMap && lSegmentLayers[segmentId]) {
        lMap.fitBounds(lSegmentLayers[segmentId].getBounds(), { padding: [70, 70], maxZoom: 13 });
      }
    }
  }

  function focusPointOnMap(pointId) {
    const pt = getActivePoints().find((p) => p.id === pointId);
    if (!pt) return;

    state.selectedPointId = pointId;

    if (!state.visibleLayers[pt.category]) {
      setCategoryVisibility(pt.category, true);
      const toggleBtn = document.querySelector(`.layer-toggle[data-layer="${pt.category}"]`);
      if (toggleBtn) toggleBtn.classList.add("is-active");
    }

    if (state.engine === "google" && gMap) {
      const marker = gMarkerById[pointId];
      gMap.panTo({ lat: pt.lat, lng: pt.lng });
      gMap.setZoom(14);
      if (marker && gInfoWindow) {
        gInfoWindow.setContent(buildPopupHtml(pt));
        gInfoWindow.open(gMap, marker);
      }
    } else if (lMap) {
      const marker = lMarkerById[pointId];
      if (marker) {
        lMap.flyTo([pt.lat, pt.lng], 14, { duration: 0.6 });
        setTimeout(() => marker.openPopup(), 260);
      }
    }

    renderIncidentsTab();
    renderServicesTab();
    renderHistoryTab();
  }

  function setCategoryVisibility(cat, visible) {
    state.visibleLayers[cat] = visible;
    if (state.engine === "google" && gMap) {
      (gMarkersByCat[cat] || []).forEach((m) => m.setMap(visible ? gMap : null));
    } else if (lMap && lLayerGroups[cat]) {
      if (visible) lLayerGroups[cat].addTo(lMap);
      else lMap.removeLayer(lLayerGroups[cat]);
    }
  }

  function highlightPointCardInSidebar(pt) {
    let targetTab = "overview";
    if (["accident", "crime", "hazard"].includes(pt.category)) targetTab = "incidents";
    else if (["police", "hospital"].includes(pt.category)) targetTab = "services";
    else if (pt.category === "history") targetTab = "history";

    switchTab(targetTab);
    renderIncidentsTab();
    renderServicesTab();
    renderHistoryTab();

    setTimeout(() => {
      const card = document.querySelector(`[data-point-id="${pt.id}"]`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("is-active", panel.id === `tab-${tabName}`);
    });
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    document.querySelectorAll(".route-btn").forEach((btn) => {
      btn.addEventListener("click", () => setCorridorMode(btn.dataset.corridor));
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll(".mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.timeMode;
        if (mode === state.timeMode) return;
        state.timeMode = mode;

        document.querySelectorAll(".mode-btn").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.timeMode === mode);
        });

        const basemapSelect = document.getElementById("basemapSelect");
        if (state.engine === "google") {
          if (mode === "night" && basemapSelect.value === "gmaps-roadmap") {
            basemapSelect.value = "gmaps-dark";
            setGoogleBasemap("gmaps-dark");
          } else if (mode === "day" && basemapSelect.value === "gmaps-dark") {
            basemapSelect.value = "gmaps-roadmap";
            setGoogleBasemap("gmaps-roadmap");
          }
        } else {
          if (mode === "night" && basemapSelect.value === "voyager") {
            basemapSelect.value = "dark";
            setLeafletBasemap("dark");
          } else if (mode === "day" && basemapSelect.value === "dark") {
            basemapSelect.value = "voyager";
            setLeafletBasemap("voyager");
          }
        }

        redrawRoutesOnly();
        renderHeaderScore();
        renderOverviewTab();
      });
    });

    document.querySelectorAll("#incidentFilterChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.incidentFilter = chip.dataset.filter;
        document.querySelectorAll("#incidentFilterChips .chip").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        renderIncidentsTab();
      });
    });

    document.getElementById("incidentSearch").addEventListener("input", (e) => {
      state.incidentQuery = e.target.value;
      renderIncidentsTab();
    });

    document.querySelectorAll("#serviceFilterChips .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.serviceFilter = chip.dataset.filter;
        document.querySelectorAll("#serviceFilterChips .chip").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        renderServicesTab();
      });
    });

    document.getElementById("serviceSearch").addEventListener("input", (e) => {
      state.serviceQuery = e.target.value;
      renderServicesTab();
    });

    document.querySelectorAll(".layer-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.layer;
        const next = !state.visibleLayers[cat];
        btn.classList.toggle("is-active", next);
        setCategoryVisibility(cat, next);
      });
    });

    const gmapsModal = document.getElementById("gmapsModal");
    const gmapsInput = document.getElementById("gmapsKeyInput");

    document.getElementById("basemapSelect").addEventListener("change", (e) => {
      const val = e.target.value;
      if (state.engine === "google") {
        setGoogleBasemap(val);
        return;
      }

      if (val === "gmaps-roadmap") {
        const existingKey = getConfiguredGoogleKey();
        if (existingKey) {
          activateGoogleMapsEngine(existingKey);
        } else {
          e.target.value = state.lastLeafletBasemap;
          gmapsInput.value = "";
          gmapsModal.hidden = false;
        }
        return;
      }

      setLeafletBasemap(val);
    });

    document.getElementById("gmapsCloseBtn").addEventListener("click", () => {
      gmapsModal.hidden = true;
    });

    gmapsModal.addEventListener("click", (e) => {
      if (e.target === gmapsModal) gmapsModal.hidden = true;
    });

    document.getElementById("gmapsClearBtn").addEventListener("click", () => {
      try {
        localStorage.removeItem(GMAPS_STORAGE_KEY);
      } catch (_) {}
      gmapsModal.hidden = true;
    });

    document.getElementById("gmapsKeyForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const key = gmapsInput.value.trim();
      if (!key) return;
      try {
        localStorage.setItem(GMAPS_STORAGE_KEY, key);
      } catch (_) {}
      gmapsModal.hidden = true;
      activateGoogleMapsEngine(key);
    });

    document.getElementById("fitRouteBtn").addEventListener("click", () => {
      state.selectedSegmentId = null;
      redrawRoutesOnly();
      renderOverviewTab();
      fitFullRoute();
    });

    const sosModal = document.getElementById("sosModal");
    document.getElementById("sosOpenBtn").addEventListener("click", () => {
      sosModal.hidden = false;
    });
    document.getElementById("sosCloseBtn").addEventListener("click", () => {
      sosModal.hidden = true;
    });
    sosModal.addEventListener("click", (e) => {
      if (e.target === sosModal) sosModal.hidden = true;
    });
    document.querySelectorAll("[data-jump-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sosModal.hidden = true;
        const targetCorridor = btn.dataset.jumpCorridor;
        if (targetCorridor && state.corridorMode !== "both" && state.corridorMode !== targetCorridor) {
          setCorridorMode(targetCorridor);
        }
        switchTab("services");
        focusPointOnMap(btn.dataset.jumpId);
      });
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", init);
})();