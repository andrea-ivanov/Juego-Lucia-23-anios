/* ============================================================================
 *  LA RUEDA DEL AÑO — Regalo de 23 Cumpleaños para Lucía
 *  Motor 2D Top-Down Pixel Art (Vanilla JS + HTML5 Canvas)
 * ----------------------------------------------------------------------------
 *  CÓMO PERSONALIZAR ESTE JUEGO RÁPIDAMENTE:
 *   1. Tus sprites de Piskel -> Sección 1: `SPRITE_ASSETS`
 *   2. Mensajes románticos y carta de cumpleaños -> Sección 2 y Sección 4 (`STAGES`)
 *   3. Añadir nuevos escenarios -> Sección 3: `SCENES` (ver ejemplo comentado)
 * ============================================================================ */

'use strict';

/* ============================================================================
 * 1. CONFIGURACIÓN DE SPRITES (SPRITE_ASSETS)
 * ----------------------------------------------------------------------------
 * Soporta DOS formatos listos para usar:
 *
 *  A) `format: 'lpc'` -> Hojas exportadas desde Universal LPC Spritesheet
 *     Generator (64x64 por frame, filas de caminar: 8=arriba, 9=izq, 10=abajo,
 *     11=der, 9 columnas). ¡Ya está conectado `assets/sprites/lucia-curro.png`!
 *
 *  B) `format: 'grid'` -> Sprites exportados desde Piskel (PNG único o rejilla
 *     simple: filas 0=abajo, 1=arriba, 2=izq, 3=der; si es estático pon
 *     `cols: 1, rows: 1`).
 *
 * Si `src` está vacío ('') o el archivo aún no existe, el juego dibuja
 * automáticamente los sprites pixel art integrados sin dar ningún error.
 * ============================================================================ */
const SPRITE_ASSETS = {
  // Lucía en la fábrica de cosméticos (ya usa tu sprite LPC `lucia-curro.png`!)
  lucia_trabajo: {
    src: 'assets/sprites/lucia-curro.png',
    format: 'lpc',
    frameWidth: 64,
    frameHeight: 64,
    lpcRows: { up: 8, left: 9, down: 10, right: 11 },
    walkFrames: 8,
    renderWidth: 64,
    renderHeight: 64,
    footOffset: 2,
    portraitCrop: { sx: 14, sy: 10, sw: 34, sh: 34 },
  },

  // Lucía en Ballongo y exteriores (ropa cómoda/casual)
  // Cuando exportes su sprite (LPC o Piskel), pon aquí su ruta en `src`:
  lucia_casual: {
    src: '', // Ejemplo LPC: 'assets/sprites/lucia-ballongo.png' (con format: 'lpc')
    format: 'lpc',
    frameWidth: 64,
    frameHeight: 64,
    lpcRows: { up: 8, left: 9, down: 10, right: 11 },
    walkFrames: 8,
    renderWidth: 64,
    renderHeight: 64,
    footOffset: 2,
    portraitCrop: { sx: 14, sy: 10, sw: 34, sh: 34 },
  },

  // Tu personaje (el novio NPC)
  // Cuando exportes tu sprite (LPC o Piskel), pon aquí su ruta en `src`:
  novio: {
    src: '', // Ejemplo LPC: 'assets/sprites/novio.png' (con format: 'lpc')
    format: 'lpc',
    frameWidth: 64,
    frameHeight: 64,
    lpcRows: { up: 8, left: 9, down: 10, right: 11 },
    walkFrames: 8,
    renderWidth: 64,
    renderHeight: 64,
    footOffset: 2,
    portraitCrop: { sx: 14, sy: 10, sw: 34, sh: 34 },
  },
};

/* ============================================================================
 * 2. MENSAJE FINAL DE CUMPLEAÑOS (PERSONALIZABLE)
 * ----------------------------------------------------------------------------
 * Aparece al completar Yule (la última etapa de la Rueda del Año).
 * Cambia el título, los párrafos y la firma a tu gusto.
 * ============================================================================ */
const BIRTHDAY_FINALE = {
  kicker: 'Ciclo completado · Solsticio de Yule',
  title: '¡Feliz 23 Cumpleaños, Lucía!',
  letter:
    'De febrero a diciembre, entre fórmulas, risas y tardes en Ballongo,\n' +
    'cada vuelta del año es más bonita desde que la camino contigo.\n\n' +
    'Gracias por llenar de luz hasta la noche más larga.\n' +
    'Por tus 23 años y por todas las estaciones que nos quedan juntos. ♥',
};

/* ============================================================================
 * 3. ESCENARIOS (SCENES)
 * ----------------------------------------------------------------------------
 * Cada escenario define:
 *  - name: nombre visible en la tarjeta y en el selector de etapas
 *  - icon: emoji/icono breve para el HUD
 *  - bgSrc: ruta a su imagen de fondo en `assets/scenes/`
 *  - outfit: 'trabajo' (mono gris y gorrito blanco) o 'casual' (ropa cómoda)
 *  - showBoyfriend: true si apareces tú en la escena, false si no
 *  - spawn: posición inicial de Lucía { x, y, dir } en coordenadas 576x432
 *  - boyfriendPos: posición tuya { x, y, dir } cuando showBoyfriend es true
 *  - bounds: límites interiores caminables { left, right, top, bottom }
 *  - colliders: rectángulos sólidos (muebles/paredes) { x, y, w, h }
 *  - windows: rectángulos de ventanas para tintar el cielo según la estación
 *  - lamps: luces cálidas decorativas { x, y, r, color }
 *  - hotspots: puntos interactivos fijos del escenario
 *
 * CÓMO AÑADIR UN NUEVO ESCENARIO EN EL FUTURO:
 *  1. Guarda su fondo en `assets/scenes/mi_escena_bg.png` (proporción 4:3).
 *  2. Añade una entrada aquí en `SCENES`, por ejemplo:
 *     parque: {
 *       name: 'Nuestro Parque',
 *       icon: '🌿',
 *       bgSrc: 'assets/scenes/parque_bg.png',
 *       outfit: 'casual',
 *       showBoyfriend: true,
 *       fallbackPalette: { floor: '#6ca965', accent: '#4d8247', wall: '#3c6338' },
 *       spawn: { x: 288, y: 340, dir: 'up' },
 *       boyfriendPos: { x: 288, y: 210, dir: 'down' },
 *       bounds: { left: 40, right: 536, top: 110, bottom: 390 },
 *       colliders: [],
 *       windows: [],
 *       lamps: [],
 *       hotspots: [
 *         { id: 'salida', label: 'Sendero', x: 288, y: 380, radius: 42, isExit: true }
 *       ],
 *     }
 *  3. Referéncialo en cualquier etapa de `STAGES` cambiando `scene: 'parque'`.
 * ============================================================================ */
const WORLD_W = 576;
const WORLD_H = 432;

const SCENES = {
  trabajo: {
    name: 'Fábrica de cosméticos',
    shortName: 'Fábrica',
    icon: '🧴',
    bgSrc: 'assets/scenes/fabrica_bg.png',
    outfit: 'trabajo',
    showBoyfriend: false,
    fallbackPalette: { floor: '#eef4f8', accent: '#cde0ee', wall: '#d8e4ec' },
    spawn: { x: 288, y: 320, dir: 'up' },
    boyfriendPos: { x: 288, y: 245, dir: 'down' },
    bounds: { left: 32, right: 544, top: 136, bottom: 406 },
    colliders: [
      // Máquina y cinta transportadora (izquierda superior)
      { x: 28, y: 136, w: 230, h: 74 },
      // Lavabo de laboratorio (pared izquierda)
      { x: 28, y: 254, w: 34, h: 74 },
      // Mesa de formulación / trabajo (derecha superior)
      { x: 346, y: 152, w: 114, h: 58 },
      // Estanterías derechas de cosméticos
      { x: 516, y: 120, w: 34, h: 242 },
      // Pared inferior a la izquierda y derecha de la puerta de salida
      { x: 24, y: 372, w: 218, h: 60 },
      { x: 334, y: 372, w: 218, h: 60 },
      // Jambas interiores del marco de la puerta
      { x: 236, y: 342, w: 14, h: 36 },
      { x: 326, y: 342, w: 14, h: 36 },
    ],
    windows: [
      { x: 132, y: 55, w: 110, h: 48 },
      { x: 334, y: 55, w: 110, h: 48 },
    ],
    lamps: [],
    conveyor: { x: 74, y: 162, w: 176, h: 28 },
    hotspots: [
      {
        id: 'mesa_trabajo',
        label: 'Mesa de fórmulas',
        x: 403,
        y: 204,
        radius: 52,
        isPrimary: true,
      },
      {
        id: 'cinta',
        label: 'Cinta de cosméticos',
        x: 165,
        y: 204,
        radius: 52,
      },
      {
        id: 'puerta_salida',
        label: 'Puerta de salida',
        x: 288,
        y: 382,
        radius: 46,
        isExit: true,
      },
    ],
  },

  ballongo: {
    name: 'Casa en Ballongo',
    shortName: 'Ballongo',
    icon: '🏡',
    bgSrc: 'assets/scenes/ballongo_bg.png',
    outfit: 'casual',
    showBoyfriend: true,
    fallbackPalette: { floor: '#c9935b', accent: '#b37942', wall: '#ede0c8' },
    spawn: { x: 288, y: 318, dir: 'up' },
    boyfriendPos: { x: 288, y: 226, dir: 'down' },
    bounds: { left: 46, right: 530, top: 158, bottom: 378 },
    colliders: [
      // Estantería de libros (arriba izquierda)
      { x: 66, y: 146, w: 74, h: 36 },
      // Mueble pequeño + Monstera (arriba derecha)
      { x: 432, y: 146, w: 40, h: 36 },
      { x: 480, y: 148, w: 44, h: 40 },
      // Consola pared derecha
      { x: 510, y: 184, w: 26, h: 56 },
      // Sofá + lámpara de pie (izquierda)
      { x: 42, y: 210, w: 66, h: 120 },
      { x: 46, y: 326, w: 32, h: 42 },
      // Mesa de centro sobre la alfombra
      { x: 122, y: 244, w: 46, h: 64 },
      // Mesa de comedor y sillas (derecha)
      { x: 428, y: 236, w: 102, h: 100 },
    ],
    windows: [
      { x: 164, y: 72, w: 50, h: 48 },
      { x: 364, y: 72, w: 50, h: 48 },
    ],
    lamps: [
      { x: 63, y: 306, r: 58, color: 'rgba(255, 214, 130, 0.24)' },
      { x: 493, y: 256, r: 46, color: 'rgba(255, 200, 110, 0.26)' },
    ],
    hotspots: [
      {
        id: 'mesa_salon',
        label: 'Mesa con vela',
        x: 424,
        y: 286,
        radius: 52,
      },
      {
        id: 'sofa_cafe',
        label: 'Rincón del café',
        x: 166,
        y: 276,
        radius: 50,
      },
      {
        id: 'puerta_casa',
        label: 'Siguiente estación',
        x: 288,
        y: 378,
        radius: 36,
        isExit: true,
      },
    ],
  },
};

/* ============================================================================
 * 4. ETAPAS DEL AÑO — LA RUEDA DEL AÑO (STAGES)
 * ----------------------------------------------------------------------------
 * Ordenadas de enero a diciembre (ciclo anual completo).
 * Aquí puedes editar fácilmente TODOS los mensajes románticos, diálogos del
 * novio, pistas de cada etapa y asignar cualquier escenario definido en SCENES.
 * ============================================================================ */
