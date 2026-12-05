export function Brand({ subtitle }: { subtitle?: string }) {
  return (
    <>
      <span aria-hidden="true" className="flex size-10 flex-none items-center justify-center rounded-field bg-accent font-display text-lg font-semibold text-on-dark">P</span>
      <span className="flex flex-col">
        <span translate="no" className="text-[15px] font-semibold text-on-dark">TSV Pilgerzell</span>
        {subtitle && <span className="text-xs text-on-navy-muted">{subtitle}</span>}
      </span>
    </>
  )
}
