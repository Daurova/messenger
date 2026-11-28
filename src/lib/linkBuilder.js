// linkBuilder.js — сборка ссылок и генерация имён комнат

import { getService } from "./registry.js";

const ROOM_RE = /^[a-z0-9][a-z0-9-]{2,}$/;

// Неугадываемое имя комнаты: pult-4821-kqzx
export function suggestRoomName() {
  const num = Math.floor(1000 + Math.random() * 9000);
  const abc = "abcdefghjkmnpqrstuvwxyz";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += abc[Math.floor(Math.random() * abc.length)];
  }
  return `pult-${num}-${suffix}`;
}

export function buildLink(card) {
  const service = getService(card?.service);
  if (!service) return "";

  if (service.mode === "template") {
    const room = String(card.room || "").trim().toLowerCase();
    if (!ROOM_RE.test(room)) return "";
    return service.urlTemplate.replace("{room}", room);
  }

  // Режим link (Телфин, Спич): пока принимаем любую корректную https-ссылку,
  // строгую проверку «именно ссылка этого сервиса» добавим на этапе 2.
  const url = String(card.url || "").trim();
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? url : "";
  } catch {
    return "";
  }
}
