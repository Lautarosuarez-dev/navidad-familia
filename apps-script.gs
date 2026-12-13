/**
 * Backend de "Cena de Navidad" — pegar entero en Extensiones → Apps Script.
 * 1) Cambiá el PIN de abajo por uno tuyo (solo números, ej: 4821).
 * 2) Implementar → Nueva implementación → Tipo: Aplicación web
 *    Ejecutar como: Yo · Quién tiene acceso: Cualquier persona → Implementar.
 * 3) Copiá la URL que termina en /exec y pegala en index.html (const API_URL).
 */
const PIN = 'ELEGI_UN_PIN';

const HOJA_ELECCIONES = 'Elecciones';
const HOJA_CONFIG = 'Config';
const CLAVES_ADMIN = ['menu', 'ajustes', 'pagos', 'compras'];

function hoja_(nombre, encabezados) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
    sh.getRange('A:B').setNumberFormat('@');
    sh.appendRow(encabezados);
    sh.setFrozenRows(1);
  }
  return sh;
}

function elecciones_() { return hoja_(HOJA_ELECCIONES, ['nombre', 'datos', 'actualizado']); }
function config_() { return hoja_(HOJA_CONFIG, ['clave', 'valor', 'actualizado']); }

function leerTabla_(sh) {
  const v = sh.getDataRange().getValues();
  v.shift();
  return v.filter(function (r) { return r[0] !== ''; });
}

function parse_(s, def) {
  try { return s === '' || s == null ? def : JSON.parse(s); } catch (e) { return def; }
}

function estado_() {
  const elecciones = {};
  leerTabla_(elecciones_()).forEach(function (r) {
    elecciones[String(r[0])] = { datos: parse_(r[1], {}), ts: r[2] ? new Date(r[2]).getTime() : 0 };
  });
  const config = {};
  leerTabla_(config_()).forEach(function (r) {
    if (CLAVES_ADMIN.indexOf(String(r[0])) >= 0) config[String(r[0])] = parse_(r[1], null);
  });
  return { ok: true, elecciones: elecciones, config: config };
}

// Evita que un texto que empieza con = + - @ se tome como fórmula
function texto_(v) {
  v = String(v);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function upsert_(sh, clave, valor) {
  const v = sh.getDataRange().getValues();
  const ahora = new Date();
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][0]) === clave) {
      sh.getRange(i + 1, 2, 1, 2).setValues([[texto_(valor), ahora]]);
      return;
    }
  }
  sh.appendRow([texto_(clave), texto_(valor), ahora]);
}

function borrar_(sh, clave) {
  const v = sh.getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) {
    if (String(v[i][0]) === clave) sh.deleteRow(i + 1);
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_(estado_());
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return json_({ ok: false, error: 'ocupado' });
  }
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const accion = req.accion;

    if (accion === 'guardar') {
      const nombre = String(req.nombre || '').trim().slice(0, 40);
      if (!nombre) return json_({ ok: false, error: 'falta nombre' });
      const cfg = estado_().config;
      const ajustes = cfg.ajustes || {};
      if (ajustes.cierre && new Date() > new Date(ajustes.cierre + 'T23:59:59-03:00')) {
        return json_({ ok: false, error: 'cerrado' });
      }
      const datos = JSON.stringify(req.datos || {});
      if (datos.length > 20000) return json_({ ok: false, error: 'muy largo' });
      upsert_(elecciones_(), nombre, datos);
      return json_(estado_());
    }

    if (PIN === 'ELEGI_UN_PIN' || String(req.pin) !== PIN) return json_({ ok: false, error: 'pin' });

    if (accion === 'login') return json_({ ok: true });

    if (accion === 'config') {
      if (CLAVES_ADMIN.indexOf(req.clave) < 0) return json_({ ok: false, error: 'clave' });
      upsert_(config_(), req.clave, JSON.stringify(req.valor));
      return json_(estado_());
    }

    if (accion === 'borrarEleccion') {
      borrar_(elecciones_(), String(req.nombre || ''));
      return json_(estado_());
    }

    return json_({ ok: false, error: 'accion' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
