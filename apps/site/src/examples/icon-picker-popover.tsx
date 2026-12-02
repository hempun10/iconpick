import type { Icon } from "iconpick";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconPicker, IconPickerContent, IconPickerFooter, IconPickerSearch } from "@/components/ui/icon-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TriggerLabel } from "./icon-grid";

export function IconPickerPopover() {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<Icon>();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" />}>
        <TriggerLabel icon={icon} />
      </PopoverTrigger>
      <PopoverContent className="w-fit gap-0 p-0">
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
}
