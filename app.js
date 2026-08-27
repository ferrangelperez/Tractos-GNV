/* ============================================================================
   Decálogo de unidades a gas natural · NATGAS
   Tarjetas de unidad y calculadora de costo por kilómetro. Sin dependencias.
   ========================================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const fmt = (n, d = 0) =>
  n.toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });

const pesos = (n, d = 2) => '$' + fmt(n, d);

/* Cifras grandes en lenguaje de flotilla: 1.2 millones, no 1,200,000. */
function pesosCorto(n) {
  if (Math.abs(n) >= 1e6) return '$' + fmt(n / 1e6, 1) + ' M';
  if (Math.abs(n) >= 1e4) return '$' + fmt(Math.round(n / 1e3)) + ' mil';
  return '$' + fmt(Math.round(n));
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const icono = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* ---------------------------------------------------------------------------
   1. Tarjeta de unidad
   ------------------------------------------------------------------------
   La foto manda. En la tarjeta solo van las cifras que deciden si la unidad
   entra en la operación; la ficha completa se descarga.                     */

function tarjeta(u) {
  return `
  <article class="unidad" id="u-${esc(u.id)}">
    <figure class="unidad-foto">
      <img src="${esc(u.foto)}" alt="${esc(u.fotoAlt)}" loading="lazy"
           style="object-position:${esc(u.encuadre || '50% 50%')}" />
      ${u.video ? `
        <button class="btn-video" type="button" data-video="${esc(u.id)}">
          ${icono('play')}
          ${esc(u.video.etiqueta)}
        </button>` : ''}
    </figure>

    <div class="unidad-cuerpo">
      <header class="unidad-cab">
        <p class="unidad-marca">${esc(u.marca)} · ${esc(u.anio)}</p>
        <h2>${esc(u.nombre)}</h2>
        <p class="unidad-tipo">${esc(u.tipo)} · ${esc(u.combustible)}</p>
      </header>

      <p class="unidad-resumen">${esc(u.resumen)}</p>

      <div class="clave-bloque">
        <dl class="clave">
          ${u.clave.map((c) => `
            <div>
              <dt>${esc(c.k)}</dt>
              <dd>${esc(c.v)}<span>${esc(c.u)}</span></dd>
            </div>`).join('')}
        </dl>
      </div>

      <dl class="resumen-tec">
        ${u.resumenTecnico.map(([k, v]) => `
          <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
      </dl>

      <a class="btn btn-descarga" href="${esc(u.ficha.archivo)}" download>
        ${icono('descarga')}
        Descargar ficha técnica
        <span class="btn-meta">PDF · ${esc(u.ficha.peso)}</span>
      </a>
    </div>
  </article>`;
}

function pintarUnidades() {
  $('#rejilla').innerHTML = UNIDADES.map(tarjeta).join('');
  const n = UNIDADES.length;
  $('#conteo').textContent = n === 1
    ? '1 unidad documentada hasta hoy'
    : `${fmt(n)} unidades documentadas hasta hoy`;
}

/* ---------------------------------------------------------------------------
   Video
   ------------------------------------------------------------------------
   El iframe se crea al abrir y se destruye al cerrar: así la página no pide
   nada a YouTube mientras nadie lo pulse, y el video no sigue sonando detrás. */

const dlg = $('#dlg-video');
let abridorVideo = null;

/* Abierto como archivo local (doble clic), el iframe tiene origen `null` y
   YouTube corta la reproducción a los pocos segundos con un «Mirar en YouTube».
   Solo se puede incrustar si la página se sirve por http(s); si no, se ofrece
   el enlace, que es lo único que de verdad funciona ahí. */
const PUEDE_INCRUSTAR = location.protocol === 'http:' || location.protocol === 'https:';

function abrirVideo(id) {
  const u = UNIDADES.find((x) => x.id === id);
  if (!u || !u.video) return;

  abridorVideo = document.activeElement;
  $('#dlg-video-titulo').textContent = u.video.titulo;

  const enlace = `https://www.youtube.com/watch?v=${esc(u.video.id)}`;

  $('#dlg-video-marco').innerHTML = PUEDE_INCRUSTAR
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(u.video.id)}?rel=0&autoplay=1"
               title="${esc(u.video.titulo)}"
               allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
               referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : `<a class="video-enlace" href="${enlace}" target="_blank" rel="noopener">
         <img src="https://i.ytimg.com/vi/${esc(u.video.id)}/hqdefault.jpg" alt=""
              onerror="this.remove()" />
         <span class="video-enlace-cap">
           ${icono('play')}
           <b>Ver en YouTube</b>
           <small>Se abre en una pestaña nueva.</small>
         </span>
       </a>`;

  dlg.showModal();
}

