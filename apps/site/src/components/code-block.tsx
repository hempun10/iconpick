import { CheckIcon, CopyIcon, FileIcon, SparklesIcon, TerminalIcon } from "lucide-react";
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/* Highlighting: shiki with the themes the shadcn/ui docs use, loaded on first use. */

const highlighter = createHighlighterCore({
  themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
  langs: [import("shiki/langs/tsx.mjs"), import("shiki/langs/typescript.mjs"), import("shiki/langs/bash.mjs")],
  engine: createJavaScriptRegexEngine(),
});

async function highlight(code: string, lang: string, numbered: boolean) {
  return (await highlighter).codeToHtml(code, {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
    transformers: [
      {
        pre(node) {
          node.properties.class = preClass(numbered);
          delete node.properties.style;
          delete node.properties.tabindex;
        },
        code(node) {
          if (numbered) node.properties["data-line-numbers"] = "";
          // Lines are grid rows; the newlines between them would add empty rows.
          node.children = node.children.filter((child) => child.type !== "text");
        },
        line(node) {
          node.properties["data-line"] = "";
        },
      },
    ],
  });
}

const preClass = (numbered: boolean) =>
  cn("no-scrollbar max-h-[28rem] overflow-auto py-3.5 font-mono text-[13px] leading-normal", !numbered && "px-4");

function useHighlighted(code: string, lang: string, numbered: boolean) {
  const [html, setHtml] = useState<string>();
  useEffect(() => {
    let live = true;
    highlight(code, lang, numbered).then((result) => live && setHtml(result));
    return () => {
      live = false;
    };
  }, [code, lang, numbered]);
  return html;
}

export function CopyButton({ value, className }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Button
      data-slot="copy-button"
      size="icon"
      variant="ghost"
      className={cn("absolute top-2.5 right-2 z-10 size-7 bg-code opacity-70 hover:opacity-100", className)}
      onClick={() => navigator.clipboard.writeText(value).then(() => setCopied(true))}
    >
      <span className="sr-only">Copy</span>
      {copied ? <CheckIcon /> : <CopyIcon />}
    </Button>
  );
}

const TsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="fill-foreground">
    <path d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z" />
  </svg>
);

function Figure({ children }: { children: ReactNode }) {
  return (
    <figure data-code-figure className="relative mt-5 overflow-hidden rounded-xl bg-code text-sm text-code-foreground">
      {children}
    </figure>
  );
}

/** A highlighted code block with an optional file name, like the shadcn/ui docs. */
export function CodeBlock({ code, title, lang = "tsx" }: { code: string; title?: string; lang?: string }) {
  const source = code.trim();
  const numbered = source.includes("\n");
  const html = useHighlighted(source, lang, numbered);
  return (
    <Figure>
      {title && (
        <figcaption className="flex items-center gap-2 border-b border-border/50 px-4 py-2.5 font-mono text-[13px] [&_svg]:size-4 [&_svg]:opacity-70">
          {lang === "tsx" || lang === "ts" ? <TsIcon /> : <FileIcon />}
          {title}
        </figcaption>
      )}
      <CopyButton value={source} className={title ? "top-1.5" : undefined} />
      {html ? (
        // biome-ignore lint/security/noDangerouslySetInnerHtml: shiki's output for our own code strings.
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className={preClass(numbered)}>
          <code data-line-numbers={numbered ? "" : undefined}>
            {source.split("\n").map((line, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: lines of a fixed string.
              <span key={i} data-line="">
                {line}
              </span>
            ))}
          </code>
        </pre>
      )}
    </Figure>
  );
}

/* Package manager commands */

const MANAGERS = ["pnpm", "npm", "yarn", "bun"] as const;
type Manager = (typeof MANAGERS)[number];

// One choice for every command block on the page, remembered between visits.
let manager: Manager = (localStorage.getItem("package-manager") as Manager | null) ?? "pnpm";
const listeners = new Set<() => void>();

function usePackageManager() {
  const value = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => manager,
  );
  const set = (next: Manager) => {
    manager = next;
    localStorage.setItem("package-manager", next);
    for (const listener of listeners) listener();
  };
  return [value, set] as const;
}

/** The same npm command for each package manager, as the shadcn/ui docs convert them. */
function commandsFor(npm: string): Record<Manager, string> {
  if (npm.startsWith("npm install")) {
    return {
      pnpm: npm.replace("npm install", "pnpm add"),
      npm,
      yarn: npm.replace("npm install", "yarn add"),
      bun: npm.replace("npm install", "bun add"),
    };
  }
  return {
    pnpm: npm.replace("npx", "pnpm dlx"),
    npm,
    yarn: npm.replace("npx", "yarn dlx"),
    bun: npm.replace("npx", "bunx --bun"),
  };
}

const tabClass =
  "h-7 flex-none border border-transparent px-2 pt-0.5 font-mono text-[13px] text-muted-foreground shadow-none! data-active:border-input data-active:bg-background! data-active:text-foreground";

/**
 * An npm command with a tab per package manager. With `agent`, an extra tab holds a prompt
 * that asks a coding agent to do the setup instead.
 */
export function CommandBlock({ npm, agent }: { npm: string; agent?: string }) {
  const [current, setCurrent] = usePackageManager();
  const [agentOpen, setAgentOpen] = useState(false);
  const commands = commandsFor(npm);
  const tab = agentOpen ? "agent" : current;
  const prompt = agent?.replace("{install}", commands[current]);

  return (
    <Figure>
      <Tabs
        value={tab}
        onValueChange={(value: string) => {
          setAgentOpen(value === "agent");
          if (value !== "agent") setCurrent(value as Manager);
        }}
        className="gap-0"
      >
        <div className="flex items-center gap-2 border-b border-border/50 px-3 py-1">
          <div className="flex size-4 items-center justify-center rounded-[1px] bg-foreground opacity-70">
            <TerminalIcon className="size-3 text-code" />
          </div>
          <TabsList className="h-auto rounded-none bg-transparent p-0">
            {MANAGERS.map((key) => (
              <TabsTrigger key={key} value={key} className={tabClass}>
                {key}
              </TabsTrigger>
            ))}
            {agent && (
              <TabsTrigger value="agent" className={tabClass}>
                <SparklesIcon className="size-3.5!" />
                agent
              </TabsTrigger>
            )}
          </TabsList>
        </div>
        {MANAGERS.map((key) => (
          <TabsContent key={key} value={key}>
            <pre className="no-scrollbar overflow-x-auto px-4 py-3.5 font-mono text-[13px]">
              <code>{commands[key]}</code>
            </pre>
          </TabsContent>
        ))}
        {prompt && (
          <TabsContent value="agent">
            <p className="px-4 pt-3 text-xs text-muted-foreground">
              Paste this into Claude Code, Cursor or any coding agent to set iconpick up for this project.
            </p>
            <pre className="max-h-72 overflow-y-auto px-4 pt-2 pb-3.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap">
              <code>{prompt}</code>
            </pre>
          </TabsContent>
        )}
      </Tabs>
      <CopyButton value={tab === "agent" && prompt ? prompt : commands[current]} className="top-1.5" />
    </Figure>
  );
}
