import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import PlansList from '../components/projects/plans/PlansList'
import TasksList from '../components/projects/tasks/TasksList'
import DocumentsList from '../components/projects/documents/DocumentsList'
import AgencyList from '../components/projects/agency/AgencyList'
import InventoryList from '../components/projects/inventory/InventoryList'

export default function ProjectPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('plans')

  useEffect(() => {
    setLoading(true)
    fetch(`http://localhost:3000/api/projects/${id}`)
      .then(r => r.json())
      .then(setProject)
      .finally(() => setLoading(false))
    
    // Store current project ID for documents component
    localStorage.setItem('currentProjectId', id)
  }, [id])

  const renderContent = () => {
    switch (activeTab) {
      case 'plans':
        return <PlansList projectId={id} />
      case 'tasks':
        return <TasksList projectId={id} />
      case 'documents':
        return <DocumentsList projectId={id} />
      case 'agency':
        return <AgencyList projectId={id} />
      case 'inventory':
        return <InventoryList projectId={id} />
      default:
        return <PlansList projectId={id} />
    }
  }

  if (loading) return <div className="p-6">Loading...</div>
  if (!project) return <div className="p-6">Project not found</div>

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="grid grid-cols-[240px_1fr] min-h-screen">
        <aside className="bg-slate-900 text-slate-200 p-4 space-y-4">
          <div className="text-lg font-semibold tracking-wide">ERP Construct</div>
          <nav className="space-y-2 text-sm">
            <Link 
              to="/dashboard" 
              className="flex items-center gap-2 px-3 py-2 rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Back to Projects</span>
            </Link>
            <button 
              onClick={() => setActiveTab('plans')} 
              className={`w-full text-left px-3 py-2 rounded ${activeTab === 'plans' ? 'bg-slate-800' : 'hover:bg-slate-800'}`}
            >
              Plans
            </button>
            <button 
              onClick={() => setActiveTab('tasks')} 
              className={`w-full text-left px-3 py-2 rounded ${activeTab === 'tasks' ? 'bg-slate-800' : 'hover:bg-slate-800'}`}
            >
              Tasks
            </button>
            <button 
              onClick={() => setActiveTab('documents')} 
              className={`w-full text-left px-3 py-2 rounded ${activeTab === 'documents' ? 'bg-slate-800' : 'hover:bg-slate-800'}`}
            >
              Documents
            </button>
            <button 
              onClick={() => setActiveTab('agency')} 
              className={`w-full text-left px-3 py-2 rounded ${activeTab === 'agency' ? 'bg-slate-800' : 'hover:bg-slate-800'}`}
            >
              Agency
            </button>
            <button 
              onClick={() => setActiveTab('inventory')} 
              className={`w-full text-left px-3 py-2 rounded ${activeTab === 'inventory' ? 'bg-slate-800' : 'hover:bg-slate-800'}`}
            >
              Inventory
            </button>
          </nav>
        </aside>
        <div className="flex flex-col">
          <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Projects</div>
              <h1 className="text-lg font-semibold text-slate-800">{project.name}</h1>
            </div>
            <button className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded hover:bg-slate-800">TUTORIAL</button>
          </header>

          <main className="max-w-6xl w-full mx-auto p-6">
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  )
}


