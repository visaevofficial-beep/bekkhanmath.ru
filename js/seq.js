/* Последовательности: явное задание a_n или рекурсия от начальных значений a_1 … a_k */
(() => {
  const $ = i => document.getElementById(i), f = $("seq-f");
  if (!f) return;
  const core = MC.make();
  const PH = "ξψωζλμνθ", TERM = /a_\{\s*n\s*[-−]\s*(\d+)\s*\}/g, MAX = 1e6, ROWS = 100, TOP = 9999999;
  const list = $("seq-init"), body = $("seq-body"), add = $("seq-add");
  const box = $("seq-params"), vals = {};
  const range = [1, 10], outs = [$("seq-from"), $("seq-to")], steps = [...document.querySelectorAll("#seq-view [data-step]")];   // 1 ≤ n_1 ≤ n_2, в таблице не больше ROWS строк
  const limits = () => [1, TOP];
  const showRange = () => {  steps.forEach(b => { const k = +b.dataset.k, [lo, hi] = limits(k); b.disabled = +b.dataset.step < 0 ? range[k] <= lo : range[k] >= hi; }); };           // значения параметров
  const inits = () => [...list.querySelectorAll("input")];
  const tex = (el, s) => window.katex ? katex.render(s, el, { throwOnError: false }) : (el.textContent = s);
  const calc = (src, vars) => {
    const env = core.env();
    for (const k in vars) Object.defineProperty(env, k, { value: vars[k], configurable: true });
    core.setDeg(false);
    let v;
    try { v = core.exec(src, env)?.v; } catch { /* не определено */ }
    if (typeof v !== "number" || !isFinite(v)) throw new Error("—");
    return v;
  };
  const params = () => {
    const src = [f.value, ...inits().map(i => i.value), ...outs.map(o => o.value)].map(x => window.LX ? LX(x) : x).join(" ");
    const names = new Set([...PARAMS(src.replace(TERM, " ").replace(/a_\S*/g, " "))].filter(c => /^[a-df-mo-zα]$/.test(c)));
    [...box.children].forEach(r => { if (!names.has(r.dataset.k)) r.remove(); });
    box.closest(".graph-layout").classList.toggle("no-panel", !names.size);
    names.forEach(k => {
      if (box.querySelector('[data-k="' + k + '"]')) return;
      vals[k] ??= "";
      const row = document.createElement("div"), label = document.createElement("input"), range = document.createElement("input"), inp = document.createElement("input");
      row.className = "graph-param"; row.dataset.k = k; label.type = "text"; label.className = "mx-name var-name"; label.maxLength = 1; label.value = k; label.title = "Нажмите, чтобы переименовать параметр"; label.setAttribute("aria-label", "Название параметра");
      label.addEventListener("focus", () => label.select());
      label.addEventListener("change", () => { if (!rename(k, label.value.trim().toLowerCase())) label.value = k; });
      range.type = "range"; range.min = -10; range.max = 10; range.step = .1; range.value = parseFloat(vals[k]) || 0; range.setAttribute("aria-label", "Ползунок " + k);
      inp.type = "text"; inp.value = vals[k]; inp.setAttribute("aria-label", "Параметр " + k);
      range.addEventListener("input", () => setValue(inp, range.value));
      inp.addEventListener("input", () => { vals[k] = inp.value; if (isFinite(parseFloat(inp.value))) range.value = parseFloat(inp.value); render(); });
      row.append(label, range, inp); box.append(row); RANGE(range, parseFloat(vals[k]) || 0);
    });
  };
  const rename = (a, b) => {
    if (!/^[a-df-mo-zα]$/.test(b) || b === a || box.querySelector('[data-k="' + b + '"]')) return false;
    const re = new RegExp("\\\\operatorname\\{(?:\\\\mathrm\\{)?[a-zA-Z]+\\}+|\\\\[a-zA-Z]+|a_\\{|" + (a === "α" ? "α" : a), "g"), put = b === "α" ? "\\alpha " : b;
    const swap = s => s.replace(re, m => m === a || (a === "α" && m === "\\alpha") ? put : m);
    vals[b] = vals[a]; delete vals[a];
    box.querySelector('[data-k="' + a + '"]').remove();
    [...inits(), ...outs, f].forEach(i => { i.value = swap(i.value); });
    setValue(f, f.value);
    return true;
  };
  const env = () => {
    const out = {};
    [...box.children].forEach(r => { try { out[r.dataset.k] = calc(vals[r.dataset.k], {}); } catch { /* параметр без значения */ } });
    return out;
  };
  const solver = () => {
    const P = env(), src = f.value.trim(), start = inits().map(i => i.value.trim()), k = start.length, memo = [];
    let steps = 0;
    const code = src.replace(TERM, (_, j) => { j = +j; steps = Math.max(steps, j); return "(" + PH[j - 1] + ")"; });
    const missing = [...box.children].map(r => r.dataset.k).filter(k => !(k in P));
    return n => {
      if (!src) return null;
      if (missing.length) throw new Error("параметр " + missing.join(", ") + " не задан");
      if (!Number.isSafeInteger(n) || n < 1 || (k && n > MAX)) throw new Error("n от 1 до " + MAX);
      if (steps && !k) throw new Error("добавьте начальные значения");
      if (steps > k) throw new Error("нужно начальных значений: " + steps);
      if (!k) return calc(code, { ...P, n });
      for (let m = memo.length + 1; m <= n; m++) {
        if (m <= k) memo.push(calc(start[m - 1], { ...P }));
        else { const vars = { ...P, n: m }; for (let j = 1; j <= k; j++) vars[PH[j - 1]] = memo[m - 1 - j]; memo.push(calc(code, vars)); }
      }
      return memo[n - 1];
    };
  };
  // число → мантисса и порядок, не больше 10 значащих цифр
  const split = v => {
    const x = Math.abs(v) >= 1e15 || (v && Math.abs(v) < 1e-6) ? v.toExponential(9) : String(Number.isInteger(v) ? v : Number(v.toPrecision(10)));
    const [m, e] = x.split("e");
    return { m: m.includes(".") && e ? m.replace(/\.?0+$/, "") : m, e: e ? String(+e) : "" };
  };
  // сколько первых символов совпадает, если совпали не меньше трёх значащих цифр
  const common = (x, y) => {
    if (x.e !== y.e || x.m.split(".")[0].length !== y.m.split(".")[0].length) return 0;
    let i = 0; while (i < x.m.length && x.m[i] === y.m[i]) i++;
    return x.m.slice(0, i).replace(/\D/g, "").replace(/^0+/, "").length >= 3 ? i : 0;
  };
  const render = () => {
    params();
    resolve();
    body.textContent = "";
    add.hidden = inits().length >= PH.length;
    showRange();
    const [a, b] = range, get = solver(), rows = [];
    for (let n = a; n <= b; n++) {
      try { const v = get(n); rows.push({ n, v, x: v === null ? null : split(v), len: 0 }); }
      catch (e) { rows.push({ n, x: null, err: e.message || "Ошибка" }); }
    }
    rows.forEach((r, i) => { const p = rows[i - 1]; if (r.x && p?.x) { const c = common(p.x, r.x); p.len = Math.max(p.len, c); r.len = Math.max(r.len, c); } });
    const com = s => s.replace(".", "{,}");
    // цвет линии между соседними членами: рост — зелёный, убывание — красный, иначе серый
    const trend = (u, w) => !Number.isFinite(u) || !Number.isFinite(w) || Math.abs(w - u) <= 1e-12 * Math.max(Math.abs(u), Math.abs(w)) ? "" : w > u ? "seq-up" : "seq-down";
    showDir();
    const view = down ? rows : [...rows].reverse();
    for (const [i, r] of view.entries()) {
      const tr = body.insertRow();
      // цвет всегда показывает изменение при росте n
      if (view[i + 1]) tr.className = down ? trend(r.v, view[i + 1].v) : trend(view[i + 1].v, r.v);
      const num = tr.insertCell(), cell = tr.insertCell(), act = tr.insertCell();
      tex(num, String(r.n));
      if (r.err) { cell.textContent = r.err; cell.className = "seq-err"; continue; }
      if (!r.x) continue;
      const { m, e } = r.x;
      tex(cell, (r.len ? "\\textcolor{#2f7cf6}{" + com(m.slice(0, r.len)) + "}" : "") + com(m.slice(r.len)) + (e ? "\\cdot 10^{" + e + "}" : ""));
      const copy = document.createElement("button");
      copy.type = "button"; copy.className = "io-btn"; copy.title = "Копировать"; copy.setAttribute("aria-label", "Копировать a " + r.n);
      copy.innerHTML = ICON("M9 9h11v11H9zM5 15V4h11");
      copy.addEventListener("click", () => navigator.clipboard?.writeText(m.replace(".", ",") + (e ? "·10^" + e : "")));
      act.append(copy);
    }
  };
  const addInit = value => {
    if (inits().length >= PH.length) return;
    const row = document.createElement("div"), label = document.createElement("span"), inp = document.createElement("input"), del = document.createElement("button");
    row.className = "seq-row"; inp.type = "text"; inp.value = value; inp.setAttribute("aria-label", "Начальное значение");
    del.type = "button"; del.className = "fn-del"; del.textContent = "×"; del.setAttribute("aria-label", "Удалить значение");
    del.addEventListener("click", () => { row.remove(); number(); render(); window.KB_SEQ?.(); });
    inp.addEventListener("input", render);
    row.append(del, label, inp); list.append(row); number();
  };
  const number = () => [...list.children].forEach((r, i) => tex(r.querySelector("span"), "a_{" + (i + 1) + "}"));
  const setValue = (el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
  window.SEQ = {
    steps: () => inits().length,
    get: () => [f.value, inits().map(i => i.value), ...outs.map(o => o.value), { ...vals }, down],
    set: ([src, start, a, b, p, d]) => { down = d !== false; list.textContent = ""; box.textContent = ""; for (const k in vals) delete vals[k]; Object.assign(vals, p); start.forEach(addInit); outs[0].value = String(a); outs[1].value = String(b); last = 1; setValue(f, src); render(); }
  };
  f.addEventListener("input", render);
  add.addEventListener("click", () => { addInit(""); render(); window.KB_SEQ?.(); });
  // общие ограничения для кнопок и ввода: n_1 ≤ n_2 — натуральные, окно не длиннее ROWS
  let last = 1, timer;
  let down = true;   // номера растут сверху вниз
  const dir = $("seq-dir");
  const showDir = () => {
    const t = down ? "Номера растут сверху вниз" : "Номера растут снизу вверх";
    dir.innerHTML = ICON(down ? "M12 4v16M6 14l6 6 6-6" : "M12 20V4M6 10l6-6 6 6");
    dir.title = t; dir.setAttribute("aria-label", t + ". Изменить направление");
  };
  const mark = (o, bad) => { o.classList.toggle("is-bad", bad); o.value = o.value; };
  function resolve() {
    const P = env(), got = outs.map(o => {
      const used = PARAMS(window.LX ? LX(o.value) : o.value);
      if ([...box.children].some(r => !(r.dataset.k in P) && used.has(r.dataset.k))) return null;   // параметр без значения
      try { const v = calc(o.value.trim(), { ...P }), n = Math.round(v); return Math.abs(v - n) < 1e-9 && n >= 1 && n <= TOP ? n : null; }
      catch { return null; }
    });
    outs.forEach((o, k) => mark(o, got[k] === null));
    const equal = range[0] === range[1], start = range[0], gap = range[1] - range[0];
    got.forEach((v, k) => { range[k] = v ?? range[k]; });
    // при разнице меньше 10 n₂ движется вместе с n₁
    if (!last && gap < 10 && range[0] !== start) {
      range[1] = Math.min(TOP, range[0] + gap);
      outs[1].value = String(range[1]); mark(outs[1], false);
    }
    // границы пересеклись или окно длиннее ROWS: вторая граница идёт за изменённой
    if (range[0] > range[1] || range[1] - range[0] >= ROWS) {
      const other = 1 - last;
      range[other] = last ? (equal && range[1] < range[0] ? range[1] : Math.max(1, range[1] - ROWS + 1)) : Math.min(TOP, range[0] + ROWS - 1);
      outs[other].value = String(range[other]); mark(outs[other], false);
    }
  }
  steps.forEach(b => b.addEventListener("click", () => {
    const k = +b.dataset.k, [lo, hi] = limits(k);
    last = k; outs[k].value = String(Math.min(hi, Math.max(lo, range[k] + +b.dataset.step))); render();
  }));
  // пауза после набора, чтобы незаконченное число не сдвигало вторую границу
  outs.forEach((o, k) => o.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { last = k; render(); }, 800); }));
  outs[0].value = String(range[0]); outs[1].value = String(range[1]);

  dir.addEventListener("click", () => { down = !down; render(); });
  $("seq-clear").addEventListener("click", () => SEQ.set(["", [], 1, 1, {}]));
  tex($("seq-an"), "a_n"); tex($("seq-hn"), "n"); tex($("seq-ha"), "a_n");
  f.value = "a_{n-1}+a_{n-2}"; addInit("1"); addInit("1");
  render();
})();
