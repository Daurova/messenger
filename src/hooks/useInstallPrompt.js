import { useCallback, useEffect, useState } from 'react';

const FLAG = 'pult_installed';

// Перехват beforeinstallprompt: большая кнопка установки; после принятия —
// флаг pult_installed=1, кнопка больше не показывается (п. 5 ТЗ).
export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null);
  const [installed, setInstalled] = useState(() => {
    try {
      return localStorage.getItem(FLAG) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    function onBeforeInstallPrompt(event) {
      event.preventDefault(); // системный баннер не показываем — только свою кнопку
      setPromptEvent(event);
    }
    function onAppInstalled() {
      try { localStorage.setItem(FLAG, '1'); } catch {}
      setInstalled(true);
      setPromptEvent(null);
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!promptEvent) return false;
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice && choice.outcome === 'accepted') {
      try { localStorage.setItem(FLAG, '1'); } catch {}
      setInstalled(true);
      setPromptEvent(null);
      return true;
    }
    return false;
  }, [promptEvent]);

  return {
    canInstall: Boolean(promptEvent) && !installed,
    installed,
    install,
  };
}
