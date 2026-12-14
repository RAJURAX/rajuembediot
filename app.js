/* ==========================================================
   RAJU EMBED IOT – site logic
   Edit CONFIG and PROJECTS below to update the website.
   ========================================================== */
const CONFIG = {
  email: "raju.g.embedded@gmail.com",
  whatsapp: "918270397471",
  // Google Apps Script Web App (saves to Sheet + sends email)
  scriptUrl: "https://script.google.com/macros/s/AKfycbzqa3pouz-8gc3Pc87c2qSgnruVTusLG2zD64o-poXDdGiE7pbXUIe8yk7KgwtUtIkUBA/exec"
};

/* Project ideas shown in the "Projects" section.
   domain = must match an option in the form's "Project Domain" list. */
const PROJECTS = [
  { title: "Smart Agriculture Monitoring & Auto Irrigation", cat: "Agriculture", domain: "Smart Agriculture", level: "Beginner",
    desc: "Monitors soil moisture, temperature and humidity, and switches the water pump automatically, with mobile app control.",
    tags: ["ESP32", "Soil sensor", "DHT22", "Relay", "Blynk"] },
  { title: "IoT Patient Health Monitoring System", cat: "Healthcare", domain: "Healthcare / Biomedical", level: "Intermediate",
    desc: "Measures heart rate, SpO₂ and body temperature and shows live readings on a cloud dashboard with alerts.",
    tags: ["ESP32", "MAX30102", "DS18B20", "Firebase", "App"] },
  { title: "Smart Home Automation with App & Voice", cat: "Home", domain: "Home / Industrial Automation", level: "Beginner",
    desc: "Control lights and fans from your phone or by voice, with manual switch backup and device status.",
    tags: ["ESP32", "Relay module", "Google Assistant", "App"] },
  { title: "Vehicle Accident Detection & GPS Alert", cat: "Safety", domain: "Vehicle / Safety", level: "Intermediate",
    desc: "Detects a crash using an accelerometer and sends an SMS with the live Google Maps location to family.",
    tags: ["Arduino", "MPU6050", "GPS", "GSM SIM800L"] },
  { title: "Women Safety Device with SOS & Live Location", cat: "Safety", domain: "Vehicle / Safety", level: "Intermediate",
    desc: "A wearable SOS button that sends emergency SMS and live location to saved contacts.",
    tags: ["ESP32", "GPS", "GSM", "Buzzer"] },
  { title: "Smart Energy Meter with Bill Monitoring", cat: "Energy", domain: "Energy / Solar / EV", level: "Intermediate",
    desc: "Measures voltage, current and units consumed, and shows usage and estimated bill on a dashboard.",
    tags: ["ESP32", "PZEM-004T", "Cloud dashboard"] },
  { title: "Solar Panel Monitoring & Sun Tracker", cat: "Energy", domain: "Energy / Solar / EV", level: "Beginner",
    desc: "A dual-axis tracker that follows the sun, with panel voltage and power monitoring.",
    tags: ["Arduino", "LDR", "Servo", "INA219"] },
  { title: "Air Quality Monitoring Station", cat: "Energy", domain: "IoT Monitoring / Automation", level: "Intermediate",
    desc: "Measures air pollution (gas and PM2.5) and logs the data online with graphs and alerts.",
    tags: ["ESP32", "MQ135", "PMS5003", "ThingSpeak"] },
  { title: "Smart Water Tank Level & Leakage Alert", cat: "Home", domain: "IoT Monitoring / Automation", level: "Beginner",
    desc: "Shows tank level on the phone, switches the motor automatically and alerts on overflow or leakage.",
    tags: ["ESP32", "Ultrasonic", "Flow sensor", "Relay"] },
  { title: "Industrial Machine Condition Monitoring", cat: "Industrial", domain: "Home / Industrial Automation", level: "Advanced",
    desc: "Tracks machine vibration, temperature and current to warn before a failure, with an MQTT dashboard.",
    tags: ["ESP32", "Vibration sensor", "MQTT", "Dashboard"] },
  { title: "RFID Attendance System with Google Sheets", cat: "Industrial", domain: "Security / RFID / Biometrics", level: "Intermediate",
    desc: "Students tap an RFID card and attendance is recorded automatically into a Google Sheet.",
    tags: ["ESP32", "RC522 RFID", "LCD", "Google Sheets"] },
  { title: "Obstacle-Avoiding Robot with Bluetooth Control", cat: "Robotics", domain: "Robotics", level: "Beginner",
    desc: "A robot car that avoids obstacles automatically and can also be driven from a mobile app.",
    tags: ["Arduino", "L298N", "Ultrasonic", "HC-05"] },
  { title: "LoRa Long-Range Sensor Network", cat: "AI & Wireless", domain: "Wireless (LoRa / GSM / BLE)", level: "Advanced",
    desc: "Sensor nodes send data kilometres away without WiFi to a LoRa gateway connected to the cloud.",
    tags: ["ESP32", "LoRa SX1278", "Gateway", "MQTT"] },
  { title: "AI-Based Plant Disease Detection", cat: "AI & Wireless", domain: "AI / ML + IoT", level: "Advanced",
    desc: "A camera captures leaf images and a trained model identifies the disease and suggests action.",
    tags: ["Raspberry Pi", "Camera", "TensorFlow Lite", "Python"] },
  { title: "Face Recognition Door Lock", cat: "AI & Wireless", domain: "Security / RFID / Biometrics", level: "Advanced",
    desc: "Unlocks the door only for registered faces and sends an alert with a photo for unknown visitors.",
    tags: ["ESP32-CAM", "Solenoid lock", "Telegram alert"] }
];
const FILTERS = ["All", "Agriculture", "Healthcare", "Home", "Safety", "Energy", "Industrial", "Robotics", "AI & Wireless"];

