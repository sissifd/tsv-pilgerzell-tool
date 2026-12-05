import type { ReactNode } from 'react'
import { Panel } from '@/ui/Panel'

export function StatusPage({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center p-6">
      <Panel className="flex flex-col items-start gap-4 p-6">
        <h1 className="font-display text-2xl font-semibold text-heading">{title}</h1>
        {text && <p className="text-muted">{text}</p>}
        {children}
      </Panel>
    </main>
  )
}