const STAGES = [
  {
    id: 'imbolc',
    name: 'Imbolc',
    date: '1–2 de febrero',
    description:
      'Primeros indicios de primavera, limpieza y preparación de semillas/proyectos.',
    scene: 'trabajo',
    emblem: 'imbolc',
    accentColor: '#9cd8f5',
    outfitColor: '#7ca7c4',
    atmosphere: {
      tint: 'rgba(130, 195, 245, 0.14)',
      windowSky: 'rgba(175, 224, 255, 0.35)',
      sunbeam: 'rgba(210, 240, 255, 0.16)',
      particles: 'snow',
    },
    objectiveStart: 'Revisa la mesa de fórmulas de Imbolc',
    objectiveAfterPrimary: 'Sal por la puerta hacia la siguiente estación',
    interactions: {
      mesa_trabajo: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Qué fresco hace esta mañana de febrero… pero ya se nota que los días empiezan a alargarse.',
        },
        {
          speaker: 'Nota en la mesa',
          portrait: 'note',
          text: '«Fórmula de Imbolc: 100% ilusión por todos los proyectos nuevos que estás sembrando este año. ¡Estoy súper orgulloso de ti! ♥»',
        },
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: '¡Qué detalle! Turno listo y todo impecable. Ya puedo salir por la puerta hacia casa.',
        },
      ],
      cinta: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Los botes salen relucientes por la cinta. Limpieza, orden y energía nueva para arrancar el año.',
        },
      ],
    },
    exitLockedText:
      'Antes de terminar el turno, echa un vistazo a la mesa de fórmulas (a la derecha).',
    exitReadyText: 'Turno terminado. ¡Camino a casa mientras despierta la primavera!',
  },

  {
    id: 'ostara',
    name: 'Ostara',
    date: '20–21 de marzo',
    description:
      'Equinoccio de primavera; equilibrio entre luz y oscuridad y despertar exterior.',
    scene: 'ballongo',
    emblem: 'ostara',
    accentColor: '#9be0a8',
    outfitColor: '#7ec994',
    atmosphere: {
      tint: 'rgba(142, 230, 165, 0.11)',
      windowSky: 'rgba(182, 245, 198, 0.32)',
      sunbeam: 'rgba(225, 255, 210, 0.18)',
      particles: 'petals',
    },
    objectiveStart: 'Habla con tu novio en Ballongo',
    objectiveAfterPrimary: 'Explora Ballongo o ve a la puerta para seguir',
    boyfriendDialogue: [
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: '¡Bienvenida a Ballongo, mi amor! Mira cuánta luz entra hoy por las ventanas.',
      },
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: 'En Ostara el día y la noche encuentran su equilibrio… igual que yo lo encuentro siempre que estoy contigo.',
      },
      {
        speaker: 'Lucía',
        portrait: 'lucia',
        text: 'Me encanta cómo huele la casa en primavera. ¡Qué gusto llegar aquí!',
      },
    ],
    interactions: {
      mesa_salon: [
        {
          speaker: 'Ballongo',
          portrait: 'note',
          text: 'Una velita encendida celebra el equinoccio de primavera. Todo empieza a brotar ahí fuera.',
        },
      ],
      sofa_cafe: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Un cafecito templado y un buen libro en nuestro sofá… plan imbatible de marzo.',
        },
      ],
    },
  },

  {
    id: 'beltane',
    name: 'Beltane',
    date: '1 de mayo',
    description:
      'Plenitud de primavera, fertilidad y cuidado de lo que empieza a crecer.',
    scene: 'trabajo',
    emblem: 'beltane',
    accentColor: '#f5a3be',
    outfitColor: '#e586a5',
    atmosphere: {
      tint: 'rgba(255, 175, 200, 0.11)',
      windowSky: 'rgba(255, 210, 224, 0.3)',
      sunbeam: 'rgba(255, 232, 188, 0.2)',
      particles: 'pollen',
    },
    objectiveStart: 'Inspecciona la mesa de fórmulas de mayo',
    objectiveAfterPrimary: 'Dirígete a la puerta de salida',
    interactions: {
      mesa_trabajo: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: '¡Mayo en pleno esplendor! Esta crema floral huele increíble, como una tarde entera de primavera.',
        },
        {
          speaker: 'Nota escondida',
          portrait: 'note',
          text: '«Que todo lo bonito que cuidas con tanto mimo siga creciendo fuerte. Gracias por tu cariño cada día, Lucía. 🌸»',
        },
      ],
      cinta: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Lote de Beltane en marcha: frascos rosas, menta y lavanda desfilando perfectos.',
        },
      ],
    },
    exitLockedText:
      'Pásate primero por la mesa de fórmulas para revisar la mezcla de Beltane.',
    exitReadyText: '¡Todo listo! Ya casi se siente el calor del verano.',
  },

  {
    id: 'litha',
    name: 'Litha / Midsommar',
    date: '21 de junio',
    description:
      'Solsticio de verano; día más largo, máxima luz y celebración de la abundancia.',
    scene: 'ballongo',
    emblem: 'litha',
    accentColor: '#ffd466',
    outfitColor: '#f2b84b',
    atmosphere: {
      tint: 'rgba(255, 205, 85, 0.15)',
      windowSky: 'rgba(255, 232, 140, 0.42)',
      sunbeam: 'rgba(255, 234, 130, 0.26)',
      particles: 'sunmotes',
    },
    objectiveStart: 'Celebra el solsticio con tu novio',
    objectiveAfterPrimary: 'Disfruta de la luz o cruza la puerta para continuar',
    boyfriendDialogue: [
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: '¡Feliz Litha, Lucía! Hoy es el día más largo del año y parece que el sol no quiere irse.',
      },
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: 'Aunque con la luz que traes tú a mi vida, cualquier día a tu lado se siente como pleno verano. ☀️',
      },
      {
        speaker: 'Lucía',
        portrait: 'lucia',
        text: '¡Qué cursi eres… pero me encanta! Brindemos por todo lo bueno de este año.',
      },
    ],
    interactions: {
      mesa_salon: [
        {
          speaker: 'Ballongo',
          portrait: 'note',
          text: 'El sol dorado del solsticio baña toda la mesa de madera. Abundancia, risas y noches templadas.',
        },
      ],
      sofa_cafe: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Aquí se está fresquito después del calor de junio. ¡Qué paz da Ballongo!',
        },
      ],
    },
  },

  {
    id: 'lughnasadh',
    name: 'Lughnasadh / Lammas',
    date: '1 de agosto',
    description:
      'Primera cosecha del grano y agradecimiento por el sustento.',
    scene: 'trabajo',
    emblem: 'lughnasadh',
    accentColor: '#f2b35e',
    outfitColor: '#d99543',
    atmosphere: {
      tint: 'rgba(245, 178, 86, 0.13)',
      windowSky: 'rgba(255, 214, 138, 0.36)',
      sunbeam: 'rgba(255, 212, 125, 0.22)',
      particles: 'grain',
    },
    objectiveStart: 'Comprueba la primera cosecha en la mesa',
    objectiveAfterPrimary: 'Sal por la puerta hacia el otoño',
    interactions: {
      mesa_trabajo: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Agosto ya… Da vértigo ver todo lo que hemos avanzado desde febrero.',
        },
        {
          speaker: 'Nota dorada',
          portrait: 'note',
          text: '«Hoy toca agradecer todo tu esfuerzo, tu constancia y la suerte enorme de compartir el camino contigo. 🌾»',
        },
      ],
      cinta: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Todo el trabajo de meses recogiendo sus frutos. ¡Qué satisfacción ver el resultado!',
        },
      ],
    },
    exitLockedText:
      'Revisa la mesa de trabajo antes de salir para recoger la nota de Lughnasadh.',
    exitReadyText: 'Con gratitud en el corazón, llega la brisa dorada de septiembre.',
  },

  {
    id: 'mabon',
    name: 'Mabon',
    date: '22–23 de septiembre',
    description:
      'Equinoccio de otoño; balance, recogida de frutos y preparación para el frío.',
    scene: 'ballongo',
    emblem: 'mabon',
    accentColor: '#e88b52',
    outfitColor: '#c96b42',
    atmosphere: {
      tint: 'rgba(232, 126, 58, 0.15)',
      windowSky: 'rgba(245, 165, 95, 0.38)',
      sunbeam: 'rgba(255, 182, 108, 0.2)',
      particles: 'leaves',
    },
    objectiveStart: 'Habla con tu novio en la tarde otoñal',
    objectiveAfterPrimary: 'Cuando quieras, pasa a la siguiente etapa',
    boyfriendDialogue: [
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: 'Mira qué colores tan bonitos tiene hoy el atardecer de septiembre.',
      },
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: 'En Mabon hacemos balance del año… y mi balance es facilísimo: lo mejor de cada mes eres tú, Lucía. 🍂',
      },
      {
        speaker: 'Lucía',
        portrait: 'lucia',
        text: 'Ya apetece mantita, sofá y tardes largas en Ballongo.',
      },
    ],
    interactions: {
      mesa_salon: [
        {
          speaker: 'Ballongo',
          portrait: 'note',
          text: 'La llama de la vela brilla más cálida ahora que las tardes refrescan.',
        },
      ],
      sofa_cafe: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Huele a café recién hecho y hojas de otoño. El hogar perfecto para prepararse para el frío.',
        },
      ],
    },
  },

  {
    id: 'samhain',
    name: 'Samhain',
    date: '31 de octubre – 1 de noviembre',
    description:
      'Cierre del ciclo agrícola, memoria de quienes partieron y recogimiento invernal.',
    scene: 'trabajo',
    emblem: 'samhain',
    accentColor: '#c494f2',
    outfitColor: '#8d6bb5',
    atmosphere: {
      tint: 'rgba(84, 52, 130, 0.22)',
      windowSky: 'rgba(72, 46, 118, 0.55)',
      sunbeam: 'rgba(235, 168, 110, 0.14)',
      particles: 'lanterns',
    },
    objectiveStart: 'Revisa el último turno en la mesa de fórmulas',
    objectiveAfterPrimary: 'Vuelve a casa por la puerta de salida',
    interactions: {
      mesa_trabajo: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Ya ha anochecido fuera… Samhain siempre tiene un silencio especial que invita a recordar con cariño.',
        },
        {
          speaker: 'Nota junto a los frascos',
          portrait: 'note',
          text: '«Cuando el mundo afuera se vuelve oscuro y frío, recuerda que en Ballongo siempre tienes tu refugio y mis brazos esperándote. 🕯️»',
        },
      ],
      cinta: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Cerrando el ciclo con calma. Ya casi llegamos al solsticio de invierno… ¡y a una fecha muy especial!',
        },
      ],
    },
    exitLockedText:
      'Acércate a la mesa de trabajo para cerrar este turno de Samhain.',
    exitReadyText: 'Volviendo a Ballongo para la noche más mágica del año…',
  },

  {
    id: 'yule',
    name: 'Yule',
    date: '21 de diciembre',
    description:
      'Solsticio de invierno; la noche más larga y el regreso gradual de la luz.',
    scene: 'ballongo',
    emblem: 'yule',
    accentColor: '#8ec7ff',
    outfitColor: '#c94c5c',
    isFinale: true,
    atmosphere: {
      tint: 'rgba(56, 92, 158, 0.22)',
      windowSky: 'rgba(42, 68, 128, 0.62)',
      sunbeam: 'rgba(255, 224, 152, 0.16)',
      particles: 'yule',
      fairyLights: true,
    },
    objectiveStart: 'Acércate a tu novio para tu sorpresa de Yule ♥',
    objectiveAfterPrimary: 'Habla con tu novio para abrir la sorpresa final',
    boyfriendDialogue: [
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: '¡Has llegado al final de la Rueda del Año, Lucía! Fuera cae la nieve en la noche más larga…',
      },
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: '…pero aquí dentro ya vuelve a nacer la luz, porque estamos celebrando tu cumpleaños. ✨',
      },
      {
        speaker: 'Tu novio',
        portrait: 'novio',
        text: '¡Felices 23 años, mi amor! Tengo un mensaje especial preparado para ti…',
      },
    ],
    interactions: {
      mesa_salon: [
        {
          speaker: 'Ballongo',
          portrait: 'note',
          text: 'La vela de Yule brilla dorada dando la bienvenida a la nueva luz… y a los 23 años de Lucía.',
        },
      ],
      sofa_cafe: [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: 'Luces cálidas, nieve tras la ventana y nosotros juntos en Ballongo. No pediría nada más.',
        },
      ],
    },
  },
];