(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const waLink = t => "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(t);

  /* ---------- Static links ---------- */
  $("#yr").textContent = new Date().getFullYear();
  $("#waFloat").href = waLink("Hi RAJU EMBED IOT, I'd like to know about project prototypes.");
  $("#contactWa").href = waLink("Hi RAJU EMBED IOT, I'd like to know about project prototypes.");

  /* ---------- Mobile menu ---------- */
  const nav = $("#nav"), menuBtn = $("#menuBtn");
  menuBtn.onclick = () => { const o = nav.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", o); };
  $$("a", nav).forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));

  /* ---------- Hero sample dashboard (gentle live values) ---------- */
  const pump = $("#pumpSwitch");
  pump.onclick = () => pump.setAttribute("aria-checked", pump.getAttribute("aria-checked") !== "true");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const vals = { mSoil: [42, 1, 0], mTemp: [28.4, .2, 1], mHum: [64, 1, 0] };
    setInterval(() => Object.entries(vals).forEach(([id, [base, step, dp]]) => {
      const v = base + (Math.random() * 2 - 1) * step * 2;
      $("#" + id).textContent = v.toFixed(dp);
    }), 2200);
  }

  /* ---------- Projects ---------- */
  const grid = $("#projectGrid"), filtersEl = $("#filters");
  let active = "All", showAll = false;
  const FIRST = 6;
  const moreBtn = document.createElement("button");
  moreBtn.type = "button"; moreBtn.className = "btn proj-more";
  grid.after(moreBtn);
  moreBtn.onclick = () => { showAll = true; renderProjects(); };
  filtersEl.innerHTML = FILTERS.map(f => `<button type="button" class="filter" aria-pressed="${f === active}" data-f="${esc(f)}">${esc(f)}</button>`).join("");
  const renderProjects = () => {
    const all = PROJECTS.filter(p => active === "All" || p.cat === active);
    const list = showAll ? all : all.slice(0, FIRST);
    moreBtn.hidden = list.length === all.length;
    moreBtn.textContent = `Show all ${all.length} projects ↓`;
    grid.innerHTML = list.map((p, i) => `
      <article class="proj" style="animation-delay:${Math.min(i, 8) * 40}ms">
        <div class="proj__top"><span class="proj__cat">${esc(p.cat)}</span><span class="lvl lvl--${esc(p.level)}">${esc(p.level)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
        <button type="button" class="btn" data-req="${PROJECTS.indexOf(p)}">Request this project →</button>
      </article>`).join("");
  };
  filtersEl.addEventListener("click", e => {
    const b = e.target.closest(".filter"); if (!b) return;
    active = b.dataset.f; showAll = false;
    $$(".filter", filtersEl).forEach(x => x.setAttribute("aria-pressed", x === b));
    renderProjects();
  });
  grid.addEventListener("click", e => {
    const b = e.target.closest("[data-req]"); if (!b) return;
    const p = PROJECTS[+b.dataset.req];
    $("#title").value = p.title;
    $("#domain").value = p.domain;
    if (!$("#desc").value.trim()) $("#desc").value = p.desc + "\n\nSuggested components: " + p.tags.join(", ") + "\n\nMy changes / extra features: ";
    $$(".fld.invalid").forEach(f => f.classList.remove("invalid"));
    $("#request").scrollIntoView({ behavior: "smooth" });
    const card = $("#title").closest(".fcard");
    card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash");
    setTimeout(() => $("#name").focus({ preventScroll: true }), 700);
  });
  renderProjects();

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: .12, rootMargin: "0px 0px -40px" });
    $$(".reveal").forEach(el => io.observe(el));
  } else $$(".reveal").forEach(el => el.classList.add("in"));

  /* ---------- Request form ---------- */
  const form = $("#f");
  $("#deadline").min = new Date().toISOString().split("T")[0];
  const checked = g => $$(`[data-group="${g}"] input:checked`, form).map(i => i.value).join(", ") || "-";

  const validate = () => {
    let first = null;
    $$("[required]", form).forEach(el => {
      const ok = el.checkValidity() && el.value.trim() !== "";
      el.closest(".fld").classList.toggle("invalid", !ok);
      if (!ok && !first) first = el;
    });
    if (first) { first.focus(); first.scrollIntoView({ behavior: "smooth", block: "center" }); }
    return !first;
  };
  form.addEventListener("input", e => {
    const fld = e.target.closest(".fld");
    if (fld && fld.classList.contains("invalid") && e.target.checkValidity()) fld.classList.remove("invalid");
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (form._honey.value) return;                // spam bot
    if (!validate()) return;

    const v = id => $("#" + id).value.trim();
    const data = {                                // keys must match google-apps-script.gs FIELDS
      "Name": v("name"), "WhatsApp": v("phone"), "email": v("email"), "College": v("college"),
      "Department": v("dept"), "Year": v("year"), "Team Size": v("team"), "City": v("city") || "-",
      "Project Title": v("title"), "Domain": v("domain"), "Requirement": v("desc"),
      "Hardware": checked("Hardware"), "Software / Cloud": checked("Software"),
      "Abstract Link": v("paper") || "-", "Deliverables": checked("Deliverables"),
      "Deadline": v("deadline"), "Duration": v("duration"), "Budget": v("budget"), "Source": v("source")
    };

    $("#waBtn").href = waLink(`Hi RAJU EMBED IOT, I just submitted a project request: ${data["Project Title"]} (${data.Name})`);
    const btn = $("#submitBtn"), status = $("#mailStatus");
    btn.disabled = true; btn.firstChild.textContent = "Submitting… ";
    try {
      await fetch(CONFIG.scriptUrl, {
        method: "POST", mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data)
      });
      status.textContent = "Your request has been sent to RAJU EMBED IOT. We'll contact you on WhatsApp within 24 hours.";
    } catch (err) {
      status.textContent = "Network problem – please tap the button below and message us on WhatsApp.";
    }
    form.hidden = true;
    $("#done").hidden = false;
    $("#request").scrollIntoView({ behavior: "smooth" });
  });
})();
