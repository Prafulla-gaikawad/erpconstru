import { useMemo, useState, useEffect } from 'react'
import { getCurrentUser, signOut } from '../utils/auth'
import Modal from '../common/Modal'
import SearchFilterSort from '../common/SearchFilterSort'

export default function Dashboard() {
  const user = useMemo(() => getCurrentUser(), [])
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [open, setOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deletingProject, setDeletingProject] = useState(null)
  const [selectedProjects, setSelectedProjects] = useState([])
  const [selectAll, setSelectAll] = useState(false)

  useEffect(() => {
    fetch('http://localhost:3000/api/projects')
      .then(r => r.json())
      .then(data => {
        setProjects(data)
        setFilteredProjects(data)
      })
      .catch(() => {
        setProjects([])
        setFilteredProjects([])
      })
  }, [])

  const addProject = async (project) => {
    const res = await fetch('http://localhost:3000/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    })
    if (!res.ok) return
    const created = await res.json()
    const updatedProjects = [created, ...projects]
    setProjects(updatedProjects)
    setFilteredProjects(updatedProjects)
  }

  const updateProject = async (project) => {
    const res = await fetch(`http://localhost:3000/api/projects/${project._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    })
    if (!res.ok) return
    const updated = await res.json()
    const updatedProjects = projects.map(p => p._id === updated._id ? updated : p)
    setProjects(updatedProjects)
    setFilteredProjects(updatedProjects)
  }

  const deleteProject = async (projectId) => {
    const res = await fetch(`http://localhost:3000/api/projects/${projectId}`, {
      method: 'DELETE',
    })
    if (!res.ok) return
    const updatedProjects = projects.filter(p => p._id !== projectId)
    setProjects(updatedProjects)
    setFilteredProjects(updatedProjects)
  }

  const deleteMultipleProjects = async (projectIds) => {
    const deletePromises = projectIds.map(id => 
      fetch(`http://localhost:3000/api/projects/${id}`, { method: 'DELETE' })
    )
    
    await Promise.all(deletePromises)
    const updatedProjects = projects.filter(p => !projectIds.includes(p._id))
    setProjects(updatedProjects)
    setFilteredProjects(updatedProjects)
    setSelectedProjects([])
    setSelectAll(false)
  }

  const handleEdit = (project) => {
    setEditingProject(project)
    setEditModalOpen(true)
  }

  const handleDelete = (project) => {
    setDeletingProject(project)
    setDeleteModalOpen(true)
  }

  const confirmDelete = () => {
    if (deletingProject) {
      deleteProject(deletingProject._id)
      setDeleteModalOpen(false)
      setDeletingProject(null)
    }
  }

  const handleSelectProject = (projectId) => {
    setSelectedProjects(prev => {
      if (prev.includes(projectId)) {
        return prev.filter(id => id !== projectId)
      } else {
        return [...prev, projectId]
      }
    })
  }

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedProjects([])
      setSelectAll(false)
    } else {
      const allIds = filteredProjects.map(p => p._id)
      setSelectedProjects(allIds)
      setSelectAll(true)
    }
  }

  const handleBulkDelete = () => {
    if (selectedProjects.length > 0) {
      setDeletingProject({ name: `${selectedProjects.length} selected projects` })
      setDeleteModalOpen(true)
    }
  }

  const confirmBulkDelete = () => {
    if (selectedProjects.length > 0) {
      deleteMultipleProjects(selectedProjects)
      setDeleteModalOpen(false)
      setDeletingProject(null)
    }
  }

  // Search functionality
  const handleSearch = (searchTerm) => {
    if (!searchTerm.trim()) {
      setFilteredProjects(projects)
      return
    }
    
    const filtered = projects.filter(project => 
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.org.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredProjects(filtered)
  }

  // Filter functionality
  const handleFilterChange = (filterValue) => {
    if (filterValue === 'all') {
      setFilteredProjects(projects)
      return
    }
    
    const filtered = projects.filter(project => {
      // For now, all projects are "Active" - you can modify this based on your status field
      return filterValue === 'active' ? true : false
    })
    setFilteredProjects(filtered)
  }

  // Sort functionality
  const handleSortChange = (sortValue) => {
    const sorted = [...filteredProjects].sort((a, b) => {
      switch (sortValue) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt)
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt)
        case 'name-asc':
          return a.name.localeCompare(b.name)
        case 'name-desc':
          return b.name.localeCompare(a.name)
        case 'type-asc':
          return a.type.localeCompare(b.type)
        case 'type-desc':
          return b.type.localeCompare(a.type)
        case 'location-asc':
          return a.location.localeCompare(b.location)
        case 'location-desc':
          return b.location.localeCompare(a.location)
        default:
          return 0
      }
    })
    setFilteredProjects(sorted)
  }

  const filterOptions = [
    { value: 'all', label: 'All Projects' },
    { value: 'active', label: 'Active Projects' },
    { value: 'inactive', label: 'Inactive Projects' }
  ]

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'name-asc', label: 'Name A-Z' },
    { value: 'name-desc', label: 'Name Z-A' },
    { value: 'type-asc', label: 'Type A-Z' },
    { value: 'type-desc', label: 'Type Z-A' },
    { value: 'location-asc', label: 'Location A-Z' },
    { value: 'location-desc', label: 'Location Z-A' }
  ]

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="grid grid-cols-[240px_1fr] min-h-screen">
        <aside className="bg-slate-900 text-slate-200 p-4 space-y-4">
          <div className="text-lg font-semibold tracking-wide">ERP Construct</div>
          <nav className="space-y-2 text-sm">
            <a className="block px-3 py-2 rounded bg-slate-800">Dashboard</a>
          </nav>
        </aside>
        <div className="flex flex-col">
          <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
            <h1 className="text-lg font-semibold text-slate-800">Projects</h1>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600">{user?.name || 'User'}</span>
              <button onClick={() => { signOut(); window.location.href = '/login' }} className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded hover:bg-slate-800">Logout</button>
            </div>
          </header>
          <main className="max-w-6xl w-full mx-auto p-6">
            <div className="bg-white rounded-xl shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center justify-between p-4 border-b border-slate-200">
                <div className="flex gap-2">
                  <button className="px-4 py-2 text-sm rounded border border-slate-300 bg-white">Owned Projects</button>
                  <button className="px-4 py-2 text-sm rounded border border-slate-300 bg-white">Associated Projects</button>
                </div>
                <div className="flex gap-2">
                  {selectedProjects.length > 0 && (
                    <button 
                      onClick={handleBulkDelete}
                      className="px-4 py-2 text-sm rounded bg-red-600 hover:bg-red-700 text-white"
                    >
                      Delete Selected ({selectedProjects.length})
                    </button>
                  )}
                  <button onClick={() => setOpen(true)} className="px-4 py-2 text-sm rounded bg-sky-600 hover:bg-sky-700 text-white">Create Project</button>
                </div>
              </div>

              {/* Search, Filter, Sort */}
              <div className="p-4 border-b border-slate-200">
                <SearchFilterSort
                  onSearch={handleSearch}
                  onFilterChange={handleFilterChange}
                  onSortChange={handleSortChange}
                  searchPlaceholder="Search projects by name, type, location, or organization..."
                  filterOptions={filterOptions}
                  sortOptions={sortOptions}
                />
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium">
                        <input
                          type="checkbox"
                          checked={selectAll}
                          onChange={handleSelectAll}
                          className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                        />
                      </th>
                      <th className="text-left px-4 py-3 font-medium">Project Name</th>
                      <th className="text-left px-4 py-3 font-medium">Project Type</th>
                      <th className="text-left px-4 py-3 font-medium">Location</th>
                      <th className="text-left px-4 py-3 font-medium">Organization</th>
                      <th className="text-left px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.length === 0 ? (
                      <tr>
                        <td className="px-4 py-10 text-center text-slate-500" colSpan={6}>
                          {projects.length === 0 ? 'No Projects found' : 'No projects match your search criteria'}
                        </td>
                      </tr>
                    ) : (
                      filteredProjects.map((p) => (
                        <tr key={p._id} className="border-t border-slate-100 hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selectedProjects.includes(p._id)}
                              onChange={() => handleSelectProject(p._id)}
                              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                            />
                          </td>
                          <td onClick={() => (window.location.href = `/projects/${p._id}`)} className="px-4 py-3 text-sky-700 cursor-pointer">{p.name}</td>
                          <td className="px-4 py-3">{p.type}</td>
                          <td className="px-4 py-3">{p.location}</td>
                          <td className="px-4 py-3">{p.org}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEdit(p)}
                                className="p-1.5 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded transition-colors"
                                title="Edit Project"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDelete(p)}
                                className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                title="Delete Project"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </main>

          {/* Add Project Modal */}
          <Modal open={open} title="Create Project" onClose={() => setOpen(false)}>
            <ProjectForm
              onCancel={() => setOpen(false)}
              onSave={(p) => {
                addProject(p)
                setOpen(false)
              }}
            />
          </Modal>

          {/* Edit Project Modal */}
          <Modal open={editModalOpen} title="Edit Project" onClose={() => setEditModalOpen(false)}>
            <ProjectForm
              project={editingProject}
              onCancel={() => {
                setEditModalOpen(false)
                setEditingProject(null)
              }}
              onSave={(p) => {
                updateProject({ ...p, _id: editingProject._id })
                setEditModalOpen(false)
                setEditingProject(null)
              }}
            />
          </Modal>

          {/* Delete Confirmation Modal */}
          <Modal open={deleteModalOpen} title="Delete Project" onClose={() => setDeleteModalOpen(false)}>
            <div className="p-6">
              <p className="text-slate-700 mb-4">
                {selectedProjects.length > 0 
                  ? `Are you sure you want to delete ${selectedProjects.length} selected projects? This action cannot be undone and will also delete all associated plans, tasks, and documents.`
                  : `Are you sure you want to delete the project "${deletingProject?.name}"? This action cannot be undone and will also delete all associated plans, tasks, and documents.`
                }
              </p>
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setDeleteModalOpen(false)}
                  className="px-4 py-2 text-sm rounded border border-slate-300 bg-white hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={selectedProjects.length > 0 ? confirmBulkDelete : confirmDelete}
                  className="px-4 py-2 text-sm rounded bg-red-600 hover:bg-red-700 text-white"
                >
                  {selectedProjects.length > 0 ? `Delete ${selectedProjects.length} Projects` : 'Delete Project'}
                </button>
              </div>
            </div>
          </Modal>
        </div>
      </div>
    </div>
  )
}

function ProjectForm({ project, onCancel, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    location: '',
    org: ''
  })

  // Pre-fill form if editing an existing project
  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        type: project.type || '',
        location: project.location || '',
        org: project.org || ''
      })
    }
  }, [project])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name) return
    onSave(formData)
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Project Name</span>
          <input 
            name="name" 
            value={formData.name}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            placeholder="Tower A" 
          />
        </label>
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Project Type</span>
          <input 
            name="type" 
            value={formData.type}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            placeholder="Residential" 
          />
        </label>
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Location</span>
          <input 
            name="location" 
            value={formData.location}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            placeholder="Pune" 
          />
        </label>
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Organization</span>
          <input 
            name="org" 
            value={formData.org}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            placeholder="ABC Constructions" 
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm rounded border border-slate-300 bg-white">Cancel</button>
        <button type="submit" className="px-4 py-2 text-sm rounded bg-sky-600 hover:bg-sky-700 text-white">
          {project ? 'Update Project' : 'Save Project'}
        </button>
      </div>
    </form>
  )
}


