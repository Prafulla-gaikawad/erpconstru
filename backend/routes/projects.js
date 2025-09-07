const router = require('express').Router()
const Project = require('../models/Project')

// GET all projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 })
    res.json(projects)
  } catch (e) {
    res.status(500).json({ message: 'Failed to fetch projects' })
  }
})

// CREATE a project
router.post('/', async (req, res) => {
  try {
    const { name, type, location, org } = req.body
    if (!name) return res.status(400).json({ message: 'name is required' })
    const project = await Project.create({ name, type, location, org })
    res.status(201).json(project)
  } catch (e) {
    res.status(500).json({ message: 'Failed to create project' })
  }
})

// GET single project by id
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
    if (!project) return res.status(404).json({ message: 'Not found' })
    res.json(project)
  } catch (e) {
    res.status(400).json({ message: 'Invalid id' })
  }
})

// UPDATE a project
router.put('/:id', async (req, res) => {
  try {
    const { name, type, location, org } = req.body
    if (!name) {
      return res.status(400).json({ message: 'name is required' })
    }
    
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { name, type, location, org },
      { new: true }
    )
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }
    
    res.json(project)
  } catch (e) {
    res.status(500).json({ message: 'Failed to update project' })
  }
})

// DELETE a project
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id)
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }
    
    res.json({ message: 'Project deleted successfully' })
  } catch (e) {
    res.status(500).json({ message: 'Failed to delete project' })
  }
})

module.exports = router


