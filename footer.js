// Footer for free-standing pages (for example /lyssna/). Generated from src/_data/site.yaml.
document.addEventListener('DOMContentLoaded', function () {
  var footer = document.querySelector('footer.site-footer');
  if (!footer || footer.innerHTML.trim()) return;
  footer.innerHTML = '<div class="container footer-inner"><p>' + "© 2026 Johan Falk · Falk AI · Org.nr 559507-3908" + '</p><a href="/#kontakt">Kontakt</a></div>';
});
