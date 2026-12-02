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
