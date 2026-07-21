import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PreferenceForm from '../components/PreferenceForm.jsx'
import { runAlgorithm, getSampleData } from '../api/client.js'

export default function InputPage({ onResult }) {
  const [sample, setSample] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getSampleData().then(({ data }) => setSample(data))
  }, [])

  const handleSubmit = async (menPrefs, womenPrefs) => {
    setLoading(true)
    setError(null)
    const { data, error: reqError } = await runAlgorithm(menPrefs, womenPrefs)
    setLoading(false)
    if (reqError) {
      setError(reqError)
      return
    }
    onResult(data)
    navigate('/visualize')
  }

  return (
    <div className="py-8">
      <h1 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-gray-100">
        Enter Preference Lists
      </h1>
      <PreferenceForm onSubmit={handleSubmit} sample={sample} loading={loading} error={error} />
    </div>
  )
}
