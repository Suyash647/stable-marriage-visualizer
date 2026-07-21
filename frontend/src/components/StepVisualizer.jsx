import { useEffect, useRef, useState } from 'react'

const ACTION_COLORS = {
  propose: 'bg-blue-100 text-blue-800',
  accept: 'bg-green-100 text-green-800',
  reject: 'bg-red-100 text-red-800',
  replace: 'bg-yellow-100 text-yellow-800',
}

export default function StepVisualizer({ steps }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const intervalRef = useRef(null)

  const total = steps.length
  const current = steps[index]

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        setIndex((i) => {
          if (i >= total - 1) {
            setPlaying(false)
            return i
          }
          return i + 1
        })
      }, 800)
    }
    return () => clearInterval(intervalRef.current)
  }, [playing, total])

  if (!total) return null

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="p-6 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-gray-500">Round {current.round}</span>
          <span
            className={`text-xs px-2 py-1 rounded-full font-medium ${ACTION_COLORS[current.action]}`}
          >
            {current.action.toUpperCase()}
          </span>
        </div>
        <p className="text-lg text-gray-800 dark:text-gray-100">{current.detail}</p>
        <p className="text-sm text-gray-400 mt-2">
          Step {index + 1} of {total}
        </p>
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => { setPlaying(false); setIndex(0) }}
          className="px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 dark:text-gray-100 hover:bg-gray-300 transition"
        >
          Reset
        </button>
        <button
          onClick={() => { setPlaying(false); setIndex((i) => Math.max(0, i - 1)) }}
          disabled={index === 0}
          className="px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 dark:text-gray-100 hover:bg-gray-300 disabled:opacity-40 transition"
        >
          Previous
        </button>
        {playing ? (
          <button
            onClick={() => setPlaying(false)}
            className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition"
          >
            Pause
          </button>
        ) : (
          <button
            onClick={() => setPlaying(true)}
            disabled={index === total - 1}
            className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-40 transition"
          >
            Play
          </button>
        )}
        <button
          onClick={() => { setPlaying(false); setIndex((i) => Math.min(total - 1, i + 1)) }}
          disabled={index === total - 1}
          className="px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 dark:text-gray-100 hover:bg-gray-300 disabled:opacity-40 transition"
        >
          Next
        </button>
      </div>
    </div>
  )
}
