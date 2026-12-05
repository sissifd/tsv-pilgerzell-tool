import { CalendarBlankIcon, ChatCircleTextIcon, CheckSquareIcon, FileTextIcon, HouseIcon, ShoppingCartIcon, SoccerBallIcon, UsersThreeIcon } from '@phosphor-icons/react'

export const pages = {
  overview: { path: '/', label: 'Übersicht', icon: HouseIcon },
  tasks: { path: '/aufgaben', label: 'Aufgaben', icon: CheckSquareIcon },
  calendar: { path: '/termine', label: 'Termine', icon: CalendarBlankIcon },
  matches: { path: '/spielplan', label: 'Spielplan', icon: SoccerBallIcon },
  shopping: { path: '/einkauf', label: 'Einkauf', icon: ShoppingCartIcon },
  meetings: { path: '/sitzungen', label: 'Sitzungen', icon: FileTextIcon },
  assistant: { path: '/assistent', label: 'Assistent', icon: ChatCircleTextIcon },
  people: { path: '/personen', label: 'Personen', icon: UsersThreeIcon },
}

const { overview, tasks, calendar, matches, shopping, meetings, assistant, people } = pages

export const sidebarPages = [overview, tasks, calendar, matches, shopping, meetings, assistant, people]
export const dockPages = [overview, tasks, calendar, shopping, assistant]
export const upcomingPages = [tasks, calendar, matches, shopping, meetings, assistant]
