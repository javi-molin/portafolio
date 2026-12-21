/* Lector de avisos para el generador de CV.
   Recibe el enlace de un aviso y devuelve { titulo, empresa, texto, plataforma, cerrado }.
   Todo ocurre en el navegador. Para leer páginas de otros sitios usa dos lectores públicos
   (r.jina.ai y api.allorigins.win): ellos solo ven el enlace del aviso, nunca el CV.

   Orden de intento, de lo más limpio a lo más general:
   1. API pública de la plataforma (Greenhouse, Lever, Ashby, SmartRecruiters).
   2. LinkedIn: versión pública del aviso, a partir de su número.
   3. Datos estructurados del aviso (schema.org JobPosting), que casi todos los portales
      publican para Google.
   4. Texto de la página ya cargada, limpio de menús y avisos relacionados.
   Si nada funciona, devuelve un error con instrucciones para copiar el aviso a mano. */
(function () {
  'use strict';

  var PLATAFORMAS = [
    { id: 'linkedin', nombre: 'LinkedIn', re: /(^|\.)linkedin\.com$/, ayuda: 'Abre el aviso en LinkedIn, pulsa "…más" bajo "Acerca del empleo" y copia desde el título hasta el final.' },
    { id: 'indeed', nombre: 'Indeed', re: /(^|\.)indeed\.(com|cl)$/, bloqueado: true, ayuda: 'Indeed no deja leer sus avisos desde otras páginas. Abre el aviso, selecciona desde el título hasta el final de la descripción y pégalo abajo.' },
    { id: 'laborum', nombre: 'Laborum', re: /(^|\.)(laborum\.cl|bumeran\.com\.[a-z]+|zonajobs\.com\.ar)$/ },
    { id: 'computrabajo', nombre: 'Computrabajo', re: /(^|\.)computrabajo\.com$/ },
    { id: 'trabajando', nombre: 'Trabajando', re: /(^|\.)trabajando\.(cl|com)$/ },
    { id: 'chiletrabajos', nombre: 'Chiletrabajos', re: /(^|\.)chiletrabajos\.cl$/ },
    { id: 'getonbrd', nombre: 'Get on Board', re: /(^|\.)getonbrd\.com$/ },
    { id: 'buk', nombre: 'Buk', re: /(^|\.)buk\.(cl|co|pe|mx)$/ },
    { id: 'teamtailor', nombre: 'Teamtailor', re: /(^|\.)teamtailor\.com$/ },
    { id: 'hiringroom', nombre: 'HiringRoom', re: /(^|\.)hiringroom\.com$/ },
    { id: 'workday', nombre: 'Workday', re: /myworkdayjobs\.com$|myworkdaysite\.com$/ },
    { id: 'greenhouse', nombre: 'Greenhouse', re: /(^|\.)greenhouse\.io$/ },
    { id: 'lever', nombre: 'Lever', re: /(^|\.)lever\.co$/ },
    { id: 'ashby', nombre: 'Ashby', re: /(^|\.)ashbyhq\.com$/ },
    { id: 'smartrecruiters', nombre: 'SmartRecruiters', re: /(^|\.)smartrecruiters\.com$/ },
    { id: 'workable', nombre: 'Workable', re: /(^|\.)workable\.com$/ },
    { id: 'empleospublicos', nombre: 'Empleos Públicos', re: /(^|\.)empleospublicos\.cl$/ },
    { id: 'bne', nombre: 'Bolsa Nacional de Empleo', re: /(^|\.)bne\.cl$/ },
    { id: 'jooble', nombre: 'Jooble', re: /(^|\.)jooble\.org$/ },
    { id: 'genoma', nombre: 'Genoma', re: /(^|\.)genoma\.work$/ }
  ];
  var GENERICA = { id: 'web', nombre: 'el sitio de la empresa', ayuda: 'Abre el aviso, selecciona desde el título hasta el final de la descripción y pégalo abajo.' };

  /* Parámetros de seguimiento que no cambian el aviso. */
  var RUIDO = /^(utm_|trk|refid|trackingid|position|pagenum|ref|src|source|origin|lc|fbclid|gclid|mc_|from|ebp|eba|tk|vjk?|alid|cid|ved|sa|usg)/i;

  function plataformaDe(host) {
    for (var i = 0; i < PLATAFORMAS.length; i++) if (PLATAFORMAS[i].re.test(host)) return PLATAFORMAS[i];
    return GENERICA;
  }

  /* Acepta un enlace con espacios, sin https o con texto alrededor. Devuelve null si no hay enlace. */
  function limpiarEnlace(txt) {
    var m = String(txt || '').trim().match(/(https?:\/\/[^\s<>"']+|(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+\/[^\s<>"']*)/i);
    if (!m) return null;
    var u;
    try { u = new URL(/^https?:/i.test(m[1]) ? m[1] : 'https://' + m[1]); } catch (e) { return null; }
    var guardar = { currentjobid: 1, gh_jid: 1, jk: 1, id: 1, job: 1, jobid: 1, oferta: 1 };
    Array.from(u.searchParams.keys()).forEach(function (k) {
      if (!guardar[k.toLowerCase()] && RUIDO.test(k)) u.searchParams.delete(k);
    });
    if (!/#\//.test(u.hash)) u.hash = '';
    return u;
  }

  /* ---------- Red ---------- */
  function traer(url, opciones, tipo) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 30000);
    return fetch(url, Object.assign({ signal: c.signal }, opciones || {})).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return tipo === 'json' ? r.json() : r.text();
    }, function (e) { clearTimeout(t); throw e; });
  }
  /* HTML de una página ajena. Primero r.jina.ai (carga la página como un navegador), después allorigins. */
  function html(url) {
    var jina = function () { return traer('https://r.jina.ai/' + url, { headers: { 'X-Return-Format': 'html' } }); };
    return jina()
      .catch(function () { return new Promise(function (ok) { setTimeout(ok, 1500); }).then(jina); })
      .catch(function () { return traer('https://api.allorigins.win/raw?url=' + encodeURIComponent(url)); });
  }
  /* Texto legible de una página ajena, ya cargada y sin código. */
  function texto(url) {
    return traer('https://r.jina.ai/' + url, { headers: { Accept: 'application/json' } }, 'json').then(function (j) {
      var d = j.data || {};
      /* La página ya no existe o redirige a la lista de empleos: el aviso se cerró. */
      if (/\b(404|410)\b/.test(d.warning || '') || /not_found|notfound|expired|expirado/i.test(d.finalUrl || '')) {
        throw Object.assign(new Error('El aviso ya no está publicado.'), { ayuda: 'El enlace lleva a una página que no existe o a la lista de empleos. Si lo tienes abierto en otra pestaña, copia el texto y pégalo abajo.' });
      }
      return { titulo: d.title || '', texto: d.content || '' };
    });
  }

  /* ---------- Utilidades de texto ---------- */
  var doc = function (s) { return new DOMParser().parseFromString(s, 'text/html'); };
  function desescapar(s) { var t = document.createElement('textarea'); t.innerHTML = s; return t.value; }
  /* HTML a texto conservando párrafos y viñetas. */
  function aTexto(fragmento) {
    if (!fragmento) return '';
    var d = typeof fragmento === 'string' ? doc(/&lt;/.test(fragmento) ? desescapar(fragmento) : fragmento).body : fragmento.cloneNode(true);
    d.querySelectorAll('script,style,noscript,svg,button').forEach(function (n) { n.remove(); });
    d.querySelectorAll('li').forEach(function (n) { n.insertBefore(document.createTextNode('\n- '), n.firstChild); });
    d.querySelectorAll('br').forEach(function (n) { n.replaceWith('\n'); });
    d.querySelectorAll('p,div,h1,h2,h3,h4,h5,h6,ul,ol,tr,section').forEach(function (n) { n.appendChild(document.createTextNode('\n')); });
    return ordenar(d.textContent);
  }
  function ordenar(s) {
    return String(s || '').replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  /* Markdown de r.jina.ai a texto: sin imágenes, enlaces como texto. */
  function desmarcar(md) {
    return ordenar(String(md || '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^\s*[*+]\s+/gm, '- ')
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/\*\*|__/g, '')
      .replace(/^\s*[-=]{3,}\s*$/gm, ''));
  }
  /* Corta lo que viene después del aviso: relacionados, pie de página, formularios. */
  var FIN = /^(#+\s*)?(gracias por ayudarnos|empleos? (relacionados|similares)|ofertas? (similares|relacionadas)|avisos? similares|trabajos similares|similar jobs|more jobs|otras ofertas|te podr[ií]a interesar|tambi[eé]n te puede interesar|people also viewed|ver m[aá]s empleos|estad[ií]sticas del anuncio|postularme|actualizar sueldo en mi cv|ingresa tu sueldo bruto|av[ií]same con ofertas|denunciar (este )?(aviso|empleo)|report this job|comparte por redes)/im;
  function recortar(t) {
    /* Recuadros con el nombre de quien publica: no son parte del aviso. */
    t = t.replace(/(direct message the job poster from|env[ií]a un mensaje (directo )?a quien public[oó])[^\n]*\n+([^\n]{2,60}\n+){0,2}/gi, '');
    var m = t.match(FIN);
    return m && m.index > 400 ? t.slice(0, m.index).trim() : t;
  }

  var CERRADO = /(este anuncio ha expirado|ha sido desactivado por el empleador|closed job|no longer accepting applications|ya no (acepta|recibe) postulaciones|oferta (finalizada|cerrada|vencida)|this job is no longer available|esta oferta ya no est[aá] disponible|aviso (finalizado|vencido))/i;
  var BLOQUEO = /^(just a moment|attention required|access denied|un momento|verifica que eres|security check|sign ?in|iniciar sesi[oó]n|log ?in|inicia sesi[oó]n)/i;

  /* ---------- schema.org JobPosting ---------- */
  function buscarJobPosting(d) {
    var hallado = null;
    function recorrer(o) {
      if (!o || hallado || typeof o !== 'object') return;
      if (Array.isArray(o)) { o.forEach(recorrer); return; }
      var t = o['@type'];
      if (t === 'JobPosting' || (Array.isArray(t) && t.indexOf('JobPosting') > -1)) { hallado = o; return; }
      if (o['@graph']) recorrer(o['@graph']);
    }
    d.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      try { recorrer(JSON.parse(s.textContent.trim().replace(/[\u0000-\u001f]+/g, ' '))); } catch (e) {}
    });
    return hallado;
  }
  function deJobPosting(j) {
    var org = j.hiringOrganization;
    var extra = ['responsibilities', 'qualifications', 'skills', 'educationRequirements', 'experienceRequirements']
      .map(function (k) { var v = j[k]; if (v && typeof v === 'object') v = v.description || v.name || ''; return v ? aTexto(String(v)) : ''; })
      .filter(Boolean);
    var lugar = [].concat(j.jobLocation || []).map(function (l) { var a = l && l.address; return a ? [a.addressLocality, a.addressRegion].filter(Boolean).join(', ') : ''; }).filter(Boolean)[0];
    return {
      titulo: ordenar(desescapar(j.title || '')),
      empresa: ordenar(desescapar(typeof org === 'string' ? org : (org && org.name) || '')),
      lugar: lugar || '',
      texto: [aTexto(String(j.description || ''))].concat(extra).join('\n\n'),
      cerrado: !!(j.validThrough && new Date(j.validThrough) < new Date(Date.now() - 864e5))
    };
  }

  /* ---------- Lectores por plataforma ---------- */
  var LECTORES = {
    greenhouse: function (u) {
      var m = u.pathname.match(/^\/([^/]+)\/jobs\/(\d+)/), id = u.searchParams.get('gh_jid');
      if (!m && !(id && u.searchParams.get('for'))) return null;
      var tablero = m ? m[1] : u.searchParams.get('for'); id = m ? m[2] : id;
      return traer('https://boards-api.greenhouse.io/v1/boards/' + tablero + '/jobs/' + id + '?content=true', null, 'json').then(function (j) {
        return { titulo: j.title, empresa: j.company_name || tablero, lugar: j.location && j.location.name, texto: aTexto(desescapar(j.content || '')) };
      });
    },
    lever: function (u) {
      var m = u.pathname.match(/^\/([^/]+)\/([0-9a-f-]{36})/);
      if (!m) return null;
      return traer('https://api.lever.co/v0/postings/' + m[1] + '/' + m[2], null, 'json').then(function (j) {
        var listas = (j.lists || []).map(function (l) { return l.text + '\n' + aTexto(l.content); }).join('\n\n');
        return { titulo: j.text, empresa: m[1], lugar: j.categories && j.categories.location, texto: [j.descriptionPlain, listas, j.additionalPlain].filter(Boolean).join('\n\n') };
      });
    },
    ashby: function (u) {
      var m = u.pathname.match(/^\/([^/]+)\/([0-9a-f-]{36})/);
      if (!m) return null;
      return traer('https://api.ashbyhq.com/posting-api/job-board/' + m[1], null, 'json').then(function (j) {
        var p = (j.jobs || []).filter(function (x) { return x.id === m[2]; })[0];
        if (!p) throw new Error('sin aviso');
        return { titulo: p.title, empresa: decodeURIComponent(m[1]), lugar: p.location, texto: p.descriptionPlain || aTexto(p.descriptionHtml) };
      });
    },
    smartrecruiters: function (u) {
      var m = u.pathname.match(/^\/([^/]+)\/(\d{6,})/);
      if (!m) return null;
      return traer('https://api.smartrecruiters.com/v1/companies/' + m[1] + '/postings/' + m[2], null, 'json').then(function (j) {
        var s = (j.jobAd && j.jobAd.sections) || {};
        return {
          titulo: j.name, empresa: j.company && j.company.name, lugar: j.location && j.location.city,
          texto: ['companyDescription', 'jobDescription', 'qualifications', 'additionalInformation'].map(function (k) { return s[k] ? (s[k].title ? s[k].title + '\n' : '') + aTexto(s[k].text) : ''; }).filter(Boolean).join('\n\n')
        };
      });
    },
    linkedin: function (u) {
      var id = u.searchParams.get('currentJobId') || (u.pathname.match(/(\d{8,})/) || [])[1];
      if (!id) return null;
      return html('https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/' + id).then(function (s) {
        var d = doc(s), q = function (sel) { var n = d.querySelector(sel); return n ? ordenar(n.textContent) : ''; };
        /* Primero el texto del aviso; los otros contenedores traen además el recuadro de la reclutadora. */
        var cuerpo = ['.show-more-less-html__markup', '.description__text', '.jobs-description__content']
          .map(function (sel) { return d.querySelector(sel); }).filter(Boolean)[0];
        d.querySelectorAll('.message-the-recruiter, .base-main-card, .face-pile, .num-applicants__caption').forEach(function (n) { n.remove(); });
        var contrata = (d.title || '').match(/^(.+?) (?:hiring|est[aá] contratando|busca) /);
        if (!cuerpo) throw new Error('sin descripción');
        var criterios = Array.from(d.querySelectorAll('.description__job-criteria-item')).map(function (n) {
          return ordenar(n.textContent).replace(/\n+/, ': ');
        }).join('\n');
        return {
          titulo: q('.top-card-layout__title, .topcard__title'),
          empresa: q('.topcard__org-name-link') || q('.topcard__flavor-row .topcard__flavor:not(.topcard__flavor--bullet)') || (contrata ? contrata[1] : ''),
          lugar: q('.topcard__flavor--bullet'),
          texto: aTexto(cuerpo) + (criterios ? '\n\n' + criterios : ''),
          cerrado: /no longer accepting|ya no se aceptan/i.test(d.body.textContent)
        };
      }).catch(function () {
        /* Si la versión pública falla, se lee la página normal del aviso, sin la búsqueda alrededor. */
        return general(new URL('https://www.linkedin.com/jobs/view/' + id + '/'));
      });
    }
  };

  /* Títulos de sección que suelen abrir la descripción de un aviso. */
  var INICIO = /^\s*(descripci[oó]n (de la oferta|del (puesto|cargo|empleo|trabajo|aviso))|acerca del (empleo|puesto|cargo)|sobre el (cargo|puesto)|funciones del cargo|detalle de la oferta|job description|about the (job|role|position))\s*:?\s*$/i;

  /* Sin datos estructurados: busca en la página el bloque que sigue a "Descripción de la oferta" y similares. */
  function porEstructura(d) {
    var h1 = d.querySelector('h1'), marcas = Array.from(d.querySelectorAll('h1,h2,h3,h4,h5,strong,b,p,span,div,dt,label'))
      .filter(function (n) { return n.children.length < 3 && INICIO.test(n.textContent); });
    for (var i = 0; i < marcas.length; i++) {
      var n = marcas[i];
      while (n.parentElement && n.parentElement !== d.body && n.textContent.length < 500) n = n.parentElement;
      /* Sube mientras el bloque siga siendo parte del aviso: sin el título ni avisos relacionados. */
      while (n.parentElement && n.parentElement !== d.body && !(h1 && n.parentElement.contains(h1)) &&
        n.parentElement.textContent.length < 9000 && !FIN.test(aTexto(n.parentElement).replace(aTexto(n), ''))) n = n.parentElement;
      var t = aTexto(n);
      if (t.length > 400 && t.length < 20000) return { titulo: h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '', empresa: '', texto: t };
    }
    return null;
  }
  /* "Diseñador Gráfico at Promarketing - Remote | Sitio" → título y empresa. */
  function partirTitulo(t) {
    t = ordenar(t).replace(/\s+[|·]\s+[^|·]+$/, '');
    var m = t.match(/^(.+?)\s+(?:at|en|in|@)\s+(.+?)(?:\s+[-–]\s+.*)?$/);
    return m && /dise|design|arte|creativ|gr[aá]fic|brand|motion|visual/i.test(m[1]) ? { titulo: m[1], empresa: m[2] } : { titulo: t.replace(/\s+[-–]\s+[^-–]*$/, ''), empresa: '' };
  }
  /* En el texto plano, salta lo que va antes del primer título de descripción. */
  function desdeInicio(t) {
    var ls = t.split('\n');
    for (var i = 0; i < ls.length && i < 60; i++) if (INICIO.test(ls[i].replace(/^#+\s*/, ''))) return ls.slice(i + 1).join('\n').trim();
    return t;
  }

  /* Caso general: datos estructurados, estructura de la página y, si nada, el texto de la página. */
  function general(u) {
    return html(u.href).then(function (s) {
      var d = doc(s), j = buscarJobPosting(d);
      if (j && String(j.description || '').length > 200) return deJobPosting(j);
      var e = porEstructura(d);
      if (e) { e.cerrado = CERRADO.test(e.texto); return e; }
      throw new Error('sin estructura');
    }).catch(function () {
      return texto(u.href).then(function (t) {
        var limpio = recortar(desdeInicio(desmarcar(t.texto))), tt = partirTitulo(t.titulo);
        return { titulo: tt.titulo, empresa: tt.empresa, texto: limpio, cerrado: CERRADO.test(limpio) };
      });
    }).then(function (r) {
      var h = (r.titulo || '').match(/^(.+?) (?:hiring|est[aá] contratando) (.+?)(?: in | en |$)/);
      if (h) { r.empresa = r.empresa || h[1]; r.titulo = h[2]; }
      var dm = !r.empresa && (r.texto || '').match(/job poster from ([^\n]+)/i);
      if (dm) r.empresa = dm[1].trim();
      if (r.titulo && / (at|en|in) /.test(r.titulo) && !r.empresa) { var tt = partirTitulo(r.titulo); r.titulo = tt.titulo; r.empresa = tt.empresa; }
      return r;
    });
  }

  function validar(r, p) {
    var t = r && r.texto || '';
    if (BLOQUEO.test((r && r.titulo) || '') || t.length < 250) {
      var e = new Error('No pude leer el aviso en ' + p.nombre + '.');
      e.ayuda = p.ayuda || GENERICA.ayuda;
      throw e;
    }
    r.plataforma = p.nombre;
    r.texto = recortar(t);
    return r;
  }

  /* Punto de entrada. Guarda cada aviso leído durante la sesión para no pedirlo dos veces. */
  function leer(entrada) {
    var u = limpiarEnlace(entrada);
    if (!u) return Promise.reject(Object.assign(new Error('Eso no parece un enlace.'), { ayuda: 'Copia la dirección completa del aviso, la que empieza con https://.' }));
    var p = plataformaDe(u.hostname.toLowerCase()), clave = 'aviso:' + u.href;
    try { var c = sessionStorage.getItem(clave); if (c) return Promise.resolve(JSON.parse(c)); } catch (e) {}
    if (p.bloqueado) return Promise.reject(Object.assign(new Error(p.nombre + ' no deja leer sus avisos.'), { ayuda: p.ayuda }));
    var especifico = LECTORES[p.id] && LECTORES[p.id](u);
    var intento = especifico ? especifico.catch(function () { return general(u); }) : general(u);
    return intento.then(function (r) {
      r = validar(r, p); r.url = u.href;
      try { sessionStorage.setItem(clave, JSON.stringify(r)); } catch (e) {}
      return r;
    }, function (e) {
      if (!e.ayuda) { e = new Error('No pude leer el aviso en ' + p.nombre + '.'); e.ayuda = p.ayuda || GENERICA.ayuda; }
      throw e;
    });
  }

  window.LECTOR = { red: { traer: traer, html: html, texto: texto }, aTexto: aTexto, leer: leer, limpiarEnlace: limpiarEnlace, plataformaDe: function (u) { var x = limpiarEnlace(u); return x ? plataformaDe(x.hostname.toLowerCase()) : null; } };
})();
