/* ORDEA · medición del sitio (GA4 + Microsoft Clarity opcional).
   Sin ID no se carga nada. Nunca se envían nombre, teléfono, correo ni ubicación. */
(function(){
  var GA_ID = '';        // ej. 'G-XXXXXXXXXX'
  var CLARITY_ID = '';   // ej. 'abcd1234ef' (opcional)

  /* Origen de la visita: se guarda el primer UTM de la sesión para anotarlo en el correo del formulario */
  try{
    var q = new URLSearchParams(location.search), o = [];
    ['utm_source','utm_medium','utm_campaign','utm_content'].forEach(function(k){ if(q.get(k)) o.push(q.get(k)); });
    if(o.length && !sessionStorage.getItem('ordea_origen')) sessionStorage.setItem('ordea_origen', o.join(' / '));
    if(!sessionStorage.getItem('ordea_origen')) sessionStorage.setItem('ordea_origen', document.referrer ? new URL(document.referrer).hostname : 'directo');
  }catch(e){}

  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  window.gtag = gtag;
  function ev(nombre, datos){ if(GA_ID) gtag('event', nombre, datos || {}); }
  window.ordeaEvento = ev;

  if(GA_ID){
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }
  if(CLARITY_ID){
    (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script',CLARITY_ID);
  }
  if(!GA_ID) return;

  document.addEventListener('DOMContentLoaded', function(){
    /* clics: CTA, perfiles, teléfono y correo */
    document.addEventListener('click', function(e){
      var a = e.target.closest('a,button'); if(!a) return;
      if(a.dataset.perfil){ ev('perfil_click', {perfil: a.dataset.perfil}); return; }
      if(a.dataset.oc){ ev('contacto_click', {tipo: a.dataset.oc === 'tel' ? 'telefono' : 'correo'}); return; }
      if(a.dataset.evento === 'cta_hero'){ ev('cta_click', {ubicacion: 'hero'}); return; }
      if(a.dataset.evento === 'cta_hero_servicios'){ ev('cta_click', {ubicacion: 'hero_servicios'}); return; }
      if(a.dataset.evento === 'cta_barra'){ ev('cta_click', {ubicacion: 'barra_movil'}); return; }
      if(a.closest('header.top') && a.getAttribute('href') === '#contacto'){ ev('cta_click', {ubicacion: 'encabezado'}); }
    }, true);

    /* profundidad de scroll */
    var marcas = [25,50,75,90], hechas = {};
    window.addEventListener('scroll', function(){
      var h = document.documentElement, p = (h.scrollTop + innerHeight) / h.scrollHeight * 100;
      marcas.forEach(function(m){ if(p >= m && !hechas[m]){ hechas[m] = 1; ev('scroll_profundidad', {porcentaje: m}); } });
    }, {passive: true});

    /* secciones vistas */
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(es){
        es.forEach(function(x){ if(x.isIntersecting){ ev('seccion_vista', {seccion: x.target.id}); io.unobserve(x.target); } });
      }, {threshold: .35});
      ['para-quien','servicios','metodo','dictamen','contacto'].forEach(function(id){ var el = document.getElementById(id); if(el) io.observe(el); });
    }

    /* formulario */
    var f = document.getElementById('form'); if(!f) return;
    var empezo = false;
    f.addEventListener('focusin', function(){ if(!empezo){ empezo = true; ev('form_start'); } });
    f.addEventListener('submit', function(){
      var v = function(id){ var el = document.getElementById(id); return el ? (el.value || '').trim() : ''; };
      var datos = {perfil: v('quien') || 'sin indicar', superficie: v('sup') ? 'con dato' : 'sin dato'};
      var c = document.getElementById('c_datos');
      if(v('nombre') && v('tel') && v('ubic') && v('correo') && v('precio') && (!c || c.checked)) ev('generate_lead', datos);
      else ev('form_incompleto', datos);
    }, true);
  });
})();
