const Task = require('../models/Task');
const { asyncHandler } = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');
const sendResponse = require('../utils/sendResponse');

// @desc    Get all tasks (admin: all, user: own)
// @route   GET /api/v1/tasks
// @access  Private
exports.getTasks = asyncHandler(async (req, res, next) => {
  const { status, priority, search, sort, page = 1, limit = 10 } = req.query;

  const query = {};

  // Users only see their own tasks; admins see all
  if (req.user.role !== 'admin') {
    query.user = req.user.id;
  }

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (search) query.title = { $regex: search, $options: 'i' };

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const sortObj = {};
  if (sort) {
    sort.split(',').forEach(field => {
      if (field.startsWith('-')) sortObj[field.slice(1)] = -1;
      else sortObj[field] = 1;
    });
  } else {
    sortObj.createdAt = -1;
  }

  const [tasks, total] = await Promise.all([
    Task.find(query).sort(sortObj).skip(skip).limit(parseInt(limit)).populate('user', 'name email'),
    Task.countDocuments(query)
  ]);

  sendResponse(res, 200, {
    tasks,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / parseInt(limit))
    }
  }, 'Tasks fetched successfully');
});

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
exports.getTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id).populate('user', 'name email');

  if (!task) return next(new ErrorResponse('Task not found', 404));

  // Ensure user owns task or is admin
  if (task.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to access this task', 403));
  }

  sendResponse(res, 200, task, 'Task fetched successfully');
});

// @desc    Create task
// @route   POST /api/v1/tasks
// @access  Private
exports.createTask = asyncHandler(async (req, res, next) => {
  req.body.user = req.user.id;
  const task = await Task.create(req.body);
  sendResponse(res, 201, task, 'Task created successfully');
});

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
exports.updateTask = asyncHandler(async (req, res, next) => {
  let task = await Task.findById(req.params.id);
  if (!task) return next(new ErrorResponse('Task not found', 404));

  if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to update this task', 403));
  }

  // Prevent changing task owner
  delete req.body.user;

  task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  sendResponse(res, 200, task, 'Task updated successfully');
});

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
exports.deleteTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);
  if (!task) return next(new ErrorResponse('Task not found', 404));

  if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to delete this task', 403));
  }

  await task.deleteOne();
  sendResponse(res, 200, null, 'Task deleted successfully');
});

// @desc    Get task statistics (admin only)
// @route   GET /api/v1/tasks/stats
// @access  Private/Admin
exports.getTaskStats = asyncHandler(async (req, res, next) => {
  const stats = await Task.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const priorityStats = await Task.aggregate([
    {
      $group: {
        _id: '$priority',
        count: { $sum: 1 }
      }
    }
  ]);

  const totalTasks = await Task.countDocuments();
  const totalUsers = await require('../models/User').countDocuments();

  sendResponse(res, 200, {
    totalTasks,
    totalUsers,
    byStatus: stats,
    byPriority: priorityStats
  }, 'Stats fetched');
});
