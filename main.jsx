import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const suggestions = [
  "Explain fractions like I'm 12",
  "Explain photosynthesis",
  "Ask a question",
  "Explain neural networks"
];

function Icon({ name, size = 22, strokeWidth = 2 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  };

  const paths = {
    menu: <><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></>,
    plus: <><path d="M12 5v14"/><path d="M5 12h14"/></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></>,
    mic: <><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/><path d="M8 21h8"/></>,
    x: <><path d="M6 6l12 12"/><path d="M18 6 6 18"/></>,
    sparkle: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3Z"/></>,
    paperclip: <path d="m21.4 11.6-8.8 8.8a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function LearnexLogo({ small = false }) {
  return (
    <div className={`learnex-logo ${small ? "small" : ""}`} aria-label="LearNex AI logo">
      <svg viewBox="0 0 64 64" role="img" aria-hidden="true">
        <circle cx="32" cy="20" r="15" className="logo-top" />
        <circle cx="20" cy="41" r="15" className="logo-left" />
        <circle cx="44" cy="41" r="15" className="logo-right" />
      </svg>
    </div>
  );
}

function cleanAnswer(text) {
  if (!text) return "I couldn't generate a response. Please try again.";
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^\s*#{1,6}\s*/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const [previousInteractionId, setPreviousInteractionId] = useState(null);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  function clearChat() {
    recognitionRef.current?.stop();
    setListening(false);
    setMessages([]);
    setInput("");
    setAttachedFile(null);
    setPreviousInteractionId(null);
    setMenuOpen(false);
    inputRef.current?.focus();
  }

  function useSuggestion(text) {
    setInput(text);
    inputRef.current?.focus();
  }

  function toggleVoice() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported by this browser.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = /[\u0980-\u09FF]/.test(input) ? "bn-IN" : "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  }

  function chooseFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setAttachedFile(file.name);
    inputRef.current?.focus();
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage = { role: "user", content: text };
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          previousInteractionId
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");

      setPreviousInteractionId(data.interactionId || null);
      setMessages([
        ...nextMessages,
        { role: "assistant", content: cleanAnswer(data.text) }
      ]);
    } catch (error) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: `Sorry, something went wrong. ${error.message || "Please try again."}`
        }
      ]);
    } finally {
      setLoading(false);
      setAttachedFile(null);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  const hasMessages = messages.length > 0;

  return (
    <div className="app-shell">
      <div
        className={`drawer-overlay ${menuOpen ? "show" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />

      <aside className={`side-drawer ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <div className="drawer-head">
          <div className="drawer-brand">
            <LearnexLogo small />
            <div>
              <strong>LearNex AI</strong>
              <span>Educational assistant</span>
            </div>
          </div>
          <button className="drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <Icon name="x" size={23} />
          </button>
        </div>

        <div className="drawer-actions">
          <button onClick={clearChat}>
            <Icon name="plus" size={21} />
            <span>New session</span>
          </button>
          <button onClick={clearChat}>
            <span className="drawer-dot" />
            <span>Clear chat</span>
          </button>
        </div>

        <div className="drawer-note">
          <strong>LearNex AI</strong>
          <p>Learn with Mathematics, Science, Chemistry, Geography and History.</p>
        </div>
      </aside>

      <header className="topbar">
        <button
          className="icon-button menu-button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <Icon name="menu" size={25} />
        </button>

        <div className="brand">
          <LearnexLogo />
          <div className="brand-copy">
            <div className="brand-name">Learnex AI</div>
            <div className="brand-status"><span /> Educational assistant</div>
          </div>
        </div>

        <button className="clear-button" onClick={clearChat}>Clear</button>
      </header>

      <main className="main-content">
        {!hasMessages && (
          <section className="welcome">
            <div className="sparkle-box">
              <Icon name="sparkle" size={48} strokeWidth={1.7} />
            </div>
            <h1>What would you like to learn?</h1>
            <p>
              Ask a question and LearNex will respond in the language you use.
            </p>

            <div className="suggestions">
              {suggestions.map((item) => (
                <button
                  key={item}
                  className="suggestion"
                  onClick={() => useSuggestion(item)}
                >
                  <span>{item}</span>
                  <Icon name="plus" size={20} />
                </button>
              ))}
            </div>
          </section>
        )}

        <section className={`chat-area ${hasMessages ? "chat-area-active" : ""}`}>
          {!hasMessages && (
            <div className="assistant-intro">
              <LearnexLogo small />
              <div className="assistant-intro-content">
                <div className="assistant-name">Learnex AI</div>
                <div className="message-bubble">
                  Hello! I'm Learnex AI. Ask me anything you're studying, paste in
                  something confusing, or pick a starting point below to begin.
                </div>
              </div>
            </div>
          )}

          {hasMessages && (
            <div className="messages">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`message-row ${message.role}`}
                >
                  {message.role === "assistant" && <LearnexLogo small />}
                  <div className="message-bubble">{message.content}</div>
                </div>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <LearnexLogo small />
                  <div className="message-bubble typing">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </section>
      </main>

      <div className="composer-wrap">
        {attachedFile && (
          <div className="attachment-pill">
            <Icon name="paperclip" size={16} /> {attachedFile}
          </div>
        )}

        <div className="composer">
          <button
            className="composer-button plus-button"
            onClick={() => fileRef.current?.click()}
            aria-label="Add attachment"
          >
            <Icon name="plus" size={28} />
          </button>

          <input ref={fileRef} type="file" hidden onChange={chooseFile} />

          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question..."
            rows={1}
            aria-label="Message"
          />

          <button
            className={`composer-button voice-button ${listening ? "active" : ""}`}
            onClick={toggleVoice}
            aria-label="Voice input"
          >
            <Icon name="mic" size={24} />
          </button>

          <button
            className="composer-button send-button"
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            aria-label="Send message"
          >
            <Icon name="send" size={24} />
          </button>
        </div>

        <div className="composer-hint">
          Enter to send · Shift + Enter for a new line
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
