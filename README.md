# Unidades a gas natural · NATGAS

Sitio informativo con las unidades de gran consumo que ya operan con gas natural vehicular
en México. De cada una: la foto, las cifras que deciden y la ficha técnica completa para
descargar. Incluye una calculadora de costo por kilómetro frente a diésel.

Una iniciativa de [NATGAS](https://www.natgas.com.mx/empresas).

## Cómo se abre

Doble clic en `index.html`. No hay build, ni dependencias, ni proceso de compilación: es
HTML, CSS y un JS sin librerías.

Para el video hace falta servirlo por HTTP (`http://` o `https://`). Abierto como archivo
local, YouTube no permite la reproducción incrustada y el sitio ofrece el enlace en su lugar.

## Archivos

| Archivo | Qué hay dentro |
|---|---|
| `data.js` | **Todo el contenido**: las unidades y los supuestos de la calculadora |
| `index.html` | Estructura de la página |
| `styles.css` | Sistema de diseño en tokens |
| `app.js` | Tarjetas de unidad, video y calculadora |
| `img/` | Fotos de las unidades y logotipos |
| `fichas/` | Fichas técnicas en PDF |

## Añadir una unidad

Un objeto más en `UNIDADES`, dentro de `data.js`:

```js
{
  id: 'marca-modelo',
  marca: 'Marca', nombre: 'MODELO', tipo: 'Tractocamión 6x4',
  combustible: 'Gas natural comprimido', anio: 2025,

  foto: 'img/marca-modelo.jpg',
  encuadre: '50% 70%',        // ver abajo
  fotoAlt: 'Descripción de la foto para lectores de pantalla',

  ficha: { archivo: 'fichas/…pdf', peso: '2 MB', paginas: 2 },
  video: { id: 'YouTubeID', titulo: '…', etiqueta: 'Ver la unidad en video' },  // opcional

  resumen: 'Una o dos frases sobre lo que hace esta unidad.',
  clave: [ { k: 'Potencia', v: '430', u: 'hp' }, /* cuatro cifras */ ],
  resumenTecnico: [ ['Motor', '…'], /* una línea por dato */ ],
}
```

La foto va en un marco 2:1 con `object-fit: cover`. **`encuadre`** es el desplazamiento
vertical dentro de ese marco, y sirve para que la línea de suelo de los vehículos coincida
entre tarjetas: se mide viendo a qué porcentaje del alto terminan las ruedas en la foto.
Con las ruedas al 92 % del alto va bien `'50% 70%'`; con las ruedas al 84 %, `'50% 0%'`.

La rejilla pasa a dos columnas a partir de 1000 px de ancho.

## Reglas del contenido

**Los datos no se estiman.** Cada cifra sale de la ficha del fabricante, de una fuente
citada, o la escribe el usuario en la calculadora. Cuando un dato no existe, se dice que no
existe y a quién pedírselo — no se rellena con una aproximación.

Un ejemplo de por qué importa: la ficha de una de las unidades declara 32 L eq/100 km, pero
son de **laboratorio**; en carretera se midieron 62. Usar el dato de ficha inflaría el
ahorro hasta un 72 %, muy por encima del 40–50 % que publica el propio fabricante.

**La calculadora usa rendimientos medidos**, no de ficha: 1.61 km/L en gas y 2.4 km/L en
diésel, del análisis de AnzenTec sobre más de 200,000 km de ruta real (abril de 2025).

## Identidad

El logotipo se usa siempre desde el archivo oficial, sin recolorear ni redibujar, según el
Brand Book NATGAS: versión en negativo sobre fondo azul, versión en color sobre fondo claro.

Los colores de marca no alcanzan 4.5:1 como texto (el verde da 2.80 sobre blanco), así que
para texto se usan derivados oscurecidos que conservan el matiz. Todos los pares
texto/fondo del sitio están verificados a **WCAG 2.1 AA**.
