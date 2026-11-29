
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
