import { useState, useEffect, useRef } from 'react'

export default function TaskForm({ projectId, task, onCancel, onSave }) {
  const [formData, setFormData] = useState({
    taskName: '',
    flatRoomNo: '',
    typeOfWork: '',
    dimensions: '',
    startDate: '',
    dueDate: '',
    assignedTo: '',
    progress: 0,
    status: 'pending'
  })
  const [images, setImages] = useState([])
  const [imageFiles, setImageFiles] = useState([])
  const [showCamera, setShowCamera] = useState(false)
  const [capturedImage, setCapturedImage] = useState(null)
  const [cameraStream, setCameraStream] = useState(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  // Pre-fill form if editing an existing task
  useEffect(() => {
    if (task) {
      setFormData({
        taskName: task.taskName || '',
        flatRoomNo: task.flatRoomNo || '',
        typeOfWork: task.typeOfWork || '',
        dimensions: task.dimensions || '',
        startDate: task.startDate ? new Date(task.startDate).toISOString().split('T')[0] : '',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        assignedTo: task.assignedTo || '',
        progress: task.progress || 0,
        status: task.status || 'pending'
      })
      setImages(task.images || [])
    }
  }, [task])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleProgressChange = (e) => {
    const value = parseInt(e.target.value)
    setFormData(prev => ({
      ...prev,
      progress: value
    }))
  }

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result])
        setImageFiles(prev => [...prev, file])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index))
    setImageFiles(prev => prev.filter((_, i) => i !== index))
  }

  const startCamera = async () => {
    try {
      console.log('🚀 Starting camera...')
      
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      })
      
      console.log('✅ Camera stream obtained:', stream)
      setCameraStream(stream)
      
      // Show the modal first
      setShowCamera(true)
      setCapturedImage(null)
      
      // Wait a bit for the modal to render, then set video
      setTimeout(() => {
        if (videoRef.current) {
          console.log('🎥 Setting video srcObject')
          videoRef.current.srcObject = stream
          videoRef.current.play().then(() => {
            console.log('✅ Video started playing')
          }).catch(err => {
            console.error('❌ Video play error:', err)
          })
        } else {
          console.error('❌ Video ref not found')
        }
      }, 100)
      
    } catch (err) {
      console.error('❌ Camera error:', err)
      if (err.name === 'NotAllowedError') {
        alert('Camera access denied. Please allow camera access and try again.')
      } else if (err.name === 'NotFoundError') {
        alert('No camera found on your device.')
      } else {
        alert(`Camera error: ${err.message}`)
      }
    }
  }

  const stopCamera = () => {
    console.log('🛑 Stopping camera...')
    
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => {
        track.stop()
        console.log('🛑 Track stopped:', track.kind)
      })
      setCameraStream(null)
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    
    setShowCamera(false)
    setCapturedImage(null)
    console.log('✅ Camera stopped')
  }

  const captureImage = () => {
    console.log('📸 Capturing image...')
    
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')
      
      // Set canvas size to match video
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      
      console.log('📐 Canvas size:', canvas.width, 'x', canvas.height)
      
      // Draw video frame to canvas
      context.drawImage(video, 0, 0)
      
      // Convert to image
      const imageData = canvas.toDataURL('image/jpeg', 0.8)
      console.log('✅ Image captured, size:', imageData.length, 'characters')
      
      setCapturedImage(imageData)
    } else {
      console.error('❌ Video or canvas ref not found')
      alert('Camera not ready. Please wait a moment and try again.')
    }
  }

  const addCapturedImage = () => {
    if (capturedImage) {
      console.log('➕ Adding captured image to task')
      setImages(prev => [...prev, capturedImage])
      setCapturedImage(null)
      stopCamera()
    }
  }

  const retakePhoto = () => {
    console.log('🔄 Retaking photo...')
    setCapturedImage(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const taskData = {
      projectId,
      ...formData,
      images
    }
    if (!taskData.taskName || !taskData.flatRoomNo || !taskData.typeOfWork || !taskData.dimensions || !taskData.startDate || !taskData.dueDate || !taskData.assignedTo) {
      alert('Please fill all required fields')
      return
    }
    onSave(taskData)
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Task Name *</span>
          <select 
            name="taskName" 
            value={formData.taskName}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            required
          >
            <option value="">Select Task</option>
            <option value="Electrical Installation">Electrical Installation</option>
            <option value="Plumbing Work">Plumbing Work</option>
            <option value="Carpentry">Carpentry</option>
            <option value="Painting">Painting</option>
            <option value="Flooring">Flooring</option>
            <option value="HVAC Installation">HVAC Installation</option>
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Flat/Room No *</span>
          <input 
            name="flatRoomNo" 
            value={formData.flatRoomNo}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            placeholder="A-101" 
            required
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-xs font-medium text-slate-700 mb-1">Type of Work *</span>
        <textarea 
          name="typeOfWork" 
          value={formData.typeOfWork}
          onChange={handleInputChange}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
          placeholder="Describe the type of work to be done..."
          required
        />
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Dimensions *</span>
          <input 
            name="dimensions" 
            value={formData.dimensions}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            placeholder="10m x 5m" 
            required
          />
        </label>
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Assigned To *</span>
          <input 
            name="assignedTo" 
            value={formData.assignedTo}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            placeholder="John Doe" 
            required
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Start Date *</span>
          <input 
            type="date" 
            name="startDate" 
            value={formData.startDate}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            required
          />
        </label>
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Due Date *</span>
          <input 
            type="date" 
            name="dueDate" 
            value={formData.dueDate}
            onChange={handleInputChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
            required
          />
        </label>
      </div>

      {/* Progress Bar - Only show when editing */}
      {task && (
        <div className="space-y-2">
          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1">Progress</span>
            <div className="flex items-center gap-3">
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={formData.progress}
                onChange={handleProgressChange}
                className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <input 
                type="number" 
                min="0" 
                max="100" 
                value={formData.progress}
                onChange={handleProgressChange}
                className="w-16 px-2 py-1 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
              <span className="text-sm text-slate-600">%</span>
            </div>
          </label>
        </div>
      )}

      {/* Image Upload Section */}
      <div className="space-y-3">
        <label className="block">
          <span className="block text-xs font-medium text-slate-700 mb-1">Upload Images</span>
        </label>
        <div className="flex gap-2">
          <input 
            type="file" 
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500" 
          />
          <button
            type="button"
            onClick={startCamera}
            className="px-4 py-2 text-sm rounded bg-sky-600 hover:bg-sky-700 text-white font-medium"
          >
            📷 Open Camera
          </button>
        </div>
      </div>

      {/* Camera Modal */}
      {showCamera && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border-4 border-blue-500">
            <div className="p-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-900">Take Photo</h3>
              
              {!capturedImage ? (
                <>
                  <div className="relative mb-4">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline
                      muted
                      className="w-full h-64 object-cover rounded-lg border-2 border-gray-300 bg-gray-100"
                      style={{ minHeight: '256px' }}
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    
                    {/* Debug info */}
                    <div className="mt-2 text-xs text-gray-500 space-y-1">
                      <div>Camera Status: {cameraStream ? '✅ Active' : '❌ Inactive'}</div>
                      <div>Video Element: {videoRef.current ? '✅ Found' : '❌ Not Found'}</div>
                      {videoRef.current && (
                        <div>Video Stream: {videoRef.current.srcObject ? '✅ Connected' : '❌ Not Connected'}</div>
                      )}
                      {videoRef.current && videoRef.current.videoWidth > 0 && (
                        <div>Video Size: {videoRef.current.videoWidth} x {videoRef.current.videoHeight}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={captureImage}
                      disabled={!cameraStream}
                      className="flex-1 px-6 py-3 text-base rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold transition-colors"
                    >
                      📸 Click to Capture Photo
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-6 py-3 text-base rounded-lg border-2 border-gray-300 bg-white text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="relative mb-4">
                    <img 
                      src={capturedImage} 
                      alt="Captured" 
                      className="w-full h-64 object-cover rounded-lg border-2 border-gray-300"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={addCapturedImage}
                      className="flex-1 px-6 py-3 text-base rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold transition-colors"
                    >
                      ✅ Add Photo to Task
                    </button>
                    <button
                      type="button"
                      onClick={retakePhoto}
                      className="flex-1 px-6 py-3 text-base rounded-lg bg-yellow-600 hover:bg-yellow-700 text-white font-semibold transition-colors"
                    >
                      🔄 Retake Photo
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-6 py-3 text-base rounded-lg border-2 border-gray-300 bg-white text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {images.map((image, index) => (
            <div key={index} className="relative">
              <img 
                src={image} 
                alt={`Preview ${index + 1}`} 
                className="w-full h-24 object-cover rounded border"
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm rounded border border-slate-300 bg-white">
          Cancel
        </button>
        <button type="submit" className="px-4 py-2 text-sm rounded bg-sky-600 hover:bg-sky-700 text-white">
          {task ? 'Update Task' : 'Add Task'}
        </button>
      </div>
    </form>
  )
}
