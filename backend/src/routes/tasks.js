import express from 'express';
import { body, param, validationResult } from 'express-validator';
import Task from '../models/Task.js';
import { authMiddleware, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /tasks:
 *   post:
 *     tags:
 *       - Tasks
 *     summary: Create a new task
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       201:
 *         description: Task created successfully
 */
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').optional().trim(),
    body('status').optional().isIn(['pending', 'in-progress', 'completed']).withMessage('Invalid status'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { title, description, status } = req.body;
      const userId = req.user.id;

      const task = new Task({
        title,
        description: description || undefined,
        status: status || 'pending',
        user_id: userId,
      });

      await task.save();
      await task.populate('user_id', 'name email');

      res.status(201).json({
        message: 'Task created successfully',
        task,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /tasks:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: Get tasks
 *     description: Admin sees all tasks, users see only their own
 *     responses:
 *       200:
 *         description: Tasks retrieved successfully
 */
router.get('/', async (req, res, next) => {
  try {
    let tasks;

    if (req.user.role === 'admin') {
      // Admin sees all tasks
      tasks = await Task.find().sort({ created_at: -1 }).populate('user_id', 'name email');
    } else {
      // User sees only their own tasks
      tasks = await Task.find({ user_id: req.user.id }).sort({ created_at: -1 }).populate('user_id', 'name email');
    }

    res.json({
      message: 'Tasks retrieved successfully',
      tasks,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: Get a single task
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task retrieved successfully
 *       404:
 *         description: Task not found
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const task = await Task.findById(id).populate('user_id', 'name email');
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Check access: owner or admin
    if (req.user.role !== 'admin' && req.user.id !== task.user_id._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: Only owner or admin can view this task' });
    }

    res.json({
      message: 'Task retrieved successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     tags:
 *       - Tasks
 *     summary: Update a task
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Task updated successfully
 */
router.put(
  '/:id',
  [
    body('title').optional().trim(),
    body('description').optional().trim(),
    body('status').optional().isIn(['pending', 'in-progress', 'completed']).withMessage('Invalid status'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id } = req.params;

      // Validate MongoDB ObjectId
      if (!id.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({ error: 'Invalid task ID' });
      }

      const task = await Task.findById(id);
      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      // Check access: owner or admin
      if (req.user.role !== 'admin' && req.user.id !== task.user_id.toString()) {
        return res.status(403).json({ error: 'Forbidden: Only owner or admin can update this task' });
      }

      // Update fields
      const { title, description, status } = req.body;
      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (status !== undefined) task.status = status;

      await task.save();
      await task.populate('user_id', 'name email');

      res.json({
        message: 'Task updated successfully',
        task,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     tags:
 *       - Tasks
 *     summary: Delete a task
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task deleted successfully
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Check access: owner or admin
    if (req.user.role !== 'admin' && req.user.id !== task.user_id.toString()) {
      return res.status(403).json({ error: 'Forbidden: Only owner or admin can delete this task' });
    }

    await Task.findByIdAndDelete(id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
