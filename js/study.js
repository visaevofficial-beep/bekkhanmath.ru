/* Тригонометрия и кнопки «копировать / вставить» у полей ввода */
(() => {
"use strict";
const $ = id => document.getElementById(id), PI = Math.PI, core = MC.make();
const num = v => !isFinite(v) ? "не определён" : String(+v.toFixed(4) || 0).replace(".", ",").replace("-", "−");
const val = (s, x) => { try { const env = core.env(); if (x !== undefined) env.x = x; core.setDeg(false); const v = core.exec(s, env).v; return typeof v === "number" ? v : NaN; } catch (e) { return NaN; } };
const tex = (el, s) => window.katex ? katex.render(s, el, { throwOnError: false }) : (el.textContent = s);

document.querySelectorAll("#tools [data-tex]").forEach(el => tex(el, el.dataset.tex));
document.querySelectorAll("#tools .graph-param label").forEach(l => tex(l, l.textContent.replace("x₁", "x_1").replace("x₂", "x_2")));

/* ── копировать / вставить ── */
const SKIP = ".mx-grid input,.mx-size input,.mx-name";
const ICONS = { copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>', paste: '<path d="M9 5H6v16h12V5h-3M9 3h6v4H9z"/>', clear: '<path d="M19 3l-7 7M9 9l6 6M9 9c-1 3-3 4-6 5l7 7c1-3 2-5 5-6M6 17l3-2M9 20l2-3"/>' };
const addIO = input => {
  if (input.closest(".io") || input.matches(SKIP)) return;
  const w = document.createElement("span"), focused = document.activeElement === input;
  w.className = "io"; input.before(w); w.append(input);
  for (const [k, label] of [["copy", "Копировать"], ["paste", "Вставить"], ["clear", "Очистить поле"]]) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "io-btn"; b.title = label; b.setAttribute("aria-label", label);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
    b.addEventListener("pointerdown", e => e.preventDefault());
    b.addEventListener("click", async () => {
      let ok = true;
      try {
        if (k === "copy") await navigator.clipboard.writeText(input.value);
        else {
          input.value = k === "clear" ? "" : (await navigator.clipboard.readText()).trim();
          input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true }));
        }
      } catch (e) { ok = false; }
      b.classList.add(ok ? "is-ok" : "is-bad"); setTimeout(() => b.classList.remove("is-ok", "is-bad"), 900);
    });
    w.append(b);
  }
  if (focused) input.focus();
};
const section = $("tools");
const scan = () => section.querySelectorAll("input[type=text],input[type=number]").forEach(addIO);
scan(); new MutationObserver(scan).observe(section, { childList: true, subtree: true });

/* ── ползунки значений ── */


/* ── общий холст ── */
const stage = (id, draw) => {
  const c = $(id), l = c.closest(".graph-layout"), p = l.querySelector(".graph-panel"), g = c.getContext("2d");
  const o = { c, g, W: 0, H: 0 };
  o.draw = () => {
    const r = c.getBoundingClientRect(); if (!r.width) return;
    const d = devicePixelRatio || 1;
    c.width = r.width * d; c.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0);
    o.W = r.width - (window.PANEL_INSET ? PANEL_INSET(c) : 0); o.H = r.height; o.full = r.width;
    if (l.classList.contains("is-full") && innerWidth <= 1000) o.H = Math.max(160, p.getBoundingClientRect().top - r.top - 22);
    const css = getComputedStyle(c), v = n => css.getPropertyValue(n).trim();
    g.font = "700 12px font2,system-ui,sans-serif"; g.lineCap = "round";
    draw({ ink: v("--ink"), muted: v("--muted"), line: v("--line"), accent: v("--accent") });
  };
  o.line = (x1, y1, x2, y2, col, w = 1, dash = []) => { g.beginPath(); g.setLineDash(dash); g.strokeStyle = col; g.lineWidth = w; g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); };
  o.dot = (x, y, col, r = 6) => { g.beginPath(); g.fillStyle = col; g.arc(x, y, r, 0, 2 * PI); g.fill(); };
  o.text = (s, x, y, col) => { g.fillStyle = col; g.fillText(s, x, y); };
  o.at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const ro = new ResizeObserver(o.draw); ro.observe(c); ro.observe(p);
  document.addEventListener("themechange", o.draw);
  return o;
};

