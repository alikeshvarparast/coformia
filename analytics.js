(function () {
  var host = location.hostname;
  if (host !== 'coformia.com' && host !== 'www.coformia.com') return;
  var id = 'GTM-MSQDMCFG';
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  window.gtag('js', new Date());
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);
})();
