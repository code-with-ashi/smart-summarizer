// src/App.jsx
import { useState, useRef, useEffect } from "react";

const MODES = [
  { id: "bullets", label: "Key Points", icon: "◆", desc: "Concise bullet breakdown" },
  { id: "tldr", label: "TL;DR", icon: "⚡", desc: "One paragraph essence" },
  { id: "eli5", label: "ELI5", icon: "🧸", desc: "Explain like I'm 5" },
  { id: "academic", label: "Academic", icon: "📐", desc: "Formal structured analysis" },
  { id: "tweet", label: "Tweet", icon: "✦", desc: "280-char social post" },
];

const LENGTHS = ["Short", "Medium", "Detailed"];

function AnimatedText({ text }) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 8);
    return () => clearInterval(interval);
  }, [text]);
  return <span>{displayed}</span>;
}

export default function App() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("bullets");
  const [length, setLength] = useState("Medium");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [wordCount, setWordCount] = useState(0);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    setWordCount(input.trim() ? input.trim().split(/\s+/).length : 0);
  }, [input]);

  const summarize = async () => {
    if (!input.trim() || wordCount < 10) {
      setError("Please enter at least 10 words to summarize.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // ✅ Calling OUR backend proxy, not Anthropic directly
      // API key is safe on the server side
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input, mode, length }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Something went wrong.");

      setResult(data.result);
      setHistory((prev) => [
        {
          input: input.slice(0, 80) + (input.length > 80 ? "…" : ""),
          result: data.result,
          mode,
          length,
          time: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 4),
      ]);
    } catch (e) {
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setInput("");
    setResult(null);
    setError(null);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      fontFamily: "'DM Mono', 'Courier New', monospace",
      color: "#e8e0d4",
      position: "relative",
      overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Playfair+Display:wght@400;700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a0a0f; }
        ::-webkit-scrollbar-thumb { background: #3a3530; border-radius: 2px; }
        .grid-bg {
          position: fixed; inset: 0; pointer-events: none;
          background-image: linear-gradient(rgba(255,200,100,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,200,100,0.03) 1px, transparent 1px);
          background-size: 48px 48px;
        }
        .mode-btn {
          border: 1px solid #2a2520; background: transparent; color: #8a8070;
          cursor: pointer; padding: 10px 16px; border-radius: 6px;
          font-family: 'DM Mono', monospace; font-size: 12px; transition: all 0.2s;
          display: flex; align-items: center; gap: 6px;
        }
        .mode-btn:hover, .mode-btn.active { border-color: #c8a96e; color: #c8a96e; background: rgba(200,169,110,0.1); }
        .len-btn {
          border: 1px solid #2a2520; background: transparent; color: #8a8070;
          cursor: pointer; padding: 6px 14px; border-radius: 4px;
          font-family: 'DM Mono', monospace; font-size: 11px; transition: all 0.2s;
        }
        .len-btn:hover { border-color: #c8a96e; color: #c8a96e; }
        .len-btn.active { border-color: #c8a96e; color: #0a0a0f; background: #c8a96e; }
        .main-btn {
          background: #c8a96e; color: #0a0a0f; border: none; padding: 14px 32px;
          font-family: 'DM Mono', monospace; font-size: 13px; font-weight: 500;
          letter-spacing: 0.1em; border-radius: 6px; cursor: pointer; transition: all 0.2s; text-transform: uppercase;
        }
        .main-btn:hover:not(:disabled) { background: #d9be85; transform: translateY(-1px); }
        .main-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .clear-btn {
          background: transparent; color: #5a5048; border: 1px solid #2a2520;
          padding: 14px 20px; font-family: 'DM Mono', monospace; font-size: 12px;
          border-radius: 6px; cursor: pointer; transition: all 0.2s;
        }
        .clear-btn:hover { color: #8a8070; border-color: #3a3530; }
        .copy-btn {
          background: transparent; color: #8a8070; border: 1px solid #2a2520;
          padding: 8px 16px; font-family: 'DM Mono', monospace; font-size: 11px;
          border-radius: 4px; cursor: pointer; transition: all 0.2s;
        }
        .copy-btn:hover { border-color: #c8a96e; color: #c8a96e; }
        textarea {
          width: 100%; background: transparent; border: none; outline: none;
          color: #e8e0d4; font-family: 'DM Mono', monospace; font-size: 14px;
          line-height: 1.8; resize: none; min-height: 180px;
        }
        textarea::placeholder { color: #3a3530; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .fade-in { animation: fadeIn 0.4s ease forwards; }
        .spinner { display:inline-block; width:16px; height:16px; border:2px solid #3a3530; border-top-color:#c8a96e; border-radius:50%; animation: spin 0.8s linear infinite; vertical-align: middle; margin-right: 8px; }
        @keyframes spin { to{transform:rotate(360deg)} }
        .history-item {
          padding: 12px 16px; border: 1px solid #1a1a1f; border-radius: 6px;
          cursor: pointer; transition: all 0.2s;
        }
        .history-item:hover { border-color: #3a3530; background: rgba(255,255,255,0.02); }
        .tag { display:inline-block; padding:2px 8px; border-radius:3px; font-size:10px; letter-spacing:0.08em; text-transform:uppercase; }
      `}</style>

      <div className="grid-bg" />

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "48px 24px", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={{ marginBottom: 48, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "#c8a96e", textTransform: "uppercase", marginBottom: 8 }}>
              ✦ AI-Powered
            </div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 900, lineHeight: 1.05, color: "#f0e8d8", letterSpacing: "-0.02em" }}>
              Smart<br />Summarizer
            </h1>
            <p style={{ marginTop: 12, color: "#5a5048", fontSize: 13, lineHeight: 1.6 }}>
              Paste any text. Get instant intelligence.
            </p>
          </div>
          <button className="copy-btn" onClick={() => setShowHistory(!showHistory)} style={{ marginTop: 8 }}>
            {showHistory ? "← Back" : `History (${history.length})`}
          </button>
        </div>

        {showHistory ? (
          <div className="fade-in">
            <div style={{ fontSize: 11, color: "#5a5048", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>Recent Summaries</div>
            {history.length === 0 && <div style={{ color: "#3a3530", fontSize: 13, padding: "32px 0", textAlign: "center" }}>No history yet.</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {history.map((h, i) => (
                <div key={i} className="history-item" onClick={() => { setResult(h.result); setMode(h.mode); setShowHistory(false); }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 11, color: "#5a5048" }}>{h.time}</span>
                    <div style={{ display: "flex", gap: 6 }}>
                      <span className="tag" style={{ background: "rgba(200,169,110,0.1)", color: "#c8a96e" }}>{h.mode}</span>
                      <span className="tag" style={{ background: "rgba(255,255,255,0.03)", color: "#5a5048" }}>{h.length}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: "#8a8070" }}>{h.input}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Mode selector */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 10, color: "#5a5048", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 12 }}>Summary Style</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {MODES.map((m) => (
                  <button key={m.id} className={`mode-btn ${mode === m.id ? "active" : ""}`} onClick={() => setMode(m.id)}>
                    <span>{m.icon}</span><span>{m.label}</span>
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: "#4a4038" }}>{MODES.find((m) => m.id === mode)?.desc}</div>
            </div>

            {/* Length */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 10, color: "#5a5048", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 10 }}>Length</div>
              <div style={{ display: "flex", gap: 8 }}>
                {LENGTHS.map((l) => (
                  <button key={l} className={`len-btn ${length === l ? "active" : ""}`} onClick={() => setLength(l)}>{l}</button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div style={{ border: "1px solid #2a2520", borderRadius: 8, padding: "20px 24px", marginBottom: 16, background: "rgba(255,255,255,0.015)" }}>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={"Paste your article, essay, document, or any text here…\n\nSupports any length — news articles, research papers, meeting notes, and more."}
                rows={8}
              />
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid #1a1a1f", marginTop: 8 }}>
                <span style={{ fontSize: 11, color: wordCount < 10 ? "#4a4038" : "#c8a96e" }}>
                  {wordCount} words {wordCount < 10 && wordCount > 0 ? "— need at least 10" : ""}
                </span>
              </div>
            </div>

            {error && (
              <div style={{ color: "#e07070", fontSize: 12, marginBottom: 16, padding: "10px 14px", background: "rgba(224,112,112,0.08)", borderRadius: 6, border: "1px solid rgba(224,112,112,0.2)" }}>
                ⚠ {error}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginBottom: 40 }}>
              <button className="main-btn" onClick={summarize} disabled={loading || !input.trim()}>
                {loading ? <><span className="spinner" />Analyzing…</> : "✦ Summarize"}
              </button>
              {(input || result) && <button className="clear-btn" onClick={clearAll}>Clear</button>}
            </div>

            {result && (
              <div className="fade-in">
                <div style={{ border: "1px solid #2a2520", borderRadius: 8, overflow: "hidden", background: "rgba(200,169,110,0.03)" }}>
                  <div style={{ padding: "14px 20px", borderBottom: "1px solid #2a2520", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(200,169,110,0.05)" }}>
                    <span style={{ fontSize: 11, color: "#c8a96e", letterSpacing: "0.15em", textTransform: "uppercase" }}>
                      {MODES.find((m) => m.id === mode)?.icon} {MODES.find((m) => m.id === mode)?.label}
                    </span>
                    <button className="copy-btn" onClick={copyResult}>{copied ? "✓ Copied!" : "Copy"}</button>
                  </div>
                  <div style={{ padding: "24px", lineHeight: 1.9, fontSize: 14, color: "#d8d0c4", whiteSpace: "pre-wrap" }}>
                    <AnimatedText text={result} />
                  </div>
                </div>
                <div style={{ marginTop: 12, display: "flex", gap: 20, fontSize: 11, color: "#4a4038" }}>
                  <span>Input: {wordCount} words</span>
                  <span>Output: {result.trim().split(/\s+/).length} words</span>
                  <span>Reduction: {Math.round((1 - result.trim().split(/\s+/).length / wordCount) * 100)}%</span>
                </div>
              </div>
            )}
          </>
        )}

        <div style={{ marginTop: 64, paddingTop: 24, borderTop: "1px solid #1a1a1f", display: "flex", justifyContent: "space-between", fontSize: 10, color: "#3a3530", letterSpacing: "0.1em" }}>
          <span>SMART SUMMARIZER</span>
          <span>POWERED BY CLAUDE</span>
        </div>
      </div>
    </div>
  );
}
