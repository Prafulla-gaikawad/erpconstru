const mongoose = require('mongoose')

const PlanSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    name: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['rcc survey', 'architect', 'mep'],
      required: true 
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    uploadedBy: { type: String, default: 'Admin User' },
    uploadedDate: { type: Date, default: Date.now },
    imageUrl: { type: String, default: '' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Plan', PlanSchema)
