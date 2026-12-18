import { useEffect, useState } from "react";

const LANGUAGES = {
  hindi: {
    label: "Hindi",
    native: "हिन्दी",
    code: "HI",
    speechLang: "hi-IN",
    htmlLang: "hi",
    script: "Devanagari script"
  },
  japanese: {
    label: "Japanese",
    native: "日本語",
    code: "JA",
    speechLang: "ja-JP",
    htmlLang: "ja",
    script: "Kanji & Kana"
  },
  marathi: {
    label: "Marathi",
    native: "मराठी",
    code: "MR",
    speechLang: "mr-IN",
    htmlLang: "mr",
    script: "Devanagari script"
  }
};

const TONES = [
  { id: "natural", label: "Natural" },
  { id: "formal", label: "Formal" },
  { id: "casual", label: "Casual" }
];

const SAMPLES = [
  "Hello, how are you doing today?",
  "Can you please help me with this project?",
  "Thank you very much for your kind support."
];

export default function App() {
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [targetLang, setTargetLang] = useState("hindi");
  const [tone, setTone] = useState("natural");
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState({ checked: false, online: false, hasServerKey: true });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const activeLang = LANGUAGES[targetLang];

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setStatus({ checked: true, online: Boolean(d.ok), hasServerKey: Boolean(d.hasServerKey) }))
      .catch(() => setStatus({ checked: true, online: false, hasServerKey: false }));
  }, []);

  async function translateText(inputText = text, selectedTone = tone, selectedLang = targetLang) {
    const trimmed = inputText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          targetLang: selectedLang,
          tone: selectedTone,
          ...(apiKey.trim() ? { apiKey } : {})
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Translation failed");

      setTranslation(data.translation);
      setHistory((prev) => [
        { id: Date.now(), source: trimmed, target: data.translation, tone: selectedTone, lang: selectedLang },
        ...prev
          .filter((item) => item.source !== trimmed || item.tone !== selectedTone || item.lang !== selectedLang)
          .slice(0, 4)
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLangChange(langKey) {
    setTargetLang(langKey);
    setTranslation("");
    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    translateText();
  }

  async function handleCopy() {
    if (!translation) return;
    await navigator.clipboard.writeText(translation);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function handleSpeak() {
    if (!translation || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(translation);
    utter.lang = activeLang.speechLang;
    window.speechSynthesis.speak(utter);
  }

  return (
    <div className="page">
      <main className="container">
        <header className="header">
          <div className="badge-row">
            <span className="brand-badge">OpenAI Studio Translator</span>
            {status.checked && (
              <span className={`status-pill ${status.online ? "online" : "offline"}`}>
                <span className="dot" />
                {status.online ? "API Connected" : "Backend Offline"}
              </span>
            )}
          </div>
          <h1>
            English to <span className="gradient-text">{activeLang.label}</span> Translator
          </h1>
          <p>Translate English into natural Hindi, Japanese, and Marathi in seconds</p>
        </header>

        {status.checked && !status.hasServerKey && (
          <div className="key-box">
            <label htmlFor="api-key">OpenAI API Key (not found in backend/.env)</label>
            <input
              id="api-key"
              type="password"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
        )}

        <section className="controls-bar">
          <div className="lang-tabs" role="tablist" aria-label="Target language">
            {Object.entries(LANGUAGES).map(([key, lang]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={targetLang === key}
                className={`lang-tab ${targetLang === key ? "active" : ""}`}
                onClick={() => handleLangChange(key)}
              >
                <span className="tab-code">{lang.code}</span>
                <span>{lang.label}</span>
                <span className="tab-native" lang={lang.htmlLang}>
                  {lang.native}
                </span>
              </button>
            ))}
          </div>

          <div className="tone-group" role="group" aria-label="Translation tone">
            <span className="toolbar-label">Tone</span>
            {TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`pill-btn ${tone === t.id ? "active" : ""}`}
                onClick={() => setTone(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <div className="samples">
          <span className="toolbar-label">Quick prompts</span>
          {SAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              className="sample-btn"
              onClick={() => {
                setText(sample);
                translateText(sample, tone, targetLang);
              }}
            >
              {sample}
            </button>
          ))}
        </div>

        <form className="grid" onSubmit={handleSubmit}>
          <section className="card">
            <div className="card-head">
              <div className="lang-title">
                <span className="lang-tag">EN</span>
                <span>English</span>
              </div>
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setText("");
                  setTranslation("");
                  setError("");
                }}
                disabled={!text && !translation}
              >
                Clear
              </button>
            </div>

            <textarea
              rows={7}
              placeholder="Type or paste English text here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") translateText();
              }}
            />

            <div className="card-foot">
              <span className="muted">{text.length} characters · Ctrl + Enter</span>
              <button type="submit" className="primary" disabled={loading || !text.trim()}>
                {loading ? "Translating..." : `Translate to ${activeLang.label}`}
              </button>
            </div>
          </section>

          <section className={`card output-card accent-${targetLang}`}>
            <div className="card-head">
              <div className="lang-title">
                <span className={`lang-tag tag-${targetLang}`}>{activeLang.code}</span>
                <span>
                  {activeLang.label} ({activeLang.native})
                </span>
              </div>
              <div className="actions">
                <button type="button" className="ghost" onClick={handleSpeak} disabled={!translation}>
                  Listen
                </button>
                <button type="button" className="ghost" onClick={handleCopy} disabled={!translation}>
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
            </div>

            <div className={`output ${loading ? "loading" : ""}`} lang={activeLang.htmlLang}>
              {loading ? (
                <div className="skeleton-wrap">
                  <div className="skeleton line-1" />
                  <div className="skeleton line-2" />
                  <div className="skeleton line-3" />
                </div>
              ) : (
                translation || (
                  <span className="placeholder">
                    Your {activeLang.label} translation will appear here...
                  </span>
                )
              )}
            </div>

            <div className="card-foot">
              <span className="muted">
                {translation ? `${translation.length} characters · ${tone} tone` : activeLang.script}
              </span>
            </div>
          </section>
        </form>

        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}

        {history.length > 0 && (
          <section className="history">
            <div className="history-head">
              <h2>Recent Translations</h2>
              <button type="button" className="ghost" onClick={() => setHistory([])}>
                Clear history
              </button>
            </div>
            <div className="history-list">
              {history.map((item) => {
                const itemLang = LANGUAGES[item.lang] || LANGUAGES.hindi;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="history-item"
                    onClick={() => {
                      setText(item.source);
                      setTranslation(item.target);
                      setTargetLang(item.lang);
                      setTone(item.tone);
                      setError("");
                    }}
                  >
                    <div className="history-meta">
                      <span className={`lang-tag tag-${item.lang}`}>{itemLang.code}</span>
                      <span className="history-tone">{item.tone}</span>
                    </div>
                    <span className="history-en">{item.source}</span>
                    <span className="history-target" lang={itemLang.htmlLang}>
                      {item.target}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
