export const messages = {
  en: {
    title: "GitHub repository search",
    description: "Search public GitHub repositories and revisit saved results.",
    language: "Interface language",
    docs: "API documentation",
    heading: "Repository search",
    query: "Search query",
    placeholder: "e.g. next.js language:TypeScript",
    find: "Search",
    searching: "Searching…",
    results: "Results",
    found: (count) => `${count} found`,
    waiting: "Waiting for GitHub…",
    start: "Enter a search query or choose an entry from the history.",
    emptyResults: "No repositories matched this query.",
    savedResponse: "Request and saved response",
    noResponse: "No response was received.",
    history: "Search history",
    loadingHistory: "Loading history…",
    emptyHistory: "No searches yet.",
    error: "Error",
    errors: {
      invalidQuery: "Enter a query between 1 and 200 characters.",
      rateLimit: "GitHub has limited the number of requests. Try again later.",
      rejected: "GitHub rejected the request. Check the search query.",
      unexpected: (status) => `GitHub returned an unexpected response (HTTP ${status}).`,
      unavailable: "Could not get a response from GitHub. Try again.",
      save: "Could not save the request to the database.",
      history: "Search history is temporarily unavailable.",
      search: "The search could not be completed.",
      connection: "Could not connect to the application.",
    },
  },
  ru: {
    title: "Поиск репозиториев GitHub",
    description: "Ищите публичные репозитории GitHub и возвращайтесь к сохранённым ответам.",
    language: "Язык интерфейса",
    docs: "Документация API",
    heading: "Поиск репозиториев",
    query: "Поисковый запрос",
    placeholder: "Например, next.js language:TypeScript",
    find: "Найти",
    searching: "Ищем…",
    results: "Результаты",
    found: (count) => `${count} найдено`,
    waiting: "Получаем ответ от GitHub…",
    start: "Введите запрос или выберите запись в истории.",
    emptyResults: "По этому запросу ничего не найдено.",
    savedResponse: "Запрос и сохранённый ответ",
    noResponse: "Ответ отсутствует.",
    history: "История запросов",
    loadingHistory: "Загружаем историю…",
    emptyHistory: "Запросов пока нет.",
    error: "Ошибка",
    errors: {
      invalidQuery: "Введите запрос длиной от 1 до 200 символов.",
      rateLimit: "GitHub ограничил число запросов. Попробуйте позже.",
      rejected: "GitHub отклонил запрос. Проверьте поисковое выражение.",
      unexpected: (status) => `GitHub вернул неожиданный ответ (HTTP ${status}).`,
      unavailable: "Не удалось получить ответ от GitHub. Попробуйте ещё раз.",
      save: "Не удалось сохранить запрос в базе данных.",
      history: "История запросов временно недоступна.",
      search: "Запрос не выполнен.",
      connection: "Не удалось подключиться к приложению.",
    },
  },
};

function errorMessage(locale, code, status) {
  const message = messages[locale].errors[code];
  return typeof message === "function" ? message(status) : message;
}

export function localizeSavedError(error, status, locale) {
  // History may contain error text saved before the language switch was added.
  const code = ["rateLimit", "rejected", "unexpected", "unavailable"].find(
    (key) => error === errorMessage("en", key, status) || error === errorMessage("ru", key, status),
  );
  return code ? errorMessage(locale, code, status) : error;
}
