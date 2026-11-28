import { SERVICES } from './registry.js';
import { uid } from './storage.js';

// ---------- base64url ----------

function encodeB64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeB64Url(s) {
  let normalized = s.replace(/-/g, '+').replace(/_/g, '/');
  while (normalized.length % 4 !== 0) normalized += '=';
  const bin = atob(normalized);
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

// Ссылка вида https://<домен>/?add={base64url(JSON карточки)}
export function makeShareUrl(card) {
  const base = window.location.origin + window.location.pathname;
  return base + '?add=' + encodeB64Url(JSON.stringify(card));
}

// Разбор ?add= с валидацией схемы: id, service из реестра, room <= 200 (п. 5.1 ТЗ).
// Возвращает { card } или { error: true }.
export function parseAddParam(param) {
  try {
    const obj = JSON.parse(decodeB64Url(param));
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { error: true };
    if (typeof obj.service !== 'string' || !SERVICES[obj.service]) return { error: true };
    const room = typeof obj.room === 'string' ? obj.room.trim() : '';
    if (!room || room.length > 200 || !/^[A-Za-z0-9_-]+$/.test(room)) return { error: true };
    const label = typeof obj.label === 'string' && obj.label.trim()
      ? obj.label.trim().slice(0, 40)
      : 'Кнопка';
    const id = typeof obj.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(obj.id)
      ? obj.id
      : uid();
    return { card: { id, label, service: obj.service, room } };
  } catch {
    return { error: true };
  }
}
