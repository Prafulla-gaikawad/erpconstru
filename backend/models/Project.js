const mongoose = require('mongoose')

const ProjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, default: '' },
    location: { type: String, default: '' },
    org: { type: String, default: '' },
    subProjects: [
      {
        name: String,
        type: String,
      },
    ],
  },
  { timestamps: true }
)

module.exports = mongoose.model('Project', ProjectSchema)