function cerrarVideo() {
  $('#dlg-video-marco').innerHTML = '';   // corta la reproducción
  if (abridorVideo && abridorVideo.isConnected) abridorVideo.focus();
  abridorVideo = null;
}

/* El evento `close` llega en el siguiente tick, y hasta entonces el iframe
   sigue vivo y sonando. En los cierres explícitos se vacía antes de cerrar;
   el listener queda para el caso de Escape, que no pasa por aquí. */
const cerrar = () => { cerrarVideo(); dlg.close(); };

dlg.addEventListener('close', cerrarVideo);
dlg.addEventListener('click', (e) => { if (e.target === dlg) cerrar(); });
$('#dlg-video-cerrar').addEventListener('click', cerrar);

$('#rejilla').addEventListener('click', (e) => {
  const b = e.target.closest('[data-video]');
  if (b) abrirVideo(b.dataset.video);
});

/* ---------------------------------------------------------------------------
   2. Calculadora de costo por kilómetro
   ------------------------------------------------------------------------ */

const CAMPOS = ['precioDiesel', 'rendDiesel', 'precioGas', 'rendGas', 'kmMes', 'flota'];

const estado = { ...SUPUESTOS };

function leerFormulario() {
  for (const k of CAMPOS) {
    const v = $('#' + k).value.trim();
    estado[k] = v === '' ? NaN : Number(v);
  }
}

function escribirFormulario() {
  for (const k of CAMPOS) {
    const v = estado[k];
    $('#' + k).value = Number.isNaN(v) || v === null ? '' : v;
  }
}

/* Mismo modelo que el estudio de AnzenTec: litros al mes por rendimiento,
   por precio del litro. Nada de consumos de laboratorio. */
function calcular() {
  const { precioDiesel, rendDiesel, precioGas, rendGas, kmMes, flota } = estado;

  if (!(precioDiesel > 0 && rendDiesel > 0 && precioGas > 0 && rendGas > 0 && kmMes > 0 && flota > 0)) {
    return { error: true };
  }

  const litrosDiesel = kmMes / rendDiesel;
  const litrosGas = kmMes / rendGas;
  const mesDiesel = litrosDiesel * precioDiesel;
  const mesGas = litrosGas * precioGas;

  const ahorroMes = mesDiesel - mesGas;
  const pct = (ahorroMes / mesDiesel) * 100;

  return {
    litrosDiesel, litrosGas,
    masLitros: (litrosGas / litrosDiesel - 1) * 100,
    kmDiesel: precioDiesel / rendDiesel,
    kmGas: precioGas / rendGas,
    mesDiesel, mesGas,
    ahorroMes, pct,
    ahorroAnual: ahorroMes * 12 * flota,
    ahorro3: ahorroMes * 36 * flota,
    gasMasCaro: ahorroMes <= 0,
    unidades: flota,
    /* Qué pasaría con el precio de la alianza en lugar del de mercado. */
    conAlianza: precioGas > PRECIO_ALIANZA
      ? { ahorroMes: mesDiesel - litrosGas * PRECIO_ALIANZA,
          pct: ((mesDiesel - litrosGas * PRECIO_ALIANZA) / mesDiesel) * 100 }
      : null,
  };
}

