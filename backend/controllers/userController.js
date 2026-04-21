const User = require('../models/User');
const Task = require('../models/Task');
const { asyncHandler } = require('../utils/asyncHandler');
const ErrorResponse = require('../utils/ErrorResponse');
const sendResponse = require('../utils/sendResponse');

// @desc    Get all users (admin)
// @route   GET /api/v1/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find().select('-password');
  sendResponse(res, 200, users, 'Users fetched');
});

// @desc    Get single user (admin)
// @route   GET /api/v1/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return next(new ErrorResponse('User not found', 404));
  sendResponse(res, 200, user, 'User fetched');
});

// @desc    Update user role (admin)
// @route   PUT /api/v1/users/:id/role
// @access  Private/Admin
exports.updateUserRole = asyncHandler(async (req, res, next) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    return next(new ErrorResponse('Invalid role', 400));
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
  if (!user) return next(new ErrorResponse('User not found', 404));
  sendResponse(res, 200, user, 'User role updated');
});

// @desc    Deactivate user (admin)
// @route   DELETE /api/v1/users/:id
// @access  Private/Admin
exports.deactivateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true }).select('-password');
  if (!user) return next(new ErrorResponse('User not found', 404));
  sendResponse(res, 200, null, 'User deactivated');
});
