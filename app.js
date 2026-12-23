'use strict';

// Versión de la app (se ve en la pantalla de inicio). Arreglos y ajustes: 0.x.y; novedades: 0.x.0.
const APP_VERSION = '0.12.1';
// Uso de la app en Vercel Analytics: es una sola página, así que cada función se cuenta como una
// página virtual. Solo se envía el nombre de la función, nunca datos de la app.
const track = (path) => { try { window.va?.('pageview', { path }); } catch (_) { /* sin analítica */ } };
const trackLabel = (label) => track(`/${label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`);
const STORAGE_KEY = 'docctrl:v1';
const DISPLAY_KEY = 'docctrl:display';
const INSTALL_HINT_KEY = 'docctrl:installHint';
const NOTIFY_KEY = 'docctrl:notify';
const SYNC_KEY = 'docctrl:sync';

const ICONS = {
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/>',
  // Categorías
  id: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4"/><path d="M14 10h4M14 13h4"/>',
  car: '<path d="M4 16.5V12l2-5h12l2 5v4.5"/><path d="M3.5 12h17"/><rect x="3.5" y="12" width="17" height="4.5" rx="1"/><circle cx="7.5" cy="14.2" r=".9" fill="currentColor"/><circle cx="16.5" cy="14.2" r=".9" fill="currentColor"/><path d="M6 16.5v2M18 16.5v2"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  health: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/><path d="M12 10.5v5M9.5 13h5"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18"/><path d="M7 14.5h4"/>',
  other: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  // Tipos con icono propio
  passport: '<rect x="5.5" y="3" width="13" height="18" rx="2"/><circle cx="12" cy="10.5" r="3.2"/><path d="M8.8 10.5h6.4M12 7.3c-1 .9-1.4 2-1.4 3.2s.4 2.3 1.4 3.2c1-.9 1.4-2 1.4-3.2s-.4-2.3-1.4-3.2z"/><path d="M9 17h6"/>',
  license: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><circle cx="8.5" cy="12" r="2.6"/><path d="M8.5 9.4v1.2M6.1 13l1.2-.4M10.9 13l-1.2-.4"/><path d="M14 10h4M14 13h4"/>',
  shield: '<path d="M12 3.5l7 2.5v5.5c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  bolt: '<path d="M13 3L5.5 13.5H12L11 21l7.5-10.5H12z"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.6 3-5.4 3.6-9.4 2.4 1.6 3.6 3.6 3.6 5.6.9-.6 1.5-1.6 1.7-2.8 1.9 1.6 3.1 4 3.1 6.6 0 3.2-2.4 5.6-6 5.6z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
  heart: '<path d="M3.5 12h4l2-4 3 8 2-4h6"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18"/><path d="M15.5 14.5h2"/>',
  bank: '<path d="M3.5 9.5L12 4.5l8.5 5"/><path d="M5.5 10v7M10 10v7M14 10v7M18.5 10v7"/><path d="M3.5 19.5h17"/>',
  tag: '<path d="M3.5 12.3V4.5a1 1 0 0 1 1-1h7.8l8.2 8.2a1 1 0 0 1 0 1.4l-7.4 7.4a1 1 0 0 1-1.4 0z"/><circle cx="8" cy="8" r="1.5"/>',
  repeat: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/>',
  paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12.5 11.5c-2.5 0-5.5 4-5.5 6.5 0 1.6 1.4 2 2.6 2 1.4 0 2-.6 2.9-.6s1.5.6 2.9.6c1.2 0 2.6-.4 2.6-2 0-2.5-3-6.5-5.5-6.5z"/>',
  ticket: '<path d="M3.5 8.5V6a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v2.5a2.5 2.5 0 0 0 0 5V16a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M14 5v12" stroke-dasharray="1.5 2"/>',
  doc: '<path d="M6.5 3h7.5l4.5 4.5V20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v4.5h4.5"/><path d="M8.5 12h7M8.5 15.5h7"/>',
  receipt: '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z"/><path d="M9 8h6M9 11.5h6M9 15h4"/>',
  // Interfaz
  camera: '<path d="M4 8.5a1.5 1.5 0 0 1 1.5-1.5h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/><circle cx="12" cy="13" r="3.5"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  chevron: '<path d="M7 10l5 5 5-5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.8 1.17V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-2.9-1.08l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3.09 14H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.28-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 2.8 1.18l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.9.7c0 1.7-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  phone: '<path d="M5 4h3.5l1.5 4-2 1.5a10 10 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.5 1.5C10.5 20.5 3.5 13.5 3.5 5.5A1.5 1.5 0 0 1 5 4z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  people: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15.5 14.2c2.4-.4 4.4 1.2 5 4.3"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1-.1-2.2 1.1-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M4 17v1.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V17"/>',
  upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4 17v1.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V17"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  share: '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1"/>',
  cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9a4.75 4.75 0 0 1-.5 9.5z"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5"/><path d="M20 4v4.5h-4.5"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
};
const icon = (name, size = 22) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.doc}</svg>`;

// Logo de DocCTRL (by OmT Finance), como UnderCTRL 2.0: tarjeta de identidad blanca sobre un cuadrado
// redondeado con degradado naranja y ámbar. En la entrada el cuadrado aparece, la tarjeta se dibuja, salen
// la persona y las líneas, y un brillo lo recorre (clases lg-*, animadas solo dentro de .splash).
// Cada logo lleva sus propios id.
let logoCount = 0;
function logoSVG(size) {
  const n = logoCount++;
  return `
    <svg class="logo-mark" viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <defs>
        <linearGradient id="dc-bg${n}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#c2410c"/><stop offset=".55" stop-color="#f97316"/><stop offset="1" stop-color="#fbbf24"/>
        </linearGradient>
        <linearGradient id="dc-gl${n}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="dc-sh${n}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="dc-cl${n}"><rect width="120" height="120" rx="26.9"/></clipPath>
      </defs>
      <g class="lg-tile">
        <rect width="120" height="120" rx="26.9" fill="url(#dc-bg${n})"/>
        <rect width="120" height="120" rx="26.9" fill="url(#dc-gl${n})"/>
      </g>
      <g clip-path="url(#dc-cl${n})"><rect class="lg-shine" x="-50" y="-10" width="34" height="140" fill="url(#dc-sh${n})"/></g>
      <path class="lg-doc" pathLength="1" d="M32 32h56a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10V42a10 10 0 0 1 10-10z" stroke="#fff" stroke-width="6"/>
      <g class="lg-person" stroke="#fff" stroke-width="5">
        <circle cx="44" cy="54" r="7"/>
        <path d="M32 77c2-6 6.5-9 12-9s10 3 12 9"/>
      </g>
      <path class="lg-line lg-line1" d="M65 52h21" stroke="#fff" stroke-width="5"/>
      <path class="lg-line lg-line2" d="M65 62h21" stroke="#fff" stroke-width="5"/>
      <path class="lg-line lg-line3" d="M65 72h13" stroke="#fff" stroke-width="5"/>
    </svg>`;
}
document.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = logoSVG(Number(el.dataset.logo)); });
document.getElementById('app-version').textContent = `Versión ${APP_VERSION}`;

// ---------- Catálogo de partidas ----------
// Campos: t = text · d = fecha · n = número · tel = teléfono · eur = importe · a = texto largo · rep = repetición.
// `exp: true` marca la fecha que vence (caducidad, ITV, renovación…) y genera avisos. Con un campo `rep`
// (cada cuántos meses se repite), al pasar la fecha se salta sola a la siguiente: recibos, seguros…
// `lead`: días de antelación con que avisa por defecto ese tipo · `tip`: consejo que acompaña al aviso
// · `charge`: es un cargo («Cargo en 3 días») en vez de un vencimiento · `titleKey`: campo que da nombre a la partida.

const CATS = {
  id: { label: 'Identidad', icon: 'id' },
  car: { label: 'Vehículos', icon: 'car' },
  home: { label: 'Hogar', icon: 'home' },
  health: { label: 'Salud y seguros', icon: 'health' },
  money: { label: 'Finanzas', icon: 'money' },
  other: { label: 'Otros', icon: 'other' },
};

const F = (k, l, t = 't', x = {}) => ({ k, l, t, ...x });
const EXP = (l = 'Caducidad') => F('exp', l, 'd', { exp: true });
const COMPANY = F('company', 'Compañía');
const POLICY = F('policy', 'Nº de póliza');
const PRICE = (l = 'Prima anual') => F('price', l, 'eur');
const REP = (def = '') => F('rep', 'Se repite', 'rep', { def });
const REPS = [['', 'No se repite'], ['1', 'Cada mes'], ['2', 'Cada 2 meses'], ['3', 'Cada 3 meses'], ['6', 'Cada 6 meses'], ['12', 'Cada año'], ['24', 'Cada 2 años']];
const repLabel = (v) => REPS.find(([k]) => k === String(v))?.[1] || '';
const RENEW_TIP = 'Pide cita previa con tiempo para renovarlo.';

const TYPES = {
  dni: { cat: 'id', label: 'DNI', lead: 90, tip: RENEW_TIP, fields: [F('num', 'Número'), F('fullname', 'Nombre completo'), F('birth', 'Fecha de nacimiento', 'd'), F('idesp', 'Nº de soporte (IDESP)'), F('issued', 'Expedición', 'd'), EXP()] },
  passport: { cat: 'id', label: 'Pasaporte', icon: 'passport', lead: 90, tip: RENEW_TIP, fields: [F('num', 'Número'), F('issued', 'Expedición', 'd'), EXP(), F('place', 'Expedido en')] },
  license: { cat: 'id', label: 'Carnet de conducir', icon: 'license', lead: 90, tip: 'Necesitarás un reconocimiento médico en un centro autorizado.', fields: [F('num', 'Número'), F('classes', 'Permisos (B, A2…)'), F('issued', 'Expedición', 'd'), EXP(), F('points', 'Puntos', 'n')] },
  nie: { cat: 'id', label: 'NIE / TIE', lead: 90, tip: RENEW_TIP, fields: [F('num', 'Número'), EXP()] },
  healthcard: { cat: 'id', label: 'Tarjeta sanitaria', icon: 'health', fields: [F('num', 'Nº de tarjeta'), F('cip', 'Código CIP'), F('center', 'Centro de salud'), F('doctor', 'Médico de cabecera'), F('phone', 'Teléfono de citas', 'tel')] },
  tse: { cat: 'id', label: 'Tarjeta sanitaria europea', icon: 'health', lead: 30, tip: 'Se renueva gratis en la web de la Seguridad Social.', fields: [F('num', 'Nº de tarjeta'), EXP()] },
  ss: { cat: 'id', label: 'Seguridad Social', icon: 'shield', fields: [F('num', 'Nº de afiliación')] },

  vehicle: { cat: 'car', label: 'Vehículo e ITV', lead: 30, tip: 'Reserva cita en la estación de ITV.', fields: [F('plate', 'Matrícula'), F('model', 'Marca y modelo'), F('vin', 'Nº de bastidor'), F('reg', 'Matriculación', 'd'), EXP('Próxima ITV')] },
  carins: { cat: 'car', label: 'Seguro del vehículo', icon: 'shield', lead: 30, tip: 'Buen momento para comparar precios.', fields: [COMPANY, POLICY, F('plate', 'Matrícula'), F('assist', 'Asistencia en carretera', 'tel'), PRICE(), EXP('Vencimiento'), REP('12')] },
  cartax: { cat: 'car', label: 'Impuesto de circulación', icon: 'receipt', lead: 15, charge: true, fields: [F('plate', 'Matrícula'), F('council', 'Ayuntamiento'), PRICE('Importe'), EXP('Fecha de pago'), REP('12')] },

  homeins: { cat: 'home', label: 'Seguro de hogar', icon: 'shield', lead: 30, tip: 'Buen momento para comparar precios.', fields: [COMPANY, POLICY, F('phone', 'Teléfono de siniestros', 'tel'), PRICE(), EXP('Vencimiento'), REP('12')] },
  rent: { cat: 'home', label: 'Alquiler o hipoteca', icon: 'key', fields: [F('entity', 'Banco o propietario'), F('ref', 'Nº de contrato'), F('price', 'Cuota mensual', 'eur'), F('start', 'Inicio', 'd'), EXP('Fin o revisión')] },
  utility: { cat: 'home', label: 'Suministro (luz, gas, agua, internet)', titleKey: 'service', icon: 'bolt', fields: [F('service', 'Servicio'), COMPANY, F('contract', 'Nº de contrato'), F('cups', 'CUPS o nº de cliente'), F('phone', 'Teléfono de averías', 'tel'), F('price', 'Importe aproximado', 'eur')] },
  boiler: { cat: 'home', label: 'Revisión de caldera o gas', icon: 'flame', lead: 30, fields: [COMPANY, F('phone', 'Teléfono', 'tel'), F('last', 'Última revisión', 'd'), EXP('Próxima revisión'), REP('12')] },

  medins: { cat: 'health', label: 'Seguro médico', icon: 'shield', lead: 30, fields: [COMPANY, POLICY, F('card', 'Nº de tarjeta'), F('phone', 'Teléfono', 'tel'), PRICE(), EXP('Vencimiento'), REP('12')] },
  lifeins: { cat: 'health', label: 'Seguro de vida', icon: 'shield', lead: 30, fields: [COMPANY, POLICY, F('capital', 'Capital asegurado', 'eur'), F('benef', 'Beneficiarios'), PRICE(), EXP('Vencimiento'), REP('12')] },
  medfile: { cat: 'health', label: 'Ficha médica', icon: 'heart', fields: [F('blood', 'Grupo sanguíneo'), F('allergies', 'Alergias', 'a'), F('meds', 'Medicación habitual', 'a'), F('contact', 'Contacto de emergencia'), F('ephone', 'Teléfono de emergencia', 'tel')] },

  receipt: { cat: 'money', label: 'Recibo o pago periódico', titleKey: 'concept', icon: 'receipt', lead: 3, charge: true, tip: 'Comprueba que haya saldo en la cuenta.', fields: [F('concept', 'Concepto (IBI, comunidad, colegio…)'), F('issuer', 'Emisor'), F('price', 'Importe', 'eur'), EXP('Próximo cargo'), REP('1'), F('account', 'Cuenta de cargo')] },
  bank: { cat: 'money', label: 'Cuenta bancaria', icon: 'bank', fields: [F('bank', 'Banco'), F('iban', 'IBAN'), F('holders', 'Titulares'), F('phone', 'Teléfono del banco', 'tel')] },
  card: { cat: 'money', label: 'Tarjeta bancaria', icon: 'card', lead: 30, tip: 'El banco suele mandar la nueva: actualízala donde pagues con ella.', note: 'Por seguridad, guarda solo los últimos 4 dígitos: nunca el número completo, el PIN ni el CVV.', fields: [F('bank', 'Banco'), F('last4', 'Últimos 4 dígitos', 'n', { max: 4 }), EXP(), F('phone', 'Teléfono para bloquearla', 'tel')] },

  warranty: { cat: 'other', label: 'Garantía', titleKey: 'product', icon: 'tag', lead: 30, tip: 'Si falla algo, reclámalo antes de que acabe.', fields: [F('product', 'Producto'), F('shop', 'Tienda'), F('bought', 'Fecha de compra', 'd'), F('price', 'Precio', 'eur'), EXP('Fin de la garantía')] },
  subscription: { cat: 'other', label: 'Suscripción', titleKey: 'service', icon: 'repeat', lead: 7, charge: true, tip: '¿La sigues usando? Si no, cancélala antes.', fields: [F('service', 'Servicio'), F('price', 'Importe', 'eur'), EXP('Próxima renovación'), REP('1')] },
  pet: { cat: 'other', label: 'Mascota', titleKey: 'petname', icon: 'paw', lead: 15, tip: 'Pide cita en el veterinario.', fields: [F('petname', 'Nombre'), F('chip', 'Nº de microchip'), F('vet', 'Veterinario'), F('phone', 'Teléfono del veterinario', 'tel'), EXP('Próxima vacuna'), REP('12')] },
  membership: { cat: 'other', label: 'Carnet de socio', titleKey: 'entity', icon: 'ticket', lead: 15, fields: [F('entity', 'Entidad (gimnasio, biblioteca…)'), F('num', 'Nº de socio'), EXP()] },
  generic: { cat: 'other', label: 'Otro documento', icon: 'doc', fields: [F('num', 'Número o referencia'), EXP(), REP()] },
};
// Antelación de los avisos: la de la partida, la de su tipo o la general. 'off' = sin avisos.
const LEADS = [0, 1, 3, 7, 15, 30, 60, 90, 180];
const leadText = (n) => (n === 0 ? 'El mismo día' : n === 1 ? '1 día antes' : `${n} días antes`);
const itemLead = (it) => (it.lead === 'off' ? null : Number.isFinite(it.lead) ? it.lead : TYPES[it.type].lead ?? data.warnDays);
const typeIcon = (t) => TYPES[t]?.icon || CATS[TYPES[t]?.cat]?.icon || 'doc';

// ---------- Utilidades ----------

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const normalize = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const todayISO = () => { const t = new Date(); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
const fmtDate = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? `${iso.slice(8)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : iso || '');
function daysUntil(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
}
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_) {
    return false;
  }
}

