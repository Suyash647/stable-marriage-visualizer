import { useEffect, useState } from 'react'

export default function DarkModeToggle() {
  const [dark, setDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <button
      onClick={() => setDark((d) => !d)}
      aria-label="Toggle dark mode"
      className="px-3 py-1 rounded-lg border text-sm dark:text-gray-100 dark:border-gray-600"
    >
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
  )
}
