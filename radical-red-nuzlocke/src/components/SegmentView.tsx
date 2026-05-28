import type { Segment, Area, BossCard as BossCardType, Item, TrainerChecklistEntry } from '../types'
import { AreaCard } from './AreaCard'
import { BossCard } from './BossCard'
import { ItemList } from './ItemList'
import { TrainerChecklist } from './TrainerChecklist'

interface SegmentViewProps {
  segment: Segment
  areas: Area[]
  bosses: BossCardType[]
  items: Item[]
  checklist: TrainerChecklistEntry[]
}

export function SegmentView({ segment, areas, bosses, items, checklist }: SegmentViewProps) {
  const segmentAreas = areas.filter(a => segment.areaIds.includes(a.id))
  const segmentBosses = bosses.filter(b => segment.bossIds.includes(b.id))
  const segmentItems = items.filter(i => i.segmentId === segment.id)
  const segmentChecklist = checklist.filter(e => e.segmentId === segment.id)

  return (
    <div className="space-y-3 px-4 pb-8 pt-4">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-base font-bold text-on-surface">{segment.name}</h2>
        <span className="rounded-full bg-brand/20 px-3 py-0.5 text-xs font-bold text-brand">
          Level Cap {segment.levelCap}
        </span>
      </div>

      {/* Encounters */}
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Encounters</h3>
        <div className="space-y-2">
          {segmentAreas.map(area => (
            <AreaCard key={area.id} area={area} />
          ))}
          {segmentAreas.length === 0 && (
            <p className="text-sm text-muted">No encounters for this segment.</p>
          )}
        </div>
      </section>

      {/* Bosses */}
      {segmentBosses.length > 0 && (
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Bosses</h3>
          <div className="space-y-2">
            {segmentBosses.map(boss => (
              <BossCard key={boss.id} boss={boss} />
            ))}
          </div>
        </section>
      )}

      {/* Items */}
      {segmentItems.length > 0 && (
        <section>
          <ItemList items={segmentItems} />
        </section>
      )}

      {/* Checklist */}
      {segmentChecklist.length > 0 && (
        <section>
          <TrainerChecklist entries={segmentChecklist} />
        </section>
      )}
    </div>
  )
}