function toast(text) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 2600);
}

// ---------- Fotos y avisos (IndexedDB) ----------
// Los datos van en localStorage; las fotos, comprimidas, en IndexedDB («files», clave = id de la foto).
// «meta» guarda la lista de avisos ya calculada, que es lo que lee el service worker al llegar un push.

let dbPromise;
function openDB() {
  return (dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('docctrl', 2);
    req.onupgradeneeded = () => {
      for (const name of ['files', 'meta']) if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}
async function idb(mode, fn, store = 'files') {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}
const putFile = (id, blob) => idb('readwrite', (s) => s.put(blob, id));
const getFile = (id) => idb('readonly', (s) => s.get(id));
// Al borrar un archivo se borra también su miniatura (en «meta»)
const delFile = (id) => idb('readwrite', (s) => s.delete(id)).then(() => idb('readwrite', (s) => s.delete(`thumb:${id}`), 'meta'));
const clearFiles = () => idb('readwrite', (s) => s.clear());
const kvGet = (k) => idb('readonly', (s) => s.get(k), 'meta');
const kvSet = (k, v) => idb('readwrite', (s) => s.put(v, k), 'meta');

const urlCache = new Map();
async function fileURL(id) {
  if (urlCache.has(id)) return urlCache.get(id);
  const blob = await getFile(id).catch(() => null);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  urlCache.set(id, url);
  return url;
}
// Rellena las <img data-photo="id"> de un contenedor
function hydratePhotos(root) {
  root.querySelectorAll('img[data-photo]').forEach(async (img) => {
    const url = await fileURL(img.dataset.photo);
    if (url) img.src = url;
  });
}

// Archivos que no son fotos (PDF, Word…): sus datos están en it.docs[id]; un id sin entrada es una foto
const MAX_FILE_MB = 25;
const isPdf = (doc) => doc.type === 'application/pdf' || /\.pdf$/i.test(doc.name);
const fileExt = (doc) => (doc.name.match(/\.([a-z0-9]{1,5})$/i)?.[1] || 'archivo').toUpperCase();
const isImageDoc = (doc) => /^image\//.test(doc.type);
const isTextDoc = (doc) => /^text\//.test(doc.type) || /\.(txt|csv|md|json)$/i.test(doc.name);
// Recuadro de un archivo: icono, tipo y nombre; si se puede, encima la miniatura (1.ª página del PDF…)
const docTile = (doc, id) => `<span class="doc-tile" ${id ? `data-thumb="${esc(id)}"` : ''}>${icon('doc', 24)}<b>${esc(fileExt(doc))}</b><small>${esc(doc.name)}</small>${id ? '<img class="doc-thumb" alt="">' : ''}<i class="doc-badge">${esc(fileExt(doc))}</i></span>`;
// Miniatura de una foto o de un archivo, como en la galería
const fileTile = (id, doc, src) => (doc ? docTile(doc, id) : `<img ${src ? `src="${esc(src)}"` : `data-photo="${esc(id)}"`} alt="">`);

// Miniaturas de archivos: los PDF se dibujan con pdf.js (1.ª página, 320 px) y las imágenes guardadas como
// archivo se usan tal cual. Se guardan en IndexedDB («meta» → «thumb:id») para no repetir el trabajo.
const thumbCache = new Map();
let thumbQueue = Promise.resolve(); // de una en una: varias a la vez saturan el móvil
function fileThumb(id, doc, blob) {
  if (thumbCache.has(id)) return thumbCache.get(id);
  const job = thumbQueue.then(async () => {
    const saved = await kvGet(`thumb:${id}`).catch(() => null);
    if (saved) return URL.createObjectURL(saved);
    const file = blob || (await getFile(id).catch(() => null));
    if (!file) return null;
    let out = null;
    if (isPdf(doc)) {
      const pdfjs = await loadPdfjs();
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 320 / page.getViewport({ scale: 1 }).width });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      out = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
      pdf.destroy();
    } else if (isImageDoc(doc)) {
      out = await compressImage(new File([file], doc.name, { type: doc.type })).catch(() => null);
    }
    if (!out) return null;
    if (!blob) kvSet(`thumb:${id}`, out).catch(() => {}); // los del editor aún no están guardados
    return URL.createObjectURL(out);
  }).catch(() => null);
  thumbQueue = job;
  thumbCache.set(id, job);
  return job;
}
// Rellena las miniaturas de los archivos de un contenedor (blobs: archivos del editor aún sin guardar)
function hydrateDocs(root, docsById, blobs = new Map()) {
  root.querySelectorAll('[data-thumb]').forEach(async (el) => {
    const doc = docsById[el.dataset.thumb];
    if (!doc || !(isPdf(doc) || isImageDoc(doc))) return;
    const url = await fileThumb(el.dataset.thumb, doc, blobs.get(el.dataset.thumb));
    const img = el.querySelector('.doc-thumb');
    if (url && img) { img.src = url; el.classList.add('has-thumb'); }
  });
}

// Reduce la foto a 1800 px como máximo y la guarda en JPEG
async function compressImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('no-image'); // Safari abre un PDF como imagen: se perderían las páginas
  const MAX = 1800;
  const src = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
  const scale = Math.min(1, MAX / Math.max(src.naturalWidth, src.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(src.naturalWidth * scale);
  canvas.height = Math.round(src.naturalHeight * scale);
  canvas.getContext('2d').drawImage(src, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(src.src);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b || file), 'image/jpeg', 0.85));
}

// ---------- Datos ----------
// people: [{id, name, at}] · items: [{id, type, person ('' = común), label, f: {campo: valor}, notes,
// photos: [id de fotos y archivos], docs: {id: {name, type, size}} (solo los que no son fotos),
// lead (días | 'off' | sin poner = el del tipo), upd (AAAA-MM-DD), at (ms del último cambio)}]
// deleted: {id: ms} de partidas y personas borradas (para que la sincronización respete los borrados).
// warnDays: antelación general, para los tipos que no tienen una propia · settingsAt: cuándo se cambió.

function cleanDocs(it) {
  const out = {};
  for (const id of Array.isArray(it.photos) ? it.photos : []) {
    const doc = it.docs?.[id];
    if (doc?.name) out[id] = { name: String(doc.name), type: String(doc.type || ''), size: Number(doc.size) || 0 };
  }
  return Object.keys(out).length ? { docs: out } : {};
}

function cleanData(d) {
  const people = Array.isArray(d?.people) ? d.people.filter((p) => p?.id && p.name).map((p) => ({ id: String(p.id), name: String(p.name), at: Number(p.at) || 0 })) : [];
  const items = (Array.isArray(d?.items) ? d.items : []).filter((it) => it?.id && TYPES[it.type]).map((it) => ({
    id: String(it.id),
    type: it.type,
    person: typeof it.person === 'string' ? it.person : '',
    label: String(it.label || ''),
    f: Object.fromEntries(Object.entries(it.f || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, String(v)])),
    notes: String(it.notes || ''),
    photos: Array.isArray(it.photos) ? it.photos.map(String) : [],
    ...cleanDocs(it),
    ...(it.lead === 'off' || (Number.isFinite(it.lead) && it.lead >= 0) ? { lead: it.lead } : {}),
    upd: it.upd || todayISO(),
    at: Number(it.at) || 0,
  }));
  const deleted = Object.fromEntries(Object.entries(d?.deleted || {}).filter(([, v]) => Number.isFinite(v)));
  const warnDays = Number.isFinite(Number(d?.warnDays)) && Number(d.warnDays) > 0 ? Number(d.warnDays) : 60;
  return { people: people.length || d?.people ? people : [{ id: 'p1', name: 'Yo', at: 0 }], items, deleted, warnDays, settingsAt: Number(d?.settingsAt) || 0 };
}

let data = cleanData(load(STORAGE_KEY, null));
let filter = 'all'; // 'all' · '' (común) · id de persona
let query = '';

// Guarda en el dispositivo, recalcula los avisos y sube los cambios a la nube (si está activada)
function persist() {
  if (!save(STORAGE_KEY, data)) toast('No se han podido guardar los datos en este dispositivo.');
  queueReminders();
  queueSync();
}

const personName = (id) => (id ? data.people.find((p) => p.id === id)?.name || 'Común' : 'Común');
const itemTitle = (it) => it.label || it.f[TYPES[it.type].titleKey] || TYPES[it.type].label;
// Dato que identifica la partida en la lista: el primer campo relleno que no sea fecha
function itemKeyValue(it) {
  const f = TYPES[it.type].fields.find((x) => x.t !== 'd' && x.t !== 'a' && x.t !== 'rep' && x.k !== TYPES[it.type].titleKey && it.f[x.k]);
  return f ? (f.k === 'last4' ? `•••• ${it.f[f.k]}` : f.t === 'eur' ? `${it.f[f.k]} €` : it.f[f.k]) : '';
}

// Fechas que se repiten: la ocurrencia n se calcula desde la fecha original (31 de enero + 1 mes = 28/29 de febrero)
function addMonths(iso, months) {
  const [y, m, d] = iso.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return `${first.getUTCFullYear()}-${pad(first.getUTCMonth() + 1)}-${pad(Math.min(d, last))}`;
}
function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}
// Ocurrencias de una fecha (que se repite cada `rep` meses) desde `from` hasta `to`, como mucho `max`
function occurrences(date, rep, from, to, max = 60) {
  if (!rep) return date >= from && date <= to ? [date] : [];
  const out = [];
  for (let n = 0, d = date; d <= to && out.length < max && n < 2400; n++, d = addMonths(date, n * rep)) if (d >= from) out.push(d);
  return out;
}

// Estado del vencimiento: vencido, próximo (dentro del aviso) o en regla. Si se repite, la próxima fecha.
function expiry(it) {
  const type = TYPES[it.type];
  const f = type.fields.find((x) => x.exp);
  const base = f && it.f[f.k];
  if (!base || !/^\d{4}-\d{2}-\d{2}$/.test(base)) return null;
  const rep = Number(it.f.rep) || 0;
  const date = rep ? occurrences(base, rep, todayISO(), '9999-12-31', 1)[0] || base : base;
  const days = daysUntil(date);
  const lead = itemLead(it);
  const cls = days < 0 ? 'expired' : lead != null && days <= lead ? 'soon' : 'ok';
  return { date, days, cls, label: f.l, rep, charge: !!type.charge };
}
function expiryText(e) {
  const w = e.charge ? 'Cargo' : 'Vence';
  if (e.days < 0) return -e.days <= 60 ? `Vencido hace ${plural(-e.days, 'día', 'días')}` : `Vencido el ${fmtDate(e.date)}`;
  if (e.days === 0) return `${w} hoy`;
  if (e.days === 1) return `${w} mañana`;
  if (e.cls === 'soon') return `${w} en ${e.days} días`;
  return `${e.charge ? 'Próximo cargo' : 'Hasta'} el ${fmtDate(e.date)}`;
}

function visibleItems() {
  const q = normalize(query.trim());
  return data.items.filter((it) => {
    if (filter !== 'all' && it.person !== filter) return false;
    if (!q) return true;
    const hay = [itemTitle(it), TYPES[it.type].label, personName(it.person), it.notes, ...Object.values(it.f), ...Object.values(it.docs || {}).map((x) => x.name)].map(normalize).join(' ');
    return q.split(/\s+/).every((w) => hay.includes(w));
  });
}

// ---------- Render ----------

function render() {
  renderSummary();
  renderPeople();
  renderList();
}

// Resumen: tarjetas de color que se deslizan a los lados (y solas cada pocos segundos), como en TaskCTRL.
// Primero un aviso por cada partida vencida o que vence dentro de su aviso (roja o naranja, como el
// próximo plan de BingAPP; al tocarla se abre su ficha) y luego una tarjeta por persona y otra para
// «Común» con el resumen de sus documentos (al tocarla, resumen emergente con todos ellos).
const HERO = {
  expired: { label: 'Ya ha vencido', grad: 'linear-gradient(135deg, #ff7a6b, #ff2d55 55%, #c2185b)', glow: 'rgba(255, 45, 85, .32)' },
  soon: { label: 'Próximo a vencer', grad: 'linear-gradient(135deg, #ffbe4d, #ff8a00 55%, #f2542d)', glow: 'rgba(255, 138, 0, .30)' },
  empty: { grad: 'linear-gradient(135deg, #fde68a, #fbbf24 50%, #f97316)', glow: 'rgba(249, 115, 22, .30)' },
};
// Colores de las tarjetas de las personas (por orden) y de «Común»
const PERSON_HERO = [
  { grad: 'linear-gradient(135deg, #7cc4ff, #3b82f6 55%, #1d4ed8)', glow: 'rgba(59, 130, 246, .30)', ink: '#1d4ed8' },
  { grad: 'linear-gradient(135deg, #c4b5fd, #8b5cf6 55%, #6d28d9)', glow: 'rgba(139, 92, 246, .30)', ink: '#6d28d9' },
  { grad: 'linear-gradient(135deg, #5eead4, #14b8a6 55%, #0f766e)', glow: 'rgba(20, 184, 166, .30)', ink: '#0f766e' },
  { grad: 'linear-gradient(135deg, #f9a8d4, #ec4899 55%, #be185d)', glow: 'rgba(236, 72, 153, .30)', ink: '#be185d' },
  { grad: 'linear-gradient(135deg, #a5b4fc, #6366f1 55%, #4338ca)', glow: 'rgba(99, 102, 241, .30)', ink: '#4338ca' },
];
const COMMON_HERO = { grad: 'linear-gradient(135deg, #cbd5e1, #64748b 55%, #334155)', glow: 'rgba(71, 85, 105, .30)', ink: '#334155' };
const personHero = (pid) => (pid ? PERSON_HERO[Math.max(0, data.people.findIndex((p) => p.id === pid)) % PERSON_HERO.length] : COMMON_HERO);
const CAT_EMOJI = { id: '🪪', car: '🚗', home: '🏠', health: '🩺', money: '💳', other: '📦' };
const TYPE_EMOJI = { passport: '🛂', license: '🚘', receipt: '🧾', subscription: '🔁', pet: '🐾', warranty: '🏷️', boiler: '🔥', utility: '💡', lifeins: '🛡️', medfile: '❤️' };
const itemEmoji = (it) => TYPE_EMOJI[it.type] || CAT_EMOJI[TYPES[it.type].cat] || '📄';
const initial = (name) => (name.trim()[0] || '?').toUpperCase();

// Resumen de los documentos de una persona ('' = Común)
function personStats(pid) {
  const items = data.items.filter((it) => it.person === pid);
  const exps = items.map((it) => ({ it, e: expiry(it) })).filter((x) => x.e).sort((a, b) => a.e.days - b.e.days);
  const n = (cls) => exps.filter((x) => x.e.cls === cls).length;
  const cats = Object.keys(CATS).map((c) => [c, items.filter((it) => TYPES[it.type].cat === c).length]).filter(([, k]) => k);
  return { items, exps, expired: n('expired'), soon: n('soon'), ok: n('ok'), cats, files: items.reduce((k, it) => k + it.photos.length, 0) };
}
const statusText = (st) => (st.expired || st.soon
  ? [st.expired && plural(st.expired, 'vencido', 'vencidos'), st.soon && `${st.soon} por vencer`].filter(Boolean).join(' · ')
  : st.exps.length ? 'Todo en regla' : 'Sin fechas de caducidad');

