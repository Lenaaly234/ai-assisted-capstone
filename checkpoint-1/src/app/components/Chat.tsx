"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";

type FailureMode =
  | "normal"
  | "slow"
  | "midstream"
  | "rate-limit"
  | "server-error";

const examples = [
  "Help me make a 30-minute React study plan",
  "Explain active recall in simple terms",
  "How should I revise for an exam this week?",
];

const modeLabels: Record<FailureMode, string> = {
  normal: "Normal",
  slow: "Slow response",
  midstream: "Mid-stream failure",
  "rate-limit": "Rate limit (429)",
  "server-error": "Server error (500)",
};

export default function Chat() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<FailureMode>("normal");
  const [inputError, setInputError] = useState("");
  const [isRetrying, setIsRetrying] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    sendMessage,
    regenerate,
    status,
    error,
    clearError,
    stop,
  } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, status, error]);

  async function send(text: string) {
    const trimmed = text.trim();

    if (!trimmed) {
      setInputError("Enter a message before sending.");
      return;
    }

    setInputError("");

    if (error) {
      clearError();
    }

    setInput("");

    await sendMessage(
      {
        text: trimmed,
      },
      {
        body: {
          mode,
        },
      },
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) {
      return;
    }

    await send(input);
  }

  async function handleExample(example: string) {
    if (busy) {
      return;
    }

    await send(example);
  }

  async function retryFailedMessage() {
    if (isRetrying || busy) {
      return;
    }

    setIsRetrying(true);

    try {
      clearError();

      // Retry under normal conditions so the sabotage mode
      // does not intentionally fail a second time.
      setMode("normal");

      const lastMessage = messages.at(-1);

      if (lastMessage?.role === "assistant") {
        await regenerate({
          messageId: lastMessage.id,
          body: {
            mode: "normal",
          },
        });
      } else {
        // For failures such as HTTP 429/500, an assistant
        // message may never have been created. Resubmit the
        // existing conversation to answer the last user message.
        await sendMessage(undefined, {
          body: {
            mode: "normal",
          },
        });
      }
    } finally {
      setIsRetrying(false);
    }
  }

  function handleTextareaKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (!busy) {
        void send(input);
      }
    }
  }

  return (
    <main className="chat-shell">
      <header className="chat-header">
        <div>
          <p className="eyebrow">CHECKPOINT 1</p>
          <h1>AI Study Assistant</h1>
          <p className="header-copy">
            A resilient streaming chat playground with deliberately testable
            failure states.
          </p>
        </div>

        <div className="mode-control">
          <label htmlFor="failure-mode">Test mode</label>

          <select
            id="failure-mode"
            value={mode}
            disabled={busy}
            onChange={(event) =>
              setMode(event.target.value as FailureMode)
            }
          >
            {Object.entries(modeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <section
        className="conversation"
        aria-label="Conversation"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">
              ✦
            </div>

            <h2>What are you studying today?</h2>

            <p>
              Start with a question, or choose one of these examples.
            </p>

            <div className="example-list">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  disabled={busy}
                  onClick={() => void handleExample(example)}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="message-list">
            {messages.map((message) => (
              <article
                key={message.id}
                className={`message ${message.role}`}
              >
                <p className="message-label">
                  {message.role === "user" ? "You" : "Study Assistant"}
                </p>

                <div className="message-content">
                  {message.parts.map((part, index) => {
                    if (part.type !== "text") {
                      return null;
                    }

                    return (
                      <p key={`${message.id}-${index}`}>
                        {part.text}
                      </p>
                    );
                  })}
                </div>
              </article>
            ))}

            {status === "submitted" && (
              <div
                className="message assistant loading-message"
                aria-label="Assistant is preparing a response"
              >
                <p className="message-label">Study Assistant</p>

                <div className="skeleton-stack" aria-hidden="true">
                  <span className="skeleton skeleton-long" />
                  <span className="skeleton skeleton-medium" />
                  <span className="skeleton skeleton-short" />
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <section className="chat-error" role="alert">
            <div>
              <p className="error-kicker">Response interrupted</p>

              <h2>The assistant could not finish that message.</h2>

              <p>
                Your conversation is still here. Retry only the failed
                response rather than starting over.
              </p>
            </div>

            <button
              type="button"
              className="retry-button"
              disabled={isRetrying || busy}
              onClick={() => void retryFailedMessage()}
            >
              {isRetrying ? "Retrying…" : "Retry failed message"}
            </button>
          </section>
        )}

        <div ref={bottomRef} />
      </section>

      <div className="composer-wrap">
        <form className="composer" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="chat-input">
            Ask the study assistant
          </label>

          <textarea
            id="chat-input"
            rows={2}
            value={input}
            disabled={busy}
            aria-invalid={inputError ? "true" : "false"}
            aria-describedby={
              inputError ? "chat-input-error" : "chat-input-hint"
            }
            placeholder="Ask about a topic you're studying…"
            onChange={(event) => {
              setInput(event.target.value);

              if (inputError) {
                setInputError("");
              }
            }}
            onKeyDown={handleTextareaKeyDown}
          />

          <div className="composer-footer">
            <div>
              {inputError ? (
                <p
                  id="chat-input-error"
                  className="input-error"
                  role="alert"
                >
                  {inputError}
                </p>
              ) : (
                <p id="chat-input-hint" className="input-hint">
                  Enter to send · Shift + Enter for a new line
                </p>
              )}
            </div>

            <div className="composer-actions">
              {busy && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={stop}
                >
                  Stop
                </button>
              )}

              <button
                type="submit"
                className="send-button"
                disabled={busy}
              >
                {status === "submitted"
                  ? "Sending…"
                  : status === "streaming"
                    ? "Responding…"
                    : "Send"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}