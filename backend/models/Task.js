const mongoose = require('mongoose')

const TaskSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    taskName: { 
      type: String, 
      enum: ['Electrical Installation', 'Plumbing Work', 'Carpentry', 'Painting', 'Flooring', 'HVAC Installation'],
      required: true 
    },
    flatRoomNo: { type: String, required: true },
    typeOfWork: { type: String, required: true },
    images: [{ type: String }], // Array of image URLs/base64
    dimensions: { type: String, required: true },
    startDate: { type: Date, required: true },
    dueDate: { type: Date, required: true },
    assignedTo: { type: String, required: true },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending'
    },
    createdBy: { type: String, default: 'Admin User' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Task', TaskSchema)
