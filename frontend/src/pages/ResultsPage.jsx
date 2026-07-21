import { Navigate } from 'react-router-dom'
import ResultsPanel from '../components/ResultsPanel.jsx'

export default function ResultsPage({ result }) {
  if (!result) return <Navigate to="/input" replace />

  return (
    <div className="py-8 space-y-6">
      <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100">
        Final Results
      </h1>
      <ResultsPanel result={result} />
    </div>
  )
}
