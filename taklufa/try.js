/* حاسبة حيّة بنفس معادلات ملف البيع، لصنف واحد. تحسب داخل المتصفح ولا ترسل شيئًا. */
(function () {
  var box = document.querySelector('[data-calc]'); if (!box) return;
  var kind = box.getAttribute('data-calc'), used = false;
  var C = {
    meal: {
      name: 'نص دجاج مع رز',
      cols: [['n', 'المادة'], ['u', 'الوحدة'], ['p', 'سعر الكيلو'], ['y', 'الصافي %'], ['q', 'الكمية جرام']],
      unit: { 'كيلو': ['جرام', 1000], 'حبة': ['حبة', 1], 'لتر': ['مل', 1000] },
      rows: [['دجاجة كاملة', 'حبة', '15', '100', '0.5'], ['رز', 'كيلو', '7', '100', '180'], ['زيت وبهارات', 'كيلو', '18', '100', '25']], blank: ['', 'كيلو', '', '100', ''],
      fields: [['price', 'سعرك الحالي شامل الضريبة', '25'], ['vat', 'الضريبة %', '15'], ['target', 'نسبة التكلفة المستهدفة %', '38']]
    },
    sweets: {
      name: 'صينية بسبوسة',
      cols: [['n', 'المادة'], ['u', 'الوحدة'], ['p', 'سعر الكيلو'], ['q', 'الكمية كجم']],
      unit: { 'كيلو': ['كجم', 1], 'حبة': ['حبة', 1], 'لتر': ['لتر', 1] },
      rows: [['سميد خشن', 'كيلو', '3.8', '6'], ['سمن', 'كيلو', '35', '1.5'], ['زبادي', 'كيلو', '7', '3'], ['سكر وجوز هند', 'كيلو', '8', '2.5'], ['قطر', 'كيلو', '3.73', '3']], blank: ['', 'كيلو', '', ''],
      fields: [['units', 'كم وحدة تعطي الدفعة؟', '6'], ['waste', 'الهالك %', '3'], ['mins', 'دقائق العمل', '90'], ['hour', 'أجر الساعة', '20'], ['over', 'مصاريف أخرى %', '15'], ['pack', 'تغليف الوحدة', '1.2'], ['margin', 'الهامش المطلوب %', '25'], ['price', 'سعر الجملة الحالي', '55']]
    },
    cert: {
      name: 'مشروع فيلا',
      cols: [['n', 'البند'], ['p', 'سعر الوحدة'], ['b', 'المنفذ سابقًا'], ['q', 'المنفذ حتى الآن']],
      rows: [['أعمال الحفر (م³)', '18', '450', '450'], ['خرسانة القواعد (م³)', '950', '80', '120'], ['خرسانة الأعمدة (م³)', '1300', '10', '45']], blank: ['', '', '', ''],
      fields: [['ret', 'خصم الضمان %', '10'], ['adv', 'استرداد الدفعة المقدمة %', '10'], ['vat', 'الضريبة %', '15']]
    }
  }[kind];
  var T = { meal: ['اسم الطبق', 'مكونات الطبق', 'السعر', 'احسب كل أصنافك بالملف الكامل', 'مادة'], sweets: ['اسم المنتج', 'مكونات الدفعة', 'الإنتاج والسعر', 'احسب كل منتجاتك بالملف الكامل', 'مادة'], cert: ['اسم المشروع', 'بنود العقد والكميات المنفذة', 'شروط العقد', 'جهّز مستخلصك بالملف الكامل', 'بندًا'] }[kind];
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  function num(v) { v = String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace('٫', '.').replace(/[٬,\s]/g, ''); return v === '' ? 0 : (/^\d*\.?\d*$/.test(v) ? Number(v) : NaN); }
  function f(v) { return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function up(v, s) { return Math.ceil(Number((v / s).toFixed(6))) * s; }
  function field(label, val, text) { var l = el('label', '', label), i = el('input'); i.value = val; if (!text) i.inputMode = 'decimal'; l.appendChild(i); return l; }

  var left = el('div', 'try-in'), right = el('div', 'try-out'), rows = el('div'), grid = el('div', 'try-grid'), F = {};
  right.setAttribute('aria-live', 'polite');
  var nm = field(T[0], C.name, true); left.appendChild(nm);
  left.appendChild(el('h3', 'try-sub', T[1])); left.appendChild(rows);
  function pick(label, val) { var l = el('label', '', label), s = el('select'); Object.keys(C.unit).forEach(function (u) { s.appendChild(el('option', '', u)); }); s.value = val; l.appendChild(s); return l; }
  function units(r) { var s = r.querySelector('select'); if (!s) return; r.querySelector('[data-k=p]').previousSibling.data = 'سعر ال' + s.value; r.querySelector('[data-k=q]').previousSibling.data = 'الكمية ' + C.unit[s.value][0]; }
  function add(v) {
    var r = el('div', 'try-row'); C.cols.forEach(function (c, k) { var l = c[0] === 'u' ? pick(c[1], v[k]) : field(c[1], v[k], c[0] === 'n'); l.firstChild.nextSibling.setAttribute('data-k', c[0]); r.appendChild(l); });
    var x = el('button', 'try-x', '×'); x.type = 'button'; x.setAttribute('aria-label', kind === 'cert' ? 'احذف البند' : 'احذف المادة'); x.onclick = function () { r.remove(); calc(); }; r.appendChild(x); units(r); r.addEventListener('change', function () { units(r); calc(); }); rows.appendChild(r); return r;
  }
  C.rows.forEach(add);
  if (kind === 'meal') rows.classList.add('try-five');
  var b = el('button', 'try-add', 'أضف ' + T[4]); b.type = 'button'; b.onclick = function () { if (rows.children.length < 15) add(C.blank).querySelector('input').focus(); }; left.appendChild(b);
  left.appendChild(el('h3', 'try-sub', T[2]));
  C.fields.forEach(function (x) { var l = field(x[1], x[2]); F[x[0]] = l.querySelector('input'); grid.appendChild(l); }); left.appendChild(grid);

  var big = el('p', 'try-big'), bigT = el('span'), bigV = el('b'); big.appendChild(bigT); big.appendChild(bigV);
  var dl = el('dl'), say = el('p', 'try-say'), buy = el('a', 'btn btn-buy', T[3]); buy.href = '#offer';
  [big, dl, say, buy].forEach(function (n) { right.appendChild(n); });
  function show(title, main, list, text) { bigT.textContent = title; bigV.textContent = main; dl.textContent = ''; list.forEach(function (p) { var d = el('div'); d.appendChild(el('dt', '', p[0])); d.appendChild(el('dd', '', p[1])); dl.appendChild(d); }); say.textContent = text; }

  function calc() {
    var bad = false, v = {};
    box.querySelectorAll('input[inputmode]').forEach(function (i) { var n = num(i.value), e = isNaN(n); i.setAttribute('aria-invalid', e); bad = bad || e; });
    Object.keys(F).forEach(function (k) { v[k] = num(F[k].value); });
    if (bad) return show('راجع الأرقام', '-', [], 'اكتب أرقامًا موجبة فقط في خانات الأسعار والكميات.');
    if (kind === 'cert') {
      var prev = 0, cum = 0, less = false;
      rows.querySelectorAll('.try-row').forEach(function (r) { var g = function (k) { return num(r.querySelector('[data-k=' + k + ']').value); }; prev += g('p') * g('b'); cum += g('p') * g('q'); less = less || g('q') < g('b'); });
      if (less) return show('راجع الكميات', '-', [], 'المنفذ حتى الآن يشمل السابق، فلا يكون أقل منه.');
      if (v.ret + v.adv > 100) return show('راجع النسب', '-', [], 'مجموع خصم الضمان واسترداد الدفعة المقدمة لا يتجاوز 100%.');
      var due = function (x) { return x * (1 - v.ret / 100 - v.adv / 100) * (1 + v.vat / 100); }, now = cum - prev, net1 = now * (1 - v.ret / 100 - v.adv / 100), neg = function (x) { return x ? '-' + f(x) : f(0); };
      return show('المستحق لهذا المستخلص بالريال', f(due(now)), [['قيمة أعمال هذا المستخلص', f(now)], ['خصم الضمان', neg(now * v.ret / 100)], ['استرداد الدفعة المقدمة', neg(now * v.adv / 100)], ['الصافي قبل الضريبة', f(net1)], ['الضريبة', f(net1 * v.vat / 100)], ['المستحق سابقًا', f(due(prev))], ['المستحق التراكمي', f(due(cum))]],
        now ? 'الملف الكامل يُخرج هذه الأرقام في شهادة دفع جاهزة للطباعة والتوقيع.' : 'اكتب الكميات المنفذة حتى الآن لتظهر قيمة المستخلص.');
    }
    var mat = 0, name = nm.querySelector('input').value.trim() || 'هذا الصنف', zero = false;
    rows.querySelectorAll('.try-row').forEach(function (r) { var g = function (k) { return num(r.querySelector('[data-k=' + k + ']').value); };
      if (kind === 'meal') { var y = g('y'); if (g('p') && g('q') && !(y > 0 && y <= 100)) zero = true; else if (y) mat += g('p') / (y / 100) * g('q') / C.unit[r.querySelector('select').value][1]; } else mat += g('p') * g('q'); });
    if (kind === 'meal') {
      if (zero) return show('راجع نسبة الصافي', '-', [], 'نسبة الصافي بعد التنظيف تكون بين 1 و100.');
      if (!mat || !(v.target > 0 && v.target <= 100)) return show('تكلفة الطبق', f(mat), [], 'اكتب سعر المواد وكمياتها ونسبة مستهدفة بين 1 و100.');
      var tax = 1 + v.vat / 100, net = v.price / tax, min = up(mat / (v.target / 100) * tax, .5);
      return show('تكلفة ' + name + ' بالريال', f(mat), [['نسبة التكلفة من السعر', net ? (mat / net * 100).toFixed(1) + '%' : '-'], ['ربحك قبل بقية المصاريف', net ? f(net - mat) : '-'], ['أقل سعر يحقق نسبتك', f(min)]],
        !v.price ? 'اكتب سعرك الحالي لتعرف هل يناسبك.' : net < mat ? 'تبيع بأقل من تكلفة المواد.' : v.price >= min ? 'سعرك يحقق النسبة التي تريدها.' : 'سعرك أقل من السعر المطلوب بـ ' + f(min - v.price) + ' ريال.');
    }
    if (!(v.units > 0) || v.waste >= 100 || v.margin >= 100) return show('راجع الأرقام', '-', [], 'عدد الوحدات أكبر من صفر، والهالك والهامش أقل من 100%.');
    var batch = (mat + v.mins / 60 * v.hour) * (1 + v.over / 100), unit = batch / (v.units * (1 - v.waste / 100)) + v.pack, w = up(unit / (1 - v.margin / 100), .1);
    show('تكلفة ' + name + ' بالريال', f(unit), [['تكلفة الدفعة كاملة', f(batch)], ['هامشك الحالي', v.price ? ((v.price - unit) / v.price * 100).toFixed(0) + '%' : '-'], ['أقل سعر جملة', f(w)]],
      !v.price ? 'اكتب سعرك الحالي لتعرف هل يناسبك.' : v.price < unit ? 'تبيع بأقل من التكلفة.' : v.price >= w ? 'سعرك يحقق الهامش الذي تريده.' : 'سعرك أقل من السعر المطلوب بـ ' + f(w - v.price) + ' ريال.');
  }
  box.addEventListener('input', function () { calc(); if (!used) { used = true; try { window.gtag && gtag('event', 'try_calculator', { page_path: location.pathname }); } catch (_) {} } });
  box.textContent = ''; box.className = 'try'; box.appendChild(left); box.appendChild(right); calc();
})();
