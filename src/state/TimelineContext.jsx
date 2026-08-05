// TimelineContext.jsx
//
// The state store for the "Portofolio Berjalan" tool — kept completely
// separate from JejakContext.jsx on purpose: the two tools track
// unrelated data shapes (a weekly activity log vs. a file-detection
// pipeline), so merging them into one context would just make both
// harder to follow. If you're new to React, read JejakContext.jsx first —
// this file follows the exact same pattern (useReducer + a
// localStorage-synced provider + a small hook), just for different data.
//
// State shape:
//   entries          -> every weekly log entry the user has added, plus
//                        the seeded dummy entries on first run (persisted)
//   selectedEntryIds -> which entries are currently checked on /timeline,
//                        waiting to be compiled (IN-MEMORY ONLY — this is
//                        just "what's checked right now", not worth saving)
//   compileDraft     -> the generated (and possibly hand-edited) case
//                        study narrative shown on /result, or null before
//                        the first compile (persisted)

import { createContext, useContext, useEffect, useReducer } from 'react'
import { seedTimelineEntries } from '../data/seedTimelineEntries'

const STORAGE_KEY = 'portofolio-berjalan:timeline-state'

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      // Nothing saved yet — this is a first run, so seed the timeline
      // with a few dummy weeks instead of showing an empty page.
      return { entries: seedTimelineEntries, compileDraft: null }
    }
    return JSON.parse(raw)
  } catch (error) {
    console.warn('Portofolio Berjalan: could not read saved timeline, starting from seed data.', error)
    return { entries: seedTimelineEntries, compileDraft: null }
  }
}

function savePersistedState(entries, compileDraft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries, compileDraft }))
  } catch (error) {
    console.warn('Portofolio Berjalan: could not save timeline to localStorage.', error)
  }
}

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const persisted = loadPersistedState()

const initialState = {
  entries: persisted.entries,
  selectedEntryIds: [],
  compileDraft: persisted.compileDraft,
}

function timelineReducer(state, action) {
  switch (action.type) {
    case 'ADD_ENTRY': {
      const entry = {
        id: makeId(),
        createdAt: Date.now(),
        whatWasDone: action.whatWasDone,
        mainChallenge: action.mainChallenge,
        imageDataUrl: action.imageDataUrl ?? null,
      }
      // New entries go at the end — the timeline reads oldest-first, so
      // adding one should visibly grow the list at the bottom, reinforcing
      // "progress accumulating" rather than pushing old work out of view.
      return { ...state, entries: [...state.entries, entry] }
    }

    case 'TOGGLE_ENTRY_SELECTION': {
      const { id } = action
      const isSelected = state.selectedEntryIds.includes(id)
      return {
        ...state,
        selectedEntryIds: isSelected
          ? state.selectedEntryIds.filter((selectedId) => selectedId !== id)
          : [...state.selectedEntryIds, id],
      }
    }

    case 'SET_COMPILE_DRAFT':
      return { ...state, compileDraft: action.draft }

    case 'UPDATE_COMPILE_DRAFT':
      return { ...state, compileDraft: { ...state.compileDraft, ...action.changes } }

    default:
      return state
  }
}

const TimelineContext = createContext(null)

export function TimelineProvider({ children }) {
  const [state, dispatch] = useReducer(timelineReducer, initialState)

  useEffect(() => {
    savePersistedState(state.entries, state.compileDraft)
  }, [state.entries, state.compileDraft])

  return (
    <TimelineContext.Provider value={{ state, dispatch }}>{children}</TimelineContext.Provider>
  )
}

export function useTimeline() {
  const context = useContext(TimelineContext)
  if (!context) {
    throw new Error('useTimeline() must be called from inside <TimelineProvider>')
  }
  return context
}
