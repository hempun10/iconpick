import { defaultRangeExtractor, type Range, useVirtualizer } from "@tanstack/react-virtual";
import {
  type ComponentProps,
  type ComponentType,
  type CSSProperties,
  createContext,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  API_URL,
  CDN_URL,
  defaultIconResolver,
  type Icon,
  type IconResolver,
  searchAllIcons,
  searchIcons,
} from "./data";
import { type Layout, layoutIcons, moveActive } from "./layout";
import { messages } from "./messages";
import { mergeProps, type RenderProp, renderElement } from "./render";

export {
  API_URL,
  CDN_URL,
  createIconCache,
  defaultIconResolver,
  type Icon,
  type IconCache,
  type IconResolver,
  type IconResolverOptions,
  parseIcons,
  searchAllIcons,
  searchIcons,
  toSvg,
} from "./data";
export { mergeProps, type RenderProp } from "./render";

type Status = "loading" | "error" | "ready";
type Active = { index: number; scroll: boolean };
type Sizes = {
  rowHeight: number;
  rowWidth: number;
  categoryHeaderHeight: number;
  viewportWidth: number;
  viewportHeight: number;
};

const PickerContext = createContext<{
  id: string;
  status: Status;
  columns: number;
  sticky: boolean;
  search: string;
  setSearch: (search: string) => void;
  layout: Layout;
  active: Active;
  setActive: (active: Active) => void;
  select: (icon: Icon) => void;
  viewport: HTMLElement | null;
  setViewport: (viewport: HTMLElement | null) => void;
  sizes: Sizes;
  setSizes: (update: (sizes: Sizes) => Sizes) => void;
} | null>(null);

function usePicker() {
  const context = useContext(PickerContext);
  if (!context) throw new Error("IconPicker parts must be inside <IconPicker.Root>.");
  return context;
}

/* Root */

export type IconPickerRootState = { focused: boolean; status: Status };

export type IconPickerRootProps = ComponentProps<"div"> & {
  /** Any Iconify set prefix: "lucide", "tabler", "ph", "mdi"… Leave it out to search every set by name. */
  prefix?: string;
  /** @default 10 */
  columns?: number;
  /** Whether category headers stick to the top while scrolling. @default true */
  sticky?: boolean;
  onIconSelect?: (icon: Icon) => void;
  /**
   * Returns the icons of `prefix`. Runs on mount and when `prefix`, `cdnUrl` or `apiUrl` change;
   * changing the function alone doesn't reload. Delegate to `defaultIconResolver` to keep the default.
   * @default defaultIconResolver
   */
  resolveIcons?: IconResolver;
  /** Where `@iconify-json/*` packages are served from. @default "https://cdn.jsdelivr.net/npm" */
  cdnUrl?: string;
  /** An Iconify API (public or self-hosted), for categories and all-sets search. @default "https://api.iconify.design" */
  apiUrl?: string;
  render?: RenderProp<IconPickerRootState>;
};

