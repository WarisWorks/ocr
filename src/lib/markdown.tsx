import { Fragment, type ReactNode } from "react";

/**
 * A deliberately small Markdown renderer for OCR output.
 *
 * Mistral returns Markdown, and the useful part of that is structure —
 * headings, lists, tables, emphasis. Rendering it with React elements (never
 * `dangerouslySetInnerHTML`) keeps extracted text from becoming an injection
 * vector, at the cost of not supporting the long tail of the spec.
 */

const SAFE_PROTOCOL = /^(https?:|mailto:)/i;

/** Figures cut out of the page by the OCR model, by the id the Markdown uses. */
export type ImageMap = Record<string, string>;

const SAFE_IMAGE = /^data:image\/(png|jpe?g|webp|gif);base64,/i;

/** Splits inline markup into React nodes: `code`, **bold**, *italic*, ~~strike~~, links, figures. */
function renderInline(text: string, keyPrefix: string, images: ImageMap = {}): ReactNode[] {
  const pattern =
    /(!\[[^\]]*\]\([^)\s]+\))|(`[^`]+`)|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*\n]+\*)|(~~[^~]+~~)|(\[[^\]]*\]\([^)\s]+\))/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    const key = `${keyPrefix}-i${i++}`;

    if (token.startsWith("![")) {
      // Only figures this result produced are shown — never a remote URL
      // from the extracted text, which could be used to track the reader.
      const split = token.indexOf("](");
      const alt = token.slice(2, split);
      const src = images[token.slice(split + 2, -1)];
      nodes.push(
        src && SAFE_IMAGE.test(src) ? (
          <img
            key={key}
            src={src}
            alt={alt}
            loading="lazy"
            className="my-2 max-h-80 rounded-lg border object-contain"
          />
        ) : (
          <Fragment key={key} />
        ),
      );
    } else if (token.startsWith("`")) {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("**") || token.startsWith("__")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("~~")) {
      nodes.push(<del key={key}>{token.slice(2, -2)}</del>);
    } else if (token.startsWith("*")) {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else {
      const split = token.indexOf("](");
      const label = token.slice(1, split);
      const href = token.slice(split + 2, -1);
      nodes.push(
        SAFE_PROTOCOL.test(href) ? (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-primary underline underline-offset-2"
          >
            {label || href}
          </a>
        ) : (
          <Fragment key={key}>{label || href}</Fragment>
        ),
      );
    }
    last = match.index + token.length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function splitTableRow(line: string): string[] {
  return line
    .replace(/^\s*\|/, "")
    .replace(/\|\s*$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

const isTableDivider = (line: string) =>
  /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(line) && line.includes("-");

/** Renders a Markdown string as React elements. Unknown syntax degrades to text. */
export function renderMarkdown(source: string, images: ImageMap = {}): ReactNode[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let key = 0;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const text = paragraph.join(" ");
    blocks.push(<p key={`p${key++}`}>{renderInline(text, `p${key}`, images)}</p>);
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (!line.trim()) {
      flushParagraph();
      continue;
    }

    // Fenced code block
    if (line.trimStart().startsWith("```")) {
      flushParagraph();
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) body.push(lines[i++]);
      blocks.push(
        <pre
          key={`code${key++}`}
          className="overflow-x-auto rounded-xl border bg-muted/60 p-3 text-xs"
        >
          <code>{body.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // Horizontal rule
    if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
      flushParagraph();
      blocks.push(<hr key={`hr${key++}`} />);
      continue;
    }

    // Heading
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flushParagraph();
      const level = Math.min(heading[1].length, 3);
      const Tag = (["h1", "h2", "h3"] as const)[level - 1];
      blocks.push(<Tag key={`h${key++}`}>{renderInline(heading[2], `h${key}`, images)}</Tag>);
      continue;
    }

    // Table — a header row followed by a |---|---| divider
    if (line.includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      flushParagraph();
      const header = splitTableRow(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      i--;
      blocks.push(
        <div key={`table${key++}`} className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                {header.map((cell, c) => (
                  <th key={c}>{renderInline(cell, `th${key}-${c}`, images)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>{renderInline(cell, `td${key}-${r}-${c}`, images)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // List — consume every consecutive item of the same kind
    const listItem = /^\s*(?:([-*+])|(\d+)[.)])\s+(.*)$/.exec(line);
    if (listItem) {
      flushParagraph();
      const ordered = !listItem[1];
      const items: string[] = [];
      while (i < lines.length) {
        const next = /^\s*(?:([-*+])|(\d+)[.)])\s+(.*)$/.exec(lines[i]);
        const nextIsOrdered = next ? !next[1] : null;
        if (!next || nextIsOrdered !== ordered) break;
        items.push(next[3]);
        i++;
      }
      i--;
      const Tag = ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={`list${key++}`}>
          {items.map((item, index) => (
            <li key={index}>{renderInline(item, `li${key}-${index}`, images)}</li>
          ))}
        </Tag>,
      );
      continue;
    }

    paragraph.push(line.trim());
  }

  flushParagraph();
  return blocks;
}

/** Word / line / reading-time counts shown under the result panel. */
export function textStats(text: string) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  // CJK text has no spaces, so fall back to counting characters for a
  // reading-time estimate that isn't wildly wrong.
  const cjk = (trimmed.match(/[぀-ヿ㐀-鿿가-힯]/g) ?? []).length;
  const effectiveWords = cjk > words ? Math.round(cjk / 2.5) : words;
  return {
    characters: text.length,
    words,
    lines: trimmed ? trimmed.split(/\n/).length : 0,
    minutes: Math.max(1, Math.round(effectiveWords / 200)),
  };
}
