const { Router } = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const controller = require("../controllers/users.controller");

const router = Router();

// Users routes with validation
router.get("/", requireAuth, requireRole("admin"), controller.listUsers);

router.get(
  "/:id/tasks",
  requireAuth,
  controller.userIdValidation,
  controller.handleValidationErrors,
  controller.listTasksForUser,
);

module.exports = router;
