import { useRef } from 'react';

// Долгий тап (по умолчанию 500 мс) — вход в редактирование кнопки (п. 5 ТЗ).
// Возвращает пропсы для onClick-элемента; после срабатывания гасит обычный клик.
export function useLongPress(onLongPress, ms = 500) {
  const timer = useRef(null);
  const fired = useRef(false);

  function start() {
    fired.current = false;
    timer.current = setTimeout(() => {
      fired.current = true;
      onLongPress();
    }, ms);
  }

  function clear() {
    clearTimeout(timer.current);
  }

  return {
    onPointerDown: start,
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
    onContextMenu: (e) => e.preventDefault(), // долгий тап на Android не открывает меню
  };
}
