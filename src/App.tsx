import { EmptyState } from '@/ui/EmptyState'
import { Panel } from '@/ui/Panel'

export function App() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <h1 className="font-display text-3xl font-semibold text-heading">Vereins-Planner</h1>
      <Panel>
        <EmptyState title="Noch im Aufbau" text="Anmeldung und Übersicht folgen als Nächstes." />
      </Panel>
    </main>
  )
}
