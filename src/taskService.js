/**
 * taskService.js
 * Core business logic for Task Reminder application.
 * Designed for testability (pure functions, no side effects).
 */

const { v4: uuidv4 } = require('uuid');

// In-memory store (replaced by DB in production)
let tasks = [];

/**
 * Get all tasks, optionally filtered by status.
 * @param {string|null} status - 'pending' | 'done' | null (all)
 * @returns {Array} filtered tasks
 */
function getAllTasks(status = null) {
  if (status === null) { return [...tasks]; }
  if (!['pending', 'done'].includes(status)) {
    throw new Error(`Invalid status filter: "${status}". Use 'pending' or 'done'.`);
  }
  return tasks.filter((t) => t.status === status);
}

/**
 * Get a single task by ID.
 * @param {string} id
 * @returns {Object|null} task or null
 */
function getTaskById(id) {
  if (!id) { throw new Error('Task ID is required.'); }
  return tasks.find((t) => t.id === id) || null;
}

/**
 * Create a new task.
 * @param {string} title
 * @param {string} [dueDate] - ISO 8601 date string
 * @returns {Object} created task
 */
function createTask(title, dueDate = null) {
  if (!title || typeof title !== 'string' || title.trim() === '') {
    throw new Error('Task title is required and must be a non-empty string.');
  }

  if (dueDate !== null) {
    const date = new Date(dueDate);
    if (isNaN(date.getTime())) {
      throw new Error(`Invalid dueDate format: "${dueDate}". Use ISO 8601.`);
    }
  }

  const task = {
    id: uuidv4(),
    title: title.trim(),
    status: 'pending',
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tasks.push(task);
  return task;
}

/**
 * Update a task's title and/or dueDate.
 * @param {string} id
 * @param {Object} updates - { title?, dueDate? }
 * @returns {Object} updated task
 */
function updateTask(id, updates = {}) {
  if (!id) { throw new Error('Task ID is required.'); }

  const task = tasks.find((t) => t.id === id);
  if (!task) { throw new Error(`Task with ID "${id}" not found.`); }

  if (updates.title !== undefined) {
    if (typeof updates.title !== 'string' || updates.title.trim() === '') {
      throw new Error('Title must be a non-empty string.');
    }
    task.title = updates.title.trim();
  }

  if (updates.dueDate !== undefined) {
    if (updates.dueDate !== null) {
      const date = new Date(updates.dueDate);
      if (isNaN(date.getTime())) {
        throw new Error(`Invalid dueDate format: "${updates.dueDate}".`);
      }
    }
    task.dueDate = updates.dueDate;
  }

  task.updatedAt = new Date().toISOString();
  return task;
}

/**
 * Mark a task as done.
 * @param {string} id
 * @returns {Object} updated task
 */
function completeTask(id) {
  if (!id) { throw new Error('Task ID is required.'); }

  const task = tasks.find((t) => t.id === id);
  if (!task) { throw new Error(`Task with ID "${id}" not found.`); }
  if (task.status === 'done') { throw new Error(`Task "${id}" is already completed.`); }

  task.status = 'done';
  task.updatedAt = new Date().toISOString();
  return task;
}

/**
 * Delete a task by ID.
 * @param {string} id
 * @returns {boolean} true if deleted
 */
function deleteTask(id) {
  if (!id) { throw new Error('Task ID is required.'); }

  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) { throw new Error(`Task with ID "${id}" not found.`); }

  tasks.splice(index, 1);
  return true;
}

/**
 * Get summary statistics.
 * @returns {Object} { total, pending, done }
 */
function getStats() {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const pending = total - done;
  return { total, pending, done };
}

/**
 * Reset store — used only in tests.
 */
function _resetStore() {
  tasks = [];
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  completeTask,
  deleteTask,
  getStats,
  _resetStore,
};
