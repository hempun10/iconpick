import {
  type Icon,
  IconPicker,
  type IconPickerListCategoryHeaderProps,
  type IconPickerListIconProps,
  type IconPickerListRowProps,
  IconSvg,
} from "iconpick";
import { SearchIcon } from "lucide-react";
import type { ReactNode } from "react";
import { messages } from "@/messages";

const stateClass = "absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-muted-foreground";

/** Loading, error and empty states, laid over the list. */
export function IconPickerStates() {
  return (
    <>
      <IconPicker.Loading className={stateClass}>{messages.loading}</IconPicker.Loading>
      <IconPicker.Error className={stateClass}>{messages.error}</IconPicker.Error>
      <IconPicker.Empty className={stateClass}>{messages.empty}</IconPicker.Empty>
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

/** The scrolling grid of square icons, under small category headers. */
export function IconGrid() {
  return (
    <IconPicker.Viewport className="relative flex-1 outline-hidden">
      <IconPickerStates />
      <IconPicker.List className="pb-1 select-none" components={components} />
    </IconPicker.Viewport>
  );
}

/** A row with a magnifier, around the picker's search field. */
export function SearchRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 shrink-0 items-center gap-2 border-b px-3">
      <SearchIcon className="size-4 shrink-0 opacity-50" />
      {children}
    </div>
  );
}

/** The hovered or keyboard-chosen icon, with its name. */
export function ActiveIconFooter() {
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
            <span className="text-muted-foreground">{messages.noActiveIcon}</span>
          )
        }
      </IconPicker.ActiveIcon>
    </div>
  );
}

/** A trigger's label: the chosen icon (named for screen readers), or a prompt. */
export function TriggerLabel({ icon }: { icon?: Icon }) {
  if (!icon) return messages.chooseIcon;
  return (
    <>
      <IconSvg icon={icon} className="size-4" />
      <span className="sr-only">{icon.name}</span>
    </>
  );
}
