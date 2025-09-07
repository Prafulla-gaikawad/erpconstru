export default function AgencyList({ projectId }) {
  return (
    <section className="bg-white rounded-xl shadow-sm ring-1 ring-slate-200">
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <h2 className="text-sm font-semibold text-slate-800">Agency Management</h2>
        <button className="px-4 py-2 text-sm rounded bg-sky-600 hover:bg-sky-700 text-white">
          ADD AGENCY
        </button>
      </div>
      <div className="p-6 text-center text-slate-500">
        Agency management functionality coming soon...
      </div>
    </section>
  )
}
