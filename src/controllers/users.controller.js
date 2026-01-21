const usersRepo = require("../repositories/user.repository");
const tasksRepo = require("../repositories/task.repository");
const { param, validationResult } = require("express-validator");

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
        value: err.value,
      })),
    });
  }
  next();
};

// Validation rules
const userIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("User ID must be a positive integer"),
];

async function listUsers(req, res, next) {
  try {
    const users = await usersRepo.findAll();
    const filteredUsers = users.filter((user) => user.id !== req.user.id);

    // Sanitize user data - remove sensitive information
    const sanitizedUsers = filteredUsers.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    }));

    res.json({
      users: sanitizedUsers,
      count: sanitizedUsers.length,
    });
  } catch (err) {
    next(err);
  }
}

async function listTasksForUser(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);

    // Additional server-side validation
    if (id <= 0 || id > 2147483647) {
      return res.status(400).json({
        error: "Invalid user ID",
        message: "User ID must be a positive integer within valid range",
      });
    }

    const tasks = await tasksRepo.findByUserIdWithAssignee(id);

    // Sanitize task data
    const sanitizedTasks = tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      due_date: task.due_date,
      created_at: task.created_at,
      assigned_to: task.assigned_to,
      assignee_name: task.assignee_name,
    }));

    res.json({
      tasks: sanitizedTasks,
      count: sanitizedTasks.length,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listUsers,
  listTasksForUser,
  userIdValidation,
  handleValidationErrors,
};
