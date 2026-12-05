import type { ReactNode } from 'react'

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2 py-4">
      <h3 className="font-display text-lg font-semibold text-heading">{title}</h3>
      <p className="text-muted">{text}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
