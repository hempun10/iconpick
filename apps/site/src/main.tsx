import { type Icon, IconSvg, toSvg } from "iconpick";
import { localSets } from "iconpick/local";
import { version } from "iconpick/package.json";
import { MotionConfig } from "motion/react";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { CodeBlock, CommandBlock } from "@/components/code-block";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IconPicker, IconPickerContent, IconPickerFooter, IconPickerSearch } from "../registry/icon-picker";
import { BaseUIIconPicker } from "./examples/base-ui-icon-picker";
import baseUICode from "./examples/base-ui-icon-picker.tsx?raw";
import { IconCommand } from "./examples/icon-command";
import iconCommandCode from "./examples/icon-command.tsx?raw";
import iconGridCode from "./examples/icon-grid.tsx?raw";
import { IconPickerPopover } from "./examples/icon-picker-popover";
import iconPickerPopoverCode from "./examples/icon-picker-popover.tsx?raw";
import { WebComponentsIconPicker } from "./examples/web-components-icon-picker";
import webComponentsCode from "./examples/web-components-icon-picker.tsx?raw";
import { messages } from "./messages";
import "./styles.css";
import { TableOfContents } from "./toc";
import { A, C, Example, GitHubIcon, H2, H3, Logo, P, Table } from "./ui";

// Any prefix from https://icon-sets.iconify.design works.
const SETS = [
  { value: "lucide", label: "Lucide" },
  { value: "tabler", label: "Tabler" },
  { value: "ph", label: "Phosphor" },
  { value: "material-symbols", label: "Material Symbols" },
  { value: "mdi", label: "Material Design Icons" },
  { value: "heroicons", label: "Heroicons" },
  { value: "ri", label: "Remix Icon" },
  { value: "solar", label: "Solar" },
  { value: "all", label: messages.everySet },
];

const REPO = "https://github.com/hempun10/iconpick";

const REGISTRY = `${location.origin}/r/icon-picker.json`;

const AGENT_PROMPT = `Set up iconpick, a headless icon picker for React, in this project.

1. Install it with the project's package manager: {install}
2. Register iconpick's bundler plugin so icon sets the project already has installed (@iconify-json/* or @iconify/json) are bundled locally instead of fetched from the CDN:
   - Vite: add iconpick.vite() from "iconpick/plugin" to plugins in vite.config.
   - Next.js with webpack: push iconpick.webpack() into config.plugins in next.config.
   - Rollup, esbuild, Rspack: iconpick.rollup(), iconpick.esbuild(), iconpick.rspack().
3. Build an IconPicker component:
   - If the project uses shadcn/ui, add the styled one: npx shadcn@latest add ${REGISTRY}
   - Otherwise compose IconPicker.Root, Search, Viewport, Loading, Empty and List from "iconpick", styled the way the project styles everything else. Pass the project's own components (input, popover) through each part's render prop.
4. Use the icon set the project already uses as the prefix, like "lucide" when lucide-react is installed.

Docs: ${location.origin}`;

function sourceOf(prefix: string) {
  if (prefix === "all") return messages.sourceEverySet;
  if (localSets[prefix]) return messages.sourceBundled(prefix);
  return messages.sourceCdn;
}

/* The demo: the shadcn/ui registry component and a shadcn Select */

function Demo() {
  const [prefix, setPrefix] = useState("lucide");
  const [picked, setPicked] = useState<Icon>();

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-size-[16px_16px] px-4 py-10">
      <Select items={SETS} value={prefix} onValueChange={(value) => value && setPrefix(value)}>
        <SelectTrigger aria-label={messages.iconSet} className="w-[320px] max-w-full bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {SETS.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <IconPicker
        prefix={prefix === "all" ? undefined : prefix}
        columns={9}
        onIconSelect={setPicked}
        className="h-[368px] w-[320px] max-w-full rounded-xl border shadow-md"
      >
        <IconPickerSearch placeholder={prefix === "all" ? messages.searchEverySet : messages.searchIcons} />
        <IconPickerContent />
        <IconPickerFooter />
      </IconPicker>

      <div className="flex min-h-8 flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-xs text-muted-foreground">
        {picked ? (
          <>
            <span
              data-testid="picked-icon"
              className="flex size-8 items-center justify-center rounded-md border bg-background text-lg text-foreground"
            >
              <IconSvg icon={picked} />
              <span className="sr-only">{picked.id}</span>
            </span>
            <Button
              size="sm"
              variant="outline"
              className="bg-background"
              onClick={() => navigator.clipboard.writeText(toSvg(picked, 24))}
            >
              {messages.copySvg}
            </Button>
          </>
        ) : (
          sourceOf(prefix)
        )}
      </div>
    </div>
  );
}

