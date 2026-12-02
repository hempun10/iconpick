import { Input } from "@base-ui/react/input";
import { Popover } from "@base-ui/react/popover";
import {
  type Icon,
  IconPicker,
  type IconPickerListCategoryHeaderProps,
  type IconPickerListIconProps,
  type IconPickerListRowProps,
  IconSvg,
} from "iconpick";
import { SearchIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { PopoverContent, PopoverTrigger, Popover as ShadcnPopover } from "@/components/ui/popover";
import {
  IconPickerContent,
  IconPickerFooter,
  IconPickerSearch,
  IconPicker as ShadcnIconPicker,
} from "../registry/icon-picker";
import "./ui";

/* The parts every example shares: square icons, small category headers, a footer, like Frimousse's examples. */

const stateClass = "absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-muted-foreground";

function States() {
  return (
    <>
      <IconPicker.Loading className={stateClass}>Loading…</IconPicker.Loading>
      <IconPicker.Error className={stateClass}>Couldn't load icons. Check your connection.</IconPicker.Error>
      <IconPicker.Empty className={stateClass}>No icons found.</IconPicker.Empty>
    </>
  );
}

function Row(props: IconPickerListRowProps) {
  return <div {...props} className="scroll-my-1 px-1" />;
}

function SquareIcon({ icon, ...props }: IconPickerListIconProps) {
  return (
    <button {...props} className="flex size-8 items-center justify-center rounded-md data-active:bg-accent">
      <IconSvg icon={icon} className="size-4" />
    </button>
  );
}

function CategoryHeader({ category, ...props }: IconPickerListCategoryHeaderProps) {
  return (
    <div {...props} className="bg-popover px-3 pt-3 pb-1.5 text-xs leading-none text-muted-foreground">
      {category.label}
    </div>
  );
}

const components = { Row, Icon: SquareIcon, CategoryHeader };

function Content() {
  return (
    <IconPicker.Viewport className="relative flex-1 outline-hidden">
      <States />
      <IconPicker.List className="pb-1 select-none" components={components} />
    </IconPicker.Viewport>
  );
}

function Footer() {
  return (
    <div className="flex h-11 w-full max-w-(--iconpick-list-width) items-center gap-2 border-t px-3 text-xs">
      <IconPicker.ActiveIcon>
        {({ icon }) =>
          icon ? (
            <>
              <IconSvg icon={icon} className="size-5 shrink-0" />
              <span className="truncate">{icon.name}</span>
            </>
          ) : (
            <span className="text-muted-foreground">Select an icon…</span>
          )
        }
      </IconPicker.ActiveIcon>
    </div>
  );
}

function SearchRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 shrink-0 items-center gap-2 border-b px-3">
      <SearchIcon className="size-4 shrink-0 opacity-50" />
      {children}
    </div>
  );
}

const rootClass = "isolate flex h-[342px] w-fit flex-col";
const triggerClass = buttonVariants({ variant: "outline" });

function TriggerLabel({ icon }: { icon?: Icon }) {
  return icon ? (
    <>
      <IconSvg icon={icon} className="size-4" />
      <span className="sr-only">{icon.name}</span>
    </>
  ) : (
    "Choose an icon"
  );
}

/* Base UI: its Popover around the picker, its Input as the search field */

export function BaseUIExample() {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<Icon>();
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className={triggerClass} data-testid="base-ui-trigger">
        <TriggerLabel icon={icon} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} className="z-50">
          <Popover.Popup className="overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none">
            <IconPicker.Root
              prefix="tabler"
              columns={8}
              className={rootClass}
              onIconSelect={(icon) => {
                setIcon(icon);
                setOpen(false);
              }}
            >
              <SearchRow>
                <IconPicker.Search
                  placeholder="Search Tabler…"
                  render={
                    <Input className="h-9 w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground" />
                  }
                />
              </SearchRow>
              <Content />
              <Footer />
            </IconPicker.Root>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export const baseUICode = `
import { Input } from "@base-ui/react/input";
import { Popover } from "@base-ui/react/popover";
import { IconPicker, IconSvg } from "iconpick";

<Popover.Root open={open} onOpenChange={setOpen}>
  <Popover.Trigger>{icon ? <IconSvg icon={icon} /> : "Choose an icon"}</Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner sideOffset={6}>
      <Popover.Popup className="rounded-lg bg-popover shadow-md ring-1 ring-foreground/10">
        <IconPicker.Root
          prefix="tabler"
          columns={8}
          className="flex h-[342px] w-fit flex-col"
          onIconSelect={(icon) => {
            setIcon(icon);
            setOpen(false);
          }}
        >
          <IconPicker.Search render={<Input className="h-9 border-b px-3 text-sm outline-hidden" />} />
          <IconPicker.Viewport className="relative flex-1">
            <IconPicker.List components={{ Row, Icon, CategoryHeader }} />
          </IconPicker.Viewport>
        </IconPicker.Root>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`;

/* UI SDK web components: a render function wraps their input around the picker's */

export function UISDKExample() {
  const [icon, setIcon] = useState<Icon>();
  const popover = useRef<HTMLElement & { open: boolean }>(null);
  return (
    <ui-popover ref={popover} data-ui-sdk="">
      <ui-popover-trigger>
        <button type="button" className={triggerClass} data-testid="ui-sdk-trigger">
          <TriggerLabel icon={icon} />
        </button>
      </ui-popover-trigger>
      <ui-popover-content side="bottom" class="overflow-hidden p-0">
        <IconPicker.Root
          prefix="ph"
          columns={8}
          className={rootClass}
          onIconSelect={(icon) => {
            setIcon(icon);
            if (popover.current) popover.current.open = false;
          }}
        >
          <IconPicker.Search
            placeholder="Search Phosphor…"
            render={(props) => (
              <ui-input class="m-2 block">
                <input {...props} className="w-full" />
              </ui-input>
            )}
          />
          <Content />
          <Footer />
        </IconPicker.Root>
      </ui-popover-content>
    </ui-popover>
  );
}