function Root({
  prefix,
  columns = 10,
  sticky = true,
  onIconSelect,
  resolveIcons,
  cdnUrl = CDN_URL,
  apiUrl = API_URL,
  render,
  children,
  ...props
}: IconPickerRootProps) {
  const id = useId();
  const [icons, setIcons] = useState<Icon[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<Active>({ index: -1, scroll: false });
  const [focused, setFocused] = useState(false);
  const [viewport, setViewport] = useState<HTMLElement | null>(null);
  const [sizes, setSizes] = useState<Sizes>({
    rowHeight: 32,
    rowWidth: 0,
    categoryHeaderHeight: 28,
    viewportWidth: 0,
    viewportHeight: 0,
  });
  const resolver = useRef(resolveIcons);
  const onSelect = useRef(onIconSelect);
  useEffect(() => {
    resolver.current = resolveIcons;
    onSelect.current = onIconSelect;
  });

  // One set: load it all once, then search locally. All sets: ask Iconify's search API per (debounced) query.
  const query = prefix ? "" : search.trim();
  useEffect(() => {
    setIcons([]);
    if (!prefix && !query) return setStatus("ready");
    setStatus("loading");
    const controller = new AbortController();
    const options = { cdnUrl, apiUrl, signal: controller.signal };
    const timer = setTimeout(
      () =>
        Promise.resolve(
          prefix ? (resolver.current ?? defaultIconResolver)(prefix, options) : searchAllIcons(query, options),
        ).then(
          (icons) => {
            if (controller.signal.aborted) return;
            setIcons(icons);
            setStatus("ready");
          },
          () => !controller.signal.aborted && setStatus("error"),
        ),
      prefix ? 0 : 250,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [prefix, query, cdnUrl, apiUrl]);

  const layout = useMemo(
    () => layoutIcons(prefix ? searchIcons(icons, search) : icons, columns, !prefix || !search.trim()),
    [prefix, icons, search, columns],
  );
  // New results: start over from the first match (or nothing, before a search), scrolled to the top.
  const [previousLayout, setPreviousLayout] = useState(layout);
  if (layout !== previousLayout) {
    setPreviousLayout(layout);
    setActive({ index: search ? 0 : -1, scroll: true });
  }

  useEffect(() => {
    if (!viewport) return;
    const observer = new ResizeObserver(() =>
      setSizes((sizes) => ({ ...sizes, viewportWidth: viewport.clientWidth, viewportHeight: viewport.clientHeight })),
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [viewport]);

  const select = useCallback((icon: Icon) => onSelect.current?.(icon), []);

  const internal = {
    "iconpick-root": "",
    "data-focused": focused ? "" : undefined,
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      // Only keys from the search field or the grid navigate, not from other controls placed inside the root.
      if (event.defaultPrevented || !(event.target as Element).closest?.("[iconpick-search], [iconpick-list]")) return;
      const next = moveActive(layout, active.index, event.key);
      if (next !== undefined) {
        event.preventDefault();
        setActive({ index: next, scroll: true });
      } else if (event.key === "Enter" && layout.icons[active.index]) {
        event.preventDefault();
        select(layout.icons[active.index]);
      }
    },
    onFocus: () => setFocused(true),
    onBlur(event: FocusEvent<HTMLElement>) {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
    },
    style: {
      "--iconpick-list-columns": columns,
      "--iconpick-row-height": `${sizes.rowHeight}px`,
      "--iconpick-list-width": `${sizes.rowWidth}px`,
      "--iconpick-category-header-height": `${sizes.categoryHeaderHeight}px`,
      "--iconpick-viewport-width": `${sizes.viewportWidth}px`,
      "--iconpick-viewport-height": `${sizes.viewportHeight}px`,
    } as CSSProperties,
  };
  const value = {
    id,
    status,
    columns,
    sticky,
    search,
    setSearch,
    layout,
    active,
    setActive,
    select,
    viewport,
    setViewport,
    sizes,
    setSizes,
  };
  return renderElement(
    "div",
    render,
    {
      ...mergeProps(internal, props),
      children: <PickerContext.Provider value={value}>{children}</PickerContext.Provider>,
    },
    { focused, status },
  );
}

/* Search */

export type IconPickerSearchProps = ComponentProps<"input"> & { render?: RenderProp<{ search: string }> };

function Search({ render, ...props }: IconPickerSearchProps) {
  const { id, search, setSearch, layout, active } = usePicker();
  const internal = {
    type: "search",
    placeholder: messages.searchPlaceholder,
    "aria-label": messages.searchLabel,
    autoComplete: "off",
    spellCheck: false,
    "iconpick-search": "",
    value: search,
    onChange: (event: { target: { value: string } }) => setSearch(event.target.value),
    "aria-controls": `${id}list`,
    "aria-activedescendant": layout.icons[active.index] ? `${id}${active.index}` : undefined,
  };
  return renderElement("input", render, mergeProps(internal, props), { search });
}

/* Viewport */

export type IconPickerViewportProps = ComponentProps<"div"> & { render?: RenderProp };

function Viewport({ render, ...props }: IconPickerViewportProps) {
  const { setViewport } = usePicker();
  const internal = {
    "iconpick-viewport": "",
    ref: setViewport,
    style: { position: "relative", flex: 1, overflowY: "auto", overscrollBehavior: "contain" } as CSSProperties,
  };
  return renderElement("div", render, mergeProps(internal, props), {});
}

/* List */

export type IconPickerListRowProps = ComponentProps<"div">;
export type IconPickerListIconProps = Omit<ComponentProps<"button">, "children"> & {
  /** The icon for this button, and whether it's active (hovered or chosen with the keyboard). */
  icon: Icon & { isActive: boolean };
};
export type IconPickerListCategoryHeaderProps = Omit<ComponentProps<"div">, "children"> & {
  category: { label: string };
};
export type IconPickerListComponents = {
  /** A row of icons. All rows should be the same height. */
  Row: ComponentType<IconPickerListRowProps>;
  /** An icon button. */
  Icon: ComponentType<IconPickerListIconProps>;
  /** A (sticky) category header. All headers should be the same height. */
  CategoryHeader: ComponentType<IconPickerListCategoryHeaderProps>;
};
export type IconPickerListProps = ComponentProps<"div"> & {
  /** Replace how rows, icons and category headers render. Spread the props you get onto your element. */
  components?: Partial<IconPickerListComponents>;
  render?: RenderProp;
};

/** Renders an icon's SVG; sized 1em and colored by currentColor (for monochrome sets). */
export function IconSvg({ icon, ...props }: Omit<ComponentProps<"svg">, "children"> & { icon: Icon }) {
  return (
    <svg
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      width="1em"
      height="1em"
      aria-hidden="true"
      {...props}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: icon bodies are SVG markup from Iconify data, loaded from cdnUrl/apiUrl or local packages.
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

const DefaultRow = (props: IconPickerListRowProps) => <div {...props} />;
const DefaultIcon = ({ icon, ...props }: IconPickerListIconProps) => (
  <button {...props}>
    <IconSvg icon={icon} />
  </button>
);
const DefaultCategoryHeader = ({ category, ...props }: IconPickerListCategoryHeaderProps) => (
  <div {...props}>{category.label}</div>
);

const SIZER_ICON: Icon & { isActive: boolean } = {
  id: "sizer",
  prefix: "",
  name: "sizer",
  body: "",
  width: 24,
  height: 24,
  aliases: [],
  keywords: [],
  isActive: false,
};

function List({ components, render, ...props }: IconPickerListProps) {
  const { id, columns, sticky, layout, active, setActive, select, viewport, sizes, setSizes } = usePicker();
  const { Row = DefaultRow, Icon: IconButton = DefaultIcon, CategoryHeader = DefaultCategoryHeader } = components ?? {};

  const headers = useMemo(() => layout.rows.flatMap((row, index) => (row.type === "header" ? [index] : [])), [layout]);
  const stickyIndex = useRef(-1);
  const rangeExtractor = useCallback(
    (range: Range) => {
      stickyIndex.current = sticky ? (headers.findLast((index) => index <= range.startIndex) ?? -1) : -1;
      const indexes = defaultRangeExtractor(range);
      return stickyIndex.current < 0 || indexes.includes(stickyIndex.current)
        ? indexes
        : [stickyIndex.current, ...indexes];
    },
    [sticky, headers],
  );
  const virtualizer = useVirtualizer({
    count: layout.rows.length,
    getScrollElement: () => viewport,
    estimateSize: (index) => (layout.rows[index]?.type === "header" ? sizes.categoryHeaderHeight : sizes.rowHeight),
    rangeExtractor,
    scrollPaddingStart: sticky && headers.length ? sizes.categoryHeaderHeight : 0,
    overscan: 4,
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when the rows or their measured sizes change.
  useEffect(() => virtualizer.measure(), [virtualizer, layout, sizes.rowHeight, sizes.categoryHeaderHeight]);

  useEffect(() => {
    if (!active.scroll) return;
    if (active.index < 0) virtualizer.scrollToOffset(0);
    else virtualizer.scrollToIndex(layout.rowOf[active.index]);
  }, [active, layout, virtualizer]);

  // Measure the rows and headers as styled, for the virtualizer and the CSS variables.
  const rowSizer = useRef<HTMLDivElement>(null);
  const headerSizer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(() =>
      setSizes((sizes) => ({
        ...sizes,
        rowHeight: rowSizer.current?.offsetHeight || sizes.rowHeight,
        rowWidth: rowSizer.current?.offsetWidth || sizes.rowWidth,
        categoryHeaderHeight: headerSizer.current?.offsetHeight || sizes.categoryHeaderHeight,
      })),
    );
    for (const sizer of [rowSizer.current, headerSizer.current]) if (sizer) observer.observe(sizer);
    return () => observer.disconnect();
  }, [setSizes]);

  const grid: CSSProperties = { display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` };
  const children = (
    <>
      <div
        aria-hidden="true"
        iconpick-list-sizer=""
        style={{ position: "absolute", left: 0, right: 0, visibility: "hidden", pointerEvents: "none" }}
      >
        {/* A full row at its natural width: the list never gets narrower, so icons can't overflow their cells. */}
        <div ref={rowSizer} style={{ display: "flow-root", width: "max-content" }}>
          <Row iconpick-row="" style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, max-content)` }}>
            {Array.from({ length: columns }, (_, column) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: identical placeholder icons.
              <IconButton key={column} type="button" tabIndex={-1} iconpick-icon="" icon={SIZER_ICON} />
            ))}
          </Row>
        </div>
        <div ref={headerSizer} style={{ display: "flow-root" }}>
          <CategoryHeader iconpick-category-header="" category={{ label: "Sizer" }} />
        </div>
      </div>
      {virtualizer.getVirtualItems().map((item) => {
        const row = layout.rows[item.index];
        if (!row) return null;
        const position: CSSProperties =
          item.index === stickyIndex.current
            ? { position: "sticky", top: 0, zIndex: 1 }
            : {
                position: "absolute",
                top: 0,
                zIndex: row.type === "header" ? 2 : undefined,
                transform: `translateY(${item.start}px)`,
              };
        const style: CSSProperties = { ...position, left: 0, right: 0, height: item.size };

        if (row.type === "header") {
          return (
            <CategoryHeader
              key={item.key}
              aria-hidden="true"
              iconpick-category-header=""
              category={{ label: row.category }}
              style={style}
            />
          );
        }
        return (
          <Row key={item.key} role="row" aria-rowindex={item.index + 1} iconpick-row="" style={{ ...style, ...grid }}>
            {row.icons.map((icon, column) => {
              const index = row.start + column;
              const isActive = index === active.index;
              return (
                <IconButton
                  key={icon.id}
                  id={`${id}${index}`}
                  type="button"
                  role="gridcell"
                  tabIndex={-1}
                  aria-colindex={column + 1}
                  aria-label={icon.name}
                  aria-selected={isActive || undefined}
                  data-active={isActive ? "" : undefined}
                  iconpick-icon=""
                  icon={{ ...icon, isActive }}
                  onPointerEnter={() => setActive({ index, scroll: false })}
                  onClick={() => select(icon)}
                />
              );
            })}
          </Row>
        );
      })}
    </>
  );
  const internal = {
    id: `${id}list`,
    role: "grid",
    "aria-label": messages.listLabel,
    "aria-colcount": columns,
    "iconpick-list": "",
    style: {
      position: "relative",
      height: virtualizer.getTotalSize(),
      minWidth: sizes.rowWidth || undefined,
    } as CSSProperties,
    children,
  };
  return renderElement("div", render, mergeProps(internal, props), {});
}

/* States */

export type IconPickerLoadingProps = ComponentProps<"span"> & { render?: RenderProp };

function Loading({ render, ...props }: IconPickerLoadingProps) {
  if (usePicker().status !== "loading") return null;
  return renderElement("span", render, mergeProps({ "iconpick-loading": "" }, props), {});
}

export type IconPickerErrorProps = ComponentProps<"span"> & { render?: RenderProp };

function ErrorMessage({ render, ...props }: IconPickerErrorProps) {
  if (usePicker().status !== "error") return null;
  return renderElement("span", render, mergeProps({ "iconpick-error": "" }, props), {});
}

export type IconPickerEmptyProps = Omit<ComponentProps<"span">, "children"> & {
  /** Content when nothing matches, or a function of the current search (empty before typing in all-sets mode). */
  children?: ReactNode | ((props: { search: string }) => ReactNode);
  render?: RenderProp<{ search: string }>;
};

function Empty({ children, render, ...props }: IconPickerEmptyProps) {
  const { status, layout, search } = usePicker();
  if (status !== "ready" || layout.icons.length) return null;
  const content = typeof children === "function" ? children({ search }) : children;
  return renderElement("span", render, mergeProps({ "iconpick-empty": "", children: content }, props), { search });
}

/* Active icon */

/** The active icon: hovered, or chosen with the keyboard. */
export function useActiveIcon(): Icon | undefined {
  const { layout, active } = usePicker();
  return layout.icons[active.index];
}

function ActiveIcon({ children }: { children: (props: { icon: Icon | undefined }) => ReactNode }) {
  return <>{children({ icon: useActiveIcon() })}</>;
}

export const IconPicker = { Root, Search, Viewport, List, Loading, Error: ErrorMessage, Empty, ActiveIcon };
