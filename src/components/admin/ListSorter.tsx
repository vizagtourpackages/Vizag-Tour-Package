'use client'

import { useState, useTransition } from 'react'
import { ArrowDown, ArrowUp, Check, GripVertical, Loader2 } from 'lucide-react'
import { reorderRows } from '@/app/admin/reorder'

type Item = { id: string; title: string; duration?: string }

/** Drag rows (or use the arrows) to set the order of the packages page and the comparison table. */
export default function ListSorter({ table, items, noun = 'item' }: { table: string; items: Item[]; noun?: string }) {
  const [list, setList] = useState(items)
  const [dragging, setDragging] = useState<number | null>(null)
  const [dirty, setDirty] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()

  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length || from === to) return
    const next = [...list]
    next.splice(to, 0, next.splice(from, 1)[0])
    setList(next); setDirty(true); setMsg(null)
  }
  const save = () => start(async () => {
    const res = await reorderRows(table, list.map(i => i.id))
    setMsg(res.success ? { ok: true, text: 'Order saved.' } : { ok: false, text: res.error || 'Could not save the order.' })
    if (res.success) setDirty(false)
  })

  return (
    <details className="mb-6 rounded-xl border border-gray-200 bg-white">
      <summary className="cursor-pointer px-5 py-3 font-bold text-gray-900">Change order</summary>
      <div className="px-5 pb-5">
      <p className="mb-3 text-sm text-gray-500">{`Drag a ${noun} up or down, then save. The same order is used on the website.`}</p>
      <ol className="space-y-1.5">
        {list.map((p, i) => (
          <li
            key={p.id}
            draggable
            onDragStart={() => setDragging(i)}
            onDragOver={e => { e.preventDefault(); if (dragging !== null && dragging !== i) { move(dragging, i); setDragging(i) } }}
            onDragEnd={() => setDragging(null)}
            className={`flex items-center gap-3 rounded-lg border bg-gray-50 px-3 py-2 ${dragging === i ? 'border-teal opacity-60' : 'border-gray-200'}`}
          >
            <GripVertical size={18} className="shrink-0 cursor-grab text-gray-400" aria-hidden />
            <span className="w-6 text-sm font-bold text-gray-400">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-medium text-gray-900">{p.title}</span>
            <span className="hidden text-xs text-gray-500 sm:inline">{p.duration}</span>
            <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move ${p.title} up`} className="rounded p-1 hover:bg-gray-200 disabled:opacity-30"><ArrowUp size={16} aria-hidden /></button>
            <button type="button" onClick={() => move(i, i + 1)} disabled={i === list.length - 1} aria-label={`Move ${p.title} down`} className="rounded p-1 hover:bg-gray-200 disabled:opacity-30"><ArrowDown size={16} aria-hidden /></button>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" onClick={save} disabled={!dirty || pending} className="inline-flex items-center gap-2 rounded-lg bg-charcoal px-4 py-2 font-bold text-white disabled:opacity-50">
          {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save order
        </button>
        <p role="status" className={`text-sm font-medium ${msg?.ok ? 'text-emerald-700' : 'text-red-600'}`}>
          {msg ? <span className="inline-flex items-center gap-1">{msg.ok && <Check size={16} aria-hidden />}{msg.text}</span> : dirty ? <span className="text-gray-500">Unsaved order</span> : null}
        </p>
      </div>
      </div>
    </details>
  )
}
