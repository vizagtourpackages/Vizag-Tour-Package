'use client'

import { useState } from 'react'
import DateInput from '@/components/forms/DateInput'

const box = 'rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/30'

/** Date (dd/mm/yyyy) plus time, submitted under `name` as yyyy-mm-ddThh:mm like a datetime-local field. */
export default function DateTimeInput({ name, defaultValue = '' }: { name: string; defaultValue?: string }) {
  const [date, setDate] = useState(defaultValue.slice(0, 10))
  const [time, setTime] = useState(defaultValue.slice(11, 16))
  return (
    <div className="flex flex-wrap gap-2">
      <DateInput value={date} onChange={setDate} className={box} wrapperClassName="w-48" aria-label="Date" />
      <input type="time" value={time} onChange={e => setTime(e.target.value)} className={box} aria-label="Time" />
      <input type="hidden" name={name} value={date ? `${date}T${time || '00:00'}` : ''} />
    </div>
  )
}
