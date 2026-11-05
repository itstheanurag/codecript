import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Loader2, RotateCcw } from "lucide-react";
import CodeBlock from "./CodeBlock";

interface RunnableJsProps {
  code: string;
  language?: string;
}

interface OutputEntry {
  level: "log" | "info" | "warn" | "error";
  text: string;
}

const RUN_TIMEOUT_MS = 5000;

/**
 * Runs in an isolated Web Worker: no DOM access, no globals leaking into the
 * page. User code gets a small console shim, and the worker is terminated if
 * it runs longer than RUN_TIMEOUT_MS (or loops forever).
 */
const WORKER_SOURCE = `
const format = (value) => {
  if (typeof value === "string") return value;
  if (typeof value === "undefined") return "undefined";
  if (typeof value === "function") return "[Function " + (value.name || "anonymous") + "]";
  if (value instanceof Error) return value.name + ": " + value.message;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
};

const send = (level, args) => {
  self.postMessage({ type: "log", level: level, text: args.map(format).join(" ") });
};

const sandboxConsole = {
  log: (...args) => send("log", args),
  info: (...args) => send("info", args),
  warn: (...args) => send("warn", args),
  error: (...args) => send("error", args),
  debug: (...args) => send("log", args),
};

const errorText = (error) =>
  error && error.stack ? String(error.stack) : String(error);

// The snippet's async body resolves before timers it scheduled have run. If we
// posted "done" immediately the page would terminate the worker and the timer
// callbacks — often the only place a snippet logs — would never execute. Track
// pending timeouts and only finish once the body and every timer have settled.
const nativeSetTimeout = self.setTimeout.bind(self);
const nativeClearTimeout = self.clearTimeout.bind(self);
const pendingTimeouts = new Set();
let bodyFinished = false;
let finished = false;

const fail = (error) => {
  if (finished) return;
  finished = true;
  self.postMessage({ type: "error", text: errorText(error) });
};

const maybeFinish = () => {
  if (!bodyFinished || finished || pendingTimeouts.size > 0) return;
  finished = true;
  self.postMessage({ type: "done" });
};

self.setTimeout = (callback, delay, ...args) => {
  const id = nativeSetTimeout(() => {
    pendingTimeouts.delete(id);
    try {
      if (typeof callback === "function") {
        callback(...args);
      } else if (typeof callback === "string") {
        new Function(callback)();
      }
    } catch (error) {
      pendingTimeouts.clear();
      fail(error);
      return;
    }
    maybeFinish();
  }, delay);
  pendingTimeouts.add(id);
  return id;
};

self.clearTimeout = (id) => {
  pendingTimeouts.delete(id);
  nativeClearTimeout(id);
  maybeFinish();
};

self.onmessage = async (event) => {
  const code = event.data && typeof event.data.code === "string" ? event.data.code : "";
  try {
    // The async wrapper allows top-level await inside the snippet.
    const run = new Function(
      "console",
      '"use strict"; return (async () => {\\n' + code + '\\n})();'
    );
    await run(sandboxConsole);
    bodyFinished = true;
    maybeFinish();
  } catch (error) {
    fail(error);
  }
};
`;

const LEVEL_CLASS: Record<OutputEntry["level"], string> = {
  log: "text-ink-secondary",
  info: "text-blue-700",
  warn: "text-amber-800",
  error: "text-red-700",
};

const RunnableJs = ({ code, language = "javascript" }: RunnableJsProps) => {
  const [entries, setEntries] = useState<OutputEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const urlRef = useRef<string | null>(null);

  const stop = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    workerRef.current?.terminate();
    workerRef.current = null;
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  useEffect(() => stop, [stop]);

  const run = useCallback(() => {
    stop();
    setEntries([]);
    setError(null);
    setRunning(true);

    const blob = new Blob([WORKER_SOURCE], { type: "text/javascript" });
    const url = URL.createObjectURL(blob);
    urlRef.current = url;

    const worker = new Worker(url);
    workerRef.current = worker;

    const finish = () => {
      setRunning(false);
      stop();
    };

    worker.onmessage = (event: MessageEvent) => {
      const message = event.data as
        | { type: "log"; level: OutputEntry["level"]; text: string }
        | { type: "done" }
        | { type: "error"; text: string };

      if (message.type === "log") {
        setEntries((prev) => [...prev, { level: message.level, text: message.text }]);
      } else if (message.type === "error") {
        setError(message.text);
        finish();
      } else if (message.type === "done") {
        finish();
      }
    };

    worker.onerror = (event) => {
      setError(event.message || "The snippet failed to run.");
      finish();
    };

    timeoutRef.current = window.setTimeout(() => {
      setError(
        `Execution stopped after ${RUN_TIMEOUT_MS / 1000} seconds. Check for an infinite loop or a promise that never settles.`,
      );
      finish();
    }, RUN_TIMEOUT_MS);

    worker.postMessage({ code });
  }, [code, stop]);

  const clear = () => {
    stop();
    setRunning(false);
    setEntries([]);
    setError(null);
  };

  const hasOutput = entries.length > 0 || error !== null;

  return (
    <div className="my-6 rounded-lg border border-paper-300/80 bg-paper-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-300/80 bg-paper-200/60 px-3 py-1.5">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
          {language} · runnable
        </span>
        <div className="flex items-center gap-1.5">
          {hasOutput || running ? (
            <button
              type="button"
              onClick={clear}
              className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold font-sans text-ink-muted transition-colors hover:bg-paper-300/60 hover:text-ink"
              aria-label="Clear output"
            >
              <RotateCcw size={12} />
              Clear
            </button>
          ) : null}
          <button
            type="button"
            onClick={run}
            disabled={running}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-ink px-2.5 py-1 text-[11px] font-semibold font-sans text-paper-50 transition-colors hover:bg-accent disabled:cursor-wait disabled:opacity-70"
          >
            {running ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Play size={12} />
            )}
            {running ? "Running" : "Run"}
          </button>
        </div>
      </div>

      <div className="[&>div]:my-0 [&>div]:rounded-none [&>div]:border-0">
        <CodeBlock code={code} language={language} />
      </div>

      {(running || hasOutput) && (
        <div
          className="border-t border-paper-300/80 bg-paper-50/60 p-3"
          aria-live="polite"
        >
          {running && entries.length === 0 && !error && (
            <p className="font-sans text-xs text-ink-muted">Running snippet…</p>
          )}

          {entries.length > 0 && (
            <div className="space-y-1">
              {entries.map((entry, index) => (
                <pre
                  key={index}
                  className={`whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed ${LEVEL_CLASS[entry.level]}`}
                >
                  {entry.text}
                </pre>
              ))}
            </div>
          )}

          {error && (
            <pre className="mt-1 whitespace-pre-wrap break-words rounded-md border-l-2 border-red-600 bg-red-50/50 px-3 py-2 font-mono text-[12px] leading-relaxed text-red-700">
              {error}
            </pre>
          )}

          {!running && !error && entries.length === 0 && (
            <p className="font-sans text-xs text-ink-muted">
              Ran successfully with no console output.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default RunnableJs;
