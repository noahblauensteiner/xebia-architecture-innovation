import { useGameState } from './useGameState'
import encountersData from '../data/encounters.json'
import type { Area } from '../types'

const allAreas = encountersData as Area[]

export function useBadgeDerived(): { derivedBadgeCount: number; matchesManual: boolean } {
  const { state } = useGameState()

  const totalAreas = allAreas.length
  if (totalAreas === 0) return { derivedBadgeCount: 0, matchesManual: true }

  const filledSlots = Object.values(state.areas).filter(
    slot => slot.status !== 'pending'
  ).length

  const ratio = filledSlots / totalAreas
  const derivedBadgeCount = Math.min(8, Math.floor(ratio * 8))
  const matchesManual = derivedBadgeCount === state.badgeCount

  return { derivedBadgeCount, matchesManual }
}
