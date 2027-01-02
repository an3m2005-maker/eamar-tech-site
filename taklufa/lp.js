/* صفحات القوالب: بكسل ميتا + زر الشراء الثابت (بيانات المنتج من خصائص body) */
(function () {
  var PIXEL_ID = '2322315624995676';
  var d = document.body.dataset || {};
  var PRODUCT = { content_ids: [d.pid || 'fosdix'], content_name: d.pname || 'حاسبة تكلفة الوجبات والتسعير', content_type: 'product', value: +(d.price || 39), currency: 'USD' };

  /* كود البكسل الرسمي من ميتا */
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');
  fbq('track', 'ViewContent', PRODUCT);

  /* ضغطة الشراء */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-buy]');
    if (!a) return;
    try { fbq('track', 'InitiateCheckout', PRODUCT); } catch (_) {}
  }, true);

  /* عمق القراءة: وصل لقسم العرض */
  var offer = document.getElementById('offer');
  var sticky = document.getElementById('sticky');
  var hero = document.getElementById('heroCta');
  if (window.IntersectionObserver) {
    if (offer) {
      var seen = false;
      new IntersectionObserver(function (en) {
        if (seen || !en[0].isIntersecting) return; seen = true;
        try { fbq('trackCustom', 'ViewOffer'); } catch (_) {}
        try { window.gtag && gtag('event', 'view_offer', { page_path: location.pathname }); } catch (_) {}
      }, { threshold: .4 }).observe(offer);
    }
    if (hero && sticky) {
      new IntersectionObserver(function (en) {
        sticky.classList.toggle('show', !en[0].isIntersecting && en[0].boundingClientRect.top < 0);
      }).observe(hero);
    }
  }
})();

/* في الجوال تأتي الحاسبة بعد العنوان مباشرة، ولقطة الملف تحتها */
(function () {
  var fig = document.querySelector('.hero .sheet'), t = document.querySelector('#try .wrap');
  if (fig && t && window.matchMedia('(max-width:899px)').matches) { fig.classList.add('moved'); t.appendChild(fig); }
})();
