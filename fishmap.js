const beforeFish = showPanel;
showPanel = function (key) {
  beforeFish(key);
  if (key !== "maps") return;
  const make = (tag, text) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  };
  const input = make("input");
  input.placeholder = "Lake name and state";
  const find = make("button", "Find lake");
  const area = make("div");
  area.style.height = "380px";
  const ramps = make("button", "Show boat ramps");
  const note = make("p", "Tap the map to save a catch.");
  document.getElementById("formArea")
    .prepend(input, find, area, ramps, note);

  function start() {
    const map = L.map(area).setView([42, -93.5], 7);
    const street = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      { attribution: "© OpenStreetMap" }).addTo(map);
    const sat = L.tileLayer(
      "https://basemap.nationalmap.gov/arcgis/rest/services/" +
      "USGSImageryOnly/MapServer/tile/{z}/{y}/{x}",
      { attribution: "USGS", maxNativeZoom: 16 });
    L.control.layers({ Map: street, Satellite: sat }).addTo(map);

    let spots = JSON.parse(localStorage.getItem("fishSpots") || "[]");
    const save = () =>
      localStorage.setItem("fishSpots", JSON.stringify(spots));
    const pin = s => {
      const dot = L.circleMarker(s.at,
        { radius: 11, color: "green", bubblingMouseEvents: false });
      const box = make("div", s.name + " ");
      const del = make("button", "Delete");
      del.onclick = () => {
        spots.splice(spots.indexOf(s), 1);
        save();
        dot.remove();
      };
      box.append(del);
      dot.bindPopup(box).addTo(map);
    };
    spots.forEach(pin);
    map.on("click", e => {
      const name = prompt("What did you catch here?");
      if (!name) return;
      const s = { at: [e.latlng.lat, e.latlng.lng], name: name };
      spots.push(s);
      save();
      pin(s);
    });

    find.onclick = async () => {
      const url = "https://nominatim.openstreetmap.org/search" +
        "?format=json&limit=1&q=" + encodeURIComponent(input.value);
      const found = await (await fetch(url)).json();
      if (!found[0]) return (note.textContent = "Lake not found.");
      map.setView([found[0].lat, found[0].lon], 14);
    };

    ramps.onclick = async () => {
      if (map.getZoom() < 10)
        return (note.textContent = "Zoom in closer first.");
      note.textContent = "Looking...";
      const b = map.getBounds();
      const where = [b.getSouth(), b.getWest(),
        b.getNorth(), b.getEast()].join(",");
      const q = '[out:json];nwr["leisure"="slipway"](' +
        where + ');out center 100;';
      const url = "https://overpass-api.de/api/interpreter?data=";
      const data = await (await fetch(url + encodeURIComponent(q))).json();
      data.elements.forEach(r => {
              const p = r.center || r;
        L.marker([p.lat, p.lon]).bindPopup("Boat ramp").addTo(map);
      });
      note.textContent = data.elements.length + " ramps found.";
    };
  }
  if (window.L) return start();
  const site = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
  const css = make("link");
  css.rel = "stylesheet";
  css.href = site + "leaflet.min.css";
  const js = make("script");
  js.src = site + "leaflet.min.js";
  js.onload = start;
  document.head.append(css, js);
};
  if (window.L) return start();
  const site = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
  const css = make("link");
  css.rel = "stylesheet";
  css.href = site + "leaflet.min.css";
  const js = make("script");
  js.src = site + "leaflet.min.js";
  js.onload = start;
  document.head.append(css, js);
};
