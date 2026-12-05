import { TrashIcon } from '@phosphor-icons/react'
import { AlertDialog } from 'radix-ui'
import { Button } from '@/ui/button'

export function RemoveButton({ name, onConfirm }: { name: string; onConfirm: () => void }) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button variant="ghost" className="size-11 flex-none px-0" aria-label={`${name} entfernen`}>
          <TrashIcon weight="light" size={20} aria-hidden="true" />
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-30 bg-black/50" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-40 flex w-[min(420px,calc(100%-32px))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-card bg-surface p-6 text-ink shadow-bezel">
          <AlertDialog.Title className="font-display text-xl font-semibold text-heading">{name} entfernen?</AlertDialog.Title>
          <AlertDialog.Description className="text-muted">Die Person verliert ihren Zugang.</AlertDialog.Description>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary">Abbrechen</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button onClick={onConfirm}>Entfernen</Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
