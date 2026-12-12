// Andemar · Figma (archivo ZmtPUfdPKCLSRd24TYFE8q) — pantallas que ya están en código y faltan en Figma (2026-12-12)
//
// Dibuja tres secciones nuevas debajo de las que ya existen en la página principal:
//   5 · App · Ofertas y verificación  → 18 Inicio con ofertas, 19 Detalle con oferta, 20 Reservar con oferta y código,
//                                        21 Activar verificación en 2 pasos, 22 Escribir el código
//   6 · Web · Ofertas                 → W8 Inicio · sección Ofertas, W9 Detalle · reserva con oferta y código
//   7 · Web · Administración          → W10 Ofertas, W11 Comisiones, W12 Equipo, W13 Registro,
//                                        W14 Verificación en 2 pasos, W15 Panel de vendedor · comisiones pagadas
//
// Cómo correrlo: abre el archivo en Figma → menú Plugins → "Scripter" → pega TODO este archivo → Run (▶).
// - Córrelo UNA sola vez. Si ya existe la sección "5 · App · Ofertas y verificación", no hace nada.
// - Antes de dibujar revisa que existan los componentes, colores y estilos de texto que usa.
//   Si falta algo, se detiene con la lista de lo que falta y no dibuja nada: copia ese mensaje y pásaselo a Claude.
// - Usa solo las variables de color y radio (colección Andemar) y los estilos de texto del archivo.
(async () => {
  // ================= 0. Revisión previa (no dibuja nada) =================
  const page = await figma.getNodeByIdAsync('0:1');
  if (!page) throw new Error('No encontré la página principal (id 0:1). ¿Es el archivo de Andemar?');
  await figma.setCurrentPageAsync(page);
  if (page.children.some((n) => n.name === '5 · App · Ofertas y verificación')) {
    figma.notify('Este script ya se había corrido: la sección "5 · App · Ofertas y verificación" ya existe.');
    return;
  }

  const problems = [];

  const FONTS = [['Fraunces', 'SemiBold'], ['Inter', 'Regular'], ['Inter', 'Medium'], ['Inter', 'Semi Bold'], ['Inter', 'Bold']];
  for (const [family, style] of FONTS) {
    try { await figma.loadFontAsync({ family, style }); } catch (e) { problems.push(`Fuente ${family} ${style}`); }
  }

  const vars = {};
  for (const v of await figma.variables.getLocalVariablesAsync()) vars[v.name] = v;
  const COLORS = ['surface-100', 'surface-200', 'ink', 'muted', 'brand', 'brand-dark', 'accent', 'accent-gold', 'sand', 'faint',
    'brand-tint', 'gold-tint', 'coral-tint', 'coral-ink', 'coral-deep', 'gold-light', 'mist', 'gold-ink'];
  for (const c of COLORS) if (!vars['color/' + c]) problems.push(`Variable color/${c}`);
  for (const r of ['sm', 'md', 'lg']) if (!vars['radius/' + r]) problems.push(`Variable radius/${r}`);

  const styles = await figma.getLocalTextStylesAsync();
  const STYLE_NAMES = ['Display/H1', 'Display/H2', 'Display/Título', 'Display/Cabecera app', 'Texto/Cuerpo', 'Texto/Pequeño',
    'Texto/Etiqueta', 'Texto/Meta', 'Texto/Antetítulo', 'Texto/Precio', 'Texto/Título tarjeta'];
  for (const n of STYLE_NAMES) {
    const s = styles.find((x) => x.name === n);
    if (!s) problems.push(`Estilo de texto ${n}`);
    else { try { await figma.loadFontAsync(s.fontName); } catch (e) { problems.push(`Fuente del estilo ${n}`); } }
  }

  // Componentes del lienzo "Guía de estilo" → "Componentes" (los mismos del script del 2026-12-08)
  const NEED = {
    statusBar: { id: '30:187' },
    header: { id: '30:181', props: ['Título'] },
    button: { id: '30:158', variants: ['Estilo=Primario, Tamaño=Grande', 'Estilo=Contorno, Tamaño=Grande'], props: ['Texto'] },
    field: { id: '30:180', variants: ['Estado=Predeterminado'], props: ['Etiqueta', 'Valor'] },
    chip: { id: '30:122', variants: ['Estado=Activo', 'Estado=Inactivo'], props: ['Texto'] },
    tab: { id: '32:427', variants: ['Rol=Viajero, Pestaña=Inicio'] },
  };
  const C = {};
  for (const [key, need] of Object.entries(NEED)) {
    const node = await figma.getNodeByIdAsync(need.id);
    if (!node || (node.type !== 'COMPONENT' && node.type !== 'COMPONENT_SET')) { problems.push(`Componente ${key} (id ${need.id})`); continue; }
    C[key] = node;
    for (const v of need.variants || []) if (!node.children.some((x) => x.name === v)) problems.push(`Variante "${v}" de ${node.name}`);
    const defs = Object.keys(node.componentPropertyDefinitions || {});
    for (const p of need.props || []) if (!defs.some((d) => d === p || d.startsWith(p + '#'))) problems.push(`Propiedad "${p}" de ${node.name}`);
  }

  if (problems.length) {
    const msg = 'No se dibujó nada. Faltan estas piezas en el archivo:\n- ' + problems.join('\n- ');
    figma.notify('Faltan piezas en el archivo: no se dibujó nada (mira la consola de Scripter).', { error: true });
    throw new Error(msg);
  }

  // ================= 1. Utilidades =================
  const HEX = { 'surface-100': '#FBF8F3', 'surface-200': '#F1E9D8', ink: '#1E2A24', muted: '#4A5A52', brand: '#0E7C90', 'brand-dark': '#1B4D3E',
    accent: '#FF6B4A', 'accent-gold': '#D9A441', sand: '#E3D7BE', faint: '#6B7872', 'brand-tint': '#E3F1F3', 'gold-tint': '#F7EBCD',
    'coral-tint': '#FFE8E0', 'coral-ink': '#C73E1D', 'coral-deep': '#A8330F', 'gold-light': '#E8C57F', mist: '#BFD3CB', 'gold-ink': '#5C3F06' };
  const WHITE = { type: 'SOLID', color: { r: 1, g: 1, b: 1 } };
  const P = (n) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', vars['color/' + n]);
  const S = (n) => styles.find((x) => x.name === n);
  const INTER = (w) => ['Inter', w];
  const FRAUNCES = ['Fraunces', 'SemiBold'];

  function rad(n, r) {
    if (typeof r === 'number') { n.cornerRadius = r; return; }
    for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(k, vars['radius/' + r]);
  }

  // Marco con auto layout. o: dir 'H'|'V', gap, pad (n | [v,h] | [t,r,b,l]), bg (color | 'white'), stroke, r, align, justify, wrap
  function box(name, o = {}) {
    const f = figma.createFrame();
    f.name = name;
    f.fills = o.bg === 'white' ? [WHITE] : o.bg ? [P(o.bg)] : [];
    f.clipsContent = Boolean(o.clip);
    if (o.dir) {
      f.layoutMode = o.dir === 'H' ? 'HORIZONTAL' : 'VERTICAL';
      f.itemSpacing = o.gap || 0;
      let p = o.pad === undefined ? [0, 0, 0, 0] : Array.isArray(o.pad) ? o.pad : [o.pad, o.pad, o.pad, o.pad];
      if (p.length === 2) p = [p[0], p[1], p[0], p[1]];
      [f.paddingTop, f.paddingRight, f.paddingBottom, f.paddingLeft] = p;
      if (o.align) f.counterAxisAlignItems = o.align;
      if (o.justify) f.primaryAxisAlignItems = o.justify;
      if (o.wrap) { f.layoutWrap = 'WRAP'; f.counterAxisSpacing = o.wrapGap === undefined ? o.gap || 0 : o.wrapGap; }
      f.layoutSizingHorizontal = 'HUG';
      f.layoutSizingVertical = 'HUG';
    }
    if (o.stroke) { f.strokes = [P(o.stroke)]; f.strokeWeight = o.sw || 1; f.strokeAlign = 'INSIDE'; }
    if (o.r !== undefined) rad(f, o.r);
    return f;
  }

  // Agrega un hijo a un marco con auto layout. w/h: número (fijo), 'fill' o 'hug'
  function add(parent, child, w, h) {
    parent.appendChild(child);
    if (w !== undefined) fit(child, 'H', w);
    if (h !== undefined) fit(child, 'V', h);
    return child;
  }
  function fit(n, axis, v) {
    const k = axis === 'H' ? 'layoutSizingHorizontal' : 'layoutSizingVertical';
    if (typeof v === 'number') {
      if (axis === 'H') n.resize(v, Math.max(1, n.height)); else n.resize(Math.max(1, n.width), v);
      n[k] = 'FIXED';
    } else n[k] = v === 'fill' ? 'FILL' : 'HUG';
    if (n.type === 'TEXT' && axis === 'H' && v !== 'hug') n.textAutoResize = 'HEIGHT';
  }

  // Texto con un estilo del archivo; o: font [familia, estilo], size, lh, ls, strike, align, name
  async function T(chars, style, color, o = {}) {
    const t = figma.createText();
    await t.setTextStyleIdAsync(S(style).id);
    t.characters = chars;
    t.fills = [P(color)];
    if (o.font) t.fontName = { family: o.font[0], style: o.font[1] };
    if (o.size) t.fontSize = o.size;
    if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
    if (o.ls !== undefined) t.letterSpacing = { unit: 'PIXELS', value: o.ls };
    if (o.strike) t.textDecoration = 'STRIKETHROUGH';
    if (o.align) t.textAlignHorizontal = o.align;
    t.name = o.name || chars.slice(0, 40);
    return t;
  }

  // Íconos lucide (trazo 2), dibujados desde su SVG
  const ICON = {
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5"/>',
    shieldCheck: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  };
  function icon(name, size, color) {
    const n = figma.createNodeFromSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${HEX[color]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`
    );
    n.name = 'Ícono · ' + name;
    return n;
  }
  function star(size) {
    const n = figma.createNodeFromSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="${HEX['accent-gold']}"/></svg>`
    );
    n.name = 'Ícono · estrella';
    return n;
  }

  const variant = (set, name) => {
    const c = set.type === 'COMPONENT_SET' ? set.children.find((v) => v.name === name) : set;
    if (!c) throw new Error('sin variante ' + name);
    return c.createInstance();
  };
  const props = (inst, obj) => {
    const p = {};
    for (const [k, v] of Object.entries(obj)) {
      const key = Object.keys(inst.componentProperties).find((x) => x === k || x.startsWith(k + '#'));
      if (key) p[key] = v;
    }
    inst.setProperties(p);
    return inst;
  };
  const tabVariant = (wanted) => C.tab.children.find((v) => v.name === wanted) || C.tab.children.find((v) => v.name === 'Rol=Viajero, Pestaña=Inicio');

  function spacer(parent, h, w = 10) {
    const s = figma.createFrame(); s.name = 'Espacio'; s.fills = []; s.resize(w, h); parent.appendChild(s); return s;
  }

  // ---------- Piezas compartidas ----------
  // Portada ilustrada de un tour (mismos colores que TourCoverIllustration)
  function cover(w, h, kind, r) {
    const f = figma.createFrame(); f.name = 'Portada · ' + kind; f.resize(w, h); f.clipsContent = true;
    const sky = { isla: 'coral-tint', playa: 'brand-tint', montana: 'surface-200' }[kind];
    f.fills = [P(sky)];
    if (r !== undefined) rad(f, r);
    const sun = figma.createEllipse(); sun.name = 'Sol'; const d = Math.round(h * 0.42); sun.resize(d, d); sun.fills = [P(kind === 'isla' ? 'accent' : 'accent-gold')];
    f.appendChild(sun); sun.x = Math.round(w * (kind === 'isla' ? 0.14 : 0.62)); sun.y = Math.round(h * 0.12);
    if (kind === 'montana') {
      const back = figma.createEllipse(); back.name = 'Montaña'; back.resize(w * 1.1, h * 0.9); back.fills = [P('mist')]; f.appendChild(back); back.x = -w * 0.3; back.y = h * 0.45;
      const front = figma.createEllipse(); front.name = 'Montaña'; front.resize(w * 1.2, h); front.fills = [P('brand-dark')]; f.appendChild(front); front.x = w * 0.1; front.y = h * 0.62;
    } else {
      if (kind === 'isla') {
        const isle = figma.createEllipse(); isle.name = 'Isla'; isle.resize(w * 0.42, h * 0.3); isle.fills = [P('brand-dark')]; f.appendChild(isle); isle.x = w * 0.45; isle.y = h * 0.5;
      }
      const sea = figma.createRectangle(); sea.name = 'Mar'; sea.resize(w, h * 0.42); sea.fills = [P('brand')]; f.appendChild(sea); sea.x = 0; sea.y = h * 0.6;
      if (kind === 'playa') { const sand = figma.createRectangle(); sand.name = 'Arena'; sand.resize(w, h * 0.12); sand.fills = [P('sand')]; f.appendChild(sand); sand.x = 0; sand.y = h * 0.88; }
    }
    return f;
  }

  async function badge360() {
    const b = box('Insignia 360°', { dir: 'H', pad: [4, 8], bg: 'accent-gold', r: 'sm', align: 'CENTER' });
    add(b, await T('360° VR', 'Texto/Etiqueta', 'ink', { size: 11, lh: 14, font: INTER('Bold') }));
    return b;
  }

  // Etiqueta coral de oferta: "Oferta −15 %"
  async function offerBadge(text, big) {
    const b = box('Etiqueta de oferta', { dir: 'H', gap: big ? 6 : 4, pad: big ? [6, 12] : [4, 8], bg: 'accent', r: big ? 'md' : 'sm', align: 'CENTER' });
    add(b, icon('tag', big ? 14 : 12, 'ink'));
    add(b, await T('Oferta ' + text, 'Texto/Etiqueta', 'ink', { size: 12, lh: 16, font: INTER('Bold') }));
    return b;
  }

  async function heartButton(size) {
    const h = box('Favorito', { dir: 'H', bg: 'white', align: 'CENTER', justify: 'CENTER' });
    h.resize(size, size); h.layoutSizingHorizontal = 'FIXED'; h.layoutSizingVertical = 'FIXED'; h.cornerRadius = size / 2;
    add(h, icon('heart', Math.round(size * 0.45), 'ink'));
    return h;
  }

  async function statusPill(text, kind) {
    const k = { ok: ['brand-tint', 'brand-dark'], gold: ['gold-tint', 'gold-ink'], bad: ['coral-tint', 'coral-deep'], off: ['surface-200', 'muted'], dark: ['brand-dark', 'surface-100'] }[kind];
    const p = box('Estado · ' + text, { dir: 'H', pad: [2, 8], bg: k[0], r: 'sm', align: 'CENTER' });
    add(p, await T(text, 'Texto/Etiqueta', k[1], { size: 12, lh: 16 }));
    return p;
  }

  // Botón tipo "píldora" del panel (pillButton en el código)
  async function pill(text, kind) {
    const k = { primary: { bg: 'brand', fg: 'surface-100' }, secondary: { bg: 'white', fg: 'brand-dark', stroke: 'brand-dark' }, danger: { bg: 'coral-tint', fg: 'coral-deep' } }[kind];
    const b = box('Botón · ' + text, { dir: 'H', pad: [8, 16], bg: k.bg, stroke: k.stroke, r: 'lg', align: 'CENTER' });
    add(b, await T(text, 'Texto/Etiqueta', k.fg, { size: 14, lh: 20, font: INTER('Semi Bold') }));
    return b;
  }

  function appButton(estilo, label, w, h = 52) {
    const b = props(variant(C.button, `Estilo=${estilo}, Tamaño=Grande`), { Texto: label });
    b.name = 'Botón · ' + label;
    return { node: b, w, h };
  }
  function addButton(parent, spec) {
    parent.appendChild(spec.node);
    if (parent.layoutMode && parent.layoutMode !== 'NONE') spec.node.layoutSizingHorizontal = 'FIXED';
    spec.node.resize(spec.w, spec.h);
    return spec.node;
  }

  const out = {};
  const bottom = Math.max(0, ...page.children.map((n) => n.y + n.height));
  // Las secciones se ubican y se ajustan a su contenido al final (fitSections)
  function newSection(name, w, h) {
    const s = figma.createSection(); s.name = name; page.appendChild(s); s.x = 0; s.y = bottom + 240; s.resizeWithoutConstraints(w, h);
    return s;
  }
  function fitSections(list) {
    let y = bottom + 240;
    for (const s of list) {
      const w = Math.max(...s.children.map((n) => n.x + n.width)) + 80;
      const h = Math.max(...s.children.map((n) => n.y + n.height)) + 80;
      s.resizeWithoutConstraints(w, h);
      s.y = y;
      y += h + 240;
    }
  }

  // ================= 2. Sección 5 · App =================
  const APP_W = 390;
  function appScreen(section, name, i, h = 844) {
    const f = figma.createFrame(); f.name = name; f.resize(APP_W, h); f.fills = [P('surface-100')]; f.clipsContent = true;
    section.appendChild(f); f.x = 80 + 470 * i; f.y = 150;
    f.appendChild(C.statusBar.createInstance());
    return f;
  }
  function appContent(f, y = 64) {
    const c = box('Contenido', { dir: 'V' }); f.appendChild(c); c.x = 24; c.y = y; c.resize(342, 10); c.layoutSizingHorizontal = 'FIXED'; c.layoutSizingVertical = 'HUG';
    return c;
  }
  function homeIndicator(f) {
    const ind = figma.createRectangle(); ind.name = 'Indicador de inicio'; ind.resize(134, 5); ind.cornerRadius = 2.5; ind.fills = [P('ink')]; f.appendChild(ind); ind.x = 128; ind.y = f.height - 13;
  }
  async function locationRow(text, size = 13) {
    const r = box('Ubicación', { dir: 'H', gap: 4, align: 'CENTER' });
    add(r, icon('mapPin', size + 1, 'muted'));
    add(r, await T(text, 'Texto/Meta', 'muted', { size, lh: size + 5 }));
    return r;
  }
  async function ratingRow(value, size = 12) {
    const r = box('Calificación', { dir: 'H', gap: 4, align: 'CENTER' });
    add(r, star(14));
    add(r, await T(value, 'Texto/Etiqueta', 'ink', { size, lh: 16 }));
    return r;
  }
  async function priceRow(oldPrice, price, priceSize, unit) {
    const r = box('Precio', { dir: 'H', gap: 8, align: 'CENTER' });
    if (oldPrice) add(r, await T(oldPrice, 'Texto/Meta', 'muted', { size: 12, lh: 16, strike: true, name: 'Precio anterior' }));
    add(r, await T(price, 'Texto/Precio', 'coral-ink', { size: priceSize, lh: priceSize + 5, font: INTER('Bold'), name: 'Precio con oferta' }));
    if (unit) add(r, await T(unit, 'Texto/Meta', 'muted', { size: 12, lh: 16 }));
    return r;
  }

  // Tarjeta compacta (lista del Inicio)
  async function compactCard(t) {
    const card = box('Tarjeta compacta · ' + t.title, { dir: 'H', gap: 12, pad: 8, bg: 'white', stroke: 'sand', r: 'md', align: 'CENTER' });
    add(card, cover(80, 80, t.kind, 12));
    const info = add(card, box('Datos', { dir: 'V', gap: 4 }), 'fill');
    add(info, await T(t.title, 'Texto/Título tarjeta', 'ink', { size: 15, lh: 20 }), 'fill');
    add(info, await locationRow(t.location, 12));
    const foot = add(info, box('Pie', { dir: 'H', justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill');
    add(foot, await ratingRow(t.rating));
    add(foot, await priceRow(t.old, t.price, 15));
    return card;
  }

  // Tarjeta destacada (primer tour del Inicio)
  async function featuredCard(t) {
    const card = box('Tarjeta destacada · ' + t.title, { dir: 'V', bg: 'white', stroke: 'sand', r: 'md', clip: true });
    const cv = add(card, cover(342, 140, t.kind), 'fill');
    const b = await badge360(); cv.appendChild(b); b.x = 13; b.y = 13;
    const h = await heartButton(36); cv.appendChild(h); h.x = 342 - 36 - 15; h.y = 13;
    if (t.offer) { const o = await offerBadge(t.offer); cv.appendChild(o); o.x = 13; o.y = 140 - 13 - 24; }
    const body = add(card, box('Contenido', { dir: 'V', gap: 4, pad: [12, 16, 14, 16] }), 'fill');
    add(body, await T(t.title, 'Display/Título', 'ink', { size: 18, lh: 24, font: FRAUNCES }), 'fill');
    add(body, await locationRow(t.location));
    spacer(body, 4);
    const foot = add(body, box('Pie', { dir: 'H', justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill');
    add(foot, await ratingRow(t.rating));
    add(foot, await priceRow(t.old, t.price, 17));
    return card;
  }

  const TOURS = {
    rosario: { title: 'Islas del Rosario', kind: 'isla', location: 'Cartagena, Bolívar', rating: '4.9', old: '$450.000', price: '$382.500', offer: '−15 %' },
    cocora: { title: 'Valle de Cocora · trekking', kind: 'montana', location: 'Salento, Quindío', rating: '4.8', old: null, price: '$95.000' },
    baru: { title: 'Playa Blanca, Barú', kind: 'playa', location: 'Barú, Bolívar', rating: '4.7', old: null, price: '$280.000' },
  };

  const s5 = newSection('5 · App · Ofertas y verificación', 80 + 470 * 5, 1260);

  // ---------- 18 · Inicio con ofertas ----------
  {
    const f = appScreen(s5, '18 · Inicio · con ofertas', 0);
    const c = appContent(f);
    add(c, await T('Hola, Camila', 'Texto/Pequeño', 'muted'));
    add(c, await T('¿A dónde viajamos hoy?', 'Display/Cabecera app', 'brand-dark'), 'fill');
    spacer(c, 16);
    const search = add(c, box('Buscar', { dir: 'H', gap: 10, pad: [0, 16], bg: 'white', stroke: 'sand', r: 'md', align: 'CENTER' }), 'fill', 48);
    add(search, icon('search', 18, 'muted'));
    add(search, await T('Buscar tours o destinos', 'Texto/Pequeño', 'faint', { size: 14, lh: 20 }));
    spacer(c, 16);
    const chips = add(c, box('Filtros', { dir: 'H', gap: 8 }));
    ['Todos', 'Playa', 'Isla', 'Montaña'].forEach((l, i) => chips.appendChild(props(variant(C.chip, i === 0 ? 'Estado=Activo' : 'Estado=Inactivo'), { Texto: l })));
    spacer(c, 20);
    add(c, await T('OFERTAS', 'Texto/Antetítulo', 'coral-ink', { size: 12, lh: 16, ls: 1.2, font: INTER('Semi Bold') }));
    spacer(c, 8);
    add(c, await compactCard(TOURS.rosario), 'fill');
    spacer(c, 16);
    add(c, await featuredCard(TOURS.rosario), 'fill');
    spacer(c, 12);
    add(c, await compactCard(TOURS.cocora), 'fill');
    const tb = tabVariant('Rol=Viajero, Pestaña=Inicio').createInstance(); f.appendChild(tb); tb.x = 0; tb.y = 760;
    out.inicioApp = f.id;
  }

  // ---------- 19 · Detalle con oferta ----------
  {
    const f = appScreen(s5, '19 · Detalle de tour · con oferta', 1);
    const cv = cover(APP_W, 300, 'isla'); f.insertChild(0, cv); cv.x = 0; cv.y = 0;
    for (const [nm, x] of [['arrowLeft', 16]]) {
      const b = box('Volver', { dir: 'H', bg: 'white', align: 'CENTER', justify: 'CENTER' }); b.resize(40, 40); b.layoutSizingHorizontal = 'FIXED'; b.layoutSizingVertical = 'FIXED'; b.cornerRadius = 20;
      add(b, icon(nm, 20, 'ink')); f.appendChild(b); b.x = x; b.y = 56;
    }
    const b3 = await badge360(); f.appendChild(b3); b3.x = 16; b3.y = 236;
    const panel = box('Contenido', { dir: 'V', gap: 0, pad: [24, 24, 120, 24], bg: 'surface-100' });
    f.appendChild(panel); panel.x = 0; panel.y = 270; panel.resize(APP_W, 10); panel.layoutSizingHorizontal = 'FIXED'; panel.layoutSizingVertical = 'HUG';
    panel.topLeftRadius = 28; panel.topRightRadius = 28;
    const meta = add(panel, box('Categoría y ubicación', { dir: 'H', gap: 8, align: 'CENTER' }));
    const cat = add(meta, box('Categoría', { dir: 'H', pad: [3, 8], bg: 'brand-tint', r: 'sm' }));
    add(cat, await T('ISLA', 'Texto/Etiqueta', 'brand-dark', { size: 11, lh: 14, font: INTER('Bold') }));
    add(meta, await locationRow('Cartagena, Bolívar'));
    spacer(panel, 12);
    const offRow = add(panel, box('Oferta', { dir: 'H', gap: 8, align: 'CENTER' }), 'fill');
    add(offRow, await offerBadge('−15 %'));
    add(offRow, await T('Temporada baja · hasta el 31 de dic', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    spacer(panel, 8);
    add(panel, await T('Islas del Rosario', 'Display/H2', 'brand-dark'), 'fill');
    spacer(panel, 8);
    const rr = add(panel, box('Calificación', { dir: 'H', gap: 6, align: 'CENTER' }));
    add(rr, await ratingRow('4.9', 13));
    add(rr, await T('· Reserva ahora, paga después', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    spacer(panel, 16);
    add(panel, await T('Un día entre islas de arena blanca y agua cristalina, con almuerzo típico frente al mar.', 'Texto/Cuerpo', 'ink', { size: 15, lh: 22 }), 'fill');
    spacer(panel, 16);
    add(panel, await T('Incluye', 'Texto/Título tarjeta', 'ink', { size: 16, lh: 22 }));
    spacer(panel, 8);
    for (const item of ['Transporte en lancha ida y vuelta', 'Guía local', 'Almuerzo típico']) {
      const row = add(panel, box('Incluye · ' + item, { dir: 'H', gap: 10, align: 'CENTER', pad: [4, 0] }));
      const dot = add(row, box('Check', { dir: 'H', bg: 'brand-tint', align: 'CENTER', justify: 'CENTER' })); dot.resize(22, 22); dot.layoutSizingHorizontal = 'FIXED'; dot.layoutSizingVertical = 'FIXED'; dot.cornerRadius = 11;
      add(dot, icon('check', 13, 'brand'));
      add(row, await T(item, 'Texto/Pequeño', 'ink', { size: 14, lh: 20 }));
    }
    // Barra inferior fija con el precio
    const bar = box('Barra de reserva', { dir: 'H', pad: [12, 24, 30, 24], bg: 'white', justify: 'SPACE_BETWEEN', align: 'CENTER' });
    bar.strokes = [P('sand')]; bar.strokeTopWeight = 1; bar.strokeBottomWeight = 0; bar.strokeLeftWeight = 0; bar.strokeRightWeight = 0;
    f.appendChild(bar); bar.resize(APP_W, 96); bar.layoutSizingHorizontal = 'FIXED'; bar.layoutSizingVertical = 'FIXED'; bar.x = 0; bar.y = 844 - 96;
    const pr = add(bar, box('Precio', { dir: 'V', gap: 0 }));
    add(pr, await T('$450.000', 'Texto/Meta', 'muted', { size: 12, lh: 16, strike: true, name: 'Precio anterior' }));
    const pi = add(pr, box('Precio con oferta', { dir: 'H', gap: 4, align: 'MAX' }));
    add(pi, await T('$382.500', 'Texto/Precio', 'coral-ink', { size: 22, lh: 27, font: INTER('Bold') }));
    add(pi, await T('/ persona', 'Texto/Meta', 'muted', { size: 12, lh: 18 }));
    addButton(bar, appButton('Primario', 'Reservar', 150));
    homeIndicator(f);
    out.detalleApp = f.id;
  }

  // ---------- 20 · Reservar con oferta y código ----------
  {
    const f = appScreen(s5, '20 · Reservar · oferta y código aplicado', 2, 1180);
    const c = appContent(f);
    add(c, props(C.header.createInstance(), { 'Título': 'Reservar' }));
    spacer(c, 20);
    const sum = add(c, box('Resumen del tour', { dir: 'H', gap: 12, pad: 8, bg: 'white', stroke: 'sand', r: 'md', align: 'CENTER' }), 'fill');
    add(sum, cover(60, 60, 'isla', 12));
    const si = add(sum, box('Datos', { dir: 'V', gap: 4 }), 'fill');
    add(si, await T('Islas del Rosario', 'Texto/Título tarjeta', 'ink', { size: 15, lh: 20 }));
    const sm = add(si, box('Meta', { dir: 'H', gap: 6, align: 'CENTER' }), 'fill');
    add(sm, await ratingRow('4.9'));
    add(sm, await T('· Bolívar', 'Texto/Meta', 'muted', { size: 12, lh: 16 }), 'fill');
    add(sm, await T('$382.500', 'Texto/Precio', 'coral-ink', { size: 13, lh: 16, font: INTER('Bold') }));
    spacer(c, 12);
    const offRow = add(c, box('Oferta', { dir: 'H', gap: 8, align: 'CENTER' }), 'fill');
    add(offRow, await offerBadge('−15 %'));
    add(offRow, await T('Temporada baja · hasta el 31 de dic', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    spacer(c, 16);
    add(c, props(variant(C.field, 'Estado=Predeterminado'), { Etiqueta: 'Nombre completo', Valor: 'Camila Rojas' }), 'fill');
    spacer(c, 16);
    add(c, props(variant(C.field, 'Estado=Predeterminado'), { Etiqueta: 'WhatsApp', Valor: '+57 300 123 4567' }), 'fill');
    spacer(c, 16);
    add(c, await T('Número de personas', 'Texto/Etiqueta', 'ink', { size: 13, lh: 18 }));
    spacer(c, 6);
    const step = add(c, box('Personas', { dir: 'H', pad: [0, 16], bg: 'white', stroke: 'sand', r: 'md', justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill', 52);
    add(step, await T('2 personas', 'Texto/Cuerpo', 'ink', { size: 16, lh: 22 }));
    const ctr = add(step, box('Contador', { dir: 'H', gap: 12, align: 'CENTER' }));
    for (const [nm, bg, col] of [['minus', 'surface-200', 'ink'], [null], ['plus', 'brand', 'surface-100']]) {
      if (!nm) { add(ctr, await T('2', 'Texto/Etiqueta', 'ink', { size: 16, lh: 20, font: INTER('Bold') })); continue; }
      const b = add(ctr, box(nm === 'minus' ? 'Restar' : 'Sumar', { dir: 'H', bg, align: 'CENTER', justify: 'CENTER' })); b.resize(32, 32); b.layoutSizingHorizontal = 'FIXED'; b.layoutSizingVertical = 'FIXED'; b.cornerRadius = 16;
      add(b, icon(nm, 16, col));
    }
    spacer(c, 8);
    const gh = add(c, box('Descuento por grupo', { dir: 'H', gap: 8, align: 'CENTER' }), 'fill');
    add(gh, icon('users', 16, 'muted'));
    add(gh, await T('Desde 6 personas: −10 % por grupo.', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    spacer(c, 16);
    add(c, props(variant(C.field, 'Estado=Predeterminado'), { Etiqueta: 'Código de referido (opcional)', Valor: 'Ej. K7M2X9QA' }), 'fill');
    spacer(c, 16);
    add(c, await T('Código promocional (opcional)', 'Texto/Etiqueta', 'ink', { size: 13, lh: 18 }));
    spacer(c, 6);
    const promo = add(c, box('Código promocional', { dir: 'H', gap: 8, align: 'CENTER' }), 'fill');
    const pin = add(promo, box('Campo', { dir: 'H', gap: 10, pad: [0, 16], bg: 'surface-100', stroke: 'sand', r: 'md', align: 'CENTER' }), 'fill', 52);
    add(pin, icon('tag', 18, 'muted'));
    add(pin, await T('VERANO20', 'Texto/Cuerpo', 'ink', { size: 16, lh: 22, ls: 1, font: INTER('Semi Bold') }));
    addButton(promo, appButton('Contorno', 'Quitar', 96));
    spacer(c, 6);
    add(c, await T('Código aplicado.', 'Texto/Meta', 'brand-dark', { size: 13, lh: 18 }));
    spacer(c, 16);
    const disc = add(c, box('Descuento aplicado', { dir: 'H', gap: 16, pad: [12, 16], bg: 'brand-tint', r: 'md', justify: 'SPACE_BETWEEN' }), 'fill');
    add(disc, await T('Código VERANO20 (−20 %)', 'Texto/Meta', 'brand-dark', { size: 13, lh: 18 }), 'fill');
    add(disc, await T('−$180.000', 'Texto/Meta', 'brand-dark', { size: 13, lh: 18, font: INTER('Semi Bold') }));
    spacer(c, 16);
    const tot = add(c, box('Total estimado', { dir: 'H', pad: [15, 16, 14, 16], bg: 'surface-200', r: 'md', justify: 'SPACE_BETWEEN', align: 'MAX' }), 'fill');
    const tl = add(tot, box('Detalle', { dir: 'V' }));
    add(tl, await T('2 personas × $450.000', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    add(tl, await T('Total estimado', 'Texto/Etiqueta', 'ink', { size: 15, lh: 19 }));
    const tr = add(tot, box('Valor', { dir: 'V', align: 'MAX' }));
    add(tr, await T('$900.000', 'Texto/Meta', 'muted', { size: 13, lh: 18, strike: true, name: 'Sin descuento' }));
    add(tr, await T('$720.000', 'Display/Título', 'brand-dark', { size: 24, lh: 30, font: FRAUNCES }));
    spacer(c, 8);
    add(c, await T('Se aplica un solo descuento: el mayor (aquí el código, 20 %, gana a la oferta del 15 %).', 'Texto/Meta', 'faint', { size: 12, lh: 16 }), 'fill');
    spacer(c, 16);
    const nt = add(c, box('Nota', { dir: 'H', gap: 8, align: 'CENTER' }), 'fill');
    add(nt, icon('message', 16, 'muted'));
    add(nt, await T('Pagas en línea con Wompi. La fecha te la confirmamos por WhatsApp.', 'Texto/Meta', 'muted', { size: 13, lh: 18 }), 'fill');
    spacer(c, 16);
    addButton(c, appButton('Primario', 'Reservar y pagar', 342));
    f.resize(APP_W, Math.max(844, c.y + c.height + 48));
    homeIndicator(f);
    out.reservarApp = f.id;
  }

  // ---------- 21 y 22 · Verificación en 2 pasos (Admin y God) ----------
  async function mfaCard(enrolling) {
    const card = box('Verificación en 2 pasos', { dir: 'V', pad: 16, bg: 'white', stroke: 'sand', r: 'md' });
    const ib = add(card, box('Ícono', { dir: 'H', bg: 'brand-tint', r: 'md', align: 'CENTER', justify: 'CENTER' })); ib.resize(48, 48); ib.layoutSizingHorizontal = 'FIXED'; ib.layoutSizingVertical = 'FIXED';
    add(ib, icon('shieldCheck', 24, 'brand'));
    spacer(card, 16);
    add(card, await T(enrolling ? 'Activa la verificación en 2 pasos' : 'Escribe tu código', 'Display/Título', 'brand-dark', { size: 22, lh: 28, font: FRAUNCES }), 'fill');
    spacer(card, 8);
    add(card, await T(enrolling
      ? 'Las cuentas Admin y God necesitan un código del celular además de la contraseña. Agrega Andemar a tu app de autenticación (Google Authenticator u otra) y escribe el código de 6 dígitos.'
      : 'Abre tu app de autenticación y escribe el código de 6 dígitos de Andemar.', 'Texto/Pequeño', 'muted', { size: 14, lh: 20 }), 'fill');
    spacer(card, 16);
    if (enrolling) {
      addButton(card, appButton('Contorno', 'Abrir en la app de autenticación', 310));
      spacer(card, 8);
      add(card, await T('O copia esta clave y agrégala a mano:', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
      spacer(card, 4);
      add(card, await T('JBSW Y3DP EHPK 3PXP', 'Texto/Etiqueta', 'ink', { size: 14, lh: 20, ls: 1, font: INTER('Semi Bold') }));
      spacer(card, 4);
      const cp = add(card, box('Copiar clave', { dir: 'H', gap: 6, align: 'CENTER', pad: [4, 0] }));
      add(cp, icon('copy', 16, 'brand'));
      add(cp, await T('Copiar clave', 'Texto/Etiqueta', 'brand', { size: 14, lh: 20, font: INTER('Semi Bold') }));
      spacer(card, 16);
    }
    add(card, props(variant(C.field, 'Estado=Predeterminado'), { Etiqueta: 'Código de 6 dígitos', Valor: '123456' }), 'fill');
    spacer(card, 16);
    addButton(card, appButton('Primario', enrolling ? 'Activar y entrar' : 'Entrar', 310));
    if (!enrolling) {
      spacer(card, 12);
      add(card, await T('¿Perdiste el celular? Pide a un God que te quite el código.', 'Texto/Meta', 'muted', { size: 13, lh: 18 }), 'fill');
    }
    return card;
  }
  for (const [i, enrolling, name] of [[3, true, '21 · Verificación en 2 pasos · activar'], [4, false, '22 · Verificación en 2 pasos · código']]) {
    const f = appScreen(s5, name, i);
    const c = appContent(f);
    add(c, props(C.header.createInstance(), { 'Título': 'Confirmar reservas' }));
    spacer(c, 20);
    add(c, await mfaCard(enrolling), 'fill');
    homeIndicator(f);
    out[enrolling ? 'mfaActivarApp' : 'mfaCodigoApp'] = f.id;
  }

  // ================= 3. Web: piezas compartidas =================
  const WEB_W = 1440;
  function webFrame(section, name, i, h, x) {
    const f = box(name, { dir: 'V', bg: 'surface-100' });
    f.clipsContent = true;
    section.appendChild(f);
    // Ancho fijo de 1440; el alto crece con el contenido (mínimo h)
    f.resize(WEB_W, h); f.layoutSizingHorizontal = 'FIXED'; f.layoutSizingVertical = 'HUG'; f.minHeight = h;
    f.x = x === undefined ? 80 + (WEB_W + 120) * i : x; f.y = 150;
    return f;
  }
  async function webNav(f, right) {
    const nav = add(f, box('Navegación', { dir: 'H', pad: [0, 120], justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill', 76);
    nav.strokes = [P('surface-200')]; nav.strokeBottomWeight = 1; nav.strokeTopWeight = 0; nav.strokeLeftWeight = 0; nav.strokeRightWeight = 0;
    const logo = add(nav, box('Logo', { dir: 'H', gap: 10, align: 'CENTER' }));
    const dot = figma.createEllipse(); dot.name = 'Isotipo'; dot.resize(30, 30); dot.fills = [P('brand-dark')]; add(logo, dot);
    add(logo, await T('Andemar', 'Display/Título', 'brand-dark', { size: 24, lh: 30, font: FRAUNCES }));
    const links = add(nav, box('Enlaces', { dir: 'H', gap: 36, align: 'CENTER' }));
    for (const l of ['Tours', 'Cómo funciona', 'Vender con Andemar']) add(links, await T(l, 'Texto/Pequeño', 'ink', { size: 14, lh: 20, font: INTER('Medium') }));
    const r = add(nav, box('Cuenta', { dir: 'H', gap: 20, align: 'CENTER' }));
    add(r, await T(right[0], 'Texto/Pequeño', 'brand-dark', { size: 14, lh: 20, font: INTER('Semi Bold') }));
    const cta = add(r, box('Botón · ' + right[1], { dir: 'H', pad: [10, 18], bg: 'brand', r: 'lg', align: 'CENTER' }));
    add(cta, await T(right[1], 'Texto/Etiqueta', 'surface-100', { size: 14, lh: 20, font: INTER('Semi Bold') }));
    return nav;
  }
  async function eyebrow(text) { return T(text, 'Texto/Antetítulo', 'coral-ink', { size: 12, lh: 16, ls: 1.6, font: INTER('Bold') }); }

  // Tarjeta de tour web (TourCard)
  async function webCard(t) {
    const card = box('Tarjeta de tour · ' + t.title, { dir: 'V', bg: 'white', stroke: 'sand', r: 'lg', clip: true });
    const cv = add(card, cover(384, 208, t.kind), 'fill');
    const b = await badge360(); cv.appendChild(b); b.x = 16; b.y = 16;
    const h = await heartButton(40); cv.appendChild(h); h.x = 384 - 40 - 16; h.y = 14;
    if (t.offer) { const o = await offerBadge(t.offer, true); cv.appendChild(o); o.x = 16; o.y = 208 - 16 - 28; }
    const body = add(card, box('Contenido', { dir: 'V', pad: [24, 24, 17, 24] }), 'fill');
    const meta = add(body, box('Categoría, ubicación y calificación', { dir: 'H', gap: 8, align: 'CENTER' }), 'fill');
    const cat = add(meta, box('Categoría', { dir: 'H', pad: [3, 8], bg: 'brand-tint', r: 'sm' }));
    add(cat, await T(t.cat, 'Texto/Etiqueta', 'brand-dark', { size: 11, lh: 14, font: INTER('Bold') }));
    add(meta, await locationRow(t.location), 'fill');
    add(meta, await ratingRow(t.rating, 13));
    spacer(body, 16);
    add(body, await T(t.title, 'Display/Título', 'ink', { size: 24, lh: 30, font: FRAUNCES }), 'fill');
    spacer(body, 6);
    add(body, await T('Transporte ida y vuelta · Guía local · Almuerzo típico', 'Texto/Pequeño', 'muted', { size: 14, lh: 21 }), 'fill');
    spacer(body, 16);
    const line = figma.createRectangle(); line.name = 'Divisor'; line.resize(336, 1); line.fills = [P('surface-200')]; add(body, line, 'fill');
    spacer(body, 17);
    const foot = add(body, box('Pie', { dir: 'H', justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill');
    const pc = add(foot, box('Precio', { dir: 'V' }));
    const lab = add(pc, box('Etiqueta', { dir: 'H', gap: 4 }));
    if (t.old) {
      add(lab, await T('Antes', 'Texto/Meta', 'muted', { size: 12, lh: 16 }));
      add(lab, await T(t.old, 'Texto/Meta', 'muted', { size: 12, lh: 16, strike: true, name: 'Precio anterior' }));
    } else add(lab, await T('Desde', 'Texto/Meta', 'muted', { size: 12, lh: 16 }));
    const pv = add(pc, box('Valor', { dir: 'H', gap: 6, align: 'MAX' }));
    add(pv, await T(t.price, 'Texto/Precio', 'coral-ink', { size: 24, lh: 28, font: INTER('Bold') }));
    add(pv, await T('por persona', 'Texto/Meta', 'muted', { size: 12, lh: 18 }));
    const go = add(foot, box('Ver tour', { dir: 'H', bg: 'brand', align: 'CENTER', justify: 'CENTER' })); go.resize(48, 48); go.layoutSizingHorizontal = 'FIXED'; go.layoutSizingVertical = 'FIXED'; go.cornerRadius = 24;
    add(go, icon('arrowRight', 22, 'surface-100'));
    return card;
  }

  // Campo de formulario web del panel: etiqueta + caja de 40
  async function panelField(label, value, o = {}) {
    const g = box('Campo · ' + label, { dir: 'V', gap: 4 });
    add(g, await T(label, 'Texto/Etiqueta', 'muted', { size: 12, lh: 16 }));
    const inp = add(g, box('Caja', { dir: 'H', gap: 8, pad: [0, 12], bg: 'white', stroke: 'sand', r: 'sm', align: 'CENTER', justify: 'SPACE_BETWEEN' }), 'fill', 40);
    add(inp, await T(value, 'Texto/Pequeño', o.placeholder ? 'faint' : 'ink', { size: 14, lh: 20, ls: o.ls }));
    if (o.icon) add(inp, icon(o.icon, 16, 'muted'));
    return g;
  }

  // Campo del formulario de reserva web: etiqueta + caja de 56 con ícono
  async function bookingField(label, value, ic, o = {}) {
    const g = box('Campo · ' + label, { dir: 'V', gap: 6 });
    add(g, await T(label, 'Texto/Etiqueta', o.labelColor || 'ink', { size: 13, lh: 18 }));
    const row = add(g, box('Fila', { dir: 'H', gap: 8, align: 'CENTER' }), 'fill');
    const inp = add(row, box('Caja', { dir: 'H', gap: 12, pad: [0, 16], bg: o.bg || 'white', stroke: o.stroke || 'sand', sw: o.sw || 1, r: 'md', align: 'CENTER' }), 'fill', 56);
    add(inp, icon(ic, 18, o.iconColor || 'faint'));
    add(inp, await T(value, 'Texto/Cuerpo', o.placeholder ? 'faint' : 'ink', { size: 16, lh: 22, ls: o.ls, font: o.bold ? INTER('Semi Bold') : undefined }));
    if (o.button) {
      const b = add(row, box('Botón · ' + o.button, { dir: 'H', pad: [0, 16], bg: 'white', stroke: 'brand', r: 'md', align: 'CENTER' }), undefined, 56);
      add(b, await T(o.button, 'Texto/Etiqueta', 'brand', { size: 14, lh: 20, font: INTER('Semi Bold') }));
    }
    return g;
  }

  // ================= 4. Sección 6 · Web · Ofertas =================
  const s6 = newSection('6 · Web · Ofertas', 80 + (WEB_W + 120) * 2, 1480);

  // ---------- W8 · Inicio · sección Ofertas ----------
  {
    const f = webFrame(s6, 'W8 · Inicio · sección Ofertas', 0, 760);
    await webNav(f, ['Iniciar sesión', 'Crear cuenta']);
    const sec = add(f, box('Sección Ofertas', { dir: 'V', pad: [64, 120, 80, 120] }), 'fill');
    add(sec, await eyebrow('OFERTAS'));
    spacer(sec, 12);
    add(sec, await T('Precios especiales por tiempo limitado', 'Display/H1', 'brand-dark'), 'fill');
    spacer(sec, 24);
    const grid = add(sec, box('Tarjetas', { dir: 'H', gap: 24 }), 'fill');
    for (const t of [
      { ...TOURS.rosario, cat: 'ISLA' },
      { title: 'Sierra Nevada', kind: 'montana', cat: 'MONTAÑA', location: 'Santa Marta, Magdalena', rating: '4.8', old: '$620.000', price: '$540.000', offer: '−$80.000' },
      { ...TOURS.baru, cat: 'PLAYA', old: '$280.000', price: '$252.000', offer: '−10 %' },
    ]) add(grid, await webCard(t), 'fill');
    out.inicioWeb = f.id;
  }

  // ---------- W9 · Detalle · tarjeta de reserva con oferta y código ----------
  {
    const f = webFrame(s6, 'W9 · Detalle de tour · reserva con oferta y código', 1, 1480);
    await webNav(f, ['Iniciar sesión', 'Crear cuenta']);
    const main = add(f, box('Contenido', { dir: 'H', gap: 48, pad: [32, 120, 80, 120] }), 'fill');
    const left = add(main, box('Columna izquierda', { dir: 'V', gap: 16 }), 'fill');
    add(left, await T('Tours  ›  Isla  ›  Islas del Rosario', 'Texto/Pequeño', 'muted', { size: 14, lh: 20 }));
    add(left, cover(720, 420, 'isla', 'lg'), 'fill');
    const offRow = add(left, box('Oferta', { dir: 'H', gap: 8, align: 'CENTER' }));
    add(offRow, await offerBadge('−15 %', true));
    add(offRow, await T('Temporada baja · hasta el 31 de dic', 'Texto/Pequeño', 'muted', { size: 14, lh: 20 }));
    add(left, await T('Islas del Rosario', 'Display/H1', 'brand-dark'), 'fill');
    add(left, await T('Un día entre islas de arena blanca y agua cristalina, con almuerzo típico frente al mar.', 'Texto/Cuerpo', 'ink'), 'fill');

    const col = add(main, box('Columna de reserva', { dir: 'V', gap: 20 }), 432);
    const card = add(col, box('Tarjeta de reserva', { dir: 'V', gap: 12, pad: [36, 32, 28, 32], bg: 'white', stroke: 'sand', r: 'lg' }), 'fill');
    const head = add(card, box('Precio', { dir: 'V', gap: 4 }), 'fill');
    const hr = add(head, box('Oferta', { dir: 'H', gap: 8, align: 'CENTER', wrap: true }), 'fill');
    add(hr, await offerBadge('−15 %', true));
    add(hr, await T('Temporada baja · hasta el 31 de dic', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    spacer(head, 8);
    const before = add(head, box('Antes', { dir: 'H', gap: 4 }));
    add(before, await T('Antes', 'Texto/Meta', 'muted', { size: 13, lh: 18, font: INTER('Medium') }));
    add(before, await T('$450.000', 'Texto/Meta', 'muted', { size: 13, lh: 18, font: INTER('Medium'), strike: true, name: 'Precio anterior' }));
    const pv = add(head, box('Valor', { dir: 'H', gap: 8, align: 'MAX' }));
    add(pv, await T('$382.500', 'Display/H1', 'coral-ink', { size: 44, lh: 44, font: FRAUNCES }));
    add(pv, await T('por persona', 'Texto/Pequeño', 'muted', { size: 14, lh: 20 }));
    spacer(card, 8);
    const div = figma.createRectangle(); div.name = 'Divisor'; div.resize(368, 1); div.fills = [P('surface-200')]; add(card, div, 'fill');
    spacer(card, 8);
    add(card, await bookingField('Nombre completo', 'Camila Rojas', 'user'), 'fill');
    add(card, await bookingField('WhatsApp', '+57 300 123 4567', 'phone', { labelColor: 'brand', stroke: 'brand', sw: 2, iconColor: 'brand' }), 'fill');
    const pg = add(card, box('Campo · Número de personas', { dir: 'V', gap: 6 }), 'fill');
    add(pg, await T('Número de personas', 'Texto/Etiqueta', 'ink', { size: 13, lh: 18 }));
    const step = add(pg, box('Personas', { dir: 'H', pad: [0, 16], bg: 'white', stroke: 'sand', r: 'md', justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill', 56);
    add(step, await T('2 personas', 'Texto/Cuerpo', 'ink'));
    const ctr = add(step, box('Contador', { dir: 'H', gap: 12, align: 'CENTER' }));
    for (const [nm, bg, colr] of [['minus', 'surface-200', 'ink'], [null], ['plus', 'brand', 'surface-100']]) {
      if (!nm) { add(ctr, await T('2', 'Texto/Etiqueta', 'ink', { size: 17, lh: 22, font: INTER('Bold') })); continue; }
      const b = add(ctr, box(nm === 'minus' ? 'Restar' : 'Sumar', { dir: 'H', bg, align: 'CENTER', justify: 'CENTER' })); b.resize(34, 34); b.layoutSizingHorizontal = 'FIXED'; b.layoutSizingVertical = 'FIXED'; b.cornerRadius = 17;
      add(b, icon(nm, 16, colr));
    }
    const gh = add(card, box('Descuento por grupo', { dir: 'H', gap: 8, align: 'CENTER' }), 'fill');
    add(gh, icon('users', 16, 'muted'));
    add(gh, await T('Desde 6 personas: −10 % por grupo.', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    add(card, await bookingField('Código de referido (opcional)', 'Ej. K7M2X9QA', 'link', { placeholder: true }), 'fill');
    const promo = add(card, await bookingField('Código promocional (opcional)', 'VERANO20', 'tag', { bg: 'surface-100', button: 'Quitar', bold: true, ls: 1 }), 'fill');
    add(promo, await T('Código aplicado.', 'Texto/Meta', 'brand-dark', { size: 13, lh: 18 }));
    const disc = add(card, box('Descuento aplicado', { dir: 'H', gap: 16, pad: [12, 16], bg: 'brand-tint', r: 'md', justify: 'SPACE_BETWEEN' }), 'fill');
    add(disc, await T('Código VERANO20 (−20 %)', 'Texto/Meta', 'brand-dark', { size: 13, lh: 18 }), 'fill');
    add(disc, await T('−$180.000', 'Texto/Meta', 'brand-dark', { size: 13, lh: 18, font: INTER('Semi Bold') }));
    const tot = add(card, box('Total estimado', { dir: 'H', pad: [16, 18], bg: 'surface-200', r: 'md', justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill');
    const tl = add(tot, box('Detalle', { dir: 'V', gap: 6 }));
    add(tl, await T('2 personas × $450.000', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    add(tl, await T('Total estimado', 'Texto/Etiqueta', 'ink', { size: 15, lh: 20 }));
    const tr = add(tot, box('Valor', { dir: 'V', align: 'MAX' }));
    add(tr, await T('$900.000', 'Texto/Meta', 'muted', { size: 13, lh: 18, strike: true, name: 'Sin descuento' }));
    add(tr, await T('$720.000', 'Display/H2', 'brand-dark', { size: 28, lh: 34, font: FRAUNCES }));
    const btn = add(card, box('Botón · Reservar y pagar', { dir: 'H', bg: 'brand', r: 'lg', align: 'CENTER', justify: 'CENTER' }), 'fill', 56);
    add(btn, await T('Reservar y pagar', 'Texto/Etiqueta', 'surface-100', { size: 16, lh: 22, font: INTER('Semi Bold') }));
    const trust = add(card, box('Nota de confianza', { dir: 'H', gap: 8, align: 'CENTER', pad: [0, 0, 0, 8] }), 'fill');
    add(trust, icon('shieldCheck', 16, 'muted'));
    add(trust, await T('Pagas en línea con Wompi. La fecha te la confirmamos por WhatsApp.', 'Texto/Meta', 'muted', { size: 12.5, lh: 18 }), 'fill');
    const help = add(col, box('Ayuda por WhatsApp', { dir: 'H', gap: 16, pad: [24, 24, 24, 26], bg: 'surface-200', r: 'lg', align: 'CENTER' }), 'fill');
    const hc = add(help, box('Ícono', { dir: 'H', bg: 'white', align: 'CENTER', justify: 'CENTER' })); hc.resize(44, 44); hc.layoutSizingHorizontal = 'FIXED'; hc.layoutSizingVertical = 'FIXED'; hc.cornerRadius = 22;
    add(hc, icon('message', 22, 'brand'));
    const ht = add(help, box('Texto', { dir: 'V', gap: 4 }), 'fill');
    add(ht, await T('¿Tienes dudas sobre este tour?', 'Texto/Etiqueta', 'ink', { size: 15, lh: 20 }));
    add(ht, await T('Escríbenos por WhatsApp y te respondemos.', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    out.detalleWeb = f.id;
  }

  // ================= 5. Sección 7 · Web · Administración =================
  const s7 = newSection('7 · Web · Administración', 80 + (WEB_W + 120) * 3, 1240 * 2 + 200);

  const TABS = ['Usuarios', 'Equipo', 'Registro', 'Reservas (2 por confirmar)', 'Comisiones', 'Ofertas', 'Catálogo tours (6)'];
  async function adminFrame(name, i, row, active, h = 1240) {
    const f = webFrame(s7, name, i, h, 80 + (WEB_W + 120) * i);
    f.y = 150 + row * (1240 + 120);
    await webNav(f, ['Panel', 'Cerrar sesión']);
    const main = add(f, box('Panel', { dir: 'V', pad: [32, 200, 64, 200] }), 'fill');
    add(main, await T('Panel de administración', 'Display/H2', 'brand-dark', { size: 28, lh: 34 }));
    spacer(main, 4);
    const who = add(main, box('Rol', { dir: 'H', gap: 4 }));
    add(who, await T('Entraste como', 'Texto/Pequeño', 'muted', { size: 14, lh: 20 }));
    add(who, await T('God', 'Texto/Pequeño', 'muted', { size: 14, lh: 20, font: INTER('Bold') }));
    add(who, await T('· usuarios, reservas y catálogo de tours', 'Texto/Pequeño', 'muted', { size: 14, lh: 20 }));
    spacer(main, 16);
    if (active) {
      const tabs = add(main, box('Pestañas', { dir: 'H', gap: 4, pad: 4, bg: 'surface-200', r: 'md' }));
      for (const t of TABS) {
        const on = t.startsWith(active);
        const b = add(tabs, box('Pestaña · ' + t, { dir: 'H', pad: [8, 16], bg: on ? 'white' : undefined, r: 'sm' }));
        add(b, await T(t, 'Texto/Etiqueta', on ? 'brand-dark' : 'muted', { size: 14, lh: 20, font: INTER('Bold') }));
      }
      spacer(main, 24);
    }
    const body = add(main, box('Contenido de la pestaña', { dir: 'V' }), 'fill');
    return { f, body };
  }
  async function sectionTitle(parent, text) { add(parent, await T(text, 'Display/H2', 'brand-dark', { size: 24, lh: 30 })); spacer(parent, 8); }
  const listCard = (name) => box(name, { dir: 'H', gap: 16, pad: [16, 20], bg: 'white', stroke: 'sand', r: 'md', justify: 'SPACE_BETWEEN', align: 'CENTER' });
  async function lines(parent, rows) {
    const col = add(parent, box('Datos', { dir: 'V', gap: 2 }), 'fill');
    for (const r of rows) {
      if (r.kind === 'head') {
        const h = add(col, box('Título', { dir: 'H', gap: 8, align: 'CENTER' }));
        add(h, await T(r.text, 'Texto/Título tarjeta', 'ink', { size: 16, lh: 22, ls: r.ls }));
        for (const p of r.pills || []) add(h, await statusPill(p[0], p[1]));
        if (r.after) add(h, await T(r.after, 'Texto/Meta', 'muted', { size: 12, lh: 16 }));
      } else add(col, await T(r.text, 'Texto/Pequeño', r.color || (r.kind === 'meta' ? 'muted' : 'ink'), { size: r.kind === 'meta' ? 13 : 14, lh: r.kind === 'meta' ? 18 : 22, font: r.bold ? INTER('Semi Bold') : undefined }), 'fill');
    }
    return col;
  }
  async function actions(parent, list) {
    const a = add(parent, box('Acciones', { dir: 'H', gap: 8, align: 'CENTER' }));
    for (const [t, k] of list) add(a, await pill(t, k));
    return a;
  }
  async function note(parent, text) {
    add(parent, await T(text, 'Texto/Pequeño', 'muted', { size: 14, lh: 20 }), 'fill');
    spacer(parent, 16);
  }

  // ---------- W10 · Ofertas ----------
  {
    const { f, body } = await adminFrame('W10 · Panel · Ofertas', 0, 0, 'Ofertas');
    await note(body, 'Al reservar se aplica un solo descuento: el mayor entre la oferta por fechas, el descuento por grupo (se configura en cada tour, en Catálogo Tours) y el código promocional. La comisión del vendedor se calcula sobre lo que se cobra.');
    const ok = add(body, box('Mensaje', { dir: 'H', pad: [12, 16], bg: 'brand-tint', r: 'sm' }), 'fill');
    add(ok, await T('Oferta creada.', 'Texto/Pequeño', 'brand-dark', { size: 14, lh: 20 }));
    spacer(body, 16);
    await sectionTitle(body, 'Ofertas por fechas');
    const form = add(body, box('Formulario de oferta', { dir: 'V', gap: 16, pad: [16, 20], bg: 'white', stroke: 'sand', r: 'md' }), 'fill');
    const g1 = add(form, box('Campos', { dir: 'H', gap: 16, wrap: true }), 'fill');
    for (const [l, v, o] of [['Tour', 'Islas del Rosario ($450.000)', { icon: 'chevronDown' }], ['Nombre de la oferta', 'Ej.: Temporada baja', { placeholder: true }], ['Tipo de descuento', 'Porcentaje (%)', { icon: 'chevronDown' }], ['Descuento (%)', '15', {}], ['Desde', '01/12/2026', { icon: 'calendar' }], ['Hasta', '31/12/2026', { icon: 'calendar' }]])
      add(g1, await panelField(l, v, o), 233);
    const fr = add(form, box('Pie', { dir: 'H', gap: 16, justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill');
    const chk = add(fr, box('Mostrar en Inicio', { dir: 'H', gap: 8, align: 'CENTER' }));
    const cb = add(chk, box('Casilla', { dir: 'H', bg: 'brand', r: 4, align: 'CENTER', justify: 'CENTER' })); cb.resize(16, 16); cb.layoutSizingHorizontal = 'FIXED'; cb.layoutSizingVertical = 'FIXED';
    add(cb, icon('check', 12, 'surface-100'));
    add(chk, await T('Mostrar en la sección Ofertas del Inicio', 'Texto/Pequeño', 'ink', { size: 14, lh: 20 }));
    add(fr, await pill('Crear oferta', 'primary'));
    spacer(body, 16);
    const offers = [
      ['Temporada baja', [['Vigente', 'ok']], '· en Inicio', 'Islas del Rosario · −15 %', 'Del 1 dic 2026 al 31 dic 2026'],
      ['Puente festivo', [['Programada', 'gold']], null, 'Sierra Nevada · −$80.000 por persona', 'Del 5 ene 2027 al 12 ene 2027'],
      ['Black Friday', [['Vencida', 'bad']], '· en Inicio', 'Playa Blanca, Barú · −10 %', 'Del 24 nov 2026 al 30 nov 2026'],
    ];
    for (const [name, pills, after, l2, l3] of offers) {
      const card = add(body, listCard('Oferta · ' + name), 'fill');
      await lines(card, [{ kind: 'head', text: name, pills, after }, { text: l2 }, { kind: 'meta', text: l3 }]);
      await actions(card, [['Editar', 'secondary'], ['Pausar', 'secondary'], ['Borrar', 'danger']]);
      spacer(body, 8);
    }
    spacer(body, 40);
    await sectionTitle(body, 'Códigos promocionales');
    const form2 = add(body, box('Formulario de código', { dir: 'V', gap: 16, pad: [16, 20], bg: 'white', stroke: 'sand', r: 'md' }), 'fill');
    const g2 = add(form2, box('Campos', { dir: 'H', gap: 16, wrap: true }), 'fill');
    for (const [l, v, o] of [['Código', 'Ej.: VERANO10', { placeholder: true, ls: 1 }], ['Tipo de descuento', 'Porcentaje (%)', { icon: 'chevronDown' }], ['Descuento (%)', '', {}], ['Tour', 'Todos los tours', { icon: 'chevronDown' }], ['Límite de usos (opcional)', 'Sin límite', { placeholder: true }], ['Vence el (opcional)', 'dd/mm/aaaa', { placeholder: true, icon: 'calendar' }]])
      add(g2, await panelField(l, v, o), 233);
    const fr2 = add(form2, box('Pie', { dir: 'H', gap: 16, justify: 'SPACE_BETWEEN', align: 'CENTER' }), 'fill');
    add(fr2, await T('Un uso cuenta cuando la reserva queda pagada o confirmada.', 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
    add(fr2, await pill('Crear código', 'primary'));
    spacer(body, 16);
    for (const [code, pills, l2, l3] of [
      ['VERANO20', [['Activo', 'ok']], '−20 % · Todos los tours', '12 usos de 50 · vence el 31 ene 2027'],
      ['ROSARIO50', [['Agotado', 'bad']], '−$50.000 sobre el total · Islas del Rosario', '5 usos de 5 · no vence'],
    ]) {
      const card = add(body, listCard('Código · ' + code), 'fill');
      await lines(card, [{ kind: 'head', text: code, pills, ls: 1 }, { text: l2 }, { kind: 'meta', text: l3 }]);
      await actions(card, [['Editar', 'secondary'], ['Pausar', 'secondary'], ['Borrar', 'danger']]);
      spacer(body, 8);
    }
    out.ofertasWeb = f.id;
  }

  // ---------- W11 · Comisiones ----------
  {
    const { f, body } = await adminFrame('W11 · Panel · Comisiones', 1, 0, 'Comisiones');
    const kpis = add(body, box('Resumen', { dir: 'H', gap: 16 }), 'fill');
    for (const [l, v, h] of [['Por pagar', '$148.500', '2 vendedores con saldo'], ['Pagado', '$412.000', 'Comisiones ya transferidas'], ['Vendedores con ventas', '5', 'Al menos una reserva referida']]) {
      const k = add(kpis, box('Indicador · ' + l, { dir: 'V', gap: 4, pad: [16, 20], bg: 'white', stroke: 'sand', r: 'md' }), 'fill');
      add(k, await T(l, 'Texto/Meta', 'muted', { size: 13, lh: 18 }));
      add(k, await T(v, 'Display/H2', 'brand-dark', { size: 28, lh: 34 }));
      add(k, await T(h, 'Texto/Meta', 'faint', { size: 12, lh: 16 }));
    }
    spacer(body, 24);
    const sellers = [
      ['Andrés Mora', 'K7M2X9QA', 'Ganado $216.000 · Pagado $135.000 · Por pagar $81.000', '4 reservas confirmadas · 1 por confirmar · último pago 30 nov 2026', true, '$81.000', true],
      ['Laura Pérez', 'P4Q8R2TS', 'Ganado $175.500 · Pagado $108.000 · Por pagar $67.500', '3 reservas confirmadas · último pago 15 nov 2026', true, '$67.500', false],
      ['Diego Ríos', 'M3N7B1VC', 'Ganado $169.000 · Pagado $169.000 · Por pagar $0', '2 reservas confirmadas · último pago 1 dic 2026', false, null, false],
    ];
    for (const [name, code, l2, l3, due, amount, asking] of sellers) {
      const card = add(body, listCard('Vendedor · ' + name), 'fill');
      const col = await lines(card, [{ kind: 'head', text: name, after: code }, { text: l2 }, { kind: 'meta', text: l3 }]);
      if (due) {
        if (asking) {
          const a = add(card, box('Confirmar pago', { dir: 'H', gap: 8, align: 'CENTER' }));
          add(a, await T(`¿Ya le transferiste ${amount}?`, 'Texto/Meta', 'ink', { size: 13, lh: 18 }));
          add(a, await pill('Sí, marcar pagado', 'primary'));
          add(a, await pill('No', 'secondary'));
        } else await actions(card, [[`Marcar ${amount} como pagado`, 'primary']]);
      } else add(card, await statusPill('Todo pagado', 'ok'));
      spacer(body, 8);
    }
    out.comisionesWeb = f.id;
  }

  // ---------- W12 · Equipo ----------
  {
    const { f, body } = await adminFrame('W12 · Panel · Equipo (solo God)', 2, 0, 'Equipo');
    const info = add(body, box('Explicación', { dir: 'V', pad: [16, 20], bg: 'white', stroke: 'sand', r: 'md' }), 'fill');
    add(info, await T('Las cuentas Admin gestionan tours, reservas, viajeros y vendedores. Para crear un Admin, ve a Usuarios y usa "Convertir en Admin" en una cuenta ya registrada (no puede tener comisiones pendientes). Las cuentas God solo se asignan o se quitan desde el SQL Editor de Supabase.', 'Texto/Pequeño', 'ink', { size: 14, lh: 22 }), 'fill');
    spacer(body, 16);
    const msg = add(body, box('Mensaje', { dir: 'H', pad: [12, 16], bg: 'brand-tint', r: 'sm' }), 'fill');
    add(msg, await T('Listo: Sofía Herrera tendrá que configurar de nuevo el código del celular.', 'Texto/Pequeño', 'brand-dark', { size: 14, lh: 20 }));
    spacer(body, 16);
    const team = [
      ['Eddy (tú)', 'God', 'dark', 'eddy@andemar.co', null],
      ['Sofía Herrera', 'Admin', 'ok', 'sofia@andemar.co', [['Quitar código del celular', 'secondary'], ['Quitar Admin', 'danger']]],
      ['Martín Gómez', 'Admin', 'ok', 'martin@andemar.co', [['Quitar código del celular', 'secondary'], ['Quitar Admin', 'danger']]],
    ];
    for (const [name, role, kind, mail, acts] of team) {
      const card = add(body, listCard('Cuenta · ' + name), 'fill');
      // Borde izquierdo de 4: verde oscuro para God, azul para Admin (como en el panel)
      card.strokes = [P(role === 'God' ? 'brand-dark' : 'brand')]; card.strokeLeftWeight = 4; card.strokeTopWeight = 1; card.strokeRightWeight = 1; card.strokeBottomWeight = 1;
      await lines(card, [{ kind: 'head', text: name, pills: [[role, kind]] }, { kind: 'meta', text: mail }]);
      if (acts) await actions(card, acts);
      else add(card, await T('Solo se cambia por SQL', 'Texto/Meta', 'muted', { size: 12, lh: 16 }));
      spacer(body, 12);
    }
    out.equipoWeb = f.id;
  }

  // ---------- W13 · Registro ----------
  {
    const { f, body } = await adminFrame('W13 · Panel · Registro (solo God)', 0, 1, 'Registro');
    const filters = add(body, box('Filtros', { dir: 'H', gap: 16, align: 'MAX' }), 'fill');
    for (const [l, v, ic] of [['Quién', 'Todas', 'chevronDown'], ['Qué', 'Ofertas', 'chevronDown'], ['Desde', 'dd/mm/aaaa', 'calendar'], ['Hasta', 'dd/mm/aaaa', 'calendar']])
      add(filters, await panelField(l, v, { icon: ic, placeholder: v.startsWith('dd') }), 200);
    const rf = add(filters, box('Actualizar registro', { dir: 'H', bg: 'white', stroke: 'sand', r: 'sm', align: 'CENTER', justify: 'CENTER' })); rf.resize(40, 40); rf.layoutSizingHorizontal = 'FIXED'; rf.layoutSizingVertical = 'FIXED';
    add(rf, icon('refresh', 16, 'muted'));
    spacer(body, 16);
    const entries = [
      ['12 dic 2026 · 10:42', 'sofia@andemar.co', 'Panel', 'Creó la oferta Temporada baja · Islas del Rosario (−15 %, del 2026-12-01 al 2026-12-31)'],
      ['12 dic 2026 · 10:45', 'sofia@andemar.co', 'Panel', 'Creó el código VERANO20 (−20 %, máximo 50 usos, vence el 2027-01-31)'],
      ['12 dic 2026 · 11:03', 'martin@andemar.co', 'Panel', 'Editó el tour Islas del Rosario: grupo desde sin descuento → 6 personas; descuento por grupo ninguno → 10 %'],
      ['12 dic 2026 · 11:20', 'Wompi', 'Wompi', 'Cambió la reserva de Camila Rojas de Por confirmar a Confirmada'],
      ['12 dic 2026 · 12:05', 'eddy@andemar.co', 'Panel', 'Marcó como pagada la comisión de Camila Rojas ($67.500)'],
      ['12 dic 2026 · 12:30', 'eddy@andemar.co', 'Panel', 'Quitó la verificación en 2 pasos de Sofía Herrera (deberá configurarla de nuevo)'],
      ['12 dic 2026 · 15:10', 'SQL Editor', 'SQL', 'Cambió el tipo de cuenta de Laura Pérez: Vendedor → Admin'],
    ];
    const list = add(body, box('Registro', { dir: 'V', bg: 'white', stroke: 'sand', r: 'md', clip: true }), 'fill');
    for (const [i, [when, who, src, what]] of entries.entries()) {
      const row = add(list, box('Acción · ' + when, { dir: 'H', gap: 24, pad: [14, 20], align: 'CENTER' }), 'fill');
      if (i < entries.length - 1) { row.strokes = [P('surface-200')]; row.strokeBottomWeight = 1; row.strokeTopWeight = 0; row.strokeLeftWeight = 0; row.strokeRightWeight = 0; }
      add(row, await T(when, 'Texto/Meta', 'muted', { size: 13, lh: 18 }), 150);
      const w = add(row, box('Quién', { dir: 'H', gap: 8, align: 'CENTER' }), 240);
      add(w, await T(who, 'Texto/Pequeño', 'ink', { size: 14, lh: 20, font: INTER('Semi Bold') }));
      add(w, await statusPill(src, src === 'Panel' ? 'ok' : src === 'Wompi' ? 'gold' : 'off'));
      add(row, await T(what, 'Texto/Pequeño', 'ink', { size: 14, lh: 20 }), 'fill');
    }
    out.registroWeb = f.id;
  }

  // ---------- W14 · Verificación en 2 pasos ----------
  {
    const { f, body } = await adminFrame('W14 · Panel · Verificación en 2 pasos', 1, 1, null, 1240);
    body.counterAxisAlignItems = 'CENTER';
    const card = add(body, box('Verificación en 2 pasos', { dir: 'V', gap: 0, pad: 32, bg: 'white', stroke: 'sand', r: 'lg' }), 440);
    const ib = add(card, box('Ícono', { dir: 'H', bg: 'brand-tint', r: 'md', align: 'CENTER', justify: 'CENTER' })); ib.resize(48, 48); ib.layoutSizingHorizontal = 'FIXED'; ib.layoutSizingVertical = 'FIXED';
    add(ib, icon('shieldCheck', 24, 'brand'));
    spacer(card, 16);
    add(card, await T('Activa la verificación en 2 pasos', 'Display/H2', 'brand-dark', { size: 28, lh: 34 }), 'fill');
    spacer(card, 8);
    add(card, await T('Las cuentas Admin y God necesitan un código del celular además de la contraseña. Escanea este QR con Google Authenticator, Microsoft Authenticator o 1Password, y escribe el código de 6 dígitos que aparece.', 'Texto/Pequeño', 'muted', { size: 14, lh: 21 }), 'fill');
    spacer(card, 16);
    // QR de muestra
    const qrWrap = add(card, box('QR', { dir: 'H', justify: 'CENTER' }), 'fill');
    const qr = figma.createFrame(); qr.name = 'Código QR (muestra)'; qr.resize(168, 168); qr.fills = [WHITE]; add(qrWrap, qr);
    const cell = 8; let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const finder = (cx, cy) => [[0, 0, 7], [1, 1, 5], [2, 2, 3]].forEach(([o, _, s], j) => { const r = figma.createRectangle(); r.resize(s * cell, s * cell); r.x = (cx + o) * cell; r.y = (cy + o) * cell; r.fills = j === 1 ? [WHITE] : [P('ink')]; qr.appendChild(r); });
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!inFinder && rnd() > 0.55) { const r = figma.createRectangle(); r.resize(cell, cell); r.x = x * cell; r.y = y * cell; r.fills = [P('ink')]; qr.appendChild(r); }
    }
    finder(0, 0); finder(14, 0); finder(0, 14);
    spacer(card, 12);
    add(card, await T('¿No puedes escanear? Escribe esta clave en la app: JBSW Y3DP EHPK 3PXP', 'Texto/Meta', 'muted', { size: 12, lh: 18, align: 'CENTER' }), 'fill');
    spacer(card, 16);
    add(card, await panelField('Código de 6 dígitos', '1 2 3 4 5 6', { placeholder: true, ls: 4 }), 'fill');
    spacer(card, 16);
    const btn = add(card, box('Botón · Activar y entrar', { dir: 'H', bg: 'brand', r: 'lg', align: 'CENTER', justify: 'CENTER' }), 'fill', 52);
    add(btn, await T('Activar y entrar', 'Texto/Etiqueta', 'surface-100', { size: 16, lh: 22, font: INTER('Semi Bold') }));
    spacer(card, 12);
    add(card, await T('Cerrar sesión', 'Texto/Etiqueta', 'brand', { size: 13, lh: 18, font: INTER('Semi Bold'), align: 'CENTER' }), 'fill');
    out.mfaWeb = f.id;
  }

  // ---------- W15 · Panel de vendedor · comisiones pagadas ----------
  {
    const f = webFrame(s7, 'W15 · Panel de vendedor · comisiones pagadas', 2, 1240, 80 + (WEB_W + 120) * 2);
    f.y = 150 + 1240 + 120;
    await webNav(f, ['Panel de vendedor', 'Cerrar sesión']);
    const main = add(f, box('Contenido', { dir: 'V', gap: 16, pad: [40, 120, 64, 120] }), 'fill');
    add(main, await eyebrow('TUS VENTAS'));
    add(main, await T('Reservas con tu código', 'Display/H2', 'brand-dark'));
    const table = add(main, box('Tabla de reservas', { dir: 'V', bg: 'white', stroke: 'sand', r: 'lg', clip: true }), 'fill');
    const head = add(table, box('Encabezado', { dir: 'H', gap: 24, pad: [14, 24], bg: 'surface-200' }), 'fill');
    const COLS = [['Cliente', 240], ['Tour', 'fill'], ['Fecha', 140], ['Estado', 140], ['Comisión', 200]];
    for (const [l, w] of COLS) add(head, await T(l, 'Texto/Etiqueta', 'muted', { size: 12, lh: 16 }), w);
    const rows = [
      ['Camila Rojas', 'Islas del Rosario', '5 dic 2026', ['Confirmada', 'ok'], '$67.500', 'Pagada'],
      ['Juan Pérez', 'Playa Blanca, Barú', '4 dic 2026', ['Confirmada', 'ok'], '$100.800', null],
      ['Valentina Cruz', 'Sierra Nevada', '3 dic 2026', ['Pendiente', 'gold'], '$62.000', null],
    ];
    for (const [i, [cl, tour, date, st, amt, paid]] of rows.entries()) {
      const r = add(table, box('Reserva · ' + cl, { dir: 'H', gap: 24, pad: [16, 24], align: 'CENTER' }), 'fill');
      if (i < rows.length - 1) { r.strokes = [P('surface-200')]; r.strokeBottomWeight = 1; r.strokeTopWeight = 0; r.strokeLeftWeight = 0; r.strokeRightWeight = 0; }
      add(r, await T(cl, 'Texto/Pequeño', 'ink', { size: 14, lh: 20, font: INTER('Semi Bold') }), 240);
      add(r, await T(tour, 'Texto/Pequeño', 'ink', { size: 14, lh: 20 }), 'fill');
      add(r, await T(date, 'Texto/Pequeño', 'muted', { size: 14, lh: 20 }), 140);
      const sc = add(r, box('Estado', { dir: 'H' }), 140); add(sc, await statusPill(st[0], st[1]));
      const cc = add(r, box('Comisión', { dir: 'H', gap: 8, align: 'CENTER' }), 200);
      add(cc, await T(amt, 'Texto/Pequeño', st[0] === 'Pendiente' ? 'muted' : 'coral-ink', { size: 14, lh: 20, font: INTER('Bold') }));
      if (paid) add(cc, await statusPill(paid, 'ok'));
    }
    const foot = add(table, box('Pie', { dir: 'H', pad: [14, 24], bg: 'surface-100', justify: 'MAX' }), 'fill');
    add(foot, await T('$100.800 por pagar', 'Texto/Etiqueta', 'coral-ink', { size: 14, lh: 20, font: INTER('Semi Bold') }));
    add(main, await T('Cuando todo está pagado, el pie dice "Todo pagado" en verde.', 'Texto/Meta', 'faint', { size: 12, lh: 16 }));
    out.vendedorWeb = f.id;
  }

  // Segunda fila de la sección 7 debajo de la más alta de la primera
  const row0 = ['ofertasWeb', 'comisionesWeb', 'equipoWeb'].map((k) => s7.findOne((n) => n.id === out[k]));
  const row1 = ['registroWeb', 'mfaWeb', 'vendedorWeb'].map((k) => s7.findOne((n) => n.id === out[k]));
  const row1Y = 150 + Math.max(...row0.map((n) => n.height)) + 120;
  row1.forEach((n) => { n.y = row1Y; });
  fitSections([s5, s6, s7]);

  figma.currentPage.selection = [s5, s6, s7];
  figma.viewport.scrollAndZoomIntoView([s5, s6, s7]);
  figma.notify('Listo: secciones 5, 6 y 7 creadas.');
  console.log(out);
})();
