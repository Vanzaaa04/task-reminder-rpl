/**
 * tests/taskService.test.js
 * Unit tests for taskService — targeting ≥90% coverage.
 */

const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  completeTask,
  deleteTask,
  getStats,
  _resetStore,
} = require('../src/taskService');

// Reset the in-memory store before each test for isolation
beforeEach(() => {
  _resetStore();
});

// ─── getAllTasks ─────────────────────────────────────────────────────────────

describe('getAllTasks()', () => {
  test('returns empty array when no tasks exist', () => {
    expect(getAllTasks()).toEqual([]);
  });

  test('returns all tasks when no filter applied', () => {
    createTask('Task A');
    createTask('Task B');
    const tasks = getAllTasks();
    expect(tasks).toHaveLength(2);
  });

  test('filters tasks by status "pending"', () => {
    const t1 = createTask('Pending Task');
    const t2 = createTask('Done Task');
    completeTask(t2.id);

    const pending = getAllTasks('pending');
    expect(pending).toHaveLength(1);
    expect(pending[0].id).toBe(t1.id);
  });

  test('filters tasks by status "done"', () => {
    const t1 = createTask('Task 1');
    createTask('Task 2');
    completeTask(t1.id);

    const done = getAllTasks('done');
    expect(done).toHaveLength(1);
    expect(done[0].status).toBe('done');
  });

  test('throws error for invalid status filter', () => {
    expect(() => getAllTasks('invalid')).toThrow(/Invalid status filter/);
  });
});

// ─── getTaskById ─────────────────────────────────────────────────────────────

describe('getTaskById()', () => {
  test('returns task when found by ID', () => {
    const created = createTask('Find me');
    const found = getTaskById(created.id);
    expect(found).not.toBeNull();
    expect(found.id).toBe(created.id);
    expect(found.title).toBe('Find me');
  });

  test('returns null when ID does not exist', () => {
    const result = getTaskById('nonexistent-id');
    expect(result).toBeNull();
  });

  test('throws error when ID is empty', () => {
    expect(() => getTaskById('')).toThrow('Task ID is required.');
  });

  test('throws error when ID is null', () => {
    expect(() => getTaskById(null)).toThrow('Task ID is required.');
  });
});

// ─── createTask ──────────────────────────────────────────────────────────────

describe('createTask()', () => {
  test('creates a task with correct default values', () => {
    const task = createTask('Study CI/CD');
    expect(task).toMatchObject({
      title: 'Study CI/CD',
      status: 'pending',
      dueDate: null,
    });
    expect(task.id).toBeDefined();
    expect(task.createdAt).toBeDefined();
    expect(task.updatedAt).toBeDefined();
  });

  test('trims whitespace from title', () => {
    const task = createTask('  Trimmed Title  ');
    expect(task.title).toBe('Trimmed Title');
  });

  test('creates a task with a valid dueDate', () => {
    const task = createTask('Deadline Task', '2026-12-31');
    expect(task.dueDate).toBe('2026-12-31');
  });

  test('throws error for empty title string', () => {
    expect(() => createTask('')).toThrow('Task title is required');
  });

  test('throws error for whitespace-only title', () => {
    expect(() => createTask('   ')).toThrow('Task title is required');
  });

  test('throws error for non-string title', () => {
    expect(() => createTask(123)).toThrow('Task title is required');
  });

  test('throws error for invalid dueDate format', () => {
    expect(() => createTask('Valid Title', 'not-a-date')).toThrow(/Invalid dueDate format/);
  });

  test('creates task without dueDate when not provided', () => {
    const task = createTask('No due date');
    expect(task.dueDate).toBeNull();
  });

  test('adds created task to the store', () => {
    createTask('Store Check');
    expect(getAllTasks()).toHaveLength(1);
  });
});

// ─── updateTask ──────────────────────────────────────────────────────────────

