/* Enhancements: reveal, counters, scrollspy, spotlight, simulator, pipeline, tabs */
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function initReveal() {
    const targets = $$(".sec-label,.sec-title,.card,.stack-card,.timeline .card,.hero-stats,.contact-inner > *,.tech-filters,.tabbar");
    targets.forEach((el, i) => {
      if (!el.classList.contains("reveal")) el.classList.add("reveal");
      el.style.setProperty("--d", `${(i % 4) * 0.08}s`);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  }

  function initCounters() {
    const els = $$("[data-count]");
    const run = (el) => {
      const end = +el.dataset.count, suffix = el.dataset.suffix || "";
      if (reduced) { el.textContent = end + suffix; return; }
      const t0 = performance.now(), dur = 1400;
      (function step(t) {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
  }

  function initScroll() {
    const bar = document.createElement("div"); bar.id = "progress"; document.body.appendChild(bar);
    const top = document.createElement("button"); top.id = "to-top"; top.setAttribute("aria-label", "Back to top"); top.textContent = "↑";
    top.onclick = () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); document.body.appendChild(top);
    const nav = $("nav"), links = $$(".nav-link");
    const sections = links.map((l) => $(l.getAttribute("href"))).filter(Boolean);
    let ticking = false;
    function update() {
      const max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      top.classList.toggle("show", y > 700);
      nav && nav.classList.toggle("scrolled", y > 10);
      let current = null;
      sections.forEach((s) => { if (s.getBoundingClientRect().top <= 120) current = s.id; });
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + current));
      ticking = false;
    }
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  function initSpotlight() {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest && e.target.closest(".card,.stack-card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }

  function initHeroCanvas() {
    const hero = $(".hero-section");
    if (!hero || reduced) return;
    const cv = document.createElement("canvas"); cv.id = "hero-canvas"; hero.prepend(cv);
    const ctx = cv.getContext("2d"); let w, h, pts = [], visible = true;
    const size = () => { w = cv.width = hero.clientWidth; h = cv.height = hero.clientHeight;
      pts = Array.from({ length: Math.min(60, Math.floor(w / 24)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 })); };
    size(); addEventListener("resize", size);
    new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(hero);
    (function draw() {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        pts.forEach((p, i) => {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
          ctx.fillStyle = "rgba(0,240,255,.7)"; ctx.fillRect(p.x, p.y, 2, 2);
          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < 120) { ctx.strokeStyle = `rgba(0,240,255,${(1 - d / 120) * .18})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
          }
        });
      }
      requestAnimationFrame(draw);
    })();
  }

  function initProjects() {
    const grid = $(".project-grid"), hint = $(".projects-hint");
    if (!grid || !hint || $(".projects-bar")) return;
    const bar = document.createElement("div"); bar.className = "projects-bar";
    hint.before(bar); bar.append(hint);
    const arrows = document.createElement("div"); arrows.className = "arrows";
    arrows.innerHTML = '<button aria-label="Previous projects">←</button><button aria-label="Next projects">→</button>';
    bar.append(arrows);
    const [prev, next] = $$("button", arrows);
    const step = () => Math.min(360, grid.clientWidth * 0.8);
    prev.onclick = () => grid.scrollBy({ left: -step(), behavior: "smooth" });
    next.onclick = () => grid.scrollBy({ left: step(), behavior: "smooth" });
    $$("img", grid).forEach((img) => { img.loading = "lazy"; img.alt = img.alt || ($("h3", img.parentElement) || {}).textContent || "Project preview"; });
  }

  function initTabs() {
    const tabs = $$("[data-deploy]"), panels = $$("[data-deploy-panel]");
    tabs.forEach((t) => t.addEventListener("click", () => {
      tabs.forEach((x) => x.classList.toggle("active", x === t));
      panels.forEach((p) => { const on = p.dataset.deployPanel === t.dataset.deploy; p.hidden = !on; if (on) { p.classList.remove("in-tab"); void p.offsetWidth; p.classList.add("in-tab"); } });
    }));
  }

  function initPipeline() {
    const stages = $$("#pipeline .stage"); if (!stages.length) return;
    let i = 0, timer = null;
    const tick = () => {
      stages.forEach((s, n) => { s.classList.toggle("on", n === i); s.classList.toggle("done", n < i); });
      i = (i + 1) % (stages.length + 1);
      if (i === 0) stages.forEach((s) => s.classList.remove("done"));
    };
    new IntersectionObserver((e) => {
      if (e[0].isIntersecting && !timer) { tick(); timer = setInterval(tick, reduced ? 2500 : 1100); }
      else if (!e[0].isIntersecting && timer) { clearInterval(timer); timer = null; }
    }).observe($("#pipeline"));
  }

  function initSimulator() {
    const root = $("#queue-sim"); if (!root) return;
    const out = (k, v) => { const el = $(`[data-sim-out="${k}"]`, root); if (el) el.textContent = v; };
    const wGrid = $('[data-sim-view="workers"]', root), wChips = $('[data-sim-view="waiting"]', root);
    const MAXW = 8;
    wGrid.innerHTML = Array.from({ length: MAXW }, (_, i) => `<div class="sim-w"><small>worker-${i + 1}</small><span>idle</span><div class="bar"><i></i></div></div>`).join("");
    const wEls = $$(".sim-w", wGrid);
    let id = 0, workers = 3, fail = false, done = 0, dead = 0;
    const waiting = [], delayed = [], running = Array(MAXW).fill(null);
    const enqueue = (n) => { for (let k = 0; k < n; k++) waiting.push({ id: ++id, attempts: 0 }); };
    $('[data-sim="add"]', root).onclick = () => enqueue(5);
    $('[data-sim="burst"]', root).onclick = () => enqueue(20);
    $('[data-sim="workers"]', root).oninput = (e) => { workers = +e.target.value; out("workers", workers); };
    $('[data-sim="fail"]', root).onchange = (e) => (fail = e.target.checked);
    enqueue(6);
    let visible = false, last = performance.now();
    new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(root);
    setInterval(() => {
      if (!visible) { last = performance.now(); return; }
      const now = performance.now(); last = now;
      for (let i = delayed.length - 1; i >= 0; i--) if (delayed[i].at <= now) waiting.push(delayed.splice(i, 1)[0].job);
      for (let i = 0; i < MAXW; i++) {
        const r = running[i];
        if (r && now >= r.end) {
          running[i] = null;
          if (fail && Math.random() < 0.3) {
            r.job.attempts++;
            if (r.job.attempts >= 3) dead++; else delayed.push({ job: r.job, at: now + 700 * 2 ** r.job.attempts });
          } else done++;
        }
        if (!running[i] && i < workers && waiting.length) {
          const dur = 900 + Math.random() * 1400;
          running[i] = { job: waiting.shift(), start: now, end: now + dur };
        }
      }
      let active = 0;
      wEls.forEach((el, i) => {
        el.style.display = i < workers || running[i] ? "" : "none";
        const r = running[i]; el.classList.toggle("busy", !!r);
        $("span", el).textContent = r ? `job #${r.job.id}${r.job.attempts ? " ↻" + r.job.attempts : ""}` : "idle";
        $(".bar i", el).style.width = r ? Math.min(100, ((now - r.start) / (r.end - r.start)) * 100) + "%" : "0";
        if (r) active++;
      });
      const html = waiting.slice(0, 24).map((j) => `<span>#${j.id}</span>`).join("") + (waiting.length > 24 ? `<span>+${waiting.length - 24}</span>` : "");
      if (html !== wChips._html) { wChips._html = html; wChips.innerHTML = html; }
      out("waiting", waiting.length); out("active", active); out("done", done); out("delayed", delayed.length); out("dead", dead);
    }, 120);
  }

  window.initEnhancements = function () {
    initScroll(); initCounters(); initSpotlight(); initHeroCanvas(); initProjects(); initTabs(); initPipeline(); initSimulator(); initReveal();
  };
})();
