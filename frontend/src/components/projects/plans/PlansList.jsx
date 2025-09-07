import { useEffect, useState } from 'react'
import Modal from '../../../common/Modal'
import PlanForm from './PlanForm'
import SearchFilterSort from '../../../common/SearchFilterSort'

export default function PlansList({ projectId }) {
  const [plans, setPlans] = useState([])
  const [filteredPlans, setFilteredPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deletingPlan, setDeletingPlan] = useState(null)
  const [selectedPlans, setSelectedPlans] = useState([])
  const [selectAll, setSelectAll] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetch(`http://localhost:3000/api/plans/project/${projectId}`)
      .then(r => r.json())
      .then(data => {
        setPlans(data)
        setFilteredPlans(data)
      })
      .finally(() => setLoading(false))
  }, [projectId])

  const addPlan = async (plan) => {
    const res = await fetch('http://localhost:3000/api/plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(plan),
    })
    if (!res.ok) return
    const created = await res.json()
    const updatedPlans = [created, ...plans]
    setPlans(updatedPlans)
    setFilteredPlans(updatedPlans)
  }

  const updatePlan = async (plan) => {
    const res = await fetch(`http://localhost:3000/api/plans/${plan._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(plan),
    })
    if (!res.ok) return
    const updated = await res.json()
    const updatedPlans = plans.map(p => p._id === updated._id ? updated : p)
    setPlans(updatedPlans)
    setFilteredPlans(updatedPlans)
  }

  const deletePlan = async (planId) => {
    const res = await fetch(`http://localhost:3000/api/plans/${planId}`, {
      method: 'DELETE',
    })
    if (!res.ok) return
    const updatedPlans = plans.filter(p => p._id !== planId)
    setPlans(updatedPlans)
    setFilteredPlans(updatedPlans)
  }

  const deleteMultiplePlans = async (planIds) => {
    const deletePromises = planIds.map(id => 
      fetch(`http://localhost:3000/api/plans/${id}`, { method: 'DELETE' })
    )
    
    await Promise.all(deletePromises)
    const updatedPlans = plans.filter(p => !planIds.includes(p._id))
    setPlans(updatedPlans)
    setFilteredPlans(updatedPlans)
    setSelectedPlans([])
    setSelectAll(false)
  }

  const handleEdit = (plan) => {
    setEditingPlan(plan)
    setEditModalOpen(true)
  }

  const handleDelete = (plan) => {
    setDeletingPlan(plan)
    setDeleteModalOpen(true)
  }

  const confirmDelete = () => {
    if (deletingPlan) {
      deletePlan(deletingPlan._id)
      setDeleteModalOpen(false)
      setDeletingPlan(null)
    }
  }

  const handleSelectPlan = (planId) => {
    setSelectedPlans(prev => {
      if (prev.includes(planId)) {
        return prev.filter(id => id !== planId)
      } else {
        return [...prev, planId]
      }
    })
  }

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedPlans([])
      setSelectAll(false)
    } else {
      const allIds = filteredPlans.map(p => p._id)
      setSelectedPlans(allIds)
      setSelectAll(true)
    }
  }

  const handleBulkDelete = () => {
    if (selectedPlans.length > 0) {
      setDeletingPlan({ name: `${selectedPlans.length} selected plans` })
      setDeleteModalOpen(true)
    }
  }

  const confirmBulkDelete = () => {
    if (selectedPlans.length > 0) {
      deleteMultiplePlans(selectedPlans)
      setDeleteModalOpen(false)
      setDeletingPlan(null)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const downloadImage = (imageUrl, planName) => {
    if (!imageUrl) return
    
    const link = document.createElement('a')
    link.href = imageUrl
    link.download = `${planName}.jpg`
    link.target = '_blank'
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Search functionality
  const handleSearch = (searchTerm) => {
    if (!searchTerm.trim()) {
      setFilteredPlans(plans)
      return
    }
    
    const filtered = plans.filter(plan => 
      plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredPlans(filtered)
  }

  // Filter functionality
  const handleFilterChange = (filterValue) => {
    if (filterValue === 'all') {
      setFilteredPlans(plans)
      return
    }
    
    const filtered = plans.filter(plan => {
      return plan.status === filterValue
    })
    setFilteredPlans(filtered)
  }

  // Sort functionality
  const handleSortChange = (sortValue) => {
    const sorted = [...filteredPlans].sort((a, b) => {
      switch (sortValue) {
        case 'newest':
          return new Date(b.uploadedDate) - new Date(a.uploadedDate)
        case 'oldest':
          return new Date(a.uploadedDate) - new Date(b.uploadedDate)
        case 'name-asc':
          return a.name.localeCompare(b.name)
        case 'name-desc':
          return b.name.localeCompare(a.name)
        case 'type-asc':
          return a.type.localeCompare(b.type)
        case 'type-desc':
          return b.type.localeCompare(a.type)
        default:
          return 0
      }
    })
    setFilteredPlans(sorted)
  }

  const filterOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' }
  ]

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'name-asc', label: 'Name A-Z' },
    { value: 'name-desc', label: 'Name Z-A' },
    { value: 'type-asc', label: 'Type A-Z' },
    { value: 'type-desc', label: 'Type Z-A' }
  ]

  if (loading) return <div className="p-6">Loading plans...</div>

  return (
    <>
      <section className="bg-white rounded-xl shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-800">Plans</h2>
          <div className="flex gap-2">
            {selectedPlans.length > 0 && (
              <button 
                onClick={handleBulkDelete}
                className="px-4 py-2 text-sm rounded bg-red-600 hover:bg-red-700 text-white"
              >
                Delete Selected ({selectedPlans.length})
              </button>
            )}
            <button 
              onClick={() => setModalOpen(true)} 
              className="px-4 py-2 text-sm rounded bg-sky-600 hover:bg-sky-700 text-white"
            >
              ADD PLANS
            </button>
          </div>
        </div>

        {/* Search, Filter, Sort */}
        <div className="p-4 border-b border-slate-200">
          <SearchFilterSort
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            onSortChange={handleSortChange}
            searchPlaceholder="Search plans by name, type, or uploaded by..."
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
                <th className="text-left px-4 py-3 font-medium">Plan Name</th>
                <th className="text-left px-4 py-3 font-medium">Plan Type</th>
                <th className="text-left px-4 py-3 font-medium">Uploaded By</th>
                <th className="text-left px-4 py-3 font-medium">Uploaded Date</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Download</th>
                <th className="text-left px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlans.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-slate-500" colSpan={8}>
                    {plans.length === 0 ? 'No Plans found' : 'No plans match your search criteria'}
                  </td>
                </tr>
              ) : (
                filteredPlans.map((plan) => (
                  <tr key={plan._id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedPlans.includes(plan._id)}
                        onChange={() => handleSelectPlan(plan._id)}
                        className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                    </td>
                    <td className="px-4 py-3 text-sky-700 cursor-pointer">{plan.name}</td>
                    <td className="px-4 py-3">{plan.type}</td>
                    <td className="px-4 py-3">{plan.uploadedBy}</td>
                    <td className="px-4 py-3">{formatDate(plan.uploadedDate)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded ${
                        plan.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {plan.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {plan.imageUrl && (
                        <button 
                          onClick={() => downloadImage(plan.imageUrl, plan.name)}
                          className="text-sky-600 hover:underline cursor-pointer"
                        >
                          Download
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(plan)}
                          className="p-1.5 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded transition-colors"
                          title="Edit Plan"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(plan)}
                          className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete Plan"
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
      </section>

      {/* Add Plan Modal */}
      <Modal open={modalOpen} title="Add Plan" onClose={() => setModalOpen(false)}>
        <PlanForm
          projectId={projectId}
          onCancel={() => setModalOpen(false)}
          onSave={(plan) => {
            addPlan(plan)
            setModalOpen(false)
          }}
        />
      </Modal>

      {/* Edit Plan Modal */}
      <Modal open={editModalOpen} title="Edit Plan" onClose={() => setEditModalOpen(false)}>
        <PlanForm
          projectId={projectId}
          plan={editingPlan}
          onCancel={() => {
            setEditModalOpen(false)
            setEditingPlan(null)
          }}
          onSave={(plan) => {
            updatePlan({ ...plan, _id: editingPlan._id })
            setEditModalOpen(false)
            setEditingPlan(null)
          }}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteModalOpen} title="Delete Plan" onClose={() => setDeleteModalOpen(false)}>
        <div className="p-6">
          <p className="text-slate-700 mb-4">
            {selectedPlans.length > 0 
              ? `Are you sure you want to delete ${selectedPlans.length} selected plans? This action cannot be undone.`
              : `Are you sure you want to delete the plan "${deletingPlan?.name}"? This action cannot be undone.`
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
              onClick={selectedPlans.length > 0 ? confirmBulkDelete : confirmDelete}
              className="px-4 py-2 text-sm rounded bg-red-600 hover:bg-red-700 text-white"
            >
              {selectedPlans.length > 0 ? `Delete ${selectedPlans.length} Plans` : 'Delete Plan'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
