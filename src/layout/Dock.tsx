import { NavLink } from 'react-router'
import { dockPages } from './navigation'

export function Dock() {
  return (
    <nav aria-label="Hauptnavigation" className="dock fixed inset-x-3.5 bottom-[max(14px,env(safe-area-inset-bottom))] z-20 mx-auto max-w-lg lg:hidden">
      {dockPages.map(({ path, label, icon: Icon }) => (
        <NavLink key={path} to={path} end={path === '/'} className="tab">
          <Icon weight="light" size={22} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
