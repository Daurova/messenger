// registry.js — реестр сервисов для кнопок XVа

export const SERVICES = [
  {
    id: "voxik",
    name: "Voxik",
    mode: "template",
    urlTemplate: "https://voxik.ru/{room}",
    createUrl: "https://voxik.ru",
    steps: [
      "Открой voxik.ru — кнопка выше.",
      "Нажми «Создать постоянную комнату».",
      "В поле имени вставь имя из этого окна (кнопка «Скопировать имя»).",
      "Нажми «Создать» и вернись в XV — ссылка соберётся сама.",
    ],
  },
  {
    id: "telfin",
    name: "Телфин",
    mode: "link",
    createUrl: "https://my.telfin.ru/",
    steps: [
      "Войди в личный кабинет Телфин по кнопке выше.",
      "Создай конференцию и скопируй ссылку на неё.",
      "Вернись в XV и нажми «Вставить».",
    ],
  },
  {
    id: "spich",
    name: "Спич",
    mode: "link",
    createUrl: "https://spch.chat/",
    steps: [
      "Открой Спич по кнопке выше.",
      "Создай встречу и скопируй ссылку-приглашение.",
      "Вернись в XV и нажми «Вставить».",
    ],
  },
];

export function getService(id) {
  return SERVICES.find((s) => s.id === id);
}
