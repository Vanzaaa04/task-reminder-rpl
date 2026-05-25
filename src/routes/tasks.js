/**
 * routes/tasks.js
 * Express router for Task Reminder REST API.
 */

const express = require('express');
const router = express.Router();
const taskService = require('../taskService');

// GET /tasks — list all tasks (optional ?status=pending|done)
router.get('/', (req, res) => {
  try {
    const { status } = req.query;
    const tasks = taskService.getAllTasks(status || null);
    res.json({ success: true, data: tasks, count: tasks.length });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET /tasks/stats — summary statistics
router.get('/stats', (req, res) => {
  const stats = taskService.getStats();
  res.json({ success: true, data: stats });
});

// GET /tasks/:id — get single task
router.get('/:id', (req, res) => {
  try {
    const task = taskService.getTaskById(req.params.id);
    if (!task) { return res.status(404).json({ success: false, error: 'Task not found.' }); }
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST /tasks — create task
router.post('/', (req, res) => {
  try {
    const { title, dueDate } = req.body;
    const task = taskService.createTask(title, dueDate);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PATCH /tasks/:id — update task
router.patch('/:id', (req, res) => {
  try {
    const { title, dueDate } = req.body;
    const task = taskService.updateTask(req.params.id, { title, dueDate });
    res.json({ success: true, data: task });
  } catch (err) {
    const statusCode = err.message.includes('not found') ? 404 : 400;
    res.status(statusCode).json({ success: false, error: err.message });
  }
});

// PATCH /tasks/:id/complete — mark as done
router.patch('/:id/complete', (req, res) => {
  try {
    const task = taskService.completeTask(req.params.id);
    res.json({ success: true, data: task });
  } catch (err) {
    const statusCode = err.message.includes('not found') ? 404 : 400;
    res.status(statusCode).json({ success: false, error: err.message });
  }
});

// DELETE /tasks/:id — delete task
router.delete('/:id', (req, res) => {
  try {
    taskService.deleteTask(req.params.id);
    res.json({ success: true, message: 'Task deleted successfully.' });
  } catch (err) {
    const statusCode = err.message.includes('not found') ? 404 : 400;
    res.status(statusCode).json({ success: false, error: err.message });
  }
});

module.exports = router;
