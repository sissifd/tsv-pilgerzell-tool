export type AccessLevel = 'vorstand' | 'mitwirkende' | 'aufgaben' | 'ohne_zugang'

export type Person = { id: string; fullName: string; email: string | null; access: AccessLevel }
