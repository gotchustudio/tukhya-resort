(() => {
  "use strict";
  const C = window.SITE || {}, d = document, root = d.documentElement;
  const $ = (s, el = d) => el.querySelector(s), $$ = (s, el = d) => [...el.querySelectorAll(s)];
  const store = {
    get() { try { return localStorage.getItem("hqb-lang"); } catch { return null; } },
    set(v) { try { localStorage.setItem("hqb-lang", v); } catch {} }
  };
  const query = new URLSearchParams(location.search).get("lang");
  let lang = (query || store.get()) === "ne" ? "ne" : "en";
  const t = (en, ne) => (lang === "ne" ? ne : en);
  const name = C.name || "Tukhya Heritage Cottage";

  /* ---- language: English lives in the HTML, Nepali sits beside it in data-ne* ---- */
  const ATTRS = [["data-ne-alt", "alt"], ["data-ne-aria", "aria-label"], ["data-ne-content", "content"]];
  const originals = new WeakMap();
  function applyLang() {
    root.lang = lang;
    $$("[data-ne]").forEach(el => {
      if (!originals.has(el)) originals.set(el, el.textContent);
      el.textContent = lang === "ne" ? el.dataset.ne : originals.get(el);
    });
    ATTRS.forEach(([from, to]) => $$(`[${from}]`).forEach(el => {
      if (!el.hasAttribute("data-en-" + to)) el.setAttribute("data-en-" + to, el.getAttribute(to) || "");
      el.setAttribute(to, lang === "ne" ? el.getAttribute(from) : el.getAttribute("data-en-" + to));
    }));
    const b = $(".lang");
    if (b) {
      b.textContent = t("नेपाली", "English");
      b.lang = t("ne", "en");
      b.setAttribute("aria-label", t("नेपाली भाषामा हेर्नुहोस्", "View in English"));
    }
    settings();
  }

  /* ---- WhatsApp ---- */
  const number = String(C.whatsapp || "").replace(/\D/g, "");
  function message(el) {
    const subject = el && el.dataset[lang === "ne" ? "subjectNe" : "subject"];
    return subject
      ? t(`Namaste! I would like to enquire about: ${subject}, at ${name}.\nPreferred dates:\nNumber of guests:`,
          `नमस्ते! म ${name} को "${subject}" बारे सोधपुछ गर्न चाहन्छु।\nचाहेको मिति:\nपाहुना संख्या:`)
      : t(`Namaste! I would like to enquire about a stay at ${name}.\nPreferred dates:\nNumber of guests:`,
          `नमस्ते! म ${name} मा बसाइबारे सोधपुछ गर्न चाहन्छु।\nचाहेको मिति:\nपाहुना संख्या:`);
  }
  const waUrl = text => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  /* Until a number is configured, show the drafted message instead of sending it to nobody. */
  function preview(text) {
    const box = $("#wa-sheet");
    $("textarea", box).value = text;
    $(".copied", box).hidden = true;
    box.showModal();
  }
  function send(text) {
    if (number) window.open(waUrl(text), "_blank", "noopener");
    else preview(text);
  }
  d.addEventListener("click", e => {
    const a = e.target.closest("[data-wa]");
    if (a && !number) { e.preventDefault(); preview(message(a)); }
  });
  $("#wa-copy")?.addEventListener("click", async () => {
    const box = $("#wa-sheet"), area = $("textarea", box);
    try { await navigator.clipboard.writeText(area.value); $(".copied", box).hidden = false; }
    catch { area.select(); }
  });
  $("#enquiry")?.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target.elements, pick = f.stay.selectedOptions[0].textContent;
    const rows = [
      t(`Namaste! I have an enquiry for ${name}.`, `नमस्ते! ${name} का लागि मेरो सोधपुछ छ।`),
      `${t("Name", "नाम")}: ${f.fullname.value}`,
      `${t("Interested in", "रुचि")}: ${pick}`,
      f.arrive.value && `${t("Arrival", "आगमन")}: ${f.arrive.value}`,
      f.depart.value && `${t("Departure", "प्रस्थान")}: ${f.depart.value}`,
      `${t("Guests", "पाहुना")}: ${f.guests.value}`,
      f.note.value && `${t("Message", "सन्देश")}: ${f.note.value}`
    ];
    send(rows.filter(Boolean).join("\n"));
  });
  const arrive = $("#arrive"), depart = $("#depart");
  if (arrive) {
    const n = new Date();
    arrive.min = depart.min = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    arrive.addEventListener("change", () => { depart.min = arrive.value; if (depart.value < arrive.value) depart.value = ""; });
  }

  /* ---- values from config.js ---- */
  const web = u => /^https:\/\//i.test(u || "");
  function fill(el, text, href) {
    if (!text) { el.textContent = t("To be added", "पछि थपिनेछ"); return; }
    if (!href) { el.textContent = text; return; }
    const a = d.createElement("a");
    a.href = href; a.textContent = text;
    if (web(href)) { a.target = "_blank"; a.rel = "noopener"; }
    el.replaceChildren(a);
  }
  function settings() {
    $$("[data-wa]").forEach(a => {
      if (number) { a.href = waUrl(message(a)); a.target = "_blank"; a.rel = "noopener"; }
    });
    const address = C.address?.[lang] || C.address?.en;
    $$("[data-info]").forEach(el => {
      const k = el.dataset.info;
      if (k === "phone") fill(el, C.phone, C.phone && "tel:" + C.phone.replace(/[^\d+]/g, ""));
      if (k === "email") fill(el, C.email, C.email && "mailto:" + C.email);
      if (k === "whatsapp") fill(el, number && "+" + number, number && waUrl(message()));
      if (k === "rating") fill(el, C.rating && `${C.rating.value}/5 (${C.rating.count} reviews)`);
      if (k === "address") fill(el, address, web(C.mapsUrl) ? C.mapsUrl : "");
      if (k === "social") {
        const links = Object.entries(C.social || {}).filter(([, u]) => web(u));
        if (!links.length) return fill(el, "");
        el.replaceChildren(...links.flatMap(([name, u]) => {
          const a = d.createElement("a");
          a.href = u; a.target = "_blank"; a.rel = "noopener";
          a.textContent = name[0].toUpperCase() + name.slice(1);
          return [a, " "];
        }));
      }
    });
    $$("[data-price]").forEach(el => {
      const v = C.prices?.[el.dataset.price];
      el.hidden = !(v > 0);
      if (v > 0) el.textContent = t("From NPR ", "प्रति रात रु. ") + Number(v).toLocaleString(lang === "ne" ? "ne-NP" : "en-IN") + t(" per night", " देखि");
    });
  }
  const map = $(".map");
  if (map && web(C.mapsEmbed)) {
    const f = d.createElement("iframe");
    f.src = C.mapsEmbed; f.loading = "lazy"; f.title = `${name} map`; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    map.classList.add("live"); map.replaceChildren(f);
  }
  if (C.verified && C.phone && C.address?.en) {
    const s = d.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Resort", name, url: C.url, telephone: C.phone, address: C.address.en });
    d.head.append(s);
  }

  /* ---- header and mobile menu ---- */
  const header = $(".header"), burger = $(".burger");
  let lastScrollY = scrollY;
  const onScroll = () => {
    const currentScrollY = scrollY;
    const movingUp = currentScrollY < lastScrollY;
    header.classList.toggle("scroll-up", currentScrollY > 24 && movingUp);
    header.classList.toggle("scroll-hidden", currentScrollY > 120 && !movingUp && !header.classList.contains("menu-open"));
    if (currentScrollY <= 24) {
      header.classList.remove("scroll-up", "scroll-hidden");
    }
    lastScrollY = currentScrollY;
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function menu(open) {
    header.classList.toggle("menu-open", open);
    if (open) header.classList.remove("scroll-hidden");
    burger.setAttribute("aria-expanded", open);
    $$("main, footer, .float").forEach(el => (el.inert = open));
    root.style.overflow = open ? "hidden" : "";
    d.dispatchEvent(new CustomEvent("menu", { detail: open }));
  }
  burger.addEventListener("click", () => menu(!header.classList.contains("menu-open")));
  d.addEventListener("keydown", e => {
    if (e.key === "Escape" && header.classList.contains("menu-open")) { menu(false); burger.focus(); }
  });
  matchMedia("(min-width:1280px)").addEventListener("change", e => e.matches && menu(false));
  addEventListener("pageshow", () => menu(false));
  $(".lang").addEventListener("click", () => {
    lang = lang === "en" ? "ne" : "en";
    store.set(lang);
    const u = new URL(location.href);
    if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); history.replaceState(null, "", u); }
    applyLang();
  });

  /* ---- broken stock photo: swap in the local artwork ---- */
  function fallback(img) {
    if (img.dataset.failed) return;
    img.dataset.failed = 1;
    img.removeAttribute("srcset");
    img.src = img.dataset.fallback || "assets/images/fallback.jpg";
  }
  d.addEventListener("error", e => e.target.tagName === "IMG" && fallback(e.target), true);
  $$("img").forEach(i => i.complete && i.naturalWidth === 0 && i.getAttribute("src") && i.loading !== "lazy" && fallback(i));

  /* ---- hero video: skipped for reduced motion, data saver and 2G ---- */
  const video = $("video[data-hero]");
  if (video) {
    const net = navigator.connection || {};
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || net.saveData || /2g/.test(net.effectiveType || "");
    const src = matchMedia("(max-width:760px) and (orientation:portrait)").matches ? C.video?.mobile : C.video?.desktop;
    const toggle = $(".video-toggle");
    if (!calm && src) addEventListener("load", () => {
      video.muted = true;
      video.addEventListener("playing", () => { video.classList.add("on"); toggle.hidden = false; }, { once: true });
      video.addEventListener("error", () => video.remove(), { once: true });
      video.src = src;
      video.play().catch(() => {});
    });
    toggle?.addEventListener("click", () => {
      const paused = !video.paused;
      paused ? video.pause() : video.play();
      toggle.textContent = paused ? "▶" : "❚❚";
      toggle.setAttribute("aria-pressed", paused);
    });
  }

  /* ---- gallery filters and lightbox ---- */
  const grid = $(".grid");
  if (grid) {
    const box = $("#lightbox"), big = $("img", box), cap = $("p", box);
    let at = 0, x = null;
    const shown = () => $$("button", grid).filter(b => !b.hidden);
    function show(i) {
      const list = shown();
      at = (i + list.length) % list.length;
      const img = $("img", list[at]);
      delete big.dataset.failed;
      big.src = img.dataset.failed ? img.src : img.dataset.full;
      big.alt = img.alt;
      cap.textContent = `${img.alt} · ${t("Illustrative image", "सांकेतिक तस्बिर")} (${at + 1}/${list.length})`;
    }
    grid.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (b) { show(shown().indexOf(b)); box.showModal(); }
    });
    $$(".filters button").forEach(f => f.addEventListener("click", () => {
      $$(".filters button").forEach(o => o.setAttribute("aria-pressed", o === f));
      $$("button", grid).forEach(b => (b.hidden = f.dataset.filter !== "all" && b.dataset.cat !== f.dataset.filter));
    }));
    $("[data-prev]", box).onclick = () => show(at - 1);
    $("[data-next]", box).onclick = () => show(at + 1);
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") show(at - 1);
      if (e.key === "ArrowRight") show(at + 1);
    });
    big.addEventListener("pointerdown", e => (x = e.clientX));
    big.addEventListener("pointerup", e => {
      if (x !== null && Math.abs(e.clientX - x) > 45) show(at + (e.clientX < x ? 1 : -1));
      x = null;
    });
  }
  $$("dialog").forEach(box => box.addEventListener("click", e => {
    if (e.target === box || e.target.closest("[data-close]")) box.close();
  }));

  applyLang();
})();
