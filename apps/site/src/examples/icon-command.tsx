import {
  type Icon,
  IconPicker,
  type IconPickerListCategoryHeaderProps,
  type IconPickerListIconProps,
  IconSvg,
} from "iconpick";
import { SearchIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { messages } from "@/messages";
import { IconPickerStates } from "./icon-grid";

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

const components = { Icon: Tile, CategoryHeader: TileHeader };
const shortcut = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K";

/** The picker as a command palette, opened with ⌘K or Ctrl+K from anywhere on the page. */
export function IconCommand() {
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
          <Button variant="outline" className="w-60 justify-between bg-background font-normal text-muted-foreground" />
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
            messages.searchIcons
          )}
        </span>
        <Kbd>{shortcut}</Kbd>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="top-[12vh] max-w-[calc(100%-2rem)] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-fit"
      >
        <DialogTitle className="sr-only">{messages.searchIconsTitle}</DialogTitle>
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
              placeholder={messages.searchSet("Material Design Icons")}
              className="h-12 w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </div>
          <IconPicker.Viewport className="relative flex-1 px-1.5 pb-1.5 outline-hidden">
            <IconPickerStates />
            <IconPicker.List components={components} />
          </IconPicker.Viewport>
          <div className="flex h-10 shrink-0 items-center justify-between gap-4 border-t px-3 text-xs text-muted-foreground">
            <IconPicker.ActiveIcon>
              {({ icon }) => (
                <span className="flex min-w-0 items-center gap-2 text-foreground">
                  {icon && <IconSvg icon={icon} className="size-4 shrink-0" />}
                  <span className="truncate">{icon?.name}</span>
                </span>
              )}
            </IconPicker.ActiveIcon>
            <span className="flex shrink-0 items-center gap-1.5">
              <Kbd>↵</Kbd> {messages.toPick} <Kbd>esc</Kbd> {messages.toClose}
            </span>
          </div>
        </IconPicker.Root>
      </DialogContent>
    </Dialog>
  );
}
