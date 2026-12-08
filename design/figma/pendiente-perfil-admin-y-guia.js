// Pendiente en Figma (archivo ZmtPUfdPKCLSRd24TYFE8q): la sección "4 · Perfil y administración"
// (14–17) y la hoja "Guía de estilo · Andemar". No se pudo correr el 2026-12-08 porque se agotó el
// cupo de llamadas del MCP de Figma (plan Starter).
// Cómo correrlo: pídeselo a Claude cuando vuelva a haber cupo, o pégalo en el plugin "Scripter"
// dentro del archivo. Usa los componentes, variables y estilos que ya existen en la página
// "Guía de estilo" (sección "Componentes"). Córrelo una sola vez: si lo repites, duplica los nodos.
(async () => {
const page = await figma.getNodeByIdAsync('0:1');
await figma.setCurrentPageAsync(page);
const guidePage = await figma.getNodeByIdAsync('3:3');
for (const [f,s] of [['Fraunces','SemiBold'],['Inter','Regular'],['Inter','Medium'],['Inter','Semi Bold'],['Inter','Bold']]) await figma.loadFontAsync({family:f,style:s});
const vars = {}; for (const v of await figma.variables.getLocalVariablesAsync()) vars[v.name] = v;
const paint = (n, opacity=1) => figma.variables.setBoundVariableForPaint({type:'SOLID',color:{r:0,g:0,b:0},opacity},'color',vars['color/'+n]);
const styles = await figma.getLocalTextStylesAsync();
const S = n => { const s = styles.find(x=>x.name===n); if (!s) throw new Error('falta estilo '+n); return s; };
async function txt(chars, style, color, name) { const t = figma.createText(); await t.setTextStyleIdAsync(S(style).id); t.characters = chars; t.fills=[paint(color)]; if(name) t.name=name; return t; }
const radius = (n, r) => { for (const k of ['topLeftRadius','topRightRadius','bottomLeftRadius','bottomRightRadius']) n.setBoundVariable(k, vars['radius/'+r]); };
const N = async id => figma.getNodeByIdAsync(id);
const ids = {header:'30:181',statusBar:'30:187',chip:'30:122',badge:'30:137',button:'30:158',field:'30:180',thumb:'32:57',tourCard:'32:58',bookingCard:'32:82',admin:'32:197',link:'32:222',tab:'32:427',icons:'30:8'};
const C = {}; for (const [k,id] of Object.entries(ids)) C[k] = await N(id);
const props = (inst, obj) => { const p = {}; for (const [k,v] of Object.entries(obj)) { const key = Object.keys(inst.componentProperties).find(x=>x===k || x.startsWith(k+'#')); if (!key) throw new Error('sin propiedad '+k); p[key]=v; } inst.setProperties(p); return inst; };
const variant = (set, name) => { const c = set.children.find(v=>v.name===name); if (!c) throw new Error('sin variante '+name); return c.createInstance(); };
const out = {};

// ================= Sección 4 =================
const section = figma.createSection(); section.name='4 · Perfil y administración'; page.appendChild(section); section.x=0; section.y=3822;
section.resizeWithoutConstraints(80+470*4, 1074);
function screen(name, x) { const f = figma.createFrame(); f.name=name; f.resize(390,844); f.fills=[paint('surface-100')]; f.clipsContent=true; section.appendChild(f); f.x=x; f.y=150; f.appendChild(C.statusBar.createInstance()); return f; }
function content(f) { const c = figma.createFrame(); c.name='Contenido'; c.fills=[]; c.layoutMode='VERTICAL'; f.appendChild(c); c.x=24; c.y=64; c.resize(366,10); c.layoutSizingVertical='HUG'; return c; }
function gap(c, h) { const s = figma.createFrame(); s.name='Espacio'; s.fills=[]; s.resize(342,h); c.appendChild(s); }
function wideButton(c, estilo, label) { const b = props(variant(C.button, `Estilo=${estilo}, Tamaño=Grande`), {Texto:label}); c.appendChild(b); b.layoutSizingHorizontal='FIXED'; b.resize(342,52); return b; }

async function perfil(name, x, p) {
  const f = screen(name, x); const c = content(f);
  c.appendChild(props(C.header.createInstance(), {'Título':'Perfil'})); gap(c,20);
  const idr = figma.createFrame(); idr.name='Identidad'; idr.fills=[]; idr.layoutMode='HORIZONTAL'; idr.counterAxisAlignItems='CENTER'; idr.itemSpacing=14; c.appendChild(idr); idr.resize(342,56); idr.layoutSizingVertical='HUG';
  const av = figma.createFrame(); av.name='Avatar'; av.resize(56,56); av.cornerRadius=28; av.fills=[paint('brand')]; av.layoutMode='HORIZONTAL'; av.primaryAxisAlignItems='CENTER'; av.counterAxisAlignItems='CENTER'; idr.appendChild(av);
  const ini = await txt(p.initials,'Texto/Precio','surface-100','Iniciales'); ini.fontName={family:'Inter',style:'Semi Bold'}; ini.fontSize=20; ini.lineHeight={unit:'PIXELS',value:24}; av.appendChild(ini);
  const col = figma.createFrame(); col.name='Datos'; col.fills=[]; col.layoutMode='VERTICAL'; col.itemSpacing=0; idr.appendChild(col); col.layoutSizingHorizontal='FILL'; col.layoutSizingVertical='HUG';
  const nm = await txt(p.name,'Texto/Título tarjeta','ink','Nombre'); nm.fontSize=17; nm.lineHeight={unit:'PIXELS',value:22}; col.appendChild(nm);
  col.appendChild(await txt(p.email,'Texto/Pequeño','muted','Correo'));
  const sp = figma.createFrame(); sp.name='Espacio'; sp.fills=[]; sp.resize(10,4); col.appendChild(sp);
  col.appendChild(variant(C.badge, 'Tipo='+p.badge));
  gap(c,16);
  p.rows.forEach((r,i)=>{ c.appendChild(variant(C.link,'Tipo='+r)); gap(c, i===p.rows.length-1 ? 32 : 8); });
  const sec = await txt('TUS DATOS','Texto/Antetítulo','muted','Sección'); sec.fontSize=11; sec.lineHeight={unit:'PIXELS',value:14}; sec.letterSpacing={unit:'PIXELS',value:1.2}; sec.fontName={family:'Inter',style:'Semi Bold'}; c.appendChild(sec); gap(c,12);
  c.appendChild(props(variant(C.field,'Estado=Predeterminado'), {Etiqueta:'Nombre completo', Valor:p.name})); gap(c,16);
  const save = wideButton(c,'Primario','Guardar cambios'); save.opacity=0.5; save.name='Guardar cambios (activo al editar el nombre)'; gap(c,8);
  wideButton(c,'Contorno','Cerrar sesión');
  const tb = variant(C.tab, p.tab); f.appendChild(tb); tb.x=0; tb.y=760;
  return f;
}
out.perfilViajero = (await perfil('14 · Perfil · viajero', 80, {initials:'CR', name:'Camila Rojas', email:'camila@correo.com', badge:'Viajero', rows:['Mis reservas'], tab:'Rol=Viajero, Pestaña=Perfil'})).id;
out.perfilVendedor = (await perfil('15 · Perfil · vendedor', 550, {initials:'AM', name:'Andrés Mora', email:'andres@correo.com', badge:'Vendedor', rows:['Panel de vendedor'], tab:'Rol=Vendedor, Pestaña=Perfil'})).id;
out.perfilAdmin = (await perfil('16 · Perfil · administrador', 1020, {initials:'SH', name:'Sofía Herrera', email:'sofia@andemar.co', badge:'Viajero', rows:['Mis reservas','Confirmar reservas'], tab:'Rol=Viajero, Pestaña=Perfil'})).id;

{
  const f = screen('17 · Confirmar reservas', 1490); const c = content(f);
  c.appendChild(props(C.header.createInstance(), {'Título':'Reservas'})); gap(c,20);
  const r = figma.createFrame(); r.name='Filtros'; r.fills=[]; r.layoutMode='HORIZONTAL'; r.itemSpacing=8; r.clipsContent=true; c.appendChild(r); r.resize(366,36);
  ['Pendientes · 3','Confirmadas · 5','Canceladas · 1','Todas · 9'].forEach((l,i)=>{ r.appendChild(props(variant(C.chip, i===0?'Estado=Activo':'Estado=Inactivo'),{Texto:l})); });
  gap(c,16);
  const setTexts = (inst, map) => { for (const [n,v] of Object.entries(map)) { const t = inst.findOne(x=>x.type==='TEXT' && x.name===n); if (!t) throw new Error('sin texto '+n); if (v===null) t.visible=false; else t.characters=v; } };
  const a = variant(C.admin,'Estado=Pendiente'); c.appendChild(a); gap(c,8);
  const b = variant(C.admin,'Estado=Cancelando'); c.appendChild(b); gap(c,8);
  setTexts(b, {Cliente:'Carlos Ruiz', Tour:'Islas del Rosario · día completo', Detalle:'4 personas · 28 nov 2026 · AND-91D2', Contacto:'3157654321 · sin cuenta', Monto:'$720.000', Vendedor:'Vendedor: Laura Pérez (P4Q8R2TS) · comisión $108.000', Pregunta:'¿Cancelar la reserva de Carlos Ruiz?'});
  b.findOne(x=>x.type==='INSTANCE' && x.name==='Estado').setProperties({Tipo:'Pendiente'});
  const d = variant(C.admin,'Estado=Pendiente'); c.appendChild(d);
  setTexts(d, {Cliente:'Juan Pérez', Tour:'Valle de Cocora · trekking', Detalle:'1 persona · 30 nov 2026 · AND-4E07', Contacto:'3209876543 · con cuenta', Monto:'$95.000', Vendedor:null});
  const ind = figma.createRectangle(); ind.name='Indicador de inicio'; ind.resize(134,5); ind.cornerRadius=2.5; ind.fills=[paint('ink')]; f.appendChild(ind); ind.x=128; ind.y=831;
  out.admin = f.id;
}
out.section4 = section.id;

// ================= Guía de estilo (documento) =================
const g = figma.createFrame(); g.name='Guía de estilo · Andemar'; g.layoutMode='VERTICAL'; g.itemSpacing=64; g.paddingLeft=g.paddingRight=120; g.paddingTop=g.paddingBottom=96; g.fills=[paint('surface-100')];
guidePage.appendChild(g); g.x=0; g.y=0; g.resize(1440,100); g.layoutSizingVertical='HUG';
async function block(kicker, title, desc) {
  const b = figma.createFrame(); b.name=title; b.fills=[]; b.layoutMode='VERTICAL'; b.itemSpacing=8; g.appendChild(b); b.layoutSizingHorizontal='FILL'; b.layoutSizingVertical='HUG';
  if (kicker) b.appendChild(await txt(kicker,'Texto/Antetítulo','coral-ink','Antetítulo'));
  b.appendChild(await txt(title, kicker ? 'Display/H2' : 'Display/H1','brand-dark','Título'));
  if (desc) { const d = await txt(desc,'Texto/Cuerpo','muted','Descripción'); b.appendChild(d); d.layoutSizingHorizontal='FILL'; }
  const sp = figma.createFrame(); sp.name='Espacio'; sp.fills=[]; sp.resize(10,16); b.appendChild(sp);
  return b;
}
function wrap(parent, gapX=16, gapY=16) { const w = figma.createFrame(); w.name='Contenido'; w.fills=[]; w.layoutMode='HORIZONTAL'; w.layoutWrap='WRAP'; w.itemSpacing=gapX; w.counterAxisSpacing=gapY; parent.appendChild(w); w.layoutSizingHorizontal='FILL'; w.layoutSizingVertical='HUG'; return w; }
await block(null, 'Guía de estilo', 'Colores, tipografía, radios, espaciado y componentes de la app y la web de Andemar. Todo está enlazado a las variables (colección Andemar) y a los estilos de texto de este archivo; los valores base vienen de tokens.json.');

const HEX = {'surface-100':'#FBF8F3','surface-200':'#F1E9D8','ink':'#1E2A24','muted':'#4A5A52','brand':'#0E7C90','brand-dark':'#1B4D3E','accent':'#FF6B4A','accent-gold':'#D9A441','sand':'#E3D7BE','faint':'#6B7872','brand-tint':'#E3F1F3','gold-tint':'#F7EBCD','coral-tint':'#FFE8E0','coral-ink':'#C73E1D','coral-deep':'#A8330F','gold-light':'#E8C57F','mist':'#BFD3CB','gold-ink':'#5C3F06'};
{
  const b = await block('COLOR','Paleta','Ocho colores de marca y diez derivados para la interfaz. Verde montaña y mar Caribe llevan la marca; coral y dorado acentúan.');
  for (const [label, names] of [['Marca',['surface-100','surface-200','ink','muted','brand','brand-dark','accent','accent-gold']],['Derivados para interfaz',['sand','faint','brand-tint','gold-tint','coral-tint','coral-ink','coral-deep','gold-light','mist','gold-ink']]]) {
    b.appendChild(await txt(label.toUpperCase(),'Texto/Antetítulo','muted','Grupo'));
    const w = wrap(b, 16, 24);
    for (const n of names) {
      const s = figma.createFrame(); s.name=n; s.fills=[]; s.layoutMode='VERTICAL'; s.itemSpacing=4; w.appendChild(s); s.resize(104,10); s.layoutSizingVertical='HUG';
      const r = figma.createRectangle(); r.name='Muestra'; r.resize(104,72); r.fills=[paint(n)]; r.strokes=[paint('sand')]; r.strokeWeight=1; radius(r,'md'); s.appendChild(r);
      s.appendChild(await txt(n,'Texto/Etiqueta','ink','Nombre'));
      s.appendChild(await txt(HEX[n],'Texto/Meta','muted','Hex'));
      const u = await txt(vars['color/'+n].description,'Texto/Meta','faint','Uso'); s.appendChild(u); u.layoutSizingHorizontal='FILL';
    }
    const sp = figma.createFrame(); sp.name='Espacio'; sp.fills=[]; sp.resize(10,8); b.appendChild(sp);
  }
  const note = figma.createFrame(); note.name='Contraste'; note.layoutMode='VERTICAL'; note.itemSpacing=4; note.paddingLeft=note.paddingRight=24; note.paddingTop=note.paddingBottom=16; note.fills=[paint('brand-tint')]; radius(note,'md'); b.appendChild(note); note.layoutSizingHorizontal='FILL'; note.layoutSizingVertical='HUG';
  note.appendChild(await txt('Contraste AA verificado','Texto/Etiqueta','brand-dark','Título'));
  const nt = await txt('coral-ink sobre crema 4,8:1 · crema sobre brand 4,6:1 · ink sobre coral 5,3:1 · mist sobre verde 6,2:1. El coral #FF6B4A solo va como fondo (con texto ink), nunca como texto sobre crema.','Texto/Pequeño','ink','Texto'); note.appendChild(nt); nt.layoutSizingHorizontal='FILL';
}
{
  const b = await block('TIPOGRAFÍA','Fraunces y Inter','Fraunces SemiBold para títulos y cifras de marca; Inter para todo lo demás. Cada fila es un estilo de texto del archivo.');
  const samples = {'Display/Hero':'El Caribe y los Andes','Display/H1':'El Caribe y los Andes','Display/H2':'El Caribe y los Andes','Display/Título':'Parque Tayrona · 3 días','Display/Cabecera app':'Mis reservas','Texto/Precio':'$450.000','Texto/Antetítulo':'TOURS DISPONIBLES'};
  const order = styles.map(s=>s.name).sort((a,b)=> (a.startsWith('Display')?0:1)-(b.startsWith('Display')?0:1));
  for (const name of order) {
    const st = S(name);
    const row = figma.createFrame(); row.name=name; row.fills=[]; row.layoutMode='HORIZONTAL'; row.counterAxisAlignItems='CENTER'; row.itemSpacing=24; row.paddingTop=row.paddingBottom=10; row.strokes=[paint('surface-200')]; row.strokeTopWeight=0; row.strokeLeftWeight=0; row.strokeRightWeight=0; row.strokeBottomWeight=1;
    b.appendChild(row); row.layoutSizingHorizontal='FILL'; row.layoutSizingVertical='HUG';
    const color = name==='Texto/Precio' ? 'coral-ink' : name==='Texto/Antetítulo' ? 'coral-ink' : name.startsWith('Display') ? 'brand-dark' : 'ink';
    const sample = await txt(samples[name] || 'Reserva tours con video en 360°','Texto/Cuerpo',color,'Muestra'); await sample.setTextStyleIdAsync(st.id); row.appendChild(sample); sample.layoutSizingHorizontal='FILL';
    const lh = st.lineHeight.unit==='PIXELS' ? st.lineHeight.value : 'auto';
    const spec = await txt(`${name} · ${st.fontName.family} ${st.fontName.style} · ${st.fontSize}/${lh}${st.letterSpacing.value ? ' · +'+st.letterSpacing.value : ''}`,'Texto/Meta','muted','Especificación'); row.appendChild(spec); spec.textAlignHorizontal='RIGHT';
  }
}
{
  const b = await block('FUNDAMENTOS','Radios y espaciado','Radios sm 8 · md 16 · lg 28 y espacios 8 · 16 · 32 · 48 (variables radius/* y space/*).');
  const w = wrap(b, 32, 24);
  for (const [k,use] of [['sm','Chips e insignias'],['md','Tarjetas y campos'],['lg','Botones y héroes']]) {
    const s = figma.createFrame(); s.name='radius/'+k; s.fills=[]; s.layoutMode='VERTICAL'; s.itemSpacing=6; w.appendChild(s); s.layoutSizingHorizontal='HUG'; s.layoutSizingVertical='HUG';
    const r = figma.createRectangle(); r.resize(160,96); r.fills=[paint('brand-tint')]; r.strokes=[paint('brand')]; r.strokeWeight=1.5; radius(r,k); s.appendChild(r);
    s.appendChild(await txt(`radius-${k} · ${vars['radius/'+k].valuesByMode[Object.keys(vars['radius/'+k].valuesByMode)[0]]} px`,'Texto/Etiqueta','ink','Nombre'));
    s.appendChild(await txt(use,'Texto/Meta','muted','Uso'));
  }
  const col = figma.createFrame(); col.name='Espaciado'; col.fills=[]; col.layoutMode='VERTICAL'; col.itemSpacing=14; w.appendChild(col); col.layoutSizingHorizontal='HUG'; col.layoutSizingVertical='HUG';
  for (const [k,use] of [['2','Ícono + texto'],['4','Relleno de tarjeta'],['8','Entre bloques'],['12','Entre secciones']]) {
    const row = figma.createFrame(); row.name='space/'+k; row.fills=[]; row.layoutMode='HORIZONTAL'; row.counterAxisAlignItems='CENTER'; row.itemSpacing=16; col.appendChild(row); row.layoutSizingHorizontal='HUG'; row.layoutSizingVertical='HUG';
    const holder = figma.createFrame(); holder.name='Barra'; holder.fills=[]; holder.resize(64,16); row.appendChild(holder);
    const bar = figma.createRectangle(); bar.resize(8,16); bar.cornerRadius=4; bar.fills=[paint('brand')]; holder.appendChild(bar); bar.setBoundVariable('width', vars['space/'+k]);
    const val = vars['space/'+k].valuesByMode[Object.keys(vars['space/'+k].valuesByMode)[0]];
    row.appendChild(await txt(`space-${k} · ${val} px`,'Texto/Etiqueta','ink','Nombre'));
    row.appendChild(await txt(use,'Texto/Meta','muted','Uso'));
  }
}
{
  const b = await block('COMPONENTES','Componentes de la app','Instancias de los componentes maestros (sección "Componentes", a la derecha). Edita el maestro y se actualizan todas las pantallas.');
  const groups = [['Botones','button'],['Chips','chip'],['Insignias','badge'],['Campos de formulario','field'],['Cabecera de pantalla','header'],['Miniaturas de tour','thumb'],['Tarjeta de tour compacta','tourCard'],['Tarjeta de reserva (viajero)','bookingCard'],['Tarjeta de reserva (administrador)','admin'],['Filas de enlace (Perfil)','link'],['Barra de pestañas','tab'],['Íconos de línea · lucide, trazo 2','icons']];
  for (const [title, key] of groups) {
    b.appendChild(await txt(title,'Texto/Título tarjeta','ink','Grupo'));
    const w = wrap(b, key==='icons'?20:16, 16);
    const node = C[key];
    let items;
    if (key==='icons') items = node.children.map(c=>c.createInstance());
    else if (node.type==='COMPONENT_SET') items = (key==='tab' ? node.children.filter(c=>/Pestaña=(Inicio|Panel)$/.test(c.name)) : node.children).map(c=>c.createInstance());
    else items = [node.createInstance()];
    for (const i of items) w.appendChild(i);
    const sp = figma.createFrame(); sp.name='Espacio'; sp.fills=[]; sp.resize(10,16); b.appendChild(sp);
  }
}
out.guide = g.id; out.guideHeight = Math.round(g.height);
console.log(out);
})();
