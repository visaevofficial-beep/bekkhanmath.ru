/* Живые презентации разделов на главной: каждая рисует то, что умеет инструмент. Без слов и картинок. */
(() => {
  const cards = [...document.querySelectorAll("canvas[data-demo]")];
  if (!cards.length) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = Math.PI * 2;
  const DEMOS = {
    calc(d, t) {   // строки с ответами и набор выражения
      const rows = [["√2+√3", "3,14"], ["π⁴+π⁵−e⁶", "0"], ["cos²α+sin²α", "1"]], step = Math.floor(t * 1.2) % 5;
      rows.forEach(([q, a], i) => { const y = 16 + i * 40; d.box(12, y, 176, 32, i === Math.min(step, 2) ? d.accent : d.line);
        d.text(q.slice(0, i < step ? 99 : i === step ? Math.floor((t * 1.2 % 1) * 14) : 0), 22, y + 21); if (i < step) d.text("= " + a, 178, y + 21, d.accent, "right"); });
    },
    graph(d, t) {   // кривая, скользящая касательная и площадь под графиком
      const f = x => 75 - 38 * Math.sin((x - 100) / 30) - (x - 100) * .12, x = 100 + 65 * Math.sin(t * .7), k = (f(x + 1) - f(x - 1)) / 2;
      d.axes(100, 75);
      const area = [[100, 75]]; for (let u = 100; x > 100 && u <= x; u += 3) area.push([u, f(u)]);
      if (x < 100) for (let u = 100; u >= x; u -= 3) area.push([u, f(u)]);
      area.push([x, f(x)], [x, 75]);
      d.clip(0, 75, () => d.fill(area, d.accent, .25)); d.clip(75, 75, () => d.fill(area, "#ef4444", .3));   // над осью синяя, под осью красная
      d.path(Array.from({ length: 95 }, (_, i) => [6 + i * 2, f(6 + i * 2)]), d.accent, 2.5);
      d.line(x - 34, f(x) - 34 * k, x + 34, f(x) + 34 * k, "#f59e0b", 2); d.dot(x, f(x), "#f59e0b", 4);
    },
    seq(d, t) {   // члены последовательности приближаются к пределу
      const shown = Math.floor(t * 4) % 18; d.axes(14, 122); d.line(14, 68, 192, 68, d.muted, 1, [4, 4]);
      for (let n = 1; n <= Math.min(shown, 14); n++) { const x = 14 + n * 12, y = 68 - 54 * Math.pow(-.8, n - 1); d.line(x, 122, x, y, d.line, 1); d.dot(x, y, d.accent, 3.5); }
    },
    trig(d, t) {   // дуга окружности равна отрезку оси: так рождается синусоида
      const a = (t * .8) % TAU, r = 30, cx = 44, cy = 75, x0 = 86, x = x0 + a * 17, y = cy - r * Math.sin(a);
      d.line(6, cy, 196, cy, d.muted); d.circle(cx, cy, r, d.ink); d.arc(cx, cy, r, 0, -a, d.accent, 5);
      d.line(x0, cy, x, cy, d.accent, 5); d.line(cx, cy, cx + r * Math.cos(a), y, d.accent, 2);
      d.path(Array.from({ length: 80 }, (_, i) => [x0 + i / 79 * TAU * 17, cy - r * Math.sin(i / 79 * TAU)]), "#f59e0b", 2);
      d.line(cx + r * Math.cos(a), y, x, y, "#f59e0b", 1.5, [4, 3]); d.dot(cx + r * Math.cos(a), y, "#f59e0b", 4); d.dot(x, y, "#f59e0b", 4);
    },
    plane(d, t) {   // треугольник и его описанная окружность перестраиваются вслед за вершиной
      const A = [52, 112], B = [152, 108], C = [100 + 38 * Math.sin(t * .8), 32 + 10 * Math.cos(t * 1.1)];
      const sq = p => p[0] * p[0] + p[1] * p[1], D = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
      const O = [(sq(A) * (B[1] - C[1]) + sq(B) * (C[1] - A[1]) + sq(C) * (A[1] - B[1])) / D, (sq(A) * (C[0] - B[0]) + sq(B) * (A[0] - C[0]) + sq(C) * (B[0] - A[0])) / D];
      d.circle(O[0], O[1], Math.hypot(A[0] - O[0], A[1] - O[1]), d.muted);
      d.path([A, B, C, A], d.accent, 2.5); [A, B, C].forEach(p => d.dot(p[0], p[1], d.ink, 4)); d.dot(O[0], O[1], "#f59e0b", 3.5);
    },
    space(d, t) {   // вращающийся куб: треугольное, шестиугольное и прямоугольное сечения плавно переходят друг в друга
      const c = Math.cos(t * .5), s = Math.sin(t * .5), P = ([x, y, z]) => { const X = x * c - z * s, Z = x * s + z * c; return [100 + X * 38, 75 - y * 36 + Z * 13]; };
      const V = [-1, 1].flatMap(y => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x, y, z]));
      const E = [0, 1, 2, 3].flatMap(i => { const j = (i + 1) % 4; return [[i, j], [i + 4, j + 4], [i, i + 4]]; });
      const K = [[1, 1, 1, 1.5], [1, 1, 1, 0], [1, 0, -1, 0]];   // плоскость nx·x + ny·y + nz·z = h
      const i = Math.floor(t / 2.5) % 3, u = Math.max(0, (t / 2.5 % 1 - .5) * 2), m = u * u * (3 - 2 * u);
      const [a, b, e, h] = K[i].map((v, k) => v + (K[(i + 1) % 3][k] - v) * m), side = p => a * p[0] + b * p[1] + e * p[2] - h;
      const cut = E.flatMap(([p, q]) => { const x = side(V[p]), y = side(V[q]); return x * y <= 0 && x !== y ? [V[p].map((v, k) => v + (V[q][k] - v) * x / (x - y))] : []; });
      const O = [0, 1, 2].map(k => cut.reduce((n, p) => n + p[k], 0) / cut.length);
      const U = [-e, 0, a], W = [b * U[2] - e * U[1], e * U[0] - a * U[2], a * U[1] - b * U[0]], dot = (p, q) => p.reduce((n, v, k) => n + (v - O[k]) * q[k], 0);
      cut.sort((p, q) => Math.atan2(dot(p, W), dot(p, U)) - Math.atan2(dot(q, W), dot(q, U)));
      const S = cut.map(P); d.fill(S, "#f59e0b", .3); d.path([...S, S[0]], "#f59e0b", 1.5);
      E.forEach(([p, q]) => d.path([P(V[p]), P(V[q])], d.accent, 2));
    },
    plan(d, t) {   // темы открываются одна за другой, прогресс растёт
      const N = [[18, 75], [58, 40], [58, 110], [100, 75], [100, 22]], E = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4]], done = Math.floor(t * 1.3) % 7;
      E.forEach(([a, b]) => d.line(...N[a], ...N[b], b < done ? d.accent : d.line, 2));
      N.forEach((p, i) => d.dot(p[0], p[1], i < done ? d.accent : d.muted, 8));
      d.circle(155, 75, 30, d.line, 8); d.arc(155, 75, 30, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(done, 5) / 5, d.accent, 8);
      d.text(Math.min(done, 5) * 20 + "%", 155, 80, d.ink, "center");
    },
    game(d, t) {   // π испускает кольца с зазором напротив корабля, корабль стреляет плюсами
      const x = 100, y = 40, gapAt = Math.PI / 2, gap = .32;
      for (let i = 0; i < 3; i++) { const p = (t * .35 + i / 3) % 1; d.arc(x, y, 18 + p * 130, gapAt + gap, gapAt - gap + TAU, "#ef4444", 3 - p * 1.5); }
      d.text("π", x, y + 8, d.accent, "center", 28);
      for (let i = 0; i < 2; i++) { const p = (t * 1.1 + i / 2) % 1; d.text("+", x, 108 - p * 50, d.accent, "center", 18); }
      d.fill([[100, 108], [88, 134], [100, 127], [112, 134]], d.ink, 1);
    },
  };
  const paint = (cv, t) => {
    const w = cv.clientWidth, h = cv.clientHeight, k = devicePixelRatio || 1;
    if (!w) return;
    if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    const g = cv.getContext("2d", { willReadFrequently: true }), css = getComputedStyle(cv), v = n => css.getPropertyValue("--" + n).trim();
    g.setTransform(w * k / 200, 0, 0, h * k / 150, 0, 0); g.clearRect(0, 0, 200, 150); g.lineCap = g.lineJoin = "round";
    const d = { accent: v("accent") || "#3b82f6", ink: v("ink") || "#888", muted: v("muted") || "#888", line: v("line") || "#8884" };
    const stroke = (col, lw = 1.5, dash = []) => { g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash); g.stroke(); };
    d.path = (p, col, lw) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); stroke(col, lw); };
    d.line = (a, b, c, e, col, lw, dash) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, e); stroke(col, lw, dash); };
    d.arc = (x, y, r, a, b, col, lw) => { g.beginPath(); g.arc(x, y, r, a, b, b < a); stroke(col, lw); };
    d.circle = (x, y, r, col, lw) => d.arc(x, y, r, 0, TAU, col, lw);
    d.dot = (x, y, col, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill(); };
    d.fill = (p, col, alpha) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.globalAlpha = alpha; g.fillStyle = col; g.fill(); g.globalAlpha = 1; };
    d.box = (x, y, bw, bh, col) => { g.beginPath(); g.roundRect(x, y, bw, bh, 9); stroke(col); };
    d.clip = (y, h, draw) => { g.save(); g.beginPath(); g.rect(0, y, 200, h); g.clip(); draw(); g.restore(); };
    d.text = (s, x, y, col = d.ink, align = "left", size = 14) => { g.fillStyle = col; g.font = `600 ${size}px system-ui,sans-serif`; g.textAlign = align; g.fillText(s, x, y); };
    d.axes = (x, y) => { d.line(6, y, 196, y, d.muted); d.line(x, 8, x, 142, d.muted); };
    DEMOS[cv.dataset.demo](d, t);
  };
  if (still) {
    const draw = () => cards.forEach(c => paint(c, 4));
    addEventListener("resize", draw); document.addEventListener("themechange", draw); new MutationObserver(draw).observe(document.documentElement, { attributes: true }); draw();
    return;
  }
  const seen = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
  cards.forEach(c => io.observe(c));
  const loop = ms => { seen.forEach(c => paint(c, ms / 1000)); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();

/* как пользоваться сайтом: пять сцен с подписями */
(() => {
  const box = document.querySelector(".show-movie");
  if (!box) return;
  const cv = box.querySelector("canvas"), g = cv.getContext("2d", { willReadFrequently: true });
  const BLUE = "#3f83ff", ORANGE = "#f59e0b", RED = "#ef4444", GREEN = "#22c55e", TAU = Math.PI * 2;
  const clamp = v => Math.max(0, Math.min(1, v)), num = (v, k = 0) => v.toFixed(k).replace(".", ",");
  let ink, muted, line, accent, tall = false;   // tall: вертикальная раскладка 360×770
  // блок сцены: на широком экране как есть, на вертикальном сдвигается (и масштабируется)
  const place = (dx, dy, k, block) => { g.save(); if (tall) { g.translate(dx, dy); g.scale(k, k); } block(); g.restore(); };
  const src = document.currentScript?.src;
  if (src && window.FontFace) [["KM", "Main-Regular"], ["KI", "Math-Italic"], ["KS", "Size2-Regular"]].forEach(([name, file]) =>
    new FontFace(name, `url(${new URL("../vendor/katex/fonts/KaTeX_" + file + ".woff2", src)})`).load().then(f => document.fonts.add(f)).catch(() => {}));
  // набор формул: курсив для переменных, пробелы вокруг знаков, нижние индексы «_»
  const layout = (s, size, tight) => {
    const out = []; let w = 0;
    for (const q of s.match(/_\{[^}]*\}|_.|sin|Pni|[a-z]|[0-9]+(?:,[0-9]+)?|./g) || []) {
      if (q[0] === "_") {
        const low = layout(q.replace(/[_{}]/g, ""), size * .68, true);
        low.out.forEach(([c, font, x, y]) => out.push([c, font, w + x, y + size * .18])); w += low.w + size * .04; continue;
      }
      if (q === " ") { w += size * .17; continue; }
      const gap = tight ? 0 : q === "=" ? .28 : (q === "+" || q === "−") ? .22 : 0;
      const font = `${size}px ${/^[a-zA-Zπ]$/.test(q) ? "KI" : "KM"},serif`;
      w += gap * size; out.push([q, font, w, 0]); g.font = font;
      w += g.measureText(q).width + gap * size + (q === "f" ? size * .09 : 0);
    }
    return { out, w };
  };
  const math = (s, x, y, size = 24, col = ink, align = "left") => {
    const { out, w } = layout(s, size);
    const left = x - (align === "center" ? w / 2 : align === "right" ? w : 0);
    g.fillStyle = col; g.textAlign = "left";
    out.forEach(([c, font, dx, dy]) => { g.font = font; g.fillText(c, left + dx, y + dy); });
    return w;
  };
  const big = (c, x, y, size) => { g.font = `${size}px KS,serif`; g.fillStyle = ink; g.textAlign = "left"; g.fillText(c, x, y); return g.measureText(c).width; };
  const text = (s, x, y, size = 18, col = ink, align = "left") => { g.fillStyle = col; g.font = `700 ${size}px font2,system-ui,sans-serif`; g.textAlign = align; g.fillText(s, x, y); };
  const path = (p, col, w = 2) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  const fill = (p, col, a = 1) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.globalAlpha = a; g.fillStyle = col; g.fill(); g.globalAlpha = 1; };
  const dot = (x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill(); };
  const ring = (x, y, r, col, w = 2, part = 1) => { g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * part); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  const card = (x, y, w, h, col = line) => { g.beginPath(); g.roundRect(x, y, w, h, 12); g.strokeStyle = col; g.lineWidth = 1.5; g.stroke(); };
  // подпись на всю ширину полосок: одна строка, а если она выходит мелкой, то две равные
  const wrap = s => {
    const width = q => g.measureText(q).width, W = tall ? 328 : 568, mid = tall ? 180 : 300;
    g.font = "800 100px font2,system-ui,sans-serif"; g.letterSpacing = "0px";
    // разбиение на n строк с самой короткой длинной строкой
    const split = (words, n) => n < 2 || words.length < 2 ? [words.join(" ")] :
      words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), ...split(words.slice(i + 1), n - 1)])
        .reduce((best, rows) => Math.max(...rows.map(width)) < Math.max(...best.map(width)) ? rows : best);
    let rows = [s];
    for (let n = 2; n <= (tall ? 4 : 2) && W * 100 / Math.max(...rows.map(width)) < (tall ? 26 : 30); n++) rows = split(s.split(" "), n);
    const size = Math.min(tall ? 31 : 99, W * 100 / Math.max(...rows.map(width))), first = (tall ? 60 : 44) + size * .74;
    g.font = `800 ${size}px font2,system-ui,sans-serif`; g.fillStyle = ink; g.textAlign = "center";
    rows.forEach((r, i) => g.fillText(r, mid, first + i * size * 1.18));
    return first + (rows.length - 1) * size * 1.18 + size * .3;
  };

  const terms = [1]; while (terms.length < 5) terms.push((terms.at(-1) + 2 / terms.at(-1)) / 2);
  const primes = [0]; for (let n = 1; n <= 1000; n++) { let p = n > 1; for (let k = 2; k * k <= n; k++) if (n % k === 0) { p = false; break; } primes.push(primes[n - 1] + p); }

  const sequences = t => {
    const n = 1 + Math.min(4, Math.floor(t / 1.6)), S = 24, Y = tall ? 235 : 160, axis = Y - S * .26;
    const wide = q => layout(q, S).w;
    const frac = (top, bottom, x) => {
      const w = Math.max(wide(top), wide(bottom)) + 8;
      math(top, x + w / 2, axis - 7, S, ink, "center"); path([[x, axis], [x + w, axis]], ink, 1.4); math(bottom, x + w / 2, axis + 23, S, ink, "center");
      return w;
    };
    // сначала меряем формулу, чтобы поставить её по центру
    const left = "a_n=", mid = "a_{n−1}+", start = "a_1=1", paren = (g.font = "32px KS,serif", g.measureText("(").width);
    const total = wide(left) + wide("2") + 8 + 4 + paren + wide(mid) + wide("a_{n−1}") + 8 + paren + (tall ? 0 : 40 + wide(start));
    let x = (tall ? 180 : 300) - total / 2;
    x += math(left, x, Y, S); x += frac("1", "2", x) + 4;
    x += big("(", x, axis + 8, 32); x += math(mid, x, Y, S); x += frac("2", "a_{n−1}", x);
    x += big(")", x, axis + 8, 32); if (tall) math(start, 180, Y + 65, S, ink, "center"); else math(start, x + 40, Y, S);
    place(-14, 330, 1, () => [1, n].forEach((v, row) => ["−10", "−1", v, "+1", "+10"].forEach((s, i) => {
      const bx = 70 + i * 46 + (i > 2 ? 24 : 0), w = i === 2 ? 64 : 40, y = 260 + row * 48;
      card(bx, y, w, 36, row && i === 3 && n < 5 && t % 1.6 > 1.2 ? accent : line); text(String(s), bx + w / 2, y + 23, 16, ink, "center");
    })));
    place(-273, 135, 1, () => {
    math("n", 380, 220, 21, muted, "center"); math("a_n", 420, 220, 21, muted);
    const shown = terms.slice(0, n).map((v, i) => i ? v.toFixed(i > 1 ? 9 : 1).replace(".", ",") : "1"), len = shown.map(() => 0);
    shown.forEach((s, i) => {
      if (!i) return;
      let k = 0; while (k < s.length && s[k] === shown[i - 1][k]) k++;
      if (s.slice(0, k).replace(/\D/g, "").length >= 3) { len[i] = Math.max(len[i], k); len[i - 1] = Math.max(len[i - 1], k); }
    });
    shown.forEach((s, i) => {
      const y = 255 + i * 34, head = s.slice(0, len[i]);
      math(String(i + 1), 380, y, 21, ink, "center");
      const w = math(head, 420, y, 21, BLUE); math(s.slice(len[i]), 420 + w, y, 21);
      // линия между соседними строками: рост — зелёная, убывание — красная
      if (i < n - 1) path([[362, y + 12], [545, y + 12]], terms[i + 1] > terms[i] ? GREEN : RED, 1.5);
    });
    });
  };

  const plan = t => {
    const names = ["Уравнения", "Функции", "Производная", "Интеграл"], goal = [1, 1, .75, .5], cols = ["#ec4899", "#a855f7", ORANGE, GREEN];
    const p = goal.map((v, i) => v * clamp((t - i * 2.2) / 2.2)), all = p.reduce((s, v) => s + v, 0) / 4;
    const N = [[45, 272], [125, 187], [125, 357], [205, 272], [290, 272]];
    place(-13, 15, 1.15, () => {
    // ребро заполняется цветом темы, из которой выходит
    [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]].forEach(([i, j]) => {
      const [x, y] = N[i], [u, v] = N[j];
      path([N[i], N[j]], line, 8);
      if (p[i]) path([N[i], [x + (u - x) * p[i], y + (v - y) * p[i]]], cols[i], 8);
    });
    N.forEach(([x, y], i) => dot(x, y, 20, cols[i] || accent));
    });
    place(-275, 344, 1, () => {
    card(340, 135, 230, 275); text("План", 357, 162, 18);
    ring(455, 208, 39, line, 10); if (all) ring(455, 208, 39, BLUE, 10, all);
    text(num(all * 100) + "%", 455, 215, 20, ink, "center");
    p.forEach((v, i) => {
      const y = 271 + i * 36; text(names[i], 357, y, 15);
      path([[361, y + 12], [549, y + 12]], line, 7); if (v) path([[361, y + 12], [361 + 188 * v, y + 12]], cols[i], 7);
    });
    });
  };

  const ninePoints = t => place(-150, 154, 1.1, () => {
    const A = [140, 395], B = [460, 395], C = [250 + 45 * Math.sin(clamp((t - 6.3) / 4.7) * TAU), 125];
    const sq = p => p[0] ** 2 + p[1] ** 2, D = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
    const O = [(sq(A) * (B[1] - C[1]) + sq(B) * (C[1] - A[1]) + sq(C) * (A[1] - B[1])) / D, (sq(A) * (C[0] - B[0]) + sq(B) * (A[0] - C[0]) + sq(C) * (B[0] - A[0])) / D];
    const H = [0, 1].map(k => A[k] + B[k] + C[k] - 2 * O[k]), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const foot = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], k = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / sq(d); return [a[0] + d[0] * k, a[1] + d[1] * k]; };
    const sides = [[A, B, C], [B, C, A], [C, A, B]];
    path([A, B, C, A], accent, 3);
    if (t > 2.2) sides.forEach(([a, b, c]) => path([c, foot(c, a, b)], line, 2));
    if (t > 4.8) { const N = mid(O, H); ring(N[0], N[1], Math.hypot(A[0] - O[0], A[1] - O[1]) / 2, ink, 2.5, clamp((t - 4.8) / 1.5)); }
    [[RED, sides.map(([a, b]) => mid(a, b))], [GREEN, sides.map(([a, b, c]) => foot(c, a, b))], [ORANGE, [A, B, C].map(p => mid(p, H))]].forEach(([col, pts], i) => {
      if (t >= 1 + i * 1.5) pts.forEach(p => dot(p[0], p[1], 6, col));
    });
    if (t > 2.2) { dot(H[0], H[1], 4, ink);; }
  });

  const calculator = t => {
    const a = Math.round(1 + 999 * clamp(t / 7.9));
    const axis = tall ? 340 : 222, sx = tall ? 70 : 95;
    if (tall) card(16, 255, 328, 215); else card(30, 145, 540, 150);
    const sw = (g.font = "46px KS,serif", g.measureText("∑").width);
    big("∑", sx - sw / 2, axis + 11, 46);
    math("[a]", sx, axis - 47, 19, ink, "center"); math("n=1", sx, axis + 55, 19, ink, "center");
    const fw = math("Pni(n)", sx + 40, axis + 8, 30); math("=", sx + 40 + fw, axis + 8, 30);
    math(String(primes[a]), tall ? 180 : 430, tall ? 450 : axis + 17, 52, accent, "center");
    const from = tall ? 40 : 210, to = tall ? 320 : 545, y = tall ? 570 : 355, x = from + (to - from) * (a - 1) / 999;
    if (tall) card(16, 500, 328, 100); else card(30, 320, 540, 70);
    math("a=" + a, tall ? 180 : 55, tall ? 540 : 363, 24, ink, tall ? "center" : "left");
    path([[from, y], [to, y]], line, 6); path([[from, y], [x, y]], accent, 6); dot(x, y, 11, accent);
  };

  const analysis = t => {
    const X = x => 24 + x * 48, Y = y => 215 - y * 80, f = Math.sin, gg = x => f(x) + f(3 * x) / 3;
    const off = t > 5.3, end = TAU * clamp((t - 5.6) / 5.4);
    place(7, 92, 1, () => {
    for (let i = 0; i <= 6; i++) path([[X(i), 110], [X(i), 320]], line, i ? .5 : 1.5);
    for (let i = -1; i <= 1; i++) path([[16, Y(i)], [330, Y(i)]], line, i ? .5 : 1.5);
    const curve = (fn, to, col) => path(Array.from({ length: 101 }, (_, i) => i / 100 * TAU * to).map(x => [X(x), Y(fn(x))]), col, 3);
    if (end > 0) {
      const area = [[X(0), Y(0)], ...Array.from({ length: 121 }, (_, i) => i / 120 * end).map(x => [X(x), Y(gg(x))]), [X(end), Y(0)]];
      [[0, Y(0), BLUE], [Y(0), 450 - Y(0), RED]].forEach(([top, height, col]) => { g.save(); g.beginPath(); g.rect(0, top, 600, height); g.clip(); fill(area, col, .35); g.restore(); });
    }

    if (!off && t > 1.5) curve(f, clamp((t - 1.5) / 1.3), BLUE);
    if (t > 3.8) curve(gg, clamp((t - 3.8) / 1.3), ORANGE);
    });
    place(7, 301, 1, () => {
    card(tall ? 50 : 16, 340, tall ? 245 : 314, 64);
    if (end > 0) {
      const value = 1 - Math.cos(end) + (1 - Math.cos(3 * end)) / 9;
      // интеграл по центру окошка, пределы расставлены как в LaTeX
      const tail = "dx=" + num(Math.abs(value) < .005 ? 0 : value, 2);
      const adv = (g.font = "20px KS,serif", g.measureText("∫").width), lim = Math.max(10 + layout("a", 13).w, 1 + layout("0", 13).w);
      let x = 173 - (adv + lim + 6 + layout("g(x)", 19).w + 5 + layout(tail, 19).w) / 2;
      big("∫", x, 377, 20);
      math("a", x + adv + 9, 359, 13); math("0", x + adv + 1, 395, 13);
      x += adv + lim + 6;
      x += math("g(x)", x, 377, 19) + 5;
      math(tail, x, 377, 19);
    }
    });
    place(-287, 305, 1, () => {
    [["f(x) = sin x", BLUE, .3], ["g(x) = f(x) + f(3x)/3", ORANGE, 2.4]].forEach(([s, col, from], i) => {
      const y = 120 + i * 110, hidden = !i && off; card(345, y, 245, 96, !i && t > 4.8 && t < 5.7 ? accent : line);
      g.beginPath(); g.roundRect(357, y + 12, 28, 30, 9); g.fillStyle = col; g.fill();
      card(391, y + 12, 28, 30); g.beginPath(); g.ellipse(405, y + 27, 9, 6, 0, 0, TAU); g.strokeStyle = ink; g.stroke(); dot(405, y + 27, 2.5, ink);
      if (hidden) path([[396, y + 18], [414, y + 36]], ink, 2);
      math(s.slice(0, Math.floor(clamp((t - from) / 1.2) * s.length)), 358, y + 75, 19, hidden ? muted : ink);
    });
    });
    // ползунок параметра a
    place(-287, 373, 1, () => {
    const x = 446 + 130 * end / TAU;
    card(345, 340, 245, 64); math("a=" + num(end, 2), 358, 379, 19);
    path([[446, 372], [576, 372]], line, 5); path([[446, 372], [x, 372]], accent, 5); dot(x, 372, 9, accent);
    });
  };

  // [подпись, длительность в секундах, сцена]
  const SCENES = [
    ["Математические исследования и эксперименты", 8, sequences, 128, 404],
    ["Планирование и отслеживание прогресса", 9, plan, 135, 410],
    ["Проверка теорем и визуализация", 11, ninePoints, 118, 402],
    ["Сложные вычисления с огромным разнообразием встроенных функций", 8, calculator, 145, 390],
    ["Интуитивно понятный интерфейс и невероятная свобода действий", 11, analysis, 110, 404],
  ];
  const END = SCENES.reduce((s, x) => s + x[1], 0);
  const at = time => { let i = 0; while (time >= SCENES[i][1]) time -= SCENES[i++][1]; return [i, time]; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t = still ? 7 : 0, held = false, seen = false, last = 0, timer = 0, long = false;
  const draw = () => {
    tall = matchMedia("(max-width:700px)").matches;
    cv.classList.toggle("is-tall", tall);
    const w = cv.clientWidth, h = tall ? cv.clientHeight : w * .75, k = Math.min(devicePixelRatio || 1, 2); if (!w) return;
    if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    const css = getComputedStyle(document.documentElement), c = (n, d) => css.getPropertyValue(n).trim() || d;
    ink = c("--ink", "#eee"); muted = c("--muted", "#999"); line = c("--line", "#333"); accent = c("--accent", BLUE);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const zoom = tall ? Math.min(cv.width / 360, cv.height / 760) : cv.width / 600;
    g.setTransform(zoom, 0, 0, zoom, tall ? (cv.width - 360 * zoom) / 2 : 0, tall ? (cv.height - 760 * zoom) / 2 - (tall ? 24 * zoom : 0) : 0); g.lineCap = g.lineJoin = "round";
    const [i, local] = at(t);
    const [title, , scene, top, bottom] = SCENES[i], free = wrap(title);
    g.save();
    if (!tall) g.translate(0, (free + (i ? 440 : 450) - top - bottom) / 2);
    else if (!i) g.translate(0, (free + 784 - 209 - 678) / 2); scene(local); g.restore();
    SCENES.forEach(([, long], n) => { const x = 16 + n * (tall ? 67 : 115), len = tall ? 60 : 108, at = tall ? 38 : 24, p = n < i ? 1 : n > i ? 0 : local / long; path([[x, at], [x + len, at]], line, 4); if (p) path([[x, at], [x + len * p, at]], accent, 4); });
  };
  const tick = now => { const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; if (seen && !held && !still) { t = (t + dt) % END; draw(); } requestAnimationFrame(tick); };
  const go = step => {
    const i = (at(t)[0] + step + SCENES.length) % SCENES.length;
    t = SCENES.slice(0, i).reduce((s, x) => s + x[1], 0) + (still ? SCENES[i][1] - .01 : 0);
    draw();
  };
  // как в сториз: короткий клик слева или справа листает, долгое нажатие ставит на паузу
  const release = () => { clearTimeout(timer); held = false; };
  cv.addEventListener("pointerdown", e => { if (e.button) return; long = false; timer = setTimeout(() => { long = held = true; }, 250); });
  cv.addEventListener("pointerup", e => { if (e.button) return; const r = cv.getBoundingClientRect(); release(); if (!long) go(e.clientX < r.left + r.width / 2 ? -1 : 1); });
  cv.addEventListener("pointercancel", release);
  cv.addEventListener("pointerleave", release);
  cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.tabIndex = 0;
  cv.addEventListener("keydown", e => { const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (step) { e.preventDefault(); go(step); } });
  addEventListener("resize", draw);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) draw(); }).observe(cv);
  requestAnimationFrame(tick);
})();
