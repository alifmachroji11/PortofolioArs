// App.jsx — the app's route table.
//
// This app bundles two independent tools, each with its own state
// provider and route sequence:
//   - Portofolio Berjalan (primary): /timeline -> /add-entry -> /compile -> /result
//   - Jejak (secondary):             /onboarding -> /review-drafts -> /portfolio
// Both providers wrap the whole tree so either tool's pages can read/write
// their own state no matter which route is active — see
// state/TimelineContext.jsx and state/JejakContext.jsx.

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { JejakProvider } from './state/JejakContext'
import { TimelineProvider } from './state/TimelineContext'
import OnboardingPage from './pages/OnboardingPage'
import ReviewDraftsPage from './pages/ReviewDraftsPage'
import PortfolioPage from './pages/PortfolioPage'
import TimelinePage from './pages/TimelinePage'
import AddEntryPage from './pages/AddEntryPage'
import CompilePage from './pages/CompilePage'
import ResultPage from './pages/ResultPage'

function App() {
  return (
    <TimelineProvider>
      <JejakProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/timeline" replace />} />

            {/* Portofolio Berjalan */}
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/add-entry" element={<AddEntryPage />} />
            <Route path="/compile" element={<CompilePage />} />
            <Route path="/result" element={<ResultPage />} />

            {/* Jejak */}
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/review-drafts" element={<ReviewDraftsPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />

            <Route path="*" element={<Navigate to="/timeline" replace />} />
          </Routes>
        </BrowserRouter>
      </JejakProvider>
    </TimelineProvider>
  )
}

export default App