/* ============================================================================
 * 5. MOTOR DE SONIDO RETRO 16-BIT (WEB AUDIO API SIN ARCHIVOS EXTERNOS)
 * ============================================================================ */
const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'triangle', vol = 0.08, delay = 0) {
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  return {
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
    step() {
      tone(140 + Math.random() * 25, 0.04, 'triangle', 0.025);
    },
    blip(speaker) {
      const base = speaker === 'Lucía' ? 540 : speaker === 'Tu novio' ? 370 : 450;
      tone(base + Math.random() * 45, 0.045, 'square', 0.022);
    },
    interact() {
      tone(523.25, 0.09, 'triangle', 0.07, 0);
      tone(659.25, 0.11, 'triangle', 0.07, 0.06);
      tone(783.99, 0.15, 'triangle', 0.07, 0.12);
    },
    stageChange() {
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        tone(f, 0.18, 'triangle', 0.065, i * 0.075);
      });
    },
    birthdayJingle() {
      // Breve melodía cálida estilo cajita de música ("Cumpleaños Feliz")
      const notes = [
        [261.63, 0.22], [261.63, 0.18], [293.66, 0.36], [261.63, 0.36],
        [349.23, 0.36], [329.63, 0.62],
        [261.63, 0.22], [261.63, 0.18], [293.66, 0.36], [261.63, 0.36],
        [392.0, 0.36], [349.23, 0.68],
      ];
      let t = 0.05;
      for (const [freq, dur] of notes) {
        tone(freq, dur * 0.9, 'triangle', 0.075, t);
        tone(freq * 2, dur * 0.6, 'sine', 0.025, t);
        t += dur;
      }
    },
  };
})();

/* ============================================================================
 * 6. CARGADOR DE IMÁGENES (ESCENAS + SPRITES REEMPLAZABLES DE PISKEL)
 * ============================================================================ */
const loadedImages = {
  scenes: {},
  sprites: {},
};

function preloadAssets() {
  Object.entries(SCENES).forEach(([key, sc]) => {
    if (!sc.bgSrc) return;
    const img = new Image();
    img.onload = () => {
      loadedImages.scenes[key] = img;
    };
    img.src = sc.bgSrc;
  });

  Object.entries(SPRITE_ASSETS).forEach(([key, cfg]) => {
    if (!cfg.src) return;
    const img = new Image();
    img.onload = () => {
      loadedImages.sprites[key] = img;
    };
    img.src = cfg.src;
  });
}

/* ============================================================================
 * 7. SPRITES PIXEL ART PROCEDURALES (PLACEHOLDERS BONITOS 16-BIT)
 *    Se usan automáticamente mientras `SPRITE_ASSETS[...].src` esté vacío.
 * ============================================================================ */
const spriteCache = new Map();

function makePixelCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  return { c, x };
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function getProceduralCharacter(kind, dir, frame, accentHex = '#7ec994') {
  const cacheKey = `${kind}_${dir}_${frame}_${accentHex}`;
  if (spriteCache.has(cacheKey)) return spriteCache.get(cacheKey);

  // Matriz lógica 18 x 24 píxeles (se dibuja nítida a 2x = 36 x 48 px)
  const { c, x } = makePixelCanvas(18, 24);
  const out = '#251d33';
  const skin = '#f7cba8';
  const skinShade = '#e3ab86';
  const blush = '#f0949c';

  const stepL = frame === 1 ? -1 : frame === 3 ? 1 : 0;
  const stepR = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  const bob = frame === 1 || frame === 3 ? -1 : 0;

  if (kind === 'lucia_trabajo') {
    const hair = '#59372a';
    const cap = '#ffffff';
    const capShade = '#d9e5f0';
    const suit = '#8f9aa6';
    const suitHi = '#aeb9c4';
    const suitShade = '#6b7582';
    const boot = '#464d59';

    // Cabeza + gorrito de seguridad blanco
    px(x, 5, 1 + bob, 8, 1, out);
    px(x, 4, 2 + bob, 10, 4, out);
    px(x, 5, 2 + bob, 8, 2, cap);
    px(x, 5, 4 + bob, 8, 1, capShade);
    px(x, 6, 2 + bob, 4, 1, '#ffffff');

    // Mechoncito de pelo y cara
    px(x, 4, 5 + bob, 10, 6, out);
    if (dir === 'up') {
      px(x, 5, 5 + bob, 8, 5, hair);
      px(x, 6, 5 + bob, 6, 1, capShade);
    } else if (dir === 'left') {
      px(x, 5, 5 + bob, 7, 5, skin);
      px(x, 10, 5 + bob, 3, 5, hair);
      px(x, 6, 7 + bob, 1, 2, out);
      px(x, 5, 9 + bob, 1, 1, blush);
    } else if (dir === 'right') {
      px(x, 6, 5 + bob, 7, 5, skin);
      px(x, 5, 5 + bob, 3, 5, hair);
      px(x, 11, 7 + bob, 1, 2, out);
      px(x, 12, 9 + bob, 1, 1, blush);
    } else {
      px(x, 5, 5 + bob, 8, 5, skin);
      px(x, 5, 5 + bob, 1, 4, hair);
      px(x, 12, 5 + bob, 1, 4, hair);
      px(x, 7, 7 + bob, 1, 2, out);
      px(x, 10, 7 + bob, 1, 2, out);
      px(x, 6, 9 + bob, 1, 1, blush);
      px(x, 11, 9 + bob, 1, 1, blush);
    }

    // Mono gris de trabajo
    px(x, 4, 11 + bob, 10, 8, out);
    px(x, 5, 11 + bob, 8, 7, suit);
    px(x, 6, 11 + bob, 6, 2, suitHi);
    px(x, 8, 11 + bob, 2, 7, suitShade); // cremallera central
    px(x, 5, 16 + bob, 8, 1, '#58616e'); // cinturón
    // Brazos
    px(x, 3, 12 + bob, 2, 5, out);
    px(x, 13, 12 + bob, 2, 5, out);
    px(x, 4, 12 + bob, 1, 4, suitHi);
    px(x, 13, 12 + bob, 1, 4, suitHi);
    px(x, 4, 16 + bob, 1, 1, skinShade);
    px(x, 13, 16 + bob, 1, 1, skinShade);

    // Piernas + botas de seguridad
    px(x, 5, 18 + stepL, 3, 4, out);
    px(x, 10, 18 + stepR, 3, 4, out);
    px(x, 6, 18 + stepL, 2, 2, suitShade);
    px(x, 10, 18 + stepR, 2, 2, suitShade);
    px(x, 5, 20 + stepL, 3, 2, boot);
    px(x, 10, 20 + stepR, 3, 2, boot);
  } else if (kind === 'lucia_casual') {
    // Coherente con `lucia-curro.png`: melena rizada cobriza y gafas redondas
    const hair = '#9e4b26';
    const hairHi = '#c76c38';
    const glasses = '#46374f';
    const top = accentHex;
    const jeans = '#4a648c';
    const shoes = '#e8dfd1';

    // Melena larga rizada de Lucía
    px(x, 3, 1 + bob, 12, 11, out);
    px(x, 4, 2 + bob, 10, 4, hair);
    px(x, 6, 2 + bob, 5, 1, hairHi);
    if (dir === 'up') {
      px(x, 4, 3 + bob, 10, 9, hair);
      px(x, 5, 4 + bob, 2, 6, hairHi);
      px(x, 10, 5 + bob, 2, 5, hairHi);
    } else if (dir === 'left') {
      px(x, 5, 5 + bob, 6, 5, skin);
      px(x, 10, 4 + bob, 4, 8, hair);
      px(x, 11, 5 + bob, 2, 4, hairHi);
      px(x, 5, 7 + bob, 3, 2, glasses);
      px(x, 6, 7 + bob, 1, 2, out);
      px(x, 5, 9 + bob, 1, 1, blush);
    } else if (dir === 'right') {
      px(x, 7, 5 + bob, 6, 5, skin);
      px(x, 4, 4 + bob, 4, 8, hair);
      px(x, 5, 5 + bob, 2, 4, hairHi);
      px(x, 10, 7 + bob, 3, 2, glasses);
      px(x, 11, 7 + bob, 1, 2, out);
      px(x, 12, 9 + bob, 1, 1, blush);
    } else {
      px(x, 5, 5 + bob, 8, 5, skin);
      px(x, 3, 4 + bob, 3, 8, hair);
      px(x, 12, 4 + bob, 3, 8, hair);
      px(x, 4, 5 + bob, 1, 5, hairHi);
      px(x, 13, 5 + bob, 1, 5, hairHi);
      px(x, 6, 4 + bob, 6, 1, hair); // flequillo
      // Gafitas redondas + ojos
      px(x, 6, 7 + bob, 6, 1, glasses);
      px(x, 7, 7 + bob, 1, 2, out);
      px(x, 10, 7 + bob, 1, 2, out);
      px(x, 6, 9 + bob, 1, 1, blush);
      px(x, 11, 9 + bob, 1, 1, blush);
    }

    // Jersey / camiseta cómoda adaptada a la estación
    px(x, 4, 11 + bob, 10, 6, out);
    px(x, 5, 11 + bob, 8, 5, top);
    px(x, 7, 11 + bob, 4, 1, '#fff6e8'); // cuello bonito
    // Brazos
    px(x, 3, 12 + bob, 2, 5, out);
    px(x, 13, 12 + bob, 2, 5, out);
    px(x, 4, 12 + bob, 1, 3, top);
    px(x, 13, 12 + bob, 1, 3, top);
    px(x, 4, 15 + bob, 1, 1, skin);
    px(x, 13, 15 + bob, 1, 1, skin);

    // Pantalón vaquero + zapatillas
    px(x, 5, 16 + bob, 8, 3, out);
    px(x, 5, 16 + bob, 8, 2, jeans);
    px(x, 5, 18 + stepL, 3, 4, out);
    px(x, 10, 18 + stepR, 3, 4, out);
    px(x, 6, 18 + stepL, 2, 2, jeans);
    px(x, 10, 18 + stepR, 2, 2, jeans);
    px(x, 5, 20 + stepL, 3, 2, shoes);
    px(x, 10, 20 + stepR, 3, 2, shoes);
  } else {
    // NPC Novio (jersey cálido azul marino / verde bosque + sonrisa)
    const hair = '#3b2b26';
    const hairHi = '#574139';
    const sweater = '#3e5c76';
    const sweaterHi = '#587d9c';
    const pants = '#383d4d';
    const shoes = '#594236';

    // Pelo corto + cabeza
    px(x, 4, 1 + bob, 10, 10, out);
    px(x, 5, 2 + bob, 8, 3, hair);
    px(x, 6, 2 + bob, 4, 1, hairHi);
    if (dir === 'up') {
      px(x, 5, 3 + bob, 8, 7, hair);
    } else if (dir === 'left') {
      px(x, 5, 5 + bob, 7, 5, skin);
      px(x, 10, 4 + bob, 3, 4, hair);
      px(x, 6, 7 + bob, 1, 2, out);
    } else if (dir === 'right') {
      px(x, 6, 5 + bob, 7, 5, skin);
      px(x, 5, 4 + bob, 3, 4, hair);
      px(x, 11, 7 + bob, 1, 2, out);
    } else {
      px(x, 5, 5 + bob, 8, 5, skin);
      px(x, 7, 7 + bob, 1, 2, out);
      px(x, 10, 7 + bob, 1, 2, out);
      px(x, 8, 9 + bob, 2, 1, '#c97e6d'); // pequeña sonrisa
    }

    // Jersey cómodo
    px(x, 3, 11 + bob, 12, 7, out);
    px(x, 4, 11 + bob, 10, 6, sweater);
    px(x, 5, 11 + bob, 8, 2, sweaterHi);
    px(x, 7, 11 + bob, 4, 1, '#f0e6d2');
    px(x, 4, 16 + bob, 1, 1, skin);
    px(x, 13, 16 + bob, 1, 1, skin);

    // Pantalón y zapatillas
    px(x, 5, 18 + stepL, 3, 4, out);
    px(x, 10, 18 + stepR, 3, 4, out);
    px(x, 6, 18 + stepL, 2, 2, pants);
    px(x, 10, 18 + stepR, 2, 2, pants);
    px(x, 5, 20 + stepL, 3, 2, shoes);
    px(x, 10, 20 + stepR, 3, 2, shoes);
  }

  spriteCache.set(cacheKey, c);
  return c;
}

