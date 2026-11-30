
// Menu for falkai.org. Generated from src/_data/site.yaml – edit the menu there, not here.
// The site's own pages have the menu in their HTML; free-standing pages (for example /lyssna/)
// have an empty <nav class="nav container"> that this script fills.
(function () {
  function init() {
    var nav = document.querySelector('nav.nav');
    if (!nav) return;
    if (!nav.querySelector('.nav-links')) {
      nav.outerHTML = "<nav class=\"nav container\">\n      <a href=\"/\" class=\"logo\">Falk AI</a>\n      <div class=\"lang-toggle\" role=\"group\" aria-label=\"Språk\"><span aria-current=\"true\">SV</span><a href=\"/en/\" hreflang=\"en\" lang=\"en\" title=\"Read in English\">EN</a></div>\n      <button class=\"nav-toggle\" aria-label=\"Öppna menyn\" aria-expanded=\"false\">\n        <span></span><span></span><span></span>\n      </button>\n      <ul class=\"nav-links\">\n        <li><a href=\"/om/\">Om mig</a></li>\n        <li><a href=\"/texter/\">Texter</a></li>\n        <li><a href=\"/#scenario-lab\">Scenario Lab</a></li>\n        <li><a href=\"/media/\">Media</a></li>\n        <li><a href=\"/bocker/\">Böcker</a></li>\n        <li><a href=\"/#kontakt\" class=\"btn-nav\">Kontakt</a></li>\n      </ul>\n    </nav>";
      nav = document.querySelector('nav.nav');
    }
    var toggle = nav.querySelector('.nav-toggle');
    if (!toggle) return;
    var en = document.documentElement.lang === 'en';
    var openLabel = en ? "Open menu" : "Öppna menyn";
    var closeLabel = en ? "Close menu" : "Stäng menyn";
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('nav--open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? closeLabel : openLabel);
    });
    nav.querySelectorAll('.nav-links a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('nav--open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', openLabel);
      });
    });
  }
  // The language toggle keeps your place: anchors have the same name in both languages, so the section
  // you are looking at is added to the link to the other version of the page.
  function keepPlace(link) {
    // The section that starts above the line under the menu. At the bottom of the page, where the last
    // sections can't scroll up that far, the line is the bottom of the window instead.
    var header = document.querySelector('.site-header');
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    var line = atBottom ? window.innerHeight - 80 : (header ? header.offsetHeight : 0) + 10, id = '';
    document.querySelectorAll('[id]').forEach(function (el) {
      if (el.closest('.site-header, .site-footer')) return;
      if (el.getBoundingClientRect().top <= line) id = el.id;
    });
    link.href = link.href.split('#')[0] + (id ? '#' + id : '');
  }
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('.lang-toggle a[data-paired]');
    if (link) keepPlace(link);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