/** A full-bleed horizontal guide line, meeting the rails. */
function Rule() {
  return (
    <div aria-hidden="true" className="relative my-10 h-px">
      <div className="absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 bg-border" />
    </div>
  );
}

/* Page */

function App() {
  // The page renders after load, so the browser's own jump to #hash finds nothing: redo it.
  useEffect(() => {
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative mx-auto min-h-screen max-w-[680px] px-5 pt-16 pb-48">
        {/* Guide rails: hatched gutters either side of the column. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-8 hidden w-8 border-x bg-[repeating-linear-gradient(-45deg,var(--color-border)_0_1px,transparent_1px_8px)] md:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -right-8 hidden w-8 border-x bg-[repeating-linear-gradient(-45deg,var(--color-border)_0_1px,transparent_1px_8px)] md:block"
        />
        <header>
          <div className="flex items-center gap-2">
            <Logo className="size-5" />
            <span className="font-semibold tracking-[-0.01em]">Iconpick</span>
            <a
              href={`${REPO}/blob/main/packages/iconpick/CHANGELOG.md`}
              className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              v{version}
            </a>
            <a
              href={REPO}
              aria-label="GitHub repository"
              className={buttonVariants({
                variant: "ghost",
                size: "icon-sm",
                className: "ml-auto text-muted-foreground",
              })}
            >
              <GitHubIcon className="size-4" />
            </a>
          </div>
          <p className="mt-3 text-foreground/75">
            An unstyled, composable icon picker for React. Lucide and every other Iconify set, searchable and keyboard
            friendly, built from parts you style yourself.
          </p>
        </header>

        <Rule />
        <Demo />
        <Rule />

        <H2>Installation</H2>
        <CommandBlock npm="npm install iconpick" agent={AGENT_PROMPT} />
        <P>
          Using <A href="https://ui.shadcn.com">shadcn/ui</A>? Install a styled version instead, covered in the{" "}
          <A href="#shadcn-ui">shadcn/ui section</A>. Or pick the agent tab and let your coding agent do the setup.
        </P>

        <H2>Usage</H2>
        <P>
          Import the <C>IconPicker</C> parts and compose your own component from them.
        </P>
        <CodeBlock
          title="components/icon-picker.tsx"
          code={`
import { IconPicker } from "iconpick";

export function MyIconPicker() {
  return (
    <IconPicker.Root prefix="lucide" onIconSelect={(icon) => console.log(icon.id)}>
      <IconPicker.Search />
      <IconPicker.Viewport>
        <IconPicker.Loading>Loading…</IconPicker.Loading>
        <IconPicker.Empty>No icons found.</IconPicker.Empty>
        <IconPicker.List />
      </IconPicker.Viewport>
    </IconPicker.Root>
  );
}`}
        />
        <P>
          The parts have no styles beyond a few sizing defaults. Style them with Tailwind, CSS or inline styles, or
          target the <C>[iconpick-*]</C> attributes on each part.
        </P>
        <P>
          <C>onIconSelect</C> gets the whole icon: its <C>id</C>, <C>name</C>, SVG <C>body</C> and size. Draw it with{" "}
          <C>{"<IconSvg icon={icon} />"}</C>, or turn it into a file with <C>toSvg(icon)</C>.
        </P>

        <H2>Icon sets</H2>
        <P>
          Set <C>prefix</C> to any of the 290 sets on <A href="https://icon-sets.iconify.design">Iconify</A>. The picker
          loads the set once, then searches names, aliases and tags in the browser. Sets with categories, like Material
          Design Icons, show them as sticky headers.
        </P>
        <H3>Every set at once</H3>
        <P>
          Leave <C>prefix</C> out to search all of them. Each search asks the Iconify API and groups results by set. It
          matches names only and returns up to 128 icons.
        </P>
        <H3>Installed packages</H3>
        <P>
          If your project already has an icon package, add the bundler plugin and the picker uses it, with no network
          request and no version drift. For each set it tries <C>{"@iconify-json/<set>"}</C>, then <C>@iconify/json</C>,
          then falls back to jsDelivr. Installed sets become lazy chunks, so they only download when someone opens them.
        </P>
        <Tabs defaultValue="vite" className="mt-5 gap-0">
          <TabsList variant="line">
            <TabsTrigger value="vite">Vite</TabsTrigger>
            <TabsTrigger value="next">Next.js</TabsTrigger>
            <TabsTrigger value="other">Others</TabsTrigger>
          </TabsList>
          <TabsContent value="vite">
            <CodeBlock
              title="vite.config.ts"
              code={`
import iconpick from "iconpick/plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [iconpick.vite()],
});`}
            />
          </TabsContent>
          <TabsContent value="next">
            <CodeBlock
              title="next.config.js"
              lang="ts"
              code={`
const iconpick = require("iconpick/plugin").default;

module.exports = {
  webpack(config) {
    config.plugins.push(iconpick.webpack());
    return config;
  },
};`}
            />
          </TabsContent>
          <TabsContent value="other">
            <CodeBlock
              code={`
import iconpick from "iconpick/plugin";

iconpick.rollup();  // Rollup
iconpick.esbuild(); // esbuild
iconpick.rspack();  // Rspack`}
            />
          </TabsContent>
        </Tabs>
        <P>
          Without the plugin, every set loads from the CDN. Point <C>cdnUrl</C> and <C>apiUrl</C> at your own mirror, or
          pass <C>resolveIcons</C> for full control.
        </P>

        <H2 id="components">Your components</H2>
        <P>
          Every part takes a <C>render</C> prop, like Base UI. Pass an element and the part merges its props, handlers
          and refs into it, or pass a function and spread the props yourself. It isn't tied to one library.
        </P>
        <H3>Base UI</H3>
        <P>A Base UI Popover holds the picker, and its Input becomes the search field.</P>
        <Example data-example="base-ui">
          <BaseUIIconPicker />
        </Example>
        <CodeBlock title="components/base-ui-icon-picker.tsx" code={baseUICode} />
        <H3>Web components</H3>
        <P>A UI SDK popover and input. The render function wraps the input the picker controls.</P>
        <Example data-example="web-components" data-ui-sdk="">
          <WebComponentsIconPicker />
        </Example>
        <CodeBlock title="components/web-components-icon-picker.tsx" code={webComponentsCode} />
        <P>Both popovers draw the list with the same few parts:</P>
        <CodeBlock title="components/icon-grid.tsx" code={iconGridCode} />
        <H3>Icons and headers</H3>
        <P>
          Swap how the list draws icons and category headers with <C>components</C>. Sizes are measured from your
          styles, so taller tiles work too. Here they make a command palette: press <C>⌘K</C> or <C>Ctrl K</C> anywhere
          on the page.
        </P>
        <Example data-example="icon-command">
          <IconCommand />
        </Example>
        <CodeBlock title="components/icon-command.tsx" code={iconCommandCode} />

        <H2>shadcn/ui</H2>
        <P>
          A styled version that uses your shadcn/ui theme variables. It's the picker at the top of this page. Add it
          with the shadcn CLI, then compose it with Popover or Dialog.
        </P>
        <CommandBlock npm={`npx shadcn@latest add ${REGISTRY}`} />
        <Example data-example="shadcn">
          <IconPickerPopover />
        </Example>
        <CodeBlock title="components/icon-picker-popover.tsx" code={iconPickerPopoverCode} />

        <H2>Styling</H2>
        <P>
          Pass <C>className</C> to any part, or target its attribute. The root also exposes its measurements as CSS
          variables, so <C>w-(--iconpick-viewport-width)</C> works in Tailwind.
        </P>
        <H3>Attributes</H3>
        <Table
          head={["Selector", "Matches"]}
          rows={[
            ["[iconpick-root]", "The root. Has data-focused while focus is inside."],
            ["[iconpick-search]", "The search input."],
            ["[iconpick-viewport]", "The scrolling area."],
            ["[iconpick-list]", "The virtualized grid."],
            ["[iconpick-row]", "A row of icons."],
            ["[iconpick-icon]", "An icon button. Has data-active when hovered or chosen with the keyboard."],
            ["[iconpick-category-header]", "A category header, sticky by default."],
            ["[iconpick-loading]", "The loading state. Also [iconpick-empty] and [iconpick-error]."],
          ]}
        />
        <H3>CSS variables</H3>
        <Table
          head={["Variable", "Value"]}
          rows={[
            ["--iconpick-viewport-width", "Width of the viewport, without its scrollbar."],
            ["--iconpick-viewport-height", "Height of the viewport."],
            ["--iconpick-row-height", "Measured height of a row."],
            ["--iconpick-category-header-height", "Measured height of a category header."],
            ["--iconpick-list-columns", "The columns prop."],
          ]}
        />

        <H2 id="api">API</H2>
        <H3>IconPicker.Root</H3>
        <Table
          head={["Prop", "Default", "Description"]}
          rows={[
            ["prefix", "", "The Iconify set to show, like lucide. Leave it out to search every set."],
            ["onIconSelect", "", "Called with the icon someone clicks or picks with Enter."],
            ["columns", "10", "Icons per row."],
            ["sticky", "true", "Whether category headers stick while scrolling."],
            [
              "resolveIcons",
              "defaultIconResolver",
              "Returns the icons for a set. Wrap it to add caching or your own icons.",
            ],
            ["cdnUrl", "jsDelivr", "Where @iconify-json packages are served from."],
            ["apiUrl", "api.iconify.design", "An Iconify API, for categories and searching every set."],
            ["render", "", "Replace the root element."],
          ]}
        />
        <H3>Parts</H3>
        <Table
          head={["Part", "Description"]}
          rows={[
            ["Search", "The search input. Takes any input prop and render."],
            ["Viewport", "The scrolling area."],
            ["List", "The grid. Takes components: { Row, Icon, CategoryHeader }."],
            ["Loading", "Shown while a set loads. Error is shown when it fails."],
            ["Empty", "Shown when nothing matches. Children can be a function of { search }."],
            ["ActiveIcon", "A render function of { icon }, for a preview. Same as useActiveIcon()."],
          ]}
        />
        <H3>Helpers</H3>
        <Table
          rows={[
            ["useActiveIcon()", "The hovered or keyboard-chosen icon, inside Root."],
            ["<IconSvg icon />", "Draws an icon as inline SVG, 1em, in currentColor."],
            ["toSvg(icon, size?)", "An icon as an SVG string."],
            ["defaultIconResolver", "The built-in loader: installed packages first, then the CDN."],
            ["createIconCache()", "Keeps loaded sets in localStorage for a week."],
            ["searchIcons", "The search the picker uses, for your own UI. searchAllIcons covers every set."],
            ["mergeProps", "The prop merging behind render, for your own wrappers."],
          ]}
        />
        <CodeBlock
          title="lib/resolve-icons.ts"
          lang="ts"
          code={`
import { createIconCache, defaultIconResolver, type IconResolver } from "iconpick";

const cache = createIconCache();

export const resolveIcons: IconResolver = async (prefix, options) => {
  const cached = cache.get(prefix);
  if (cached) return cached;
  const icons = await defaultIconResolver(prefix, options);
  cache.set(prefix, icons);
  return icons;
};`}
        />

        <Rule />
        <footer className="pt-2 text-[13px] text-muted-foreground">
          Icons come from <A href="https://iconify.design">Iconify</A> and each set's authors, under their own licenses.
          Inspired by <A href="https://frimousse.liveblocks.io">Frimousse</A>.
        </footer>
      </main>
      <TableOfContents title="Iconpick" />
    </MotionConfig>
  );
}

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root element");
createRoot(container).render(<App />);
