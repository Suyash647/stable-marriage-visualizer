import { Link, Navigate } from 'react-router-dom'
import StepVisualizer from '../components/StepVisualizer.jsx'

export default function VisualizationPage({ result }) {
  if (!result) return <Navigate to="/input" replace />

  return (
    <div className="py-8 space-y-6">
      <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100">
        Proposal-by-Proposal Visualization
      </h1>
      <StepVisualizer steps={result.steps} />
      <div className="text-center">
        <Link
          to="/results"
          className="inline-block px-6 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition"
        >
          View Final Results
        </Link>
      </div>
    </div>
  )
}
