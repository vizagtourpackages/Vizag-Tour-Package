'use client'

import React, { useState } from 'react'
import { useEditor, EditorContent, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import { TextStyle, Color } from '@tiptap/extension-text-style'
import { TableKit } from '@tiptap/extension-table'
import { TaskList, TaskItem } from '@tiptap/extension-list'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import Youtube from '@tiptap/extension-youtube'
import CharacterCount from '@tiptap/extension-character-count'
import { Extension, Node, mergeAttributes } from '@tiptap/core'
import {
  Bold, Italic, Underline as UnderlineIcon, Link as LinkIcon, Heading2, Heading3, List, ListOrdered, Quote,
  Undo2, Redo2, Strikethrough, Code, SquareCode, Minus, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Highlighter, Table as TableIcon, ListChecks, Subscript as SubIcon, Superscript as SupIcon, Video as YoutubeIcon, RemoveFormatting, Palette, Image as ImageIcon, LayoutGrid, X, Loader2, MousePointerClick,
} from 'lucide-react'
import { compressImage } from '@/lib/compressImage'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

const BUTTON_CLASS =
  'inline-block bg-teal text-white font-bold py-3 px-8 rounded-full shadow-md hover:bg-teal-dark hover:shadow-lg transition-all my-4 text-center no-underline cursor-pointer'

// keep class and style on the nodes that carry layout, so content written with the old editor loads unchanged
const KeepLayoutAttributes = Extension.create({
  name: 'keepLayoutAttributes',
  addGlobalAttributes() {
    return [
      {
        types: ['image', 'link', 'imageRow', 'imageCell'],
        attributes: {
          class: { default: null, parseHTML: (el: HTMLElement) => el.getAttribute('class'), renderHTML: (a: any) => (a.class ? { class: a.class } : {}) },
          style: { default: null, parseHTML: (el: HTMLElement) => el.getAttribute('style'), renderHTML: (a: any) => (a.style ? { style: a.style } : {}) },
        },
      },
    ]
  },
})

/** A row of square photos (2, 3 or 4 per row). */
const ImageRow = Node.create({
  name: 'imageRow',
  group: 'block',
  content: 'imageCell+',
  isolating: true,
  parseHTML: () => [{ tag: 'div', priority: 60, getAttrs: (el) => ((el as HTMLElement).classList.contains('grid') ? null : false) }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes), 0],
})
const ImageCell = Node.create({
  name: 'imageCell',
  content: 'image',
  isolating: true,
  parseHTML: () => [{ tag: 'div', priority: 60, getAttrs: (el) => ((el as HTMLElement).querySelector('img') && !(el as HTMLElement).classList.contains('grid') ? null : false) }],
  renderHTML: ({ HTMLAttributes }) => ['div', mergeAttributes(HTMLAttributes), 0],
})

