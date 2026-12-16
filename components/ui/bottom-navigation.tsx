import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const bottomNavigationVariants = cva(
  "group/bottom-navigation fixed inset-x-0 bottom-0 z-10 w-full border-t border-border bg-background/80 text-muted-foreground backdrop-blur-sm",
  {
    variants: {
      variant: {
        default:
          "px-1 pt-1 pb-[calc(--spacing(1)+env(safe-area-inset-bottom,0px))]",
        line: "pb-[env(safe-area-inset-bottom,0px)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function BottomNavigation({
  "aria-label": ariaLabel = "Main",
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"nav"> & VariantProps<typeof bottomNavigationVariants>) {
  return (
    <nav
      aria-label={ariaLabel}
      data-slot="bottom-navigation"
      data-variant={variant}
      className={cn(bottomNavigationVariants({ variant }), className)}
      {...props}
    />
  )
}

function BottomNavigationList({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bottom-navigation-list"
      className={cn(
        "flex min-h-10 w-full items-center justify-around gap-1 group-data-[variant=line]/bottom-navigation:min-h-12 group-data-[variant=line]/bottom-navigation:gap-0",
        className
      )}
      {...props}
    />
  )
}

function BottomNavigationItem({
  className,
  isActive = false,
  disabled = false,
  render,
  ...props
}: useRender.ComponentProps<"a"> & {
  isActive?: boolean
  disabled?: boolean
}) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        "aria-current": isActive ? "page" : undefined,
        "aria-disabled": disabled || undefined,
        tabIndex: disabled ? -1 : undefined,
        className: cn(
          "group/bottom-navigation-item relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md border border-transparent bg-clip-padding px-2 py-1 text-xs/tight font-medium whitespace-nowrap text-muted-foreground transition-all outline-none select-none",
          "hover:text-foreground not-data-active:hover:bg-muted/60 dark:not-data-active:hover:bg-muted/50",
          "data-active:bg-muted data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
          "group-data-[variant=line]/bottom-navigation:rounded-none group-data-[variant=line]/bottom-navigation:py-1.5 group-data-[variant=line]/bottom-navigation:bg-transparent group-data-[variant=line]/bottom-navigation:not-data-active:hover:bg-transparent group-data-[variant=line]/bottom-navigation:data-active:bg-transparent dark:group-data-[variant=line]/bottom-navigation:not-data-active:hover:bg-transparent dark:group-data-[variant=line]/bottom-navigation:data-active:border-transparent dark:group-data-[variant=line]/bottom-navigation:data-active:bg-transparent",
          "after:pointer-events-none after:absolute after:inset-x-2 after:-top-px after:h-0.5 after:rounded-full after:bg-foreground after:opacity-0 after:transition-opacity group-data-[variant=line]/bottom-navigation:data-active:after:opacity-100",
          "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
          "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          "has-data-[slot=bottom-navigation-item-label]:[&_svg:not([class*='size-'])]:size-3.5",
          "pointer-coarse:before:absolute pointer-coarse:before:size-full pointer-coarse:before:min-h-11 pointer-coarse:before:min-w-11",
          "motion-reduce:transition-none",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "bottom-navigation-item",
      active: isActive,
      disabled,
    },
  })
}

function BottomNavigationItemIcon({
  className,
  render,
  ...props
}: useRender.ComponentProps<"span">) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        "aria-hidden": true,
        className: cn("flex shrink-0 items-center justify-center", className),
      },
      props
    ),
    render,
    state: {
      slot: "bottom-navigation-item-icon",
    },
  })
}

function BottomNavigationItemLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"span">) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn("max-w-full truncate text-xs/tight font-medium", className),
      },
      props
    ),
    render,
    state: {
      slot: "bottom-navigation-item-label",
    },
  })
}

export {
  BottomNavigation,
  BottomNavigationList,
  BottomNavigationItem,
  BottomNavigationItemIcon,
  BottomNavigationItemLabel,
  bottomNavigationVariants,
}
