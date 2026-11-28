import { SERVICES } from "../lib/registry.js";
import { MAX_BUTTONS } from "../lib/storage.js";
import "./button-grid.css";

const SERVICE_NAME = Object.fromEntries(SERVICES.map((s) => [s.id, s.name]));

export default function ButtonGrid({ cards, onTap, onEdit, onAdd }) {
  return (
    <main className="call-list">
      <ul className="call-list__items">
        {cards.map((card) => (
          <li key={card.id} className="call-row">
            <button
              type="button"
              className="call-row__main"
              onClick={() => onTap(card)}
              aria-label={"Позвонить: " + card.label}
            >
              {/* Подпись рендерится текстовым узлом — XSS из п. 12 ТЗ безопасен */}
              <span className="call-row__avatar">
                {(card.label || "?").trim().charAt(0).toUpperCase()}
              </span>
              <span className="call-row__text">
                <span className="call-row__label">{card.label}</span>
                <span className="call-row__service">
                  {SERVICE_NAME[card.service] || card.service}
                </span>
              </span>
            </button>
            <button
              type="button"
              className="call-row__edit"
              onClick={() => onEdit(card)}
              aria-label={"Настроить: " + card.label}
            >
              ✎
            </button>
          </li>
        ))}
      </ul>

      {cards.length < MAX_BUTTONS && (
        <button type="button" className="call-add" onClick={onAdd}>
          <span className="call-add__plus">＋</span> Добавить
        </button>
      )}
    </main>
  );
}
