/*
 * A tiny model for showing data as source code in the CodeEditor component.
 *
 * Instead of hand-writing highlighted code (which drifts from the real
 * content), files are generated from plain data: a value is serialized into
 * lines of typed tokens, and each token kind gets a colour in CSS. Strings
 * that are URLs carry an `href` so the editor can render them as links.
 */

export type TokenKind =
  | "keyword"
  | "name"
  | "property"
  | "string"
  | "number"
  | "punct"
  | "comment"
  | "heading"
  | "bullet"
  | "text";

export type Token = { kind: TokenKind; text: string; href?: string };

/** One line of code; `indent` is in levels (rendered as 2ch each). */
export type CodeLine = { indent: number; tokens: Token[] };

export type CodeFile = {
  name: string;
  /** Shown in the status bar, e.g. "TypeScript". */
  language: string;
  lines: CodeLine[];
};

const tok = (kind: TokenKind, text: string, href?: string): Token =>
  href ? { kind, text, href } : { kind, text };
const punct = (text: string) => tok("punct", text);
const line = (indent: number, tokens: Token[]): CodeLine => ({
  indent,
  tokens,
});

const URL_PATTERN = /^https?:\/\//;
/** Arrays of short scalars stay on one line up to this many characters. */
const INLINE_MAX = 56;

type Scalar = string | number | boolean | null;

const isScalar = (value: unknown): value is Scalar =>
  value === null || ["string", "number", "boolean"].includes(typeof value);

const scalarTokens = (value: Scalar): Token[] => {
  if (value === null) return [tok("keyword", "null")];
  if (typeof value === "string") {
    return [
      tok(
        "string",
        JSON.stringify(value),
        URL_PATTERN.test(value) ? value : undefined,
      ),
    ];
  }
  return [tok("number", String(value))];
};

/** `["React", "Vite"]` on one line, or null if it would be too long. */
const inlineArray = (items: unknown[]): Token[] | null => {
  if (!items.every(isScalar)) return null;
  const tokens = items.flatMap((item, i) => [
    ...(i > 0 ? [punct(", ")] : []),
    ...scalarTokens(item),
  ]);
  const length = tokens.reduce((sum, t) => sum + t.text.length, 2);
  return length <= INLINE_MAX ? tokens : null;
};

/**
 * Appends `value` to `lines`. `lead` is what precedes it on its first line
 * (e.g. a property key), `trail` what follows its last line (e.g. ",").
 */
const serialize = (
  value: unknown,
  indent: number,
  json: boolean,
  lines: CodeLine[],
  lead: Token[] = [],
  trail = "",
) => {
  const end = trail ? [punct(trail)] : [];

  if (isScalar(value)) {
    lines.push(line(indent, [...lead, ...scalarTokens(value), ...end]));
    return;
  }

  if (Array.isArray(value)) {
    const inline = inlineArray(value);
    if (inline) {
      lines.push(
        line(indent, [...lead, punct("["), ...inline, punct("]"), ...end]),
      );
      return;
    }
    lines.push(line(indent, [...lead, punct("[")]));
    value.forEach((item, i) => {
      const comma = !json || i < value.length - 1 ? "," : "";
      serialize(item, indent + 1, json, lines, [], comma);
    });
    lines.push(line(indent, [punct("]"), ...end]));
    return;
  }

  // Plain object; undefined fields are left out, as in JSON.stringify
  const entries = Object.entries(value as object).filter(
    ([, v]) => v !== undefined,
  );
  lines.push(line(indent, [...lead, punct("{")]));
  entries.forEach(([key, v], i) => {
    const keyToken = json
      ? tok("property", JSON.stringify(key))
      : tok("property", key);
    const comma = !json || i < entries.length - 1 ? "," : "";
    serialize(v, indent + 1, json, lines, [keyToken, punct(": ")], comma);
  });
  lines.push(line(indent, [punct("}"), ...end]));
};

const blank = (): CodeLine => line(0, []);

/** A TypeScript module of `export const name = value;` declarations. */
export const typescriptFile = (
  name: string,
  exports: { name: string; value: unknown }[],
  comment?: string,
): CodeFile => {
  const lines: CodeLine[] = [];
  if (comment) lines.push(line(0, [tok("comment", `// ${comment}`)]), blank());
  exports.forEach((entry, i) => {
    if (i > 0) lines.push(blank());
    const lead = [
      tok("keyword", "export const "),
      tok("name", entry.name),
      punct(" = "),
    ];
    serialize(entry.value, 0, false, lines, lead, ";");
  });
  return { name, language: "TypeScript", lines };
};

/** A JSON document. */
export const jsonFile = (name: string, value: unknown): CodeFile => {
  const lines: CodeLine[] = [];
  serialize(value, 0, true, lines);
  return { name, language: "JSON", lines };
};

export type MarkdownBlock =
  | { type: "h1" | "h2" | "quote" | "p"; text: string }
  | { type: "list"; items: string[] };

/** A Markdown document, with a blank line between blocks. */
export const markdownFile = (
  name: string,
  blocks: MarkdownBlock[],
): CodeFile => {
  const lines: CodeLine[] = [];
  blocks.forEach((block, i) => {
    if (i > 0) lines.push(blank());
    switch (block.type) {
      case "h1":
        lines.push(line(0, [tok("heading", `# ${block.text}`)]));
        break;
      case "h2":
        lines.push(line(0, [tok("heading", `## ${block.text}`)]));
        break;
      case "quote":
        lines.push(line(0, [tok("comment", `> ${block.text}`)]));
        break;
      case "p":
        lines.push(line(0, [tok("text", block.text)]));
        break;
      case "list":
        block.items.forEach((item) =>
          lines.push(line(0, [tok("bullet", "- "), tok("text", item)])),
        );
        break;
    }
  });
  return { name, language: "Markdown", lines };
};
