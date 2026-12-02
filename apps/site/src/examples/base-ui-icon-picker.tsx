import { Input } from "@base-ui/react/input";
import { Popover } from "@base-ui/react/popover";
import { type Icon, IconPicker } from "iconpick";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { messages } from "@/messages";
import { ActiveIconFooter, IconGrid, SearchRow, TriggerLabel } from "./icon-grid";

export function BaseUIIconPicker() {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<Icon>();

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className={buttonVariants({ variant: "outline" })}>
        <TriggerLabel icon={icon} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} className="z-50">
          <Popover.Popup className="overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none">
            <IconPicker.Root
              prefix="tabler"
              columns={8}
              className="isolate flex h-[342px] w-fit flex-col"
              onIconSelect={(icon) => {
                setIcon(icon);
                setOpen(false);
              }}
            >
              <SearchRow>
                <IconPicker.Search
                  placeholder={messages.searchSet("Tabler")}
                  render={
                    <Input className="h-9 w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground" />
                  }
                />
              </SearchRow>
              <IconGrid />
              <ActiveIconFooter />
            </IconPicker.Root>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
