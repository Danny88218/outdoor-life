const beforeMap = showPanel;
showPanel = function (key) {
  beforeMap(key);
  if (key !== "maps") return;
  document.getElementById("featureDesc").textContent = "Move the map to a lake, then tap Find spots.";
  const box = document.createElement("div");
  box.innerHTML = '<div style="height:350px"></div><button class="primary">Find spots</button><p></p>';
  document.getElementById("formArea").prepend(box);
  const [area, button, note] = box.children;

  function start() {
    const map = L.map(area).setView([39, -96], 4);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors" }).addTo(map);
    map.locate({ setView: true, maxZoom: 11 });
    const pins = L.layerGroup().addTo(map);
    button.onclick = async function () {
      if (map.getZoom() < 10) { note.textContent = "Zoom in closer first."; return; }
      note.textContent = "Looking...";
      const b = map.getBounds();
      const where = "(" + [b.getSouth(), b.getWest(), b.getNorth(), b.getEast()].join(",") + ")";
      const query = '[out:json];(nwr["leisure"="fishing"]' + where + ';nwr["leisure"="slipway"]' + where + ';);out center 100;';
      try {
        const data = await (await fetch("https://overpass-api.de/api/interpreter?data=" + encodeURIComponent(query))).json();
        pins.clearLayers();
        data.elements.forEach(s => {
          const at = s.center || s;
          const name = (s.tags && s.tags.name) || (s.tags.leisure === "slipway" ? "Boat ramp" : "Fishing spot");
          L.circleMarker([at.lat, at.lon]).bindPopup(escapeHtml(name)).addTo(pins);
        });
        note.textContent = data.elements.length + " spots found.";
      } catch (e) { note.textContent = "Could not load. Try again."; }
    };
  }

  if (window.L) return start();
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
  const js = document.createElement("script");
  js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
  css.onload = () => document.head.append(js);
  js.onload = start;
  document.head.append(css);
};