function drawCharacterSprite(ctx, spriteKey, cx, footY, dir, frame, accentHex, isMoving = false) {
  // Sombra suave bajo los pies
  ctx.fillStyle = 'rgba(20, 14, 30, 0.34)';
  ctx.beginPath();
  ctx.ellipse(Math.round(cx), Math.round(footY - 2), 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const customImg = loadedImages.sprites[spriteKey];
  const cfg = SPRITE_ASSETS[spriteKey];

  if (customImg && cfg) {
    if (cfg.format === 'lpc') {
      const lpcRows = cfg.lpcRows || { up: 8, left: 9, down: 10, right: 11 };
      const row = lpcRows[dir] ?? 10;
      const walkCount = cfg.walkFrames || 8;
      const col = isMoving ? 1 + (frame % walkCount) : 0;
      const sx = col * cfg.frameWidth;
      const sy = row * cfg.frameHeight;
      const rw = cfg.renderWidth || 64;
      const rh = cfg.renderHeight || 64;
      const footOffset = cfg.footOffset ?? 4;

      ctx.drawImage(
        customImg,
        sx, sy, cfg.frameWidth, cfg.frameHeight,
        Math.round(cx - rw / 2), Math.round(footY - rh + footOffset), rw, rh
      );
      return;
    }

    const dirRow = { down: 0, up: 1, left: 2, right: 3 }[dir] ?? 0;
    const rows = cfg.rows || 1;
    const cols = cfg.cols || 1;
    const row = rows > 1 ? Math.min(dirRow, rows - 1) : 0;
    const col = cols > 1 ? (isMoving ? frame % cols : 0) : 0;
    const sx = col * cfg.frameWidth;
    const sy = row * cfg.frameHeight;
    const rw = cfg.renderWidth || 40;
    const rh = cfg.renderHeight || 48;
    const bounce = cols === 1 && isMoving && (frame % 2 === 1) ? -2 : 0;

    ctx.save();
    if (rows === 1 && dir === 'left') {
      ctx.translate(Math.round(cx), 0);
      ctx.scale(-1, 1);
      ctx.drawImage(
        customImg,
        sx, sy, cfg.frameWidth, cfg.frameHeight,
        -Math.round(rw / 2), Math.round(footY - rh + bounce), rw, rh
      );
    } else {
      ctx.drawImage(
        customImg,
        sx, sy, cfg.frameWidth, cfg.frameHeight,
        Math.round(cx - rw / 2), Math.round(footY - rh + bounce), rw, rh
      );
    }
    ctx.restore();
    return;
  }

  // Sprite procedural pixel art (18x24 escalado exactamente x2 -> 36x48)
  const procFrame = isMoving ? frame % 4 : 0;
  const spr = getProceduralCharacter(spriteKey, dir, procFrame, accentHex);
  const rw = 36;
  const rh = 48;
  ctx.drawImage(spr, Math.round(cx - rw / 2), Math.round(footY - rh), rw, rh);
}

/* ============================================================================
 * 8. EMBLEMAS PIXEL ART PARA LAS 8 ETAPAS DE LA RUEDA DEL AÑO
 * ============================================================================ */
function drawSabbatEmblem(canvas, emblemKey) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Dibujamos en una cuadrícula de 16x16 escalada al tamaño del canvas
  const s = w / 16;
  const r = (gx, gy, gw, gh, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(gx * s), Math.round(gy * s), Math.ceil(gw * s), Math.ceil(gh * s));
  };

  switch (emblemKey) {
    case 'imbolc': // Vela blanca y llama dorada sobre nieve azul
      r(3, 12, 10, 2, '#9cd8f5');
      r(6, 7, 4, 6, '#f7f9fc');
      r(7, 7, 1, 6, '#d9e6f2');
      r(7, 4, 2, 3, '#ffbe4f');
      r(7, 2, 2, 2, '#fff29c');
      r(4, 5, 1, 1, '#d8f2ff');
      r(11, 4, 1, 1, '#d8f2ff');
      break;
    case 'ostara': // Brote verde primaveral y flores
      r(7, 7, 2, 7, '#5fb878');
      r(4, 8, 3, 2, '#7fd996');
      r(9, 7, 3, 2, '#7fd996');
      r(6, 4, 4, 3, '#ffd2e2');
      r(7, 5, 2, 1, '#ffe375');
      r(5, 13, 6, 1, '#7a5a44');
      break;
    case 'beltane': // Corona de flores rosa y dorado
      r(5, 3, 6, 2, '#5db573');
      r(5, 11, 6, 2, '#5db573');
      r(3, 5, 2, 6, '#5db573');
      r(11, 5, 2, 6, '#5db573');
      r(5, 3, 2, 2, '#ff8cb3');
      r(10, 4, 2, 2, '#ffe173');
      r(4, 10, 2, 2, '#ffe173');
      r(10, 10, 2, 2, '#ff8cb3');
      r(7, 6, 2, 4, '#ffd27d');
      break;
    case 'litha': // Sol radiante del solsticio
      r(5, 5, 6, 6, '#ffcf4d');
      r(6, 6, 4, 4, '#fff2a6');
      r(7, 2, 2, 2, '#ffae33');
      r(7, 12, 2, 2, '#ffae33');
      r(2, 7, 2, 2, '#ffae33');
      r(12, 7, 2, 2, '#ffae33');
      r(3, 3, 2, 2, '#ffd966');
      r(11, 3, 2, 2, '#ffd966');
      r(3, 11, 2, 2, '#ffd966');
      r(11, 11, 2, 2, '#ffd966');
      break;
    case 'lughnasadh': // Espiga dorada de trigo
      r(7, 3, 2, 11, '#d99538');
      r(5, 4, 2, 2, '#ffd166');
      r(9, 4, 2, 2, '#ffd166');
      r(5, 7, 2, 2, '#f4b942');
      r(9, 7, 2, 2, '#f4b942');
      r(6, 10, 4, 1, '#ffe599');
      r(4, 11, 2, 2, '#e3a544');
      r(10, 11, 2, 2, '#e3a544');
      break;
    case 'mabon': // Hoja de otoño cálida
      r(7, 3, 2, 10, '#a64d2e');
      r(5, 4, 6, 6, '#e8783a');
      r(4, 6, 8, 3, '#f29e4c');
      r(6, 5, 4, 2, '#ffd166');
      r(7, 12, 2, 2, '#7d442b');
      break;
    case 'samhain': // Luna creciente y chispa de vela
      r(6, 3, 5, 2, '#e8d5ff');
      r(4, 5, 3, 6, '#d3b2fa');
      r(6, 11, 5, 2, '#e8d5ff');
      r(9, 7, 2, 3, '#ffb85c');
      r(10, 6, 1, 1, '#fff3b0');
      break;
    case 'yule': // Estrella invernal y acebo
    default:
      r(7, 2, 2, 12, '#ffe999');
      r(2, 7, 12, 2, '#ffe999');
      r(5, 5, 6, 6, '#ffffff');
      r(4, 11, 3, 2, '#4ea36b');
      r(9, 11, 3, 2, '#4ea36b');
      r(7, 11, 2, 2, '#e85866');
      break;
  }
}

function drawTitleWheel(canvas, angle) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  ctx.clearRect(0, 0, w, h);

  // Estrellas de fondo
  const stars = [
    [10, 14], [68, 12], [14, 66], [66, 64], [40, 6], [72, 38], [8, 40],
  ];
  stars.forEach(([sx, sy], i) => {
    ctx.fillStyle = (Math.floor(angle * 4 + i) % 2 === 0) ? '#fff3c4' : '#a89ac9';
    ctx.fillRect(sx, sy, 2, 2);
  });

  // Aro exterior de la Rueda del Año
  ctx.strokeStyle = '#e6b86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.stroke();

  // 8 radios con el color de cada estación
  STAGES.forEach((st, i) => {
    const a = angle + (i * Math.PI * 2) / 8 - Math.PI / 2;
    const x2 = cx + Math.cos(a) * 25;
    const y2 = cy + Math.sin(a) * 25;
    ctx.strokeStyle = st.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.fillStyle = st.accentColor;
    ctx.fillRect(Math.round(x2 - 2), Math.round(y2 - 2), 4, 4);
  });

  // Centro dorado con corazón
  ctx.fillStyle = '#241d3c';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff2cf';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f28b9c';
  ctx.fillRect(cx - 3, cy - 2, 2, 2);
  ctx.fillRect(cx + 1, cy - 2, 2, 2);
  ctx.fillRect(cx - 3, cy, 6, 2);
  ctx.fillRect(cx - 1, cy + 2, 2, 2);
}

/* ============================================================================
 * 9. ESTADO PRINCIPAL DEL JUEGO
 * ============================================================================ */
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
canvas.width = WORLD_W;
canvas.height = WORLD_H;
ctx.imageSmoothingEnabled = false;

