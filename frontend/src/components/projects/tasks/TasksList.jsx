import { useEffect, useState } from 'react'
import Modal from '../../../common/Modal'
import TaskForm from './TaskForm'
import SearchFilterSort from '../../../common/SearchFilterSort'

export default function TasksList({ projectId }) {
  const [tasks, setTasks] = useState([])
  const [filteredTasks, setFilteredTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deletingTask, setDeletingTask] = useState(null)
  const [selectedTasks, setSelectedTasks] = useState([])
  const [selectAll, setSelectAll] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetch(`http://localhost:3000/api/tasks/project/${projectId}`)
      .then(r => r.json())
      .then(data => {
        setTasks(data)
        setFilteredTasks(data)
      })
      .finally(() => setLoading(false))
  }, [projectId])

  const addTask = async (task) => {
    const res = await fetch('http://localhost:3000/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    })
    if (!res.ok) return
    const created = await res.json()
    const updatedTasks = [created, ...tasks]
    setTasks(updatedTasks)
    setFilteredTasks(updatedTasks)
  }

  const updateTask = async (task) => {
    const res = await fetch(`http://localhost:3000/api/tasks/${task._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    })
    if (!res.ok) return
    const updated = await res.json()
    const updatedTasks = tasks.map(t => t._id === updated._id ? updated : t)
    setTasks(updatedTasks)
    setFilteredTasks(updatedTasks)
  }

  const deleteTask = async (taskId) => {
    const res = await fetch(`http://localhost:3000/api/tasks/${taskId}`, {
      method: 'DELETE',
    })
    if (!res.ok) return
    const updatedTasks = tasks.filter(t => t._id !== taskId)
    setTasks(updatedTasks)
    setFilteredTasks(updatedTasks)
  }

  const deleteMultipleTasks = async (taskIds) => {
    const deletePromises = taskIds.map(id => 
      fetch(`http://localhost:3000/api/tasks/${id}`, { method: 'DELETE' })
    )
    
    await Promise.all(deletePromises)
    const updatedTasks = tasks.filter(t => !taskIds.includes(t._id))
    setTasks(updatedTasks)
    setFilteredTasks(updatedTasks)
    setSelectedTasks([])
    setSelectAll(false)
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setEditModalOpen(true)
  }

  const handleDelete = (task) => {
    setDeletingTask(task)
    setDeleteModalOpen(true)
  }

  const confirmDelete = () => {
    if (deletingTask) {
      deleteTask(deletingTask._id)
      setDeleteModalOpen(false)
      setDeletingTask(null)
    }
  }

  const handleSelectTask = (taskId) => {
    setSelectedTasks(prev => {
      if (prev.includes(taskId)) {
        return prev.filter(id => id !== taskId)
      } else {
        return [...prev, taskId]
      }
    })
  }

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedTasks([])
      setSelectAll(false)
    } else {
      const allIds = filteredTasks.map(t => t._id)
      setSelectedTasks(allIds)
      setSelectAll(true)
    }
  }

  const handleBulkDelete = () => {
    if (selectedTasks.length > 0) {
      setDeletingTask({ taskName: `${selectedTasks.length} selected tasks` })
      setDeleteModalOpen(true)
    }
  }

  const confirmBulkDelete = () => {
    if (selectedTasks.length > 0) {
      deleteMultipleTasks(selectedTasks)
      setDeleteModalOpen(false)
      setDeletingTask(null)
    }
  }

  const downloadTaskImages = async (task) => {
    if (!task.images || task.images.length === 0) {
      alert('No images to download')
      return
    }

    try {
      // Import JSZip dynamically
      const JSZip = (await import('jszip')).default
      const zip = new JSZip()

      // Add each image to the zip
      task.images.forEach((imageData, index) => {
        // Convert base64 to blob
        const base64Data = imageData.split(',')[1]
        const imageBlob = new Blob([Uint8Array.from(atob(base64Data), c => c.charCodeAt(0))], {
          type: 'image/jpeg'
        })
        
        zip.file(`${task.taskName}_image_${index + 1}.jpg`, imageBlob)
      })

      // Generate and download zip
      const zipBlob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(zipBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${task.taskName}_images.zip`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error creating zip:', error)
      alert('Error creating zip file. Please try again.')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800'
      case 'pending':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-slate-100 text-slate-800'
    }
  }

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500'
    if (progress >= 50) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  // Search functionality
  const handleSearch = (searchTerm) => {
    if (!searchTerm.trim()) {
      setFilteredTasks(tasks)
      return
    }
    
    const filtered = tasks.filter(task => 
      task.taskName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.flatRoomNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.typeOfWork.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredTasks(filtered)
  }

  // Filter functionality
  const handleFilterChange = (filterValue) => {
    if (filterValue === 'all') {
      setFilteredTasks(tasks)
      return
    }
    
    const filtered = tasks.filter(task => {
      return task.status === filterValue
    })
    setFilteredTasks(filtered)
  }

  // Sort functionality
  const handleSortChange = (sortValue) => {
    const sorted = [...filteredTasks].sort((a, b) => {
      switch (sortValue) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt)
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt)
        case 'name-asc':
          return a.taskName.localeCompare(b.taskName)
        case 'name-desc':
          return b.taskName.localeCompare(a.taskName)
        case 'due-date-asc':
          return new Date(a.dueDate) - new Date(b.dueDate)
        case 'due-date-desc':
          return new Date(b.dueDate) - new Date(a.dueDate)
        case 'progress-asc':
          return a.progress - b.progress
        case 'progress-desc':
          return b.progress - a.progress
        default:
          return 0
      }
    })
    setFilteredTasks(sorted)
  }

  const filterOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' }
  ]

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'name-asc', label: 'Task Name A-Z' },
    { value: 'name-desc', label: 'Task Name Z-A' },
    { value: 'due-date-asc', label: 'Due Date (Earliest)' },
    { value: 'due-date-desc', label: 'Due Date (Latest)' },
    { value: 'progress-asc', label: 'Progress (Low to High)' },
    { value: 'progress-desc', label: 'Progress (High to Low)' }
  ]

  if (loading) return <div className="p-6">Loading tasks...</div>

  return (
    <>
      <section className="bg-white rounded-xl shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-800">Tasks</h2>
          <div className="flex gap-2">
            {selectedTasks.length > 0 && (
              <button 
                onClick={handleBulkDelete}
                className="px-4 py-2 text-sm rounded bg-red-600 hover:bg-red-700 text-white"
              >
                Delete Selected ({selectedTasks.length})
              </button>
            )}
            <button 
              onClick={() => setModalOpen(true)} 
              className="px-4 py-2 text-sm rounded bg-sky-600 hover:bg-sky-700 text-white"
            >
              ADD TASKS
            </button>
          </div>
        </div>

        {/* Search, Filter, Sort */}
        <div className="p-4 border-b border-slate-200">
          <SearchFilterSort
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            onSortChange={handleSortChange}
            searchPlaceholder="Search tasks by name, room, work type, or assigned to..."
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
                <th className="text-left px-4 py-3 font-medium">Task Name</th>
                <th className="text-left px-4 py-3 font-medium">Room No</th>
                <th className="text-left px-4 py-3 font-medium">Assigned To</th>
                <th className="text-left px-4 py-3 font-medium">Start Date</th>
                <th className="text-left px-4 py-3 font-medium">Due Date</th>
                <th className="text-left px-4 py-3 font-medium">Progress</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Images</th>
                <th className="text-left px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length === 0 ? (
                <tr>
                  <td className="px-4 py-10 text-center text-slate-500" colSpan={10}>
                    {tasks.length === 0 ? 'No Tasks found' : 'No tasks match your search criteria'}
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => (
                  <tr key={task._id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedTasks.includes(task._id)}
                        onChange={() => handleSelectTask(task._id)}
                        className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-slate-900">{task.taskName}</div>
                        <div className="text-xs text-slate-500 truncate max-w-xs">{task.typeOfWork}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{task.flatRoomNo}</td>
                    <td className="px-4 py-3">{task.assignedTo}</td>
                    <td className="px-4 py-3">{formatDate(task.startDate)}</td>
                    <td className="px-4 py-3">{formatDate(task.dueDate)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${getProgressColor(task.progress)}`}
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-600">{task.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded ${getStatusColor(task.status)}`}>
                        {task.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {task.images && task.images.length > 0 ? (
                        <button
                          onClick={() => downloadTaskImages(task)}
                          className="text-sky-600 hover:underline cursor-pointer text-xs"
                        >
                          Download ({task.images.length})
                        </button>
                      ) : (
                        <span className="text-slate-400 text-xs">No images</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(task)}
                          className="p-1.5 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded transition-colors"
                          title="Edit Task"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(task)}
                          className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete Task"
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

      {/* Add Task Modal */}
      <Modal open={modalOpen} title="Add Task" onClose={() => setModalOpen(false)}>
        <TaskForm
          projectId={projectId}
          onCancel={() => setModalOpen(false)}
          onSave={(task) => {
            addTask(task)
            setModalOpen(false)
          }}
        />
      </Modal>

      {/* Edit Task Modal */}
      <Modal open={editModalOpen} title="Edit Task" onClose={() => setEditModalOpen(false)}>
        <TaskForm
          projectId={projectId}
          task={editingTask}
          onCancel={() => {
            setEditModalOpen(false)
            setEditingTask(null)
          }}
          onSave={(task) => {
            updateTask({ ...task, _id: editingTask._id })
            setEditModalOpen(false)
            setEditingTask(null)
          }}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteModalOpen} title="Delete Task" onClose={() => setDeleteModalOpen(false)}>
        <div className="p-6">
          <p className="text-slate-700 mb-4">
            {selectedTasks.length > 0 
              ? `Are you sure you want to delete ${selectedTasks.length} selected tasks? This action cannot be undone.`
              : `Are you sure you want to delete the task "${deletingTask?.taskName}"? This action cannot be undone.`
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
              onClick={selectedTasks.length > 0 ? confirmBulkDelete : confirmDelete}
              className="px-4 py-2 text-sm rounded bg-red-600 hover:bg-red-700 text-white"
            >
              {selectedTasks.length > 0 ? `Delete ${selectedTasks.length} Tasks` : 'Delete Task'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
