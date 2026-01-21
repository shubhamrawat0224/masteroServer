const tasksRepo = require("../repositories/task.repository");
const { body, param, validationResult } = require("express-validator");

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
const createTaskValidation = [
  body("title")
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage("Title is required and must be less than 255 characters")
    .matches(/^[^<>&"']*$/)
    .withMessage("Title contains invalid characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description must be less than 1000 characters")
    .matches(/^[^<>&"']*$/)
    .withMessage("Description contains invalid characters"),

  body("assigned_to")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Assigned user ID must be a positive integer"),

  body("status")
    .optional()
    .isIn(["pending", "in_progress", "completed"])
    .withMessage("Status must be one of: pending, in_progress, completed"),

  body("due_date")
    .optional()
    .isISO8601()
    .withMessage("Due date must be a valid ISO 8601 date")
    .custom((value) => {
      const dueDate = new Date(value);
      const now = new Date();
      if (dueDate < now) {
        throw new Error("Due date cannot be in the past");
      }
      return true;
    }),
];

const updateTaskValidation = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage("Title must be less than 255 characters")
    .matches(/^[^<>&"']*$/)
    .withMessage("Title contains invalid characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description must be less than 1000 characters")
    .matches(/^[^<>&"']*$/)
    .withMessage("Description contains invalid characters"),

  body("assigned_to")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Assigned user ID must be a positive integer"),

  body("status")
    .optional()
    .isIn(["pending", "in_progress", "completed"])
    .withMessage("Status must be one of: pending, in_progress, completed"),

  body("due_date")
    .optional()
    .isISO8601()
    .withMessage("Due date must be a valid ISO 8601 date")
    .custom((value) => {
      const dueDate = new Date(value);
      const now = new Date();
      if (dueDate < now) {
        throw new Error("Due date cannot be in the past");
      }
      return true;
    }),
];

const taskIdValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Task ID must be a positive integer"),
];

async function createTask(req, res, next) {
  try {
    const {
      title,
      description,
      assigned_to,
      status = "pending",
      due_date,
    } = req.body;

    // Additional business logic validation
    if (assigned_to) {
      const userExists = await tasksRepo.checkUserExists(assigned_to);
      if (!userExists) {
        return res.status(400).json({
          error: "Invalid assigned user",
          message: "The specified user does not exist",
        });
      }
    }

    const task = await tasksRepo.createTask({
      title: title.trim(),
      description: description ? description.trim() : null,
      assigned_to,
      status,
      due_date,
    });

    res.status(201).json({
      message: "Task created successfully",
      task: {
        id: task.id,
        title: task.title,
        description: task.description,
        assigned_to: task.assigned_to,
        status: task.status,
        due_date: task.due_date,
        created_at: task.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getAllTasks(req, res, next) {
  try {
    const tasks = await tasksRepo.findAllWithAssignee();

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

async function getTaskById(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);

    // Additional server-side validation
    if (id <= 0 || id > 2147483647) {
      return res.status(400).json({
        error: "Invalid task ID",
        message: "Task ID must be a positive integer within valid range",
      });
    }

    const task = await tasksRepo.findByIdWithAssignee(id);
    if (!task) {
      return res.status(404).json({
        error: "Task not found",
        message: `No task found with ID ${id}`,
      });
    }

    // Sanitize task data
    const sanitizedTask = {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      due_date: task.due_date,
      created_at: task.created_at,
      updated_at: task.updated_at,
      assigned_to: task.assigned_to,
      assignee_name: task.assignee_name,
    };

    res.json({ task: sanitizedTask });
  } catch (err) {
    next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);

    // Additional server-side validation
    if (id <= 0 || id > 2147483647) {
      return res.status(400).json({
        error: "Invalid task ID",
        message: "Task ID must be a positive integer within valid range",
      });
    }

    // Check if task exists
    const existingTask = await tasksRepo.findById(id);
    if (!existingTask) {
      return res.status(404).json({
        error: "Task not found",
        message: `No task found with ID ${id}`,
      });
    }

    // Additional validation for assigned_to if provided
    if (req.body.assigned_to) {
      const userExists = await tasksRepo.checkUserExists(req.body.assigned_to);
      if (!userExists) {
        return res.status(400).json({
          error: "Invalid assigned user",
          message: "The specified user does not exist",
        });
      }
    }

    const task = await tasksRepo.updateTask(id, req.body);
    if (!task) {
      return res.status(404).json({
        error: "Task not found",
        message: `No task found with ID ${id}`,
      });
    }

    res.json({
      message: "Task updated successfully",
      task: {
        id: task.id,
        title: task.title,
        description: task.description,
        assigned_to: task.assigned_to,
        status: task.status,
        due_date: task.due_date,
        updated_at: task.updated_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  createTaskValidation,
  updateTaskValidation,
  taskIdValidation,
  handleValidationErrors,
};