const ui = {
  hudEmblem: document.getElementById('hud-emblem'),
  hudStageName: document.getElementById('hud-stage-name'),
  hudStageMeta: document.getElementById('hud-stage-meta'),
  objectivePill: document.getElementById('objective-pill'),
  sceneFade: document.getElementById('scene-fade'),
  btnStages: document.getElementById('btn-stages'),
  btnAudio: document.getElementById('btn-audio'),
  btnInteract: document.getElementById('btn-interact'),
  dpadZone: document.getElementById('dpad-zone'),
  dpadBtns: Array.from(document.querySelectorAll('.dpad-btn')),

  dialogueBox: document.getElementById('dialogue-box'),
  dialoguePortrait: document.getElementById('dialogue-portrait'),
  dialogueSpeaker: document.getElementById('dialogue-speaker'),
  dialogueText: document.getElementById('dialogue-text'),
  dialogueChoices: document.getElementById('dialogue-choices'),
  dialogueNext: document.getElementById('dialogue-next'),

  titleScreen: document.getElementById('title-screen'),
  titleWheelCanvas: document.getElementById('title-wheel-canvas'),
  btnStartGame: document.getElementById('btn-start-game'),
  btnTitleStages: document.getElementById('btn-title-stages'),

  stageCard: document.getElementById('stage-card'),
  stageCardBox: document.getElementById('stage-card-box'),
  cardKicker: document.getElementById('card-kicker'),
  stageEmblemCanvas: document.getElementById('stage-emblem-canvas'),
  cardTitle: document.getElementById('card-title'),
  cardDate: document.getElementById('card-date'),
  cardDesc: document.getElementById('card-desc'),
  cardScene: document.getElementById('card-scene'),
  cardWheelDots: document.getElementById('card-wheel-dots'),
  btnContinueStage: document.getElementById('btn-continue-stage'),

  stagesModal: document.getElementById('stages-modal'),
  stagesGrid: document.getElementById('stages-grid'),
  btnCloseStages: document.getElementById('btn-close-stages'),

  finaleScreen: document.getElementById('finale-screen'),
  finaleCanvas: document.getElementById('finale-canvas'),
  finaleSceneCanvas: document.getElementById('finale-scene-canvas'),
  finaleKicker: document.getElementById('finale-kicker'),
  finaleTitle: document.getElementById('finale-title'),
  finaleLetter: document.getElementById('finale-letter'),
  btnReplay: document.getElementById('btn-replay'),
  btnFinaleStages: document.getElementById('btn-finale-stages'),
};

const state = {
  mode: 'title', // 'title' | 'intro' | 'play' | 'dialogue' | 'finale'
  stageIndex: 0,
  completedStages: new Set(),
  primaryDone: false,
  time: 0,
  transitioning: false,

  player: {
    x: 288,
    y: 320,
    dir: 'up',
    speed: 118,
    moving: false,
    animTimer: 0,
    frame: 0,
    stepSoundTimer: 0,
  },

  boyfriend: {
    x: 288,
    y: 226,
    dir: 'down',
  },

  input: {
    keys: new Set(),
    dpadX: 0,
    dpadY: 0,
    touchTarget: null, // { x, y, autoInteract }
  },

  nearbyTarget: null,
  particles: [],
  finaleParticles: [],

  dialogue: {
    lines: [],
    index: 0,
    charCount: 0,
    typeTimer: 0,
    onComplete: null,
    choices: null,
  },
};

function currentStage() {
  return STAGES[state.stageIndex];
}

function currentScene() {
  return SCENES[currentStage().scene];
}

/* ============================================================================
 * 10. PARTÍCULAS ESTACIONALES Y EFECTOS VISUALES
 * ============================================================================ */
function initParticles(type) {
  state.particles = [];
  const count = type === 'snow' || type === 'yule' ? 38 : type === 'leaves' ? 22 : 26;
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      vx: (Math.random() - 0.5) * 18,
      vy: 10 + Math.random() * 20,
      size: Math.random() < 0.5 ? 2 : 3,
      phase: Math.random() * Math.PI * 2,
      type,
    });
  }
}

function updateParticles(dt) {
  for (const p of state.particles) {
    p.phase += dt * 2.2;
    if (p.type === 'sunmotes' || p.type === 'lanterns' || p.type === 'pollen') {
      p.x += Math.sin(p.phase) * 10 * dt;
      p.y -= (6 + (p.size * 2)) * dt;
      if (p.y < 10) {
        p.y = WORLD_H - 12;
        p.x = Math.random() * WORLD_W;
      }
    } else {
      p.x += (p.vx + Math.sin(p.phase) * 14) * dt;
      p.y += p.vy * dt;
      if (p.y > WORLD_H + 6) {
        p.y = -6;
        p.x = Math.random() * WORLD_W;
      }
      if (p.x < -8) p.x = WORLD_W + 6;
      if (p.x > WORLD_W + 8) p.x = -6;
    }
  }
}

function drawParticles(ctx, type) {
  for (const p of state.particles) {
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    const twinkle = 0.55 + 0.45 * Math.sin(p.phase * 1.8);

    if (type === 'snow' || type === 'yule') {
      ctx.fillStyle =
        type === 'yule' && p.size === 3
          ? `rgba(255, 236, 168, ${twinkle.toFixed(2)})`
          : `rgba(235, 248, 255, ${(twinkle * 0.85).toFixed(2)})`;
      ctx.fillRect(x, y, p.size, p.size);
    } else if (type === 'petals') {
      ctx.fillStyle = p.size === 3 ? 'rgba(255, 198, 222, 0.85)' : 'rgba(255, 240, 248, 0.8)';
      ctx.fillRect(x, y, p.size, 2);
    } else if (type === 'pollen') {
      ctx.fillStyle = `rgba(255, 225, 155, ${(twinkle * 0.8).toFixed(2)})`;
      ctx.fillRect(x, y, 2, 2);
    } else if (type === 'sunmotes') {
      ctx.fillStyle = `rgba(255, 242, 165, ${(twinkle * 0.85).toFixed(2)})`;
      ctx.fillRect(x, y, p.size, p.size);
    } else if (type === 'grain') {
      ctx.fillStyle = `rgba(255, 212, 118, ${(twinkle * 0.8).toFixed(2)})`;
      ctx.fillRect(x, y, p.size, 2);
    } else if (type === 'leaves') {
      const cols = ['#e67e3e', '#d9534f', '#f0b849'];
      ctx.fillStyle = cols[Math.floor(p.phase) % cols.length];
      ctx.fillRect(x, y, 4, 3);
    } else if (type === 'lanterns') {
      ctx.fillStyle = `rgba(255, 184, 92, ${(twinkle * 0.85).toFixed(2)})`;
      ctx.fillRect(x, y, 3, 3);
      ctx.fillStyle = `rgba(255, 242, 185, ${(twinkle * 0.9).toFixed(2)})`;
      ctx.fillRect(x + 1, y + 1, 1, 1);
    }
  }
}

/* ============================================================================
 * 11. CARGA DE ETAPAS Y TRANSICIONES
 * ============================================================================ */
function loadStage(index, showIntro = true) {
  state.stageIndex = Math.max(0, Math.min(STAGES.length - 1, index));
  const stage = currentStage();
  const scene = currentScene();

  state.primaryDone = false;
  state.nearbyTarget = null;
  state.input.touchTarget = null;
  closeDialogue(true);

  state.player.x = scene.spawn.x;
  state.player.y = scene.spawn.y;
  state.player.dir = scene.spawn.dir || 'up';
  state.player.frame = 0;

  state.boyfriend.x = scene.boyfriendPos.x;
  state.boyfriend.y = scene.boyfriendPos.y;
  state.boyfriend.dir = scene.boyfriendPos.dir || 'down';

  initParticles(stage.atmosphere.particles);
  updateHUD();

  if (showIntro) {
    openStageIntroCard();
  } else {
    state.mode = 'play';
  }
}

function transitionToStage(nextIndex) {
  if (state.transitioning) return;
  state.transitioning = true;
  SoundFX.stageChange();
  ui.sceneFade.classList.add('visible');

  setTimeout(() => {
    loadStage(nextIndex, true);
    ui.sceneFade.classList.remove('visible');
    state.transitioning = false;
  }, 360);
}

function updateHUD() {
  const stage = currentStage();
  const scene = currentScene();
  drawSabbatEmblem(ui.hudEmblem, stage.emblem);
  ui.hudStageName.textContent = `${state.stageIndex + 1}/8 · ${stage.name}`;
  ui.hudStageMeta.textContent = `${scene.icon} ${scene.shortName || scene.name} · ${stage.date}`;

  const objective = state.primaryDone
    ? stage.objectiveAfterPrimary
    : stage.objectiveStart;
  ui.objectivePill.textContent = `✦ ${objective}`;
}

function openStageIntroCard() {
  const stage = currentStage();
  const scene = currentScene();
  state.mode = 'intro';

  ui.cardKicker.textContent = `Etapa ${state.stageIndex + 1} de ${STAGES.length}`;
  ui.cardTitle.textContent = stage.name;
  ui.cardDate.textContent = stage.date;
  ui.cardDesc.textContent = stage.description;
  ui.cardScene.textContent = `${scene.icon} ${scene.name}`;
  ui.stageCardBox.style.borderColor = stage.accentColor;

  drawSabbatEmblem(ui.stageEmblemCanvas, stage.emblem);

  // Indicador de 8 etapas de la Rueda del Año
  ui.cardWheelDots.innerHTML = '';
  STAGES.forEach((st, idx) => {
    const dot = document.createElement('span');
    dot.className = 'wheel-dot';
    if (idx === state.stageIndex) dot.classList.add('current');
    else if (state.completedStages.has(st.id)) dot.classList.add('done');
    ui.cardWheelDots.appendChild(dot);
  });

  ui.stageCard.classList.add('open');
}

function closeStageIntroCard() {
  ui.stageCard.classList.remove('open');
  state.mode = 'play';
}

/* ============================================================================
 * 12. SELECTOR RÁPIDO DE ETAPAS
 * ============================================================================ */
function openStagesModal() {
  ui.stagesGrid.innerHTML = '';
  STAGES.forEach((st, idx) => {
    const sc = SCENES[st.scene];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stage-item';
    if (idx === state.stageIndex && state.mode !== 'title') {
      btn.classList.add('active');
    }
    const doneMark = state.completedStages.has(st.id) ? ' ★' : '';
    btn.innerHTML = `
      <div class="stage-item-top">
        <span class="stage-item-name">${idx + 1}. ${st.name}${doneMark}</span>
        <span style="color:${st.accentColor};font-size:14px;">●</span>
      </div>
      <div class="stage-item-date">${st.date}</div>
      <div class="stage-item-scene">${sc.icon} ${sc.shortName || sc.name}</div>
    `;
    btn.addEventListener('click', () => {
      ui.stagesModal.classList.remove('open');
      ui.titleScreen.classList.remove('open');
      ui.finaleScreen.classList.remove('open');
      SoundFX.stageChange();
      loadStage(idx, true);
    });
    ui.stagesGrid.appendChild(btn);
  });
  ui.stagesModal.classList.add('open');
}

function closeStagesModal() {
  ui.stagesModal.classList.remove('open');
}

/* ============================================================================
 * 13. SISTEMA DE DIÁLOGOS ESTILO RPG
 * ============================================================================ */