function renderSummary() {
  const el = $('summary');
  el.className = 'summary'; // sin el aspecto de tarjeta: las tarjetas son las de color
  const items = filter === 'all' ? data.items : data.items.filter((it) => it.person === filter);
  if (!items.length) {
    const h = HERO.empty;
    clearInterval(heroTimer);
    el.innerHTML = `
      <div class="hero-card is-done" style="--hero:${h.grad};--hero-glow:${h.glow}">
        <span class="hc-shine"></span>
        <span class="hc-body"><span class="hc-emoji">📂</span>
          <span class="hc-text"><span class="hc-title">${data.items.length ? 'No hay documentos de esta persona' : 'Aún no hay nada guardado'}</span>
            <span class="hc-when">Pulsa Añadir para guardar el DNI, seguros, recibos…</span></span></span>
      </div>`;
    return;
  }
  // Avisos: vencidas y dentro de su aviso, la más urgente antes
  const alerts = items.map((it) => ({ it, e: expiry(it) })).filter((x) => x.e && x.e.cls !== 'ok').sort((a, b) => a.e.days - b.e.days).slice(0, HERO_MAX);
  const alertCard = ({ it, e }) => {
    const h = HERO[e.cls];
    const who = data.people.length > 1 || it.person === '' ? personName(it.person) : '';
    return `
      <button type="button" class="hero-card ${e.cls}" data-open="${it.id}" data-hero="a:${it.id}" style="--hero:${h.grad};--hero-glow:${h.glow}" aria-label="Abrir ${esc(itemTitle(it))}">
        <span class="hc-shine"></span>
        <span class="hc-top"><span class="hc-pill">${icon('bell', 13)} ${esc(h.label)}</span>
          <span class="hc-count"><b>${alerts.length}</b><small>${alerts.length === 1 ? 'aviso' : 'avisos'}</small></span></span>
        <span class="hc-body"><span class="hc-emoji">${itemEmoji(it)}</span>
          <span class="hc-text"><span class="hc-title">${esc(itemTitle(it))}</span>
            <span class="hc-when${e.cls === 'expired' ? ' late' : ''}">${esc(expiryText(e))}</span>
            <span class="hc-where">${esc([`${e.label}: ${fmtDate(e.date)}`, who].filter(Boolean).join(' · '))}</span></span></span>
        <span class="hc-foot"><span>${esc(TYPES[it.type].label)}</span><span class="hc-tap">Ver ficha ${icon('next', 14)}</span></span>
      </button>`;
  };
  // Personas (con documentos) y Común, según el filtro
  const pids = (filter === 'all' ? [...data.people.map((p) => p.id), ''] : [filter]).filter((pid) => data.items.some((it) => it.person === pid));
  const personCard = (pid) => {
    const st = personStats(pid);
    const h = personHero(pid);
    const name = personName(pid);
    const dots = [['🔴', st.expired], ['🟠', st.soon], ['🟢', st.ok]].filter(([, k]) => k).map(([d, k]) => `<span class="hc-dot">${d} ${k}</span>`).join('');
    return `
      <button type="button" class="hero-card person" data-person-sum="${esc(pid)}" data-hero="p:${esc(pid)}" style="--hero:${h.grad};--hero-glow:${h.glow};--hero-ink:${h.ink}" aria-label="Resumen de los documentos de ${esc(name)}">
        <span class="hc-shine"></span>
        <span class="hc-top"><span class="hc-pill">${icon(pid ? 'people' : 'home', 13)} ${pid ? 'Documentos' : 'De todos'}</span>
          <span class="hc-count"><b>${st.items.length}</b><small>${st.items.length === 1 ? 'documento' : 'documentos'}</small></span></span>
        <span class="hc-body"><span class="hc-emoji hc-initial">${pid ? esc(initial(name)) : '👪'}</span>
          <span class="hc-text"><span class="hc-title">${esc(name)}</span>
            <span class="hc-when${st.expired ? ' late' : ''}">${esc(statusText(st))}</span>
            <span class="hc-where">${st.cats.map(([c, k]) => `${CAT_EMOJI[c]} ${k}`).join(' · ')}</span></span></span>
        <span class="hc-foot">${dots}${st.files ? `<span class="hc-dot">📎 ${st.files}</span>` : ''}<span class="hc-tap">Ver resumen ${icon('next', 14)}</span></span>
      </button>`;
  };
  const cards = [...alerts.map(alertCard), ...pids.map(personCard)];
  el.innerHTML = `
    <div class="hero-wrap">
      <div class="hero-track" id="hero-track">${cards.join('')}</div>
      ${cards.length > 1 ? `<div class="hero-dots" role="tablist" aria-label="Tarjetas">${cards.map((_, i) => `<button type="button" data-hero-dot="${i}" aria-label="Tarjeta ${i + 1} de ${cards.length}"></button>`).join('')}</div>` : ''}
    </div>`;
  setupHero();
}