export const uiSdkCode = `
<ui-popover>
  <ui-popover-trigger>
    <button>Choose an icon</button>
  </ui-popover-trigger>
  <ui-popover-content>
    <IconPicker.Root prefix="ph" columns={8} onIconSelect={setIcon}>
      <IconPicker.Search
        render={(props) => (
          <ui-input>
            <input {...props} />
          </ui-input>
        )}
      />
      <IconPicker.Viewport>
        <IconPicker.List components={{ Row, Icon, CategoryHeader }} />
      </IconPicker.Viewport>
    </IconPicker.Root>
  </ui-popover-content>
</ui-popover>`;

/* Your own icons and category headers: bigger square tiles */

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

const shortcut = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K";

/** Opens the picker as a command palette, with ⌘K or Ctrl+K from anywhere on the page. */
export function ComponentsExample() {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<Icon>();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((open) => !open);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="w-60 justify-between bg-background font-normal text-muted-foreground"
            data-testid="command-trigger"
          />
        }
      >
        <span className="flex items-center gap-2">
          <SearchIcon />
          {icon ? (
            <>
              <IconSvg icon={icon} className="size-4 text-foreground" />
              <span className="sr-only">{icon.name}</span>
            </>
          ) : (
            "Search icons…"
          )}
        </span>
        <Kbd>{shortcut}</Kbd>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] max-w-[calc(100%-2rem)] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-fit"
      >
        <DialogTitle className="sr-only">Search icons</DialogTitle>
        <IconPicker.Root
          prefix="mdi"
          columns={10}
          className="isolate flex h-[min(440px,70vh)] w-fit max-w-full flex-col"
          onIconSelect={(icon) => {
            setIcon(icon);
            setOpen(false);
          }}
        >
          <div className="flex h-12 shrink-0 items-center gap-2.5 border-b px-4">
            <SearchIcon className="size-4 shrink-0 opacity-50" />
            <IconPicker.Search
              placeholder="Search Material Design Icons…"
              className="h-12 w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </div>
          <IconPicker.Viewport className="relative flex-1 px-1.5 pb-1.5 outline-hidden">
            <States />
            <IconPicker.List components={{ Icon: Tile, CategoryHeader: TileHeader }} />
          </IconPicker.Viewport>
          <div className="flex h-10 shrink-0 items-center justify-between gap-4 border-t px-3 text-xs text-muted-foreground">
            <IconPicker.ActiveIcon>
              {({ icon }) =>
                icon ? (
                  <span className="flex min-w-0 items-center gap-2 text-foreground">
                    <IconSvg icon={icon} className="size-4 shrink-0" />
                    <span className="truncate">{icon.name}</span>
                  </span>
                ) : (
                  <span />
                )
              }
            </IconPicker.ActiveIcon>
            <span className="flex shrink-0 items-center gap-1.5">
              <Kbd>↵</Kbd> to pick <Kbd>esc</Kbd> to close
            </span>
          </div>
        </IconPicker.Root>
      </DialogContent>
    </Dialog>
  );
}

export const componentsCode = `
import { IconPicker, IconSvg, type IconPickerListIconProps, type IconPickerListCategoryHeaderProps } from "iconpick";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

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

export function IconCommand() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent showCloseButton={false} className="gap-0 p-0 sm:max-w-fit">
        <DialogTitle className="sr-only">Search icons</DialogTitle>
        <IconPicker.Root prefix="mdi" columns={10} className="flex h-[440px] w-fit flex-col" onIconSelect={() => setOpen(false)}>
          <IconPicker.Search className="h-12 border-b px-4 text-sm outline-hidden" />
          <IconPicker.Viewport className="relative flex-1 px-1.5">
            <IconPicker.List components={{ Icon: Tile, CategoryHeader: TileHeader }} />
          </IconPicker.Viewport>
        </IconPicker.Root>
      </DialogContent>
    </Dialog>
  );
}`;

/* shadcn/ui: the registry component in a shadcn Popover */

export function ShadcnExample() {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<Icon>();
  return (
    <ShadcnPopover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" data-testid="shadcn-trigger" />}>
        <TriggerLabel icon={icon} />
      </PopoverTrigger>
      <PopoverContent className="w-fit gap-0 p-0">
        <ShadcnIconPicker
          prefix="lucide"
          className="h-[342px]"
          onIconSelect={(icon) => {
            setIcon(icon);
            setOpen(false);
          }}
        >
          <IconPickerSearch />
          <IconPickerContent />
          <IconPickerFooter />
        </ShadcnIconPicker>
      </PopoverContent>
    </ShadcnPopover>
  );
}

export const shadcnCode = `
import { useState } from "react";
import { IconSvg, type Icon } from "iconpick";
import { Button } from "@/components/ui/button";
import { IconPicker, IconPickerContent, IconPickerFooter, IconPickerSearch } from "@/components/ui/icon-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function IconPickerPopover() {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<Icon>();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" />}>
        {icon ? <IconSvg icon={icon} /> : "Choose an icon"}
      </PopoverTrigger>
      <PopoverContent className="w-fit p-0">
        <IconPicker
          prefix="lucide"
          className="h-[342px]"
          onIconSelect={(icon) => {
            setIcon(icon);
            setOpen(false);
          }}
        >
          <IconPickerSearch />
          <IconPickerContent />
          <IconPickerFooter />
        </IconPicker>
      </PopoverContent>
    </Popover>
  );
}`;