function drawDialoguePortrait(type) {
  const pCtx = ui.dialoguePortrait.getContext('2d');
  pCtx.imageSmoothingEnabled = false;
  pCtx.clearRect(0, 0, 32, 32);

  const stage = currentStage();
  const scene = currentScene();

  if (type === 'note') {
    // Pergamino / carta con corazón pixel art
    pCtx.fillStyle = '#f5e6c8';
    pCtx.fillRect(6, 5, 20, 22);
    pCtx.fillStyle = '#c4a678';
    pCtx.fillRect(6, 5, 20, 2);
    pCtx.fillRect(6, 25, 20, 2);
    pCtx.fillStyle = '#e8687d';
    pCtx.fillRect(13, 12, 2, 2);
    pCtx.fillRect(17, 12, 2, 2);
    pCtx.fillRect(12, 14, 8, 2);
    pCtx.fillRect(14, 16, 4, 2);
    pCtx.fillRect(15, 18, 2, 2);
    return;
  }

  const key =
    type === 'novio'
      ? 'novio'
      : scene.outfit === 'trabajo'
      ? 'lucia_trabajo'
      : 'lucia_casual';

  const customImg = loadedImages.sprites[key];
  const cfg = SPRITE_ASSETS[key];
  if (customImg && cfg) {
    if (cfg.format === 'lpc') {
      const downRow = cfg.lpcRows?.down ?? 10;
      const crop = cfg.portraitCrop || { sx: 16, sy: 10, sw: 32, sh: 32 };
      pCtx.drawImage(
        customImg,
        crop.sx,
        downRow * cfg.frameHeight + crop.sy,
        crop.sw,
        crop.sh,
        0,
        0,
        32,
        32
      );
      return;
    }
    pCtx.drawImage(customImg, 0, 0, cfg.frameWidth, cfg.frameHeight, 0, 0, 32, 32);
    return;
  }

  const spr = getProceduralCharacter(key, 'down', 0, stage.outfitColor);
  pCtx.drawImage(spr, 2, 0, 14, 15, 2, 2, 28, 30);
}

function openDialogue(lines, options = {}) {
  state.mode = 'dialogue';
  state.input.touchTarget = null;
  state.dialogue = {
    lines,
    index: 0,
    charCount: 0,
    typeTimer: 0,
    onComplete: options.onComplete || null,
    choices: options.choices || null,
  };
  ui.dialogueChoices.innerHTML = '';
  ui.dialogueBox.classList.add('open');
  renderCurrentDialogueLine();
}

function renderCurrentDialogueLine() {
  const line = state.dialogue.lines[state.dialogue.index];
  if (!line) return;
  ui.dialogueSpeaker.textContent = line.speaker;
  ui.dialogueText.textContent = line.text.slice(0, state.dialogue.charCount);
  drawDialoguePortrait(line.portrait || 'note');

  const isFinishedTyping = state.dialogue.charCount >= line.text.length;
  const isLastLine = state.dialogue.index === state.dialogue.lines.length - 1;

  if (isFinishedTyping && isLastLine && state.dialogue.choices) {
    ui.dialogueNext.style.display = 'none';
    if (!ui.dialogueChoices.childElementCount) {
      state.dialogue.choices.forEach((choice) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `pixel-btn ${choice.primary ? 'primary' : ''}`;
        b.textContent = choice.label;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          closeDialogue(true);
          if (choice.action) choice.action();
        });
        ui.dialogueChoices.appendChild(b);
      });
    }
  } else {
    ui.dialogueNext.style.display = isFinishedTyping ? 'block' : 'none';
    ui.dialogueNext.textContent = isLastLine ? 'CERRAR ✕' : 'SIGUIENTE ▼';
  }
}

function advanceDialogue() {
  const d = state.dialogue;
  const line = d.lines[d.index];
  if (!line) return;

  if (d.charCount < line.text.length) {
    d.charCount = line.text.length;
    renderCurrentDialogueLine();
    return;
  }

  if (d.index < d.lines.length - 1) {
    d.index += 1;
    d.charCount = 0;
    d.typeTimer = 0;
    renderCurrentDialogueLine();
    return;
  }

  // Si hay botones de elección al final, dejamos que pulse uno (o el principal con teclado)
  if (d.choices && d.choices.length > 0) return;

  const cb = d.onComplete;
  closeDialogue(false);
  if (cb) cb();
}

function closeDialogue(silent) {
  ui.dialogueBox.classList.remove('open');
  ui.dialogueChoices.innerHTML = '';
  if (!silent && state.mode === 'dialogue') {
    state.mode = 'play';
  }
}

/* ============================================================================
 * 14. INTERACCIONES EN CADA ESCENA
 * ============================================================================ */
function getActiveInteractables() {
  const scene = currentScene();
  const list = [...scene.hotspots];
  if (scene.showBoyfriend) {
    list.unshift({
      id: 'novio',
      label: 'Hablar ♥',
      x: state.boyfriend.x,
      y: state.boyfriend.y - 10,
      radius: 56,
      isBoyfriend: true,
      isPrimary: true,
    });
  }
  return list;
}

function findNearestInteractable() {
  const pxPos = state.player.x;
  const pyPos = state.player.y - 8;
  let best = null;
  let bestDist = Infinity;

  for (const item of getActiveInteractables()) {
    const dist = Math.hypot(pxPos - item.x, pyPos - item.y);
    if (dist <= item.radius && dist < bestDist) {
      bestDist = dist;
      best = item;
    }
  }
  return best;
}

function faceEachOther() {
  const dx = state.player.x - state.boyfriend.x;
  const dy = state.player.y - state.boyfriend.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    state.boyfriend.dir = dx > 0 ? 'right' : 'left';
    state.player.dir = dx > 0 ? 'left' : 'right';
  } else {
    state.boyfriend.dir = dy > 0 ? 'down' : 'up';
    state.player.dir = dy > 0 ? 'up' : 'down';
  }
}

function triggerInteraction() {
  if (state.mode === 'dialogue') {
    advanceDialogue();
    return;
  }
  if (state.mode !== 'play') return;

  const target = state.nearbyTarget;
  if (!target) return;

  SoundFX.interact();
  const stage = currentStage();
  const nextStage = STAGES[state.stageIndex + 1];

  // 1) Interacción con el novio NPC (en Ballongo o cualquier escena con showBoyfriend: true)
  if (target.isBoyfriend) {
    faceEachOther();
    state.primaryDone = true;
    state.completedStages.add(stage.id);
    updateHUD();

    const lines = stage.boyfriendDialogue || [
      { speaker: 'Tu novio', portrait: 'novio', text: '¡Qué feliz soy de compartir este día contigo, Lucía! ♥' },
    ];

    if (stage.isFinale) {
      openDialogue(lines, {
        choices: [
          {
            label: '✨ Abrir sorpresa de cumpleaños',
            primary: true,
            action: () => openFinaleScreen(),
          },
          {
            label: 'Quedarme un rato',
            action: () => {
              state.mode = 'play';
            },
          },
        ],
      });
    } else {
      openDialogue(lines, {
        choices: [
          {
            label: `Ir a ${nextStage.name} ▶`,
            primary: true,
            action: () => transitionToStage(state.stageIndex + 1),
          },
          {
            label: 'Seguir explorando',
            action: () => {
              state.mode = 'play';
            },
          },
        ],
      });
    }
    return;
  }

  // 2) Interacción con la puerta de salida / portal de estación
  if (target.isExit) {
    if (!state.primaryDone) {
      const msg =
        stage.exitLockedText ||
        (currentScene().showBoyfriend
          ? 'Habla primero con tu novio antes de pasar a la siguiente estación.'
          : 'Revisa primero el punto brillante de esta escena.');
      openDialogue([{ speaker: 'Lucía', portrait: 'lucia', text: msg }]);
      return;
    }

    if (stage.isFinale) {
      openFinaleScreen();
      return;
    }

    openDialogue(
      [
        {
          speaker: 'Lucía',
          portrait: 'lucia',
          text: stage.exitReadyText || `¿Pasamos ya a ${nextStage.name}?`,
        },
      ],
      {
        choices: [
          {
            label: `Ir a ${nextStage.name} ▶`,
            primary: true,
            action: () => transitionToStage(state.stageIndex + 1),
          },
          {
            label: 'Todavía no',
            action: () => {
              state.mode = 'play';
            },
          },
        ],
      }
    );
    return;
  }

  // 3) Interacción con objetos de la escena (mesa de fórmulas, cinta, vela, café...)
  const lines = stage.interactions?.[target.id] || [
    { speaker: 'Lucía', portrait: 'lucia', text: `Qué bonito detalle: ${target.label}.` },
  ];

  if (target.isPrimary) {
    state.primaryDone = true;
    state.completedStages.add(stage.id);
    updateHUD();
  }

  openDialogue(lines);
}

/* ============================================================================
 * 15. PANTALLA FINAL DE CELEBRACIÓN (¡FELIZ 23 CUMPLEAÑOS, LUCÍA!)
 * ============================================================================ */
function openFinaleScreen() {
  state.mode = 'finale';
  state.completedStages.add(currentStage().id);

  ui.finaleKicker.textContent = BIRTHDAY_FINALE.kicker;
  ui.finaleTitle.textContent = BIRTHDAY_FINALE.title;
  ui.finaleLetter.textContent = BIRTHDAY_FINALE.letter;

  ui.finaleCanvas.width = Math.min(window.innerWidth, 900);
  ui.finaleCanvas.height = Math.min(window.innerHeight, 900);

  state.finaleParticles = [];
  const palette = ['#ffd466', '#f28b9c', '#9cd8f5', '#9be0a8', '#fff6df', '#c494f2'];
  for (let i = 0; i < 95; i++) {
    state.finaleParticles.push({
      x: Math.random() * ui.finaleCanvas.width,
      y: Math.random() * ui.finaleCanvas.height,
      vy: 18 + Math.random() * 44,
      vx: (Math.random() - 0.5) * 24,
      size: Math.random() < 0.45 ? 3 : 5,
      color: palette[i % palette.length],
      phase: Math.random() * Math.PI * 2,
    });
  }

  ui.finaleScreen.classList.add('open');
  SoundFX.birthdayJingle();
}

