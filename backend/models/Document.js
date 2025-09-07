const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['folder', 'file'],
    required: true
  },
  fileType: {
    type: String,
    default: null // Only for files
  },
  fileSize: {
    type: Number,
    default: null // Only for files
  },
  fileData: {
    type: String, // Base64 data for files
    default: null
  },
  parentFolder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    default: null // null means root level
  },
  path: {
    type: String,
    default: '/' // Full path like /folder1/subfolder2/
  },
  uploadedBy: {
    type: String,
    required: true
  },
  uploadedDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
DocumentSchema.index({ projectId: 1, parentFolder: 1 });
DocumentSchema.index({ projectId: 1, path: 1 });

module.exports = mongoose.model('Document', DocumentSchema);
