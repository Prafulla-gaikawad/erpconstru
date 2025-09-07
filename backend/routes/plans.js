const router = require('express').Router()
const Plan = require('../models/Plan')

// GET plans for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    const plans = await Plan.find({ projectId: req.params.projectId }).sort({ createdAt: -1 })
    res.json(plans)
  } catch (e) {
    res.status(500).json({ message: 'Failed to fetch plans' })
  }
})

// CREATE a plan
router.post('/', async (req, res) => {
  try {
    const { projectId, name, type, imageUrl } = req.body
    if (!projectId || !name || !type) {
      return res.status(400).json({ message: 'projectId, name, and type are required' })
    }
    const plan = await Plan.create({ 
      projectId, 
      name, 
      type, 
      imageUrl: imageUrl || '',
      uploadedBy: 'Admin User',
      uploadedDate: new Date()
    })
    res.status(201).json(plan)
  } catch (e) {
    res.status(500).json({ message: 'Failed to create plan' })
  }
})

// UPDATE a plan
router.put('/:id', async (req, res) => {
  try {
    const { name, type, status, imageUrl } = req.body
    if (!name || !type) {
      return res.status(400).json({ message: 'name and type are required' })
    }
    
    const plan = await Plan.findByIdAndUpdate(
      req.params.id,
      { 
        name, 
        type, 
        status: status || 'active',
        imageUrl: imageUrl || '',
        updatedAt: new Date()
      },
      { new: true }
    )
    
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' })
    }
    
    res.json(plan)
  } catch (e) {
    res.status(500).json({ message: 'Failed to update plan' })
  }
})

// DELETE a plan
router.delete('/:id', async (req, res) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id)
    
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' })
    }
    
    res.json({ message: 'Plan deleted successfully' })
  } catch (e) {
    res.status(500).json({ message: 'Failed to delete plan' })
  }
})

module.exports = router
