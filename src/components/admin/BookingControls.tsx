'use client'

import { useId, useRef, useState, useTransition } from 'react'
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import { deleteBooking, saveBooking, setBookingStatus } from '@/app/admin/bookings/actions'
import { BOOKING_FIELDS, BOOKING_STATUSES, type BookingTable } from '@/lib/bookings'
import DateInput from '@/components/forms/DateInput'

const input = 'w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30'

const start = (table: BookingTable, row?: any) =>
  Object.fromEntries([
    ...BOOKING_FIELDS[table].map((f) => [f.name, Array.isArray(row?.[f.name]) ? row[f.name].join(', ') : String(row?.[f.name] ?? '')]),
    ['status', row?.status || 'pending'],
  ]) as Record<string, string>

/** Add / edit form in a dialog. */
function BookingDialog({ table, row, trigger }: { table: BookingTable; row?: any; trigger: (open: () => void) => React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const uid = useId()
  const [values, setValues] = useState(() => start(table, row))
  const [error, setError] = useState('')
  const [pending, run] = useTransition()
  const set = (name: string, v: string) => setValues((p) => ({ ...p, [name]: v }))

  const open = () => { setValues(start(table, row)); setError(''); ref.current?.showModal() }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    run(async () => {
      const res = await saveBooking(table, row?.id ?? null, values)
      if (res.success) ref.current?.close()
      else setError(res.error || 'Could not save.')
    })
  }

  return (
    <>
      {trigger(open)}
      <dialog ref={ref} aria-label={row ? 'Edit booking' : 'Add booking'} className="m-auto w-[min(44rem,94vw)] rounded-2xl p-0 text-left backdrop:bg-black/50">
        <form onSubmit={submit} className="max-h-[88vh] overflow-y-auto p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">{row ? 'Edit booking' : 'Add booking'}</h3>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="rounded-full p-2 hover:bg-gray-100"><X size={18} /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {BOOKING_FIELDS[table].map((f) => (
              <div key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <label htmlFor={`${uid}-${f.name}`} className="mb-1 block text-xs font-bold text-gray-600">{f.label}{f.required && ' *'}</label>
                {f.type === 'textarea' ? (
                  <textarea id={`${uid}-${f.name}`} rows={3} className={input} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
                ) : f.type === 'date' ? (
                  <DateInput id={`${uid}-${f.name}`} required={f.required} value={values[f.name].slice(0, 10)} onChange={(v) => set(f.name, v)} className={input} wrapperClassName="w-full" />
                ) : (
                  <input id={`${uid}-${f.name}`} type={f.type === 'list' ? 'text' : f.type || 'text'} min={f.type === 'number' ? 0 : undefined} required={f.required} className={input} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} />
                )}
              </div>
            ))}
            <div>
              <label htmlFor={`${uid}-status`} className="mb-1 block text-xs font-bold text-gray-600">Status</label>
              <select id={`${uid}-status`} className={`${input} capitalize`} value={values.status} onChange={(e) => set('status', e.target.value)}>
                {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <p role="alert" className="mt-3 text-sm font-medium text-red-600">{error}</p>
          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={() => ref.current?.close()} className="rounded-lg border px-5 py-2.5 font-semibold hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-5 py-2.5 font-bold text-white disabled:opacity-50">
              {pending && <Loader2 size={16} className="animate-spin" />} Save
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}

export function AddBooking({ table }: { table: BookingTable }) {
  return (
    <BookingDialog
      table={table}
      trigger={(open) => (
        <button type="button" onClick={open} className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-4 py-2 font-bold text-white hover:bg-charcoal/90">
          <Plus size={16} /> Add booking
        </button>
      )}
    />
  )
}

/** Status, edit and delete for one booking row. */
export function RowControls({ table, row }: { table: BookingTable; row: any }) {
  const [pending, run] = useTransition()
  const [error, setError] = useState('')
  const act = (fn: () => Promise<{ success: boolean; error?: string }>) => run(async () => {
    const res = await fn()
    setError(res.success ? '' : res.error || 'Could not save.')
  })

  return (
    <div className="flex flex-col items-end gap-2">
      <select
        aria-label="Status"
        value={row.status || 'pending'}
        disabled={pending}
        onChange={(e) => act(() => setBookingStatus(table, row.id, e.target.value))}
        className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-xs font-bold capitalize"
      >
        {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <div className="flex gap-1">
        <BookingDialog table={table} row={row} trigger={(open) => (
          <button type="button" onClick={open} aria-label="Edit booking" className="rounded-lg border p-2 text-gray-700 hover:bg-gray-100"><Pencil size={14} /></button>
        )} />
        <button
          type="button"
          disabled={pending}
          aria-label="Delete booking"
          onClick={() => { if (window.confirm('Delete this booking? This cannot be undone.')) act(() => deleteBooking(table, row.id)) }}
          className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
        </button>
      </div>
      {error && <p role="alert" className="max-w-[16rem] text-right text-xs font-medium text-red-600">{error}</p>}
    </div>
  )
}
