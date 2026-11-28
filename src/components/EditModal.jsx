import { useEffect, useState } from "react";
import { SERVICES, getService } from "../lib/registry.js";
import { buildLink, suggestRoomName } from "../lib/linkBuilder.js";
import "./modal-extra.css";

export default function EditModal({ initial, onSave, onClose }) {
  const [label, setLabel] = useState(initial?.label || "");
  const [serviceId, setServiceId] = useState(initial?.service || "voxik");
  const [room, setRoom] = useState(initial?.room || "");
  const [url, setUrl] = useState(initial?.url || "");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  const service = getService(serviceId);

  // Новая карточка в template-режиме: сразу предлагаем неугадываемое имя
  useEffect(() => {
    if (service?.mode === "template" && !initial?.room && !room) {
      setRoom(suggestRoomName());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceId]);

  // Авто-вставка из буфера при возврате — только для режима link (Телфин, Спич)
  useEffect(() => {
    if (service?.mode !== "link") return;
    const onVisible = async () => {
      if (document.visibilityState !== "visible" || url) return;
      try {
        const text = (await navigator.clipboard.readText()).trim();
        if (text.startsWith("https://")) setUrl(text);
      } catch {
        /* нет разрешения — есть кнопка «Вставить» */
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [service?.mode, url]);

  const paste = async () => {
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (text) setUrl(text);
      else setError("Буфер пуст — сначала скопируй ссылку на сайте сервиса.");
    } catch {
      setError("Браузер не дал читать буфер — вставь через долгий тап в поле.");
    }
  };

  const copyName = async () => {
    try {
      await navigator.clipboard.writeText(room);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* запасной путь — выделить имя вручную */
    }
  };

  const weakName =
    service?.mode === "template" && /^[0-9]+$|^[a-z]+$/.test(room.trim());

  const save = () => {
    if (!label.trim()) {
      setError("Впиши, как подписать кнопку — например, «Мама».");
      return;
    }
    const card = { ...(initial || {}), label: label.trim(), service: serviceId };
    if (service.mode === "template") {
      card.room = room.trim().toLowerCase();
      card.url = ""; // ссылка собирается в момент тапа
    } else {
      card.url = url.trim();
      card.room = "";
    }
    if (!buildLink(card)) {
      setError(
        service.mode === "link"
          ? "Похоже, это не ссылка на " + service.name
          : "Имя: латиница, цифры и дефисы, от 3 символов."
      );
      return;
    }
    onSave(card);
  };

  const previewLink = service?.mode === "template" && room
    ? service.urlTemplate.replace("{room}", room.trim().toLowerCase() || "<имя>")
    : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{initial?.id ? "Изменить кнопку" : "Новая кнопка"}</h2>

        {/* Шаг 1 — как кнопка будет подписана на XVе */}
        <section className="step">
          <div className="step__head">
            <span className="step__num">1</span>
            <span className="step__title">Придумайте подпись кнопки</span>
          </div>
          <p className="step__note">
            Так кнопка будет называться на XVе. Например: «Мама» или «Доктор».
          </p>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Мама"
            autoFocus
          />

          <div className="step__subhead">Сервис звонка</div>
          <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </section>

        {service?.mode === "template" ? (
          <>
            {/* Шаг 2 — имя комнаты и его назначение */}
            <section className="step">
              <div className="step__head">
                <span className="step__num">2</span>
                <span className="step__title">Скопируйте имя комнаты</span>
              </div>
              <p className="step__note">
                Это <b>секретное имя</b> вашей комнаты. Его нужно будет{" "}
                <b>вставить на сайте Voxik</b> в поле названия комнаты — тогда
                XV всегда будет попадать на одну и ту же комнату.
              </p>
              <div className="row">
                <input
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="pult-1234-abcd"
                  className="mono"
                />
                <button
                  type="button"
                  className={"btn " + (copied ? "ok" : "primary")}
                  onClick={copyName}
                >
                  {copied ? "✓ Скопировано" : "Скопировать"}
                </button>
              </div>
              {weakName && (
                <p className="hint warn">
                  Имя из одних цифр легко угадать — кто знает имя, тот входит.
                  Лучше оставить сгенерированное или добавить буквы.
                </p>
              )}
              {previewLink && (
                <p className="hint">
                  По этой ссылке попадут в комнату: <code>{previewLink}</code>
                </p>
              )}
            </section>

            {/* Шаг 3 — создать комнату на сайте */}
            <section className="step">
              <div className="step__head">
                <span className="step__num">3</span>
                <span className="step__title">Создайте комнату на Voxik</span>
              </div>
              <p className="step__note">
                Откройте сайт кнопкой ниже, нажмите там{" "}
                <b>«Создать постоянную комнату»</b> и вставьте скопированное
                имя в поле названия.
              </p>
              <a
                className="btn primary btn--block"
                href={service.createUrl}
                target="_blank"
                rel="noreferrer"
              >
                Открыть {service.name} ↗
              </a>
              <button
                type="button"
                className="btn ghost btn--block"
                onClick={() => setShowSteps((v) => !v)}
              >
                {showSteps ? "Скрыть подсказку" : "Подробно, как это сделать"}
              </button>
              {showSteps && (
                <ol className="steps">
                  {service.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              )}
            </section>
          </>
        ) : (
          <>
            {/* Режим ссылки: Телфин, Спич */}
            <section className="step">
              <div className="step__head">
                <span className="step__num">2</span>
                <span className="step__title">Скопируйте ссылку на встречу</span>
              </div>
              <p className="step__note">
                Создайте встречу в личном кабинете и скопируйте ссылку-приглашение.
              </p>
              <div className="row">
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                />
                <button type="button" className="btn ghost" onClick={paste}>
                  Вставить
                </button>
              </div>
            </section>
            <section className="step">
              <div className="step__head">
                <span className="step__num">3</span>
                <span className="step__title">Нет встречи? Создайте на сайте</span>
              </div>
              <a
                className="btn primary btn--block"
                href={service.createUrl}
                target="_blank"
                rel="noreferrer"
              >
                Открыть {service.name} ↗
              </a>
              <button
                type="button"
                className="btn ghost btn--block"
                onClick={() => setShowSteps((v) => !v)}
              >
                {showSteps ? "Скрыть подсказку" : "Подробно, как это сделать"}
              </button>
              {showSteps && (
                <ol className="steps">
                  {service.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              )}
            </section>
          </>
        )}

        {error && <p className="hint warn">{error}</p>}

        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose}>
            Отмена
          </button>
          <button type="button" className="btn primary" onClick={save}>
            Сохранить кнопку
          </button>
        </div>
      </div>
    </div>
  );
}
