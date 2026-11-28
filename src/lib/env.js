// Сигнатура standalone: XV запущен как установленное приложение (п. 5 ТЗ).
export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: fullscreen)').matches
    || window.navigator.standalone === true;
}

// iOS/Safari не умеет beforeinstallprompt — нужен fallback с инструкцией.
export function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
