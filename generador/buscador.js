/* Buscador de empleo de molin.cl/generador.
   Busca en vivo en varias plataformas, junta los resultados, quita duplicados y los ordena
   según el CV de Javi (assets/js/cv-base.js, sección "busqueda").

   Estructura:
   - FUENTES: una pieza por plataforma. Cada una arma sus pedidos y sabe leer su página de resultados.
     Si una falla, las demás siguen; la falla se muestra con un enlace para abrir esa búsqueda a mano.
   - puntuar(): el cargo manda (hasta 60 puntos), después los temas del CV en el aviso (hasta 25),
     la fecha (hasta 10) y el lugar (Santiago o remoto).
   - Estados: "postulé" y "descartar" se guardan en este navegador. */
(function () {
  'use strict';
  var B = window.CV_BASE, P = B.busqueda, L = window.LECTOR, red = L.red;
  var $ = function (id) { return document.getElementById(id); };
  var DIA = 864e5;

  /* ---------- Texto ---------- */
  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/\((a|as|o|os|e|es)\)|\/(a|as|o|os|e)\b/g, '').replace(/\s+/g, ' ').trim();
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function limpio(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  var doc = function (s) { return new DOMParser().parseFromString(s, 'text/html'); };
  /* Título armado desde una dirección web ("disenador-a-grafico") a texto legible ("diseñador/a gráfico"). */
  function tildes(t) {
    return t.replace(/\b(disenador|disenadora|dise[a]?nador)\s+a\b/g, 'diseñador/a').replace(/\b(grafico|grafica)\s+a\b/g, 'gráfico/a')
      .replace(/\bdise[a]?nador/g, 'diseñador').replace(/\bdisenadora/g, 'diseñadora').replace(/\bdiseno\b/g, 'diseño').replace(/\bgrafic([oa]s?)\b/g, 'gráfic$1')
      .replace(/\bproduccion\b/g, 'producción').replace(/\bcomunicacion(es)?\b/g, 'comunicación$1').replace(/\bpublicitari/g, 'publicitari').replace(/\s+a\s*$/, '');
  }
  var CIUDADES = /punta arenas|antofagasta|concepcion|valparaiso|vina del mar|temuco|la serena|rancagua|talca|iquique|puerto montt|osorno|valdivia|arica|calama|copiapo|chillan|coquimbo|los angeles|curico|quilpue|villa alemana|san antonio|coyhaique|ovalle|linares/;
  function lugarEn(t) {
    var n = norm(t), m = n.match(CIUDADES) || n.match(new RegExp(P.santiago));
    if (m && /^remot|^teletrabajo|^home office/.test(m[0])) return 'Remoto';
    if (m && /^hibrid/.test(m[0])) return 'Híbrido';
    return m ? m[0].replace(/\b\w/g, function (c) { return c.toUpperCase(); }) : '';
  }

  /* "Hace 3 días", "Publicado hace 7 horas", "Ayer", "14 de Diciembre de 2026", "2026-12-21". Devuelve ms o null. */
  var MESES = { enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11 };
  function fecha(s) {
    if (s == null || s === '') return null;
    if (typeof s === 'number') return s < 1e12 ? s * 1000 : s;
    var t = norm(s), ahora = Date.now(), m;
    if (/^\d{4}-\d{2}-\d{2}/.test(t)) { var d = Date.parse(t.slice(0, 10) + 'T12:00:00'); return isNaN(d) ? null : d; }
    if (/hoy|today|just now|recien|minut|segund|\bnuevo\b/.test(t)) return ahora;
    if (/ayer|yesterday/.test(t)) return ahora - DIA;
    if ((m = t.match(/(\d+)\s*(hora|hour|hr)/))) return ahora - m[1] * 36e5;
    if ((m = t.match(/mas de (\d+)\s*dia/))) return ahora - (+m[1] + 5) * DIA;
    if ((m = t.match(/(\d+)\s*(dia|day)/))) return ahora - m[1] * DIA;
    if ((m = t.match(/(\d+)\s*(semana|week)/))) return ahora - m[1] * 7 * DIA;
    if ((m = t.match(/(\d+)\s*(mes|month)/))) return ahora - m[1] * 30 * DIA;
    if ((m = t.match(/(\d{1,2}) de ([a-z]+)(?: de (\d{4}))?/)) && MESES[m[2]] != null) {
      var y = m[3] ? +m[3] : new Date().getFullYear(), f = new Date(y, MESES[m[2]], +m[1], 12).getTime();
      return f > ahora + DIA ? new Date(y - 1, MESES[m[2]], +m[1], 12).getTime() : f;
    }
    return null;
  }

  /* ---------- Fuentes ----------
     Cada fuente: { id, nombre, manual(q), pedidos(terminos, dias) -> [{ url, tipo }], leer(respuesta) -> [aviso] }
     aviso = { titulo, empresa, lugar, fecha, url, resumen } */
  var FUENTES = [
    {
      id: 'linkedin', nombre: 'LinkedIn',
      manual: function (q) { return 'https://www.linkedin.com/jobs/search/?keywords=' + encodeURIComponent(q) + '&location=Santiago%2C%20Chile'; },
      pedidos: function (ts, dias) {
        /* LinkedIn acepta OR: una sola búsqueda con todos los términos y una sola página.
           A veces responde con una verificación contra robots: entonces se informa y se ofrece abrir la búsqueda. */
        var k = encodeURIComponent(ts.map(function (t) { return '"' + t + '"'; }).join(' OR '));
        var tpr = dias <= 1 ? 'r86400' : dias <= 7 ? 'r604800' : 'r2592000';
        return [{ formatos: ['texto', 'html'], url: 'https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=' + k + '&location=Chile&f_TPR=' + tpr + '&start=0' }];
      },
      texto: function (md) {
        return md.split(/^\*\s+/m).map(function (b) {
          var u = b.match(/https:\/\/[a-z]+\.linkedin\.com\/jobs\/view\/[^\s)]*?(\d{6,})(?:\?[^\s)]*)?\)/);
          if (!u) return null;
          var t = b.match(/^\[([^\]!][^\]]*)\]\(https:\/\/[a-z]+\.linkedin\.com\/jobs\/view/) || b.match(/###\s+(.+?)\s+####/);
          var emp = b.match(/####\s+\[([^\]]+)\]/);
          var resto = emp ? b.slice(b.indexOf(emp[0]) + emp[0].length) : (b.match(/####\s+([^\]]+)\]/) || [])[1] || '';
          resto = resto.replace(/\([^)]*\)/g, ' ');
          var partes = resto.split(/\s{2,}|\n/).map(limpio).filter(Boolean);
          var cuando = partes.filter(function (x) { return /\bago\b|\bhace\b|\btoday\b|\bhoy\b/i.test(x); })[0];
          var lugar = emp ? partes.filter(function (x) { return !/hiring|applicant|\bago\b|\bhace\b|benefit|\$/i.test(x); })[0] : limpio(resto.replace(/(be an early applicant|actively hiring|\d+\s+\w+\s+ago).*$/i, ''));
          /* A veces empresa y lugar vienen pegados ("FOSKO Lampa, Santiago..."): se corta donde empieza el lugar. */
          var empresa = emp ? limpio(emp[1]) : '';
          if (!emp && lugar) {
            var nl = norm(lugar), ml = nl.search(new RegExp('\\b(' + P.santiago + '|' + CIUDADES.source + '|chile)\\b'));
            if (ml > 0) { empresa = limpio(lugar.slice(0, ml)); lugar = limpio(lugar.slice(ml)); }
          }
          return { titulo: limpio(t && t[1]), empresa: empresa, lugar: lugar || '', fecha: fecha(cuando), url: 'https://www.linkedin.com/jobs/view/' + u[1] + '/' };
        }).filter(Boolean);
      },
      html: function (s) {
        return Array.from(doc(s).querySelectorAll('.base-search-card, .job-search-card')).map(function (c) {
          var a = c.querySelector('a.base-card__full-link') || c.querySelector('a[href*="/jobs/view/"]') || (c.tagName === 'A' ? c : null);
          var id = (c.getAttribute('data-entity-urn') || '').split(':').pop();
          var t = c.querySelector('time');
          return {
            titulo: limpio(c.querySelector('.base-search-card__title') && c.querySelector('.base-search-card__title').textContent),
            empresa: limpio(c.querySelector('.base-search-card__subtitle') && c.querySelector('.base-search-card__subtitle').textContent),
            lugar: limpio(c.querySelector('.job-search-card__location') && c.querySelector('.job-search-card__location').textContent),
            fecha: fecha(t && (t.getAttribute('datetime') || t.textContent)),
            url: id ? 'https://www.linkedin.com/jobs/view/' + id + '/' : a && a.href.split('?')[0]
          };
        });
      }
    },
    {
      id: 'computrabajo', nombre: 'Computrabajo',
      manual: function (q) { return 'https://cl.computrabajo.com/trabajo-de-' + slug(q); },
      pedidos: function (ts, dias) {
        var f = dias <= 1 ? 1 : dias <= 3 ? 3 : dias <= 7 ? 7 : dias <= 15 ? 15 : 30;
        return ts.slice(0, 2).map(function (t) { return { formatos: ['texto', 'html'], url: 'https://cl.computrabajo.com/trabajo-de-' + slug(t) + '?pubdate=' + f }; });
      },
      texto: function (md) {
        return md.split(/^##\s+(?=\[)/m).slice(1).map(function (b) {
          var a = b.match(/^\[([^\]]+)\]\((https:\/\/cl\.computrabajo\.com\/ofertas-de-trabajo\/[^)#\s]+)/);
          if (!a) return null;
          var ls = b.split('\n').map(limpio).filter(Boolean);
          var emp = b.match(/\n(?:[\d,.]+\s+)?\[([^\]]+)\]\(https:\/\/cl\.computrabajo\.com\/(?!ofertas)[^)]+\)/);
          return {
            titulo: limpio(a[1]), empresa: emp ? limpio(emp[1]) : '', url: a[2],
            lugar: ls.filter(function (x) { return /metropolitana|region|regi[oó]n|santiago| - /i.test(x) && !/\$|\[/.test(x); })[0] || '',
            fecha: fecha(ls.filter(function (x) { return /^(hace|ayer|hoy)/i.test(x); })[0])
          };
        }).filter(Boolean);
      },
      html: function (s) {
        return Array.from(doc(s).querySelectorAll('article.box_offer')).map(function (c) {
          var a = c.querySelector('h2 a, h1 a'), ps = c.querySelectorAll('p');
          var emp = c.querySelector('[offer-grid-article-company-url]') || (ps[0] && ps[0].querySelector('a'));
          /* El lugar va en un span.mr10; la nota de la empresa (ej. "4,1") usa la misma clase. */
          var lugar = Array.from(c.querySelectorAll('p span.mr10')).map(function (x) { return limpio(x.textContent); })
            .filter(function (x) { return /[a-záéíóúñ]{3}/i.test(x) && !/^\d/.test(x); })[0] || '';
          var cuando = Array.from(ps).map(function (p) { return limpio(p.textContent); }).filter(function (x) { return /hace|ayer|hoy/i.test(x); })[0];
          return {
            titulo: limpio(a && a.textContent), empresa: limpio(emp && emp.textContent), lugar: lugar || '', fecha: fecha(cuando),
            url: a ? new URL(a.getAttribute('href').split('#')[0], 'https://cl.computrabajo.com').href : ''
          };
        });
      }
    },
    {
      id: 'laborum', nombre: 'Laborum',
      manual: function (q) { return 'https://www.laborum.cl/empleos-busqueda-' + slug(q) + '.html'; },
      pedidos: function (ts) {
        /* Laborum arma la página en el navegador: se lee como texto ya cargado. */
        return ts.slice(0, 2).map(function (t) { return { formatos: ['texto'], url: 'https://www.laborum.cl/empleos-busqueda-' + slug(t) + '.html?recientes=true' }; });
      },
      texto: function (md) {
        var out = [], re = /\[([^\[\]]*?##[^\[\]]*?)\]\((https:\/\/www\.laborum\.cl\/empleos\/[^)\s]+\.html)\)/g, m;
        while ((m = re.exec(md))) {
          var partes = m[1].split(/\s*#{2,3}\s*/).map(limpio).filter(Boolean);
          /* Orden: [estado/fecha] Título, Empresa + resumen, ..., Lugar, Modalidad */
          var i = partes.findIndex(function (x) { return /publicado|actualizado|hace/i.test(x); });
          var cuando = i > -1 ? partes[i] : '', resto = partes.slice(i + 1);
          /* Laborum pega la empresa con el inicio del resumen: se corta donde empieza el resumen. */
          var bloque = (resto[1] || '').replace(/^(alta revisi[oó]n de perfiles|m[uú]ltiples vacantes|postulaci[oó]n r[aá]pida)\s*/i, '');
          var corte = bloque.search(/ (Alta revisi|M[uú]ltiples vacantes|Importante|Reconocid|Somos|Buscamos|Busca|Empresa|En |Nos |Nuestr|Estamos|Se busca|Te invit|Para |Con |¡|¿|Si |La |El |Las |Los |Una |Un |Requer|Necesit|Compañ|Desde )/);
          var emp = corte > 0 ? bloque.slice(0, corte) : bloque.split(' ').slice(0, 4).join(' ');
          out.push({
            titulo: resto[0] || '', empresa: limpio(emp).slice(0, 60),
            lugar: resto.filter(function (x) { return /region|regi[oó]n|metropolitana|santiago/i.test(x) && x.length < 60; })[0] || '',
            fecha: fecha(cuando), url: m[2], resumen: limpio(resto[1] || '').slice(0, 400)
          });
        }
        return out;
      }
    },
    {
      id: 'chiletrabajos', nombre: 'Chiletrabajos',
      manual: function (q) { return 'https://www.chiletrabajos.cl/encuentra-un-empleo?2=' + encodeURIComponent(q) + '&13=&8=&14='; },
      pedidos: function (ts) {
        return ts.slice(0, 2).map(function (t) { return { formatos: ['html', 'texto'], url: 'https://www.chiletrabajos.cl/encuentra-un-empleo?2=' + encodeURIComponent(t) + '&13=&8=&14=' }; });
      },
      /* En texto, Chiletrabajos pierde los títulos: se arman desde la dirección del aviso. */
      texto: function (md) {
        var out = [], re = /([^\n]*?)…?\s*\[Ver m[aá]s\]\((https:\/\/www\.chiletrabajos\.cl\/trabajo\/([a-z0-9-]+?)-(\d+))\)/g, m;
        while ((m = re.exec(md))) {
          var t = tildes(m[3].replace(/-/g, ' '));
          out.push({ titulo: t.charAt(0).toUpperCase() + t.slice(1), empresa: '', lugar: lugarEn(m[3].replace(/-/g, ' ')), fecha: null, url: m[2], resumen: limpio(m[1]).slice(0, 400), id: +m[4] });
        }
        /* Sin fecha en el texto: los números de aviso son correlativos (unos 850 por día), así que se estima. */
        var max = Math.max.apply(null, out.map(function (x) { return x.id; }).concat([0]));
        out.forEach(function (x) { x.fecha = Date.now() - (max - x.id) / 850 * DIA; x.aprox = true; });
        return out;
      },
      html: function (s) {
        return Array.from(doc(s).querySelectorAll('.job-item')).map(function (c) {
          var a = c.querySelector('h2 a'), metas = c.querySelectorAll('h3.meta');
          var em = metas[0] ? limpio(metas[0].textContent).split(',') : [];
          var d = c.querySelector('.description');
          return {
            titulo: limpio(a && a.textContent), empresa: limpio(em[0]), lugar: limpio(em.slice(1).join(',')),
            fecha: fecha(metas[1] && metas[1].textContent), url: a ? a.href : '', resumen: limpio(d && d.textContent).slice(0, 400)
          };
        }).filter(function (x) { return x.url; });
      }
    },
    {
      id: 'getonbrd', nombre: 'Get on Board',
      manual: function (q) { return 'https://www.getonbrd.com/empleos?q=' + encodeURIComponent(q); },
      pedidos: function (ts) {
        /* API pública con permiso para otros sitios: no necesita lector intermedio. */
        return ['diseño gráfico', 'diseñador'].map(function (t) {
          return { formatos: ['json'], url: 'https://www.getonbrd.com/api/v0/search/jobs?query=' + encodeURIComponent(t) + '&per_page=40&expand=%5B%22company%22%5D' };
        });
      },
      json: function (j) {
        return (j.data || []).map(function (x) {
          var a = x.attributes || {}, c = a.company && a.company.data && a.company.data.attributes;
          var paises = a.countries || [];
          return {
            titulo: limpio(a.title), empresa: c ? limpio(c.name) : '',
            lugar: a.remote ? 'Remoto' + (paises.length ? ' (' + paises.join(', ') + ')' : '') : (a.location_cities ? '' : '') + paises.join(', '),
            fecha: fecha(a.published_at), url: x.links && x.links.public_url,
            resumen: L.aTexto(String(a.description || '') + ' ' + String(a.functions || '') + ' ' + String(a.desirable || '')).slice(0, 600),
            fuera: !a.remote && paises.length && paises.indexOf('Chile') < 0 && paises.indexOf('CL') < 0
          };
        }).filter(function (x) { return !x.fuera; });
      }
    }
  ];
  /* Plataformas que no dejan buscar desde otra página: se abren con las mismas palabras. */
  var MANUALES = [
    { nombre: 'Indeed', url: function (q) { return 'https://cl.indeed.com/jobs?q=' + encodeURIComponent(q) + '&l=Santiago&fromage=7'; } },
    { nombre: 'Trabajando', url: function (q) { return 'https://www.trabajando.cl/trabajo-empleo/' + encodeURIComponent(q.toLowerCase()); } },
    { nombre: 'Bolsa Nacional de Empleo', url: function (q) { return 'https://www.bne.cl/ofertas?textoLibre=' + encodeURIComponent(q); } }
  ];

  /* ---------- Puntaje ---------- */
  var CARGOS = P.cargos.map(function (c) { return { re: new RegExp(c[0]), pts: c[1], nombre: c[2] }; });
  var AJUSTES = P.ajustes.map(function (c) { return { re: new RegExp(c[0]), pts: c[1], nombre: c[2] }; });
  var SANTIAGO = new RegExp(P.santiago);
  var TEMAS = Object.keys(B.temas).map(function (id) {
    var vs = Object.keys(B.temas[id].v).map(function (v) { return v.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); });
    return { id: id, re: new RegExp('(^|[^a-z0-9])(' + vs.join('|') + ')(?![a-z0-9])'), peso: P.pesoTemas[id] == null ? 1 : P.pesoTemas[id], nombre: B.temas[id].v[Object.keys(B.temas[id].v)[0]] };
  });
  var FALTAN = Object.keys(B.faltantes).map(function (k) { return { re: new RegExp('(^|[^a-z0-9])' + k.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '(?![a-z0-9])'), nombre: B.faltantes[k] }; });

  function puntuar(a, terminos) {
    var t = norm(a.titulo), cuerpo = norm(a.titulo + ' ' + (a.resumen || '')), motivos = [], avisos = [];
    var fam = CARGOS.filter(function (c) { return c.re.test(t); })[0] || { pts: 0, nombre: 'Sin relación con diseño' };
    var pts = fam.pts;
    /* Si el cargo calza con un término que escribiste, sube aunque el patrón no lo conozca. */
    if (fam.pts > 0 && terminos.some(function (q) { return q.length > 3 && t.indexOf(norm(q)) > -1; })) pts = Math.max(pts, 55);
    if (fam.pts > 0) motivos.push(fam.nombre);
    AJUSTES.forEach(function (x) { if (x.re.test(t)) { pts += x.pts; avisos.push(x.nombre); } });

    var temas = 0, vistos = [];
    TEMAS.forEach(function (x) { if (x.peso && x.re.test(cuerpo)) { temas += x.peso; vistos.push(x.nombre); } });
    pts += Math.min(temas, 25);
    if (vistos.length) motivos.push(vistos.slice(0, 4).join(', '));
    var yaMias = {}; try { yaMias = JSON.parse(localStorage.getItem('cv-agregadas')) || {}; } catch (e) {}
    var faltan = FALTAN.filter(function (x) { return !yaMias[x.nombre] && x.re.test(cuerpo); }).map(function (x) { return x.nombre; });
    pts -= Math.min(faltan.length, 3);

    var edad = a.fecha ? (Date.now() - a.fecha) / DIA : null;
    pts += edad == null ? 3 : edad <= 1 ? 10 : edad <= 3 ? 8 : edad <= 7 ? 6 : edad <= 14 ? 3 : edad <= 30 ? 1 : -5;

    var lugar = norm(a.lugar);
    a.enSantiago = !lugar || SANTIAGO.test(lugar) || /^chile$/.test(lugar);
    if (lugar && SANTIAGO.test(lugar)) pts += 5;
    else if (lugar && !a.enSantiago) { pts -= 15; avisos.push('Fuera de Santiago'); }

    a.puntaje = fam.pts === 0 ? Math.min(pts, 15) : Math.max(0, Math.min(100, Math.round(pts)));
    a.familia = fam.pts; a.motivos = motivos; a.avisos = avisos; a.faltan = faltan; a.edad = edad;
    return a;
  }

  /* ---------- Red ---------- */
  /* Cada pedido prueba sus formatos en orden: si uno falla o no trae avisos, pasa al siguiente.
     "texto": el lector público entrega la página ya cargada como texto (funciona en todos los navegadores probados).
     "html": la página completa (más datos, pero a veces el navegador no la recibe). "json": API de la plataforma. */
  function traerFormato(formato, url) {
    if (formato === 'json') return red.traer(url, null, 'json');
    if (formato === 'texto') return red.texto(url).then(function (r) { return r.texto; });
    return red.traer('https://r.jina.ai/' + url, { headers: { 'X-Return-Format': 'html' } });
  }
  function pedir(f, p) {
    var i = 0, ultimoError = null;
    function intentar() {
      if (i >= p.formatos.length) return Promise.reject(ultimoError || new Error('sin avisos'));
      var formato = p.formatos[i++];
      return traerFormato(formato, p.url).then(function (r) {
        var avisos = f[formato](r).filter(function (a) { return a.titulo && a.url; });
        if (!avisos.length && i < p.formatos.length) return intentar();
        return avisos;
      }, function (e) { ultimoError = e; return intentar(); });
    }
    return intentar();
  }
  /* Pocos pedidos a la vez: el lector gratuito limita la cantidad por minuto. */
  function enFila(tareas, max) {
    var i = 0, activos = 0;
    return new Promise(function (fin) {
      var hechos = 0;
      if (!tareas.length) return fin();
      function siguiente() {
        while (activos < max && i < tareas.length) {
          var t = tareas[i++]; activos++;
          t().then(function () {}, function () {}).then(function () { activos--; hechos++; if (hechos === tareas.length) fin(); else siguiente(); });
        }
      }
      siguiente();
    });
  }

  /* ---------- Estados guardados ---------- */
  var ESTADOS = 'busqueda-estados';
  function estados() { try { return JSON.parse(localStorage.getItem(ESTADOS)) || {}; } catch (e) { return {}; } }
  function marcar(url, estado) {
    var e = estados(), k = clave(url);
    if (!k) return;
    if (estado) e[k] = { estado: estado, fecha: Date.now() }; else delete e[k];
    try { localStorage.setItem(ESTADOS, JSON.stringify(e)); } catch (x) {}
    pintar();
  }
  /* Misma oferta aunque cambie el enlace: se guarda por plataforma y número del aviso. */
  function clave(url) {
    try { var u = new URL(url); } catch (e) { return ''; }
    var id = (u.pathname.match(/(\d{6,}|[0-9A-F]{32})(?:\.html|\/)?$/i) || [])[1];
    return u.hostname.replace(/^www\.|^cl\./, '') + ':' + (id || u.pathname);
  }

  /* ---------- Búsqueda ---------- */
  var RES = [], ESTADO_FUENTES = {}, ver = 'nuevos', turno = 0;
  function buscar(forzar) {
    var terminos = $('terminos').value.split(',').map(limpio).filter(Boolean);
    if (!terminos.length) { $('terminos').focus(); return; }
    var dias = +$('dias').value, mio = ++turno, cacheKey = 'busqueda:' + JSON.stringify([terminos, dias]);
    try { localStorage.setItem('busqueda-terminos', terminos.join(', ')); } catch (e) {}
    $('buscar').disabled = true; RES = []; ESTADO_FUENTES = {};
    var guardado = null;
    try { guardado = JSON.parse(sessionStorage.getItem(cacheKey)); } catch (e) {}
    if (!forzar && guardado && Date.now() - guardado.t < 20 * 60e3) {
      RES = guardado.res; ESTADO_FUENTES = guardado.fuentes; terminar(terminos, dias, true); return;
    }
    var tareas = [];
    FUENTES.forEach(function (f) {
      var ps = f.pedidos(terminos, dias);
      ESTADO_FUENTES[f.id] = { nombre: f.nombre, pendientes: ps.length, n: 0, errores: 0, manual: f.manual(terminos[0]) };
      ps.forEach(function (p) {
        tareas.push(function () {
          return pedir(f, p).then(function (avisos) {
            if (mio !== turno) return;
            avisos.forEach(function (a) { a.fuente = f.nombre; a.fuentes = [f.nombre]; });
            RES = RES.concat(avisos); ESTADO_FUENTES[f.id].n += avisos.length;
          }, function (e) { if (mio === turno) { ESTADO_FUENTES[f.id].errores++; ESTADO_FUENTES[f.id].detalle = String(e && (e.name === 'AbortError' ? 'tardó demasiado' : e.message) || 'error'); } }).then(function () {
            if (mio !== turno) return;
            ESTADO_FUENTES[f.id].pendientes--; ordenar(terminos, dias); pintar();
          });
        });
      });
    });
    pintar();
    enFila(tareas, 3).then(function () { if (mio === turno) terminar(terminos, dias); });
  }
  function terminar(terminos, dias, desdeCache) {
    ordenar(terminos, dias);
    $('buscar').disabled = false;
    $('cuando').textContent = (desdeCache ? 'Resultados de hace menos de 20 minutos. ' : '') + 'Buscado ' + new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) + '.';
    if (!desdeCache) try { sessionStorage.setItem('busqueda:' + JSON.stringify([terminos, dias]), JSON.stringify({ t: Date.now(), res: RES, fuentes: ESTADO_FUENTES })); } catch (e) {}
    pintar();
  }
  /* Une el mismo aviso publicado en dos plataformas y ordena por puntaje. */
  var GENERICA = /^(|confidencial|importante empresa|empresa|reconocida empresa|empresa confidencial|empresa lider|importante compania)$/;
  /* Misma comuna ("Pudahuel" y "Pudahuel, Región Metropolitana") o ninguna de las dos la dice. */
  function mismoLugar(x, y) {
    var c = function (s) { return norm(s).split(/[,\-]/).map(function (p) { return p.trim(); }).filter(function (p) { return p && !/region|metropolitana|santiago|chile|r\.?m/.test(p); }); };
    var a = c(x), b = c(y);
    /* Si solo uno dice la comuna, no se puede saber: mejor mostrar los dos. */
    return (!a.length && !b.length) || a.some(function (p) { return b.indexOf(p) > -1; });
  }
  function ordenar(terminos, dias) {
    var vistos = {}, out = [];
    function unir(base, a) { a.fuentes.forEach(function (f) { if (base.fuentes.indexOf(f) < 0) base.fuentes.push(f); }); if (GENERICA.test(norm(base.empresa)) && !GENERICA.test(norm(a.empresa))) base.empresa = a.empresa; }
    RES.forEach(function (a) {
      a.fuentes = a.fuentes || [a.fuente];
      var t = norm(a.titulo).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), emp = norm(a.empresa);
      /* Con empresa conocida, mismo cargo y empresa = mismo aviso. Con empresa oculta decide la regla de abajo. */
      var k = t + '|' + (GENERICA.test(emp) ? a.fuente + '|' + a.url : emp);
      if (vistos[k] && vistos[k] !== a) { unir(vistos[k], a); return; }
      /* Mismo cargo con empresa oculta en una plataforma y visible en otra, publicados con pocos días de diferencia. */
      var par = out.filter(function (o) {
        return o.titulo && norm(o.titulo).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() === t && GENERICA.test(emp) && GENERICA.test(norm(o.empresa)) &&
          o.fuentes.indexOf(a.fuente) < 0 && mismoLugar(o.lugar, a.lugar) && (!o.fecha || !a.fecha || Math.abs(o.fecha - a.fecha) < 5 * DIA);
      })[0];
      if (par) { unir(par, a); vistos[k] = par; return; }
      vistos[k] = a; out.push(a);
    });
    RES = out.map(function (a) { return puntuar(a, terminos); })
      .filter(function (a) { return a.edad == null || a.edad <= Math.max(dias, 1) + 1; })
      .sort(function (x, y) { return y.puntaje - x.puntaje || (y.fecha || 0) - (x.fecha || 0); });
  }

  /* ---------- Pintar ---------- */
  function nivel(p) { return p >= 70 ? ['Muy afín', 'alta'] : p >= 50 ? ['Afín', 'media'] : ['Posible', 'baja']; }
  function hace(a) {
    if (a.edad == null) return '';
    var d = Math.floor(a.edad);
    if (a.aprox) return d < 2 ? 'reciente' : 'hace unos ' + d + ' días';
    return d < 1 ? 'hoy' : d === 1 ? 'ayer' : 'hace ' + d + ' días';
  }
  function pintar() {
    var cont = $('empleos'); if (!cont) return;
    var est = estados(), todos = $('otrasRegiones').checked;
    var fuentes = Object.keys(ESTADO_FUENTES).map(function (id) {
      /* Sin avisos puede ser una búsqueda vacía o una página que no se dejó leer: en ambos casos, enlace para abrirla. */
      var f = ESTADO_FUENTES[id], listo = f.pendientes <= 0, mal = listo && !f.n;
      var txt = !listo ? 'buscando…' : f.errores && !f.n ? 'no respondió' + (f.detalle ? ' (' + esc(f.detalle) + ')' : '') : !f.n ? 'sin avisos o no se pudo leer' : f.n + ' avisos';
      return '<li class="fuente fuente--' + (!listo ? 'pend' : mal ? 'error' : 'ok') + '"><b>' + esc(f.nombre) + '</b> ' + txt +
        (mal ? ' · <a href="' + esc(f.manual) + '" target="_blank" rel="noopener noreferrer">abrir búsqueda</a>' : '') + '</li>';
    }).join('');
    $('fuentes').innerHTML = fuentes;
    var q = ($('terminos').value.split(',')[0] || '').trim();
    $('manuales').innerHTML = q ? 'Sin búsqueda automática: ' + MANUALES.map(function (m) { return '<a href="' + esc(m.url(q)) + '" target="_blank" rel="noopener noreferrer">' + esc(m.nombre) + '</a>'; }).join(' · ') : '';

    var lista = RES.filter(function (a) { return todos || a.enSantiago; }), ocultos = [];
    var grupos = { nuevos: [], postulada: [], descartada: [] };
    lista.forEach(function (a) {
      var e = est[clave(a.url)];
      if (e) grupos[e.estado] ? grupos[e.estado].push(a) : grupos.nuevos.push(a);
      else if (a.familia === 0 || a.puntaje < 35) ocultos.push(a);
      else grupos.nuevos.push(a);
    });
    $('filtros').innerHTML = [['nuevos', 'Por revisar'], ['postulada', 'Postulé'], ['descartada', 'Descartados'], ['ocultos', 'No calzan']].map(function (x) {
      var n = x[0] === 'ocultos' ? ocultos.length : grupos[x[0]].length;
      return '<button type="button" class="filtro" data-ver="' + x[0] + '" aria-pressed="' + (ver === x[0]) + '">' + x[1] + ' <small>' + n + '</small></button>';
    }).join('');
    var mostrar = ver === 'ocultos' ? ocultos : grupos[ver] || [];
    var cargando = Object.keys(ESTADO_FUENTES).some(function (id) { return ESTADO_FUENTES[id].pendientes > 0; });
    cont.innerHTML = mostrar.length ? mostrar.map(tarjeta).join('') :
      '<li class="vacio">' + (cargando ? 'Buscando en las plataformas…' : !Object.keys(ESTADO_FUENTES).length ? 'Escribe los cargos que buscas y pulsa “Buscar empleos”.' : ver === 'nuevos' ? 'No hay avisos nuevos con estos términos. Prueba con más días o con otro cargo.' : 'Nada por aquí.') + '</li>';
  }
  function tarjeta(a) {
    var n = nivel(a.puntaje), e = estados()[clave(a.url)];
    return '<li class="empleo">' +
      '<div class="empleo__cabeza"><span class="afinidad afinidad--' + n[1] + '">' + n[0] + ' · ' + a.puntaje + '</span><span class="suave">' + esc(a.fuentes.join(' · ')) + (hace(a) ? ' · ' + hace(a) : '') + '</span></div>' +
      '<h3>' + esc(a.titulo) + '</h3>' +
      '<p class="suave">' + esc([a.empresa || 'Empresa no indicada', a.lugar].filter(Boolean).join(' · ')) + '</p>' +
      (a.motivos.length ? '<p class="empleo__motivos">' + esc(a.motivos.join(' · ')) + '</p>' : '') +
      (a.avisos.length || a.faltan.length ? '<p class="empleo__ojo">' + esc(a.avisos.concat(a.faltan.length ? ['También pide: ' + a.faltan.slice(0, 3).join(', ')] : []).join(' · ')) + '</p>' : '') +
      '<div class="empleo__acciones">' +
        '<button type="button" class="boton boton--acento" data-adaptar="' + esc(a.url) + '">Adaptar CV</button>' +
        '<a class="boton" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">Abrir y postular</a>' +
        (e && e.estado === 'postulada' ? '<button type="button" class="boton boton--suave" data-marcar="" data-url="' + esc(a.url) + '">Quitar “postulé”</button>' :
          '<button type="button" class="boton boton--suave" data-marcar="postulada" data-url="' + esc(a.url) + '">Postulé</button>') +
        (e && e.estado === 'descartada' ? '<button type="button" class="boton boton--suave" data-marcar="" data-url="' + esc(a.url) + '">Recuperar</button>' :
          '<button type="button" class="boton boton--suave" data-marcar="descartada" data-url="' + esc(a.url) + '">Descartar</button>') +
      '</div></li>';
  }

  /* ---------- Eventos ---------- */
  function iniciar() {
    if (!$('buscador')) return;
    var t = null; try { t = localStorage.getItem('busqueda-terminos'); } catch (e) {}
    $('terminos').value = t || P.terminos.join(', ');
    $('formBuscar').addEventListener('submit', function (e) { e.preventDefault(); buscar(e.submitter && e.submitter.id === 'actualizar'); });
    $('restaurar').addEventListener('click', function () { $('terminos').value = P.terminos.join(', '); });
    $('otrasRegiones').addEventListener('change', pintar);
    $('filtros').addEventListener('click', function (e) { var b = e.target.closest('[data-ver]'); if (b) { ver = b.dataset.ver; pintar(); } });
    $('empleos').addEventListener('click', function (e) {
      var b = e.target.closest('[data-adaptar]');
      if (b) { if (window.GENERADOR) GENERADOR.leerAviso(b.dataset.adaptar); return; }
      b = e.target.closest('[data-marcar]');
      if (b) marcar(b.dataset.url, b.dataset.marcar || null);
    });
    pintar();
  }

  window.BUSCADOR = { marcar: marcar, puntuar: puntuar, fecha: fecha, FUENTES: FUENTES, clave: clave, estados: estados };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
