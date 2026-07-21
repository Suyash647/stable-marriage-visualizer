export default function ResultsPanel({ result }) {
  if (!result) return null

  const { man_optimal_matching, woman_optimal_matching, is_stable, complexities } = result

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(result, null, 2))
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div
        className={`p-4 rounded-lg text-center font-semibold ${
          is_stable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}
      >
        {is_stable ? '✓ Stable Matching Found' : '✗ Matching Is Not Stable'}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <MatchingTable title="Man-Optimal Matching" matching={man_optimal_matching} />
        <MatchingTable title="Woman-Optimal Matching" matching={woman_optimal_matching} />
      </div>

      <div className="p-4 rounded-lg bg-gray-100 dark:bg-gray-800 dark:text-gray-100 text-sm">
        <p><strong>Time Complexity:</strong> {complexities.time}</p>
        <p><strong>Space Complexity:</strong> {complexities.space}</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={copyToClipboard}
          className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 dark:text-gray-100 hover:bg-gray-300 transition"
        >
          Copy Results to Clipboard
        </button>
        <a
          href={`data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(result, null, 2))}`}
          download="stable-marriage-results.json"
          className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition"
        >
          Download Results (JSON)
        </a>
      </div>
    </div>
  )
}

function MatchingTable({ title, matching }) {
  return (
    <div className="border rounded-xl overflow-hidden dark:border-gray-700">
      <div className="bg-primary-50 dark:bg-gray-700 px-4 py-2 font-semibold text-gray-800 dark:text-gray-100">
        {title}
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 dark:text-gray-400">
            <th className="px-4 py-2">Man</th>
            <th className="px-4 py-2">Woman</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(matching).map(([man, woman]) => (
            <tr key={man} className="border-t dark:border-gray-700">
              <td className="px-4 py-2 dark:text-gray-100">{man}</td>
              <td className="px-4 py-2 dark:text-gray-100">{woman}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
