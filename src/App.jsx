import { useEffect, useState } from 'react';
import { loadCards, saveCards, MAX_BUTTONS } from './lib/storage.js';
import { buildLink } from './lib/linkBuilder.js';
import { parseAddParam } from './lib/shareUrl.js';
import { isStandalone } from './lib/env.js';
import { useInstallPrompt } from './hooks/useInstallPrompt.js';
import ButtonGrid from './components/ButtonGrid.jsx';
import EditModal from './components/EditModal.jsx';
import Onboarding from './components/Onboarding.jsx';
import Modal from './components/Modal.jsx';

export default function App() {
  const [cards, setCards] = useState(loadCards);
  const [editing, setEditing] = useState(null); // карточка либо {} для новой
  const [pendingAdd, setPendingAdd] = useState(null);
  const [brokenLink, setBrokenLink] = useState(false);
  const [saveError, setSaveError] = useState(false);
  // В standalone онбординг не показывается повторно (п. 5 ТЗ)
  const [onboarding, setOnboarding] = useState(
    () => !isStandalone() && !localStorage.getItem('pult_onboarded')
  );
  const { canInstall, installed, install } = useInstallPrompt();

  // Ссылкообмен: ?add={base64url} -> модалка подтверждения, параметр вычищается
  // из URL через history.replaceState, чтобы не уйти в повторный шаринг.
  useEffect(() => {
    const add = new URLSearchParams(window.location.search).get('add');
    if (add === null) return;
    const result = parseAddParam(add);
    if (result && result.card) setPendingAdd(result.card);
    else setBrokenLink(true);
    const url = new URL(window.location.href);
    url.searchParams.delete('add');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }, []);

  function persist(next) {
    try {
      saveCards(next);
      setCards(next);
      setSaveError(false);
    } catch {
      setSaveError(true); // ошибка записи не меняет UI
    }
  }

  function handleTap(card) {
    const url = buildLink(card);
    if (url) window.open(url, '_blank', 'noopener');
  }

  function saveCard(card) {
    const exists = cards.some((c) => c.id === card.id);
    const next = exists
      ? cards.map((c) => (c.id === card.id ? card : c))
      : [...cards, card].slice(0, MAX_BUTTONS);
    persist(next);
    setEditing(null);
  }

  function deleteCard(id) {
    persist(cards.filter((c) => c.id !== id));
    setEditing(null);
  }

  function finishOnboarding() {
    try { localStorage.setItem('pult_onboarded', '1'); } catch {}
    setOnboarding(false);
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">XV</h1>
      </header>

      <ButtonGrid cards={cards} onTap={handleTap} onEdit={setEditing} onAdd={() => setEditing({})} />

      {installed ? null : canInstall ? (
        <button type="button" className="install-bar" onClick={install}>
          Установить XV на домашний экран
        </button>
      ) : null}

      {onboarding && (
        <Onboarding
          canInstall={canInstall}
          installed={installed}
          install={install}
          onDone={finishOnboarding}
        />
      )}

      {editing !== null && (
        <EditModal
          card={editing}
          onSave={saveCard}
          onDelete={deleteCard}
          onClose={() => setEditing(null)}
        />
      )}

      {pendingAdd && (
        <Modal title="Добавить кнопку?" onClose={() => setPendingAdd(null)}>
          <p className="modal__text">
            Добавить кнопку «{pendingAdd.label}» (комната «{pendingAdd.room}», {pendingAdd.service})?
          </p>
          <div className="modal__actions">
            <button
              type="button"
              className="btn"
              onClick={() => {
                const exists = cards.some((c) => c.id === pendingAdd.id);
                const next = exists
                  ? cards.map((c) => (c.id === pendingAdd.id ? pendingAdd : c))
                  : [...cards, pendingAdd].slice(0, MAX_BUTTONS);
                persist(next);
                setPendingAdd(null);
              }}
            >
              Добавить
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setPendingAdd(null)}>
              Отмена
            </button>
          </div>
        </Modal>
      )}

      {brokenLink && (
        <Modal title="Не удалось прочитать ссылку" onClose={() => setBrokenLink(false)}>
          <p className="modal__text">
            Ссылка повреждена или устарела. Попросите отправить её ещё раз.
          </p>
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setBrokenLink(false)}>
              Понятно
            </button>
          </div>
        </Modal>
      )}

      {saveError && <div className="toast">Не удалось сохранить: память браузера недоступна</div>}
    </div>
  );
}
