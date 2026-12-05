import { useState, type ReactNode } from 'react'
import { Button } from '@/ui/button'
import { useAuth } from './useAuth'

export function SignOutButton({ className, label, children = 'Abmelden' }: { className?: string; label?: string; children?: ReactNode }) {
  const { signOut } = useAuth()
  const [failed, setFailed] = useState(false)

  return (
    <>
      <Button className={className} aria-label={label} onClick={() => void signOut().catch(() => setFailed(true))}>
        {children}
      </Button>
      {failed && <p role="alert" className="basis-full text-sm">Das Abmelden hat nicht geklappt. Versuch es noch einmal.</p>}
    </>
  )
}
