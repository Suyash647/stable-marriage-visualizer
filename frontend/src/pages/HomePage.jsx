import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <div className="max-w-3xl mx-auto text-center space-y-6 py-12">
      <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
        Stable Marriage Algorithm Visualizer
      </h1>
      <p className="text-gray-600 dark:text-gray-300 text-lg">
        Explore the Gale-Shapley algorithm step by step: enter preference lists for two
        groups, watch every proposal and rejection unfold, and compare man-optimal vs.
        woman-optimal stable matchings.
      </p>

      <div className="text-left bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 p-6 space-y-2">
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">What is the Stable Marriage Problem?</h2>
        <p className="text-gray-600 dark:text-gray-300 text-sm">
          Given n men and n women, each with a ranked preference list over the other
          group, the goal is to find a matching with no "blocking pair" — no man and
          woman who would both rather be matched to each other than to their current
          partners. The Gale-Shapley algorithm guarantees such a stable matching always
          exists and finds one in O(n²) time.
        </p>
      </div>

      <Link
        to="/input"
        className="inline-block px-6 py-3 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition"
      >
        Run Algorithm
      </Link>
    </div>
  )
}
