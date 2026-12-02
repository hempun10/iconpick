"use client";

import {
  type IconPickerListCategoryHeaderProps,
  type IconPickerListIconProps,
  type IconPickerListRowProps,
  IconPicker as IconPickerPrimitive,
  IconSvg,
} from "iconpick";
import { LoaderIcon, SearchIcon } from "lucide-react";
import type * as React from "react";

import { cn } from "@/lib/utils";

// The component's own strings, gathered here so they're easy to translate.
const messages = {
  empty: "No icons found.",
  idle: "Type to search icons.",
  noActiveIcon: "Select an icon…",
};

function IconPicker({ className, ...props }: React.ComponentProps<typeof IconPickerPrimitive.Root>) {
  return (
    <IconPickerPrimitive.Root
      className={cn(
        "bg-popover text-popover-foreground isolate flex h-[368px] w-fit flex-col overflow-hidden rounded-md",
        className,
      )}
      data-slot="icon-picker"
      {...props}
    />
  );
}

function IconPickerSearch({ className, ...props }: React.ComponentProps<typeof IconPickerPrimitive.Search>) {
  return (
    <div className={cn("flex h-9 items-center gap-2 border-b px-3", className)} data-slot="icon-picker-search-wrapper">
      <SearchIcon className="size-4 shrink-0 opacity-50" />
      <IconPickerPrimitive.Search
        className="outline-hidden placeholder:text-muted-foreground flex h-10 w-full rounded-md bg-transparent py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-search-cancel-button]:hidden"
        data-slot="icon-picker-search"
        {...props}
      />
    </div>
  );
}

function IconPickerRow({ className, ...props }: IconPickerListRowProps) {
  return <div {...props} className={cn("scroll-my-1 px-1", className)} data-slot="icon-picker-row" />;
}

function IconPickerIcon({ icon, className, ...props }: IconPickerListIconProps) {
  return (
    <button
      {...props}
      className={cn("data-[active]:bg-accent flex size-8 items-center justify-center rounded-sm text-base", className)}
      data-slot="icon-picker-icon"
    >
      <IconSvg icon={icon} className="size-4" />
    </button>
  );
}

function IconPickerCategoryHeader({ category, className, ...props }: IconPickerListCategoryHeaderProps) {
  return (
    <div
      {...props}
      className={cn("bg-popover text-muted-foreground px-3 pb-2 pt-3.5 text-xs leading-none", className)}
      data-slot="icon-picker-category-header"
    >
      {category.label}
    </div>
  );
}

function IconPickerContent({ className, ...props }: React.ComponentProps<typeof IconPickerPrimitive.Viewport>) {
  return (
    <IconPickerPrimitive.Viewport
      className={cn("outline-hidden relative flex-1", className)}
      data-slot="icon-picker-viewport"
      {...props}
    >
      <IconPickerPrimitive.Loading
        className="absolute inset-0 flex items-center justify-center text-muted-foreground"
        data-slot="icon-picker-loading"
      >
        <LoaderIcon className="size-4 animate-spin" />
      </IconPickerPrimitive.Loading>
      <IconPickerPrimitive.Error
        className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-muted-foreground"
        data-slot="icon-picker-error"
      >
        Couldn't load icons. Check your connection and try again.
      </IconPickerPrimitive.Error>
      <IconPickerPrimitive.Empty
        className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground"
        data-slot="icon-picker-empty"
      >
        {({ search }) => (search ? messages.empty : messages.idle)}
      </IconPickerPrimitive.Empty>
      <IconPickerPrimitive.List
        className="select-none pb-1"
        components={{ Row: IconPickerRow, Icon: IconPickerIcon, CategoryHeader: IconPickerCategoryHeader }}
        data-slot="icon-picker-list"
      />
    </IconPickerPrimitive.Viewport>
  );
}

function IconPickerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("max-w-(--iconpick-viewport-width) flex w-full min-w-0 items-center gap-1 border-t p-2", className)}
      data-slot="icon-picker-footer"
      {...props}
    >
      <IconPickerPrimitive.ActiveIcon>
        {({ icon }) =>
          icon ? (
            <>
              <div className="flex size-7 flex-none items-center justify-center text-lg">
                <IconSvg icon={icon} />
              </div>
              <span className="text-secondary-foreground truncate text-xs">{icon.name}</span>
            </>
          ) : (
            <span className="text-muted-foreground ml-1.5 flex h-7 items-center truncate text-xs">
              {messages.noActiveIcon}
            </span>
          )
        }
      </IconPickerPrimitive.ActiveIcon>
    </div>
  );
}

export { IconPicker, IconPickerContent, IconPickerFooter, IconPickerSearch };
