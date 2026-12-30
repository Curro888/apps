// Cosas que usan las dos páginas (la web pública y el panel de administración)
firebase.initializeApp({
  apiKey: "AIzaSyBJ1WtRyZxxLtJnrZZtaKxgIO3JgJwo_Ik",
  authDomain: "calendarioturnos-6d35c.firebaseapp.com",
  databaseURL: "https://calendarioturnos-6d35c-default-rtdb.firebaseio.com",
  projectId: "calendarioturnos-6d35c",
  storageBucket: "calendarioturnos-6d35c.firebasestorage.app",
  messagingSenderId: "892183334973",
  appId: "1:892183334973:web:837233c49e8b1249369a54"
});
const db = firebase.database();
const RAIZ = 'webApps';

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Tipos de botón: texto por defecto y estilo
const TIPOS = {
  android: { nombre: 'Android (descargar APK)', icono: '⬇', clase: 'b-android', texto: 'Descargar para Android' },
  play:    { nombre: 'Google Play',              icono: '▶', clase: 'b-play',    texto: 'Descargar en Google Play' },
  iphone:  { nombre: 'iPhone (web)',             icono: '', clase: 'b-iphone',  texto: 'iPhone · Abrir la versión web' },
  pc:      { nombre: 'Tablet y PC (web)',        icono: '💻', clase: 'b-pc',      texto: 'Tablet y PC · Versión web' },
  windows: { nombre: 'Windows (descargar programa)', icono: '⬇', clase: 'b-windows', texto: 'Descargar para Windows' },
  web:     { nombre: 'Enlace web',               icono: '🔗', clase: 'b-web',     texto: 'Abrir' },
  youtube: { nombre: 'YouTube',                  icono: '▶', clase: 'b-youtube', texto: 'Ver en YouTube' }
};

// Contenido inicial (se usa si todavía no hay nada guardado)
const INICIAL = {
  ajustes: {
    titulo: 'Apps gratis para el día a día de autobuses y talleres',
    subtitulo: 'Consulta tus días libres, haz cambios con tus compañeros y organiza tus vacaciones desde el móvil. Hechas por un compañero, sin anuncios y sin pedirte datos personales.',
    canal: 'https://www.youtube.com/@Currocalar888',
    correo: 'currocalar888@gmail.com'
  },
  apps: {
    a1talleres: {
      orden: 1, nombre: 'Libres Talleres', icono: 'icono-talleres.png', proximamente: false,
      descripcion: 'Tu calendario de libres por turno y grupo, quién libra cada día, cambios con compañeros, vacaciones, bajas, avisos y teléfonos de las cocheras.',
      privacidad: 'https://curro888.github.io/turnos2026/privacidad-talleres.html',
      botones: {
        b1: { orden: 1, tipo: 'play', texto: 'Google Play (muy pronto)', enlace: '', animado: false },
        b2: { orden: 2, tipo: 'iphone', texto: 'iPhone · Abrir la versión web', enlace: 'https://curro888.github.io/turnos2026/', animado: false }
      }
    },
    a2conductores: {
      orden: 2, nombre: 'Libres Conductores', icono: 'icono-conductores.png', proximamente: false,
      descripcion: 'Libres de convencionales, búhos, R.S.N y Grupo D, cambios entre compañeros, comparar calendarios, juntar libres, vacaciones, bajas y avisos.',
      privacidad: 'https://curro888.github.io/turnos2026/privacidad-conductores.html',
      botones: {
        b1: { orden: 1, tipo: 'play', texto: 'Google Play (muy pronto)', enlace: '', animado: false },
        b2: { orden: 2, tipo: 'iphone', texto: 'iPhone · Abrir la versión web', enlace: 'https://curro888.github.io/LibresConductoresEMT/', animado: false }
      }
    },
    a3madridenruta: {
      orden: 3, nombre: 'MadridEnRuta', icono: 'icono-madridenruta.png', proximamente: true,
      descripcion: 'Tiempos de llegada en directo de autobuses, Metro, Cercanías e interurbanos de Madrid, y modo navegador para tu ruta.',
      privacidad: 'https://curro888.github.io/turnos2026/privacidad-madridenruta.html',
      botones: {}
    }
  },
  videos: {}
};

// Pasa un objeto {id: {orden...}} a una lista ordenada con su id
function lista(obj) {
  return Object.entries(obj || {}).map(([id, v]) => Object.assign({ id }, v))
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));
}

// Saca el código de un vídeo de YouTube de cualquier enlace (watch, youtu.be, shorts)
function idYoutube(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

// Dibuja un botón (lo usan la web y la vista previa del panel)
function htmlBoton(b) {
  const t = TIPOS[b.tipo] || TIPOS.web;
  const texto = b.texto || t.texto;
  const ico = t.icono ? `<span class="b-ico">${t.icono}</span>` : '';
  const clases = `btn ${t.clase}${b.animado ? ' animado' : ''}`;
  if (!b.enlace) return `<span class="${clases} apagado">${ico}<span>${esc(texto)}</span></span>`;
  return `<a class="${clases}" href="${esc(b.enlace)}" target="_blank" rel="noopener">${ico}<span>${esc(texto)}</span></a>`;
}
