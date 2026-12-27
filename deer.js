const beforeDeer = showPanel;
showPanel = function (key) {
  beforeDeer(key);
  if (key !== "wildlife") return;
  const box = document.createElement("div");
  box.innerHTML = '<div style="height:350px"></div><p>Tap the map to pin a stand.</p><button class="primary">Check wind and deer</button><p></p>';
  document.getElementById("formArea").prepend(box);
  const [area, , button, out] = box.children;

  function start() {
    const map = L.map(area).setView([39, -96], 4);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors" }).addTo(map);
    map.locate({ setView: true, maxZoom: 14 });
    let stands = JSON.parse(localStorage.getItem("deerStands") || "[]");
        const pin = p => {
      const dot = L.circleMarker(p, {
        radius: 12,
        bubblingMouseEvents: false
      }).addTo(map);
      const del = document.createElement("button");
      del.textContent = "Delete stand";
      del.onclick = () => {
        stands.splice(stands.indexOf(p), 1);
        localStorage.setItem("deerStands", JSON.stringify(stands));
        dot.remove();
      };
      dot.bindPopup(del);
    };
    stands.forEach(pin);
    map.on("click", e => {
      const p = [e.latlng.lat, e.latlng.lng];
      stands.push(p);
      localStorage.setItem("deerStands", JSON.stringify(stands));
      pin(p);
    });
    button.onclick = async function () {
      out.textContent = "Looking...";
      try {
        const c = map.getCenter();
        const w = await (await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + c.lat + "&longitude=" + c.lng + "&current=wind_speed_10m,wind_direction_10m&daily=temperature_2m_max,sunrise,sunset&past_days=1&forecast_days=1&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto")).json();
        const now = new Date(w.current.time), d = w.daily;
        const wind = w.current.wind_speed_10m, from = w.current.wind_direction_10m;
        const near = t => Math.abs(now - new Date(t)) < 5400000;
        let score = 30;
        if (near(d.sunrise[1]) || near(d.sunset[1])) score += 30;
        if (d.temperature_2m_max[0] - d.temperature_2m_max[1] >= 5) score += 15;
        if (wind < 10) score += 10;
        if (wind > 20) score -= 15;
        if (now.getMonth() === 9 || now.getMonth() === 10) score += 10;
        const names = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
                out.innerHTML = "<b>Deer movement guess: " + score + "%</b><br>Wind " + Math.round(wind) + " mph from the " + names[Math.round(from / 45) % 8] + '<br>Your scent blows this way: <span style="display:inline-block;font-size:40px;transform:rotate(' + (from + 180) + 'deg)">↑</span>';
      } catch (e) { out.textContent = "Could not load. Try again."; }
    };
  }

  if (window.L) return start();
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
  const js = document.createElement("script");
  js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
  js.onload = start;
  document.head.append(css, js);
};