// Carrusel (como en TaskCTRL): cada HERO_EVERY_MS pasa a la siguiente tarjeta y vuelve a la primera al
// final. Si lo mueves con el dedo o tocas un punto, espera HERO_PAUSE_MS. Al repintar se queda en la misma.
const HERO_MAX = 8, HERO_EVERY_MS = 5000, HERO_PAUSE_MS = 9000;
let heroId = null;   // tarjeta a la vista
let heroTouched = 0; // última vez que el usuario lo movió
let heroTimer = null;
const heroIndex = (rail) => Math.round(rail.scrollLeft / Math.max(1, rail.clientWidth));
function heroGo(rail, i, smooth = true) {
  rail.scrollTo({ left: i * rail.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
}
function heroMark(rail) {
  const i = heroIndex(rail);
  heroId = rail.children[i]?.dataset.hero || heroId;
  document.querySelectorAll('[data-hero-dot]').forEach((d, k) => d.classList.toggle('on', k === i));
}
function setupHero() {
  const rail = $('hero-track');
  clearInterval(heroTimer);
  if (!rail) return;
  const ids = [...rail.children].map((c) => c.dataset.hero);
  const start = Math.max(0, ids.indexOf(heroId));
  requestAnimationFrame(() => { heroGo(rail, start, false); heroMark(rail); });
  rail.addEventListener('scroll', () => heroMark(rail), { passive: true });
  ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => rail.addEventListener(ev, () => { heroTouched = Date.now(); }, { passive: true }));
  document.querySelectorAll('[data-hero-dot]').forEach((d) => d.addEventListener('click', () => {
    heroTouched = Date.now();
    heroGo(rail, Number(d.dataset.heroDot));
  }));
  if (ids.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  heroTimer = setInterval(() => {
    const t = $('hero-track');
    if (!t || document.hidden || document.querySelector('.sheet-backdrop, .viewer') || Date.now() - heroTouched < HERO_PAUSE_MS) return;
    heroGo(t, (heroIndex(t) + 1) % t.children.length);
  }, HERO_EVERY_MS);
}

// Resumen emergente de una persona o de Común (como el del próximo viaje en TripCTRL y el de las
// tarjetas de TaskCTRL): franja de color con la inicial y cuántos documentos hay; debajo su estado,
// lo próximo que vence y todos sus documentos por categoría, cada uno con acceso a su ficha.
function openPersonSummary(pid) {
  const st = personStats(pid);
  const h = personHero(pid);
  const name = personName(pid);
  trackLabel('resumen-persona');
  closeSheet();
  const next = st.exps.find((x) => x.e.days >= 0) || st.exps[0];
  const row = (it) => {
    const e = expiry(it);
    const sub = e ? expiryText(e) : itemKeyValue(it) || TYPES[it.type].label;
    return `<li><button type="button" data-pop-open="${it.id}">
      <span class="dp-emoji">${itemEmoji(it)}</span>
      <span class="dp-text"><b>${esc(itemTitle(it))}</b><small class="${e ? e.cls : ''}">${esc(sub)}</small></span>
      ${it.photos.length ? `<span class="dp-files">📎 ${it.photos.length}</span>` : ''}
      ${icon('next', 16)}</button></li>`;
  };
  const groups = Object.entries(CATS).map(([cat, c]) => {
    const list = st.items.filter((it) => TYPES[it.type].cat === cat)
      .sort((a, b) => Object.keys(TYPES).indexOf(a.type) - Object.keys(TYPES).indexOf(b.type) || itemTitle(a).localeCompare(itemTitle(b), 'es'));
    return list.length ? `<p class="dp-cat">${CAT_EMOJI[cat]} ${esc(c.label)} <small>${list.length}</small></p><ul class="dp-list">${list.map(row).join('')}</ul>` : '';
  }).join('');
  const back = document.createElement('div');
  back.className = 'sheet-backdrop center';
  back.innerHTML = `
    <section class="sheet doc-pop" role="dialog" aria-modal="true" aria-label="Documentos de ${esc(name)}" style="--grad-card:${h.grad};--hero-ink:${h.ink}">
      <div class="tp-hero"><span class="hc-shine"></span><span class="tp-emoji${pid ? ' tp-initial' : ''}">${pid ? esc(initial(name)) : '👪'}</span>
        <span class="tp-count">${st.items.length} <small>${st.items.length === 1 ? 'documento' : 'documentos'}</small></span></div>
      <h2>${esc(name)}</h2>
      <div class="tp-facts">
        <p class="${st.expired ? 'warn' : ''}">${icon('bell', 18)}<span>${esc(statusText(st))}</span></p>
        ${next ? `<p>${icon('next', 18)}<span>Lo próximo: <b>${esc(itemTitle(next.it))}</b> · ${esc(expiryText(next.e).toLowerCase())}</span></p>` : ''}
        ${st.files ? `<p>${icon('camera', 18)}<span>${plural(st.files, 'foto o archivo', 'fotos y archivos')}</span></p>` : ''}
      </div>
      <div class="dp-groups">${groups}</div>
      <div class="tp-actions"><button class="ghost-btn" type="button" data-x>Cerrar</button><button class="done-btn" type="button" data-filter>Ver en la lista</button></div>
    </section>`;
  document.body.append(back);
  back.addEventListener('click', (e) => {
    if (e.target === back || e.target.closest('[data-x]')) return closeSheet();
    const o = e.target.closest('[data-pop-open]');
    if (o) { closeSheet(); return openDetail(o.dataset.popOpen); }
    if (e.target.closest('[data-filter]')) {
      closeSheet();
      filter = pid;
      render();
      document.querySelector('.search-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

function renderPeople() {
  const opts = [['all', 'Todos'], ...data.people.map((p) => [p.id, p.name]), ['', 'Común']];
  $('people-row').innerHTML = opts.map(([id, name]) => {
    const count = id === 'all' ? data.items.length : data.items.filter((it) => it.person === id).length;
    return `<button type="button" class="chip ${filter === id ? 'on' : ''}" data-person="${esc(id)}">${esc(name)}<span>${count}</span></button>`;
  }).join('');
}

// Miniatura de la lista: la primera foto o, si solo hay archivos, el tipo del primero
function thumb(it) {
  const photo = it.photos.find((id) => !it.docs?.[id]);
  return photo ? `<img data-photo="${esc(photo)}" alt="">` : docTile(it.docs[it.photos[0]], it.photos[0]);
}

function itemCard(it) {
  const e = expiry(it);
  const type = TYPES[it.type];
  const sub = [itemTitle(it) !== type.label ? type.label : '', filter === 'all' ? personName(it.person) : '', itemKeyValue(it)].filter(Boolean).join(' · ');
  return `
    <button type="button" class="item cat-${type.cat}" data-open="${it.id}">
      <span class="item-icon">${icon(typeIcon(it.type), 22)}</span>
      <span class="item-main">
        <span class="item-title">${esc(itemTitle(it))}</span>
        ${sub ? `<span class="item-sub">${esc(sub)}</span>` : ''}
        ${e ? `<span class="item-exp ${e.cls}">${esc(expiryText(e))}</span>` : ''}
      </span>
      ${it.photos.length ? `<span class="item-thumb">${thumb(it)}${it.photos.length > 1 ? `<i>${it.photos.length}</i>` : ''}</span>` : ''}
    </button>`;
}

function renderList() {
  const items = visibleItems();
  const list = $('list');
  if (!data.items.length) {
    list.innerHTML = `
      <div class="card empty">
        <span class="empty-logo">${logoSVG(72)}</span>
        <h2>Tu archivo está vacío</h2>
        <p class="muted">Guarda aquí el DNI, el carnet de conducir, los seguros, la ITV, las garantías… con sus fotos y fechas de caducidad. DocCTRL te avisará antes de que venzan.</p>
        <button type="button" class="done-btn" data-add>${icon('plus', 18)} Añadir la primera</button>
      </div>`;
    return;
  }
  if (!items.length) {
    list.innerHTML = `<p class="muted center-note">${query ? 'Nada coincide con la búsqueda.' : 'No hay partidas para esta persona.'}</p>`;
    return;
  }
  list.innerHTML = Object.entries(CATS).map(([cat, c]) => {
    const group = items.filter((it) => TYPES[it.type].cat === cat)
      .sort((a, b) => Object.keys(TYPES).indexOf(a.type) - Object.keys(TYPES).indexOf(b.type) || itemTitle(a).localeCompare(itemTitle(b), 'es'));
    if (!group.length) return '';
    return `
      <section class="group cat-${cat}">
        <h2 class="group-title"><span>${icon(c.icon, 16)}</span>${c.label}<small>${group.length}</small></h2>
        <div class="items">${group.map(itemCard).join('')}</div>
      </section>`;
  }).join('');
  hydratePhotos(list);
  hydrateDocs(list, Object.assign({}, ...visibleItems().map((it) => it.docs || {})));
}

// ---------- Hojas (ventanas inferiores) ----------

function openSheet(cls, label) {
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop';
  back.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}"></div>`;
  document.body.append(back);
  back.addEventListener('click', (e) => { if (e.target === back) closeSheet(); });
  return back.firstElementChild;
}
function closeSheet() {
  document.querySelector('.sheet-backdrop')?.remove();
}

// Elegir el tipo de partida que se añade
function openTypePicker() {
  const sheet = openSheet('picker-sheet tall', 'Añadir');
  sheet.innerHTML = `
    <div class="sheet-head"><h2 class="sheet-title">¿Qué quieres guardar?</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
    ${Object.entries(CATS).map(([cat, c]) => `
      <p class="opt-label">${c.label}</p>
      <div class="type-grid cat-${cat}">
        ${Object.entries(TYPES).filter(([, t]) => t.cat === cat).map(([k, t]) =>
          `<button type="button" class="type-btn" data-type="${k}"><span>${icon(typeIcon(k), 22)}</span>${esc(t.label)}</button>`).join('')}
      </div>`).join('')}`;
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => openEditor(null, b.dataset.type)));
}

// Alta y edición de una partida
let editorPhotos = null; // [{id, doc?, blob?, url?}] mientras el editor está abierto

function openEditor(id, typeKey) {
  const it = id ? data.items.find((x) => x.id === id) : null;
  const type = TYPES[it ? it.type : typeKey];
  const tkey = it ? it.type : typeKey;
  const defPerson = it ? it.person : filter !== 'all' ? filter : data.people[0]?.id || '';
  let person = defPerson;
  editorPhotos = (it?.photos || []).map((p) => ({ id: p, doc: it.docs?.[p] }));
  const sheet = openSheet('editor-sheet tall', type.label);

  const field = (f) => {
    const raw = it ? it.f[f.k] ?? '' : f.def ?? '';
    const v = esc(raw);
    const input = f.t === 'a'
      ? `<textarea data-k="${f.k}" rows="2">${v}</textarea>`
      : f.t === 'rep'
      ? `<select data-k="${f.k}">${REPS.map(([k, l]) => `<option value="${k}" ${String(raw) === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`
      : `<input data-k="${f.k}" type="${f.t === 'd' ? 'date' : f.t === 'tel' ? 'tel' : 'text'}" ${f.t === 'n' ? 'inputmode="numeric"' : f.t === 'eur' ? 'inputmode="decimal"' : ''} ${f.max ? `maxlength="${f.max}"` : ''} value="${v}" autocomplete="off">`;
    return `<label class="fld ${f.t === 'a' ? 'wide' : ''} ${f.exp ? 'is-exp' : ''}"><span>${esc(f.l)}${f.t === 'eur' ? ' (€)' : ''}${f.exp ? ` ${icon('bell', 12)}` : ''}</span>${input}</label>`;
  };

  sheet.innerHTML = `
    <div class="sheet-head cat-${type.cat}">
      <span class="item-icon">${icon(typeIcon(tkey), 22)}</span>
      <h2 class="sheet-title">${esc(type.label)}</h2>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button>
    </div>
    <p class="opt-label">De quién es</p>
    <div class="chips-wrap" id="ed-person">
      ${[...data.people.map((p) => [p.id, p.name]), ['', 'Común']].map(([pid, name]) =>
        `<button type="button" class="chip ${person === pid ? 'on' : ''}" data-pid="${esc(pid)}">${esc(name)}</button>`).join('')}
    </div>
    <div class="fields">
      <label class="fld wide"><span>Nombre (opcional)</span><input id="ed-label" type="text" value="${esc(it?.label || '')}" placeholder="${esc(type.label)}" autocomplete="off"></label>
      ${type.fields.map(field).join('')}
      ${type.fields.some((f) => f.exp) ? `<label class="fld wide"><span>Avisar ${icon('bell', 12)}</span><select id="ed-lead">
        <option value="" ${it?.lead == null ? 'selected' : ''}>Automático (${leadText(type.lead ?? data.warnDays)})</option>
        ${LEADS.map((n) => `<option value="${n}" ${it?.lead === n ? 'selected' : ''}>${leadText(n)}</option>`).join('')}
        <option value="off" ${it?.lead === 'off' ? 'selected' : ''}>Sin avisos</option>
      </select></label>` : ''}
    </div>
    ${type.note ? `<p class="muted small type-note">${esc(type.note)}</p>` : ''}
    <p class="opt-label">Fotos y archivos</p>
    <div class="photo-strip" id="ed-photos"></div>
    <label class="fld wide"><span>Notas</span><textarea id="ed-notes" rows="3">${esc(it?.notes || '')}</textarea></label>
    <div class="editor-actions">
      ${it ? `<button type="button" class="ghost-btn danger" id="ed-delete">${icon('trash', 18)} Eliminar</button>` : '<span></span>'}
      <button type="button" class="done-btn" id="ed-save">Guardar</button>
    </div>`;

  const drawPhotos = () => {
    const strip = sheet.querySelector('#ed-photos');
    strip.innerHTML = editorPhotos.map((p, i) => `
      <span class="ph"><button type="button" class="ph-open" data-i="${i}" aria-label="Ver">${fileTile(p.id, p.doc, p.doc ? '' : p.url)}</button>
        <button type="button" class="ph-del" data-i="${i}" aria-label="Quitar">${icon('close', 14)}</button></span>`).join('')
      + `<button type="button" class="ph-add" id="ed-add-photo">${icon('camera', 24)}<span>Añadir</span></button>`;
    hydratePhotos(strip);
    hydrateDocs(strip, Object.fromEntries(editorPhotos.filter((p) => p.doc).map((p) => [p.id, p.doc])), new Map(editorPhotos.filter((p) => p.blob).map((p) => [p.id, p.blob])));
    strip.querySelectorAll('.ph-open').forEach((b) => b.addEventListener('click', () => {
      openViewer(editorPhotos.map((p) => ({ id: p.id, doc: p.doc, blob: p.blob })), Number(b.dataset.i), sheet.querySelector('#ed-label').value.trim() || type.label);
    }));
    strip.querySelectorAll('.ph-del').forEach((b) => b.addEventListener('click', () => {
      editorPhotos.splice(Number(b.dataset.i), 1);
      drawPhotos();
    }));
    strip.querySelector('#ed-add-photo').addEventListener('click', () => $('photo-input').click());
  };
  drawPhotos();
  sheet._drawPhotos = drawPhotos;

  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelectorAll('#ed-person .chip').forEach((b) => b.addEventListener('click', () => {
    person = b.dataset.pid;
    sheet.querySelectorAll('#ed-person .chip').forEach((c) => c.classList.toggle('on', c === b));
  }));

  sheet.querySelector('#ed-save').addEventListener('click', async () => {
    const f = {};
    sheet.querySelectorAll('[data-k]').forEach((el) => { const v = el.value.trim(); if (v) f[el.dataset.k] = v; });
    const label = sheet.querySelector('#ed-label').value.trim();
    const notes = sheet.querySelector('#ed-notes').value.trim();
    // Fotos nuevas a IndexedDB; las quitadas, fuera
    try {
      for (const p of editorPhotos) if (p.blob) await putFile(p.id, p.blob);
    } catch (_) {
      return alert('No se han podido guardar las fotos en este dispositivo (¿falta espacio?).');
    }
    const keep = new Set(editorPhotos.map((p) => p.id));
    for (const old of it?.photos || []) if (!keep.has(old)) { delFile(old).catch(() => {}); urlCache.delete(old); }
    editorPhotos.filter((p) => p.blob).forEach((p) => urlCache.set(p.id, p.url));
    const leadVal = sheet.querySelector('#ed-lead')?.value ?? '';
    const rec = { id: it?.id || uid(), type: tkey, person, label, f, notes, photos: editorPhotos.map((p) => p.id), upd: todayISO(), at: Date.now() };
    if (leadVal !== '') rec.lead = leadVal === 'off' ? 'off' : Number(leadVal);
    const docs = editorPhotos.filter((p) => p.doc);
    if (docs.length) rec.docs = Object.fromEntries(docs.map((p) => [p.id, p.doc]));
    if (it) { delete it.lead; delete it.docs; Object.assign(it, rec); }
    else data.items.push(rec);
    persist();
    editorPhotos = null;
    render();
    openDetail(rec.id);
    toast(it ? 'Cambios guardados' : 'Partida guardada');
  });

  sheet.querySelector('#ed-delete')?.addEventListener('click', () => {
    if (!confirm(`¿Eliminar «${itemTitle(it)}» y sus fotos? No se puede deshacer.`)) return;
    it.photos.forEach((p) => { delFile(p).catch(() => {}); urlCache.delete(p); });
    data.items = data.items.filter((x) => x !== it);
    data.deleted[it.id] = Date.now();
    persist();
    closeSheet();
    render();
    toast('Partida eliminada');
  });
}

$('photo-input').addEventListener('change', async (e) => {
  const files = [...e.target.files];
  e.target.value = '';
  const sheet = document.querySelector('.editor-sheet');
  if (!sheet || !editorPhotos) return;
  for (const file of files) {
    try {
      const blob = await compressImage(file);
      editorPhotos.push({ id: uid(), blob, url: URL.createObjectURL(blob) });
    } catch (_) {
      // No es una imagen que se pueda abrir aquí: se guarda tal cual, como archivo
      if (file.size > MAX_FILE_MB * 1048576) { toast(`«${file.name}» supera el máximo de ${MAX_FILE_MB} MB.`); continue; }
      editorPhotos.push({ id: uid(), blob: file, doc: { name: file.name || 'archivo', type: file.type, size: file.size } });
    }
  }
  sheet._drawPhotos();
});

// Ficha de una partida: datos (tocar para copiar), fotos y acciones
function openDetail(id) {
  const it = data.items.find((x) => x.id === id);
  if (!it) return;
  const type = TYPES[it.type];
  const e = expiry(it);
  const sheet = openSheet('detail-sheet tall', itemTitle(it));
  const value = (f, v) => (f.t === 'd' ? fmtDate(v) : f.t === 'eur' ? `${v} €` : f.t === 'rep' ? repLabel(v) : f.k === 'last4' ? `•••• ${v}` : v);
  const lead = itemLead(it);
  const rows = type.fields.filter((f) => it.f[f.k]);
  sheet.innerHTML = `
    <div class="sheet-head cat-${type.cat}">
      <span class="item-icon">${icon(typeIcon(it.type), 22)}</span>
      <div class="head-text"><h2 class="sheet-title">${esc(itemTitle(it))}</h2>
        <p class="muted small">${esc([itemTitle(it) !== type.label ? type.label : '', personName(it.person)].filter(Boolean).join(' · '))}</p></div>
      <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button>
    </div>
    ${e ? `<div class="exp-banner ${e.cls}">${icon('bell', 18)}<span><b>${esc(expiryText(e))}</b><small>${esc(e.label)}: ${fmtDate(e.date)}${e.rep ? ` · ${repLabel(e.rep).toLowerCase()}` : ''} · ${lead == null ? 'sin avisos' : `aviso ${leadText(lead).toLowerCase()}`}</small></span></div>` : ''}
    ${rows.length ? `<dl class="facts">${rows.map((f) => `
      <div class="fact ${f.t === 'a' ? 'wide' : ''}">
        <dt>${esc(f.l)}</dt>
        <dd><button type="button" class="copy" data-copy="${esc(it.f[f.k])}">${esc(value(f, it.f[f.k]))}</button>
          ${f.t === 'tel' ? `<a class="call" href="tel:${esc(it.f[f.k].replace(/[^\d+]/g, ''))}" aria-label="Llamar">${icon('phone', 16)}</a>` : ''}</dd>
      </div>`).join('')}</dl>` : '<p class="muted small">Sin datos todavía. Pulsa «Editar» para completarla.</p>'}
    ${it.photos.length ? `<div class="photo-grid">${it.photos.map((p, i) => `<button type="button" class="ph" data-view="${i}">${fileTile(p, it.docs?.[p])}</button>`).join('')}</div>` : ''}
    ${it.notes ? `<div class="notes"><p class="opt-label">Notas</p><p>${esc(it.notes).replace(/\n/g, '<br>')}</p></div>` : ''}
    <p class="muted tiny">Actualizada el ${fmtDate(it.upd)} · toca un dato para copiarlo</p>
    <div class="editor-actions">
      ${e ? `<button type="button" class="ghost-btn" id="dt-ics">${icon('bell', 18)} Recordatorio</button>` : '<span></span>'}
      <button type="button" class="done-btn" id="dt-edit">${icon('edit', 16)} Editar</button>
    </div>`;
  hydratePhotos(sheet);
  hydrateDocs(sheet, it.docs || {});
  sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
  sheet.querySelector('#dt-edit').addEventListener('click', () => openEditor(it.id));
  sheet.querySelector('#dt-ics')?.addEventListener('click', () => downloadICS([it]));
  sheet.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      toast('Copiado');
    } catch (_) {
      toast('No se ha podido copiar');
    }
  }));
  sheet.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => openViewer(it.photos.map((id) => ({ id, doc: it.docs?.[id] })), Number(b.dataset.view), itemTitle(it))));
}

// Visor a pantalla completa, igual para fotos y archivos: fotos, PDF (página a página con pdf.js, porque el
// iPhone solo enseña la primera página de un PDF incrustado), imágenes y textos. Arriba, Compartir y Descargar.
const PDFJS_SRC = 'vendor/pdf.min.js'; // pdf.js 3.11.174 (Apache 2.0), se carga solo al abrir un PDF
const PDFJS_WORKER = 'vendor/pdf.worker.min.js';
const MAX_PDF_PAGES = 60;
const loadScript = (src) => new Promise((resolve, reject) => {
  const el = document.createElement('script');
  el.src = src;
  el.onload = resolve;
  el.onerror = reject;
  document.head.append(el);
});
// isEvalSupported: false en getDocument: la política de seguridad (CSP) no permite eval
async function loadPdfjs() {
  if (!window.pdfjsLib) await loadScript(PDFJS_SRC);
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  return window.pdfjsLib;
}

async function renderPdf(blob, body, alive) {
  const pdf = await (await loadPdfjs()).getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false }).promise;
  body.innerHTML = '<div class="v-scroll v-pdf"></div>';
  const box = body.firstElementChild;
  const width = box.clientWidth * Math.min(window.devicePixelRatio || 1, 2) * 1.5; // nítido sin gastar demasiada memoria
  for (let n = 1; n <= Math.min(pdf.numPages, MAX_PDF_PAGES) && alive(); n++) {
    const page = await pdf.getPage(n);
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    box.append(canvas);
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  }
  if (pdf.numPages > MAX_PDF_PAGES) box.insertAdjacentHTML('beforeend', `<p class="v-msg">Se muestran las primeras ${MAX_PDF_PAGES} páginas de ${pdf.numPages}. Para ver el resto, compártelo o descárgalo.</p>`);
}

// Compartir: el menú del sistema (abrir con otra app, guardar en Archivos, enviar por WhatsApp…)
const canShareFile = (file) => { try { return !!navigator.canShare?.({ files: [file] }); } catch (_) { return false; } };
async function shareFile(file) {
  try {
    await navigator.share({ files: [file], title: file.name });
  } catch (err) {
    if (err.name !== 'AbortError') downloadFile(file);
  }
}
function downloadFile(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// entries: [{id, doc?, blob?}] (sin blob se lee del dispositivo) · title: nombre de la partida
function openViewer(entries, start, title) {
  let i = start;
  let turn = 0;
  let current = null; // se prepara al mostrarlo: compartir tiene que ser inmediato tras el toque
  const v = document.createElement('div');
  v.className = 'viewer';
  v.innerHTML = `
    <div class="v-body"></div>
    <div class="v-top">
      <button class="v-act v-share" type="button" hidden>${icon('share', 18)}<span>Compartir</span></button>
      <button class="v-act v-down" type="button">${icon('download', 18)}<span>Descargar</span></button>
      <button class="icon-btn v-close" type="button" aria-label="Cerrar">${icon('close', 20)}</button>
    </div>
    <div class="v-bottom">
      ${entries.length > 1 ? `<button class="icon-btn v-prev" type="button" aria-label="Anterior">${icon('prev', 20)}</button>` : ''}
      <span class="v-name"></span>
      ${entries.length > 1 ? `<button class="icon-btn v-next" type="button" aria-label="Siguiente">${icon('next', 20)}</button>` : ''}
    </div>`;
  document.body.append(v);
  const body = v.querySelector('.v-body');
  const message = (text) => { body.innerHTML = `<p class="v-msg">${esc(text)}</p>`; };
  const setActions = () => {
    v.querySelector('.v-share').hidden = !(current && canShareFile(current));
    v.querySelector('.v-down').disabled = !current;
  };
  const show = async () => {
    const mine = ++turn;
    const { id, doc, blob: given } = entries[i];
    const slug = normalize(title || 'docctrl').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'docctrl';
    const name = doc?.name || `${slug}-${i + 1}.jpg`;
    v.querySelector('.v-name').textContent = `${entries.length > 1 ? `${i + 1}/${entries.length} · ` : ''}${name}`;
    current = null;
    setActions();
    message('Cargando…');
    const blob = given || (await getFile(id).catch(() => null));
    if (mine !== turn) return;
    if (!blob) return message('Este archivo aún no ha llegado a este dispositivo: se descargará con la próxima sincronización.');
    current = new File([blob], name, { type: doc?.type || blob.type || 'image/jpeg' });
    setActions();
    const url = URL.createObjectURL(blob);
    if (!doc || isImageDoc(doc)) {
      body.innerHTML = '<img alt="">';
      const img = body.firstElementChild;
      img.onerror = () => { if (mine === turn) message('Esta imagen no se puede ver aquí: compártela o descárgala para abrirla con otra app.'); };
      img.src = url;
    } else if (isPdf(doc)) {
      try {
        await renderPdf(blob, body, () => mine === turn && v.isConnected);
      } catch (err) {
        console.warn(err);
        if (mine === turn) message('No se ha podido mostrar este PDF aquí (¿tiene contraseña?): compártelo o descárgalo para abrirlo con otra app.');
      }
    } else if (isTextDoc(doc) && blob.size < 500000) {
      body.innerHTML = '<pre class="v-scroll v-text"></pre>';
      body.firstElementChild.textContent = await blob.text();
    } else {
      body.innerHTML = `<div class="v-file">${docTile(doc)}<p class="v-msg">Este tipo de archivo no se puede ver dentro de la app: compártelo o descárgalo para abrirlo con otra app.</p></div>`;
    }
  };
  v.querySelector('.v-close').addEventListener('click', () => v.remove());
  v.querySelector('.v-share').addEventListener('click', () => { if (current) shareFile(current); });
  v.querySelector('.v-down').addEventListener('click', () => { if (current) downloadFile(current); });
  v.querySelector('.v-prev')?.addEventListener('click', () => { i = (i - 1 + entries.length) % entries.length; show(); });
  v.querySelector('.v-next')?.addEventListener('click', () => { i = (i + 1) % entries.length; show(); });
  v.addEventListener('click', (e) => { if (e.target === v || e.target === body) v.remove(); });
  show();
}

// ---------- Recordatorios en el calendario (.ics) ----------
// Un evento de día completo por vencimiento (con repetición si la tiene) y avisos con la antelación
// de cada partida y el día anterior. Sirve para una partida o para todas a la vez.

function icsEvent(it, stamp) {
  const e = expiry(it);
  if (!e) return [];
  const d = e.date.replace(/-/g, '');
  const d2 = addDays(e.date, 1).replace(/-/g, '');
  const icsEsc = (s) => String(s).replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  const who = it.person ? ` (${personName(it.person)})` : '';
  const summary = `${e.charge ? 'Cargo' : 'Vence'}: ${itemTitle(it)}${who}`;
  const lead = itemLead(it);
  const alarm = (days) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(summary)}`, `TRIGGER:-P${days}D`, 'END:VALARM'];
  const tip = TYPES[it.type].tip ? ` ${TYPES[it.type].tip}` : '';
  return [
    'BEGIN:VEVENT', `UID:${it.id}@docctrl`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`,
    ...(e.rep ? [`RRULE:FREQ=MONTHLY;INTERVAL=${e.rep}`] : []),
    `SUMMARY:${icsEsc(summary)}`, `DESCRIPTION:${icsEsc(`${e.label} de ${TYPES[it.type].label}.${tip} Creado con DocCTRL.`)}`,
    ...(lead == null ? [] : [...alarm(lead), ...(lead > 1 ? alarm(1) : [])]),
    'END:VEVENT',
  ];
}

function downloadICS(items) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const events = items.flatMap((it) => icsEvent(it, stamp));
  if (!events.length) return toast('No hay fechas que añadir al calendario.');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OmT Finance//DocCTRL//ES', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'];
  const name = items.length === 1 ? `docctrl-${normalize(itemTitle(items[0])).replace(/[^a-z0-9]+/g, '-')}.ics` : `docctrl-vencimientos-${todayISO()}.ics`;
  const file = new File([lines.join('\r\n') + '\r\n'], name, { type: 'text/calendar' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// ---------- Personas (menú ⋯) ----------

function openPeopleSheet() {
  const sheet = openSheet('people-sheet', 'Personas');
  const draw = () => {
    sheet.innerHTML = `
      <h2 class="sheet-title">Personas</h2>
      <p class="muted small">Para llevar los papeles de una persona, una pareja o toda la familia. Lo que no es de nadie en concreto (hogar, coche familiar…) va en «Común».</p>
      <div class="people-list">
        ${data.people.map((p) => `
          <div class="person-row" data-id="${esc(p.id)}">
            <input type="text" value="${esc(p.name)}" aria-label="Nombre" autocomplete="off">
            <span class="muted small">${data.items.filter((it) => it.person === p.id).length}</span>
            <button type="button" class="alw-del" aria-label="Quitar">${icon('trash', 16)}</button>
          </div>`).join('')}
      </div>
      <div class="alw-add"><button class="text-btn" type="button" id="pp-add">${icon('plus', 16)} Añadir persona</button></div>
      <div class="body-actions"><button class="done-btn" type="button" data-done>Listo</button></div>`;
    sheet.querySelectorAll('.person-row').forEach((row) => {
      const p = data.people.find((x) => x.id === row.dataset.id);
      row.querySelector('input').addEventListener('input', (e) => { if (e.target.value.trim()) { p.name = e.target.value.trim(); p.at = Date.now(); persist(); render(); } });
      row.querySelector('.alw-del').addEventListener('click', () => {
        const n = data.items.filter((it) => it.person === p.id).length;
        if (n && !confirm(`${p.name} tiene ${plural(n, 'partida', 'partidas')}. Pasarán a «Común». ¿Continuar?`)) return;
        const now = Date.now();
        data.items.forEach((it) => { if (it.person === p.id) { it.person = ''; it.at = now; } });
        data.people = data.people.filter((x) => x !== p);
        data.deleted[p.id] = now;
        if (filter === p.id) filter = 'all';
        persist(); render(); draw();
      });
    });
    sheet.querySelector('#pp-add').addEventListener('click', () => {
      const id = uid();
      data.people.push({ id, name: `Persona ${data.people.length + 1}`, at: Date.now() });
      persist(); render(); draw();
      const input = sheet.querySelector(`.person-row[data-id="${id}"] input`);
      input.focus();
      input.select();
    });
    sheet.querySelector('[data-done]').addEventListener('click', closeSheet);
  };
  draw();
}

// ---------- Avisos (notificaciones push) ----------
// Mismo diseño que TaskCTRL: la app calcula los avisos de los próximos 400 días, guarda su texto en
// IndexedDB (lo lee el service worker) y sube al servidor SOLO los días en que toca avisar. Ese día el
// servidor manda un push vacío y el service worker compone la notificación con los datos del móvil.

const AHEAD_DAYS = 400;
const LATE_DAYS = 3; // un aviso que no llegó (móvil apagado…) aún se muestra hasta 3 días después
const PUSH_HOUR_UTC = 6; // los días de aviso se suben a las 6:00 UTC (8:00 en verano, 7:00 en invierno)

// Lista de avisos: [{k: clave única, d: día del aviso, t: título, b: texto, id: partida}]
function reminderList() {
  const today = todayISO();
  const from = addDays(today, -LATE_DAYS);
  const to = addDays(today, AHEAD_DAYS);
  const out = [];
  for (const it of data.items) {
    const type = TYPES[it.type];
    const f = type.fields.find((x) => x.exp);
    const base = f && it.f[f.k];
    const lead = itemLead(it);
    if (!base || !/^\d{4}-\d{2}-\d{2}$/.test(base) || lead == null) continue;
    const rep = Number(it.f.rep) || 0;
    const who = it.person ? ` · ${personName(it.person)}` : '';
    // Avisos: con la antelación elegida, una semana antes (si la antelación es mayor) y el mismo día
    const offsets = [...new Set([lead, lead > 14 ? 7 : null, 0].filter((x) => x != null))];
    for (const due of occurrences(base, rep, from, addDays(to, lead), 30)) {
      for (const off of offsets) {
        const d = addDays(due, -off);
        // Si un aviso no llegó, se recupera solo el del mismo día (los de antes ya dirían una fecha desfasada)
        if (d < (off === 0 ? from : today) || d > to) continue;
        const w = type.charge ? 'Cargo' : 'Vence';
        const when = off === 0 ? `${w} hoy` : off === 1 ? `${w} mañana` : `${w} en ${off} días`;
        out.push({
          k: `${it.id}:${due}:${off}`,
          d,
          t: `${itemTitle(it)}${who}`,
          b: `${when} (${fmtDate(due)}).${type.tip && off > 0 ? ` ${type.tip}` : ''}`,
          id: it.id,
        });
      }
    }
  }
  return out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)).slice(0, 800);
}

let meta = {}; // { device, subscribed } (en IndexedDB, compartido con el service worker)
// Los avisos se activan en cada dispositivo por separado: no se sincronizan
let notifyOn = load(NOTIFY_KEY, false) === true;
const setNotify = (on) => { notifyOn = on; save(NOTIFY_KEY, on); };
const ua = navigator.userAgent;
// El iPad con iPadOS se identifica como Mac, pero tiene pantalla táctil
const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const canNotify = () => 'Notification' in window && 'serviceWorker' in navigator;
const canPush = () => canNotify() && 'PushManager' in window;
let serverOK = null; // null: sin comprobar · true/false

async function pushApi(body) {
  const res = await fetch('api/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(out.error || `http ${res.status}`), { status: res.status });
  return out;
}
async function checkServer() {
  try {
    const res = await fetch('api/push', { cache: 'no-store' });
    serverOK = res.ok && (await res.json()).configured === true;
  } catch (_) {
    serverOK = false;
  }
  return serverOK;
}
const randomHex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function saveMeta(patch) {
  meta = { ...meta, ...patch };
  await kvSet('meta', meta).catch(() => {});
}

// Guarda la lista para el service worker y sube los días de aviso al servidor
async function storeReminders() {
  const list = reminderList();
  await kvSet('reminders', list).catch(() => {});
  if (!meta.subscribed || !notifyOn) return;
  // Los días ya pasados (o hoy) solo si les queda algún aviso por mostrar
  const today = todayISO();
  const shown = new Set((await kvGet('shown').catch(() => null)) || []);
  const times = [...new Set(list.filter((r) => r.d > today || !shown.has(r.k)).map((r) => r.d))].map((d) => {
    const [y, m, dd] = d.split('-').map(Number);
    return Math.max(Date.UTC(y, m - 1, dd, PUSH_HOUR_UTC), Date.now() + 60e3); // los de hoy (o atrasados), en el próximo envío
  });
  try { await pushApi({ action: 'schedule', device: meta.device, times }); } catch (err) {
    if (err.status === 404) await saveMeta({ subscribed: false }); // el servidor olvidó el dispositivo: se vuelve a suscribir
  }
}
let reminderTimer;
function queueReminders() {
  clearTimeout(reminderTimer);
  reminderTimer = setTimeout(() => storeReminders(), 1200);
}

async function subscribePush() {
  if (!canPush() || !(await checkServer())) { await saveMeta({ subscribed: false }); return false; }
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const { publicKey } = await pushApi({ action: 'key' });
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(publicKey) });
    }
    const device = meta.device || randomHex(16);
    await pushApi({ action: 'subscribe', device, sub: sub.toJSON() });
    await saveMeta({ device, subscribed: true });
    await storeReminders();
    return true;
  } catch (err) {
    console.warn(err);
    await saveMeta({ subscribed: false });
    return false;
  }
}

async function enableNotifications() {
  if (!canNotify()) {
    alert(isIOS && !isStandalone()
      ? 'En el iPhone y el iPad los avisos solo funcionan con la app añadida a la pantalla de inicio. Añádela desde Safari (Compartir → Añadir a pantalla de inicio), ábrela desde su icono y actívalos ahí.'
      : 'Este navegador no permite notificaciones.');
    return false;
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    alert('Sin permiso no se pueden mostrar avisos. Puedes darlo en los ajustes del móvil o del navegador (Notificaciones → DocCTRL).');
    return false;
  }
  setNotify(true);
  const pushed = await subscribePush();
  (await navigator.serviceWorker.ready).showNotification('Avisos activados ✅', {
    body: pushed ? 'Te avisaré antes de que venzan tus documentos y de los próximos cargos.' : 'El servidor de avisos no está disponible todavía: de momento solo verás los avisos dentro de la app.',
    icon: 'icons/icon-192.png',
    tag: 'docctrl-test',
  });
  return true;
}

async function disableNotifications() {
  setNotify(false);
  if (meta.device) pushApi({ action: 'unsubscribe', device: meta.device }).catch(() => {});
  await saveMeta({ subscribed: false });
}

async function sendTest() {
  if (meta.subscribed) {
    try {
      await pushApi({ action: 'test', device: meta.device });
      toast('Aviso enviado: llega en unos segundos');
      return;
    } catch (_) {
      toast('El servidor no ha podido enviarlo');
    }
  }
  (await navigator.serviceWorker.ready).showNotification('DocCTRL', { body: 'Así se verán los avisos.', icon: 'icons/icon-192.png', tag: 'docctrl-test' });
}

function openNotifSheet() {
  const sheet = openSheet('tall', 'Avisos');
  const draw = () => {
    const perm = canNotify() ? Notification.permission : 'unsupported';
    const active = notifyOn && perm === 'granted';
    let status;
    if (perm === 'unsupported') {
      status = ['bad', 'Este navegador no puede mostrar avisos', isIOS && !isStandalone()
        ? 'En iPhone/iPad: añade DocCTRL a la pantalla de inicio desde Safari y ábrela desde su icono.' : 'Prueba con Chrome o Safari actualizados.'];
    } else if (perm === 'denied') {
      status = ['bad', 'Avisos bloqueados', 'Permite las notificaciones de DocCTRL en los ajustes del móvil o del navegador.'];
    } else if (!active) {
      status = ['', 'Avisos desactivados', 'Actívalos y te avisaré antes de que venzan tus documentos y de los próximos cargos.'];
    } else if (meta.subscribed) {
      status = ['ok', 'Avisos activados', 'Llegan aunque la app esté cerrada, por la mañana del día que toca.'];
    } else {
      status = ['bad', 'Avisos sin servidor', serverOK === false
        ? 'El servidor de avisos no está disponible (falta conectar la base de datos en Vercel).' : 'Comprobando el servidor de avisos…'];
    }
    const next = reminderList().filter((r) => r.d >= todayISO()).slice(0, 5);
    sheet.innerHTML = `
      <div class="sheet-head">
        <h2 class="sheet-title">Avisos</h2>
        <button type="button" class="icon-btn sm" data-close aria-label="Cerrar">${icon('close', 18)}</button>
      </div>
      <div class="notif-status ${status[0]}">${icon('bell', 22)}<span><b>${status[1]}</b><small>${status[2]}</small></span></div>
      <div class="row-btns">
        ${active
          ? `<button type="button" class="ghost-btn" data-test>${icon('bell', 17)} Probar aviso</button><button type="button" class="ghost-btn danger" data-off>Desactivar</button>`
          : perm === 'default' || perm === 'granted' ? `<button type="button" class="done-btn" data-on>${icon('bell', 18)} Activar avisos</button>` : ''}
      </div>
      <p class="muted small">Cada partida avisa con su antelación (se cambia al editarla), una semana antes y el mismo día. Por defecto: DNI, pasaporte, NIE y carnet de conducir, 90 días (para pedir cita); seguros, ITV y garantías, 30; suscripciones, 7; recibos, 3. Los recibos, seguros y suscripciones que se repiten saltan solos a la siguiente fecha.</p>
      <p class="opt-label">Antelación para el resto</p>
      <div class="seg wrap">
        ${[15, 30, 60, 90].map((d) => `<button type="button" class="${data.warnDays === d ? 'on' : ''}" data-d="${d}">${d} días</button>`).join('')}
      </div>
      <p class="opt-label">Próximos avisos</p>
      ${next.length ? `<ul class="next-list">${next.map((r) => `<li><span>${fmtDate(r.d)}</span><span><b>${esc(r.t)}</b><small>${esc(r.b)}</small></span></li>`).join('')}</ul>`
        : '<p class="muted small">No hay avisos programados. Añade fechas de caducidad, de cargo o de renovación a tus partidas.</p>'}
      <button type="button" class="ghost-btn wide-btn" data-ics>${icon('download', 17)} Añadir todo al calendario</button>
      <p class="muted small">Crea un archivo de calendario con todos los vencimientos y sus alarmas: una alternativa a las notificaciones que funciona en cualquier dispositivo.</p>
      <div class="body-actions"><button class="done-btn" type="button" data-close>Listo</button></div>`;
  };
  draw();
  if (serverOK === null) checkServer().then(draw);
  sheet.addEventListener('click', async (e) => {
    if (e.target.closest('[data-close]')) return closeSheet();
    if (e.target.closest('[data-on]')) { await enableNotifications(); draw(); }
    if (e.target.closest('[data-off]')) { await disableNotifications(); draw(); }
    if (e.target.closest('[data-test]')) sendTest();
    if (e.target.closest('[data-ics]')) downloadICS(data.items);
    const d = e.target.closest('[data-d]');
    if (d) { data.warnDays = Number(d.dataset.d); data.settingsAt = Date.now(); persist(); render(); draw(); }
  });
}

// ---------- Copia de seguridad (JSON con fotos y archivos, cifrada con contraseña) ----------
// La copia se cifra con una contraseña que se elige al exportar: AES-GCM con una clave PBKDF2
// (310 000 iteraciones, sal aleatoria). Formato: {app, enc: 1, version, exported, kdf: {iter, salt}, iv, ct}
// donde ct es el JSON de siempre ({app, version, exported, data, files}) cifrado. Las copias antiguas
// sin cifrar se siguen pudiendo importar.

const blobToDataURL = (blob) => new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(blob); });
const BACKUP_ITERATIONS = 310000;

async function backupKey(password, salt, iter) {
  const base = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptBackup(json, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await backupKey(password, salt, BACKUP_ITERATIONS), utf8.encode(json));
  return JSON.stringify({ app: 'DocCTRL', enc: 1, version: APP_VERSION, exported: new Date().toISOString(), kdf: { name: 'PBKDF2-SHA256', iter: BACKUP_ITERATIONS, salt: toB64(salt) }, iv: toB64(iv), ct: toB64(ct) });
}
// Devuelve el JSON de dentro; con una contraseña incorrecta, AES-GCM falla (OperationError)
async function decryptBackup(obj, password) {
  const iter = Number(obj.kdf?.iter) || BACKUP_ITERATIONS;
  const key = await backupKey(password, fromB64(obj.kdf.salt), iter);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(obj.iv) }, key, fromB64(obj.ct));
  return JSON.parse(new TextDecoder().decode(plain));
}

async function buildBackupJSON() {
  const files = {};
  for (const it of data.items) for (const p of it.photos) {
    const blob = await getFile(p).catch(() => null);
    if (blob) files[p] = await blobToDataURL(blob);
  }
  return JSON.stringify({ app: 'DocCTRL', version: APP_VERSION, exported: new Date().toISOString(), data, files });
}
const fmtMB = (bytes) => (bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toLocaleString('es-ES', { maximumFractionDigits: 1 })} MB`);

// Paso 1: contraseña y cifrado · Paso 2: botones para guardar o compartir (el iPhone solo deja
// compartir justo después de un toque, y cifrar tarda un momento)
function exportBackup() {
  const sheet = openSheet('', 'Exportar copia');
  const head = `
    <div class="sheet-head">
      <h2 class="sheet-title">Exportar copia</h2>
      <button type="button" class="icon-btn sm" data-close aria-label="Cerrar">${icon('close', 18)}</button>
    </div>`;
  sheet.innerHTML = `${head}
    <p class="muted small">La copia lleva todas tus partidas, fotos y archivos, y se cifra con la contraseña que elijas: sin ella nadie puede abrirla. <b>Apúntala en un sitio seguro: si la olvidas, la copia no se puede recuperar.</b></p>
    <label class="fld"><span>Contraseña de la copia</span><input id="b-pass" type="password" autocomplete="new-password" maxlength="128"></label>
    <label class="fld"><span>Repite la contraseña</span><input id="b-pass2" type="password" autocomplete="new-password" maxlength="128"></label>
    <p class="form-error" id="b-error" role="alert"></p>
    <div class="body-actions"><button type="button" class="done-btn" id="b-go">${icon('download', 17)} Preparar copia cifrada</button></div>`;
  const q = (sel) => sheet.querySelector(sel);
  q('[data-close]').addEventListener('click', closeSheet);
  q('#b-pass').focus();
  q('#b-go').addEventListener('click', async () => {
    const pass = q('#b-pass').value;
    if (pass.length < 8) return void (q('#b-error').textContent = 'La contraseña debe tener al menos 8 caracteres.');
    if (pass !== q('#b-pass2').value) return void (q('#b-error').textContent = 'Las contraseñas no coinciden.');
    const btn = q('#b-go');
    btn.disabled = true;
    btn.textContent = 'Cifrando la copia…';
    q('#b-error').textContent = '';
    let file;
    try {
      file = new File([await encryptBackup(await buildBackupJSON(), pass)], `docctrl-copia-${todayISO()}.json`, { type: 'application/json' });
    } catch (err) {
      console.warn(err);
      btn.disabled = false;
      btn.textContent = 'Preparar copia cifrada';
      return void (q('#b-error').textContent = 'No se ha podido preparar la copia (¿falta memoria?).');
    }
    sheet.innerHTML = `${head}
      <div class="notif-status ok">${icon('check', 22)}<span><b>Copia cifrada lista</b><small>${esc(file.name)} · ${fmtMB(file.size)}</small></span></div>
      <p class="muted small">Guárdala en Archivos, en tu nube o envíatela. Para recuperarla: ⋯ → Nube y copias → Importar copia, y su contraseña.</p>
      <div class="row-btns">
        ${canShareFile(file) ? `<button type="button" class="done-btn" data-share>${icon('share', 17)} Compartir o guardar</button>` : ''}
        <button type="button" class="ghost-btn" data-down>${icon('download', 17)} Descargar</button>
      </div>
      <div class="body-actions"><button type="button" class="ghost-btn" data-close>Listo</button></div>`;
    sheet.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
    sheet.querySelector('[data-share]')?.addEventListener('click', () => shareFile(file));
    sheet.querySelector('[data-down]').addEventListener('click', () => downloadFile(file));
  });
}

// Pide la contraseña de una copia cifrada; devuelve su contenido o null si se cancela
function askBackupPassword(obj) {
  return new Promise((resolve) => {
    const sheet = openSheet('', 'Importar copia');
    sheet.innerHTML = `
      <h2 class="sheet-title">Copia cifrada</h2>
      <p class="muted small">Escribe la contraseña que elegiste al exportar esta copia${obj.exported ? ` (del ${esc(new Date(obj.exported).toLocaleDateString('es-ES'))})` : ''}.</p>
      <label class="fld"><span>Contraseña de la copia</span><input id="b-pass" type="password" autocomplete="current-password" maxlength="128"></label>
      <p class="form-error" id="b-error" role="alert"></p>
      <div class="editor-actions">
        <button class="ghost-btn" type="button" data-cancel>Cancelar</button>
        <button class="done-btn" type="button" id="b-go">Abrir copia</button>
      </div>`;
    const q = (sel) => sheet.querySelector(sel);
    let done = false;
    const finish = (value) => { if (done) return; done = true; closeSheet(); resolve(value); };
    // Cerrar la hoja tocando fuera también cancela
    sheet.parentElement.addEventListener('click', (e) => { if (e.target === sheet.parentElement) finish(null); });
    q('[data-cancel]').addEventListener('click', () => finish(null));
    const go = async () => {
      const btn = q('#b-go');
      btn.disabled = true;
      btn.textContent = 'Abriendo…';
      try {
        finish(await decryptBackup(obj, q('#b-pass').value));
      } catch (_) {
        q('#b-error').textContent = 'Contraseña incorrecta.';
        btn.disabled = false;
        btn.textContent = 'Abrir copia';
      }
    };
    q('#b-go').addEventListener('click', go);
    q('#b-pass').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    q('#b-pass').focus();
  });
}

$('import-input').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let obj;
  try {
    obj = JSON.parse(await file.text());
    if (obj.app !== 'DocCTRL' || !(obj.data || obj.enc)) throw new Error('formato');
  } catch (_) {
    return alert('El archivo no es una copia válida de DocCTRL.');
  }
  if (obj.enc) {
    obj = await askBackupPassword(obj);
    if (!obj) return;
  }
  try {
    if (obj.app !== 'DocCTRL' || !obj.data) throw new Error('formato');
    const next = cleanData(obj.data);
    const nPhotos = Object.keys(obj.files || {}).length;
    if (!confirm(`Se importarán ${plural(next.items.length, 'partida', 'partidas')} y ${plural(nPhotos, 'foto o archivo', 'fotos y archivos')}, y se sustituirá todo lo guardado en este dispositivo. ¿Continuar?`)) return;
    await clearFiles();
    urlCache.clear();
    for (const [id, url] of Object.entries(obj.files || {})) await putFile(id, await (await fetch(url)).blob());
    const now = Date.now();
    next.items.forEach((it) => { it.at = now; });
    next.people.forEach((pp) => { pp.at = now; });
    next.settingsAt = now;
    // Lo que había aquí y no está en la copia se marca como borrado (también en la nube)
    for (const x of [...data.items, ...data.people]) if (!next.items.some((y) => y.id === x.id) && !next.people.some((y) => y.id === x.id)) next.deleted[x.id] = now;
    data = next;
    filter = 'all';
    persist();
    render();
    toast('Copia importada');
  } catch (_) {
    alert('El archivo no es una copia válida de DocCTRL.');
  }
});

// ---------- Sincronización en la nube (cifrada) ----------
// Igual que TaskCTRL y PayCTRL: usuario y contraseña derivan (PBKDF2) una clave para identificarse y
// otra, que nunca sale del dispositivo, para cifrar (AES-GCM). Sal propia («docctrl-…»): mismo usuario
// que en las otras apps, cuenta distinta. Se fusiona partida a partida (gana el cambio más reciente y
// los borrados se respetan). Las fotos se cifran y suben una a una. Los avisos son de cada dispositivo.
const SYNC_API = 'api/sync';
const SYNC_EVERY_MS = 3 * 60 * 1000; // sincronización periódica mientras la app está abierta
const PBKDF2_ITERATIONS = 310000;
const utf8 = new TextEncoder();

let sync = load(SYNC_KEY, null); // { username, user, auth, key, at }
const saveSync = () => { if (sync) save(SYNC_KEY, sync); else { try { localStorage.removeItem(SYNC_KEY); } catch (_) {} } };
let syncTimer = null;
let syncBusy = false;
let syncAgain = false;
let syncError = '';

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha256hex = async (text) => hex(await crypto.subtle.digest('SHA-256', utf8.encode(text)));
const toB64 = (buf) => {
  const bytes = new Uint8Array(buf);
  let str = '';
  for (let i = 0; i < bytes.length; i += 0x8000) str += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(str);
};
const fromB64 = (str) => Uint8Array.from(atob(str), (ch) => ch.charCodeAt(0));

async function deriveAccount(username, password) {
  const u = username.trim().toLowerCase();
  const base = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = (salt) => crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: utf8.encode(salt), iterations: PBKDF2_ITERATIONS }, base, 256);
  const [auth, key] = await Promise.all([bits(`docctrl-auth:${u}`), bits(`docctrl-enc:${u}`)]);
  return { username: u, user: await sha256hex(`docctrl-user:${u}`), auth: hex(auth), key: toB64(key) };
}

const aesKey = (account) => crypto.subtle.importKey('raw', fromB64(account.key), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function encryptBytes(bytes, account = sync) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(account), bytes);
  return `${toB64(iv)}.${toB64(ct)}`;
}
async function decryptBytes(blob, account = sync) {
  const [iv, ct] = blob.split('.');
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(iv) }, await aesKey(account), fromB64(ct));
}
const encryptData = (obj, account) => encryptBytes(utf8.encode(JSON.stringify(obj)), account);
const decryptData = async (blob, account) => JSON.parse(new TextDecoder().decode(await decryptBytes(blob, account)));

