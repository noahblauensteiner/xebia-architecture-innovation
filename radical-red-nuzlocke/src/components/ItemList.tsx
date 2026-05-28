import { useState } from 'react'
import type { Item, ItemTag } from '../types'

interface ItemListProps {
  items: Item[]
}

const TAG_ORDER: ItemTag[] = ['TM', 'held-item', 'key-item', 'evolution-item', 'pickup']

const TAG_LABELS: Record<ItemTag, string> = {
  'TM': 'TMs',
  'held-item': 'Held Items',
  'key-item': 'Key Items',
  'evolution-item': 'Evolution Items',
  'pickup': 'Pickups',
}

const TAG_COLORS: Record<ItemTag, string> = {
  'TM': 'bg-purple-900 text-purple-300',
  'held-item': 'bg-blue-900 text-blue-300',
  'key-item': 'bg-yellow-900 text-yellow-300',
  'evolution-item': 'bg-pink-900 text-pink-300',
  'pickup': 'bg-gray-800 text-gray-300',
}

export function ItemList({ items }: ItemListProps) {
  const [expanded, setExpanded] = useState(false)

  const grouped = TAG_ORDER.reduce<Record<ItemTag, Item[]>>((acc, tag) => {
    acc[tag] = items.filter(i => i.tag === tag)
    return acc
  }, {} as Record<ItemTag, Item[]>)

  const totalItems = items.length

  return (
    <div className="rounded-2xl bg-surface2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex min-h-[44px] w-full items-center justify-between px-4 py-3 text-left"
        aria-expanded={expanded}
      >
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Items ({totalItems})
        </h3>
        <span className="text-muted">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="border-t border-surface pb-2">
          {TAG_ORDER.map(tag => {
            const tagItems = grouped[tag]
            if (tagItems.length === 0) return null
            return (
              <div key={tag} className="mt-2">
                <div className="px-4 py-1">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {TAG_LABELS[tag]}
                  </span>
                </div>
                {tagItems.map(item => (
                  <div key={item.id} className="flex items-start gap-3 px-4 py-2">
                    <span className={`mt-0.5 flex-shrink-0 rounded px-2 py-0.5 text-xs font-bold ${TAG_COLORS[item.tag]}`}>
                      {item.tag}
                    </span>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-on-surface">{item.name}</div>
                      <div className="text-xs text-muted">{item.locationDescription}</div>
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
