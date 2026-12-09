/* Networking Notes — small shared behaviours. Everything works without it. */
(function () {
  var root = document.documentElement;

  // Theme: remember the reader's choice; default follows the OS.
  try {
    var saved = localStorage.getItem('nn-theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.querySelectorAll('.theme').forEach(function (btn) {
    var paint = function () { btn.textContent = currentTheme() === 'dark' ? '☀ Light' : '☾ Dark'; };
    paint();
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('nn-theme', next); } catch (e) {}
      paint();
    });
  });

  // Contents rail: highlight the chapter being read.
  var links = Array.prototype.slice.call(document.querySelectorAll('nav.toc a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && byId[en.target.id]) {
          links.forEach(function (a) { a.classList.remove('active'); });
          byId[en.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // Collapse / expand every video timeline.
  var t = document.getElementById('vtoggle');
  if (t) t.addEventListener('click', function () {
    var all = document.querySelectorAll('.vdet'), anyOpen = false;
    all.forEach(function (d) { if (d.open) anyOpen = true; });
    all.forEach(function (d) { d.open = !anyOpen; });
    t.textContent = anyOpen ? 'Expand all' : 'Collapse all';
  });

  // Copy buttons inside .term .code blocks.
  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.parentElement.querySelector('code');
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code.innerText).then(done, function () {});
    });
  });
  // Interview pages: show only questions tagged IMP.
  document.querySelectorAll('.impbar button').forEach(function (btn) {
    var key = 'nn-only-imp', body = document.body;
    var paint = function () {
      var on = body.classList.contains('only-imp');
      btn.textContent = on ? 'Show all questions' : 'Show IMP questions only';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    try { if (localStorage.getItem(key) === '1') body.classList.add('only-imp'); } catch (e) {}
    paint();
    btn.addEventListener('click', function () {
      body.classList.toggle('only-imp');
      try { localStorage.setItem(key, body.classList.contains('only-imp') ? '1' : '0'); } catch (e) {}
      paint();
    });
  });
})();
