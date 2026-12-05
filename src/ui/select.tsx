import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import { Select as SelectPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value

export function SelectTrigger({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger className={cn('flex min-h-11 w-full items-center justify-between gap-2 rounded-field border border-line-strong bg-surface px-3 text-base text-ink disabled:opacity-50', className)} {...props}>
      {children}
      <SelectPrimitive.Icon>
        <CaretDownIcon weight="light" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

export function SelectContent({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content position="popper" sideOffset={4} className={cn('z-40 min-w-(--radix-select-trigger-width) rounded-inner bg-surface p-1 text-ink shadow-bezel', className)} {...props}>
        <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-field px-3 outline-none data-highlighted:bg-tint', className)} {...props}>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator>
        <CheckIcon weight="light" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}
