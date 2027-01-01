/* تجربة قالب المستخلصات: مشروع ثم بنود ثم مستخلصات ثم شهادة. تحسب داخل المتصفح ولا ترسل شيئًا. */
(function () {
  var box = document.querySelector('[data-cert]'); if (!box) return;
  var MAX_X = 4, MAX_I = 12, MAX_P = 3, UNITS = ['م³', 'م²', 'م.ط', 'طن', 'عدد', 'مقطوعية'];
  var STEPS = ['بيانات المشروع', 'بنود العقد', 'المستخلصات', 'شهادة الدفع'];
  var P = [{
    name: 'مشروع فيلا', owner: 'محمد أحمد', con: 'مؤسسة المثال للمقاولات', ret: '10', adv: '10', vat: '15', x: 2,
    items: [
      ['أعمال الحفر حتى منسوب التأسيس', 'م³', '450', '18', ['300', '450', '450']],
      ['خرسانة عادية تحت القواعد', 'م³', '40', '280', ['40', '40', '40']],
      ['خرسانة مسلحة للقواعد والميد', 'م³', '120', '950', ['60', '120', '120']],
      ['خرسانة مسلحة للأعمدة', 'م³', '45', '1300', ['0', '20', '45']],
      ['خرسانة مسلحة للأسقف والكمرات', 'م³', '210', '1150', ['0', '0', '100']],
      ['مباني بلوك 20 سم', 'م²', '1400', '55', ['0', '0', '300']],
      ['لياسة داخلية وخارجية', 'م²', '2600', '28', ['0', '0', '0']]
    ], n: 3
  }];
  var cur = 0, step = 0, used = false, body, live = [];

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  function put(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function btn(t, c, fn) { var b = el('button', c, t); b.type = 'button'; b.onclick = fn; return b; }
  function num(v) { v = String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace('٫', '.').replace(/[٬,\s]/g, ''); return v === '' ? 0 : (/^\d*\.?\d+$|^\d+\.$/.test(v) ? Number(v) : NaN); }
  function m(v) { return isNaN(v) ? '-' : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function q(v) { return isNaN(v) ? '-' : v.toLocaleString('en-US', { maximumFractionDigits: 3 }); }
  function p() { return P[cur]; }
  function value(k) { return k < 0 ? 0 : p().items.reduce(function (s, i) { return s + num(i[4][k]) * num(i[3]); }, 0); }
  function contract() { return p().items.reduce(function (s, i) { return s + num(i[2]) * num(i[3]); }, 0); }
  function sheet(work) { var d = p(), r = work * num(d.ret) / 100, a = work * num(d.adv) / 100, n = work - r - a, t = n * num(d.vat) / 100; return [work, -r, -a, n, t, n + t]; }
  function out(tag, cls, fn) { var e = el(tag, cls); live.push(function () { e.textContent = fn(e); }); return e; }
  function refresh() { live.forEach(function (f) { f(); }); }
  function input(val, set, dec, label) {
    var i = el('input'); i.value = val; if (dec) i.inputMode = 'decimal'; if (label) i.setAttribute('aria-label', label);
    i.addEventListener('input', function () { set(i.value); if (dec) i.setAttribute('aria-invalid', isNaN(num(i.value))); refresh(); }); return i;
  }
  function field(label, key, dec) { return put(el('label', '', label), input(p()[key], function (v) { p()[key] = v; }, dec)); }
  function go(s) { step = s; draw(); if (box.getBoundingClientRect().top < 0) box.scrollIntoView(); }
  function table(heads) { var t = el('table', 'ct-t'), r = el('tr'); heads.forEach(function (h) { r.appendChild(el('th', '', h)); }); put(t, put(el('thead'), r)); t.b = el('tbody'); t.h = heads; t.appendChild(t.b); return t; }
  function row(t, cells) { var r = el('tr'); cells.forEach(function (c, i) { var d = c && c.tagName === 'TD' ? c : put(el('td'), c); d.setAttribute('data-l', t.h[i]); r.appendChild(d); }); t.b.appendChild(r); return r; }
  function next(label, s) { return btn(label, 'ct-go', function () { go(s); }); }

  function project() {
    var g = el('div', 'ct-f');
    put(g, field('اسم المشروع', 'name'), field('المالك', 'owner'), field('المقاول', 'con'), field('خصم ضمان حسن التنفيذ %', 'ret', 1), field('استرداد الدفعة المقدمة %', 'adv', 1), field('ضريبة القيمة المضافة %', 'vat', 1));
    put(body, el('p', 'ct-p', 'اكتب بيانات العقد مرة واحدة. النسب تُطبّق على كل مستخلص في هذا المشروع.'), g, put(el('div', 'ct-end'), next('التالي: بنود العقد', 1)));
  }

  function items() {
    var t = table(['البند', 'الوحدة', 'كمية العقد', 'سعر الوحدة', 'الإجمالي', '']);
    p().items.forEach(function (i, k) {
      var s = el('select'); s.setAttribute('aria-label', 'الوحدة'); UNITS.forEach(function (u) { s.appendChild(el('option', '', u)); }); s.value = i[1]; s.onchange = function () { i[1] = s.value; };
      var x = btn('×', 'ct-x', function () { p().items.splice(k, 1); draw(); }); x.setAttribute('aria-label', 'احذف البند');
      row(t, [input(i[0], function (v) { i[0] = v; }, 0, 'البند'), s, input(i[2], function (v) { i[2] = v; }, 1, 'كمية العقد'), input(i[3], function (v) { i[3] = v; }, 1, 'سعر الوحدة'), out('b', 'ct-n', function () { return m(num(i[2]) * num(i[3])); }), x]);
    });
    var add = btn('أضف بندًا', 'ct-add', function () { var z = []; for (var k = 0; k < p().n; k++) z.push('0'); p().items.push(['', 'م³', '', '', z]); draw(); var f = body.querySelectorAll('.ct-t tbody tr:last-child input')[0]; if (f) f.focus(); });
    add.disabled = p().items.length >= MAX_I;
    put(body, el('p', 'ct-p', 'أدخل بنود جدول الكميات كما هي في العقد.'), p().items.length ? t : el('p', 'ct-none', 'لا توجد بنود بعد. اضغط «أضف بندًا» للبدء.'), add,
      put(el('div', 'ct-sum'), el('span', '', 'قيمة العقد قبل الضريبة'), put(el('span', 'ct-v'), out('b', 'ct-n', function () { return m(contract()); }), document.createTextNode(' ر.س'))), put(el('div', 'ct-end'), next('التالي: المستخلصات', 2)));
  }

  function tabs(onAdd) {
    var w = el('div', 'ct-xs');
    for (var k = 0; k < p().n; k++) (function (k) { var b = btn('مستخلص ' + (k + 1), 'ct-c' + (k === p().x ? ' on' : ''), function () { p().x = k; draw(); }); b.setAttribute('aria-pressed', k === p().x); w.appendChild(b); })(k);
    if (onAdd) { var a = btn('+ مستخلص جديد', 'ct-add', newX); a.disabled = p().n >= MAX_X; w.appendChild(a); }
    return w;
  }
  function newX() { var d = p(); if (d.n >= MAX_X) return; d.items.forEach(function (i) { i[4].push(d.n ? i[4][d.n - 1] : '0'); }); d.x = d.n++; draw(); }

  function works() {
    var d = p(), k = d.x;
    if (!d.items.length) return put(body, el('p', 'ct-none', 'أضف بنود العقد أولًا، ثم ابدأ أول مستخلص.'), next('أضف بنود العقد', 1));
    if (!d.n) return put(body, el('p', 'ct-none', 'لا توجد مستخلصات في هذا المشروع بعد.'), btn('ابدأ المستخلص الأول', 'ct-go', newX));
    put(body, el('p', 'ct-p', 'اكتب إجمالي المنفذ من كل بند منذ بداية المشروع. كمية هذا المستخلص تُحسب تلقائيًا بطرح السابق.'), tabs(true));
    var t = table(['البند', 'كمية العقد', 'المنفذ سابقًا', 'المنفذ حتى الآن', 'كمية هذا المستخلص', 'قيمته']);
    d.items.forEach(function (i) {
      var prev = function () { return k ? num(i[4][k - 1]) : 0; }, now = function () { return num(i[4][k]); };
      var name = put(el('div'), el('b', '', i[0] || 'بند بدون اسم'), out('small', 'ct-w', function () { return isNaN(now()) ? 'اكتب رقمًا فقط' : now() < prev() ? 'أقل من المنفذ سابقًا' : now() > num(i[2]) ? 'تجاوز كمية العقد' : ''; }));
      row(t, [name, out('span', 'ct-n', function () { return q(num(i[2])); }), out('span', 'ct-n', function () { return q(prev()); }), input(i[4][k], function (v) { i[4][k] = v; }, 1, 'المنفذ حتى الآن: ' + i[0]), out('span', 'ct-n', function () { return q(now() - prev()); }), out('b', 'ct-n', function () { return m((now() - prev()) * num(i[3])); })]).children[1].appendChild(el('small', 'ct-u', ' ' + i[1]));
    });
    var del = k === d.n - 1 ? btn('احذف هذا المستخلص', 'ct-del', function () { d.items.forEach(function (i) { i[4].pop(); }); d.n--; d.x = Math.max(0, d.n - 1); draw(); }) : null;
    put(body, t, put(el('div', 'ct-sum'), el('span', '', 'قيمة أعمال المستخلص ' + (k + 1)), put(el('span', 'ct-v'), out('b', 'ct-n', function () { return m(value(k) - value(k - 1)); }), document.createTextNode(' ر.س'))), put(el('div', 'ct-end'), next('اعرض شهادة الدفع', 3), del));
  }

  function problem(k) {
    var d = p(), bad = '';
    if (num(d.ret) + num(d.adv) > 100 || isNaN(num(d.ret) + num(d.adv) + num(d.vat))) return 'راجع نسب الضمان والدفعة المقدمة والضريبة في بيانات المشروع.';
    d.items.forEach(function (i) { var a = k ? num(i[4][k - 1]) : 0, b = num(i[4][k]); if (!bad && (isNaN(a) || isNaN(b) || b < a || isNaN(num(i[3])))) bad = 'راجع بند «' + (i[0] || 'بدون اسم') + '»: المنفذ حتى الآن لا يقل عن المنفذ سابقًا، والأسعار أرقام فقط.'; });
    return bad;
  }
  function cert() {
    var d = p(), k = d.x;
    if (!d.items.length || !d.n) return put(body, el('p', 'ct-none', 'تظهر الشهادة بعد إدخال البنود وأول مستخلص.'), next(d.items.length ? 'ابدأ المستخلص الأول' : 'أضف بنود العقد', d.items.length ? 2 : 1));
    put(body, tabs(false)); var e = problem(k);
    if (e) return put(body, el('p', 'ct-none', e), next('راجع الكميات', 2));
    var was = value(k - 1), all = value(k), A = sheet(all - was), B = sheet(was), C = sheet(all);
    var c = el('div', 'ct-cert'), t = table(['البيان', 'هذا المستخلص', 'السابق', 'التراكمي']), h = el('dl', 'ct-who');
    [['المشروع', d.name], ['المالك', d.owner], ['المقاول', d.con], ['قيمة العقد', m(contract())], ['نسبة الإنجاز', contract() ? (all / contract() * 100).toFixed(1) + '%' : '-']].forEach(function (x) { put(h, put(el('div'), el('dt', '', x[0]), el('dd', '', x[1] || '-'))); });
    ['إجمالي قيمة الأعمال', 'خصم ضمان حسن التنفيذ ' + d.ret + '%', 'استرداد الدفعة المقدمة ' + d.adv + '%', 'الصافي قبل الضريبة', 'ضريبة القيمة المضافة ' + d.vat + '%', 'المستحق شامل الضريبة'].forEach(function (x, i) {
      var r = row(t, [el('span', '', x), el('span', 'ct-n', m(A[i] || 0)), el('span', 'ct-n', m(B[i] || 0)), el('span', 'ct-n', m(C[i] || 0))]); if (i === 5) r.className = 'ct-tot';
    });
    var s = el('div', 'ct-sign'); ['إعداد', 'مراجعة', 'اعتماد'].forEach(function (x) { s.appendChild(el('span', '', x)); });
    put(c, put(el('div', 'ct-ch'), el('h3', '', 'شهادة دفع: المستخلص رقم ' + (k + 1)), el('small', '', 'نسخة تجربة')), h, t, s);
    var buy = el('a', 'btn btn-buy', 'احصل على القالب الكامل'); buy.href = '#offer';
    put(body, c, put(el('div', 'ct-end'), buy, el('p', 'ct-p', 'القالب الكامل يطبع الشهادة، ويتسع لـ 12 مستخلصًا، ويسجل التكاليف الفعلية ويعرض ربح أو خسارة كل بند.')));
  }

  function draw() {
    live = []; box.textContent = ''; box.className = 'ct';
    var s = el('select'); P.forEach(function (x, i) { var o = el('option', '', x.name || 'مشروع جديد ' + (i + 1)); o.value = i; s.appendChild(o); }); s.value = cur; s.onchange = function () { cur = +s.value; draw(); };
    var add = btn('+ مشروع جديد', 'ct-new', function () { P.push({ name: '', owner: '', con: '', ret: '10', adv: '10', vat: '15', x: 0, n: 0, items: [] }); cur = P.length - 1; step = 0; draw(); body.querySelector('input').focus(); }); add.disabled = P.length >= MAX_P;
    live.push(function () { s.options[cur].textContent = p().name || 'مشروع جديد ' + (cur + 1); });
    var nav = el('div', 'ct-nav'); STEPS.forEach(function (x, i) { var b = btn('', i === step ? 'on' : '', function () { go(i); }); put(b, el('i', '', i + 1), el('span', '', x)); if (i === step) b.setAttribute('aria-current', 'step'); nav.appendChild(b); });
    body = el('div', 'ct-body'); put(box, put(el('div', 'ct-top'), put(el('label', '', 'المشروع'), s), add), nav, body);
    [project, items, works, cert][step](); refresh();
  }
  box.addEventListener('click', function () { if (used) return; used = true; try { window.gtag && gtag('event', 'try_calculator', { page_path: location.pathname }); } catch (_) {} });
  draw();
})();
