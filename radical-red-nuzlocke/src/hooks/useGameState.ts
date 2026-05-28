import { createContext, useContext, useReducer, useEffect, type ReactNode, createElement } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type { RunState, SlotStatus } from '../types'

const STORAGE_KEY = 'rr-nuzlocke-v1'
const SCHEMA_VERSION = 1 as const

const initialState: RunState = {
  schemaVersion: 1,
  badgeCount: 0,
  areas: {},
  checklist: {},
  bossPrepped: {},
}

type Action =
  | { type: 'CLAIM_ENCOUNTER'; areaId: string; pokemonId: number }
  | { type: 'SET_ENCOUNTER_STATUS'; areaId: string; status: SlotStatus }
  | { type: 'SET_BADGE_COUNT'; count: number }
  | { type: 'TOGGLE_TRAINER'; trainerId: string }
  | { type: 'REVEAL_BOSS'; bossId: string }
  | { type: 'RESET_RUN' }

function reducer(state: RunState, action: Action): RunState {
  switch (action.type) {
    case 'CLAIM_ENCOUNTER':
      return {
        ...state,
        areas: {
          ...state.areas,
          [action.areaId]: {
            areaId: action.areaId,
            pokemonId: action.pokemonId,
            status: 'claimed',
          },
        },
      }
    case 'SET_ENCOUNTER_STATUS':
      return {
        ...state,
        areas: {
          ...state.areas,
          [action.areaId]: {
            ...state.areas[action.areaId] ?? { areaId: action.areaId, pokemonId: null },
            status: action.status,
          },
        },
      }
    case 'SET_BADGE_COUNT':
      return { ...state, badgeCount: Math.max(0, Math.min(8, action.count)) }
    case 'TOGGLE_TRAINER':
      return {
        ...state,
        checklist: {
          ...state.checklist,
          [action.trainerId]: !state.checklist[action.trainerId],
        },
      }
    case 'REVEAL_BOSS':
      return {
        ...state,
        bossPrepped: { ...state.bossPrepped, [action.bossId]: true },
      }
    case 'RESET_RUN':
      return { ...initialState }
    default:
      return state
  }
}

interface GameStateContextValue {
  state: RunState
  dispatch: React.Dispatch<Action>
}

const GameStateContext = createContext<GameStateContextValue | null>(null)

interface GameStateProviderProps {
  children: ReactNode
}

export function GameStateProvider({ children }: GameStateProviderProps) {
  const [persisted, setPersisted] = useLocalStorage<RunState>(STORAGE_KEY, initialState)

  // Validate schema version on mount
  const safeInitial: RunState = persisted.schemaVersion === SCHEMA_VERSION ? persisted : initialState

  const [state, dispatch] = useReducer(reducer, safeInitial)

  // Sync state to localStorage whenever it changes
  useEffect(() => {
    setPersisted(state)
  }, [state, setPersisted])

  return createElement(GameStateContext.Provider, { value: { state, dispatch } }, children)
}

export function useGameState(): GameStateContextValue {
  const ctx = useContext(GameStateContext)
  if (!ctx) throw new Error('useGameState must be used inside GameStateProvider')
  return ctx
}
