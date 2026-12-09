export interface Finding {
  file: string;
  line: number;
  rule: string;
  message: string;
}

export interface Rule {
  id: string;
  /** Which files the rule reads, by repository path. */
  applies: (path: string) => boolean;
  check: (path: string, text: string) => Finding[];
}

const TEXT = /\.(md|mdx|ts|tsx|js|mjs|json|jsonc|css|html|txt|ya?ml)$/;

function eachLine(path: string, text: string, rule: string, test: (line: string) => string | null): Finding[] {
  return text.split("\n").flatMap((line, i) => {
    const message = test(line);
    return message ? [{ file: path, line: i + 1, rule, message }] : [];
  });
}

/** A skin's description sits under its title and must stay on one line at laptop widths. */
export const DESCRIPTION_MAX = 80;

const LONG_DASH = new RegExp("[\\u2013\\u2014]");

const RAW_COLOUR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\(/;
const PALETTE_CLASS =
  /\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|shadow|decoration|caret|accent|divide|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/;

/**
 * What only runs in the browser: hooks, Base UI, Motion, React DOM, event handlers, context and the page itself.
 * A skin that uses any of it must say so, or importing it into a React Server Component (Next.js) fails.
 */
const CLIENT_ONLY =
  /\buse(?:[A-Z]\w*)?[(<]|from\s+["'](?:@base-ui\/react|motion|react-dom)[/"']|\bon[A-Z]\w*=\{|\bcreateContext\s*[(<]|\b(?:window|document)\./;
const USE_CLIENT = /^\s*["']use client["'];?\s*$/;
/** Code without its comments: a word in a comment neither asks for the directive nor stands in for it. */
const withoutComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");

const BINARY = /\.(png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|mp4|webm)$/;
const SECRET_FILE = /(^|\/)(\.env(\.[^/]*)?|\.dev\.vars(\.[^/]*)?|[^/]+\.(pem|key|p12|pfx))$/;
const SECRETS: [RegExp, string][] = [
  [/\bCLOUDFLARE_API_(?:KEY|TOKEN)\s*[=:]\s*["']?[A-Za-z0-9_-]{20,}/, "Cloudflare credential"],
  [/(?:^|[^0-9a-f])[0-9a-f]{37}(?:[^0-9a-f]|$)/, "Cloudflare key"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/\b(?:ghp|gho|ghs|ghu|github_pat)_[A-Za-z0-9_]{20,}/, "GitHub token"],
  [/\bAKIA[0-9A-Z]{16}\b/, "AWS access key"],
  [/\bsk_live_[A-Za-z0-9]{16,}/, "live secret key"],
];

export const rules: Rule[] = [
  {
    id: "no-secret-files",
    applies: (p) => SECRET_FILE.test(p),
    check: (p) => [{ file: p, line: 1, rule: "no-secret-files", message: "Credential files stay out of the repository." }],
  },
  {
    id: "no-secrets",
    applies: (p) => !BINARY.test(p),
    check: (p, t) =>
      eachLine(p, t, "no-secrets", (l) => {
        const hit = SECRETS.find(([re]) => re.test(l));
        return hit ? `Looks like a ${hit[1]}. Keep secrets out of the repository.` : null;
      }),
  },
  {
    id: "no-long-dash",
    applies: (p) => TEXT.test(p),
    check: (p, t) => eachLine(p, t, "no-long-dash", (l) => (LONG_DASH.test(l) ? "Use a comma, a colon, a full stop or brackets." : null)),
  },
  {
    id: "colour-from-tokens",
    applies: (p) => p.startsWith("registry/") && /\.(tsx|ts|css)$/.test(p),
    check: (p, t) =>
      eachLine(p, t, "colour-from-tokens", (l) => {
        if (RAW_COLOUR.test(l)) return "Colours come from tokens, not raw values.";
        if (PALETTE_CLASS.test(l)) return "Colours come from tokens, not built-in palette classes.";
        return null;
      }),
  },
  {
    id: "skin-imports",
    applies: (p) => p.startsWith("registry/") && /\.tsx?$/.test(p),
    check: (p, t) =>
      eachLine(p, t, "skin-imports", (l) =>
        /from\s+["'](?:react-router|@react-router\/|~\/|@skins\/site|\.\.\/)/.test(l) ? "A skin imports nothing from the site, the router or other skins." : null,
      ),
  },
  {
    id: "use-client",
    applies: (p) => /^registry\/[^/]+\/[^/]+\/[^/]+\.tsx$/.test(p),
    check: (p, t) => {
      const code = withoutComments(t);
      const first = code.split("\n").find((l) => l.trim() !== "") ?? "";
      if (USE_CLIENT.test(first) || !CLIENT_ONLY.test(code)) return [];
      return [{ file: p, line: 1, rule: "use-client", message: 'This skin runs in the browser. Start the file with "use client";' }];
    },
  },
  {
    id: "description-one-line",
    applies: (p) => /^registry\/[^/]+\/[^/]+\/meta\.json$/.test(p),
    check: (p, t) =>
      eachLine(p, t, "description-one-line", (l) => {
        const m = /^\s*"description":\s*"((?:[^"\\]|\\.)*)"/.exec(l);
        if (!m) return null;
        const text = JSON.parse(`"${m[1]}"`) as string;
        if (text.length > DESCRIPTION_MAX) return `Keep the description to ${DESCRIPTION_MAX} characters so it fits one line (now ${text.length}).`;
        if (!/[.!?]$/.test(text)) return "End the description with a full stop.";
        return null;
      }),
  },
];