async function syncCall(action, extra = {}, account = sync) {
  const body = JSON.stringify({ action, user: account.user, auth: account.auth, ...extra });
  const res = await fetch(SYNC_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    // Al salir de la app, que la subida termine aunque se cierre (Safari lo limita a 64 KB)
    keepalive: document.hidden && body.length < 60000,
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(out.error || `http ${res.status}`), { status: res.status });
  return out;
}

const syncErrorText = (err) => ({
  auth: 'Usuario o contraseña incorrectos.',
  exists: 'Ese nombre de usuario ya existe. Elige otro o entra con tu cuenta.',
  'too-many': 'Demasiados intentos. Espera 15 minutos.',
  invite: 'La clave de registro no es correcta.',
  'not-configured': 'Falta conectar la base de datos en Vercel (Storage → Upstash Redis).',
  OperationError: 'No se han podido descifrar los datos de la nube.',
}[err.message || err.name] || 'No se pudo conectar con la nube. Se reintentará.');

// De cada partida o persona, la versión con el `at` más reciente; un borrado gana si es posterior
function mergeById(a, b, deleted) {
  const byId = new Map();
  for (const x of [...(a || []), ...(b || [])]) {
    const cur = byId.get(x.id);
    if (!cur || (x.at || 0) > (cur.at || 0)) byId.set(x.id, x);
  }
  return [...byId.values()].filter((x) => !(deleted[x.id] >= (x.at || 0)));
}
function mergeData(a, b) {
  const deleted = { ...(a.deleted || {}) };
  for (const [id, at] of Object.entries(b.deleted || {})) if (!(deleted[id] >= at)) deleted[id] = at;
  const newer = (b.settingsAt || 0) > (a.settingsAt || 0) ? b : a;
  return { items: mergeById(a.items, b.items, deleted), people: mergeById(a.people, b.people, deleted), deleted, warnDays: newer.warnDays, settingsAt: newer.settingsAt || 0 };
}
const cloudPart = (x) => ({ items: x.items, people: x.people, deleted: x.deleted, warnDays: x.warnDays, settingsAt: x.settingsAt });
const byIdSort = (arr) => (arr || []).slice().sort((p, q) => (p.id < q.id ? -1 : 1));
const syncSig = (x) => JSON.stringify([byIdSort(x.items), byIdSort(x.people), Object.entries(x.deleted || {}).sort(), x.warnDays, x.settingsAt]);

