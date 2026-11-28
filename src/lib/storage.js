// Хранилище карточек: localStorage, ключ «pult_v1» (п. 4 ТЗ).

export const MAX_BUTTONS = 10;

const KEY = 'pult_v1';

export function uid() {
  if (window.crypto && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'id-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
}

export function isValidCard(card) {
  return !!card
    && typeof card === 'object'
    && typeof card.id === 'string' && card.id.length > 0 && card.id.length <= 40
    && typeof card.label === 'string' && card.label.length > 0 && card.label.length <= 40
    && typeof card.service === 'string' && card.service.length > 0
    && typeof card.room === 'string' && card.room.length > 0 && card.room.length <= 200;
}

// Пустой ключ / битый JSON / не массив -> пустой массив, миграция не падает.
export function loadCards() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCard);
  } catch {
    return [];
  }
}

// Запись атомарная: сначала сериализация в строку, затем запись.
// При ошибке записи (квота, приватный режим) бросаем исключение —
// вызывающий код оставляет UI в прежнем состоянии.
export function saveCards(cards) {
  if (!Array.isArray(cards) || cards.length > MAX_BUTTONS) {
    throw new Error('invalid cards payload');
  }
  const json = JSON.stringify(cards); // сериализация ДО записи
  localStorage.setItem(KEY, json);
}
