# AGENTS.md

## Diseño (fuente de verdad: Figma + carpeta design/)
- Antes de tocar una pantalla abre su referencia en design/: el PNG (design/preview/) para verla y el SVG (design/app/ o design/web/) para medidas, colores y tamaños de texto exactos.
- Figma: https://www.figma.com/design/ZmtPUfdPKCLSRd24TYFE8q
- No inventes colores, tamaños ni espaciados; usa solo estos tokens.
  - Marca: surface-100 #FBF8F3, surface-200 #F1E9D8, ink #1E2A24, muted #4A5A52, brand #0E7C90, brand-dark #1B4D3E, accent #FF6B4A (solo como fondo), accent-gold #D9A441.
  - Derivados: sand #E3D7BE, faint #6B7872, brand-tint #E3F1F3, gold-tint #F7EBCD, coral-tint #FFE8E0, coral-ink #C73E1D (texto coral), coral-deep #A8330F, gold-light #E8C57F, mist #BFD3CB.
- Tipografía: títulos en Fraunces SemiBold (hero 56/58, h1 40/46, h2 28/34); el resto en Inter (cuerpo 16/24, pequeño 13/18, etiqueta 12/16 SemiBold).
- Radios 8/16/28. Espaciado 8/16/32/48. Iconos de línea con trazo 2 (lucide-react en la web, lucide-react-native en la app); si un icono se ve distinto, copia su trazo del SVG.
- App: marco de 390×844. Web: diseño a 1440 px; en pantallas pequeñas apila columnas sin cambiar tokens.
- Interfaz en español de Colombia; precios en pesos con punto de miles ($450.000).
- Si una pantalla del diseño incluye algo que el código aún no soporta (código de referido, visor 360°, "Elegir rol", tasa de confirmación, comisión por tour, flujo de cuenta en la app), no lo inventes a medias: implementa el resto y dime qué quedó pendiente.
- Al terminar una pantalla: levántala, saca una captura al tamaño del diseño, compárala con el PNG y corrige las diferencias antes de darla por hecha.
