import { useState } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import InputPage from './pages/InputPage.jsx'
import VisualizationPage from './pages/VisualizationPage.jsx'
import ResultsPage from './pages/ResultsPage.jsx'
import DarkModeToggle from './components/DarkModeToggle.jsx'

export default function App() {
  const [result, setResult] = useState(null)

  return (
    <div className="min-h-screen">
      <nav className="flex justify-between items-center px-6 py-4 border-b dark:border-gray-700">
        <Link to="/" className="font-bold text-gray-900 dark:text-gray-100">
          Stable Marriage Visualizer
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/input" className="text-gray-600 dark:text-gray-300 hover:text-primary-600">Input</Link>
          <Link to="/visualize" className="text-gray-600 dark:text-gray-300 hover:text-primary-600">Visualize</Link>
          <Link to="/results" className="text-gray-600 dark:text-gray-300 hover:text-primary-600">Results</Link>
          <DarkModeToggle />
        </div>
      </nav>

      <main className="px-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/input" element={<InputPage onResult={setResult} />} />
          <Route path="/visualize" element={<VisualizationPage result={result} />} />
          <Route path="/results" element={<ResultsPage result={result} />} />
        </Routes>
      </main>
    </div>
  )
}