function renderFinaleAnimations(dt) {
  // 1) Partículas festivas en el fondo
  const fCtx = ui.finaleCanvas.getContext('2d');
  fCtx.imageSmoothingEnabled = false;
  fCtx.clearRect(0, 0, ui.finaleCanvas.width, ui.finaleCanvas.height);

  for (const p of state.finaleParticles) {
    p.phase += dt * 3;
    p.y += p.vy * dt;
    p.x += (p.vx + Math.sin(p.phase) * 18) * dt;
    if (p.y > ui.finaleCanvas.height + 10) {
      p.y = -8;
      p.x = Math.random() * ui.finaleCanvas.width;
    }
    fCtx.fillStyle = p.color;
    fCtx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }

  // 2) Mini escena pixel art con Lucía, tu personaje y la tarta de 23 años
  const sCtx = ui.finaleSceneCanvas.getContext('2d');
  sCtx.imageSmoothingEnabled = false;
  const w = ui.finaleSceneCanvas.width;
  const h = ui.finaleSceneCanvas.height;

  // Fondo nocturno estrellado
  sCtx.fillStyle = '#18122d';
  sCtx.fillRect(0, 0, w, h);
  sCtx.fillStyle = '#2d224a';
  sCtx.fillRect(0, h - 22, w, 22);

  // Estrellitas parpadeando
  for (let i = 0; i < 16; i++) {
    const sx = (i * 29 + 11) % (w - 8);
    const sy = (i * 17 + 7) % 36;
    const on = Math.floor(state.time * 3 + i) % 2 === 0;
    sCtx.fillStyle = on ? '#ffe999' : '#8071a8';
    sCtx.fillRect(sx, sy, 2, 2);
  }

  // Corazón flotando en el centro
  const heartY = 12 + Math.round(Math.sin(state.time * 4) * 2);
  sCtx.fillStyle = '#f28b9c';
  sCtx.fillRect(74, heartY, 4, 4);
  sCtx.fillRect(82, heartY, 4, 4);
  sCtx.fillRect(72, heartY + 2, 16, 4);
  sCtx.fillRect(74, heartY + 6, 12, 3);
  sCtx.fillRect(77, heartY + 9, 6, 2);

  // Tarta de cumpleaños pixel art en el centro
  sCtx.fillStyle = '#f7e7ce';
  sCtx.fillRect(68, 52, 24, 14);
  sCtx.fillStyle = '#f28b9c';
  sCtx.fillRect(68, 52, 24, 5);
  sCtx.fillStyle = '#ffd466';
  sCtx.fillRect(66, 65, 28, 3);
  // Velas "2" y "3" parpadeando
  sCtx.fillStyle = '#9cd8f5';
  sCtx.fillRect(74, 44, 3, 8);
  sCtx.fillRect(83, 44, 3, 8);
  const flk = Math.floor(state.time * 8) % 2;
  sCtx.fillStyle = '#ffae33';
  sCtx.fillRect(74, 40 - flk, 3, 4);
  sCtx.fillRect(83, 40 - (1 - flk), 3, 4);
  sCtx.fillStyle = '#fff5ad';
  sCtx.fillRect(75, 41 - flk, 1, 2);
  sCtx.fillRect(84, 41 - (1 - flk), 1, 2);

  // Lucía y su novio celebrando a los lados
  const danceFrame = Math.floor(state.time * 4) % 4;
  drawCharacterSprite(sCtx, 'lucia_casual', 42, 72, 'right', danceFrame, '#c94c5c', true);
  drawCharacterSprite(sCtx, 'novio', 118, 72, 'left', danceFrame, '#3e5c76', true);
}

/* ============================================================================
 * 16. FÍSICAS Y COLISIONES TOP-DOWN
 * ============================================================================ */
function collidesAt(nx, ny) {
  const scene = currentScene();
  // Caja de colisión en los pies de Lucía (sensación suave de RPG 16-bit)
  const hw = 10;
  const hh = 7;
  const left = nx - hw;
  const right = nx + hw;
  const top = ny - hh * 2;
  const bottom = ny;

  if (
    left < scene.bounds.left ||
    right > scene.bounds.right ||
    top < scene.bounds.top ||
    bottom > scene.bounds.bottom
  ) {
    return true;
  }

  for (const r of scene.colliders) {
    if (right > r.x && left < r.x + r.w && bottom > r.y && top < r.y + r.h) {
      return true;
    }
  }

  // Colisión suave con el novio NPC para no atravesarlo
  if (scene.showBoyfriend) {
    const bx = state.boyfriend.x;
    const by = state.boyfriend.y;
    if (right > bx - 11 && left < bx + 11 && bottom > by - 14 && top < by + 2) {
      return true;
    }
  }

  return false;
}

function updatePlayer(dt) {
  if (state.mode !== 'play') {
    state.player.moving = false;
    return;
  }

  let vx = 0;
  let vy = 0;
  const keys = state.input.keys;

  if (keys.has('ArrowUp') || keys.has('KeyW')) vy -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) vy += 1;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) vx -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) vx += 1;

  if (Math.abs(state.input.dpadX) > 0.1 || Math.abs(state.input.dpadY) > 0.1) {
    vx = state.input.dpadX;
    vy = state.input.dpadY;
    state.input.touchTarget = null;
  }

  // Movimiento alternativo tocando directamente el mapa
  if (vx === 0 && vy === 0 && state.input.touchTarget) {
    const tgt = state.input.touchTarget;
    if (tgt.autoInteract && tgt.targetId) {
      const near = findNearestInteractable();
      if (near && near.id === tgt.targetId) {
        state.input.touchTarget = null;
        state.nearbyTarget = near;
        triggerInteraction();
        return;
      }
    }
    const dx = tgt.x - state.player.x;
    const dy = tgt.y - state.player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 7) {
      vx = dx / dist;
      vy = dy / dist;
    } else {
      const shouldInteract = tgt.autoInteract;
      state.input.touchTarget = null;
      if (shouldInteract) {
        state.nearbyTarget = findNearestInteractable();
        if (state.nearbyTarget) triggerInteraction();
      }
    }
  }

  const len = Math.hypot(vx, vy);
  if (len > 0.05) {
    vx /= len;
    vy /= len;

    if (Math.abs(vx) > Math.abs(vy)) {
      state.player.dir = vx < 0 ? 'left' : 'right';
    } else {
      state.player.dir = vy < 0 ? 'up' : 'down';
    }

    const stepX = vx * state.player.speed * dt;
    const stepY = vy * state.player.speed * dt;
    let moved = false;

    if (!collidesAt(state.player.x + stepX, state.player.y)) {
      state.player.x += stepX;
      moved = true;
    }
    if (!collidesAt(state.player.x, state.player.y + stepY)) {
      state.player.y += stepY;
      moved = true;
    }

    state.player.moving = moved;
    if (!moved && state.input.touchTarget) {
      // Si se topa con un mueble al ir por toque, revisa si ya está cerca de un objetivo
      const near = findNearestInteractable();
      const auto = state.input.touchTarget.autoInteract;
      state.input.touchTarget = null;
      if (auto && near) {
        state.nearbyTarget = near;
        triggerInteraction();
      }
    }
  } else {
    state.player.moving = false;
  }

  if (state.player.moving) {
    const spriteKey = currentScene().outfit === 'trabajo' ? 'lucia_trabajo' : 'lucia_casual';
    const isLpcLoaded = loadedImages.sprites[spriteKey] && SPRITE_ASSETS[spriteKey]?.format === 'lpc';
    state.player.animTimer += dt * (isLpcLoaded ? 10 : 7.5);
    state.player.frame = Math.floor(state.player.animTimer) % (isLpcLoaded ? 8 : 4);
    state.player.stepSoundTimer -= dt;
    if (state.player.stepSoundTimer <= 0) {
      SoundFX.step();
      state.player.stepSoundTimer = 0.28;
    }
  } else {
    state.player.frame = 0;
    state.player.animTimer = 0;
  }

  state.nearbyTarget = findNearestInteractable();
  ui.btnInteract.classList.toggle('ready', Boolean(state.nearbyTarget));
  const iconEl = ui.btnInteract.querySelector('.interact-icon');
  const labelEl = ui.btnInteract.querySelector('span:last-child');
  if (state.nearbyTarget) {
    if (state.nearbyTarget.isBoyfriend) {
      iconEl.textContent = '♥';
      labelEl.textContent = 'Hablar';
    } else if (state.nearbyTarget.isExit) {
      iconEl.textContent = '🚪';
      labelEl.textContent = 'Avanzar';
    } else {
      iconEl.textContent = '✦';
      labelEl.textContent = 'Mirar';
    }
  } else {
    iconEl.textContent = '✦';
    labelEl.textContent = 'Interactuar';
  }
}

/* ============================================================================
 * 17. RENDERIZADO DEL ESCENARIO, LUCES ESTACIONALES Y ENTIDADES
 * ============================================================================ */
function drawFallbackScene(scene) {
  const pal = scene.fallbackPalette || { floor: '#d6ccc2', accent: '#c2b6a8', wall: '#a89b8c' };
  ctx.fillStyle = pal.wall;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  const b = scene.bounds;
  ctx.fillStyle = pal.floor;
  ctx.fillRect(b.left, b.top, b.right - b.left, b.bottom - b.top);

  // Baldosas pixel art simples si el PNG aún no se ha cargado
  ctx.fillStyle = pal.accent;
  for (let x = b.left; x < b.right; x += 32) {
    for (let y = b.top; y < b.bottom; y += 32) {
      if (((x + y) / 32) % 2 === 0) {
        ctx.fillRect(x, y, 32, 32);
      }
    }
  }
}

function drawSeasonalOverlays(stage, scene) {
  const atm = stage.atmosphere;

  // 1) Color del cielo en las ventanas y rayos suaves de luz estacional
  for (const win of scene.windows || []) {
    ctx.fillStyle = atm.windowSky;
    ctx.fillRect(win.x, win.y, win.w, win.h);

    // Rayo de luz entrando por la ventana
    ctx.fillStyle = atm.sunbeam;
    ctx.beginPath();
    ctx.moveTo(win.x + 4, win.y + win.h);
    ctx.lineTo(win.x + win.w - 4, win.y + win.h);
    ctx.lineTo(win.x + win.w + 26, win.y + win.h + 108);
    ctx.lineTo(win.x - 22, win.y + win.h + 108);
    ctx.closePath();
    ctx.fill();
  }

  // 2) Brillo animado en la cinta transportadora de la fábrica
  if (scene.conveyor) {
    const cv = scene.conveyor;
    const offset = Math.floor(state.time * 18) % 24;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    for (let x = cv.x + offset; x < cv.x + cv.w - 8; x += 24) {
      ctx.fillRect(x, cv.y + 18, 6, 2);
    }
    // Luz piloto verde en la máquina
    ctx.fillStyle = Math.floor(state.time * 2.5) % 2 === 0 ? '#74f0a7' : '#3a8f5e';
    ctx.fillRect(58, 174, 4, 3);
  }

  // 3) Brillo cálido parpadeante en lámparas y velas (Ballongo)
  for (const lamp of scene.lamps || []) {
    const pulse = 1 + Math.sin(state.time * 5 + lamp.x) * 0.06;
    const grad = ctx.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, lamp.r * pulse);
    grad.addColorStop(0, lamp.color);
    grad.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lamp.r * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4) Guirnalda de lucecitas cálidas en Yule (Ballongo)
  if (atm.fairyLights) {
    const lightColors = ['#ffe588', '#ff9eb5', '#9cd8f5', '#fff8d9'];
    ctx.strokeStyle = 'rgba(55, 40, 32, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(48, 54);
    ctx.quadraticCurveTo(288, 72, 528, 54);
    ctx.stroke();

    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const lx = Math.round(48 + t * 480);
      const ly = Math.round(54 + Math.sin(t * Math.PI) * 10);
      const glow = 0.55 + 0.45 * Math.sin(state.time * 4 + i * 0.9);
      ctx.fillStyle = lightColors[i % lightColors.length];
      ctx.globalAlpha = glow;
      ctx.fillRect(lx - 2, ly - 1, 4, 4);
      ctx.globalAlpha = 1;
    }
  }
}

