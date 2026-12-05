import { useAuth } from '@/auth/useAuth'
import { formatLongDate, greeting } from '@/lib/format'
import { EmptyState } from '@/ui/EmptyState'
import { Panel } from '@/ui/Panel'

type Tile = { heading: string; title: string; text: string; tone?: 'navy' }

const myTasks: Tile = { heading: 'Meine Aufgaben', title: 'Noch keine Aufgaben', text: 'Hier erscheinen die Aufgaben, für die du zuständig bist.' }

const boardTiles: Tile[] = [
  { heading: 'Nächste Spiele', title: 'Noch keine Spiele', text: 'Hier erscheinen die nächsten Spiele aller Mannschaften.', tone: 'navy' },
  { heading: 'Anstehende Events', title: 'Noch keine Events', text: 'Hier erscheinen kommende Events mit Hinweisen auf Spiele am selben Tag.' },
  myTasks,
  { heading: 'Einkaufslisten', title: 'Noch keine Listen', text: 'Hier erscheinen die offenen Einkaufslisten für Events und Spiele.' },
  { heading: 'Letzte Sitzung', title: 'Noch keine Sitzung', text: 'Hier erscheint die Zusammenfassung der letzten Sitzung.' },
  { heading: 'Offene Punkte', title: 'Noch nichts offen', text: 'Hier erscheinen Themen, für die noch niemand zuständig ist.' },
]

export function DashboardPage() {
  const { person } = useAuth()
  if (!person) return null
  const now = new Date()
  const tiles = person.access === 'vorstand' ? boardTiles : [myTasks]

  return (
    <>
      <header className="flex flex-col gap-1">
        <span className="text-sm text-muted">{formatLongDate(now)}</span>
        <h1 className="font-display text-[clamp(28px,4vw,34px)] font-semibold text-heading">
          {greeting(now)}, {person.fullName.split(/\s+/)[0]}
        </h1>
      </header>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
        {tiles.map(({ heading, title, text, tone }) => (
          <Panel key={heading} tone={tone} className="flex min-w-0 flex-col gap-1">
            <h2 className="font-display text-xl font-semibold text-heading">{heading}</h2>
            <EmptyState title={title} text={text} />
          </Panel>
        ))}
      </div>
    </>
  )
}