export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const [showImageRowModal, setShowImageRowModal] = useState(false)
  const [uploading, setUploading] = useState(false)

  const editor = useEditor({
    immediatelyRender: false, // the page is server-rendered first
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3, 4, 5, 6] }, link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener', target: null } } }),
      Image,
      ImageRow,
      ImageCell,
      KeepLayoutAttributes,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      TableKit.configure({ table: { resizable: false } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Subscript,
      Superscript,
      Youtube.configure({ nocookie: true, width: 640, height: 360 }),
      CharacterCount,
      Placeholder.configure({ placeholder: placeholder || 'Start writing…' }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class: 'rich-content min-h-[300px] max-h-[800px] overflow-y-auto p-4 focus:outline-none',
        'aria-label': 'Content editor',
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  })

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: !!editor?.isActive('bold'), italic: !!editor?.isActive('italic'), underline: !!editor?.isActive('underline'),
      link: !!editor?.isActive('link'), h2: !!editor?.isActive('heading', { level: 2 }), h3: !!editor?.isActive('heading', { level: 3 }),
      ul: !!editor?.isActive('bulletList'), task: !!editor?.isActive('taskList'),
      strike: !!editor?.isActive('strike'), code: !!editor?.isActive('code'), codeBlock: !!editor?.isActive('codeBlock'),
      sub: !!editor?.isActive('subscript'), sup: !!editor?.isActive('superscript'), highlight: !!editor?.isActive('highlight'),
      inTable: !!editor?.isActive('table'),
      heading: ([1, 2, 3, 4, 5, 6].find((l) => editor?.isActive('heading', { level: l })) ?? 0) as number,
      align: (['center', 'right', 'justify'].find((x) => editor?.isActive({ textAlign: x })) ?? 'left') as string,
      color: (editor?.getAttributes('textStyle').color as string | undefined) ?? '#0c1d33',
      words: editor?.storage.characterCount?.words?.() ?? 0, ol: !!editor?.isActive('orderedList'), quote: !!editor?.isActive('blockquote'),
      canUndo: !!editor?.can().undo(), canRedo: !!editor?.can().redo(),
    }),
  })

  const a: Partial<NonNullable<typeof active>> = active ?? {}

  const uploadFile = async (original: File): Promise<string> => {
    const file = await compressImage(original)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: `blog/${fileName}`, contentType: file.type }),
    })
    if (!res.ok) throw new Error('Failed to get upload URL')
    const { uploadUrl, fileUrl } = await res.json()
    const uploadRes = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
    if (!uploadRes.ok) throw new Error('Failed to upload image')
    return fileUrl
  }

  if (!editor) return <div className="min-h-[360px] rounded-xl border bg-gray-50" aria-busy="true" />

  const handleLink = () => {
    const previous = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Link URL (leave empty to remove the link):', previous || 'https://')
    if (url === null) return
    if (url.trim() === '' || url.trim() === 'https://') editor.chain().focus().extendMarkRange('link').unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  const handleAddButton = () => {
    const text = window.prompt('Button text (e.g. Book Now):')
    if (!text) return
    const url = window.prompt('Button link URL:')
    if (!url) return
    editor.chain().focus().insertContent({ type: 'text', text, marks: [{ type: 'link', attrs: { href: url.trim(), class: BUTTON_CLASS } }] }).insertContent(' ').run()
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploading(true)
      const url = await uploadFile(file)
      editor.chain().focus().setImage({ src: url, alt: 'Uploaded image', class: 'rounded-xl my-4 max-w-full h-auto' } as any).run()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const insertRow = (urls: string[], columns: number) => {
    const gridCols = columns === 2 ? 'grid-cols-2' : columns === 3 ? 'grid-cols-3' : 'grid-cols-2 md:grid-cols-4'
    editor.chain().focus().insertContent({
      type: 'imageRow',
      attrs: { class: `grid ${gridCols} gap-4 my-6` },
      content: urls.map((src) => ({
        type: 'imageCell',
        attrs: { class: 'aspect-square relative overflow-hidden rounded-xl bg-gray-100', style: 'aspect-ratio: 1/1; position: relative;' },
        content: [{ type: 'image', attrs: { src, alt: 'Grid image', style: 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; margin: 0;' } }],
      })),
    }).run()
    setShowImageRowModal(false)
  }

  const run = (fn: () => void) => () => { fn() }

  return (
    <div className="border rounded-xl bg-white overflow-hidden flex flex-col">
      <div role="toolbar" aria-label="Formatting" className="bg-gray-50 border-b p-2 flex flex-wrap items-center gap-1">
        <select
          aria-label="Text style"
          value={a.heading ?? 0}
          onChange={(e) => {
            const level = Number(e.target.value)
            if (level === 0) editor.chain().focus().setParagraph().run()
            else editor.chain().focus().setHeading({ level: level as 1 | 2 | 3 | 4 | 5 | 6 }).run()
          }}
          className="h-9 rounded border border-gray-300 bg-white px-2 text-sm font-medium text-gray-800"
        >
          <option value={0}>Paragraph</option>
          {[1, 2, 3, 4, 5, 6].map((l) => <option key={l} value={l}>Heading {l}</option>)}
        </select>
        <Divider />
        <ToolbarButton icon={<Bold size={16} />} on={a.bold} onClick={run(() => editor.chain().focus().toggleBold().run())} tooltip="Bold" />
        <ToolbarButton icon={<Italic size={16} />} on={a.italic} onClick={run(() => editor.chain().focus().toggleItalic().run())} tooltip="Italic" />
        <ToolbarButton icon={<UnderlineIcon size={16} />} on={a.underline} onClick={run(() => editor.chain().focus().toggleUnderline().run())} tooltip="Underline" />
        <ToolbarButton icon={<Strikethrough size={16} />} on={a.strike} onClick={run(() => editor.chain().focus().toggleStrike().run())} tooltip="Strikethrough" />
        <ToolbarButton icon={<SubIcon size={16} />} on={a.sub} onClick={run(() => editor.chain().focus().toggleSubscript().run())} tooltip="Subscript" />
        <ToolbarButton icon={<SupIcon size={16} />} on={a.sup} onClick={run(() => editor.chain().focus().toggleSuperscript().run())} tooltip="Superscript" />
        <label className="relative grid size-9 cursor-pointer place-items-center rounded hover:bg-gray-200 focus-within:ring-2 focus-within:ring-teal" title="Text colour">
          <Palette size={16} aria-hidden style={{ color: a.color }} />
          <span className="sr-only">Text colour</span>
          <input type="color" value={a.color || '#0c1d33'} onChange={(e) => editor.chain().focus().setColor(e.target.value).run()} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <ToolbarButton icon={<Highlighter size={16} />} on={a.highlight} onClick={run(() => editor.chain().focus().toggleHighlight({ color: '#fef08a' }).run())} tooltip="Highlight" />
        <ToolbarButton icon={<RemoveFormatting size={16} />} onClick={run(() => editor.chain().focus().unsetAllMarks().clearNodes().run())} tooltip="Clear formatting" />
        <Divider />
        <ToolbarButton icon={<AlignLeft size={16} />} on={a.align === 'left'} onClick={run(() => editor.chain().focus().setTextAlign('left').run())} tooltip="Align left" />
        <ToolbarButton icon={<AlignCenter size={16} />} on={a.align === 'center'} onClick={run(() => editor.chain().focus().setTextAlign('center').run())} tooltip="Align centre" />
        <ToolbarButton icon={<AlignRight size={16} />} on={a.align === 'right'} onClick={run(() => editor.chain().focus().setTextAlign('right').run())} tooltip="Align right" />
        <ToolbarButton icon={<AlignJustify size={16} />} on={a.align === 'justify'} onClick={run(() => editor.chain().focus().setTextAlign('justify').run())} tooltip="Justify" />
        <Divider />
        <ToolbarButton icon={<List size={16} />} on={a.ul} onClick={run(() => editor.chain().focus().toggleBulletList().run())} tooltip="Bullet list" />
        <ToolbarButton icon={<ListOrdered size={16} />} on={a.ol} onClick={run(() => editor.chain().focus().toggleOrderedList().run())} tooltip="Numbered list" />
        <ToolbarButton icon={<ListChecks size={16} />} on={a.task} onClick={run(() => editor.chain().focus().toggleTaskList().run())} tooltip="Checklist" />
        <ToolbarButton icon={<Quote size={16} />} on={a.quote} onClick={run(() => editor.chain().focus().toggleBlockquote().run())} tooltip="Quote" />
        <ToolbarButton icon={<Code size={16} />} on={a.code} onClick={run(() => editor.chain().focus().toggleCode().run())} tooltip="Inline code" />
        <ToolbarButton icon={<SquareCode size={16} />} on={a.codeBlock} onClick={run(() => editor.chain().focus().toggleCodeBlock().run())} tooltip="Code block" />
        <ToolbarButton icon={<Minus size={16} />} onClick={run(() => editor.chain().focus().setHorizontalRule().run())} tooltip="Divider line" />
        <Divider />
        <ToolbarButton icon={<LinkIcon size={16} />} on={a.link} onClick={handleLink} tooltip="Link" />
        <label className="p-2 hover:bg-gray-200 rounded cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-teal" title="Insert image">
          {uploading ? <Loader2 size={16} className="animate-spin text-teal" aria-hidden /> : <ImageIcon size={16} aria-hidden />}
          <span className="sr-only">Insert image</span>
          <input type="file" className="sr-only" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
        </label>
        <button type="button" onClick={() => setShowImageRowModal(true)} className="p-2 hover:bg-gray-200 rounded transition-colors flex items-center gap-1.5 text-sm font-medium text-gray-700" title="Insert image row">
          <LayoutGrid size={16} aria-hidden /> Image Row
        </button>
        <ToolbarButton icon={<YoutubeIcon size={16} />} onClick={() => {
          const url = window.prompt('YouTube video link:')
          if (url?.trim()) editor.chain().focus().setYoutubeVideo({ src: url.trim() }).run()
        }} tooltip="YouTube video" />
        <ToolbarButton icon={<TableIcon size={16} />} on={a.inTable} onClick={run(() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())} tooltip="Insert table" />
        <button type="button" onClick={handleAddButton} className="p-2 hover:bg-gray-200 rounded transition-colors flex items-center gap-1.5 text-sm font-medium text-gray-700" title="Insert call to action button">
          <MousePointerClick size={16} aria-hidden /> Add Button
        </button>
        <span className="ml-auto flex gap-1">
          <ToolbarButton icon={<Undo2 size={16} />} disabled={!a.canUndo} onClick={run(() => editor.chain().focus().undo().run())} tooltip="Undo" />
          <ToolbarButton icon={<Redo2 size={16} />} disabled={!a.canRedo} onClick={run(() => editor.chain().focus().redo().run())} tooltip="Redo" />
        </span>
      </div>

      {a.inTable && (
        <div role="toolbar" aria-label="Table" className="flex flex-wrap items-center gap-1 border-b bg-teal/5 p-2 text-sm">
          <span className="mr-1 font-semibold text-gray-700">Table:</span>
          {([
            ['Row above', () => editor.chain().focus().addRowBefore().run()],
            ['Row below', () => editor.chain().focus().addRowAfter().run()],
            ['Delete row', () => editor.chain().focus().deleteRow().run()],
            ['Column left', () => editor.chain().focus().addColumnBefore().run()],
            ['Column right', () => editor.chain().focus().addColumnAfter().run()],
            ['Delete column', () => editor.chain().focus().deleteColumn().run()],
            ['Header row', () => editor.chain().focus().toggleHeaderRow().run()],
            ['Merge / split', () => editor.chain().focus().mergeOrSplit().run()],
            ['Delete table', () => editor.chain().focus().deleteTable().run()],
          ] as [string, () => void][]).map(([label, fn]) => (
            <button key={label} type="button" onClick={fn} className="rounded border border-gray-300 bg-white px-2.5 py-1.5 font-medium text-gray-800 hover:bg-gray-100">{label}</button>
          ))}
        </div>
      )}

      <EditorContent editor={editor} />
      <p className="border-t bg-gray-50 px-3 py-1.5 text-xs text-gray-500" aria-live="off">{a.words ?? 0} words</p>

      {showImageRowModal && <ImageRowModal onClose={() => setShowImageRowModal(false)} onInsert={insertRow} uploadFile={uploadFile} />}
    </div>
  )
}

function Divider() {
  return <div className="w-px h-6 bg-gray-300 mx-1" aria-hidden />
}

function ToolbarButton({ icon, onClick, tooltip, on, disabled }: { icon: React.ReactNode; onClick: () => void; tooltip: string; on?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={tooltip}
      aria-pressed={on === undefined ? undefined : on}
      className={`p-2 rounded transition-colors text-gray-700 hover:bg-gray-200 disabled:opacity-35 ${on ? 'bg-gray-200 text-teal' : ''}`}
      title={tooltip}
    >
      {icon}
    </button>
  )
}

function ImageRowModal({ onClose, onInsert, uploadFile }: { onClose: () => void, onInsert: (urls: string[], columns: number) => void, uploadFile: (file: File) => Promise<string> }) {
  const [columns, setColumns] = useState(2)
  const [images, setImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)

  const handleMultipleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    try {
      setUploading(true)
      const newImages = [...images]
      for (let i = 0; i < e.target.files.length; i++) {
        const url = await uploadFile(e.target.files[i])
        newImages.push(url)
      }
      setImages(newImages)
    } catch (err: any) {
      alert(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleInsert = () => {
    if (images.length === 0) return
    onInsert(images, columns)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="font-bold text-lg">Insert Image Row</h3>
          <button type="button" onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full"><X size={20} /></button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Columns (Images per row)</label>
            <div className="flex gap-2">
              {[2, 3, 4].map(num => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setColumns(num)}
                  className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-colors ${columns === num ? 'bg-teal text-white border-teal' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'}`}
                >
                  {num} Columns
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Select Images</label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center bg-gray-50 min-h-[120px]">
              {uploading ? (
                <div className="flex flex-col items-center text-gray-500">
                  <Loader2 className="animate-spin mb-2 text-teal" size={24} />
                  <span className="text-sm">Uploading images...</span>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center text-gray-500 hover:text-teal transition-colors">
                  <ImageIcon size={32} className="mb-2" />
                  <span className="text-sm font-medium">Click to upload multiple images</span>
                  <input type="file" multiple accept="image/*" className="hidden" onChange={handleMultipleUpload} />
                </label>
              )}
            </div>
            
            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <div key={idx} className="aspect-square relative rounded-lg overflow-hidden border">
                    <img src={img} className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 bg-white rounded-full p-0.5 text-red-500 shadow"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t flex justify-end gap-3 bg-gray-50">
          <button type="button" onClick={onClose} className="px-5 py-2 rounded-lg font-medium border bg-white hover:bg-gray-50">Cancel</button>
          <button type="button" onClick={handleInsert} disabled={images.length === 0 || uploading} className="px-5 py-2 rounded-lg font-medium bg-teal text-white hover:bg-teal-dark disabled:opacity-50">
            Insert Images
          </button>
        </div>
      </div>
    </div>
  )
}
