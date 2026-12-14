// Mobilmenu med luk-ikon og Escape.
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("hovedmenu");
const setMenu = (open) => {
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Luk menu" : "Åbn menu");
};
if (toggle && nav) {
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
}

// Formspree via AJAX.
document.querySelectorAll("form[data-ajax]").forEach((form) => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = form.querySelector(".form-status");
    const btn = form.querySelector("[type=submit]");
    btn.disabled = true; status.textContent = "Sender…";
    try {
      const r = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error();
      form.reset(); status.textContent = "Tak for din besked. Vi vender tilbage hurtigst muligt.";
    } catch {
      status.textContent = "Beskeden kunne ikke sendes. Prøv igen, eller skriv direkte på e-mail.";
    } finally { btn.disabled = false; }
  });
});

// Cookiesamtykke. Sporing indlæses først efter et ja.
const box = document.getElementById("cookie");
const KEY = "cookie-samtykke";
function loadTracking() {
  const { gtm, pixel } = box.dataset;
  if (gtm) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script"); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${gtm}`; document.head.append(s);
  }
  if (pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", pixel); window.fbq("track", "PageView");
  }
}
if (box) {
  const choice = localStorage.getItem(KEY);
  if (choice === "yes") loadTracking(); else if (!choice) box.hidden = false;
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cookie]"); if (!b) return;
    localStorage.setItem(KEY, b.dataset.cookie); box.hidden = true;
    if (b.dataset.cookie === "yes") loadTracking();
  });
}
document.querySelectorAll("[data-cookie-open]").forEach((b) => b.addEventListener("click", () => {
  if (!box) return alert("Siden bruger ingen cookies.");
  localStorage.removeItem(KEY); box.hidden = false;
}));
