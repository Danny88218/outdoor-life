const oldShow = showPanel;
showPanel = function (key) {
  oldShow(key);
  const list = document.getElementById("entries");
  list.previousElementSibling.style.display = key === "weather" ? "none" : "";
  if (key !== "weather") return;
  document.getElementById("featureDesc").textContent = "Type your town or ZIP code.";
  document.getElementById("formArea").innerHTML = '<form id="wx"><input id="town" placeholder="Town or ZIP"><button class="primary">Get weather</button></form><div id="out"></div>';
  document.getElementById("wx").onsubmit = async function (e) {
    e.preventDefault();
    const out = document.getElementById("out");
    out.textContent = "Loading...";
    try {
      const town = encodeURIComponent(document.getElementById("town").value.trim());
      const g = await (await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + town)).json();
      const p = g.results[0];
      const w = await (await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + p.latitude + "&longitude=" + p.longitude + "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&timezone=auto")).json();
      const d = w.daily;
      out.innerHTML = "<h3>" + escapeHtml(p.name + ", " + (p.admin1 || p.country)) + "</h3>" + d.time.map((t, i) =>
        '<div class="entry"><strong>' + new Date(t + "T12:00").toLocaleDateString("en-US", { weekday: "long" }) + "</strong><div>High " + Math.round(d.temperature_2m_max[i]) + "° · Low " + Math.round(d.temperature_2m_min[i]) + "° · Rain " + d.precipitation_probability_max[i] + "%</div></div>"
      ).join("") + "<small>Weather data by Open-Meteo.com</small>";
    } catch (err) {
      out.textContent = "Not found. Try just the town name.";
    }
  };
};
