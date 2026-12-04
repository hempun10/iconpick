import { Input } from "@base-ui/react/input";
import { IconPicker, type IconPickerListCategoryHeaderProps, type IconPickerListIconProps, IconSvg } from "iconpick";
import { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Sequence } from "remotion";
import {
  IconPickerContent,
  IconPickerFooter,
  IconPickerSearch,
  IconPicker as ShadcnIconPicker,
} from "@/components/ui/icon-picker";
import { ActiveIconFooter, IconGrid, IconPickerStates, SearchRow } from "@/examples/icon-grid";
import { Logo } from "@/ui";
import { resolveIcons } from "./icons";
import { Chip, Cursor, Scramble, useDrive, useSteppedFrame, type Waypoint } from "./motion";
import "./styles.css";

const icon = (picker: string) => `[data-picker=${picker}] [iconpick-list] [iconpick-icon]`;
const typed = (word: string, frame: number, from: number, every = 3) =>
  word.slice(0, Math.max(0, Math.min(word.length, Math.floor((frame - from) / every) + 1)));

/** Stage: the docs site's dark theme and its dotted grid. */
function Stage({ children }: { children: React.ReactNode }) {
  return (
    <AbsoluteFill className="dark bg-background font-sans text-foreground antialiased">
      <AbsoluteFill className="bg-[radial-gradient(var(--color-border)_1.5px,transparent_1.5px)] bg-size-[32px_32px] opacity-70" />
      {children}
    </AbsoluteFill>
  );
}

function Heading({ text, at = 0 }: { text: string; at?: number }) {
  return (
    <div className="absolute inset-x-0 top-[84px] text-center text-[64px] font-semibold tracking-[-0.03em]">
      <Scramble text={text} at={at} />
    </div>
  );
}

/* 1. Hook */

function Hook() {
  return (
    <AbsoluteFill className="items-center justify-center text-[150px] font-semibold tracking-[-0.04em]">
      <Scramble text="Pick any icon." at={2} out={34} per={1} />
    </AbsoluteFill>
  );
}

/* 2. Search and pick, in the shadcn/ui picker */

function Search() {
  const frame = useSteppedFrame();
  const scene = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const waypoints: Waypoint[] = [
    { f: 0, at: [1500, 1180] },
    { f: 16, at: "[data-picker=a] input" },
    { f: 22, at: "[data-picker=a] input", click: true },
    { f: 50, at: "[data-picker=a] input" },
    { f: 64, at: icon("a") },
    { f: 72, at: icon("a"), click: true },
  ];
  useDrive(scene, cursor, { waypoints, search: { a: frame >= 26 ? typed("heart", frame, 26) : "" } });
  return (
    <AbsoluteFill ref={scene}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[1.75]">
        <ShadcnIconPicker
          data-picker="a"
          prefix="lucide"
          resolveIcons={resolveIcons}
          columns={9}
          className="h-[368px] w-[320px] rounded-xl border shadow-2xl"
        >
          <IconPickerSearch placeholder="Search icons…" />
          <IconPickerContent />
          <IconPickerFooter />
        </ShadcnIconPicker>
      </div>
      <Chip at={72} className="top-[250px] left-[1330px]">
        Lucide
      </Chip>
      <Cursor ref={cursor} />
    </AbsoluteFill>
  );
}

/* 3. Every Iconify set */

const SETS = [
  ["tabler", "Tabler"],
  ["ph", "Phosphor"],
  ["material-symbols", "Material Symbols"],
  ["mdi", "Material Design Icons"],
] as const;

function Sets() {
  const frame = useSteppedFrame();
  const scene = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [prefix, label] = SETS[Math.min(Math.floor(frame / 30), SETS.length - 1)];
  useDrive(scene, cursor, { waypoints: [], search: { a: "heart" } });
  return (
    <AbsoluteFill ref={scene}>
      <Heading text="Any Iconify set." />
      <div className="absolute top-[575px] left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[1.5]">
        <ShadcnIconPicker
          data-picker="a"
          prefix={prefix}
          resolveIcons={resolveIcons}
          columns={9}
          className="h-[368px] w-[320px] rounded-xl border shadow-2xl"
        >
          <IconPickerSearch placeholder="Search icons…" />
          <IconPickerContent />
          <IconPickerFooter />
        </ShadcnIconPicker>
      </div>
      <div className="absolute inset-x-0 top-[930px] text-center font-mono text-[34px] text-muted-foreground">
        prefix="{prefix}" <span className="text-foreground/50">· {label}</span>
      </div>
      <Chip at={40} className="top-[300px] left-[1340px]">
        200+ sets
      </Chip>
      <Cursor ref={cursor} />
    </AbsoluteFill>
  );
}

/* 4. Any UI library: the same picker as shadcn/ui, inside Base UI, and with your own components */

function Tile({ icon, ...props }: IconPickerListIconProps) {
  return (
    <button
      {...props}
      className="m-0.5 flex size-10 items-center justify-center rounded-lg border border-transparent text-xl data-active:border-border data-active:bg-accent"
    >
      <IconSvg icon={icon} />
    </button>
  );
}

