/* Base real del CV de Javi. Es lo único que usa molin.cl/generador/.
   Cada punto lleva "t": los temas que respalda (los id de la lista "temas").
   Regla: aquí no se agrega nada que Javi no haya hecho. Si cambia un dato,
   cambia también en data.js (perfil) y en cv/CV-Javi-Molin.pdf. */
window.CV_BASE = {
  nombre: 'M. Javiera Molin',
  titulo: 'Diseñadora Gráfica · Diseñadora Integral UC',
  contacto: ['javimolin@gmail.com', '+56 9 6630 3974', 'linkedin.com/in/javimolin', 'molin.cl', 'Santiago, Chile'],
  anos: 4,
  resumen: {
    inicio: 'Diseñadora Integral UC con más de 4 años de experiencia en diseño.',
    areas: ['campanas', 'pdv', 'eventos', 'branding'],
    contexto: 'para retail, agencia y clientes propios en Chile y Perú',
    cierre: 'Experiencia con equipos de Marketing, Contenidos y Comercial, cuidando la consistencia de marca en cada canal.'
  },
  experiencia: [
    { cargo: 'Diseñadora de Marketing', lugar: 'Ripley', periodo: '2025', min: 4, max: 6, puntos: [
      { x: 'Diseñé, planifiqué y ejecuté campañas digitales y offline en Chile y Perú: Ripley Beauty, Día del Niño, Navidad, CyberDay y Días R.', t: ['campanas', 'retail', 'digital'], base: 5 },
      { x: 'Creé piezas gráficas y audiovisuales para eventos corporativos y promocionales: módulos, floorgraphics, merchandising e impresos.', t: ['eventos', 'pdv', 'impresos', 'merch', 'audiovisual', 'granformato'], base: 4 },
      { x: 'Adapté cada campaña a tiendas, e-commerce y redes sociales, manteniendo la consistencia visual en cada punto de contacto.', t: ['adaptacion', 'ecommerce', 'redes', 'consistencia', 'pdv'], base: 4 },
      { x: 'Trabajé con Marketing, Contenidos y Comercial en el proceso creativo y di seguimiento a las métricas de desempeño de cada campaña.', t: ['equipos', 'metricas'], base: 3 },
      { x: 'Día del Niño: diseñé el espacio y su gráfica, definí la paleta para todos los proveedores y preparé impresos y merchandising.', t: ['eventos', 'proveedores', 'impresos', 'merch', 'arte', 'granformato'], base: 2 },
      { x: 'Campeones Sin Límites: diseñé las piezas del evento en el Estadio Nacional, cerré originales y adapté la campaña a Metro.', t: ['eventos', 'originales', 'granformato', 'campanas', 'viapublica'], base: 2 },
      { x: 'Ventas Privadas: armé una grilla modular para pendón, pantalla, WhatsApp, gift card y mailing en HTML.', t: ['mailing', 'adaptacion', 'pdv', 'html', 'diagramacion', 'digital'], base: 1 },
      { x: 'New Romantic: propuse la tipografía y la dirección de arte, e hice el retoque fotográfico de la campaña de moda.', t: ['arte', 'retoque', 'moda', 'campanas'], base: 1 },
      { x: 'Me fascinan las sandalias: diseñé y animé el video de temporada para pantallas digitales de Metro.', t: ['motion', 'video', 'viapublica', 'audiovisual', 'moda'], base: 1 },
      { x: 'Toys"R"Us: sobre el concepto de la agencia ODN, hice invitaciones, piezas de inauguración, punto de venta, gift cards y animaciones.', t: ['pdv', 'motion', 'lanzamientos', 'merch', 'agencias'], base: 1 },
      { x: 'Fiestas Patrias: ilustré un set de íconos y lo apliqué a gift cards, tramas y redes sociales.', t: ['ilustracion', 'redes'], base: 0 },
      { x: 'Punto de venta: diseñé señalética, stickers y módulos para activaciones con marcas.', t: ['senaletica', 'pdv', 'btl', 'granformato'], base: 0 }
    ] },
    { cargo: 'Diseñadora Independiente', lugar: 'Freelance', periodo: '2022 – actualidad', min: 4, max: 5, puntos: [
      { x: 'Muralia: identidad y manual de marca, carruseles, catálogo de stories y sitio web.', t: ['branding', 'manual', 'redes', 'web'], base: 5 },
      { x: 'Neorigen: manual de marca, redes, sitio web y una plataforma de cronograma de contenidos para su equipo de marketing.', t: ['manual', 'redes', 'web', 'contenidos', 'uiux', 'branding'], base: 5 },
      { x: 'Skintec: manuales de marca y un cotizador.', t: ['manual', 'branding'], base: 3 },
      { x: 'De Cosecha: gráfica de tótem y letreros, con mockups propios.', t: ['senaletica', 'pdv', 'granformato'], base: 3 },
      { x: 'Biblioteca gráfica para Muralia: 124 vectores y 52 fondos con una misma regla de dibujo.', t: ['ilustracion', 'sistema', 'branding'], base: 0 },
      { x: 'Reels, historias y carruseles informativos para el Instagram de Neorigen.', t: ['redes', 'video', 'contenidos', 'audiovisual'], base: 0 }
    ] },
    { cargo: 'Diseñadora Principal', lugar: 'Agencia Lupa BTL', periodo: '2022 – 2023', min: 2, max: 3, puntos: [
      { x: 'Lideré propuestas de diseño para clientes del área de capital humano, varios en paralelo.', t: ['multiproyecto', 'agencias', 'liderazgo'], base: 4 },
      { x: 'Diseñé esquemas de espacios y vestuario para eventos corporativos.', t: ['eventos', 'btl'], base: 4 },
      { x: 'Gestioné las redes sociales de la marca como Community Manager.', t: ['community', 'contenidos'], base: 3 }
    ] },
    { cargo: 'Diseñadora Complementaria', lugar: 'Fundación Banco de Ropa', periodo: '2022 – 2023', min: 1, max: 1, puntos: [
      { x: 'Desarrollé propuestas para un uso más eficiente de los recursos de la fundación, considerando las necesidades de usuarios y trabajadores.', t: ['sustentabilidad', 'moda'], base: 2 }
    ] }
  ],
  otras: [
    'Ayudante en la Escuela de Diseño UC: Ideación y Formalización del Diseño, Psicología para el Diseño, Diseño y Economía Circular, entre otros cursos (2020 – 2024).',
    'Delegada de generación (2022) y tesorera de centros de estudiantes (2016 – 2022).'
  ],
  educacion: [
    { q: 'Diseñadora Integral, Diseño Gráfico y Branding', d: 'Pontificia Universidad Católica de Chile', a: '2019 – 2024' },
    { q: 'Diplomado en Branding y Valor de Marca', d: 'PUC', a: '2023' },
    { q: 'Certificado Académico en Innovación', d: 'PUC Ingeniería', a: '2024' },
    { q: 'Marketing con Redes Sociales', d: 'Tec de Monterrey', a: '2024' },
    { q: 'UI/UX Design', d: 'CalArts', a: '2024' },
    { q: 'Colegio Dunalastair, bilingüe, Bachillerato Internacional (IB)', d: '', a: '2005 – 2018' }
  ],
  habilidades: [
    { x: 'Dirección de arte de campañas', t: ['arte', 'campanas'] },
    { x: 'Identidad visual y manuales de marca', t: ['branding', 'manual'] },
    { x: 'Diseño para punto de venta y eventos', t: ['pdv', 'eventos'] },
    { x: 'Adaptación multicanal de campañas', t: ['adaptacion'] },
    { x: 'Originales para impresión', t: ['originales', 'impresos'] },
    { x: 'Edición de video y motion graphics', t: ['video', 'motion'] },
    { x: 'Ilustración', t: ['ilustracion'] },
    { x: 'Diseño web', t: ['web'] }
  ],
  programas: [
    { x: 'Photoshop', t: 'ps' }, { x: 'Illustrator', t: 'ai' }, { x: 'InDesign', t: 'id' },
    { x: 'Premiere Pro', t: 'pr' }, { x: 'After Effects', t: 'ae' }, { x: 'Final Cut Pro', t: 'fc' }, { x: 'Lightroom', t: 'lr' },
    { x: 'Figma', t: 'figma' }, { x: 'Procreate', t: 'procreate' }, { x: 'Miro', t: 'miro' }, { x: 'HTML', t: 'html' }, { x: 'Microsoft Office', t: 'office' },
    { x: 'Claude', t: 'ia' }, { x: 'ChatGPT', t: 'ia' }, { x: 'Midjourney', t: 'ia' }, { x: 'Adobe Firefly', t: 'ia' }
  ],
  idiomas: 'Español nativo · Inglés avanzado',

  /* Perfil de búsqueda de empleo (molin.cl/generador). Lo que más pesa es el nombre del cargo;
     después, los temas del CV que aparecen en el aviso; idiomas y habilidades blandas casi no cuentan.
     Los patrones se comparan sin tildes ni mayúsculas y sin "(a)" ni "/a". */
  busqueda: {
    terminos: ['Diseñador gráfico', 'Director de arte', 'Diseñador publicitario', 'Graphic designer'],
    lugar: 'Santiago',
    /* Familias de cargo: [patrón, puntos, nombre]. Gana la primera que calce. */
    cargos: [
      ['dise\\w* (industrial|de interiores?|interiorista|textil|de vestuario|de moda|mecanic|estructural|electric|instruccional|de software|de calzado|de joyas|de mobiliario|de planos|cad\\b|paisaj|de iluminacion|de procesos|de servicios? financ)|arquitect|ingenier|programador|desarrollador|developer|vendedor|cajer|conductor|bodeguer|operari|tecnico en|enfermer|contador|abogad|profesor|docente', 0, 'Otro tipo de cargo'],
      ['dise\\w* grafic|diseno grafico|graphic design|grafic[oa] publicitari|dise\\w* publicitari|director\\w* (de )?arte|art director|direccion de arte|dise\\w* (de )?marketing|dise\\w* (de )?(la )?marca|brand design|dise\\w* visual|visual design|dise\\w* (de )?retail|dise\\w* creativ|creativ\\w* grafic', 60, 'Diseño gráfico o dirección de arte'],
      ['dise\\w* (de )?(e-?commerce|digital|contenidos?|redes|rrss|social media|web)|content design|digital design|web design', 50, 'Diseño digital o de contenido'],
      ['dise\\w* (audiovisual|multimedia)|motion|ilustrador|dise\\w* editorial|packaging|dise\\w* de empaques', 40, 'Diseño audiovisual, ilustración o editorial'],
      ['\\bux\\b|\\bui\\b|ux/ui|ui/ux|product design|dise\\w* de producto|dise\\w* de experiencia|dise\\w* de interfaz', 20, 'UX/UI o producto digital'],
      ['dise[nñ]ad\\w*|designer|diseno', 35, 'Diseño, sin especificar'],
      ['community manager|creador\\w* de contenido|content creator|marketing', 10, 'Marketing o redes, sin diseño']
    ],
    /* Ajustes por palabras del cargo: [patrón, puntos, motivo]. */
    ajustes: [
      ['practica|practicante|pasantia|trainee|intern\\b|alumn', -45, 'Práctica'],
      ['\\b(staff|principal)\\b', -12, 'Cargo muy senior'],
      ['\\b(jefe|jefa|gerente|head of|lead|lider|coordinador\\w*)\\b', -10, 'Jefatura'],
      ['\\b(senior|sr\\.?)\\b|ssr', -3, 'Senior'],
      ['community manager|\\bcm\\b', -8, 'Incluye community manager'],
      ['\\b(part[- ]?time|media jornada|freelance|por proyecto|honorarios)\\b', -5, 'Jornada parcial o por proyecto']
    ],
    /* Peso de cada tema del CV si aparece en el aviso. Lo que no está aquí vale 1; idiomas valen 0. */
    pesoTemas: { campanas: 3, retail: 3, pdv: 3, eventos: 3, branding: 3, arte: 3, adaptacion: 3, impresos: 2, originales: 2, granformato: 2, ecommerce: 2, redes: 2, manual: 2, motion: 2, video: 2, ps: 2, ai: 2, id: 2, adobe: 2, ingles: 0 },
    santiago: 'metropolitana|santiago|\\brm\\b|providencia|las condes|vitacura|nunoa|lo barnechea|maipu|la florida|pudahuel|quilicura|huechuraba|colina|lampa|san bernardo|puente alto|recoleta|independencia|estacion central|cerrillos|renca|conchali|macul|penalolen|la reina|san miguel|la cisterna|el bosque|quinta normal|lo prado|cerro navia|san joaquin|pedro aguirre cerda|lo espejo|la granja|la pintana|san ramon|padre hurtado|penaflor|talagante|buin|paine|melipilla|calera de tango|pirque|san jose de maipo|tiltil|isla de maipo|curacavi|remot|teletrabajo|home office|hibrid'
  },

  /* Temas que Javi puede respaldar. v: "cómo lo escribe el aviso" => cómo queda en el CV.
     area: cómo se nombra en el resumen. tipo: programa | area. De dónde sale el respaldo: r. */
  temas: {
    ps: { tipo: 'programa', v: { 'photoshop': 'Photoshop' } },
    ai: { tipo: 'programa', v: { 'illustrator': 'Illustrator', 'ilustrator': 'Illustrator' } },
    id: { tipo: 'programa', v: { 'indesign': 'InDesign', 'in design': 'InDesign' } },
    adobe: { tipo: 'programa', r: 'Photoshop, Illustrator e InDesign', v: { 'adobe creative cloud': 'Adobe Creative Cloud', 'creative cloud': 'Adobe Creative Cloud', 'adobe creative suite': 'Adobe Creative Suite', 'creative suite': 'Adobe Creative Suite', 'suite adobe': 'Suite Adobe', 'adobe suite': 'Adobe Suite', 'suite de adobe': 'Suite de Adobe', 'paquete adobe': 'Suite Adobe', 'programas adobe': 'Suite Adobe', 'herramientas adobe': 'Suite Adobe', 'adobe cc': 'Adobe CC' } },
    pr: { tipo: 'programa', v: { 'premiere pro': 'Premiere Pro', 'premiere': 'Premiere Pro' } },
    ae: { tipo: 'programa', v: { 'after effects': 'After Effects', 'after effect': 'After Effects', 'aftereffects': 'After Effects' } },
    fc: { tipo: 'programa', v: { 'final cut': 'Final Cut Pro' } },
    lr: { tipo: 'programa', v: { 'lightroom': 'Lightroom' } },
    figma: { tipo: 'programa', v: { 'figma': 'Figma' } },
    procreate: { tipo: 'programa', v: { 'procreate': 'Procreate' } },
    miro: { tipo: 'programa', v: { 'miro': 'Miro' } },
    html: { tipo: 'programa', v: { 'html': 'HTML', 'html5': 'HTML' } },
    office: { tipo: 'programa', v: { 'microsoft office': 'Microsoft Office', 'ms office': 'Microsoft Office', 'office': 'Microsoft Office', 'powerpoint': 'Microsoft Office (PowerPoint)', 'excel': 'Microsoft Office (Excel)' } },
    ia: { tipo: 'programa', r: 'Claude, ChatGPT, Midjourney y Firefly', v: { 'inteligencia artificial': 'Inteligencia artificial', 'ia generativa': 'IA generativa', 'herramientas de ia': 'Herramientas de IA', 'generative ai': 'IA generativa', 'ai tools': 'Herramientas de IA', 'midjourney': 'Midjourney', 'firefly': 'Adobe Firefly', 'chatgpt': 'ChatGPT', 'ia': 'IA' } },

    campanas: { area: 'campañas', v: { 'campanas publicitarias': 'Campañas publicitarias', 'campanas comerciales': 'Campañas comerciales', 'campanas de marketing': 'Campañas de marketing', 'campanas digitales': 'Campañas digitales', 'campanas': 'Campañas', 'campana': 'Campañas', 'campaigns': 'Campañas', 'campaign': 'Campañas' } },
    retail: { area: 'retail', v: { 'retail': 'Retail', 'multitienda': 'Retail', 'multitiendas': 'Retail', 'tiendas por departamento': 'Retail' } },
    ecommerce: { area: 'e-commerce', v: { 'e-commerce': 'E-commerce', 'ecommerce': 'E-commerce', 'e commerce': 'E-commerce', 'comercio electronico': 'E-commerce', 'tienda online': 'E-commerce', 'banners': 'Banners y piezas para e-commerce', 'banner': 'Banners y piezas para e-commerce' } },
    redes: { area: 'redes sociales', v: { 'redes sociales': 'Redes sociales', 'rrss': 'Redes sociales (RRSS)', 'social media': 'Social media', 'instagram': 'Redes sociales (Instagram)', 'carruseles': 'Carruseles', 'stories': 'Stories' } },
    digital: { area: 'piezas digitales', v: { 'piezas digitales': 'Piezas digitales', 'medios digitales': 'Medios digitales', 'canales digitales': 'Canales digitales', 'plataformas digitales': 'Plataformas digitales', 'diseno digital': 'Diseño digital', 'digital design': 'Diseño digital', 'formatos digitales': 'Formatos digitales', 'contenido digital': 'Contenido digital' } },
    mailing: { area: 'mailing', v: { 'email marketing': 'Email marketing', 'e-mail marketing': 'Email marketing', 'mailing': 'Mailing', 'mailings': 'Mailing', 'newsletter': 'Mailing', 'newsletters': 'Mailing' } },
    pdv: { area: 'punto de venta', v: { 'punto de venta': 'Punto de venta', 'puntos de venta': 'Puntos de venta', 'material pop': 'Material POP', 'materiales pop': 'Material POP', 'piezas pop': 'Material POP', 'pop': 'Material POP', 'pdv': 'Punto de venta (PDV)', 'plv': 'Punto de venta (PLV)', 'point of sale': 'Punto de venta', 'in-store': 'Piezas para tienda' } },
    eventos: { area: 'eventos', v: { 'eventos corporativos': 'Eventos corporativos', 'eventos': 'Eventos', 'evento': 'Eventos', 'events': 'Eventos' } },
    btl: { area: 'activaciones', v: { 'btl': 'BTL', 'activaciones': 'Activaciones', 'activaciones de marca': 'Activaciones de marca' } },
    agencias: { v: { 'agencia': 'Experiencia en agencia', 'agencias': 'Trabajo con agencias', 'agency': 'Experiencia en agencia' } },
    branding: { area: 'branding', v: { 'branding': 'Branding', 'identidad visual': 'Identidad visual', 'identidad de marca': 'Identidad de marca', 'identidad corporativa': 'Identidad corporativa', 'imagen corporativa': 'Imagen corporativa', 'identidad grafica': 'Identidad gráfica', 'brand identity': 'Identidad de marca', 'visual identity': 'Identidad visual', 'construccion de marca': 'Construcción de marca' } },
    manual: { area: 'manuales de marca', v: { 'manual de marca': 'Manuales de marca', 'manuales de marca': 'Manuales de marca', 'brandbook': 'Manuales de marca (brandbook)', 'brand book': 'Manuales de marca (brandbook)', 'brand guidelines': 'Manuales de marca', 'guias de marca': 'Guías de marca', 'guia de marca': 'Guías de marca' } },
    consistencia: { v: { 'consistencia visual': 'Consistencia visual', 'coherencia visual': 'Coherencia visual', 'consistencia de marca': 'Consistencia de marca', 'coherencia de marca': 'Coherencia de marca', 'lineamientos de marca': 'Lineamientos de marca', 'lineamientos graficos': 'Lineamientos gráficos', 'brand consistency': 'Consistencia de marca' } },
    arte: { area: 'dirección de arte', v: { 'direccion de arte': 'Dirección de arte', 'art direction': 'Dirección de arte', 'key visual': 'Key visuals', 'key visuals': 'Key visuals', 'kv': 'Key visuals (KV)', 'conceptos creativos': 'Conceptos creativos', 'concepto creativo': 'Conceptos creativos', 'conceptualizacion': 'Conceptualización' } },
    adaptacion: { v: { 'adaptaciones': 'Adaptación a formatos', 'adaptacion': 'Adaptación a formatos', 'adaptar': 'Adaptación a formatos', 'bajadas': 'Bajadas de campaña', 'bajada': 'Bajadas de campaña', 'distintos formatos': 'Adaptación a distintos formatos', 'multiformato': 'Piezas multiformato', 'multicanal': 'Adaptación multicanal', 'omnicanal': 'Adaptación multicanal' } },
    impresos: { area: 'impresos', v: { 'material impreso': 'Material impreso', 'piezas impresas': 'Piezas impresas', 'impresos': 'Impresos', 'impresion': 'Impresión', 'imprenta': 'Trabajo para imprenta', 'print': 'Impresos', 'folletos': 'Impresos' } },
    originales: { v: { 'originales': 'Originales para impresión', 'artes finales': 'Artes finales', 'arte final': 'Artes finales', 'pre prensa': 'Preprensa', 'preprensa': 'Preprensa', 'pre-prensa': 'Preprensa', 'final art': 'Artes finales' } },
    granformato: { area: 'gran formato', v: { 'gran formato': 'Gran formato', 'gigantografias': 'Gran formato', 'gigantografia': 'Gran formato', 'pendones': 'Pendones y gran formato', 'large format': 'Gran formato' } },
    viapublica: { v: { 'via publica': 'Vía pública', 'ooh': 'Vía pública (OOH)', 'paneles': 'Vía pública' } },
    senaletica: { v: { 'senaletica': 'Señalética', 'senaleticas': 'Señalética', 'signage': 'Señalética' } },
    merch: { v: { 'merchandising': 'Merchandising', 'merch': 'Merchandising' } },
    motion: { area: 'motion graphics', v: { 'motion graphics': 'Motion graphics', 'motion graphic': 'Motion graphics', 'motion design': 'Motion graphics', 'motion': 'Motion graphics', 'animacion': 'Animación', 'animaciones': 'Animación', 'gif': 'Animación (GIF)', 'animation': 'Animación' } },
    video: { area: 'edición de video', v: { 'edicion de video': 'Edición de video', 'edicion de videos': 'Edición de video', 'edicion audiovisual': 'Edición audiovisual', 'video editing': 'Edición de video', 'videos': 'Edición de video', 'video': 'Edición de video', 'reels': 'Reels' } },
    audiovisual: { v: { 'audiovisual': 'Piezas audiovisuales', 'audiovisuales': 'Piezas audiovisuales' } },
    retoque: { v: { 'retoque fotografico': 'Retoque fotográfico', 'retoque digital': 'Retoque digital', 'retoque': 'Retoque fotográfico', 'fotomontaje': 'Fotomontaje', 'photo retouching': 'Retoque fotográfico' } },
    ilustracion: { area: 'ilustración', v: { 'ilustracion': 'Ilustración', 'ilustraciones': 'Ilustración', 'illustration': 'Ilustración', 'iconografia': 'Iconografía' } },
    diagramacion: { v: { 'diagramacion': 'Diagramación', 'maquetacion': 'Maquetación', 'layout': 'Diagramación' } },
    web: { area: 'diseño web', v: { 'diseno web': 'Diseño web', 'sitio web': 'Sitios web', 'sitios web': 'Sitios web', 'web design': 'Diseño web', 'landing': 'Diseño web', 'landing page': 'Diseño web', 'landing pages': 'Diseño web', 'paginas web': 'Diseño web', 'pagina web': 'Diseño web', 'website': 'Diseño web', 'web': 'Diseño web' } },
    uiux: { r: 'el curso UI/UX Design de CalArts', v: { 'ui/ux': 'UI/UX', 'ux/ui': 'UX/UI', 'ui': 'UI', 'ux': 'UX', 'diseno de interfaces': 'UI', 'experiencia de usuario': 'UX' } },
    contenidos: { area: 'contenidos', v: { 'creacion de contenido': 'Creación de contenido', 'creacion de contenidos': 'Creación de contenidos', 'contenido grafico': 'Contenido gráfico', 'contenidos graficos': 'Contenidos gráficos', 'contenido visual': 'Contenido visual', 'content creation': 'Creación de contenido', 'calendario de contenidos': 'Calendario de contenidos', 'parrilla de contenidos': 'Calendario de contenidos' } },
    community: { v: { 'community manager': 'Community Manager', 'community management': 'Community Manager' } },
    marketing: { r: 'tu cargo en Ripley y el curso del Tec de Monterrey', v: { 'marketing digital': 'Marketing digital', 'equipo de marketing': 'Trabajo con equipos de Marketing', 'area de marketing': 'Trabajo con equipos de Marketing', 'marketing': 'Marketing' } },
    metricas: { v: { 'metricas': 'Seguimiento de métricas', 'kpi': 'Seguimiento de métricas (KPI)', 'kpis': 'Seguimiento de métricas (KPI)', 'metrics': 'Seguimiento de métricas' } },
    equipos: { v: { 'equipos multidisciplinarios': 'Trabajo con equipos multidisciplinarios', 'equipo multidisciplinario': 'Trabajo con equipos multidisciplinarios', 'areas comerciales': 'Trabajo con el área Comercial', 'area comercial': 'Trabajo con el área Comercial', 'trabajo colaborativo': 'Trabajo colaborativo', 'trabajo en equipo': 'Trabajo en equipo', 'cross-functional': 'Trabajo con equipos multidisciplinarios' } },
    multiproyecto: { v: { 'multiples proyectos': 'Gestión de múltiples proyectos', 'varios proyectos': 'Gestión de varios proyectos', 'proyectos simultaneos': 'Gestión de proyectos simultáneos', 'proyectos en paralelo': 'Gestión de proyectos en paralelo', 'multiple projects': 'Gestión de múltiples proyectos' } },
    liderazgo: { r: '"Lideré propuestas de diseño" en Lupa BTL', v: { 'liderar proyectos': 'Liderazgo de propuestas de diseño' } },
    proveedores: { v: { 'proveedores': 'Coordinación con proveedores', 'proveedor': 'Coordinación con proveedores', 'vendors': 'Coordinación con proveedores' } },
    lanzamientos: { v: { 'lanzamientos': 'Lanzamientos', 'lanzamiento': 'Lanzamientos' } },
    moda: { area: 'moda', v: { 'moda': 'Moda', 'vestuario': 'Moda y vestuario', 'fashion': 'Moda' } },
    sistema: { v: { 'sistema grafico': 'Sistemas gráficos', 'sistemas graficos': 'Sistemas gráficos', 'sistema visual': 'Sistemas gráficos' } },
    sustentabilidad: { v: { 'economia circular': 'Economía circular', 'sustentabilidad': 'Sustentabilidad', 'sostenibilidad': 'Sostenibilidad' } },
    innovacion: { r: 'el Certificado Académico en Innovación', v: { 'innovacion': 'Innovación' } },
    ingles: { r: 'inglés avanzado', v: { 'ingles': 'Inglés avanzado', 'english': 'Inglés avanzado', 'bilingue': 'Inglés avanzado' } }
  },

  /* Cosas que suelen pedir los avisos y que NO están en la base. Solo se avisan; nunca pasan al CV. */
  faltantes: {
    'canva': 'Canva', 'capcut': 'CapCut', 'sketch': 'Sketch', 'adobe xd': 'Adobe XD', 'xd': 'Adobe XD', 'coreldraw': 'CorelDRAW', 'corel draw': 'CorelDRAW', 'corel': 'CorelDRAW', 'cinema 4d': 'Cinema 4D', 'blender': 'Blender', 'sketchup': 'SketchUp', 'autocad': 'AutoCAD', 'rhino': 'Rhino', '3ds max': '3ds Max', 'keyshot': 'KeyShot', '3d': 'Modelado o render 3D', 'davinci': 'DaVinci Resolve', 'audition': 'Adobe Audition',
    'css': 'CSS', 'javascript': 'JavaScript', 'react': 'React', 'wordpress': 'WordPress', 'shopify': 'Shopify', 'vtex': 'VTEX', 'webflow': 'Webflow', 'wix': 'Wix', 'magento': 'Magento', 'salesforce': 'Salesforce', 'mailchimp': 'Mailchimp', 'hubspot': 'HubSpot', 'sap': 'SAP', 'power bi': 'Power BI', 'jira': 'Jira', 'trello': 'Trello', 'asana': 'Asana', 'notion': 'Notion', 'monday': 'Monday',
    'seo': 'SEO', 'google ads': 'Google Ads', 'meta ads': 'Meta Ads', 'google analytics': 'Google Analytics', 'performance': 'Performance', 'copywriting': 'Copywriting', 'redaccion': 'Redacción',
    'packaging': 'Packaging', 'envases': 'Envases', 'trade marketing': 'Trade marketing', 'visual merchandising': 'Visual merchandising', 'vitrinas': 'Vitrinas', 'vitrinismo': 'Vitrinismo', 'diseno textil': 'Diseño textil', 'estampados': 'Estampados', 'diseno industrial': 'Diseño industrial', 'diseno editorial': 'Diseño editorial', 'design system': 'Design systems', 'design systems': 'Design systems', 'prototipado': 'Prototipado', 'prototipos': 'Prototipado', 'wireframes': 'Wireframes', 'user research': 'Investigación de usuarios', 'fotografia': 'Fotografía', 'storyboard': 'Storyboard', 'presentaciones': 'Presentaciones', 'licencia de conducir': 'Licencia de conducir', 'portugues': 'Portugués', 'presupuesto': 'Manejo de presupuesto', 'presupuestos': 'Manejo de presupuesto', 'jefatura': 'Jefatura', 'equipo a cargo': 'Personas a cargo', 'personas a cargo': 'Personas a cargo'
  },
  blandas: { 'proactividad': 'Proactividad', 'proactiva': 'Proactividad', 'proactivo': 'Proactividad', 'creatividad': 'Creatividad', 'creativa': 'Creatividad', 'creativo': 'Creatividad', 'organizada': 'Organización', 'organizado': 'Organización', 'organizacion': 'Organización', 'autonomia': 'Autonomía', 'atencion al detalle': 'Atención al detalle', 'attention to detail': 'Atención al detalle', 'trabajo bajo presion': 'Trabajo bajo presión', 'plazos': 'Cumplimiento de plazos', 'deadlines': 'Cumplimiento de plazos', 'comunicacion efectiva': 'Comunicación', 'flexibilidad': 'Flexibilidad', 'adaptabilidad': 'Adaptabilidad', 'resolucion de problemas': 'Resolución de problemas', 'responsabilidad': 'Responsabilidad' }
};
