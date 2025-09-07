import { useState, useEffect } from 'react'

export default function PlanForm({ projectId, plan, onCancel, onSave }) {
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    status: 'active'
  })

  // Pre-fill form if editing an existing plan
  useEffect(() => {
    if (plan) {
      setFormData({
        name: plan.name || '',
        type: plan.type || '',
        status: plan.status || 'active'
      })
      setImagePreview(plan.imageUrl || '')
    }
  }, [plan])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => setImagePreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const planData = {
      projectId,
      name: formData.name,
      type: formData.type,
      status: formData.status,
      imageUrl: imagePreview || ''
    }
    if (!planData.name || !planData.type) return
    onSave(planData)
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Plan Name</span>
          <input 
            name="name" 
            value={formData.name}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            placeholder="Floor Plan A" 
          />
        </label>
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Plan Type</span>
          <select 
            name="type" 
            value={formData.type}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          >
            <option value="">Select Type</option>
            <option value="rcc survey">RCC Survey</option>
            <option value="architect">Architect</option>
            <option value="mep">MEP</option>
          </select>
        </label>
      </div>

      {/* Status field - only show when editing */}
      {plan && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">Status</span>
            <select 
              name="status" 
              value={formData.status}
              onChange={handleInputChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <div className="block">
            {/* Empty div for grid alignment */}
          </div>
        </div>
      )}

      <label className="block">
        <span className="block text-xs font-medium text-slate-700 mb-1">Upload Image</span>
        <input 
          type="file" 
          accept="image/*"
          onChange={handleImageChange}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
        />
      </label>

      {imagePreview && (
        <div className="mt-2">
          <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover rounded border" />
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm rounded border border-slate-300 bg-white">
          Cancel
        </button>
        <button type="submit" className="px-4 py-2 text-sm rounded bg-sky-600 hover:bg-sky-700 text-white">
          {plan ? 'Update Plan' : 'Add Plan'}
        </button>
      </div>
    </form>
  )
}
