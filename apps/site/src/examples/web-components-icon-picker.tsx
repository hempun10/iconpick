import { type Icon, IconPicker } from "iconpick";
import { useRef, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { messages } from "@/messages";
import { ActiveIconFooter, IconGrid, TriggerLabel } from "./icon-grid";

export function WebComponentsIconPicker() {
  const [icon, setIcon] = useState<Icon>();
  const popover = useRef<HTMLElement & { open: boolean }>(null);

  return (
    <ui-popover ref={popover}>
      <ui-popover-trigger>
        <button type="button" className={buttonVariants({ variant: "outline" })}>
          <TriggerLabel icon={icon} />
        </button>
      </ui-popover-trigger>
      <ui-popover-content side="bottom" class="overflow-hidden p-0">
        <IconPicker.Root
          prefix="ph"
          columns={8}
          className="isolate flex h-[342px] w-fit flex-col"
          onIconSelect={(icon) => {
            setIcon(icon);
            if (popover.current) popover.current.open = false;
          }}
        >
          <IconPicker.Search
            placeholder={messages.searchSet("Phosphor")}
            render={(props) => (
              <ui-input class="m-2 block">
                <input {...props} className="w-full" />
              </ui-input>
            )}
          />
          <IconGrid />
          <ActiveIconFooter />
        </IconPicker.Root>
      </ui-popover-content>
    </ui-popover>
  );
}
