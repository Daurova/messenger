import { useState } from 'react';
import { isIos } from '../lib/env.js';

const STEPS = [
  {
    title: 'Один тап — звонок',
    text: 'Каждая кнопка XVа открывает видеозвонок. Без поиска ссылок, VPN и регистрации.',
  },
  {
    title: 'Добавьте кнопку',
    text: 'Нажмите «+» на сетке: придумайте подпись, выберите сервис и введите слово комнаты. Либо примите кнопку по ссылке, которую пришлёт близкий.',
  },
  {
    title: 'Установите XV',
    text: 'Поставьте иконку на главный экран — XV будет открываться как приложение и работать без сети.',
  },
];

export default function Onboarding({ canInstall, installed, install, onDone }) {
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  return (
    <div className="onboarding">
      <div className="onboarding__card">
        <div className="onboarding__dots">
          {STEPS.map((_, i) => (
            <span key={i} className={i === step ? 'dot dot--active' : 'dot'} />
          ))}
        </div>
        <h2>{STEPS[step].title}</h2>
        <p>{STEPS[step].text}</p>

        {isLast && !installed && canInstall && (
          <button type="button" className="btn btn--install" onClick={install}>
            Установить
          </button>
        )}
        {isLast && !installed && !canInstall && isIos() && (
          <p className="onboarding__hint">
            Safari: кнопка «Поделиться» → пункт «На экран Домой»
          </p>
        )}

        <div className="modal__actions">
          <button type="button" className="btn btn--ghost" onClick={onDone}>Пропустить</button>
          {isLast
            ? <button type="button" className="btn" onClick={onDone}>Начать</button>
            : <button type="button" className="btn" onClick={() => setStep(step + 1)}>Далее</button>}
        </div>
      </div>
    </div>
  );
}
