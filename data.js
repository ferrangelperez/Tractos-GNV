/**
 * Decálogo de unidades de gran consumo a gas natural vehicular · NATGAS
 *
 * FUENTES. Todo dato técnico sale de la ficha del fabricante, que además se
 * ofrece íntegra para descargar. Los datos económicos vienen de FAW México:
 *   faw.mx/blog/gas-natural-vehicular-el-combustible-que-blinda-la-rentabilidad-de-tu-flota
 *
 * REGLA: aquí no se inventa nada. La web solo lleva las cifras que deciden si
 * una unidad entra en la operación; el resto vive en el PDF de la ficha.
 *
 * Alcance: unidades de quinta rueda a gas natural.
 */

/* ---------------------------------------------------------------------------
   Estudio de referencia
   ------------------------------------------------------------------------
   AnzenTec, "Del rendimiento al costo de operación", análisis de abril 2025,
   sobre un ELAM-FAW JH6 430 GNV con más de 200,000 km de ruta real.
   Verificado: todas las cifras publicadas se reproducen exactamente con estos
   rendimientos y precios, así que la calculadora arranca de aquí y no de
   supuestos inventados ni del consumo de laboratorio de la ficha.           */

const ESTUDIO = {
  autor: 'AnzenTec',
  fecha: 'abril de 2025',
  unidad: 'ELAM-FAW JH6 430 GNV',
  recorrido: 'más de 200,000 km de ruta real',
  url: 'https://factorautomotor.com/tractocamiones-a-gas-natural-generan-ahorros-por-hasta-81-mil-pesos-al-mes-para-transportistas/',

  kmMes: 26000,          // 312,000 km al año
  rendDiesel: 2.4,       // km/L medidos
  rendGas: 1.61,         // km/L equivalentes medidos
  precioDiesel: 26.00,   // MXN/L, promedio abril 2025
  precioGas: 12.40,      // MXN/L equivalente, promedio abril 2025

  ahorroMensual: 81418,
  ahorroPct: 29,
};

/* Precio del litro equivalente para clientes de la alianza NATGAS, IVA
   incluido. Más bajo que el promedio de mercado que usó el estudio.
   Fuente: FAW México. */
const PRECIO_ALIANZA = 9.90;

/* Supuestos iniciales. El rendimiento del gas es único para todo el decálogo:
   el medido por AnzenTec. Todos los campos son editables. */
const SUPUESTOS = {
  precioDiesel: ESTUDIO.precioDiesel,
  rendDiesel: ESTUDIO.rendDiesel,
  precioGas: ESTUDIO.precioGas,
  rendGas: ESTUDIO.rendGas,
  kmMes: ESTUDIO.kmMes,
  flota: 1,
};

const UNIDADES = [
  {
    id: 'elam-430gnc',
    marca: 'Elam FAW',
    nombre: 'ELAM 430GNC',
    tipo: 'Tractocamión 6x4',
    combustible: 'Gas natural comprimido',
    anio: 2025,

    foto: 'img/elam-430gnc.jpg',
    /* Encuadre vertical dentro del marco 2:1 de la tarjeta. Medido sobre la foto:
       el camión termina al 91.8 % del alto, así que hay que subir la ventana
       para que su línea de suelo coincida con la de las demás unidades. */
    encuadre: '50% 70%',
    fotoAlt:
      'ELAM 430GNC en vista lateral: tractocamión 6x4 de cabina blanca con techo alto, ' +
      'con el rack de ocho cilindros de gas natural comprimido montado detrás de la cabina.',

    ficha: {
      archivo: 'fichas/elam-430gnc-ficha-tecnica-2025.pdf',
      peso: '13 MB',
      paginas: 4,
    },

    resumen:
      'Tractocamión de 430 hp para trabajo troncal, con tren motriz de marcas conocidas ' +
      'en taller: transmisión ZF, quinta rueda JOST, frenos Knorr-Bremse y suspensión ' +
      'trasera neumática WABCO.',

    /* Solo lo que decide si la unidad entra en la operación. Todo lo demás
       —las 44 filas de especificaciones— está en el PDF. El rendimiento es el
       de referencia del decálogo, común a todas las unidades. */
    clave: [
      { k: 'Potencia', v: '430', u: 'hp' },
      { k: 'Torque', v: '2,000', u: 'Nm' },
      { k: 'PBV combinado', v: '66,500', u: 'kg' },
      { k: 'Rendimiento', v: '1.61', u: 'km/L' },
    ],

    /* Una línea por dato, para leer la unidad de un vistazo. */
    resumenTecnico: [
      ['Motor', 'Weichai WP13NG · 12.52 L · EURO V'],
      ['Transmisión', 'ZF 16S2531TO · 16 velocidades · retardador de 5 pasos'],
      ['Ejes', '7,000 + 26,000 kg · relación 4.44'],
      ['Suspensión', 'Trasera neumática WABCO con ajuste electrónico'],
      ['Quinta rueda', 'JOST JSK35DVS1-22 · 16,065 kg'],
      ['Tanques', '212 L × 8 + 120 L × 4 · 200 bar · NGV1'],
      ['Garantía', '3 años sin límite de kilometraje'],
    ],
  },

  {
    id: 'shacman-x6000-cng',
    marca: 'Shacman',
    nombre: 'X6000 CNG',
    tipo: 'Tractocamión 6x4',
    combustible: 'Gas natural comprimido',
    anio: 2025,

    foto: 'img/shacman-x6000-cng.jpg',
    /* Aquí el camión termina al 84 % del alto: la ventana se deja arriba del todo
       para recortar por abajo y dejarlo a la misma línea de suelo. */
    encuadre: '50% 0%',
    fotoAlt:
      'Shacman X6000 CNG en vista tres cuartos delantera: tractocamión 6x4 de cabina ' +
      'blanca con techo alto alargado y parrilla con el emblema Shacman.',

    video: {
      id: 'PYYS2GysAqg',
      titulo: 'Shacman X6000 CNG en video',
      etiqueta: 'Ver la unidad en video',
    },

    ficha: {
      archivo: 'fichas/shacman-x6000-cng-ficha-tecnica.pdf',
      peso: '786 KB',
      paginas: 2,
    },

    resumen:
      'Tractocamión de 530 hp y EURO VI, con motor Cummins de 14.5 L y 75.5 t de arrastre ' +
      'combinado. Trae de serie el paquete de asistencias completo: EBS, ESC, aviso de ' +
      'colisión y de salida de carril, y monitoreo de 360°.',

    clave: [
      { k: 'Potencia', v: '530', u: 'hp' },
      { k: 'Torque', v: '2,500', u: 'Nm' },
      { k: 'PBV combinado', v: '75,500', u: 'kg' },
      { k: 'Rendimiento', v: '1.61', u: 'km/L' },
    ],

    resumenTecnico: [
      ['Modelo', 'SX4259Y2424CT · 6x4'],
      ['Motor', 'Cummins 15NEVIE530 · 14.5 L · EURO VI'],
      ['Transmisión', 'ZF 16S2531TO · 16 velocidades · retardador ZF hidráulico'],
      ['Ejes', 'HANDE-MAN · 7,300 + 26,000 kg · relación 3.7'],
      ['Suspensión', 'Trasera neumática de 8 bolsas con ECAS'],
      ['Quinta rueda', 'JOST 50# movible · eje rey 2"'],
      ['Tanques', '8 × 260 L + 8 × 80 L · NGV1 + NGV2 · ECE'],
      ['Seguridad', 'EBS, ESC, FCW, LDWS, monitoreo 360°'],
    ],
  },
];
