import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/utils";
import type { CodeFile, Token } from "../lib/code";
import "../styles/CodeEditor.css";

/*
 * A read-only, IDE-style viewer for a set of generated code files
 * (see src/lib/code.ts).
 *
 * - Files open as tabs (an accessible tablist: arrow keys, Home and End
 *   move between them). From md up an explorer sidebar mirrors the tabs.
 * - Lines soft-wrap with their indentation kept, so nothing scrolls
 *   sideways on phones.
 * - Switching files replays a short, staggered line fade (CSS only, and
 *   off under reduced motion).
 */

type CodeEditorProps = {
  files: CodeFile[];
  /** Window title, e.g. a path. */
  title: string;
  /** Folder name shown in the explorer and breadcrumb. */
  folder: string;
  className?: string;
};

/** Small coloured badge per language, like an editor's file icons. */
const FILE_ICON: Record<string, { label: string; className: string }> = {
  Markdown: { label: "M↓", className: "text-sky-300" },
  TypeScript: { label: "TS", className: "text-[#3b82f6]" },
  JSON: { label: "{}", className: "text-amber-300" },
};

const FileIcon = ({ language }: { language: string }) => {
  const icon = FILE_ICON[language] ?? {
    label: "•",
    className: "text-white/50",
  };
  return (
    <span
      aria-hidden="true"
      className={cn(
        "w-5 shrink-0 text-center text-[10px] font-bold",
        icon.className,
      )}
    >
      {icon.label}
    </span>
  );
};

const TokenSpan = ({ token }: { token: Token }) =>
  token.href ? (
    <a
      href={token.href}
      target="_blank"
      rel="noreferrer"
      className={`code-token--${token.kind} code-token--link`}
    >
      {token.text}
    </a>
  ) : (
    <span className={`code-token--${token.kind}`}>{token.text}</span>
  );

/** Lines past this index all share the last delay, so long files settle fast. */
const MAX_STAGGER = 40;

const CodeEditor = ({ files, title, folder, className }: CodeEditorProps) => {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const file = files[active];
  const panelId = `${id}-panel`;
  const tabId = (i: number) => `${id}-tab-${i}`;

  const select = (i: number, focus = false) => {
    setActive(i);
    if (focus) tabRefs.current[i]?.focus();
  };

  // Roving focus across the tabs, as the WAI-ARIA tabs pattern expects
  const onTabKey = (event: KeyboardEvent) => {
    const last = files.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next, true);
  };

  return (
    <div
      className={cn(
        "code-editor overflow-hidden rounded-xl border border-white/10 bg-[#0c0c0d] font-mono text-left shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)]",
        className,
      )}
    >
      {/* Title bar */}
      <div className="relative flex h-10 items-center border-b border-white/10 bg-white/[0.03] px-4">
        <div aria-hidden="true" className="flex gap-2">
          <span className="size-3 rounded-full bg-accent-color" />
          <span className="size-3 rounded-full bg-white/15" />
          <span className="size-3 rounded-full bg-white/15" />
        </div>
        <p className="absolute inset-x-20 truncate text-center text-[11px] text-white/45">
          {title}
        </p>
      </div>

      <div className="grid md:grid-cols-[12.5rem_1fr] lg:grid-cols-[13rem_1fr]">
        {/* Explorer (tablet and up) */}
        <nav
          aria-label="Files"
          className="hidden border-r border-white/10 bg-white/[0.015] py-3 md:block"
        >
          <p className="px-4 pb-2 text-[10px] uppercase tracking-[0.2em] text-white/35">
            Explorer
          </p>
          <p className="flex items-center gap-1.5 px-4 py-1 text-xs text-white/70">
            <span aria-hidden="true" className="text-white/40">
              ▾
            </span>
            {folder}
          </p>
          <ul>
            {files.map((f, i) => (
              <li key={f.name}>
                <button
                  type="button"
                  onClick={() => select(i)}
                  aria-current={i === active ? "true" : undefined}
                  tabIndex={-1}
                  className={cn(
                    "flex w-full items-center gap-1.5 py-1 pr-3 pl-7 text-left text-xs transition-colors",
                    i === active
                      ? "bg-accent-color/10 text-white"
                      : "text-white/55 hover:bg-white/5 hover:text-white/85",
                  )}
                >
                  <FileIcon language={f.language} />
                  <span className="truncate">{f.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Open files"
            onKeyDown={onTabKey}
            className="flex overflow-x-auto border-b border-white/10 [scrollbar-width:none]"
          >
            {files.map((f, i) => (
              <button
                key={f.name}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={tabId(i)}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={panelId}
                tabIndex={i === active ? 0 : -1}
                onClick={() => select(i)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 border-t-2 border-r border-r-white/10 px-3.5 py-2.5 text-xs whitespace-nowrap transition-colors focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-accent-color",
                  i === active
                    ? "border-t-accent-color bg-[#0c0c0d] text-white"
                    : "border-t-transparent bg-white/[0.03] text-white/50 hover:text-white/80",
                )}
              >
                <FileIcon language={f.language} />
                {f.name}
              </button>
            ))}
          </div>

          {/* Breadcrumb */}
          <p className="px-4 pt-3 text-[11px] text-white/35">
            {folder} <span aria-hidden="true">›</span> {file.name}
          </p>

          {/* Code */}
          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId(active)}
            tabIndex={0}
            className="py-3 pr-4 text-[12px] leading-6 focus-visible:outline-none md:text-[13px]"
          >
            <ol key={file.name} className="code-editor__lines">
              {file.lines.map((l, i) => (
                <li
                  key={i}
                  className="code-editor__line flex"
                  style={
                    { "--i": Math.min(i, MAX_STAGGER) } as React.CSSProperties
                  }
                >
                  <span
                    aria-hidden="true"
                    className="w-10 shrink-0 pr-4 text-right text-white/20 select-none md:w-12"
                  >
                    {i + 1}
                  </span>
                  <span
                    className="min-w-0 flex-1 break-words whitespace-pre-wrap"
                    style={{ paddingLeft: `${l.indent * 2}ch` }}
                  >
                    {l.tokens.map((t, k) => (
                      <TokenSpan key={k} token={t} />
                    ))}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex items-center gap-4 bg-accent-color px-4 py-1 text-[10px] font-semibold text-black/80 md:text-[11px]">
        <span>⎇ main</span>
        <span className="ml-auto">{file.language}</span>
        <span>{file.lines.length} lines</span>
        <span className="hidden sm:inline">UTF-8</span>
      </div>
    </div>
  );
};

export default CodeEditor;
