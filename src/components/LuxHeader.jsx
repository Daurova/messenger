import { useEffect, useState } from "react";
import "./lux-header.css";

function partOfDay(h) {
  if (h < 5) return "Доброй ночи";
  if (h < 12) return "Доброе утро";
  if (h < 18) return "Добрый день";
  return "Добрый вечер";
}

export default function LuxHeader() {
  const [now, setNow] = useState(() => new Date());

  // Живые часы — единственная «ненастоящая» логика, но она в три строки
  // и на демо даёт ощущение, что всё дышит
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const time = now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("ru-RU", {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <header className="lux-header">
      <div className="lux-header__row">
        <div>
          <div className="lux-header__brand">XV</div>
          <div className="lux-header__greet">{partOfDay(now.getHours())}</div>
          <div className="lux-header__date">{date}</div>
        </div>
        <div className="lux-header__clock">{time}</div>
      </div>

      <div className="lux-molding" aria-hidden="true"><span /></div>

      <div className="lux-header__foot">
        <span className="lux-header__soon" aria-hidden="true">
          Скоро: темы оформления
        </span>
        <div className="lux-themes">
          {/* Заглушки: показываем, что темы будут; клик ничего не меняет */}
          <button type="button" className="lux-theme-dot" data-theme-dot="onyx" aria-hidden="true" tabIndex={-1} />
          <button type="button" className="lux-theme-dot" data-theme-dot="velvet" aria-hidden="true" tabIndex={-1} />
          <button type="button" className="lux-theme-dot" data-theme-dot="emerald" aria-hidden="true" tabIndex={-1} />
        </div>
      </div>
    </header>
  );
}
