/* Reveals use IntersectionObserver everywhere. GSAP + Lenis load only on large,
   mouse-driven screens, so phones never download them. */
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const root = document.documentElement, items = document.querySelectorAll("[data-reveal]");
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });
  root.classList.add("anim");
  items.forEach(el => io.observe(el));

  if (!matchMedia("(min-width:1024px) and (pointer:fine)").matches) return;
  const load = src => new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = no; document.head.append(s);
  });
  load("js/vendor/gsap.min.js")
    .then(() => Promise.all([load("js/vendor/ScrollTrigger.min.js"), load("js/vendor/lenis.min.js")]))
    .then(() => {
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.11, anchors: true, prevent: n => n.closest("dialog, .nav") });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      document.addEventListener("menu", e => (e.detail ? lenis.stop() : lenis.start()));
      const hero = document.querySelector(".hero");
      if (hero) gsap.to(hero.querySelector(".media"), { yPercent: 14, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      document.querySelectorAll(".band").forEach(b =>
        gsap.fromTo(b.querySelector(".media"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: b, scrub: true } }));
      addEventListener("load", () => ScrollTrigger.refresh());
    })
    .catch(() => {});
})();
