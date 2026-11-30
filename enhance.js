/* Enhancements: reveal, counters, scrollspy, spotlight, simulator, pipeline, tabs */
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function initReveal() {
    $$(".orb-cloud, .bubble-row").forEach((g) => $$(".orb,.bubble", g).forEach((b, i) => { b.classList.add("pop"); b.style.setProperty("--d", i * 0.07 + "s"); b.style.setProperty("--b", (i % 5) * 0.6 + "s"); b.style.setProperty("--bd", 6 + (i % 4) + "s"); b.addEventListener("animationend", (e) => { if (e.animationName === "bubblePop") b.classList.add("floaty"); }); }));
    const targets = $$(".sec-label,.sec-title,.card,.skill-primary,.orb,.bubble,.timeline .card,.hero-stats,.contact-inner > *,.tabbar");
    targets.forEach((el, i) => {
      if (!el.classList.contains("reveal")) el.classList.add("reveal");
      if (!el.classList.contains("pop")) el.style.setProperty("--d", `${(i % 4) * 0.08}s`);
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
      const card = e.target.closest && e.target.closest(".card");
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
          ctx.fillStyle = "rgba(122,162,255,.7)"; ctx.fillRect(p.x, p.y, 2, 2);
          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < 120) { ctx.strokeStyle = `rgba(122,162,255,${(1 - d / 120) * .18})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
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

  function initDeployScroll() {
    const outer = $("#deploy-scroll"); if (!outer) return;
    const tabs = $$("[data-deploy]"), panels = $$("[data-deploy-panel]"), bars = $$(".deploy-dots b", outer);
    let cur = 0;
    const show = (n) => { if (n === cur) return; cur = n;
      tabs.forEach((x, i) => x.classList.toggle("active", i === n));
      panels.forEach((p, i) => { p.hidden = i !== n; if (i === n) { p.classList.remove("in-tab"); void p.offsetWidth; p.classList.add("in-tab"); } }); };
    const on = () => innerWidth > 900 && innerHeight >= 600 && !reduced;
    function update() {
      const enabled = on(); outer.classList.toggle("on", enabled); if (!enabled) return;
      const r = outer.getBoundingClientRect(), total = r.height - innerHeight + 84;
      const p = Math.min(0.999, Math.max(0, (-r.top + 84) / Math.max(total, 1)));
      const idx = Math.floor(p * tabs.length);
      if (p > 0 || r.top < 0) show(idx);
      bars.forEach((b, i) => (b.style.transform = `scaleX(${Math.min(1, Math.max(0, p * tabs.length - i))})`));
    }
    addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    addEventListener("resize", update); update();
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

  function initBubbles() {
    if (reduced) return;
    const amb = document.createElement("div"); amb.id = "ambient"; amb.innerHTML = "<i></i><i></i><i></i>";
    const cv = document.createElement("canvas"); cv.id = "bubbles";
    document.body.prepend(cv); document.body.prepend(amb);
    const ctx = cv.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    let w, h, list = [], lastY = scrollY, vel = 0;
    const make = (fromBottom) => { const depth = 0.3 + Math.random() * 0.7; return { x: Math.random() * w, y: fromBottom ? h + 80 : Math.random() * h, r: 8 + Math.random() * 46 * depth, d: depth, vy: 0.12 + Math.random() * 0.4, ph: Math.random() * 6.28, life: 1 }; };
    const size = () => { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const n = Math.max(10, Math.min(26, Math.floor(w / 60))); list = Array.from({ length: n }, () => make(false)); };
    size(); addEventListener("resize", size);
    (function frame(t) {
      if (!document.hidden) {
        const y = scrollY; vel += ((y - lastY) - vel) * 0.18; lastY = y;
        if (Math.abs(vel) > 14 && list.length < 44 && Math.random() < 0.5) list.push(make(vel > 0));
        ctx.clearRect(0, 0, w, h);
        for (let i = list.length - 1; i >= 0; i--) {
          const b = list[i];
          b.y -= b.vy * (0.6 + b.d) + vel * b.d * 0.55; b.x += Math.sin(t / 1800 + b.ph) * 0.3;
          if (b.y < -90 || b.y > h + 140) { if (list.length > 26 || Math.abs(vel) > 14) { list.splice(i, 1); continue; } b.y = vel > 0 ? h + 80 : -80; b.x = Math.random() * w; }
          const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.1, b.x, b.y, b.r);
          g.addColorStop(0, `rgba(190,210,255,${0.16 * b.d})`); g.addColorStop(0.7, `rgba(122,162,255,${0.05 * b.d})`); g.addColorStop(1, `rgba(157,123,255,${0.12 * b.d})`);
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fillStyle = g; ctx.fill();
          ctx.lineWidth = 1; ctx.strokeStyle = `rgba(165,191,255,${0.28 * b.d})`; ctx.stroke();
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.72, 3.6, 4.5); ctx.strokeStyle = `rgba(255,255,255,${0.35 * b.d})`; ctx.stroke();
        }
      }
      requestAnimationFrame(frame);
    })(0);
  }

  function initHStory() {
    const sec = $("#projects"), grid = $(".project-grid", sec || document), wrap = sec && $(".wrap", sec);
    if (!sec || !grid || !wrap) return;
    const outer = document.createElement("div"), sticky = document.createElement("div");
    outer.className = "hs-outer"; sticky.className = "hs-sticky";
    sec.insertBefore(outer, wrap); outer.append(sticky); sticky.append(wrap);
    const prog = document.createElement("div"); prog.className = "hs-progress";
    prog.innerHTML = '<span>scroll to travel</span><span class="track"><i class="fill"></i></span><b>01 / 00</b>';
    wrap.append(prog);
    const fill = $(".fill", prog), count = $("b", prog), cards = $$(".project-card", grid), hint = $(".projects-hint", wrap);
    const hintText = hint && hint.textContent;
    let on = false, travel = 0;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    function measure() {
      const want = innerWidth > 900 && innerHeight >= 600 && !reduced;
      if (want !== on) {
        on = want; sec.classList.toggle("pinned", on);
        if (hint) hint.textContent = on ? "↓ keep scrolling, the work moves sideways" : hintText;
        if (!on) { outer.style.height = ""; grid.style.transform = ""; cards.forEach((c) => { c.style.transform = ""; c.style.opacity = ""; }); }
      }
      if (!on) return;
      const left = wrap.getBoundingClientRect().left + 24;
      grid.style.paddingLeft = "0"; grid.style.marginLeft = "0";
      travel = Math.max(0, grid.scrollWidth - innerWidth + left + 48);
      outer.style.height = travel + innerHeight + "px";
      update();
    }
    function update() {
      if (!on) return;
      const top = outer.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, -top / (travel || 1)));
      grid.style.transform = `translate3d(${-p * travel}px,0,0)`;
      fill.style.transform = `scaleX(${p})`;
      const mid = innerWidth / 2; let best = 0, bd = 1e9;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid), k = Math.min(1, d / (innerWidth * 0.7));
        c.style.transform = `scale(${1 - ease(k) * 0.1})`; c.style.opacity = String(1 - ease(k) * 0.55);
        if (d < bd) { bd = d; best = i; }
      });
      count.textContent = String(best + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
    }
    addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    addEventListener("resize", measure);
    addEventListener("load", measure);
    measure(); setTimeout(measure, 600);
  }

  window.initEnhancements = function () {
    initScroll(); initCounters(); initSpotlight(); initHeroCanvas(); initProjects(); initTabs(); initPipeline(); initSimulator(); initReveal(); initBubbles(); initHStory(); initDeployScroll();
  };
})();
