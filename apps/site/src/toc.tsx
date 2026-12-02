import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "./ui";

type Heading = { id: string; title: string; children: Heading[] };

const ROW = 40;

/** The last heading scrolled past the top third of the window. */
function currentHeading(ids: string[]) {
  let current: string | undefined;
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top < window.innerHeight / 3) current = id;
  }
  return current;
}

/** The h2 and h3 headings in <main>, h3s nested under their h2. */
function readHeadings() {
  const tree: Heading[] = [];
  for (const el of document.querySelectorAll<HTMLElement>("main :is(h2, h3)[id]")) {
    const heading = { id: el.id, title: el.textContent ?? "", children: [] };
    const parent = tree.at(-1);
    if (el.tagName === "H3" && parent) parent.children.push(heading);
    else tree.push(heading);
  }
  return tree;
}

/**
 * A floating table of contents: a pill showing the current section and how far you've read,
 * which opens upward into the list of headings.
 */
export function TableOfContents({ title }: { title: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState<string>();
  const [open, setOpen] = useState(false);
  const [listHeight, setListHeight] = useState(0);
  const nav = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { scrollY, scrollYProgress } = useScroll();

  const flat = headings.flatMap((h) => [h, ...h.children]);
  const ids = flat.map((h) => h.id);
  const label = (!open && flat.find((h) => h.id === active)?.title) || title;

  useEffect(() => setHeadings(readHeadings()), []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure once the headings render.
  useLayoutEffect(() => setListHeight(list.current?.offsetHeight ?? 0), [headings]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: ids are derived from headings.
  useEffect(() => setActive(currentHeading(ids)), [headings]);
  useMotionValueEvent(scrollY, "change", () => setActive(currentHeading(ids)));

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  if (!headings.length) return null;

  let index = 0;
  const item = (heading: Heading) => {
    const i = index++;
    return (
      <motion.li
        key={heading.id}
        className="flex flex-col gap-2"
        initial={false}
        animate={open ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: "blur(6px)" }}
        transition={{ duration: 0.3, delay: open ? 0.06 + i * 0.025 : 0 }}
      >
        <a
          href={`#${heading.id}`}
          onClick={() => setOpen(false)}
          aria-current={heading.id === active ? "location" : undefined}
          className="block truncate text-white/55 no-underline transition-colors hover:text-white aria-[current]:text-white"
        >
          {heading.title}
        </a>
        {heading.children.length > 0 && <ul className="flex flex-col gap-2 pl-4">{heading.children.map(item)}</ul>}
      </motion.li>
    );
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-28 bg-linear-to-t from-background to-transparent" />
      <div className="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center px-4">
        <motion.nav
          ref={nav}
          aria-label="Table of contents"
          className="pointer-events-auto relative max-w-full overflow-hidden bg-[#0d0d0d] text-white shadow-[0_12px_32px_-8px_rgb(0_0_0/0.35)] ring-1 ring-white/10"
          initial={false}
          animate={{
            width: open ? 380 : 300,
            height: open ? listHeight + ROW : ROW,
            borderRadius: open ? 18 : 20,
          }}
          transition={{ type: "spring", bounce: 0.18, duration: 0.5 }}
        >
          {/* Everything sits on the bottom edge, so growing the height reveals the list above the pill. */}
          <div className="absolute inset-x-0 bottom-0 px-2">
            <ul
              ref={list}
              id="toc-list"
              inert={!open}
              className="flex flex-col gap-2 px-1 pt-4 pb-3 text-[13px] font-medium"
            >
              {headings.map(item)}
            </ul>
            <button
              ref={button}
              type="button"
              aria-expanded={open}
              aria-controls="toc-list"
              onClick={() => setOpen((value) => !value)}
              className="flex h-10 w-full cursor-pointer items-center gap-3 px-1 outline-none focus-visible:outline-none"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[#0d0d0d]">
                <Logo className="size-3.5" />
              </span>
              <span className="relative h-full flex-1 overflow-hidden text-left text-[13px] font-medium">
                <AnimatePresence initial={false}>
                  <motion.span
                    key={label}
                    className="absolute inset-0 flex items-center"
                    initial={{ y: 14, opacity: 0, filter: "blur(4px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={{ y: -14, opacity: 0, filter: "blur(4px)" }}
                    transition={{ duration: 0.25 }}
                  >
                    <span className="truncate">{label}</span>
                  </motion.span>
                </AnimatePresence>
              </span>
              <svg viewBox="0 0 36 36" aria-hidden="true" className="size-6 shrink-0 -rotate-90">
                <circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" className="stroke-white/20" />
                <motion.circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="stroke-white"
                  style={{ pathLength: scrollYProgress }}
                />
              </svg>
            </button>
          </div>
        </motion.nav>
      </div>
    </>
  );
}
