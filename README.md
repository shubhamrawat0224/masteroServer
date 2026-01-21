# Master-O Backend — Secure Node.js API with MySQL

A production-ready Node.js/Express backend with comprehensive security, MySQL database, and Docker deployment.

## 🚀 Features

- **Security**: Helmet, CORS, rate limiting, input validation, XSS protection
- **Database**: MySQL with connection pooling and prepared statements
- **Authentication**: JWT with bcrypt password hashing
- **Authorization**: Role-based access control (admin/employee)
- **Validation**: express-validator for all endpoints
- **Documentation**: Swagger UI at `/api-docs`
- **Deployment**: Docker-ready with health checks

## 🏁 Quick Start

```bash
cd server
docker compose up -d
```

API available at `http://localhost:3000`, docs at `http://localhost:3000/api-docs`.

## 📦 Installation & Setup

### Prerequisites

- Docker and Docker Compose
- Node.js 20+ (for local development)

### Docker Setup (Recommended)

1. Navigate to server directory:

   ```bash
   cd server
   ```

2. Start services:

   ```bash
   docker compose up -d
   ```

3. Check logs:

   ```bash
   docker compose logs -f api
   ```

4. Access:
   - API: http://localhost:3000
   - Health: http://localhost:3000/health
   - Docs: http://localhost:3000/api-docs

### Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Setup environment:

   ```bash
   cp .env.example .env
   # Edit .env with your MySQL config
   ```

3. Start MySQL:

   ```bash
   docker compose up -d mysql
   ```

4. Run app:
   ```bash
   npm run dev
   ```

## 🔧 Environment Variables

Create `.env` file:

```env
PORT=3000
NODE_ENV=production

# Database
DB_HOST=localhost
DB_USER=mastero
DB_PASSWORD=mastero
DB_NAME=mastero
DB_PORT=3306

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=1d

# Security
BCRYPT_SALT_ROUNDS=10

# CORS
FRONTEND_URL=http://localhost:3000
```

## 📋 API Endpoints

### Auth

- `POST /auth/register` - Register user (admin/employee)
- `POST /auth/login` - Login with JWT

### Users (Admin only)

- `GET /users` - List users
- `GET /users/:id/tasks` - User's tasks

### Tasks

- `POST /tasks` - Create task (Admin)
- `GET /tasks` - List all tasks
- `GET /tasks/:id` - Get task
- `PUT /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task (Admin)

### Health

- `GET /health` - Server status

## 🔒 Security Highlights

- **Rate Limiting**: 100 req/15min (API), 5 req/15min (auth)
- **Input Validation**: express-validator on all endpoints
- **Headers**: Helmet with CSP, HSTS, X-Frame-Options
- **CORS**: Configured for allowed origins
- **XSS Protection**: xss-clean middleware
- **SQL Injection**: Parameterized queries

## 🛠 Commands

```bash
# Build and start
docker compose up -d

# View logs
docker compose logs -f api

# Stop services
docker compose down

# Rebuild
docker compose up -d --build

# Local dev
npm run dev
```
