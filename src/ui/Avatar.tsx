export function Avatar({ name }: { name: string }) {
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')
  return (
    <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-full bg-accent-tint text-[13px] font-semibold text-accent-strong">
      {initials}
    </span>
  )
}