// Hay cambios locales: se suben en unos segundos (se agrupan)
function queueSync() {
  if (!sync) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncNow(), 1500);
}

// Fotos y archivos: después de los datos (así nunca están en la nube sin una partida que los use).
// Se suben los que faltan, se bajan los que no hay aquí y se borran los que ya no usa ninguna partida.
// Cada uno, ya cifrado, se trocea para no pasar del límite de cada petición: «id», «id-1», «id-2»…
// El trozo «id» se sube el último, así que si está en la nube es que están todos.
const FILE_CHUNK = 900000;
const fileBase = (id) => id.split('-')[0];
const filePart = (id) => Number(id.split('-')[1]) || 0;

async function syncFiles() {
  const used = new Set(data.items.flatMap((it) => it.photos));
  const types = new Map(data.items.flatMap((it) => Object.entries(it.docs || {}).map(([id, doc]) => [id, doc.type])));
  const ids = (await syncCall('file-list')).ids;
  const remote = new Set(ids);
  let got = false;
  for (const id of used) {
    const local = await getFile(id).catch(() => null);
    if (remote.has(id) && !local) {
      try {
        let text = '';
        for (const part of ids.filter((x) => fileBase(x) === id).sort((a, b) => filePart(a) - filePart(b))) text += (await syncCall('file-get', { id: part })).blob;
        await putFile(id, new Blob([await decryptBytes(text)], { type: types.get(id) || 'image/jpeg' }));
        got = true;
      } catch (err) { if (err.status !== 404) throw err; }
    } else if (!remote.has(id) && local) {
      const text = await encryptBytes(await local.arrayBuffer());
      for (let n = Math.ceil(text.length / FILE_CHUNK) - 1; n >= 0; n--) {
        await syncCall('file-put', { id: n ? `${id}-${n}` : id, blob: text.slice(n * FILE_CHUNK, (n + 1) * FILE_CHUNK) });
      }
    }
  }
  for (const id of ids) if (!used.has(fileBase(id))) await syncCall('file-del', { id });
  // Fotos y archivos de este dispositivo que ya no usa ninguna partida (borrados en otro)
  const localIds = await idb('readonly', (st) => st.getAllKeys()).catch(() => []);
  for (const id of localIds) if (!used.has(id)) { await delFile(id).catch(() => {}); urlCache.delete(id); }
  if (got) renderList();
}

async function syncNow({ interactive = false } = {}) {
  if (!sync) return false;
  if (syncBusy) { syncAgain = true; return false; }
  syncBusy = true;
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const remote = await syncCall('pull');
      const cloud = remote.blob ? cleanData(await decryptData(remote.blob)) : null;
      const merged = cloud ? mergeData(data, cloud) : cloudPart(data);
      // Lo nuevo de la nube se aplica aquí
      if (syncSig(merged) !== syncSig(data)) {
        data = cleanData({ ...data, ...merged });
        if (filter !== 'all' && filter !== '' && !data.people.some((p) => p.id === filter)) filter = 'all';
        save(STORAGE_KEY, data);
        queueReminders();
        render();
      }
      // Y lo nuevo de aquí se sube
      if (cloud && syncSig(cloudPart(data)) === syncSig(cloud)) break;
      try {
        await syncCall('push', { blob: await encryptData(cloudPart(data)), baseRev: remote.rev });
        break;
      } catch (err) {
        if (err.status !== 409) throw err; // otro dispositivo subió justo antes: se vuelve a fusionar
      }
    }
    await syncFiles();
    sync.at = Date.now();
    syncError = '';
    saveSync();
    return true;
  } catch (err) {
    console.warn(err);
    syncError = syncErrorText(err);
    if (interactive) toast(syncError);
    return false;
  } finally {
    syncBusy = false;
    if (syncAgain) { syncAgain = false; queueSync(); }
  }
}

function syncStatusText() {
  if (!sync) return 'Desactivada';
  if (syncError) return syncError;
  if (!sync.at) return 'Pendiente';
  const mins = Math.round((Date.now() - sync.at) / 60000);
  return `Al día · ${mins < 1 ? 'hace un momento' : mins < 60 ? `hace ${mins} min` : new Date(sync.at).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}`;
}

