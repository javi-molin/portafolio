/* Generador de CV de Javi Molin. Todo ocurre en el navegador: el aviso no se envía a ninguna parte.
   Lee el aviso, busca los temas de cv-base.js y reordena el CV. Nunca agrega algo que no esté en la base. */
(function () {
  'use strict';
  var B = window.CV_BASE, T = B.temas;
  var $ = function (id) { return document.getElementById(id); };
  var aviso = $('aviso'), hoja = $('hoja'), marco = $('marco');
  var A = null, fuera = {}, reloj = null, sacados = 0, META = null;

  /* Lo que el aviso pide y no está en la base, pero Javi confirma que maneja. Queda en este navegador. */
  var CLAVE_MIAS = 'cv-agregadas';
  function mias() { try { return JSON.parse(localStorage.getItem(CLAVE_MIAS)) || {}; } catch (e) { return {}; } }
  function guardarMias(m) { try { localStorage.setItem(CLAVE_MIAS, JSON.stringify(m)); } catch (e) {} }
  var PROGRAMAS = /^(canva|capcut|sketch|adobe xd|coreldraw|cinema 4d|blender|sketchup|autocad|rhino|3ds max|keyshot|davinci resolve|adobe audition|css|javascript|react|wordpress|shopify|vtex|webflow|wix|magento|salesforce|mailchimp|hubspot|sap|power bi|jira|trello|asana|notion|monday|google ads|meta ads|google analytics)$/i;
  function seccionDe(x) { return PROGRAMAS.test(x) ? 'programa' : /^portugu/i.test(x) ? 'idioma' : /^licencia/i.test(x) ? 'otro' : 'habilidad'; }
  var NOMBRE_SECCION = { programa: 'Programas', habilidad: 'Habilidades', idioma: 'Idiomas', otro: 'Otros datos' };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Sin tildes ni mayúsculas, con el mismo largo que el original para poder marcar posiciones. */
  function norm(s) { return Array.prototype.map.call(String(s).normalize('NFC'), function (c) { var n = c.normalize('NFD').charAt(0).toLowerCase(); return n.length === 1 ? n : c; }).join(''); }
  function regla(t) { return new RegExp('(^|[^a-z0-9])(' + t.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&').replace(/ /g, '\\s+') + ')(?![a-z0-9])', 'g'); }
  /* Posiciones de cada término; el más largo gana y no se cuenta dos veces. */
  function buscar(n, mapa) {
    var ocupado = [], out = [];
    Object.keys(mapa).sort(function (a, b) { return b.length - a.length; }).forEach(function (t) {
      var r = regla(t), m;
      while ((m = r.exec(n))) {
        var i = m.index + m[1].length, f = i + m[2].length;
        r.lastIndex = f;
        if (ocupado.some(function (o) { return i < o[1] && f > o[0]; })) continue;
        ocupado.push([i, f]); out.push({ i: i, f: f, t: t, d: mapa[t] });
      }
    });
    return out;
  }
  function frase(n, i) {
    var a = Math.max(n.lastIndexOf('\n', i), n.lastIndexOf('. ', i), n.lastIndexOf(';', i)) + 1;
    var c = [n.indexOf('\n', i), n.indexOf('. ', i), n.indexOf(';', i)].filter(function (x) { return x > -1; });
    return n.slice(a, c.length ? Math.min.apply(0, c) : n.length);
  }
  var MAPA = {};
  Object.keys(T).forEach(function (id) { Object.keys(T[id].v).forEach(function (t) { MAPA[t] = { id: id, x: T[id].v[t] }; }); });
  Object.keys(B.faltantes).forEach(function (t) { MAPA[t] = { no: true, x: B.faltantes[t] }; });
  Object.keys(B.blandas).forEach(function (t) { MAPA[t] = { blanda: true, x: B.blandas[t] }; });

  function nivel(f) { return /excluyente|indispensable|imprescindible|requisito obligatorio|required|must have/.test(f.replace(/no excluyente/g, '')) ? 2 : /deseable|idealmente|plus|valorara|nice to have|no excluyente/.test(f) ? 1 : 0; }

  function detectarCargo(txt) {
    var ls = txt.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var re = /(dise[nñ]ador|designer|director[a]? de arte|art director|creativ[oa] gr|ilustrador|motion|brand)/i;
    for (var i = 0; i < Math.min(ls.length, 30); i++) {
      if (!re.test(ls[i])) continue;
      var l = ls[i].replace(/^(cargo|puesto|t[ií]tulo|position|rol)\s*:\s*/i, '');
      if (l.length <= 80) return l;
      var m = l.match(/(dise[nñ]ador(?:\/a|\(a\)|a)?(?: [a-záéíóúñ\/]+){0,3}|[a-z\/]+ designer)/i);
      if (m) return m[0].replace(/\s+(para|con|que|de|en|y|a)$/i, '');
    }
    return '';
  }

  var VACIAS = ' para como este esta estos estas desde hasta sobre entre donde cuando tambien todos todas cada otros otras nuestra nuestro nuestros nuestras empresa buscamos busca trabajo experiencia conocimiento conocimientos manejo nivel area areas equipo equipos cargo funciones requisitos anos diseno disenador disenadora disenadores grafico grafica graficas graficos piezas with that your will this from have about team work experience years design designer graphic ofrecemos importante persona personas excluyente deseable avanzado capacidad desarrollo desarrollar crear apoyar apoyo realizar generar principales responsabilidades santiago chile jornada horario lunes viernes hibrido presencial remoto contrato beneficios renta proceso postular marca marcas proyectos profesional carrera titulo universidad instituto tecnico minimo menos acuerdo distintos diferentes nuevos nuevas nueva nuevo tener poder debe sera contar nuestra gestion cliente clientes proponer asegurar formar parte ';

  function analizar(txt) {
    var n = norm(txt), hits = buscar(n, MAPA), si = {}, no = {}, bl = {};
    hits.forEach(function (h) {
      var d = h.d, nv = nivel(frase(n, h.i));
      if (d.blanda) { bl[d.x] = 1; return; }
      var k = d.no ? d.x : d.id, bolsa = d.no ? no : si;
      var o = bolsa[k] || (bolsa[k] = { id: d.id, n: 0, pos: h.i, nivel: 0, v: {} });
      o.n++; o.pos = Math.min(o.pos, h.i); o.nivel = Math.max(o.nivel, nv); o.v[d.x] = (o.v[d.x] || 0) + 1;
    });
    function lista(b, deNo) {
      return Object.keys(b).map(function (k) {
        var o = b[k];
        o.x = deNo ? k : Object.keys(o.v).sort(function (a, c) { return o.v[c] - o.v[a] || c.length - a.length; })[0];
        o.peso = Math.min(o.n, 4) + (o.nivel === 2 ? 3 : 0);
        return o;
      }).sort(function (a, c) { return c.peso - a.peso || a.pos - c.pos; });
    }
    /* Palabras repetidas que el diccionario no conoce: para que Javi las mire. */
    var limpio = n.split(''); hits.forEach(function (h) { for (var i = h.i; i < h.f; i++) limpio[i] = ' '; });
    var cu = {}, orig = {};
    limpio.join('').replace(/[a-z]{5,}/g, function (w, i) { if (VACIAS.indexOf(' ' + w + ' ') < 0 && !/mente$/.test(w)) { cu[w] = (cu[w] || 0) + 1; orig[w] = orig[w] || txt.normalize('NFC').substr(i, w.length).toLowerCase(); } return w; });
    var otras = Object.keys(cu).filter(function (w) { return cu[w] > 1; }).sort(function (a, b) { return cu[b] - cu[a]; }).slice(0, 8).map(function (w) { return orig[w]; });
    return { cargo: META && META.titulo || detectarCargo(txt), empresa: META && META.empresa || '', si: lista(si), no: lista(no, true), blandas: Object.keys(bl), otras: otras, revisar: revisar(txt, n), ingles: (n.match(/\b(the|and|with|you|for|our)\b/g) || []).length > (n.match(/\b(de|la|el|con|para|en)\b/g) || []).length };
  }

  /* Requisitos que suelen ser preguntas excluyentes en el formulario. */
  function revisar(txt, n) {
    var r = [], m, max = 0, re = /(\d{1,2})\s*(?:\+|a \d+|o mas|-\s*\d+)?\s*(?:anos|years)(?=[^.\n;]{0,60}(?:experien|en cargo|en rol))|experien[^.\n;]{0,50}?(\d{1,2})\s*(?:\+|a \d+|o mas|-\s*\d+)?\s*(?:anos|years)/g;
    while ((m = re.exec(n))) max = Math.max(max, +(m[1] || m[2]));
    if (max && max < 15) r.push(max <= B.anos ? 'Pide ' + max + (max > 1 ? ' años' : ' año') + ' de experiencia: tu CV declara más de ' + B.anos + ' en diseño.' + (/retail/.test(n) ? ' Si los pide en retail, tu experiencia es Ripley, 2025.' : '') : 'Pide ' + max + ' años de experiencia y tu CV declara más de ' + B.anos + '. Puede ser un filtro.');
    if (/titulad|titulo profesional|titulo universitario|titulo de|degree/.test(n)) r.push('Pide título. Responde según tu situación real: titulada o egresada.');
    if (/pretension|expectativa(?:s)? de renta|renta liquida|salary expectation/.test(n)) r.push('Pide pretensión de renta. Va en el formulario o el correo, no en el CV.');
    if (/portafolio|portfolio|book/.test(n)) r.push('Pide portafolio: molin.cl ya va en el CV.');
    if ((m = n.match(/\b(presencial|hibrid[oa]|remot[oa]|on-site|hybrid|remote)\b/))) r.push('Modalidad: ' + { p: 'presencial', h: 'híbrida', r: 'remota', o: 'presencial' }[m[1].charAt(0)] + '. Revisa la ubicación antes de postular.');
    return r;
  }

  /* ---------- CV ---------- */
  function activos() { return A ? A.si.filter(function (o) { return !fuera[o.id]; }) : []; }
  function pesos() { var p = {}; activos().forEach(function (o) { p[o.id] = o.peso; }); return p; }
  function punt(t, p) { return (t || []).reduce(function (s, k) { return s + (p[k] || 0); }, 0); }
  function unir(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (/^h?i[^aeou]/i.test(xs[xs.length - 1]) ? ' e ' : ' y ') + xs[xs.length - 1]; }
  function unicos(xs) { var v = {}; return xs.filter(function (x) { var k = norm(x); if (!x || v[k]) return false; v[k] = 1; return true; }); }

  function armar(recorte) {
    var p = pesos(), act = activos(), hay = act.length > 0;
    var areas = act.filter(function (o) { return T[o.id].area; }).map(function (o) { return T[o.id].area; });
    areas = unicos(areas.concat(B.resumen.areas.map(function (k) { return T[k].area; })));
    /* "retail" ya va en el contexto de la frase. */
    areas = areas.filter(function (a) { return a !== 'retail'; }).slice(0, 5);
    var extra = act.filter(function (o) { return T[o.id].tipo === 'programa' && ['ps', 'ai', 'id', 'adobe', 'office', 'ia', 'html'].indexOf(o.id) < 0; }).map(function (o) { return o.x; }).slice(0, 3);
    var resumen = B.resumen.inicio + ' He hecho ' + unir(areas) + ', ' + B.resumen.contexto + '. Manejo avanzado de Photoshop, Illustrator e InDesign' + (extra.length ? '; también trabajo con ' + unir(extra) : '') + '. ' + B.resumen.cierre;
    resumen = resumen.replace('He hecho', 'He trabajado en');

    var todos = [];
    var exp = B.experiencia.map(function (e) {
      var ps = e.puntos.map(function (q, i) { return { q: q, i: i, s: punt(q.t, p) * 2 + q.base }; }).sort(function (a, b) { return b.s - a.s || a.i - b.i; });
      var n = hay ? e.min : e.puntos.filter(function (q) { return q.base > 2; }).length || 1;
      while (hay && n < e.max && n < ps.length && punt(ps[n].q.t, p) > 2) n++;
      ps = ps.slice(0, n);
      ps.forEach(function (x, k) { if (k > 0) todos.push({ ps: ps, x: x, s: x.s + (k < e.min ? 100 : 0) }); });
      return { e: e, ps: ps };
    });
    /* Si no cabe en una página, salen primero los puntos menos relevantes. */
    var educacion = B.educacion.slice(), otras = B.otras.slice();
    todos.push({ ps: otras, x: otras[1], s: 90 }, { ps: educacion, x: educacion[educacion.length - 1], s: 95 });
    todos.sort(function (a, b) { return a.s - b.s; }).slice(0, recorte).forEach(function (o) { o.ps.splice(o.ps.indexOf(o.x), 1); });

    var M = mias(), pide = {};
    if (A) A.no.forEach(function (o) { pide[o.x] = o.peso; });
    var deMias = function (sec) { return Object.keys(M).filter(function (x) { return M[x] === sec; }); };
    var marca = function (x) { return pide[x] ? '<mark data-id="mia">' + esc(x) + '</mark>' : esc(x); };
    var habBase = B.habilidades.map(function (h, i) { return { x: h.x, s: punt(h.t, p), i: i }; }).concat(deMias('habilidad').map(function (x, i) { return { x: x, s: pide[x] ? 1 : 0, i: 100 + i }; })).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).map(function (h) { return h.x; });
    var delAviso = act.filter(function (o) { return T[o.id].tipo !== 'programa' && ['ingles', 'uiux', 'marketing', 'innovacion', 'liderazgo', 'sustentabilidad', 'equipos', 'retail'].indexOf(o.id) < 0; }).map(function (o) { return o.x; });
    var hab = habBase.concat(delAviso.filter(function (x) { var k = norm(x); return !habBase.some(function (h) { return norm(h).indexOf(k) > -1; }); }));
    hab = unicos(hab).slice(0, 18);
    var prog = B.programas.map(function (g, i) { return { x: g.x, s: p[g.t] || 0, i: i }; }).concat(deMias('programa').map(function (x, i) { return { x: x, s: pide[x] ? 0.5 : 0, i: 100 + i }; })).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).map(function (g) { return g.x; });
    var ad = act.filter(function (o) { return o.id === 'adobe'; })[0];
    var progHtml = (ad ? [esc(ad.x + ' (Photoshop, Illustrator, InDesign)')].concat(prog.filter(function (x) { return ['Photoshop', 'Illustrator', 'InDesign'].indexOf(x) < 0; }).map(marca)) : prog.map(marca)).join(' · ');
    var idiomasHtml = [esc(B.idiomas)].concat(deMias('idioma').map(marca)).join(' · '), otrosM = deMias('otro');

    hoja.innerHTML = '<h2>' + esc(B.nombre) + '</h2><p class="t">' + esc(B.titulo) + '</p><p class="c">' + B.contacto.map(esc).join(' · ') + '</p>' +
      '<p class="r">' + esc(resumen) + '</p>' +
      '<h3>Experiencia laboral</h3>' + exp.map(function (o) { return '<h4><b>' + esc(o.e.cargo + ' · ' + o.e.lugar) + '</b> <span>' + esc(o.e.periodo) + '</span></h4><ul>' + o.ps.map(function (x) { return '<li>' + esc(x.q.x) + '</li>'; }).join('') + '</ul>'; }).join('') +
      '<h3>Habilidades</h3><p>' + hab.map(marca).join(' · ') + '</p>' +
      '<h3>Programas</h3><p>' + progHtml + '</p>' +
      '<h3>Educación</h3>' + educacion.map(function (e) { return '<p class="e"><b>' + esc(e.q + (e.d ? ', ' + e.d : '')) + '</b> <span>' + esc(e.a) + '</span></p>'; }).join('') +
      '<h3>Idiomas</h3><p>' + idiomasHtml + '</p>' +
      (otrosM.length ? '<h3>Otros datos</h3><p>' + otrosM.map(marca).join(' · ') + '</p>' : '') +
      '<h3>Otras experiencias</h3><ul>' + otras.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    /* Sin cortar "e-commerce" entre dos líneas: al extraer el texto se perdería el guion. */
    hoja.innerHTML = hoja.innerHTML.replace(/e-commerce/gi, '<span class="nw">$&</span>');
    marcar(act);
    return todos.length;
  }

  function marcar(act) {
    if (!act.length) return;
    var mapa = {};
    act.forEach(function (o) { Object.keys(T[o.id].v).forEach(function (t) { mapa[t] = o.id; }); mapa[norm(o.x)] = o.id; });
    var w = document.createTreeWalker(hoja, NodeFilter.SHOW_TEXT), ns = [];
    while (w.nextNode()) if (!w.currentNode.parentNode.closest('h2,.c')) ns.push(w.currentNode);
    ns.forEach(function (nd) {
      var s = nd.nodeValue.normalize('NFC'), hs = buscar(norm(s), mapa).sort(function (a, b) { return a.i - b.i; });
      if (!hs.length) return;
      var f = document.createDocumentFragment(), u = 0;
      hs.forEach(function (h) { f.appendChild(document.createTextNode(s.slice(u, h.i))); var m = document.createElement('mark'); m.dataset.id = h.d; m.textContent = s.slice(h.i, h.f); f.appendChild(m); u = h.f; });
      f.appendChild(document.createTextNode(s.slice(u))); nd.parentNode.replaceChild(f, nd);
    });
  }

  function alto() { hoja.style.minHeight = '0'; var h = hoja.offsetHeight; hoja.style.minHeight = ''; return h; }
  var A4 = 297 / 25.4 * 96;
  function ajustar() {
    var recorte = 0, f, cabe = false, total;
    do {
      total = armar(recorte);
      for (f = 10.2; f >= 9.2; f = Math.round((f - 0.2) * 10) / 10) { hoja.style.setProperty('--f', f + 'pt'); if (alto() <= A4 - 2) { cabe = true; break; } }
      recorte++;
    } while (!cabe && recorte <= total);
    sacados = recorte - 1;
    escala(); medir(); ayudar();
  }
  function ayudar() {
    $('ayuda').textContent = (A ? 'Reordenado para este aviso. Puedes corregir el texto directo en la hoja antes de guardar.' : 'Este es tu CV base. Pega un aviso y se reordena solo.') +
      (sacados > 0 ? ' Para que quepa en una página ' + (sacados === 1 ? 'quedó fuera 1 punto, el menos relevante.' : 'quedaron fuera ' + sacados + ' puntos, los menos relevantes.') : '');
  }
  function medir() { var ok = alto() <= A4; $('paginas').textContent = ok ? '1 página' : 'Pasa a 2 páginas'; }
  function escala() {
    var k = Math.min(1, (marco.clientWidth - 32) / hoja.offsetWidth);
    hoja.style.transform = k < 1 ? 'scale(' + k + ')' : 'none';
    marco.style.height = Math.ceil(Math.max(hoja.offsetHeight, A4) * k + 34) + 'px';
  }

  /* ---------- Panel ---------- */
  var NV = ['', 'deseable', 'excluyente'];
  function pintar() {
    var en = {}; Array.prototype.forEach.call(hoja.querySelectorAll('mark'), function (m) { en[m.dataset.id] = 1; });
    var act = activos(), tot = A.si.length + A.no.length, M = mias();
    var pend = A.no.filter(function (o) { return !M[o.x]; }), listas = Object.keys(M);
    var chip = function (o, no) {
      var det = [o.n > 1 ? '×' + o.n : '', NV[o.nivel]].filter(Boolean).join(' · ');
      var in_ = esc(o.x) + (det ? ' <small>' + det + '</small>' : '');
      if (no) { var sec = seccionDe(o.x); return '<li><button type="button" class="chip chip--no" data-agregar="' + esc(o.x) + '" title="Agregar a ' + NOMBRE_SECCION[sec] + '"><span class="chip__mas" aria-hidden="true">+</span>' + in_ + ' <small class="chip__donde">→ ' + NOMBRE_SECCION[sec] + '</small></button></li>'; }
      return '<li><button type="button" class="chip" data-id="' + o.id + '" aria-pressed="' + !fuera[o.id] + '"' + (T[o.id].r ? ' title="Lo respalda: ' + esc(T[o.id].r) + '"' : '') + '>' + in_ + '</button></li>';
    };
    var g = function (t, p, c) { return '<div class="grupo"><h3>' + t + '</h3>' + (p ? '<p class="suave">' + p + '</p>' : '') + c + '</div>'; };
    $('analisis').innerHTML =
      '<div>' + (A.cargo ? '<p class="suave">' + esc(A.cargo) + '</p>' : '') +
      '<p class="cuenta">' + (tot ? 'Puedes respaldar ' + (tot - pend.length) + ' de ' + tot + ' palabras clave' : 'No reconocí palabras clave. Pega el aviso completo.') + '</p>' +
      (tot ? '<p class="suave">' + act.filter(function (o) { return en[o.id]; }).length + ' ya aparecen en este CV.</p>' : '') + '</div>' +
      (A.ingles ? g('El aviso está en inglés', 'Este CV sale en español. Usa “Copiar pedido para Claude” para la versión en inglés.', '') : '') +
      (A.si.length ? g('Las tienes', 'Toca una para sacarla del CV.', '<ul class="chips">' + A.si.map(function (o) { return chip(o); }).join('') + '</ul>') : '') +
      (pend.length ? g('Las pide y no están en tu información', 'Si manejas alguna, tócala y se suma al CV donde corresponde. Agrega solo lo que sea verdad.', '<ul class="chips">' + pend.map(function (o) { return chip(o, 1); }).join('') + '</ul>') : '') +
      (listas.length ? g('Agregadas por ti', 'Quedan guardadas en este navegador para los próximos avisos. Toca una para quitarla.', '<ul class="chips">' + listas.map(function (x) { return '<li><button type="button" class="chip chip--mia" data-quitar="' + esc(x) + '" title="Quitar del CV">' + esc(x) + ' <small>' + NOMBRE_SECCION[M[x]] + '</small><span class="chip__x" aria-hidden="true">×</span></button></li>'; }).join('') + '</ul>') : '') +
      (A.revisar.length ? g('Revisa antes de postular', '', '<ul class="revisar">' + A.revisar.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>') : '') +
      (A.blandas.length ? g('Habilidades blandas', 'Mejor contarlas con un ejemplo en el correo o la entrevista: ' + esc(A.blandas.join(', ').toLowerCase()) + '.', '') : '') +
      (A.otras.length ? g('Otras palabras que se repiten', esc(A.otras.join(', ')) + '.', '') : '');
  }

  function correr() {
    var txt = aviso.value.trim();
    try { localStorage.setItem('generador-aviso', txt); } catch (e) {}
    A = txt.length > 20 ? analizar(txt) : null;
    $('resultado').hidden = !A;
    ajustar();
    if (A) pintar();
  }
  aviso.addEventListener('input', function () {
    /* Si lo pegado es solo un enlace, se lee como enlace. */
    if (window.LECTOR && /^\s*\S+\s*$/.test(aviso.value) && LECTOR.limpiarEnlace(aviso.value) && /[./]/.test(aviso.value)) {
      $('enlace').value = aviso.value.trim(); aviso.value = ''; leerEnlace(); return;
    }
    /* Si el texto ya no parte con el título leído, es otro aviso: se olvida lo leído. */
    if (META && META.titulo && aviso.value.indexOf(META.titulo) !== 0) META = null;
    clearTimeout(reloj); fuera = {}; reloj = setTimeout(correr, 350);
  });

  /* ---------- Enlace del aviso ---------- */
  var estado = $('estado'), turno = 0;
  function mostrar(tipo, html) { estado.className = 'estado estado--' + tipo; estado.innerHTML = html; estado.hidden = false; }
  function leerEnlace() {
    var v = $('enlace').value.trim(); if (!v) { $('enlace').focus(); return; }
    var p = LECTOR.plataformaDe(v), mio = ++turno;
    mostrar('leyendo', '<span>Leyendo el aviso' + (p ? ' en ' + esc(p.nombre) : '') + '… puede tardar unos segundos.</span>');
    $('leer').disabled = true;
    LECTOR.leer(v).then(function (r) {
      if (mio !== turno) return;
      META = { titulo: r.titulo, empresa: r.empresa, texto: '' };
      aviso.value = [r.titulo, [r.empresa, r.lugar].filter(Boolean).join(' · '), '', r.texto].filter(function (x, i) { return x || i === 2; }).join('\n').trim();
      META.texto = aviso.value;
      fuera = {}; correr();
      mostrar('ok', '<span>Leído desde ' + esc(r.plataforma) + ': <b>' + esc(r.titulo || 'aviso sin título') + '</b>' + (r.empresa ? ' · ' + esc(r.empresa) : '') + '.</span>' +
        (r.cerrado ? '<span class="aviso-cerrado">Ojo: el aviso parece cerrado o vencido.</span>' : '') +
        '<span>Revisa que el texto esté completo; puedes corregirlo abajo.</span>' +
        '<span class="estado__acciones"><a class="boton" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">Abrir y postular</a>' +
        (window.BUSCADOR ? '<button type="button" class="boton" data-postule="' + esc(r.url) + '">Postulé</button>' : '') + '</span>');
      $('resultado').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }, function (e) {
      if (mio !== turno) return;
      mostrar('error', '<span><b>' + esc(e.message) + '</b></span><span>' + esc(e.ayuda || '') + '</span>');
      aviso.focus();
    }).then(function () { $('leer').disabled = false; });
  }
  estado.addEventListener('click', function (e) {
    var b = e.target.closest('[data-postule]');
    if (b && window.BUSCADOR) { BUSCADOR.marcar(b.dataset.postule, 'postulada'); b.textContent = 'Marcado como postulado'; b.disabled = true; }
  });
  /* El buscador de empleo usa esto para cargar un aviso en el generador. */
  window.GENERADOR = {
    leerAviso: function (url) {
      $('enlace').value = url; aviso.value = ''; leerEnlace();
      $('enlace').closest('.ventana').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  };
  $('formEnlace').addEventListener('submit', function (e) { e.preventDefault(); leerEnlace(); });
  $('enlace').addEventListener('paste', function () { setTimeout(function () { if (LECTOR.limpiarEnlace($('enlace').value)) leerEnlace(); }, 0); });
  $('limpiar').addEventListener('click', function () { aviso.value = ''; $('enlace').value = ''; META = null; turno++; estado.hidden = true; fuera = {}; correr(); aviso.focus(); });
  $('analisis').addEventListener('click', function (e) {
    var a = e.target.closest('[data-agregar],[data-quitar]');
    if (a) {
      var M = mias(), x = a.dataset.agregar || a.dataset.quitar;
      if (a.dataset.agregar) M[x] = seccionDe(x); else delete M[x];
      guardarMias(M); ajustar(); pintar();
      avisar(a.dataset.agregar ? x + ' agregado a ' + NOMBRE_SECCION[M[x]] + '.' : x + ' quitado del CV.');
      var sig = $('analisis').querySelector(a.dataset.agregar ? '[data-quitar="' + x.replace(/"/g, '\\"') + '"]' : '[data-agregar="' + x.replace(/"/g, '\\"') + '"]') || $('analisis').querySelector('[data-agregar]');
      if (sig) sig.focus();
      return;
    }
    var b = e.target.closest('[data-id]'); if (!b) return;
    var id = b.dataset.id; fuera[id] = !fuera[id]; ajustar(); pintar();
    var q = $('analisis').querySelector('[data-id="' + id + '"]'); if (q) q.focus();
  });
  hoja.addEventListener('input', function () { medir(); escala(); });
  hoja.addEventListener('paste', function (e) { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
  $('ver').addEventListener('change', function () { document.body.classList.toggle('ver', this.checked); });
  window.addEventListener('resize', escala);

  function avisar(t) { var f = $('flotante'); f.textContent = t; f.hidden = false; clearTimeout(avisar.r); avisar.r = setTimeout(function () { f.hidden = true; }, 3500); }
  function copiar(t, ok) {
    function plan() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) {} a.remove(); avisar(r ? ok : 'No se pudo copiar. Inténtalo otra vez.'); }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { avisar(ok); }, plan); else plan();
  }
  function textoCV() {
    return Array.prototype.map.call(hoja.querySelectorAll('h2,h3,h4,p,li'), function (e) {
      var t = e.textContent.replace(/\s+/g, ' ').trim();
      return e.tagName === 'H3' ? '\n' + t.toUpperCase() : e.tagName === 'H4' ? '\n' + t : e.tagName === 'LI' ? '- ' + t : t;
    }).join('\n').trim();
  }
  $('texto').addEventListener('click', function () { copiar(textoCV(), 'CV copiado como texto.'); });
  $('claude').addEventListener('click', function () {
    var base = B.experiencia.map(function (e) { return e.cargo + ', ' + e.lugar + ' (' + e.periodo + ')\n' + e.puntos.map(function (q) { return '- ' + q.x; }).join('\n'); }).join('\n\n');
    copiar('Ajusta mi CV a este aviso. Usa solo mi información real: puedes reordenar y cambiar palabras por las del aviso cuando signifiquen lo mismo, pero no agregues experiencia, programas, cifras ni cargos que no estén abajo. Mis más de 4 años son de diseño en general, no de retail. Si falta algo que el aviso pide, dímelo aparte. Debe caber en una página y estar en el idioma del aviso.\n\nAVISO\n' + (aviso.value.trim() || '(pega aquí el aviso)') + '\n\nCV ACTUAL\n' + textoCV() + '\n\nTODA MI EXPERIENCIA\n' + base + (Object.keys(mias()).length ? '\n\nTAMBIÉN MANEJO (confirmado por mí)\n' + Object.keys(mias()).join(', ') : ''), 'Pedido copiado. Pégalo en un chat con Claude.');
  });
  $('pdf').addEventListener('click', function () {
    var t = document.title, c = A && A.empresa ? ' - ' + A.empresa.replace(/[^\wáéíóúñÁÉÍÓÚÑ ]+/g, ' ').trim().slice(0, 40) : A && A.cargo ? ' - ' + A.cargo.replace(/[^\wáéíóúñÁÉÍÓÚÑ ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50) : '';
    document.title = 'CV Javiera Molin' + c; window.print(); setTimeout(function () { document.title = t; }, 800);
  });

  document.body.classList.add('ver');
  try { aviso.value = localStorage.getItem('generador-aviso') || ''; } catch (e) {}
  correr();
  if (document.fonts && document.fonts.ready) document.fonts.load('400 12px Inter').then(function () { return document.fonts.ready; }).then(function () { ajustar(); if (A) pintar(); });
})();
