// Reenvía la UTM recibida en la landing a los enlaces de alta/entrada de contable.propiedadgo.com.
(function (root) {
  var VALIDO = /^[\w.\-:]{1,64}$/;
  var DESTINO = /^https:\/\/contable\.propiedadgo\.com\/(register|login)(\?|$)/;
  var CLAVES = ['utm_source', 'utm_medium', 'utm_campaign'];

  function reenviar(href, search) {
    if (typeof href !== 'string' || !DESTINO.test(href)) return href;
    var entrada;
    try { entrada = new URLSearchParams(search || ''); } catch (e) { return href; }
    if (!VALIDO.test(entrada.get('utm_source') || '')) return href;
    for (var i = 0; i < CLAVES.length; i++) {
      var v = entrada.get(CLAVES[i]);
      if (v !== null && !VALIDO.test(v)) return href;
    }
    var url;
    try { url = new URL(href); } catch (e) { return href; }
    for (var j = 0; j < CLAVES.length; j++) {
      var valor = entrada.get(CLAVES[j]);
      if (valor === null) url.searchParams.delete(CLAVES[j]);
      else url.searchParams.set(CLAVES[j], valor);
    }
    return url.toString();
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { reenviar: reenviar };
  if (typeof document !== 'undefined' && root.location) {
    var aplicar = function () {
      var enlaces = document.querySelectorAll('a[href^="https://contable.propiedadgo.com/"]');
      for (var k = 0; k < enlaces.length; k++) {
        var nuevo = reenviar(enlaces[k].getAttribute('href'), root.location.search);
        if (nuevo !== enlaces[k].getAttribute('href')) enlaces[k].setAttribute('href', nuevo);
      }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar);
    else aplicar();
  }
})(typeof window !== 'undefined' ? window : globalThis);