function openSyncSheet() {
  const sheet = openSheet('tall', 'Sincronización en la nube');
  const head = `
    <div class="sheet-head">
      <h2 class="sheet-title">Sincronización en la nube</h2>
      <button type="button" class="icon-btn sm" data-close aria-label="Cerrar">${icon('close', 18)}</button>
    </div>`;

  const renderConnected = () => {
    sheet.innerHTML = `${head}
      <div class="notif-status ${syncError ? 'bad' : 'ok'}">${icon('cloud', 22)}<span><b>Conectado como ${esc(sync.username)}</b><small class="s-status">${esc(syncStatusText())}</small></span></div>
      <p class="muted small">Tus partidas y fotos se cifran en este dispositivo antes de subirse. Entra con el mismo usuario y contraseña en el móvil de tu pareja, en tu tablet o en el ordenador para tenerlo todo también allí. Si cambias algo en dos sitios a la vez, se juntan los cambios.</p>
      <p class="muted small">Los avisos se activan en cada dispositivo por separado (⋯ → Ajustes → Avisos).</p>
      <div class="row-btns">
        <button type="button" class="done-btn" data-now>${icon('refresh', 17)} Sincronizar ahora</button>
        <button type="button" class="ghost-btn danger" data-logout>${icon('logout', 17)} Desconectar</button>
      </div>`;
  };

  const renderForm = (mode = 'login') => {
    sheet.innerHTML = `${head}
      <p class="muted small">Para tener tus documentos en varios dispositivos o compartirlos con tu familia. Se cifran aquí con tu contraseña antes de subirse: nadie más puede leerlos, ni siquiera el servidor. <b>Si olvidas la contraseña no se pueden recuperar.</b></p>
      <div class="seg" role="group" aria-label="Cuenta">
        <button type="button" data-mode="login" class="${mode === 'login' ? 'on' : ''}">Ya tengo cuenta</button>
        <button type="button" data-mode="create" class="${mode === 'create' ? 'on' : ''}">Crear cuenta</button>
      </div>
      <label class="fld"><span>Usuario</span><input id="s-user" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40" /></label>
      <label class="fld"><span>Contraseña</span><input id="s-pass" type="password" autocomplete="${mode === 'create' ? 'new-password' : 'current-password'}" maxlength="128" /></label>
      ${mode === 'create' ? `
      <label class="fld"><span>Repite la contraseña</span><input id="s-pass2" type="password" autocomplete="new-password" maxlength="128" /></label>
      <label class="fld"><span>Clave de registro</span><input id="s-invite" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64" placeholder="Clave administrador" /></label>` : ''}
      <p class="form-error" id="s-error" role="alert"></p>
      <div class="body-actions"><button type="button" class="done-btn" id="s-go">${mode === 'create' ? 'Crear cuenta' : 'Entrar'}</button></div>`;
    const q = (sel) => sheet.querySelector(sel);
    q('#s-go').addEventListener('click', async () => {
      const err = q('#s-error');
      const username = q('#s-user').value.trim();
      const password = q('#s-pass').value;
      if (username.length < 3) return void (err.textContent = 'El usuario debe tener al menos 3 caracteres.');
      if (password.length < 8) return void (err.textContent = 'La contraseña debe tener al menos 8 caracteres.');
      if (mode === 'create' && password !== q('#s-pass2').value) return void (err.textContent = 'Las contraseñas no coinciden.');
      if (mode === 'create' && !q('#s-invite').value.trim()) return void (err.textContent = 'Introduce la clave de registro.');
      const btn = q('#s-go');
      btn.disabled = true;
      btn.textContent = 'Un momento…';
      err.textContent = '';
      try {
        const account = await deriveAccount(username, password);
        if (mode === 'create') await syncCall('register', { invite: q('#s-invite').value.trim() }, account);
        else await syncCall('pull', {}, account); // comprueba usuario y contraseña
        sync = { ...account, at: null };
        saveSync();
        const ok = await syncNow({ interactive: true });
        if (ok) toast(mode === 'create' ? 'Cuenta creada. Tus documentos ya están en la nube' : 'Conectado. Documentos sincronizados');
        renderConnected();
      } catch (e) {
        console.warn(e);
        err.textContent = syncErrorText(e);
        btn.disabled = false;
        btn.textContent = mode === 'create' ? 'Crear cuenta' : 'Entrar';
      }
    });
    q('#s-user').focus();
  };

  sheet.addEventListener('click', async (e) => {
    if (e.target.closest('[data-close]')) return closeSheet();
    const m = e.target.closest('[data-mode]');
    if (m) return renderForm(m.dataset.mode);
    if (e.target.closest('[data-now]')) {
      sheet.querySelector('.s-status').textContent = 'Sincronizando…';
      await syncNow({ interactive: true });
      renderConnected();
    }
    if (e.target.closest('[data-logout]')) {
      if (!confirm('¿Desconectar este dispositivo? Los documentos se quedan en él, pero dejarán de sincronizarse.')) return;
      sync = null;
      saveSync();
      renderForm();
      toast('Sincronización desactivada en este dispositivo');
    }
  });
  if (sync) renderConnected();
  else renderForm();
}

// Mientras la app está abierta, trae cada poco lo cambiado en otros dispositivos
setInterval(() => { if (!document.hidden) syncNow(); }, SYNC_EVERY_MS);

// ---------- Menú ⋯ ----------

// Por temas, como en UnderCTRL: cada bloque (con `items`) despliega sus opciones debajo; solo hay uno
// abierto a la vez y al abrir el menú están todos cerrados. «Bloquear» va suelta (solo con seguridad).
const MENU = [
  { label: 'Ajustes', icon: 'gear', items: [
    { label: 'Personas', run: () => openPeopleSheet() },
    { label: 'Avisos', run: () => openNotifSheet() },
    { label: 'Opciones de visualización', run: () => openDisplaySheet() },
    { label: 'Nivel de seguridad', run: () => openSecuritySheet() },
  ] },
  { label: 'Nube y copias', icon: 'cloud', items: [
    { label: 'Sincronización en la nube', run: () => openSyncSheet() },
    { label: 'Exportar copia', run: () => exportBackup() },
    { label: 'Importar copia', run: () => $('import-input').click() },
  ] },
  { label: 'Ayuda', icon: 'help', items: [
    { label: 'Instrucciones de uso', run: () => openHelpSheet() },
    { label: 'Información', run: () => openInfoSheet() },
  ] },
  { label: 'Bloquear', icon: 'lock', run: () => lockApp(), show: () => securityLevel() !== 'none' },
];

function openMenu() {
  const menu = $('menu');
  menu.innerHTML = MENU.map((m, i) => (m.show && !m.show() ? '' : m.items ? `
    <button class="menu-item menu-group" role="menuitem" aria-expanded="false" data-g="${i}">${icon(m.icon, 20)}<span>${m.label}</span><i class="menu-chev">${icon('next', 16)}</i></button>
    <div class="menu-sub" role="group" aria-label="${m.label}" inert><div>
      ${m.items.map((x, j) => `<button class="menu-item" role="menuitem" data-i="${i}" data-j="${j}"><span>${x.label}</span></button>`).join('')}
    </div></div>` :
    `<button class="menu-item" role="menuitem" data-i="${i}">${icon(m.icon, 20)}<span>${m.label}</span></button>`)).join('');
  const groups = [...menu.querySelectorAll('.menu-group')];
  groups.forEach((g) => g.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = g.getAttribute('aria-expanded') !== 'true';
    groups.forEach((x) => {
      const on = x === g && open;
      x.setAttribute('aria-expanded', String(on));
      x.nextElementSibling.inert = !on;
    });
  }));
  menu.querySelectorAll('.menu-item[data-i]').forEach((b) => b.addEventListener('click', () => {
    const m = MENU[b.dataset.i];
    const it = b.dataset.j === undefined ? m : m.items[b.dataset.j];
    closeMenu();
    trackLabel(it.label);
    it.run();
  }));
  const r = $('menu-btn').getBoundingClientRect();
  menu.style.top = `${r.bottom + 6}px`;
  menu.style.right = `${Math.max(8, window.innerWidth - r.right)}px`;
  menu.style.maxHeight = `${Math.max(160, window.innerHeight - r.bottom - 18)}px`;
  menu.hidden = false;
  menu.scrollTop = 0;
  $('menu-btn').setAttribute('aria-expanded', 'true');
}
function closeMenu() {
  $('menu').hidden = true;
  $('menu-btn').setAttribute('aria-expanded', 'false');
}
$('menu-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  if ($('menu').hidden) openMenu();
  else closeMenu();
});
document.addEventListener('click', (e) => {
  if (!$('menu').hidden && !e.target.closest('#menu')) closeMenu();
});
window.addEventListener('resize', closeMenu);

// ---------- Instrucciones de uso (menú ⋯) ----------
// Textos fijos. Cada apartado se abre y se cierra tocándolo; los abiertos se recuerdan mientras la app esté abierta.
const HELP = [
  { icon: 'id', title: 'Primeros pasos', items: [
    '<b>Instálala en el móvil</b> para abrirla como una app más: en el iPhone o iPad, desde Safari, botón Compartir › <b>Añadir a pantalla de inicio</b>; en Android, desde Chrome, menú de los tres puntos › <b>Instalar aplicación</b>. En el ordenador funciona en el navegador.',
    'Pulsa <b>Añadir</b> y elige qué guardar: identidad (DNI, pasaporte, carnet…), vehículos, hogar, salud y seguros, finanzas u otros (garantías, suscripciones, mascotas…).',
    'Arriba, el <b>resumen de vencimientos</b> cuenta lo vencido y lo que vence pronto, con la lista de lo más urgente. Abajo, todo agrupado por categorías; el buscador encuentra nombres, números, compañías y notas.',
    'Los datos se guardan <b>en el dispositivo</b>. Para tenerlos en varios o compartirlos con la familia, activa la sincronización en la nube (más abajo).',
  ] },
  { icon: 'people', title: 'Personas', items: [
    'En <b>⋯ › Ajustes › Personas</b> añades a cada miembro de la familia. Cada partida es de una persona o <b>Común</b> (el seguro de hogar, el coche familiar…).',
    'Los botones de arriba filtran la lista y el resumen por persona.',
    'Si usas <b>TripCTRL</b>, pon a cada persona el mismo nombre allí: así comprueba que sus documentos estén en vigor para cada viaje.',
  ] },
  { icon: 'doc', title: 'Partidas, fotos y archivos', items: [
    'Cada partida tiene sus campos (número, compañía, teléfono, importe…), un nombre opcional y notas. La fecha marcada con la <b>campana</b> es la que vence y genera los avisos.',
    'Añade <b>fotos y archivos</b> (PDF y otros): se ven en miniatura, se abren a pantalla completa y se pueden <b>compartir o descargar</b>.',
    'En la ficha, <b>toca un dato para copiarlo</b>; los teléfonos tienen botón para llamar.',
    'Los recibos, seguros, suscripciones y vacunas pueden <b>repetirse</b> (cada mes, trimestre, año…): al pasar la fecha saltan solos a la siguiente. De la tarjeta bancaria guarda solo los <b>últimos 4 dígitos</b>.',
  ] },
  { icon: 'bell', title: 'Avisos', items: [
    'En <b>⋯ › Ajustes › Avisos</b> activas las notificaciones en cada dispositivo. Llegan por la mañana aunque la app esté cerrada (en el iPhone, con la app añadida a la pantalla de inicio).',
    'Cada partida avisa con su antelación, una semana antes y el mismo día. Por defecto, el DNI, pasaporte y carnet avisan 90 días antes (para pedir cita); los seguros, ITV y garantías, 30; las suscripciones, 7, y los recibos, 3. Se cambia al editar la partida.',
    '<b>Recordatorio</b> (en la ficha) o <b>Añadir todo al calendario</b> (en Avisos) crean eventos con alarma para el calendario del móvil.',
  ] },
  { icon: 'shield', title: 'Seguridad, nube y copias', items: [
    '<b>⋯ › Ajustes › Nivel de seguridad</b>: pide Face ID, huella o un código para abrir la app. <b>⋯ › Bloquear</b> la cierra al momento.',
    '<b>⋯ › Nube y copias › Sincronización en la nube</b>: con un usuario y una contraseña, los documentos y sus fotos están en todos tus dispositivos y en los de tu familia. Se <b>cifran en tu dispositivo</b> antes de subirse; si olvidas la contraseña no se pueden recuperar. Para crear la cuenta hace falta la clave de registro.',
    '<b>⋯ › Nube y copias › Exportar copia</b> guarda un archivo con todo, fotos incluidas, <b>cifrado con la contraseña</b> que elijas; <b>Importar copia</b> lo carga en otro dispositivo (sustituye lo que haya).',
    '<b>⋯ › Ajustes › Opciones de visualización</b>: modo oscuro, claro o automático y el estilo: <b>Apple</b> (por defecto, fondo liso y colores del sistema) u <b>OmT</b> (el de siempre, con fondos de color a elegir).',
  ] },
];
const helpOpen = new Set();
function openHelpSheet() {
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop';
  back.innerHTML = `
    <div class="sheet help-sheet" role="dialog" aria-modal="true" aria-label="Instrucciones de uso">
      <h2 class="sheet-title">Instrucciones de uso</h2>
      <p class="muted small">Toca cada apartado para ver cómo funciona.</p>
      <div class="help-list">${HELP.map((h, i) => `
        <details class="help-sec" data-h="${i}" ${helpOpen.has(i) ? 'open' : ''}>
          <summary><span class="help-icon">${icon(h.icon, 20)}</span><b>${h.title}</b><span class="help-chev">${icon('chevron', 18)}</span></summary>
          <ul>${h.items.map((t) => `<li>${t}</li>`).join('')}</ul>
        </details>`).join('')}
      </div>
      <div class="body-actions"><button class="done-btn" type="button">Listo</button></div>
    </div>`;
  document.body.append(back);
  back.addEventListener('click', (e) => { if (e.target === back) closeSheet(); });
  back.querySelector('.done-btn').addEventListener('click', closeSheet);
  back.querySelectorAll('.help-sec').forEach((d) => d.addEventListener('toggle', () => {
    const i = Number(d.dataset.h);
    if (d.open) helpOpen.add(i); else helpOpen.delete(i);
  }));
}

function openInfoSheet() {
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop center';
  back.innerHTML = `
    <div class="sheet info-sheet" role="dialog" aria-modal="true" aria-label="Información">
      <span class="install-logo">${logoSVG(56)}</span>
      <h2 class="sheet-title">DocCTRL</h2>
      <p class="small muted">Versión ${APP_VERSION} · by OmT Finance</p>
      <p class="small">Los documentos de toda la familia en un sitio: DNI, carnet de conducir, seguros, ITV, garantías y recibos, con sus fotos y un aviso antes de que caduquen.</p>
      <p class="small muted">Tus documentos se guardan en este dispositivo. Con la sincronización en la nube activada, se cifran en tu dispositivo antes de subirse.</p>
      <div class="info-actions"><button type="button" class="done-btn" data-close>Cerrar</button></div>
    </div>`;
  document.body.append(back);
  back.addEventListener('click', (e) => { if (e.target === back) closeSheet(); });
  back.querySelector('[data-close]').addEventListener('click', closeSheet);
}

// ---------- Opciones de visualización (modo y fondo) ----------

const WALLS = {
  ambar: { name: 'Ámbar', c: ['245 158 11', '249 115 22', '234 179 8', '239 68 68'] },
  coral: { name: 'Coral', c: ['244 63 94', '249 115 22', '236 72 153', '245 158 11'] },
  menta: { name: 'Menta', c: ['16 185 129', '20 184 166', '132 204 22', '6 182 212'] },
  glaciar: { name: 'Glaciar', c: ['14 165 233', '6 182 212', '37 99 235', '20 184 166'] },
};
const lightQuery = matchMedia('(prefers-color-scheme: light)');
let display = { theme: 'auto', wall: 'ambar', ui: 'apple', ...load(DISPLAY_KEY, {}) };
if (!WALLS[display.wall]) display.wall = 'ambar';

function applyDisplay() {
  const light = display.theme === 'light' || (display.theme === 'auto' && lightQuery.matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  document.documentElement.dataset.wall = display.wall;
  const apple = display.ui !== 'omt'; // estilo Apple por defecto, como UnderCTRL 2.0; OmT es el de siempre
  document.documentElement.dataset.ui = apple ? 'apple' : 'omt';
  document.querySelector('meta[name="theme-color"]').setAttribute('content', apple ? (light ? '#f2f2f7' : '#000000') : light ? '#fcf6ee' : '#100c08');
}
lightQuery.addEventListener('change', () => { if (display.theme === 'auto') applyDisplay(); });

function wallPreview(key) {
  const [c1, c2, c3, c4] = WALLS[key].c;
  const light = document.documentElement.dataset.theme === 'light';
  const a = light ? 0.4 : 0.5;
  const base = light ? '#fcf6ee' : '#100c08';
  return `radial-gradient(70% 60% at 15% 10%, rgb(${c1} / ${a}), transparent 70%), radial-gradient(60% 55% at 90% 25%, rgb(${c2} / ${a * 0.8}), transparent 72%),
    radial-gradient(70% 60% at 75% 95%, rgb(${c3} / ${a * 0.85}), transparent 70%), radial-gradient(60% 55% at 5% 85%, rgb(${c4} / ${a * 0.8}), transparent 72%), ${base}`;
}

function openDisplaySheet() {
  const sheet = openSheet('', 'Opciones de visualización');
  const draw = () => {
    sheet.innerHTML = `
      <h2 class="sheet-title">Opciones de visualización</h2>
      <p class="opt-label">Modo</p>
      <div class="seg" role="group" aria-label="Modo">
        ${[['dark', 'Oscuro'], ['light', 'Claro'], ['auto', 'Automático']].map(([v, l]) =>
          `<button type="button" data-theme-opt="${v}" class="${display.theme === v ? 'on' : ''}" aria-pressed="${display.theme === v}">${l}</button>`).join('')}
      </div>
      <p class="muted small">${display.theme === 'auto' ? 'Sigue el modo claro u oscuro del sistema.' : '&nbsp;'}</p>
      <p class="opt-label">Estilo</p>
      <div class="seg" role="group" aria-label="Estilo">
        ${[['apple', 'Apple'], ['omt', 'OmT']].map(([v, l]) =>
          `<button type="button" data-ui-opt="${v}" class="${(display.ui === 'omt' ? 'omt' : 'apple') === v ? 'on' : ''}" aria-pressed="${(display.ui === 'omt' ? 'omt' : 'apple') === v}">${l}</button>`).join('')}
      </div>
      <p class="muted small">${display.ui === 'omt' ? 'El estilo de siempre, con fondos de color.' : 'Como las apps de Apple: fondo liso, listas agrupadas y colores del sistema.'}</p>
      ${display.ui === 'omt' ? `<p class="opt-label">Fondo</p>
      <div class="walls">
        ${Object.entries(WALLS).map(([k, w]) =>
          `<button type="button" class="wall ${display.wall === k ? 'on' : ''}" data-wall-opt="${k}" style="background:${wallPreview(k)}" aria-pressed="${display.wall === k}">${w.name}</button>`).join('')}
      </div>` : ''}
      <div class="body-actions"><button class="done-btn" type="button" data-done>Listo</button></div>`;
    sheet.querySelectorAll('[data-theme-opt]').forEach((b) => b.addEventListener('click', () => {
      display.theme = b.dataset.themeOpt;
      save(DISPLAY_KEY, display);
      applyDisplay();
      draw();
    }));
    sheet.querySelectorAll('[data-ui-opt]').forEach((b) => b.addEventListener('click', () => {
      display.ui = b.dataset.uiOpt;
      save(DISPLAY_KEY, display);
      applyDisplay();
      draw();
    }));
    sheet.querySelectorAll('[data-wall-opt]').forEach((b) => b.addEventListener('click', () => {
      display.wall = b.dataset.wallOpt;
      save(DISPLAY_KEY, display);
      applyDisplay();
      draw();
    }));
    sheet.querySelector('[data-done]').addEventListener('click', closeSheet);
  };
  draw();
}

// ---------- Eventos de la pantalla principal ----------

$('add-btn').addEventListener('click', openTypePicker);
$('search').addEventListener('input', (e) => { query = e.target.value; renderList(); });
$('people-row').addEventListener('click', (e) => {
  const b = e.target.closest('[data-person]');
  if (!b) return;
  filter = b.dataset.person;
  render();
});
document.querySelector('main').addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) return openDetail(open.dataset.open);
  const person = e.target.closest('[data-person-sum]');
  if (person) return openPersonSummary(person.dataset.personSum);
  if (e.target.closest('[data-add]')) openTypePicker();
});

// ---------- Seguridad (opcional) ----------
// La misma que UnderCTRL y PayCTRL, pero desactivada por defecto: en el menú ⋯ → Ajustes → Nivel de seguridad
// se elige Face ID / huella (passkey con WebAuthn) o un código numérico. Es de cada dispositivo.
// Del código solo se guarda un hash PBKDF2 con sal. Una web no sabe si el móvil se ha bloqueado:
// al volver a la app pasado RELOCK_AFTER_MS se pide otra vez.
const SECURITY_KEY = 'docctrl:security'; // 'none' (por defecto) | 'bio' | 'pin'
const PIN_KEY = 'docctrl:pin';
const CRED_KEY = 'docctrl:cred';
const SESSION_KEY = 'docctrl:session';
const RELOCK_AFTER_MS = 2 * 60 * 1000;
const isIPhone = /iPhone|iPod/.test(ua);
const isWindows = /Windows/.test(ua);
const BIO = isIPhone ? 'Face ID' : isAndroid ? 'la huella' : isWindows ? 'Windows Hello' : 'Touch ID';
const BIO_NAME = BIO === 'la huella' ? 'Huella dactilar' : BIO;
let bioAvailable = null; // se averigua al arrancar
const securityLevel = () => {
  const v = load(SECURITY_KEY, 'none');
  return v === 'bio' || v === 'pin' ? v : 'none';
};
// Sin biometría en el dispositivo, «Face ID» pasa a código
const effectiveLevel = () => (securityLevel() === 'bio' && bioAvailable === false ? 'pin' : securityLevel());
const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));

const session = {
  mark: () => save(SESSION_KEY, { at: Date.now() }),
  clear: () => { try { localStorage.removeItem(SESSION_KEY); } catch (_) {} },
  get: () => {
    const v = load(SESSION_KEY, null);
    return v && Date.now() - v.at < RELOCK_AFTER_MS ? v : null;
  },
};
let unlocked = securityLevel() === 'none';

async function biometricsAvailable() {
  return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
}
async function registerBio() {
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: randomBytes(32),
      rp: { name: 'DocCTRL' },
      user: { id: randomBytes(16), name: 'docctrl', displayName: 'DocCTRL' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000,
    },
  });
  save(CRED_KEY, toB64(cred.rawId));
}
async function verifyBio() {
  await navigator.credentials.get({
    publicKey: {
      challenge: randomBytes(32),
      allowCredentials: [{ type: 'public-key', id: fromB64(load(CRED_KEY, '')) }],
      userVerification: 'required',
      timeout: 60000,
    },
  });
}
async function bioAuth() {
  try {
    if (!load(CRED_KEY, null)) await registerBio();
    else await verifyBio();
    return true;
  } catch (err) {
    toast(err.name === 'NotAllowedError' ? `Verificación cancelada. Vuelve a intentarlo con ${BIO}.` : `No se pudo verificar con ${BIO}.`);
    return false;
  }
}

async function pinHash(pin, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 200000 }, base, 256);
  return toB64(bits);
}

// Pide (o crea) el código. Va por encima de la pantalla de inicio.
function pinSheet(create, intro = '') {
  return new Promise((resolve) => {
    const back = document.createElement('div');
    back.className = 'sheet-backdrop over-splash';
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Código de acceso">
        <h2 class="sheet-title">${create ? 'Crea un código de acceso' : 'Código de acceso'}</h2>
        <p class="muted small">${intro || (create
          ? 'Elige un código numérico de 4 a 12 cifras para proteger la app en este dispositivo.'
          : 'Introduce tu código para ver tus documentos.')}</p>
        <label class="fld"><span>Código</span><input class="p1" type="password" inputmode="numeric" autocomplete="${create ? 'new-password' : 'current-password'}" maxlength="12"></label>
        ${create ? '<label class="fld"><span>Repite el código</span><input class="p2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></label>' : ''}
        <p class="form-error p-err" role="alert"></p>
        <div class="editor-actions">
          <button class="ghost-btn p-cancel" type="button">Cancelar</button>
          <button class="done-btn p-ok" type="button">${create ? 'Guardar' : 'Entrar'}</button>
        </div>
      </div>`;
    const q = (sel) => back.querySelector(sel);
    const done = (v) => { back.remove(); resolve(v); };
    q('.p-cancel').addEventListener('click', () => done(false));
    const submit = async () => {
      const pin = q('.p1').value;
      if (create) {
        if (!/^\d{4,12}$/.test(pin)) return void (q('.p-err').textContent = 'Usa solo números (de 4 a 12 cifras).');
        if (pin !== q('.p2').value) return void (q('.p-err').textContent = 'Los códigos no coinciden.');
        const salt = randomBytes(16);
        save(PIN_KEY, { salt: toB64(salt), hash: await pinHash(pin, salt) });
        return done(true);
      }
      const stored = load(PIN_KEY, null);
      if (stored && (await pinHash(pin, fromB64(stored.salt))) === stored.hash) return done(true);
      q('.p-err').textContent = 'Código incorrecto.';
      q('.p1').select();
    };
    q('.p-ok').addEventListener('click', submit);
    back.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    document.body.append(back);
    q('.p1').focus();
  });
}

