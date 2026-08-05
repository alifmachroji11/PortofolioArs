// JejakContext.jsx
//
// This is the single source of truth for the whole app. Instead of passing
// state down through props from page to page, every page reads from and
// writes to this one context. If you're new to React: think of it as a
// small in-memory database that any component can plug into with the
// `useJejak()` hook defined at the bottom of this file.
//
// The state is split into three lists that mirror the three steps of the
// product flow (see LAYOUT in the project brief):
//
//   uploadedFiles    -> raw files the user just dropped in (/onboarding)
//   draftCandidates  -> auto-detected project groupings awaiting a
//                       decision (/review-drafts)
//   portfolioEntries -> drafts the user accepted, ready to export (/portfolio)
//
// IMPORTANT LIMITATION (read this before "fixing" anything that looks broken):
// Browsers cannot save a raw File object into localStorage — only plain,
// JSON-serialisable data survives a page refresh. That means:
//   - uploadedFiles and draftCandidates are IN-MEMORY ONLY. Refreshing the
//     page during onboarding/review will lose progress and the user will
//     need to re-select their files. This is an accepted MVP trade-off.
//   - portfolioEntries ARE persisted, because by the time an entry reaches
//     the portfolio we've already converted its thumbnail into a small
//     base64 data URL (see services/thumbnails.js) and reduced each file to
//     plain metadata (name/size/type), so the whole entry is just strings
//     and numbers that JSON.stringify can handle.

import { createContext, useContext, useEffect, useReducer } from 'react'

const STORAGE_KEY = 'jejak:portfolio-entries'

// ---- Loading/saving the persisted slice --------------------------------

function loadPortfolioFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (error) {
    // Corrupt or unreadable storage shouldn't crash the app — start fresh.
    console.warn('Jejak: could not read saved portfolio, starting empty.', error)
    return []
  }
}

function savePortfolioToStorage(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch (error) {
    // Most likely the 5MB localStorage quota was exceeded by large
    // thumbnails. We log rather than throw so the UI keeps working.
    console.warn('Jejak: could not save portfolio to localStorage.', error)
  }
}

// ---- Reducer ------------------------------------------------------------
// Every possible state change is one of the cases below. Keeping all the
// transitions in one place makes it easy to reason about what can happen.

const initialState = {
  uploadedFiles: [],
  draftCandidates: [],
  portfolioEntries: loadPortfolioFromStorage(),
}

function jejakReducer(state, action) {
  switch (action.type) {
    case 'SET_UPLOADED_FILES':
      // A fresh batch of files came in from the dropzone. Starting a new
      // upload also clears any leftover drafts from a previous session.
      return {
        ...state,
        uploadedFiles: action.files,
        draftCandidates: [],
      }

    case 'SET_DRAFT_CANDIDATES':
      return {
        ...state,
        draftCandidates: action.drafts,
      }

    case 'UPDATE_DRAFT': {
      // Used when the user edits a draft's title/summary inline.
      const { id, changes } = action
      return {
        ...state,
        draftCandidates: state.draftCandidates.map((draft) =>
          draft.id === id ? { ...draft, ...changes } : draft
        ),
      }
    }

    case 'SET_DRAFT_STATUS': {
      // Accept or reject a draft. Accepting also copies a snapshot of the
      // draft into portfolioEntries so it shows up on /portfolio.
      const { id, status } = action
      const nextDrafts = state.draftCandidates.map((draft) =>
        draft.id === id ? { ...draft, status } : draft
      )

      let nextPortfolio = state.portfolioEntries
      if (status === 'accepted') {
        const acceptedDraft = nextDrafts.find((draft) => draft.id === id)
        const alreadyInPortfolio = state.portfolioEntries.some((entry) => entry.id === id)
        if (acceptedDraft && !alreadyInPortfolio) {
          nextPortfolio = [
            ...state.portfolioEntries,
            {
              id: acceptedDraft.id,
              title: acceptedDraft.title,
              summary: acceptedDraft.summary,
              thumbnailDataUrl: acceptedDraft.thumbnailDataUrl,
              fileCount: acceptedDraft.files.length,
              files: acceptedDraft.files.map((f) => ({
                name: f.name,
                extension: f.extension,
                size: f.size,
              })),
              confirmedAt: new Date().toISOString(),
            },
          ]
        }
      } else {
        // Rejecting (or un-accepting) removes it from the portfolio again.
        nextPortfolio = state.portfolioEntries.filter((entry) => entry.id !== id)
      }

      return {
        ...state,
        draftCandidates: nextDrafts,
        portfolioEntries: nextPortfolio,
      }
    }

    case 'RESET_ONBOARDING':
      // "Start over" — used from the onboarding page to clear a batch
      // without touching the already-confirmed portfolio.
      return {
        ...state,
        uploadedFiles: [],
        draftCandidates: [],
      }

    default:
      return state
  }
}

// ---- Context plumbing -----------------------------------------------------

const JejakContext = createContext(null)

export function JejakProvider({ children }) {
  const [state, dispatch] = useReducer(jejakReducer, initialState)

  // Whenever portfolioEntries changes, mirror it into localStorage so it
  // survives a page refresh or the browser being closed.
  useEffect(() => {
    savePortfolioToStorage(state.portfolioEntries)
  }, [state.portfolioEntries])

  return (
    <JejakContext.Provider value={{ state, dispatch }}>
      {children}
    </JejakContext.Provider>
  )
}

// Small hook so components can just call `const { state, dispatch } = useJejak()`
// instead of importing useContext + JejakContext everywhere.
export function useJejak() {
  const context = useContext(JejakContext)
  if (!context) {
    throw new Error('useJejak() must be called from inside <JejakProvider>')
  }
  return context
}
