/* Функции калькулятора: те же блоки, что в мат. анализе */
(() => {
  const list = document.getElementById("c-list");
  if (!list) return;
  const core = MC.make(), PI = Math.PI;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const tex = (e, s) => window.katex ? katex.render(s, e, { throwOnError: false }) : (e.textContent = s);
  const num = v => isFinite(v) ? String(+v.toFixed(4) || 0).replace(".", "{,}") : "\\text{не определено}";
  const rows = () => [...list.querySelectorAll(":scope > .fn-row")];
  const input = r => r.querySelector(".fn-input");
  const letters = r => input(r).value.replace(/\\[a-zA-Z]+/g, " ").match(/[a-z]/g) || [];
  // буквы во всех полях калькулятора: строки, матрицы, значения, функции
  const busy = () => [...document.querySelectorAll("#subpanel-calculator input:not(.var-name):not([type=range])")]
    .flatMap(i => i.value.replace(/\\(operatorname|mathrm)\{[a-z]+\}|\\[a-zA-Z]+/g, " ").match(/[a-z]/g) || []);
  const body = r => input(r).value.replace(new RegExp("^\\s*(y|" + r.dataset.name + "\\s*(\\\\left)?\\(x(\\\\right)?\\))\\s*="), "").trim();
  const defs = () => Object.fromEntries(rows().map(r => [r.dataset.name, { v: "x", body: body(r) }]));
  const value = (src, x) => {
    const env = Object.create(window.CALCENV || core.env());
    Object.defineProperty(env, "x", { value: x });
    try { const v = core.exec(window.LX ? LX(src) : src, env).v; return typeof v === "number" ? v : NaN; } catch { return NaN; }
  };
  const run = () => window.CALC?.run();
  const field = (parent, label, v, change) => {
    const line = el("div", "graph-param"), name = el("span"), range = el("input"), inp = el("input");
    tex(name, label); range.type = "range"; range.min = -10; range.max = 10; range.step = .1; range.value = v; range.setAttribute("aria-label", "Ползунок");
    inp.type = "text"; inp.value = v; inp.setAttribute("aria-label", "Значение");
    range.addEventListener("input", () => { inp.value = range.value; change(+range.value); });
    inp.addEventListener("input", () => { const x = value(inp.value, 0); if (isFinite(x)) { range.value = x; change(x); } });
    line.append(name, range, inp); parent.append(line); RANGE(range, v);
  };
  // производная и интеграл под полем функции
  const analyse = row => {
    const a = row.an, f = x => { try { return value(FNS.expand(body(row), defs()), x); } catch { return NaN; } };
    const name = row.dataset.name;
    if (a.d) {
      const y = f(a.x), h = 1e-5, m = (f(a.x + h) - f(a.x - h)) / (2 * h);
      let d = null; try { d = DERIVE(LX(FNS.expand(body(row), defs())).toLowerCase()); } catch { /* только численно */ }
      const line = d && window.TEX ? TEX.line(d) : null;
      DTEX(a.dout, name, line, a.x, y, isFinite(y) ? m : NaN);
    }
    if (a.i) {
      const n = 2000, step = (a.b - a.a) / n;
      let sum = 0;
      for (let k = 0; k < n; k++) sum += f(a.a + step * (k + .5)) * step;
      const s = "\\int_{" + num(a.a) + "}^{" + num(a.b) + "} " + name + "(x)\\,dx" + (isFinite(sum) ? "\\approx " + num(sum) : "\\text{ не определён}");
      if (window.katex) katex.render(s, a.iout, { displayMode: true, throwOnError: false }); else a.iout.textContent = s;
    }
  };
  const build = row => {
    const a = row.an;
    a.box.textContent = ""; a.box.hidden = !a.d && !a.i;
    if (a.d) { field(a.box, "x", a.x, v => { a.x = v; analyse(row); }); a.dout = el("div", "st-out"); a.box.append(a.dout); }
    if (a.i) {
      field(a.box, "x_1", a.a, v => { a.a = v; analyse(row); }); field(a.box, "x_2", a.b, v => { a.b = v; analyse(row); });
      a.iout = el("div", "st-out"); a.box.append(a.iout);
    }
    analyse(row);
  };
  const add = (src = "", name = "") => {
    const row = el("div", "fn-row"), letter = el("input", "fn-name mx-name var-name"), inp = el("input", "fn-input");
    const del = el("button", "fn-del", "×"), tools = el("div", "fn-tools"), box = el("div", "st-group c-an");
    const used = new Set([...rows().map(r => r.dataset.name), ...busy()]);
    row.dataset.name = name || [..."fghpqrsuvwklmt"].find(c => !used.has(c)) || "f";
    letter.type = "text"; letter.maxLength = 1; letter.value = row.dataset.name; letter.setAttribute("aria-label", "Название функции");
    letter.addEventListener("focus", () => letter.select());
    letter.addEventListener("change", () => {
      const next = letter.value.trim(), old = row.dataset.name;
      if (!/^[a-df-wz]$/.test(next) || rows().some(r => r !== row && r.dataset.name === next) || busy().includes(next)) { letter.value = old; return; }
      row.dataset.name = next;
      // строки, матрицы, значения переменных и сами функции
      document.querySelectorAll("#subpanel-calculator input[data-field]:not(.var-name)").forEach(i => {
        const v = FNS.swap(i.value, old, next);
        if (v !== i.value) { i.value = v; i.dispatchEvent(new Event("input", { bubbles: true })); }
      });
      run();
    });
    inp.type = "text"; inp.value = src; inp.setAttribute("aria-label", "Формула функции");
    inp.addEventListener("input", run);
    del.type = "button"; del.setAttribute("aria-label", "Удалить функцию");
    del.addEventListener("click", () => { row.remove(); run(); });
    row.an = { d: false, i: false, x: 1, a: -2, b: 2, box }; box.hidden = true;
    for (const [key, label, title] of [["d", "\\dfrac{d}{dx}", "Производная"], ["i", "\\int dx", "Интеграл"]]) {
      const b = el("button", "geo-solid fn-an"); b.type = "button"; tex(b, label); b.setAttribute("aria-label", title); b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => { row.an[key] = !row.an[key]; b.setAttribute("aria-pressed", row.an[key]); build(row); });
      tools.append(b);
    }
    const grip = window.REORDER ? REORDER.grip(list.dataset.reorderLabel) : el("span");
    row.append(letter, inp, grip, del, tools, box);
    list.append(row);
  };
  window.CFN = {
    defs,
    refresh: () => rows().forEach(r => { if (r.an.d || r.an.i) analyse(r); }),
    swapVar: swap => rows().forEach(r => { input(r).value = swap(input(r).value); }),
    get: () => rows().map(r => [r.dataset.name, input(r).value]),
    set: state => { list.textContent = ""; state.forEach(([n, v]) => add(v, n)); run(); }
  };
  document.getElementById("c-add").addEventListener("click", () => { add(); run(); });
  document.getElementById("calc-clear").addEventListener("click", () => CFN.set([["f", ""]]));
  window.REORDER?.sortable(list, ".fn-row", run);
  add("x^{3}", "f"); run();
})();
