require("dotenv").config();
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const { migrate } = require("./db/migrations");
const { errorHandler } = require("./middleware/error.middleware");
const {
  apiLimiter,
  authLimiter,
  strictLimiter,
  helmetConfig,
  corsConfig,
  xssProtection,
  compressionConfig,
  requestSizeLimiter,
  securityHeaders,
  securityLogger,
} = require("./middleware/security.middleware");

const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/users.routes");
const tasksRoutes = require("./routes/tasks.routes");
const openapiSpec = require("./docs/openapi");

const app = express();

// Security middleware (order matters!)
app.use(helmetConfig); // Security headers first
app.use(corsConfig); // CORS configuration
app.use(compressionConfig); // Compression
app.use(securityLogger); // Request logging
app.use(securityHeaders); // Additional security headers
app.use(xssProtection); // XSS protection
app.use(requestSizeLimiter); // Request size limiting

// Body parsing middleware (after security)
app.use(express.json({ limit: "10mb" })); // Limit JSON payload size
app.use(express.urlencoded({ extended: true, limit: "10mb" })); // Limit URL-encoded payload size

// Rate limiting (applied to specific routes)
app.use("/api/auth", authLimiter); // Stricter limits for auth routes
app.use("/api/users", strictLimiter); // Strict limits for user operations
app.use("/api/tasks", apiLimiter); // General API limits for tasks

// API documentation (before other routes)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));

// Health check endpoint (no rate limiting)
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/tasks", tasksRoutes);

// 404 handler for undefined routes
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Route not found",
    path: req.originalUrl,
    method: req.method,
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Graceful shutdown handling
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  const { close } = require("./db/database");
  await close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully");
  const { close } = require("./db/database");
  await close();
  process.exit(0);
});

// Start server with database migration
migrate()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Secure API server listening on http://localhost:${PORT}`);
      console.log(
        `📚 API documentation available at http://localhost:${PORT}/api-docs`,
      );
      console.log(
        `❤️  Health check available at http://localhost:${PORT}/health`,
      );
    });
  })
  .catch((err) => {
    console.error("❌ Database migration failed", err);
    process.exit(1);
  });
