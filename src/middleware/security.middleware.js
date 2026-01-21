const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const xss = require("xss-clean");
const compression = require("compression");
const cors = require("cors");

// Rate limiting configurations
const createRateLimit = (windowMs, max, message) => {
  return rateLimit({
    windowMs: windowMs, // Time window in milliseconds
    max: max, // Limit each IP to 'max' requests per windowMs
    message: {
      error: message,
      retryAfter: Math.ceil(windowMs / 1000),
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    // Skip rate limiting for successful requests in some cases
    skipSuccessfulRequests: false,
    // Skip rate limiting for requests with valid API key (if implemented)
    skip: (req) => {
      // You can add logic here to skip rate limiting for certain requests
      return false;
    },
    handler: (req, res) => {
      res.status(429).json({
        error: message,
        retryAfter: Math.ceil(windowMs / 1000),
      });
    },
  });
};

// General API rate limiter (stricter)
const apiLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  100, // limit each IP to 100 requests per windowMs
  "Too many requests from this IP, please try again later.",
);

// Auth rate limiter (more restrictive)
const authLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  5, // limit each IP to 5 auth attempts per windowMs
  "Too many authentication attempts, please try again later.",
);

// Strict limiter for sensitive operations
const strictLimiter = createRateLimit(
  60 * 1000, // 1 minute
  10, // limit each IP to 10 requests per minute
  "Too many requests, please slow down.",
);

// Helmet configuration for security headers
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
});

// CORS configuration
const corsConfig = cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3001",
      // Add your production domains here
      process.env.FRONTEND_URL,
    ].filter(Boolean);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["X-Total-Count", "X-Rate-Limit-Remaining"],
  maxAge: 86400, // 24 hours
});

// XSS protection
const xssProtection = xss();

// Compression middleware
const compressionConfig = compression({
  level: 6, // compression level (1-9, 6 is good balance)
  threshold: 1024, // only compress responses larger than 1KB
  filter: (req, res) => {
    // Don't compress responses with this request header
    if (req.headers["x-no-compression"]) {
      return false;
    }
    // Use compression filter function
    return compression.filter(req, res);
  },
});

// Request size limiter
const requestSizeLimiter = (req, res, next) => {
  const contentLength = parseInt(req.headers["content-length"]);
  const maxSize = 10 * 1024 * 1024; // 10MB limit

  if (contentLength > maxSize) {
    return res.status(413).json({
      error: "Request entity too large",
      maxSize: "10MB",
    });
  }

  next();
};

// Security headers middleware
const securityHeaders = (req, res, next) => {
  // Remove sensitive headers
  res.removeHeader("X-Powered-By");

  // Add additional security headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "geolocation=(), microphone=(), camera=()",
  );

  next();
};

// Request logging for security monitoring
const securityLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.get("User-Agent") || "Unknown";
  const method = req.method;
  const url = req.url;

  // Log suspicious activities
  if (req.url.includes("../") || req.url.includes("..\\")) {
    console.warn(
      `[${timestamp}] Path traversal attempt from ${ip}: ${method} ${url}`,
    );
  }

  if (
    req.headers["x-forwarded-for"] &&
    req.headers["x-forwarded-for"].split(",").length > 5
  ) {
    console.warn(`[${timestamp}] Multiple X-Forwarded-For headers from ${ip}`);
  }

  next();
};

module.exports = {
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
};
