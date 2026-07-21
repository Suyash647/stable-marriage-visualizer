import { useState } from 'react'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function randomPreferences(names, otherNames) {
  const prefs = {}
  names.forEach((name) => {
    prefs[name] = shuffle(otherNames)
  })
  return prefs
}

export default function PreferenceForm({ onSubmit, sample, loading, error }) {
  const [menCount, setMenCount] = useState(3)
  const [menNames, setMenNames] = useState(['A', 'B', 'C'])
  const [womenNames, setWomenNames] = useState(['X', 'Y', 'Z'])
  const [menPrefs, setMenPrefs] = useState({
    A: 'X,Y,Z', B: 'Y,X,Z', C: 'Z,X,Y',
  })
  const [womenPrefs, setWomenPrefs] = useState({
    X: 'B,C,A', Y: 'A,B,C', Z: 'C,A,B',
  })

  const updateMenPref = (name, value) =>
    setMenPrefs((p) => ({ ...p, [name]: value }))
  const updateWomenPref = (name, value) =>
    setWomenPrefs((p) => ({ ...p, [name]: value }))

  const loadSample = () => {
    if (!sample) return
    setMenNames(Object.keys(sample.men_preferences))
    setWomenNames(Object.keys(sample.women_preferences))
    setMenPrefs(
      Object.fromEntries(
        Object.entries(sample.men_preferences).map(([k, v]) => [k, v.join(',')])
      )
    )
    setWomenPrefs(
      Object.fromEntries(
        Object.entries(sample.women_preferences).map(([k, v]) => [k, v.join(',')])
      )
    )
  }

  const randomize = () => {
    const men = randomPreferences(menNames, womenNames)
    const women = randomPreferences(womenNames, menNames)
    setMenPrefs(Object.fromEntries(Object.entries(men).map(([k, v]) => [k, v.join(',')])))
    setWomenPrefs(Object.fromEntries(Object.entries(women).map(([k, v]) => [k, v.join(',')])))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const men_preferences = Object.fromEntries(
      Object.entries(menPrefs).map(([k, v]) => [k, v.split(',').map((s) => s.trim()).filter(Boolean)])
    )
    const women_preferences = Object.fromEntries(
      Object.entries(womenPrefs).map(([k, v]) => [k, v.split(',').map((s) => s.trim()).filter(Boolean)])
    )
    onSubmit(men_preferences, women_preferences)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl mx-auto">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={loadSample}
          className="px-4 py-2 rounded-lg bg-primary-100 text-primary-700 hover:bg-primary-300 transition"
        >
          Load Sample
        </button>
        <button
          type="button"
          onClick={randomize}
          className="px-4 py-2 rounded-lg bg-primary-100 text-primary-700 hover:bg-primary-300 transition"
        >
          Randomize
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold mb-2 text-gray-800 dark:text-gray-100">Men's Preferences</h3>
          {menNames.map((name) => (
            <div key={name} className="flex items-center gap-2 mb-2">
              <span className="w-6 font-mono text-sm text-gray-600 dark:text-gray-300">{name}:</span>
              <input
                className="flex-1 border rounded px-2 py-1 text-sm dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
                value={menPrefs[name] || ''}
                onChange={(e) => updateMenPref(name, e.target.value)}
                placeholder="X,Y,Z"
              />
            </div>
          ))}
        </div>

        <div>
          <h3 className="font-semibold mb-2 text-gray-800 dark:text-gray-100">Women's Preferences</h3>
          {womenNames.map((name) => (
            <div key={name} className="flex items-center gap-2 mb-2">
              <span className="w-6 font-mono text-sm text-gray-600 dark:text-gray-300">{name}:</span>
              <input
                className="flex-1 border rounded px-2 py-1 text-sm dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
                value={womenPrefs[name] || ''}
                onChange={(e) => updateWomenPref(name, e.target.value)}
                placeholder="A,B,C"
              />
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded bg-red-100 text-red-700 text-sm">{error}</div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 transition"
      >
        {loading ? 'Running...' : 'Run Algorithm'}
      </button>
    </form>
  )
}