async function authenticate(level = effectiveLevel()) {
  if (level === 'none') return true;
  if (level === 'pin' || !(await biometricsAvailable())) return pinSheet(!load(PIN_KEY, null));
  return bioAuth();
}

async function unlock() {
  // Dentro del margen de sesión (p. ej. iOS cerró la app hace un momento) no se repite
  if (!session.get() && !(await authenticate())) return false;
  unlocked = true;
  session.mark();
  return true;
}

// Vuelve a la pantalla de inicio sin dejar datos a la vista
function lockApp() {
  closeSheet();
  closeMenu();
  document.querySelector('.viewer')?.remove();
  unlocked = false;
  session.clear();
  if (!$('splash')) document.body.prepend(splashTemplate.cloneNode(true));
  document.body.classList.add('booting');
  window.scrollTo(0, 0);
  showUnlockButton();
}

// Glifos de la pantalla de inicio y de la hoja Nivel de seguridad (los mismos que UnderCTRL)
const FACE_GLYPH = '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1M15 9.5v1M12 9.5v3.5h-1M9.5 15.5c1.5 1.2 3.5 1.2 5 0"/>';
const FINGER_GLYPH = '<path d="M7.5 17.5c.8-1.6 1.2-3.4 1.2-5.3a3.3 3.3 0 0 1 6.6 0c0 .9 0 1.8-.2 2.6"/><path d="M5.2 14.8c.3-.9.5-1.8.5-2.8a6.3 6.3 0 0 1 12.2-2.2"/><path d="M12 12.2c0 2.9-.8 5.6-2.2 7.8"/><path d="M14.8 17.2c-.3 1-.7 1.9-1.2 2.8"/><path d="M18.3 13.5c0 1.5-.2 3-.6 4.4"/>';
const KEYPAD_GLYPH = [6, 12, 18].flatMap((y) => [6, 12, 18].map((x) => `<circle cx="${x}" cy="${y - 1.5}" r="1.6"/>`)).join('') + '<circle cx="12" cy="22" r="1.6"/>';
const ENTER_GLYPH = '<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>';
const glyphSVG = (g, size, sw) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g}</svg>`;

// ---------- Pantalla de inicio ----------
// Sin nivel de seguridad: el icono aparece, se dibuja la tarjeta, lo recorre un brillo y se pasa sola
// a la app con la transición de cristal, como en UnderCTRL 2.0. Con seguridad: se entra con su botón.
// La espera acaba cuando el brillo lo ha recorrido una vez: si se cambian los tiempos de .lg-shine en
// styles.css, hay que cambiarlos aquí también.
const SHINE_DELAY_MS = 600, SHINE_CYCLE_MS = 2400;
const SPLASH_HOLD_MS = SHINE_DELAY_MS + SHINE_CYCLE_MS * 0.41 + 100;
const SPLASH_OUT_MS = 700;
const splashTemplate = $('splash').cloneNode(true); // para volver a bloquear
function enterApp() {
  const body = document.body;
  if (!$('splash') || !unlocked || body.classList.contains('entering')) return;
  body.classList.add('entering');
  setTimeout(() => {
    $('splash').remove();
    body.classList.remove('booting', 'entering');
    if (pendingOpen) { openDetail(pendingOpen); pendingOpen = null; } else maybeShowInstallHint();
  }, SPLASH_OUT_MS);
}

function showUnlockButton() {
  const main = $('splash')?.querySelector('.sp-main');
  if (!main || main.querySelector('.sp-unlock')) return;
  const level = effectiveLevel();
  const glyph = level === 'pin' ? KEYPAD_GLYPH : isIPhone ? FACE_GLYPH : FINGER_GLYPH;
  const label = level === 'pin' ? 'Entrar con código' : `Entrar con ${BIO}`;
  const box = document.createElement('div');
  box.className = 'sp-unlock';
  box.innerHTML = `
    <button class="sp-enter" type="button" aria-label="${esc(label)}">${glyphSVG(glyph, 46, 1.1)}</button>
    <p class="sp-label">${esc(label)}</p>`;
  main.append(box);
  const btn = box.querySelector('button');
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      if (await unlock()) enterApp();
    } finally {
      btn.disabled = false;
    }
  });
}

function startSplash() {
  if (securityLevel() !== 'none' && session.get()) { unlocked = true; session.mark(); } // volvió enseguida
  if (!unlocked) return showUnlockButton();
  setTimeout(enterApp, SPLASH_HOLD_MS);
  // Abierta desde un aviso: se entra antes
  setTimeout(() => { if (pendingOpen) enterApp(); }, 380);
}

biometricsAvailable().then((v) => { bioAvailable = v; }).catch(() => { bioAvailable = false; });

// ---------- Nivel de seguridad (menú ⋯) ----------
// Cambiarlo pide primero el método actual; después se activa el nuevo.
const SECURITY_OPTS = [
  { key: 'none', title: () => 'Sin protección', sub: () => 'Se entra directamente. Quien use este dispositivo podrá ver tus documentos.' },
  { key: 'bio', title: () => BIO_NAME, sub: () => (bioAvailable === false ? 'No disponible en este dispositivo' : `Se pide ${BIO} al entrar en la app.`) },
  { key: 'pin', title: () => 'Código numérico', sub: () => 'Un código de 4 a 12 cifras.' },
];
const SECURITY_GLYPH = { bio: () => (isIPhone ? FACE_GLYPH : FINGER_GLYPH), pin: () => KEYPAD_GLYPH, none: () => ENTER_GLYPH };

function openSecuritySheet() {
  const sheet = openSheet('', 'Nivel de seguridad');
  const draw = () => {
    const cur = effectiveLevel();
    sheet.innerHTML = `
      <div class="sheet-head"><h2 class="sheet-title">Nivel de seguridad</h2>
        <button class="icon-btn sm" type="button" data-close aria-label="Cerrar">${icon('close', 18)}</button></div>
      <p class="muted small">Cómo se entra en la app en este dispositivo. Para cambiarlo se pide primero el método actual. Al volver a la app pasados 2 minutos se pide otra vez.</p>
      <div class="sec-list" role="radiogroup">${SECURITY_OPTS.map((o) => {
        const disabled = o.key === 'bio' && bioAvailable === false;
        return `
        <button class="sec-opt ${cur === o.key ? 'on' : ''}" type="button" role="radio" aria-checked="${cur === o.key}" data-level="${o.key}" ${disabled ? 'disabled' : ''}>
          <span class="sec-icon">${glyphSVG(SECURITY_GLYPH[o.key](), 22, 1.3)}</span>
          <span class="sec-text"><span class="sec-title">${esc(o.title())}</span><span class="muted small">${esc(o.sub())}</span></span>
          <span class="sec-check">${cur === o.key ? icon('check', 18) : ''}</span>
        </button>`;
      }).join('')}</div>
      ${cur === 'pin' ? '<button class="sec-change" type="button">Cambiar el código</button>' : ''}
      <div class="body-actions"><button class="done-btn" type="button" data-done>Listo</button></div>`;
    sheet.querySelector('[data-close]').addEventListener('click', closeSheet);
    sheet.querySelector('[data-done]').addEventListener('click', closeSheet);
    sheet.querySelectorAll('.sec-opt').forEach((b) => b.addEventListener('click', async () => {
      if (b.dataset.level === effectiveLevel()) return;
      if (await changeSecurity(b.dataset.level)) draw();
    }));
    sheet.querySelector('.sec-change')?.addEventListener('click', async () => {
      if (await changeSecurity('pin', true)) draw();
    });
  };
  draw();
}

async function changeSecurity(next, changePin = false) {
  const cur = effectiveLevel();
  // 1) Verificar con el nivel actual
  if (cur === 'bio' && !(await bioAuth())) return false;
  if (cur === 'pin' && load(PIN_KEY, null) &&
      !(await pinSheet(false, changePin ? 'Introduce el código actual.' : 'Introduce tu código actual para cambiar el nivel de seguridad.'))) return false;
  // 2) Activar el nuevo
  if (next === 'pin' && !(await pinSheet(true, changePin ? 'Elige el nuevo código (de 4 a 12 cifras).' : 'Elige un código numérico de 4 a 12 cifras para entrar en la app.'))) return false;
  if (next === 'bio' && !(await bioAuth())) return false;
  if (next !== 'pin') { try { localStorage.removeItem(PIN_KEY); } catch (_) {} }
  save(SECURITY_KEY, next);
  unlocked = true;
  session.mark();
  toast(changePin ? 'Código actualizado'
    : next === 'none' ? 'Seguridad desactivada: se entra directamente'
    : `Se pedirá ${next === 'pin' ? 'el código' : BIO} al entrar`);
  return true;
}

// Al salir se apunta la hora; al volver pasado el margen, se bloquea
document.addEventListener('visibilitychange', () => {
  if (securityLevel() === 'none' || !unlocked) return;
  if (document.hidden) session.mark();
  else if (session.get()) session.mark();
  else lockApp();
});

// ---------- Aviso: añadir a la pantalla de inicio (solo móvil y tablet) ----------

const HINT_ICONS = {
  share: '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1"/>',
  more: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor"/>',
  add: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8.5v7M8.5 12h7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
const hintIcon = (name) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HINT_ICONS[name]}</svg>`;

function maybeShowInstallHint() {
  if (!(isIOS || isAndroid) || isStandalone()) return;
  if (load(INSTALL_HINT_KEY, null) === 'off') return;
  const steps = isIOS
    ? [
        ['share', 'Pulsa el botón <b>Compartir</b> de Safari (abajo en el iPhone, arriba en el iPad).'],
        ['add', 'Desliza hacia abajo y elige <b>Añadir a pantalla de inicio</b>.'],
        ['check', 'Pulsa <b>Añadir</b>. El icono de DocCTRL aparecerá junto a tus apps.'],
      ]
    : [
        ['more', 'Pulsa el menú <b>⋮</b> de Chrome, arriba a la derecha.'],
        ['add', 'Elige <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.'],
        ['check', 'Confirma con <b>Instalar</b>. El icono de DocCTRL aparecerá junto a tus apps.'],
      ];
  closeSheet();
  const back = document.createElement('div');
  back.className = 'sheet-backdrop center';
  back.innerHTML = `
    <div class="sheet install-sheet" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <span class="install-logo">${logoSVG(56)}</span>
      <h2 class="sheet-title" id="install-title">Añade DocCTRL a tu pantalla de inicio</h2>
      <p class="muted small">Así la abrirás como una app más, a pantalla completa y con un solo toque.</p>
      <ol class="install-steps">
        ${steps.map(([ic, text]) => `<li><span class="step-icon">${hintIcon(ic)}</span><span>${text}</span></li>`).join('')}
      </ol>
      <div class="install-footer">
        <label class="no-more"><input type="checkbox" id="install-no-more" /> No mostrar más</label>
        <button class="done-btn" type="button" id="install-ok">Aceptar</button>
      </div>
    </div>`;
  document.body.append(back);
  back.querySelector('#install-ok').addEventListener('click', () => {
    if (back.querySelector('#install-no-more').checked) save(INSTALL_HINT_KEY, 'off');
    closeSheet();
  });
}

// ---------- Siempre en vertical y sin zoom ----------

try { screen.orientation?.lock?.('portrait').catch(() => {}); } catch (_) { /* no compatible */ }
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

// ---------- Difuminado del contenido sobre el botón Añadir (como en Up to 40% y UnderCTRL) ----------
function updateFade() {
  const barTop = $('add-btn').getBoundingClientRect().top - 10;
  for (const el of document.querySelectorAll('main > *')) {
    el.style.setProperty('--fade-b', `${Math.round(barTop - el.getBoundingClientRect().top)}px`);
  }
}
window.addEventListener('scroll', updateFade, { passive: true });
window.addEventListener('resize', updateFade);
new ResizeObserver(updateFade).observe(document.querySelector('main'));

// Pide al navegador que no borre los datos guardados (fotos incluidas) si falta espacio
navigator.storage?.persist?.().catch(() => {});

// Al tocar una notificación se abre la ficha de esa partida (?open=id, o mensaje del service worker)
let pendingOpen = new URLSearchParams(location.search).get('open');
if (pendingOpen) history.replaceState(null, '', location.pathname);
const appEntered = () => !$('splash');
function openFromNotification(id) {
  if (!id) return;
  if (appEntered()) openDetail(id);
  else pendingOpen = id;
}

applyDisplay();
render();
startSplash();

// La fecha cambia a medianoche y con la app en segundo plano: se repinta al volver
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  render();
  syncNow();
  storeReminders();
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data?.type === 'open') openFromNotification(e.data.id); });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

(async () => {
  try { meta = (await kvGet('meta')) || {}; } catch (_) { meta = {}; }
  syncNow();
  // Si el permiso sigue concedido, renueva la suscripción y los días de aviso
  if (notifyOn && canPush() && Notification.permission === 'granted' && !meta.subscribed) subscribePush();
  else storeReminders();
})();
