import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const tones = { surface: 'bg-surface text-ink', navy: 'bg-navy text-on-dark' }

export function Panel({ tone = 'surface', className, ...props }: ComponentProps<'div'> & { tone?: keyof typeof tones }) {
  return <div className={cn('rounded-card p-5 shadow-bezel', tones[tone], className)} {...props} />
}