function pintarSalida() {
  const r = calcular();
  const out = $('#salida');

  if (r.error) {
    /* Si a la unidad le falta el rendimiento, no es un formulario incompleto:
       es un dato que nadie publica. El aviso lo explica en lugar de regañar. */
    out.innerHTML = `<div class="aviso">${icono('alerta')}<p>Completa todos los campos para ver el cálculo.</p></div>`;
    return;
  }

  const max = Math.max(r.mesDiesel, r.mesGas);
  const barra = (label, mes, km, clase) => `
    <div class="barra ${clase}">
      <div class="barra-cab">
        <span>${label}</span>
        <b>${pesosCorto(mes)}<small>/mes</small></b>
      </div>
      <div class="barra-riel"><div class="barra-relleno" style="width:${(mes / max) * 100}%"></div></div>
      <p class="barra-pie">${pesos(km)} por kilómetro</p>
    </div>`;

  const barras = barra('Tu diésel actual', r.mesDiesel, r.kmDiesel, 'barra--diesel')
               + barra('Unidad a gas natural', r.mesGas, r.kmGas, 'barra--gnc');

  if (r.gasMasCaro) {
    out.innerHTML = `${barras}
      <div class="aviso">${icono('alerta')}
        <p>Te lo decimos claro: con esos números el gas <b>no</b> te sale más barato. Con un
        diésel a ${pesos(estado.precioDiesel)}/L y ${fmt(estado.rendDiesel, 2)} km/L, el gas
        empieza a convenirte por debajo de ${pesos(r.kmDiesel * estado.rendGas)}/L.</p>
      </div>`;
    return;
  }

  out.innerHTML = `
    ${barras}

    <div class="resultado">
      <p class="resultado-k">Ahorro mensual${r.unidades > 1 ? ` · ${fmt(r.unidades)} unidades` : ''}</p>
      <p class="resultado-v">${pesosCorto(r.ahorroMes * r.unidades)}</p>
      <p class="resultado-n">${fmt(r.pct, 0)} % menos que tu diésel</p>
    </div>

    <div class="plazos">
      <div><b>${pesosCorto(r.ahorroAnual)}</b><span>al año</span></div>
      <div><b>${pesosCorto(r.ahorro3)}</b><span>a tres años</span></div>
    </div>

    <p class="dato-clave">
      Conviene que lo sepas antes: con gas vas a cargar <b>${fmt(r.masLitros, 0)} % más litros</b>
      al mes (${fmt(r.litrosGas, 0)} contra ${fmt(r.litrosDiesel, 0)}). El ahorro no está en
      gastar menos combustible, sino en que el litro cuesta menos.
    </p>

    ${r.conAlianza ? `
    <div class="alianza">
      <p><b>Con nuestro precio de alianza (${pesos(PRECIO_ALIANZA)}/L eq)</b>
      en lugar de los ${pesos(estado.precioGas)} de mercado que usó el estudio, tu ahorro sube a
      <b>${pesosCorto(r.conAlianza.ahorroMes * r.unidades)} al mes</b>
      — un ${fmt(r.conAlianza.pct, 0)} %.</p>
    </div>` : ''}`;
}

function sincronizarURL() {
  const p = new URLSearchParams();
  for (const k of CAMPOS) {
    if (!Number.isNaN(estado[k]) && estado[k] !== SUPUESTOS[k]) p.set(k, estado[k]);
  }
  history.replaceState(null, '', (p.toString() ? '?' + p : location.pathname) + location.hash);
}

function leerURL() {
  const p = new URLSearchParams(location.search);
  for (const k of CAMPOS) {
    if (!p.has(k)) continue;
    const v = Number(p.get(k));
    if (!Number.isNaN(v)) estado[k] = v;
  }
}

function actualizar() {
  leerFormulario();
  pintarSalida();
  sincronizarURL();
  try {
    localStorage.setItem('natgas-calc', JSON.stringify(estado));
  } catch (e) { /* modo privado */ }
}

/* ---------------------------------------------------------------------------
   3. Arranque
   ------------------------------------------------------------------------ */

pintarUnidades();

/* El rendimiento de referencia es común a todo el decálogo: una sola nota. */
$('#fuente').innerHTML =
  `No inventamos los rendimientos: usamos los que midió <b>${esc(ESTUDIO.autor)}</b> en ` +
  `${esc(ESTUDIO.recorrido)} (${esc(ESTUDIO.fecha)}) — ${fmt(ESTUDIO.rendGas, 2)} km/L en gas y ` +
  `${fmt(ESTUDIO.rendDiesel, 2)} km/L en diésel. Con esos datos el estudio reporta ` +
  `${pesosCorto(ESTUDIO.ahorroMensual)} de ahorro al mes (${ESTUDIO.ahorroPct} %). ` +
  `<a href="${esc(ESTUDIO.url)}" target="_blank" rel="noopener">Ver la nota</a>. ` +
  `Los precios son promedios de ${esc(ESTUDIO.fecha)}: cámbialos por los tuyos.`;

try {
  const g = JSON.parse(localStorage.getItem('natgas-calc') || 'null');
  if (g) for (const k of CAMPOS) if (typeof g[k] === 'number') estado[k] = g[k];
} catch (e) { /* dato corrupto: se ignora y quedan los supuestos */ }

leerURL();
escribirFormulario();
pintarSalida();

$('#calc').addEventListener('input', actualizar);

$('#calc-reset').addEventListener('click', () => {
  Object.assign(estado, SUPUESTOS);
  escribirFormulario();
  pintarSalida();
  sincronizarURL();
  try { localStorage.removeItem('natgas-calc'); } catch (e) { /* modo privado */ }
});
