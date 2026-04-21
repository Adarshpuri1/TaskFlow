const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();
const {
  getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const taskValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 3, max: 100 }),
  body('status').optional().isIn(['todo', 'in-progress', 'completed']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('dueDate').optional().isISO8601().withMessage('Invalid date format'),
  validate
];

router.use(protect);

router.get('/stats', authorize('admin'), getTaskStats);
router.get('/', getTasks);
router.get('/:id', getTask);
router.post('/', taskValidation, createTask);
router.put('/:id', [
  body('title').optional().trim().isLength({ min: 3, max: 100 }),
  body('status').optional().isIn(['todo', 'in-progress', 'completed']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('dueDate').optional().isISO8601(),
  validate
], updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
