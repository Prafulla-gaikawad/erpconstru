const router = require('express').Router()
const Task = require('../models/Task')

// GET tasks for a project
router.get('/project/:projectId', async (req, res) => {
  try {
    const tasks = await Task.find({ projectId: req.params.projectId }).sort({ createdAt: -1 })
    res.json(tasks)
  } catch (e) {
    res.status(500).json({ message: 'Failed to fetch tasks' })
  }
})

// CREATE a task
router.post('/', async (req, res) => {
  try {
    const { 
      projectId, 
      taskName, 
      flatRoomNo, 
      typeOfWork, 
      images, 
      dimensions, 
      startDate, 
      dueDate, 
      assignedTo 
    } = req.body
    
    if (!projectId || !taskName || !flatRoomNo || !typeOfWork || !dimensions || !startDate || !dueDate || !assignedTo) {
      return res.status(400).json({ message: 'All fields are required' })
    }
    
    const task = await Task.create({ 
      projectId, 
      taskName, 
      flatRoomNo, 
      typeOfWork, 
      images: images || [],
      dimensions, 
      startDate, 
      dueDate, 
      assignedTo,
      progress: 0,
      status: 'pending'
    })
    res.status(201).json(task)
  } catch (e) {
    res.status(500).json({ message: 'Failed to create task' })
  }
})

// UPDATE a task
router.put('/:id', async (req, res) => {
  try {
    const { 
      taskName, 
      flatRoomNo, 
      typeOfWork, 
      images, 
      dimensions, 
      startDate, 
      dueDate, 
      assignedTo, 
      progress, 
      status 
    } = req.body
    
    if (!taskName || !flatRoomNo || !typeOfWork || !dimensions || !startDate || !dueDate || !assignedTo) {
      return res.status(400).json({ message: 'All fields are required' })
    }
    
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { 
        taskName, 
        flatRoomNo, 
        typeOfWork, 
        images: images || [],
        dimensions, 
        startDate, 
        dueDate, 
        assignedTo,
        progress: progress || 0,
        status: status || 'pending',
        updatedAt: new Date()
      },
      { new: true }
    )
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }
    
    res.json(task)
  } catch (e) {
    res.status(500).json({ message: 'Failed to update task' })
  }
})

// DELETE a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id)
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }
    
    res.json({ message: 'Task deleted successfully' })
  } catch (e) {
    res.status(500).json({ message: 'Failed to delete task' })
  }
})

module.exports = router
