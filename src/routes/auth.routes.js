const { Router } = require("express");
const controller = require("../controllers/auth.controller");

const router = Router();

// Auth routes with validation
router.post(
  "/register",
  controller.registerValidation,
  controller.handleValidationErrors,
  controller.register,
);

router.post(
  "/login",
  controller.loginValidation,
  controller.handleValidationErrors,
  controller.login,
);

module.exports = router;