function TileHeader({ category, ...props }: IconPickerListCategoryHeaderProps) {
  return (
    <div {...props} className="bg-popover px-2.5 pt-3 pb-2 text-xs font-medium">
      {category.label}
    </div>
  );
}

function Libraries() {
  const frame = useSteppedFrame();
  const scene = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const waypoints: Waypoint[] = [
    { f: 0, at: [960, 1180] },
    { f: 18, at: `${icon("a")}|10` },
    { f: 26, at: `${icon("a")}|10`, click: true },
    { f: 50, at: `${icon("b")}|12` },
    { f: 58, at: `${icon("b")}|12`, click: true },
    { f: 82, at: `${icon("c")}|8` },
    { f: 90, at: `${icon("c")}|8`, click: true },
  ];
  const hover = {
    a: frame >= 14 && frame < 44 ? 10 : undefined,
    b: frame >= 46 && frame < 76 ? 12 : undefined,
    c: frame >= 78 ? 8 : undefined,
  };
  useDrive(scene, cursor, { waypoints, hover });
  const label = "mb-6 text-center text-[30px] font-medium text-muted-foreground";
  return (
    <AbsoluteFill ref={scene}>
      <Heading text="Any UI library." />
      <div className="absolute inset-x-0 top-[230px] flex origin-top scale-[1.35] items-start justify-center gap-14">
        <div>
          <div className={label}>shadcn/ui</div>
          <ShadcnIconPicker
            data-picker="a"
            prefix="lucide"
            resolveIcons={resolveIcons}
            columns={8}
            className="h-[368px] w-fit rounded-xl border shadow-2xl"
          >
            <IconPickerSearch placeholder="Search icons…" />
            <IconPickerContent />
            <IconPickerFooter />
          </ShadcnIconPicker>
        </div>
        <div>
          <div className={label}>Base UI</div>
          <div className="overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-2xl ring-1 ring-foreground/10">
            <IconPicker.Root
              data-picker="b"
              prefix="tabler"
              resolveIcons={resolveIcons}
              columns={8}
              className="isolate flex h-[368px] w-fit flex-col"
            >
              <SearchRow>
                <IconPicker.Search
                  placeholder="Search Tabler…"
                  render={
                    <Input className="h-9 w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground" />
                  }
                />
              </SearchRow>
              <IconGrid />
              <ActiveIconFooter />
            </IconPicker.Root>
          </div>
        </div>
        <div>
          <div className={label}>Your components</div>
          <div className="overflow-hidden rounded-2xl border bg-popover shadow-2xl">
            <IconPicker.Root
              data-picker="c"
              prefix="ph"
              resolveIcons={resolveIcons}
              columns={6}
              className="isolate flex h-[368px] w-fit flex-col"
            >
              <IconPicker.Search
                placeholder="Search Phosphor…"
                className="h-11 w-full border-b bg-transparent px-4 text-sm outline-hidden placeholder:text-muted-foreground"
              />
              <IconPicker.Viewport className="relative flex-1 px-1.5 pb-1.5 outline-hidden">
                <IconPickerStates />
                <IconPicker.List components={{ Icon: Tile, CategoryHeader: TileHeader }} />
              </IconPicker.Viewport>
            </IconPicker.Root>
          </div>
        </div>
      </div>
      <Chip at={100} className="top-[880px] left-[1420px]">
        Headless
      </Chip>
      <Cursor ref={cursor} />
    </AbsoluteFill>
  );
}

/* 5. End card */

function End() {
  return (
    <AbsoluteFill className="items-center justify-center gap-10">
      <div className="flex items-center gap-8 text-[150px] font-semibold tracking-[-0.04em]">
        <Logo className="size-32" />
        <Scramble text="iconpick" at={4} per={1.2} />
      </div>
      <div className="flex flex-col items-center gap-4 font-mono text-[40px]">
        <Scramble text="npm i iconpick" at={20} per={0.8} />
        <Scramble text="iconpick.hearloop.app" at={30} per={0.6} className="text-muted-foreground" />
      </div>
    </AbsoluteFill>
  );
}

export const DURATION = 600;

export function Film() {
  // Render only after the Geist fonts load, so no frame shows a fallback font.
  const [fonts] = useState(() => delayRender("Load fonts"));
  useEffect(() => {
    document.fonts.ready.then(() => continueRender(fonts));
  }, [fonts]);
  return (
    <Stage>
      <Sequence durationInFrames={45}>
        <Hook />
      </Sequence>
      <Sequence from={45} durationInFrames={120}>
        <Search />
      </Sequence>
      <Sequence from={165} durationInFrames={120}>
        <Sets />
      </Sequence>
      <Sequence from={285} durationInFrames={180}>
        <Libraries />
      </Sequence>
      <Sequence from={465} durationInFrames={135}>
        <End />
      </Sequence>
    </Stage>
  );
}
