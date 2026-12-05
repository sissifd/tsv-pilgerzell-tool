import type { AccessLevel } from '@/lib/types'

export const accessLevels: { value: AccessLevel; label: string; hint: string }[] = [
  { value: 'vorstand', label: 'Vorstand', hint: 'Sieht und bearbeitet alles' },
  { value: 'mitwirkende', label: 'Mitwirkende', hint: 'Sehen nur ausgewählte Events und Spiele' },
  { value: 'aufgaben', label: 'Aufgaben-Zugang', hint: 'Sieht nur die eigenen Aufgaben' },
  { value: 'ohne_zugang', label: 'Ohne Zugang', hint: 'Kann sich nicht anmelden' },
]