/* ── тригонометрия ── */
let t = PI / 3, deg = false;
const piText = a => { const k = Math.round(a / PI * 12); if (Math.abs(a - k * PI / 12) > 1e-9) return null; if (!k) return "0"; let n = Math.abs(k), d = 12; for (const q of [2, 2, 3]) if (n % q === 0 && d % q === 0) { n /= q; d /= q; } const top = (n > 1 ? n : "") + "\\pi"; return (k < 0 ? "-" : "") + (d > 1 ? "\\frac{" + top + "}{" + d + "}" : top); };

const EXACT = [[0, "0"], [.5, "\\frac{1}{2}"], [Math.SQRT1_2, "\\frac{\\sqrt{2}}{2}"], [Math.sqrt(3) / 2, "\\frac{\\sqrt{3}}{2}"], [1, "1"], [Math.sqrt(3) / 3, "\\frac{\\sqrt{3}}{3}"], [Math.sqrt(3), "\\sqrt{3}"]];
const dec = v => num(v).replace("−", "-").replace(",", "{,}");
const show = v => { const e = EXACT.find(x => Math.abs(Math.abs(v) - x[0]) < 1e-9); return !isFinite(v) ? "\\text{не определён}" : !e ? dec(v) : (v < 0 && e[0] ? "-" : "") + e[1]; };
// графики sin, cos, tg, ctg в той же системе координат, что и окружность
const GR = { sin: [Math.sin, "#f59e0b"], cos: [Math.cos, "#14b8a6"], tg: [Math.tan, "#a855f7"], ctg: [x => 1 / Math.tan(x), "#10b981"] };
const shown = new Set();
let pan = 0;
const setPan = v => { pan = v; tr.draw(); };   // границы проверяются при отрисовке
const graphs = (k, X, Y, x0, y0, R) => {
  const { g } = tr;
  if (!shown.size) return;
  for (const [x, s] of [[-2 * PI, deg ? "−360" : "−2π"], [-PI, deg ? "−180" : "−π"], [PI, deg ? "180" : "π"], [2 * PI, deg ? "360" : "2π"]]) { tr.line(X(x), y0 - 4, X(x), y0 + 4, k.muted); tr.text(s, X(x) - (deg ? 12 : 8), y0 + 18, k.muted); }
  for (const name of new Set([...shown].map(key => key.split("-")[0]))) {
    const [f, col] = GR[name], to = Math.min(2 * PI, (tr.full - x0) / R);
    g.beginPath(); g.strokeStyle = col; g.lineWidth = 2;
    let prev = null;
    for (let x = Math.max(-2 * PI, -x0 / R); x <= to; x += 1 / R) {
      const v = f(x), ok = Math.abs(v) < 50;
      if (ok) { if (prev === null || Math.abs(v - prev) > 8) g.moveTo(X(x), Y(v)); else g.lineTo(X(x), Y(v)); }
      prev = ok ? v : null;
    }
    g.stroke();
  }
  for (const key of shown) {
    const [name, n] = key.split("-"), x = n === "a" ? t : u;
    if (n === "b" && !beta) continue;
    const [f, col] = GR[name], v = f(x);
    if (!(Math.abs(v) < 1e6)) continue;
    const onCircle = name === "sin" ? Math.cos(x) : name === "tg" ? 1 : null;
    const xs = [0, x, ...(onCircle === null ? [] : [onCircle])];
    tr.line(X(Math.min(...xs)), Y(v), X(Math.max(...xs)), Y(v), col, 2, [7, 5]);
    tr.dot(X(x), Y(v), col, 5); tr.dot(x0, Y(v), col, 4);
    if (onCircle !== null) tr.dot(X(onCircle), Y(v), col, 4);
    else {   // cos и ctg на окружности отсчитываются по абсциссе: переносим значение на ось ординат дугой
      g.beginPath(); g.setLineDash([3, 4]); g.strokeStyle = col; g.lineWidth = 1.5;
      g.arc(x0, y0, Math.abs(v) * R, v > 0 ? 0 : PI, v > 0 ? -PI / 2 : PI / 2, true); g.stroke(); g.setLineDash([]);
      tr.dot(X(v), Y(name === "ctg" ? 1 : 0), col, 4);
    }
  }
};
const tr = stage("tr", k => {
  const { g } = tr, R = Math.max(40, Math.min(tr.W, tr.H) * .34);
  const lim = Math.max(0, 2 * PI + 24 / R - tr.W / (2 * R));   // края экрана не уходят дальше ±2π
  pan = Math.max(-lim, Math.min(lim, pan));
  const x0 = tr.W / 2 - pan * R, y0 = tr.H / 2 + 12;
  tr.R = R; tr.x0 = x0; tr.y0 = y0;
  const X = x => x0 + x * R, Y = y => y0 - y * R, c = Math.cos(t), s = Math.sin(t);
  tr.line(0, y0, tr.W, y0, k.muted); tr.line(x0, 0, x0, tr.H, k.muted);
  g.beginPath(); g.strokeStyle = k.ink; g.lineWidth = 2; g.arc(x0, y0, R, 0, 2 * PI); g.stroke();
  if (!shown.size) tr.text("1", X(1) + 5, y0 + 15, k.muted); tr.text("1", x0 + 5, Y(1) - 6, k.muted);
  // с графиками на окружности остаются только отрезки выбранных функций
  const on = [...shown].filter(key => beta || !key.endsWith("-b")), vis = f => !shown.size || on.some(key => key.startsWith(f + "-"));
  const sign = t < 0 ? "#ef4444" : "#3b82f6";
  // дуга окружности и равный ей по длине отрезок оси абсцисс: радианная мера угла
  for (const [n, x, col, dr, w] of [["a", t, sign, 0, 9], ["b", u, "#ec4899", 7, 4]]) {
    if (!isFinite(x) || !on.some(key => key.endsWith("-" + n))) continue;
    const a = Math.max(-2 * PI, Math.min(2 * PI, x));
    g.save(); g.globalAlpha = .65; g.strokeStyle = col; g.lineWidth = w;
    g.beginPath(); g.arc(x0, y0, R + dr, 0, -a, a > 0); g.stroke();
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(X(a), y0); g.stroke(); g.restore();
    for (const key of on) if (key.endsWith("-" + n)) {
      const v = GR[key.split("-")[0]][0](a);
      if (Math.abs(v) < 50) tr.line(X(a), y0, X(a), Y(v), col, 1.5, [2, 4]);
    }
    tr.dot(X(a), y0, col, 6);
  }
  if (vis("tg")) tr.line(X(1), 0, X(1), tr.H, k.line, 1, [4, 4]);
  if (vis("ctg")) tr.line(0, Y(1), tr.W, Y(1), k.line, 1, [4, 4]);
  if (vis("tg") && Math.abs(c) > 1e-9) { const y = s / c; tr.line(x0, y0, X(1), Y(y), k.muted, 1, [3, 4]); tr.line(X(1), y0, X(1), Y(y), "#a855f7", 3); tr.text("tg", X(1) + 6, Y(y / 2), "#a855f7"); }
  if (vis("ctg") && Math.abs(s) > 1e-9) { const x = c / s; tr.line(x0, y0, X(x), Y(1), k.muted, 1, [3, 4]); tr.line(x0, Y(1), X(x), Y(1), "#10b981", 3); tr.text("ctg", X(x / 2) - 8, Y(1) - 8, "#10b981"); }
  if (beta && isFinite(u)) {
    tr.line(x0, y0, X(Math.cos(u)), Y(Math.sin(u)), "#ec4899", 2, [6, 4]); tr.dot(X(Math.cos(u)), Y(Math.sin(u)), "#ec4899", 6); tr.text("β", X(Math.cos(u)) + 8, Y(Math.sin(u)) - 8, "#ec4899");
  }
  // дуга угла; после полного оборота уходит спиралью
  g.beginPath(); g.strokeStyle = sign; g.lineWidth = 3;
  const n = Math.min(600, Math.ceil(Math.abs(t) * 20) + 1);
  for (let i = 0; i <= n; i++) { const a = t * i / n, r = R * Math.min(.45, .18 + Math.abs(a) * .012); g.lineTo(x0 + r * Math.cos(a), y0 - r * Math.sin(a)); }
  g.stroke();
  tr.line(x0, y0, X(c), Y(s), sign, 3);
  if (vis("cos")) { tr.line(x0, y0, X(c), y0, "#14b8a6", 4); tr.text("cos", (x0 + X(c)) / 2 - 10, y0 + 16, "#14b8a6"); }
  if (vis("sin")) { tr.line(X(c), y0, X(c), Y(s), "#f59e0b", 4); tr.text("sin", X(c) + 7, (y0 + Y(s)) / 2, "#f59e0b"); }
  tr.dot(X(c), Y(s), sign, 8);
  graphs(k, X, Y, x0, y0, R);
});
// β задаётся формулой от α и появляется по кнопке
let u = 0, beta = false;
const calcBeta = () => {
  const src = $("tr-b").value, inRad = !deg || /\\pi|π/.test(src);
  const v = val(src.replace(/\\alpha|α/g, "(x)"), inRad ? t : t * 180 / PI);
  return inRad ? v : v * PI / 180;
};
// при смене единиц переписываем свободные слагаемые β: π/2−α ↔ 90−α
const convertBeta = toDeg => {
  const src = $("tr-b").value;
  if (!toDeg && /\\pi|π/.test(src)) return;   // формула уже в радианах
  const f = x => val(src.replace(/\\alpha|α/g, "(x)"), x), c0 = f(0), k = f(1) - c0;
  if (!isFinite(k) || !(Math.abs(f(2) - c0 - 2 * k) < 1e-9)) return;   // только линейные формулы
  const c = toDeg ? c0 * 180 / PI : c0 * PI / 180, num = x => String(+x.toFixed(4));
  const head = Math.abs(c) < 1e-9 ? "" : toDeg ? num(c) : piText(c) || num(c), n = +k.toFixed(4);
  const tail = !n ? "" : (n < 0 ? "-" : head ? "+" : "") + (Math.abs(n) === 1 ? "" : num(Math.abs(n))) + "\\alpha ";
  $("tr-b").value = head + tail || "0";
};
const trig = (a, typed) => {
  t = a; u = calcBeta();
  if (!typed) $("tr-a").value = deg ? String(+(t * 180 / PI).toFixed(2)) : piText(t) || String(+t.toFixed(4));
  const r = $("tr-a-r"); r.min = -24; r.max = 24; r.step = .01; r.value = t / (PI / 12);   // от −2π до 2π, деление — π/12
  $("tr-b").classList.toggle("is-bad", !isFinite(u));
  [["a", t, "\\alpha"], ["b", u, "\\beta"]].forEach(([n, x, name]) => {
    const c = Math.cos(x), s = Math.sin(x);
    [["sin", "\\sin", s], ["cos", "\\cos", c], ["tg", "\\operatorname{tg}", Math.abs(c) < 1e-9 ? NaN : s / c], ["ctg", "\\operatorname{ctg}", Math.abs(s) < 1e-9 ? NaN : c / s]]
      .forEach(([k, fn, v]) => tex($("tr-" + k + "-" + n), fn + name + "=" + show(isFinite(x) ? v : NaN)));
  });
  tr.draw();
};
$("tr-a").addEventListener("input", e => { const v = val(e.target.value); e.target.classList.toggle("is-bad", !isFinite(v)); if (isFinite(v)) trig(deg ? v * PI / 180 : v, true); });
$("tr-b").addEventListener("input", () => trig(t, true));
$("tr-beta").addEventListener("click", e => {
  beta = !beta; e.currentTarget.setAttribute("aria-pressed", beta);
  document.querySelectorAll("[data-beta]").forEach(x => { x.hidden = !beta; });
  trig(t);
});
const home = $("g-home").cloneNode(true);
home.id = "tr-home"; home.style.display = "none";
$("tr-clear").parentNode.insertBefore(home, $("tr-clear").parentNode.querySelector(".full-btn"));
home.addEventListener("click", () => setPan(0));
const sync = () => {
  home.style.display = shown.size ? "" : "none";
  for (const n of ["a", "b"]) for (const f in GR) $("tr-" + f + "-" + n).setAttribute("aria-pressed", shown.has(f + "-" + n));
  if (!shown.size) pan = 0;
  tr.draw();
};
for (const n of ["a", "b"]) for (const f in GR) {
  const el = $("tr-" + f + "-" + n), key = f + "-" + n;
  const flip = () => { if (!shown.delete(key)) shown.add(key); sync(); };
  el.setAttribute("role", "button"); el.tabIndex = 0; el.style.setProperty("--c", GR[f][1]);
  el.addEventListener("click", flip);
  el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
}
$("tr-clear").addEventListener("click", () => { shown.clear(); sync(); if (beta) $("tr-beta").click(); trig(0); });
let byKey = false;   // стрелками клавиатуры ползунок идёт без прилипания, иначе с него не сойти
$("tr-a-r").addEventListener("keydown", e => {   // стрелка сдвигает α ровно на π/12
  const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
  byKey = true;
  if (d) { e.preventDefault(); trig(Math.max(-2 * PI, Math.min(2 * PI, t + d * PI / 12))); }
});
$("tr-a-r").addEventListener("pointerdown", () => { byKey = false; });
$("tr-a-r").addEventListener("input", e => { const v = +e.target.value, k = Math.round(v); trig((!byKey && Math.abs(v - k) < .2 ? k : v) * PI / 12); });
let turning = false;
const turn = e => {
  const [x, y] = tr.at(e); let a = Math.atan2(tr.y0 - y, x - tr.x0);
  a = t + Math.atan2(Math.sin(a - t), Math.cos(a - t));
  const near = Math.round(a / (PI / 12)) * PI / 12; trig(Math.abs(a - near) < .04 ? near : a);
};
let slide = null;   // с графиками: за окружностью и рядом с ней — поворот точки, дальше — сдвиг влево и вправо
tr.c.addEventListener("pointerdown", e => {
  tr.c.setPointerCapture(e.pointerId);
  const [x, y] = tr.at(e);
  if (shown.size && Math.hypot(x - tr.x0, y - tr.y0) > tr.R * 1.25) slide = { x, pan };
  else { turning = true; turn(e); }
});
tr.c.addEventListener("pointermove", e => { if (slide) setPan(slide.pan - (tr.at(e)[0] - slide.x) / tr.R); else if (turning) turn(e); });
["pointerup", "pointercancel"].forEach(n => tr.c.addEventListener(n, () => { turning = false; slide = null; }));
tr.c.addEventListener("wheel", e => {
  if (!shown.size) return;
  const d = e.deltaX || (e.shiftKey ? e.deltaY : 0);
  if (d) { e.preventDefault(); setPan(pan + d * (e.deltaMode ? 16 : 1) / tr.R); }
}, { passive: false });
tr.c.addEventListener("keydown", e => {
  if (!shown.size || !e.shiftKey || !/^Arrow(Left|Right)$/.test(e.key)) return;
  e.preventDefault(); e.stopImmediatePropagation(); setPan(pan + (e.key === "ArrowLeft" ? -.5 : .5));
});
tr.c.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowUp: 1, ArrowRight: 1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); trig(t + d * PI / 12); } });
document.querySelectorAll("[data-add]").forEach(b => b.addEventListener("click", () => trig(t + +b.dataset.add * PI)));
document.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => trig(+b.dataset.t * PI / 12)));
const rd = document.getElementById("tr-rd");
const rdFace = () => { if (window.katex) katex.render(deg ? "R/\\mathbf{D}" : "\\mathbf{R}/D", rd); else rd.textContent = deg ? "D" : "R"; rd.setAttribute("aria-label", deg ? "Градусы. Переключить на радианы" : "Радианы. Переключить на градусы"); };
rdFace();
rd.addEventListener("click", () => {
  const toDeg = !deg;
  if (toDeg !== deg) convertBeta(toDeg);
  deg = toDeg;
  queueMicrotask(() => tr.draw());
  rdFace();
  document.querySelectorAll("[data-add]").forEach(x => { const s = +x.dataset.add < 0 ? "-" : "+"; x.dataset.tex = s + (deg ? "180^\\circ" : "\\pi"); x.textContent = s + (deg ? "180°" : "π"); if (window.katex) katex.render(x.dataset.tex, x); });
  document.querySelectorAll("[data-t]").forEach(x => { x.dataset.rad ||= x.dataset.tex; x.rad ||= x.textContent; const d = +x.dataset.t * 15; x.dataset.tex = deg ? d + "^\\circ" : x.dataset.rad; x.textContent = deg ? d + "°" : x.rad; if (window.katex) katex.render(x.dataset.tex, x); });
  trig(t);
});
 

trig(t);
})();
