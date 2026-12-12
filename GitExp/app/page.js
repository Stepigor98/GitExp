"use client";

import { useEffect, useState } from "react";

import { localizeSavedError, messages } from "../lib/messages";

const languageKey = "github-explorer-language";

export default function Home() {
  const [locale, setLocale] = useState("en");
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const t = messages[locale];
  const count = new Intl.NumberFormat(locale);
  const timestamp = new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short" });

  useEffect(() => {
    try {
      if (localStorage.getItem(languageKey) === "ru") setLocale("ru");
    } catch {
      // The switch still works when browser storage is unavailable.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.description);
  }, [locale, t]);

  function changeLanguage(language) {
    setLocale(language);
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // Keep using the selected language for the current page.
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    async function loadHistory() {
      try {
        const response = await fetch("/api/history", { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error("Could not load history");
        setHistory(data.entries);
      } catch {
        if (!controller.signal.aborted) setHistoryError(true);
      } finally {
        if (!controller.signal.aborted) setLoadingHistory(false);
      }
    }
    loadHistory();
    return () => controller.abort();
  }, []);

  async function search(event) {
    event.preventDefault();
    if (!query.trim() || searching) return;
    setSearching(true);
    setSearchError(null);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await response.json();
      if (!data.entry) {
        setSearchError(response.status === 400 ? "invalidQuery" : response.status === 503 ? "save" : "search");
        return;
      }
      setSelected(data.entry);
      setHistory((previous) => [data.entry, ...previous].slice(0, 10));
      setHistoryError(false);
    } catch {
      setSearchError("connection");
    } finally {
      setSearching(false);
    }
  }

  const repositories = selected?.error ? [] : selected?.response?.items ?? [];

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand"><span className="mark" aria-hidden="true">&gt;_</span> GitHub Explorer</span>
          <div className="topbar-actions">
            <a href="https://docs.github.com/rest/search/search" target="_blank" rel="noreferrer">{t.docs} ↗</a>
            <div className="language-switch" role="group" aria-label={t.language}>
              <button type="button" lang="en" aria-label="English" title="English"
                aria-pressed={locale === "en"} onClick={() => changeLanguage("en")}>EN</button>
              <button type="button" lang="ru" aria-label="Русский" title="Русский"
                aria-pressed={locale === "ru"} onClick={() => changeLanguage("ru")}>RU</button>
            </div>
          </div>
        </div>
      </header>
      <main>
        <section className="intro" aria-labelledby="page-title">
          <h1 id="page-title">{t.heading}</h1>
          <p>{t.description}</p>
          <form onSubmit={search}>
            <label htmlFor="query">{t.query}</label>
            <div className="search-bar">
              <input id="query" placeholder={t.placeholder} maxLength={200} required
                value={query} onChange={(event) => setQuery(event.target.value)} />
              <button type="submit" disabled={loadingHistory || searching || !query.trim()}>
                {searching ? t.searching : t.find}
              </button>
            </div>
          </form>
          {searchError && <p className="error" role="alert">{t.errors[searchError]}</p>}
        </section>

        <div className="dashboard">
          <section className="panel" aria-labelledby="results-title" aria-busy={searching}>
            <div className="panel-title">
              <h2 id="results-title">{t.results}</h2>
              {selected && !selected.error && <span>{t.found(count.format(selected.response.total_count))}</span>}
            </div>
            {!selected && <p className="empty">{searching ? t.waiting : t.start}</p>}
            {selected && (
              <>
                <div className="request-info">
                  <strong>{selected.query}</strong>
                  {selected.github_status !== null && <span className={selected.error ? "status failed" : "status"}>HTTP {selected.github_status}</span>}
                </div>
                {selected.error && <p className="error" role="alert">{localizeSavedError(selected.error, selected.github_status, locale)}</p>}
                {!selected.error && repositories.length === 0 && <p className="empty">{t.emptyResults}</p>}
                {repositories.length > 0 && (
                  <ul className="repositories">
                    {repositories.map((repository) => (
                      <li key={repository.id}>
                        <a href={`https://github.com/${repository.full_name.split("/").map(encodeURIComponent).join("/")}`}
                          target="_blank" rel="noreferrer">{repository.full_name} ↗</a>
                        {repository.description && <p>{repository.description}</p>}
                        <div className="repository-meta">
                          {repository.language && <span>{repository.language}</span>}
                          <span>★ {count.format(repository.stargazers_count)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <details key={selected.id}>
                  <summary>{t.savedResponse}</summary>
                  <code className="endpoint">GET {selected.endpoint}</code>
                  <pre>{selected.response === null ? t.noResponse : JSON.stringify(selected.response, null, 2)}</pre>
                </details>
              </>
            )}
          </section>

          <aside className="panel history" aria-labelledby="history-title">
            <div className="panel-title"><h2 id="history-title">{t.history}</h2></div>
            {loadingHistory && <p className="empty" role="status">{t.loadingHistory}</p>}
            {historyError && <p className="error" role="alert">{t.errors.history}</p>}
            {!loadingHistory && !historyError && history.length === 0 && <p className="empty">{t.emptyHistory}</p>}
            <ul>
              {history.map((entry) => (
                <li key={entry.id}>
                  <button type="button" aria-pressed={selected?.id === entry.id} onClick={() => {
                    setSelected(entry);
                    setSearchError(null);
                  }}>
                    <strong>{entry.query}</strong>
                    <time dateTime={entry.created_at}>{timestamp.format(new Date(entry.created_at))}</time>
                    {entry.error && <span className="history-error">{t.error}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>
    </>
  );
}
