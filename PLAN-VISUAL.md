# Agustín Arla · Plan de mejora visual

## Decisión de diseño

Conservar el tablero de cinco fichas numeradas y tratarlo como una carpeta de trabajo personal. La primera lectura tiene que responder quién es Agustín, qué conecta del negocio con el desarrollo y qué construyó. Mostrar el nombre en tinta grande sobre papel, la frase «Traduzco necesidades de negocio en especificaciones claras y en producto que funciona» junto al rol y una pieza de color que permita explorar los proyectos. Reservar la escritura a mano para la numeración y los signos. Ese contraste entre estructura y gesto personal ya está en la marca.

Mantener el español rioplatense, el orden 01–05, los textos completos, los datos de empleo, enlaces, analítica, metadatos y recursos locales. Conservar Astro, Tailwind y GSAP. No agregar dependencias, métricas, testimonios, supuestos resultados, capturas ficticias ni señales de disponibilidad laboral. Usar `src/data/projects.ts` como única fuente de los cinco casos.

## Evidencia y prioridades

Mediciones del DOM del [sitio publicado](https://porfolio-agustin-weld.vercel.app/) en el navegador de Orca, en píxeles CSS. Se contrastaron con el código del repositorio. No se compiló esta rama localmente porque faltaba `node_modules`. Repetir las medidas en la implementación.

| Prioridad | Hallazgo | Resultado esperado |
| --- | --- | --- |
| P0 | A 1440 × 900, pulsando anterior desde 01, la ficha activa 05 ocupa de y=169 a 530. «Ver proyecto» ocupa de 552 a 596. El artículo recorta el botón completo. | Los cinco botones quedan dentro de su ficha y abren el caso correcto. |
| P0 | En `index.astro` hay seis filas de altura acotada. En `Project.astro` los artículos absolutos no aportan altura y el texto usa solo 60–62 % incluso sin foto. | La ficha más exigente determina el alto de la pila. El resto del tablero acompaña. |
| P1 | A 390 × 844, Proyectos comienza en y=542, la primera ficha en 623 y el título Chanchito en 893. El título dispone de 176 px en una ficha de 324 px. | Ver el título y «Finanzas personales en ARS y USD» en la primera pantalla a ese tamaño y zoom normal. |
| P1 | En el árbol accesible figura «AgustínArla.». Con movimiento reducido, `skills.js` sale antes de animar pistas de ancho máximo bajo una máscara. | El nombre se anuncia separado. Las doce herramientas pueden leerse en reposo. |

## P0 · Corregir la estructura antes de decorar

1. En `src/pages/index.astro`, reemplazar las seis filas, el alto derivado de `100svh` y los spans verticales de los cinco componentes por filas automáticas. Mantener el máximo exterior de 1440 px y el pie en flujo. Permitir desplazamiento vertical incluso en escritorio. Aplicar `min-width: 0` a ítems y columnas flexibles. Conservar logo, inicio, año, reloj de Córdoba, autoría y tecnologías del pie.
2. En `src/components/Project.astro`, convertir `[data-project-stack]` en grilla de una celda. Superponer los cinco artículos en `grid-area: 1 / 1`, posición relativa y altura automática, sin `absolute`, `top` ni `bottom`. Todos participan en el cálculo aunque tengan `visibility: hidden`. Reservar debajo 40–48 px para los cantos de la pila y colocar la ayuda después, sin margen negativo. Recortar únicamente las ilustraciones y la salida lateral del arrastre dentro de una envoltura con espacio para el foco. Evitar resolver el problema ocultando el desborde del documento.
3. En `src/script/project.js`, mantener orden circular, `slot()`, contador, botones, flechas del teclado, arrastre horizontal y desplazamiento táctil vertical. Conservar los selectores `data-*`. Limitar las transformaciones de GSAP a los artículos y a la ilustración interior. Solo el frente recibe eventos y foco. Usar `inert` y `aria-hidden="true"` en las demás, retirando el atributo al activar. Si al cambiar con el teclado el foco estaba en «Ver proyecto», pasarlo al botón entrante. Si estaba en una flecha, mantenerlo allí. Anunciar una vez posición y título.
4. En `Layout.astro`, `global.css`, `Loading.astro`, `loading.js` y `motion.js`, hacer visible el contenido por defecto. Activar la intro solo cuando esté preparada. Evitar que un error tras añadir `html.js` deje todo oculto. Garantizar limpieza del loader y de estilos de ocultación, y emisión única de `markIntroDone()` al finalizar, omitir o interrumpir. Antes de inicializar el carrusel, presentar los artículos en flujo con enlaces reales de demo y código donde corresponda. Ocultar controles dependientes de JS hasta tener manejadores. Si falla JS deben seguir disponibles el perfil, los proyectos, el contacto y el PDF.

### Distribución objetivo

| Ancho CSS | Composición | Margen exterior / separación / relleno |
| --- | --- | --- |
| 320–639 px | Una columna en orden DOM. Cabecera con marca y hora. Permitir que etiquetas y acciones bajen de línea. | 16 / 12 / 16–20 px |
| 640–1023 px | Perfil y Proyectos a ancho completo, Stack y Contacto en paralelo, CV a ancho completo. | 24 / 16 / 24 px |
| Desde 1024 px | Doce columnas. Primera fila 5 para perfil y 7 para proyectos. Segunda fila 4 + 4 + 4. Alinear bordes y rótulos superiores. | 32 / 16 / 24–32 px |

## P1 · Definir la jerarquía

En `src/styles/global.css` centralizar los valores en el tema y las clases comunes. Quitar utilidades locales contradictorias. Trabajar con pasos de 4, 8, 12, 16, 24 y 32 px. Usar 8 px entre título y bajada, 16 entre grupos relacionados y 24 antes de acciones.

| Elemento | Tratamiento |
| --- | --- |
| Base | Papel `#f4f2ec`, fichas `#fbfaf7`, tinta `#141414`, secundario `#6a6862`. Conservar puntos cada 24 px al 6 % y retirar el grano fijo sobre el texto. Borde fino, radio exterior 24 px e interior 16 px. Sombra visible solo bajo la pila y el papel del CV. |
| Acento | `#0e7490` para tinta de acento sobre superficies claras, `#06b6d4` para detalles con tinta oscura. Mantener los pares de color de cada proyecto. Usar su propio `fg` opaco en textos y contornos esenciales. |
| Nombre | Roboto Condensed local, peso 700, dos líneas, 56–72 px en móvil y 72–112 px en escritorio, interlínea 0,95 y tracking −0,02 em. Implementar en rem con límites fluidos según el ancho de la ficha. Revisar la Í durante y después de SplitText. |
| Títulos | Proyecto a 32–60 px, peso 600, interlínea 1,02. Usar 28–44 px en nombres largos como el 05. Secundarios a 26–36 px. Cortar por palabras, sin elipsis ni límites de líneas. |
| Lectura | Rol a 20–24 px y peso 600. Cuerpo a 16–18 px, interlínea 1,5 y máximo 60 caracteres aproximados por línea en diálogos. Rótulos a 13–14 px con tracking 0,09 em. Story Script local a 24–30 px para índices, punto, ampersand e interrogación. |

### 01 · Perfil — `About.astro` y `about.js`

Primero el rótulo y «Full Stack Developer en Próximo», con punto estático y texto que pueda envolver. Luego nombre, rol y propuesta en líneas diferenciadas. Cerrar con retrato de 48–56 px, Córdoba y «Más sobre mí». Conservar la apertura desde la ficha y el botón. Garantizar un único H1 con nombre accesible «Agustín Arla» incluso durante la animación. En móvil quitar el mínimo de 460 px, el empuje automático y los 40 px superiores del nombre. Dejar 16–24 px entre grupos y apilar el botón si falta espacio. Mantener el retrato de 1254 × 1254 de `agusblanco.webp` en el diálogo, la biografía, los cuatro focos, LinkedIn y CV.

### 02 · Proyectos — `Project.astro` y `project.js`

Ordenar cada ficha por tipo e índice, título, detalle, tecnologías y acción. Alinear las acciones abajo con margen automático sobre el bloque de acciones, dejando el título cerca del inicio. En móvil poner título y detalle antes del recurso gráfico, a ancho completo. Conservar la lista completa de tecnologías en el diálogo. A 320 px dejar que el contador y las flechas formen una segunda línea juntos.

| Caso | Portada y detalle | Destinos que verificar |
| --- | --- | --- |
| Chanchito | Lavanda. Reservar 35 % a la derecha para `chanchito-inicio.webp` en formato 9:16, logo junto al tipo. En móvil, imagen de 112–136 px de ancho bajo el resumen. Conservar póster y MP4 en el diálogo. | Video local y GitHub |
| KaleidoFest | Amarillo. Número 02 grande al margen y título a ancho libre. | Sitio y «Repositorio privado», sin enlace vacío |
| Tha Vibbes Company | Fondo oscuro, tinta papel. Equilibrar el salto antes de «Company» si se necesitan dos líneas. | Sitio y GitHub |
| Indarra | Lima. Aprovechar el título corto y acompañar con 04 manuscrito. | YouTube Shorts y GitHub |
| Gestión Nuestra Señora del Huerto | Cian. Dar todo el ancho al título y mantener «del Huerto» junto si cabe. | YouTube y GitHub |

Para 02–05 usar los números como ilustración tipográfica decorativa al 10–13 %, fuera de la zona de lectura. Repetir ese tratamiento en `renderMedia()`. En pantallas bajas reducir la altura del área decorativa para que se alcance la descripción. No aplicar el ancho reservado al teléfono a estos cuatro casos.

### 03–05 · Herramientas, contacto y currículum

- **`Skills.astro` y `skills.js`.** Conservar «Front, back & mobile», las dos pistas y los doce nombres con sus iconos. Incorporar «Pausar» y «Reanudar». En pausa, móvil estrecho o movimiento reducido, mostrar una sola copia de cada elemento en filas que envuelvan, sin máscara ni transformaciones. Evitar duplicados para lectores de pantalla. El hover puede ralentizar sin anular una pausa elegida.
- **`Contact.astro` y `contact.js`.** Hacer de «¿Hablamos?» la entrada de la segunda fila al contacto. Mostrar `arlaagustin1@gmail.com` como enlace seleccionable y leer de allí el valor a copiar. Conservar «Copiar email», «¡Copiado!», región de estado, alternativa `mailto:`, GitHub y LinkedIn. Si falla el permiso, comunicarlo sin anunciar éxito. Permitir dos filas de acciones.
- **`CV.astro` y `cv.js`.** Reservar hasta un tercio para las hojas con `cv.png`. Reducirlas antes de que invadan «Currículum» o «PDF · Analista Funcional». Usar flecha diagonal coherente con la apertura en otra pestaña. Mantener la tarjeta enlazada y el mismo destino desde el perfil, `/images/CV_Agustin_Arla_Analista_Funcional.docx.pdf`.

## P2 · Interacción y acabado

- Conservar la intro de tinta, nombre y barra, con entrada total de hasta 1,2 s en primera visita y 0,4 s en repetición. Superponer las fases de nombre y pila. Si llega foco de teclado, resolver la intro de inmediato. Evitar esperas adicionales por fuentes.
- En `Cursor.astro`, `cursor.js` y `motion.js`, conservar el cursor contextual para ratón fino sin tapar botones. Limitar inclinación a 1°, magnetismo a 4 px y transiciones de controles a 150–220 ms. Dejar el halo cian estático detrás del nombre, fuera del texto secundario. Con movimiento reducido omitir intro, cursor especial, parallax, desplazamientos automáticos, rebotes y autoplay. Mantener cambios instantáneos, controles y confirmaciones.
- En ambos `dialog` y `modal.js`, conservar título asociado, foco contenido, cierre por botón, Escape o fondo y retorno al disparador. Reservar espacio para cerrar y mantener el botón alcanzable durante el scroll. En móvil o altura menor a 640 px usar una columna y un solo panel desplazable con alto máximo de `100dvh - 2rem`. Eliminar el mínimo de 540 px del medio en ese modo. Ajustar el video al ancho disponible, conservar controles y pausa al cerrar.

## Criterios de entrega para Claude

Seguir [componentes de Astro](https://docs.astro.build/en/basics/astro-components/) y [estilos](https://docs.astro.build/en/guides/styling/) según `AGENTS.md`. Con las dependencias instaladas, iniciar con `pnpm exec astro dev --background`. Consultar `pnpm exec astro dev status` y `pnpm exec astro dev logs`. Al terminar, detener el servidor propio con `pnpm exec astro dev stop` y ejecutar `pnpm build`.

- [ ] Comparar antes y después a 320 × 568, 390 × 844, 768 × 1024, 1024 × 768 y 1440 × 900. Añadir 844 × 390 para diálogos y zoom al 200 %. Sin scroll horizontal de página, solapamientos, acentos recortados ni acciones ocultas. Verificar los objetivos de la tabla inicial.
- [ ] Recorrer 01 → 05 y 05 → 01 en ambos sentidos. En reposo, los cuatro bordes de cada «Ver proyecto» deben quedar dentro del artículo activo y su centro debe aceptar clic. La sección siguiente conserva su posición entre fichas al mismo ancho. Probar arrastre corto, largo, toque, scroll vertical y teclado.
- [ ] Abrir perfil y cinco casos con teclado. Comprobar orden de Tab y Mayús+Tab, foco de retorno, anuncio del proyecto activo y ausencia de enlaces inactivos en la tabulación. Probar video, destinos de la tabla, ambos enlaces al PDF, redes, reloj y copia con permiso concedido y denegado.
- [ ] Medir contraste en estados normal, hover y foco sobre cada fondo. Exigir 4,5:1 para texto normal y 3:1 para texto grande y controles esenciales. Usar foco de 2 px con separación de 3 px y contraste local, claro sobre Tha Vibbes. Objetivos táctiles de al menos 44 × 44 px. No comunicar acciones solo mediante color o cursor.
- [ ] Repetir con movimiento reducido, JS desactivado y carga interrumpida. Verificar que el contenido básico permanezca visible y que las doce tecnologías se lean sin movimiento. Registrar capturas de 01 y 05 en escritorio y móvil, resultado del build y cualquier prueba pendiente.
