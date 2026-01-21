const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Master-O Backend API',
      version: '1.0.0',
      description: 'API for users and tasks with JWT auth'
    },
    servers: [
      { url: 'http://localhost:' + (process.env.PORT || 3000) }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['admin', 'employee'] }
          },
          required: ['id', 'name', 'email', 'role']
        },
        Task: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            title: { type: 'string' },
            description: { type: 'string', nullable: true },
            assigned_to: { type: 'integer', nullable: true },
            status: { type: 'string', enum: ['pending', 'in_progress', 'completed'] },
            due_date: { type: 'string', format: 'date', nullable: true },
            assigned_name: { type: 'string', nullable: true },
            assigned_email: { type: 'string', format: 'email', nullable: true }
          },
          required: ['id', 'title', 'status']
        }
      }
    },
    tags: [
      { name: 'Auth' },
      { name: 'Users' },
      { name: 'Tasks' }
    ]
  },
  apis: []
};

const spec = swaggerJSDoc(options);

spec.paths = {
  '/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Register a new user',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                email: { type: 'string', format: 'email' },
                password: { type: 'string', minLength: 6 },
                role: { type: 'string', enum: ['admin', 'employee'] }
              },
              required: ['name', 'email', 'password']
            }
          }
        }
      },
      responses: {
        201: {
          description: 'User registered',
          content: { 'application/json': { schema: { type: 'object', properties: { user: { $ref: '#/components/schemas/User' } } } } }
        },
        409: { description: 'Email already registered' }
      }
    }
  },
  '/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Login and return JWT',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                email: { type: 'string', format: 'email' },
                password: { type: 'string' }
              },
              required: ['email', 'password']
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Login successful',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  token: { type: 'string' },
                  user: { $ref: '#/components/schemas/User' }
                }
              }
            }
          }
        },
        401: { description: 'Invalid credentials' }
      }
    }
  },
  '/users': {
    get: {
      tags: ['Users'],
      summary: 'List all users (admin only)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'List of users',
          content: { 'application/json': { schema: { type: 'object', properties: { users: { type: 'array', items: { $ref: '#/components/schemas/User' } } } } } }
        },
        403: { description: 'Forbidden' }
      }
    }
  },
  '/users/{id}/tasks': {
    get: {
      tags: ['Users'],
      summary: 'Get tasks for a specific employee',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
      ],
      responses: {
        200: {
          description: 'Tasks for user',
          content: { 'application/json': { schema: { type: 'object', properties: { tasks: { type: 'array', items: { $ref: '#/components/schemas/Task' } } } } } }
        }
      }
    }
  },
  '/tasks': {
    post: {
      tags: ['Tasks'],
      summary: 'Create a new task (admin only)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                assigned_to: { type: 'integer' },
                status: { type: 'string', enum: ['pending', 'in_progress', 'completed'] },
                due_date: { type: 'string', format: 'date' }
              },
              required: ['title']
            }
          }
        }
      },
      responses: {
        201: { description: 'Task created', content: { 'application/json': { schema: { type: 'object', properties: { task: { $ref: '#/components/schemas/Task' } } } } } },
        403: { description: 'Forbidden' }
      }
    },
    get: {
      tags: ['Tasks'],
      summary: 'Get all tasks (JOIN users)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'List of tasks', content: { 'application/json': { schema: { type: 'object', properties: { tasks: { type: 'array', items: { $ref: '#/components/schemas/Task' } } } } } } }
      }
    }
  },
  '/tasks/{id}': {
    get: {
      tags: ['Tasks'],
      summary: 'Get task details (JOIN users)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      responses: {
        200: { description: 'Task detail', content: { 'application/json': { schema: { type: 'object', properties: { task: { $ref: '#/components/schemas/Task' } } } } } },
        404: { description: 'Task not found' }
      }
    },
    put: {
      tags: ['Tasks'],
      summary: 'Update task',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                status: { type: 'string', enum: ['pending', 'in_progress', 'completed'] },
                assigned_to: { type: 'integer' },
                due_date: { type: 'string', format: 'date' }
              }
            }
          }
        }
      },
      responses: {
        200: { description: 'Task updated', content: { 'application/json': { schema: { type: 'object', properties: { task: { $ref: '#/components/schemas/Task' } } } } } },
        404: { description: 'Task not found' }
      }
    }
  }
};

module.exports = spec;

