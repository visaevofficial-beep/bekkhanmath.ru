/* Функции пользователя: общая подстановка для калькулятора и мат. анализа */
window.FNS = (() => {
  // скобки только там, где без них изменится смысл
  const put = (a, before, after) => {
    const L = before.trimEnd(), R = after.trimStart();
    const sum = /.[+\-]/.test(a.replace(/\{[^{}]*\}|\([^()]*\)/g, "1"));
    const open = L === "" || /[+\-=]$/.test(L), close = R === "" || /^[+\-]/.test(R);
    const grouped = /[({]$/.test(L) && /^([)}]|\\right)/.test(R);
    const atom = /^[a-z]$/.test(a) || (/^\d+$/.test(a) && !/[\da-z]$/.test(L) && !/^[\d^a-z(]/.test(R));
    if (atom || grouped || (open && close && !a.startsWith("-") && !(sum && L.endsWith("-")))) return a;
    return "\\left(" + a + "\\right)";
  };
  const PRIME = "(?:'|′|’|\\^\\{(?:\\s*\\\\(?:double)?prime|\\s*')+\\s*\\}|\\^\\\\prime|\\\\doubleprime)";
  const callRe = () => new RegExp("\\\\[a-zA-Z]+|([a-df-z])(" + PRIME + "*)\\s*(?:\\\\left)?\\(", "g");
  const order = p => (p.match(/'|′|’|\\prime/g) || []).length + 2 * (p.match(/\\doubleprime/g) || []).length;
  const diff = body => {
    const s = (window.LX ? LX(body) : body).toLowerCase();
    if (window.KEYPAD?.deg() && /sin|cos|tan|tg/.test(s)) throw 0;   // формулы производных — для радиан
    const d = window.DERIVE?.(s);
    if (d == null) throw 0;
    return window.TEX?.line(d) ?? d;
  };
  /* Единое для всех инструментов распознавание параметров в разобранной (после LX) записи:
     имена функций — не буквы, переменные Σ, Π и ∫ — внутренние. */
  let known;
  window.PARAMS = (src, bound = new Set(), out = new Set()) => {
    known ??= new Set([...MC.make().names(), "sum", "prod", "int", "ans", "pi", "tau", "det", "ref", "rref", "inv", "mod", "tr"]);
    const m = /(?<![a-z])(?:sum|prod|int)\(/.exec(src);
    if (!m) {
      for (const [w] of src.matchAll(/[a-z]+|α/g)) if (!known.has(w)) for (const ch of w) if (!bound.has(ch)) out.add(ch);
      return out;
    }
    let depth = 1, i = m.index + m[0].length, from = i;
    const args = [];
    for (; i < src.length && depth; i++) {
      const c = src[i];
      if (c === "(") depth++; else if (c === ")") depth--;
      if (depth === 1 && c === ";") { args.push(src.slice(from, i)); from = i + 1; }
    }
    args.push(src.slice(from, depth ? i : i - 1));
    PARAMS(src.slice(0, m.index), bound, out);
    PARAMS(args[0], new Set([...bound, (args[1] || "").trim()]), out);   // тело — со своей переменной
    args.slice(2).forEach(a => PARAMS(a, bound, out));                   // пределы — без неё
    return PARAMS(src.slice(i), bound, out);
  };
  // defs: { имя: { v: переменная, body } }; ошибка — ссылка по кругу или нет скобки
  const expand = (src, defs, seen = []) => {
    const re = callRe();
    let m;
    while ((m = re.exec(src)) && !(m[1] && Object.hasOwn(defs, m[1])));
    if (!m) return src;
    let depth = 1, i = m.index + m[0].length;
    for (; i < src.length; i++) { if (src[i] === "(") depth++; else if (src[i] === ")" && !--depth) break; }
    const name = m[1], d = defs[name];
    if (depth || !d.body || seen.includes(name)) throw 0;
    const arg = expand(src.slice(m.index + m[0].length, i).replace(/\\right$/, "").trim(), defs, seen);
    let body = expand(d.body, defs, [...seen, name]);
    for (let k = order(m[2]); k > 0; k--) body = diff(body);
    body = body.replace(new RegExp("([_^])\\s*" + d.v, "g"), "$1{" + d.v + "}");   // ^x без скобок: иначе ^10 прочтётся как ^1
    const value = body.replace(new RegExp("\\\\[a-zA-Z]+|" + d.v, "g"), (t, off) => t === d.v ? put(arg, body.slice(0, off), body.slice(off + 1)) : t).trim();
    const before = src.slice(0, m.index), after = src.slice(i + 1);
    return before + put(value, before, after) + expand(after, defs, seen);
  };
  // буква функции без скобок — значит, её используют как переменную
  const bare = (src, defs) => (src.replace(/\\operatorname\{[a-z]+\}|\\[a-zA-Z]+/g, " ").match(/[a-z]/g) || []).some(c => Object.hasOwn(defs, c));
  const swap = (s, a, b) => s.replace(callRe(), (t, n) => n === a ? b + t.slice(1) : t);
  return { expand, bare, swap };
})();
