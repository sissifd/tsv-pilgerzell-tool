import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn('min-h-11 w-full rounded-field border border-line-strong bg-surface px-3 text-base text-ink disabled:opacity-50', className)} {...props} />
}
