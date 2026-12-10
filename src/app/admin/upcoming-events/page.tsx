import { createClient } from '@/lib/supabase/server'
import ListSorter from '@/components/admin/ListSorter'
import { sortByDisplayOrder } from '@/lib/content'
import Link from 'next/link'
import { Plus, Edit2, Check, X } from 'lucide-react'
import { deleteEvent, togglePublish } from './actions'
import DeleteButton from '@/components/admin/DeleteButton'

export default async function UpcomingEventsPage() {
  const supabase = await createClient()
  const { data: events } = await supabase.from('upcoming_events').select('*').order('created_at', { ascending: false })

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Upcoming Events</h2>
          <p className="mt-1 text-gray-500">Manage festivals, concerts, and seasonal activities.</p>
        </div>
        <Link 
          href="/admin/upcoming-events/new" 
          className="bg-charcoal hover:bg-charcoal/90 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
        >
          <Plus size={18} />
          Add New
        </Link>
      </div>

      {events && events.length > 1 && (
        <ListSorter table="upcoming_events" noun="event" items={sortByDisplayOrder(events).map((r: any) => ({ id: r.id, title: r.title }))} />
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm font-semibold text-gray-600">
              <th className="p-4 w-16">Image</th>
              <th className="p-4">Title</th>
              <th className="p-4">Date / Year</th>
              <th className="p-4">Category</th>
              <th className="p-4 text-center">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events?.map((evt) => (
              <tr key={evt.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                <td className="p-4">
                  {evt.image_url ? (
                    <img src={evt.image_url} alt="" className="w-12 h-12 rounded object-cover" />
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500">N/A</div>
                  )}
                </td>
                <td className="p-4 font-medium text-gray-900">{evt.title}</td>
                <td className="p-4 text-gray-600">{evt.date}</td>
                <td className="p-4 text-gray-600">{evt.category}</td>
                <td className="p-4 text-center">
                  <form action={togglePublish.bind(null, evt.id, !evt.is_published)}>
                    <button type="submit" className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${evt.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {evt.is_published ? <Check size={12} /> : <X size={12} />}
                      {evt.is_published ? 'Published' : 'Draft'}
                    </button>
                  </form>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/admin/upcoming-events/${evt.id}`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Edit2 size={18} />
                    </Link>
                    <form action={deleteEvent.bind(null, evt.id)}>
                      <DeleteButton />
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {(!events || events.length === 0) && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  No upcoming events found. Click "Add New" to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