function drawHotspotMarkers(stage) {
  const items = getActiveInteractables();
  const bob = Math.round(Math.sin(state.time * 5) * 3);

  for (const item of items) {
    const isNear = state.nearbyTarget && state.nearbyTarget.id === item.id;
    const shouldHighlight =
      (item.isPrimary && !state.primaryDone) ||
      (item.isExit && state.primaryDone) ||
      item.isBoyfriend ||
      isNear;

    if (!shouldHighlight) {
      // Destello muy discreto en objetos secundarios para invitar a explorar
      if (!item.isExit) {
        const glint = 0.25 + 0.35 * Math.sin(state.time * 3 + item.x);
        ctx.fillStyle = `rgba(255, 246, 200, ${glint.toFixed(2)})`;
        ctx.fillRect(Math.round(item.x) - 1, Math.round(item.y) - 14, 2, 6);
        ctx.fillRect(Math.round(item.x) - 3, Math.round(item.y) - 12, 6, 2);
      }
      continue;
    }

    // Destello brillante sobre puntos clave
    const markerX = Math.round(item.x);
    const markerY = Math.round(
      item.isBoyfriend ? state.boyfriend.y - 56 + bob : item.y - 22 + bob
    );

    if (item.isBoyfriend) {
      // Pequeño corazón pixel art sobre el novio
      ctx.fillStyle = isNear ? '#ff6b8b' : '#f59eb2';
      ctx.fillRect(markerX - 5, markerY, 4, 4);
      ctx.fillRect(markerX + 1, markerY, 4, 4);
      ctx.fillRect(markerX - 6, markerY + 2, 12, 4);
      ctx.fillRect(markerX - 4, markerY + 6, 8, 2);
      ctx.fillRect(markerX - 2, markerY + 8, 4, 2);
    } else if (item.isExit && state.primaryDone) {
      // Flecha dorada en la puerta de salida
      ctx.fillStyle = '#ffe588';
      ctx.fillRect(markerX - 4, markerY, 8, 4);
      ctx.fillRect(markerX - 6, markerY + 4, 12, 3);
      ctx.fillRect(markerX - 3, markerY + 7, 6, 2);
      ctx.fillRect(markerX - 1, markerY + 9, 2, 2);
    } else {
      // Estrellita brillante de objeto interactivo
      ctx.fillStyle = isNear ? '#fff6bd' : stage.accentColor;
      ctx.fillRect(markerX - 1, markerY - 4, 2, 10);
      ctx.fillRect(markerX - 5, markerY, 10, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(markerX - 1, markerY, 2, 2);
    }

    // Etiqueta flotante cuando Lucía está cerca
    if (isNear && state.mode === 'play') {
      const label = item.label;
      ctx.font = 'bold 11px "Courier New", monospace';
      const tw = ctx.measureText(label).width + 14;
      const bx = Math.max(8, Math.min(WORLD_W - tw - 8, markerX - tw / 2));
      const by = Math.max(24, markerY - 22);

      ctx.fillStyle = 'rgba(18, 14, 32, 0.9)';
      ctx.fillRect(Math.round(bx), Math.round(by), Math.round(tw), 18);
      ctx.strokeStyle = '#f6e7c1';
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(bx) + 0.5, Math.round(by) + 0.5, Math.round(tw) - 1, 17);

      ctx.fillStyle = '#fff5d6';
      ctx.textAlign = 'center';
      ctx.fillText(label, Math.round(bx + tw / 2), Math.round(by + 12));
      ctx.textAlign = 'left';
    }
  }
}

function renderWorld() {
  const stage = currentStage();
  const scene = currentScene();

  ctx.clearRect(0, 0, WORLD_W, WORLD_H);

  // 1) Fondo del escenario (PNG o fallback)
  const bgImg = loadedImages.scenes[stage.scene];
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, WORLD_W, WORLD_H);
  } else {
    drawFallbackScene(scene);
  }

  // 2) Luces en ventanas, cinta animada, lámparas y guirnaldas
  drawSeasonalOverlays(stage, scene);

  // 3) Indicador sutil del destino de toque si Lucía camina hacia un punto
  if (state.input.touchTarget && state.mode === 'play') {
    const tx = Math.round(state.input.touchTarget.x);
    const ty = Math.round(state.input.touchTarget.y);
    ctx.strokeStyle = 'rgba(255, 240, 180, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, ty, 6 + Math.sin(state.time * 10) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 4) Entidades ordenadas por profundidad Y (para pasar por delante o detrás del novio)
  const entities = [
    {
      y: state.player.y,
      draw: () => {
        const spriteKey = scene.outfit === 'trabajo' ? 'lucia_trabajo' : 'lucia_casual';
        drawCharacterSprite(
          ctx,
          spriteKey,
          state.player.x,
          state.player.y,
          state.player.dir,
          state.player.frame,
          stage.outfitColor,
          state.player.moving
        );
      },
    },
  ];

  if (scene.showBoyfriend) {
    entities.push({
      y: state.boyfriend.y,
      draw: () => {
        drawCharacterSprite(
          ctx,
          'novio',
          state.boyfriend.x,
          state.boyfriend.y,
          state.boyfriend.dir,
          0,
          '#3e5c76'
        );
      },
    });
  }

  entities.sort((a, b) => a.y - b.y);
  entities.forEach((ent) => ent.draw());

  // 5) Filtro atmosférico estacional + partículas (nieve, pétalos, hojas, luz...)
  ctx.fillStyle = stage.atmosphere.tint;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  drawParticles(ctx, stage.atmosphere.particles);

  // 6) Iconos interactivos sobre objetos y NPC
  drawHotspotMarkers(stage);
}

/* ============================================================================
 * 18. CONTROLES: TECLADO, CRUCETA TÁCTIL (D-PAD) Y TOQUE DIRECTO EN EL MAPA
 * ============================================================================ */
function setupControls() {
  // Teclado PC (WASD / Flechas / Espacio / Enter / E)
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (ui.stagesModal.classList.contains('open')) {
      if (e.code === 'Escape') closeStagesModal();
      return;
    }

    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
      if (state.mode === 'title') {
        startFromBeginning();
      } else if (state.mode === 'intro') {
        closeStageIntroCard();
      } else if (state.mode === 'dialogue') {
        advanceDialogue();
      } else if (state.mode === 'play') {
        triggerInteraction();
      }
      return;
    }

    if (e.code === 'KeyM') {
      toggleAudio();
      return;
    }

    state.input.keys.add(e.code);
  });

  window.addEventListener('keyup', (e) => {
    state.input.keys.delete(e.code);
  });

  // D-Pad táctil con soporte para arrastrar el pulgar suavemente (Pointer Events)
  let dpadPointerId = null;

  function updateDpadFromPoint(clientX, clientY) {
    const rect = ui.dpadZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const deadZone = 10;

    if (dist < deadZone) {
      state.input.dpadX = 0;
      state.input.dpadY = 0;
    } else {
      const clamped = Math.min(dist, rect.width / 2);
      state.input.dpadX = (dx / dist) * (clamped / (rect.width / 2));
      state.input.dpadY = (dy / dist) * (clamped / (rect.height / 2));
    }

    ui.dpadBtns.forEach((btn) => {
      const dir = btn.dataset.dir;
      const active =
        (dir === 'up' && state.input.dpadY < -0.3) ||
        (dir === 'down' && state.input.dpadY > 0.3) ||
        (dir === 'left' && state.input.dpadX < -0.3) ||
        (dir === 'right' && state.input.dpadX > 0.3);
      btn.classList.toggle('active', active);
    });
  }

  function releaseDpad() {
    dpadPointerId = null;
    state.input.dpadX = 0;
    state.input.dpadY = 0;
    ui.dpadBtns.forEach((btn) => btn.classList.remove('active'));
  }

  ui.dpadZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dpadPointerId = e.pointerId;
    ui.dpadZone.setPointerCapture(e.pointerId);
    updateDpadFromPoint(e.clientX, e.clientY);
  });

  ui.dpadZone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dpadPointerId) return;
    e.preventDefault();
    updateDpadFromPoint(e.clientX, e.clientY);
  });

  ui.dpadZone.addEventListener('pointerup', (e) => {
    if (e.pointerId === dpadPointerId) releaseDpad();
  });
  ui.dpadZone.addEventListener('pointercancel', releaseDpad);

  // Toque / arrastre directo sobre el Canvas para mover a Lucía con un dedo
  let canvasPointerId = null;

  function setTouchWalkTarget(clientX, clientY, checkAutoInteract) {
    if (state.mode !== 'play') return;
    const rect = canvas.getBoundingClientRect();
    const wx = ((clientX - rect.left) / rect.width) * WORLD_W;
    const wy = ((clientY - rect.top) / rect.height) * WORLD_H;

    let autoInteract = false;
    let targetId = null;
    if (checkAutoInteract) {
      for (const item of getActiveInteractables()) {
        if (Math.hypot(wx - item.x, wy - item.y) <= item.radius) {
          autoInteract = true;
          targetId = item.id;
          break;
        }
      }
    }
    state.input.touchTarget = { x: wx, y: wy, autoInteract, targetId };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode !== 'play') return;
    canvasPointerId = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    setTouchWalkTarget(e.clientX, e.clientY, true);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== canvasPointerId || state.mode !== 'play') return;
    setTouchWalkTarget(e.clientX, e.clientY, false);
  });

  canvas.addEventListener('pointerup', (e) => {
    if (e.pointerId === canvasPointerId) canvasPointerId = null;
  });
  canvas.addEventListener('pointercancel', () => {
    canvasPointerId = null;
  });

  // Botón Interactuar y botones de interfaz
  ui.btnInteract.addEventListener('click', () => triggerInteraction());
  ui.dialogueBox.addEventListener('click', () => {
    if (state.mode === 'dialogue') advanceDialogue();
  });

  ui.btnStartGame.addEventListener('click', startFromBeginning);
  ui.btnTitleStages.addEventListener('click', openStagesModal);
  ui.btnContinueStage.addEventListener('click', closeStageIntroCard);
  ui.btnStages.addEventListener('click', openStagesModal);
  ui.btnCloseStages.addEventListener('click', closeStagesModal);
  ui.btnAudio.addEventListener('click', toggleAudio);

  ui.btnReplay.addEventListener('click', () => {
    ui.finaleScreen.classList.remove('open');
    state.completedStages.clear();
    loadStage(0, true);
  });
  ui.btnFinaleStages.addEventListener('click', openStagesModal);
}

function startFromBeginning() {
  ui.titleScreen.classList.remove('open');
  SoundFX.stageChange();
  loadStage(0, true);
}

function toggleAudio() {
  const on = SoundFX.toggle();
  ui.btnAudio.textContent = on ? '🔊' : '🔇';
}

/* ============================================================================
 * 19. BUCLE PRINCIPAL DEL JUEGO (60 FPS)
 * ============================================================================ */
let lastTimestamp = 0;

function gameLoop(ts) {
  if (!lastTimestamp) lastTimestamp = ts;
  const dt = Math.min(0.05, (ts - lastTimestamp) / 1000);
  lastTimestamp = ts;
  state.time += dt;

  // Animación de la rueda en la pantalla de título
  if (state.mode === 'title') {
    drawTitleWheel(ui.titleWheelCanvas, state.time * 0.45);
  }

  // Efecto máquina de escribir del cuadro de diálogo RPG
  if (state.mode === 'dialogue') {
    const line = state.dialogue.lines[state.dialogue.index];
    if (line && state.dialogue.charCount < line.text.length) {
      state.dialogue.typeTimer += dt * 42;
      const nextCount = Math.min(line.text.length, Math.floor(state.dialogue.typeTimer));
      if (nextCount > state.dialogue.charCount) {
        if (nextCount % 3 === 0) SoundFX.blip(line.speaker);
        state.dialogue.charCount = nextCount;
        renderCurrentDialogueLine();
      }
    }
  }

  updatePlayer(dt);
  updateParticles(dt);
  renderWorld();

  if (state.mode === 'finale') {
    renderFinaleAnimations(dt);
  }

  requestAnimationFrame(gameLoop);
}

/* ============================================================================
 * 20. INICIALIZACIÓN
 * ============================================================================ */
function init() {
  preloadAssets();
  setupControls();
  loadStage(0, false);
  state.mode = 'title';
  drawTitleWheel(ui.titleWheelCanvas, 0);
  requestAnimationFrame(gameLoop);
}

init();
