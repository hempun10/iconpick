import type { ComponentProps, HTMLAttributes, ReactNode } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      [tag: `ui-${string}`]: HTMLAttributes<HTMLElement> & {
        ref?: unknown;
        class?: string;
        [attribute: string]: unknown;
      };
    }
  }
}

/** The mark: a dashed icon frame around a dot. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="3" strokeDasharray="3 3.4" />
      <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* Docs typography */

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Section headings. They get an id from their text, which the table of contents reads. */
export function H2({ children, id = slug(children) }: { children: string; id?: string }) {
  return (
    <h2 id={id} className="mt-20 mb-1 scroll-mt-10 text-xl font-semibold tracking-[-0.015em]">
      <a href={`#${id}`} className="no-underline">
        {children}
      </a>
    </h2>
  );
}

export function H3({ children, id = slug(children) }: { children: string; id?: string }) {
  return (
    <h3 id={id} className="mt-12 mb-1 scroll-mt-10 text-base font-semibold">
      <a href={`#${id}`} className="no-underline">
        {children}
      </a>
    </h3>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-foreground/75">{children}</p>;
}

export function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-[0.3em] py-[0.1em] font-mono text-[0.85em] text-foreground">{children}</code>
  );
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="text-foreground underline decoration-border underline-offset-[3px] hover:decoration-foreground"
    >
      {children}
    </a>
  );
}

export function Table({ head, rows }: { head?: string[]; rows: string[][] }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full border-collapse text-[14px]">
        {head && (
          <thead>
            <tr>
              {head.map((cell) => (
                <th key={cell} className="border-b border-border py-2 pr-4 text-left font-medium text-muted-foreground">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first}>
              <td className="whitespace-nowrap border-b border-border py-2.5 pr-4 align-top">
                <C>{first}</C>
              </td>
              {rest.map((cell, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: cells are a fixed, static list.
                <td key={i} className="border-b border-border py-2.5 pr-4 align-top text-foreground/75">
                  {head?.[i + 1] === "Default" && cell ? <C>{cell}</C> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** GitHub's mark (lucide-react has no brand icons). */
export function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

/** A live example, centred on a quiet stage. */
export function Example({ children, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className="mt-5 flex min-h-[220px] items-center justify-center rounded-xl border border-border bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-size-[16px_16px] px-4 py-10"
    >
      {children}
    </div>
  );
}
