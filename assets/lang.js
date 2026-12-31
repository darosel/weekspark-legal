// Språk: ?lang= (eller #sv i äldre länkar), sparat val, annars webbläsarens språk (sv, fi, nb, da, annars en).
// Valet sparas i localStorage 'lang', som alla sidor på darosel.github.io delar. Texterna: [data-l], alt-texter och
// aria-label: data-alt-<språk>/data-aria-<språk>, titel och beskrivning: <meta name="x-title-<språk>"> och x-desc-.
(function () {
  var LANGS = ['sv', 'fi', 'nb', 'da', 'en'];
  var root = document.documentElement;
  function norm(v) {
    if (!v) return null;
    v = String(v).toLowerCase();
    if (/^(nb|no|nn)\b/.test(v)) return 'nb';
    var p = v.split('-')[0];
    return LANGS.indexOf(p) >= 0 ? p : null;
  }
  function fromNavigator() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) { var l = norm(list[i]); if (l) return l; }
    return 'en';
  }
  function save(l) { try { localStorage.setItem('lang', l); } catch (e) {} }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function meta(name) { var m = document.querySelector('meta[name="' + name + '"]'); return m && m.content; }

  function apply(l) {
    root.lang = l;
    each('[data-l]', function (e) { e.hidden = e.getAttribute('data-l') !== l; });
    each('[data-alt-' + l + ']', function (e) { e.alt = e.getAttribute('data-alt-' + l); });
    each('[data-aria-' + l + ']', function (e) { e.setAttribute('aria-label', e.getAttribute('data-aria-' + l)); });
    // Skärmbilderna finns på svenska och engelska; övriga språk visar de engelska.
    each('[data-shot-sv]', function (e) {
      var v = e.getAttribute(l === 'sv' ? 'data-shot-sv' : 'data-shot-en');
      var a = e.tagName === 'VIDEO' ? 'poster' : 'src';
      if (e.getAttribute(a) !== v) e.setAttribute(a, v);
    });
    each('img.storebadge', function (e) { e.src = e.getAttribute('data-dir') + 'app-store-' + l + '.svg'; });
    // Navet ligger på en egen domän och delar inte localStorage: språket skickas med i länken.
    each('a[data-hub]', function (e) { e.href = 'https://daroselapps.com/?lang=' + l; });
    each('button[data-lang]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    var t = meta('x-title-' + l), d = meta('x-desc-' + l);
    if (t) document.title = t;
    if (d) document.querySelector('meta[name="description"]').content = d;
  }

  var asked = null, saved = null;
  try { asked = norm(new URLSearchParams(location.search).get('lang')) || norm(location.hash.slice(1)); } catch (e) {}
  try { saved = norm(localStorage.getItem('lang')); } catch (e) {}
  if (asked) save(asked);
  apply(asked || saved || fromNavigator());

  each('button[data-lang]', function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      apply(l);
      save(l);
      if (asked) {
        try { var u = new URL(location.href); u.searchParams.set('lang', l); u.hash = ''; history.replaceState(null, '', u); } catch (e) {}
      }
    });
  });
})();