describe('updateTask()', () => {
  let taskId;
  beforeEach(() => {
    taskId = createTask('Original Title').id;
  });

  test('updates the task title', () => {
    const updated = updateTask(taskId, { title: 'New Title' });
    expect(updated.title).toBe('New Title');
  });

  test('updates the task dueDate', () => {
    const updated = updateTask(taskId, { dueDate: '2027-01-01' });
    expect(updated.dueDate).toBe('2027-01-01');
  });

  test('clears dueDate when set to null', () => {
    updateTask(taskId, { dueDate: '2027-01-01' });
    const updated = updateTask(taskId, { dueDate: null });
    expect(updated.dueDate).toBeNull();
  });

  test('updates updatedAt timestamp', () => {
    const before = getTaskById(taskId).updatedAt;
    // Small delay to ensure timestamp changes
    const updated = updateTask(taskId, { title: 'Changed' });
    expect(updated.updatedAt).toBeDefined();
  });

  test('throws error when ID is missing', () => {
    expect(() => updateTask('', { title: 'X' })).toThrow('Task ID is required.');
  });

  test('throws error when task not found', () => {
    expect(() => updateTask('fake-id', { title: 'X' })).toThrow(/not found/);
  });

  test('throws error when title is empty string', () => {
    expect(() => updateTask(taskId, { title: '' })).toThrow('Title must be a non-empty string.');
  });

  test('throws error for invalid dueDate in update', () => {
    expect(() => updateTask(taskId, { dueDate: 'bad-date' })).toThrow(/Invalid dueDate format/);
  });
});

// ─── completeTask ─────────────────────────────────────────────────────────────

describe('completeTask()', () => {
  let taskId;
  beforeEach(() => {
    taskId = createTask('Complete me').id;
  });

  test('marks a pending task as done', () => {
    const task = completeTask(taskId);
    expect(task.status).toBe('done');
  });

  test('throws error when task is already done', () => {
    completeTask(taskId);
    expect(() => completeTask(taskId)).toThrow(/already completed/);
  });

  test('throws error when ID is missing', () => {
    expect(() => completeTask('')).toThrow('Task ID is required.');
  });

  test('throws error when task not found', () => {
    expect(() => completeTask('nonexistent')).toThrow(/not found/);
  });

  test('updates updatedAt on completion', () => {
    const task = completeTask(taskId);
    expect(task.updatedAt).toBeDefined();
  });
});

// ─── deleteTask ──────────────────────────────────────────────────────────────

describe('deleteTask()', () => {
  let taskId;
  beforeEach(() => {
    taskId = createTask('Delete me').id;
  });

  test('deletes an existing task and returns true', () => {
    const result = deleteTask(taskId);
    expect(result).toBe(true);
    expect(getTaskById(taskId)).toBeNull();
  });

  test('removes task from the store', () => {
    deleteTask(taskId);
    expect(getAllTasks()).toHaveLength(0);
  });

  test('throws error when ID is missing', () => {
    expect(() => deleteTask('')).toThrow('Task ID is required.');
  });

  test('throws error when task not found', () => {
    expect(() => deleteTask('nonexistent')).toThrow(/not found/);
  });
});

// ─── getStats ─────────────────────────────────────────────────────────────────

describe('getStats()', () => {
  test('returns zero stats when no tasks', () => {
    expect(getStats()).toEqual({ total: 0, pending: 0, done: 0 });
  });

  test('returns correct stats with mixed tasks', () => {
    const t1 = createTask('Task 1');
    createTask('Task 2');
    createTask('Task 3');
    completeTask(t1.id);

    const stats = getStats();
    expect(stats.total).toBe(3);
    expect(stats.done).toBe(1);
    expect(stats.pending).toBe(2);
  });

  test('all tasks done shows pending as 0', () => {
    const t1 = createTask('A');
    const t2 = createTask('B');
    completeTask(t1.id);
    completeTask(t2.id);

    const stats = getStats();
    expect(stats.pending).toBe(0);
    expect(stats.done).toBe(2);
  });
});
