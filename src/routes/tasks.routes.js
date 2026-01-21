const { Router } = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const controller = require("../controllers/tasks.controller");

const router = Router();

// Tasks routes with validation
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  controller.createTaskValidation,
  controller.handleValidationErrors,
  controller.createTask,
);

router.get("/", requireAuth, controller.getAllTasks);

router.get(
  "/:id",
  requireAuth,
  controller.taskIdValidation,
  controller.handleValidationErrors,
  controller.getTaskById,
);

router.put(
  "/:id",
  requireAuth,
  controller.updateTaskValidation,
  controller.handleValidationErrors,
  controller.taskIdValidation,
  controller.handleValidationErrors,
  controller.updateTask,
);

module.exports = router;
