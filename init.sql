-- MySQL initialization script
-- This file runs when the MySQL container starts for the first time

-- Create database if it doesn't exist (though docker-compose should handle this)
CREATE DATABASE IF NOT EXISTS mastero;

-- Use the database
USE mastero;

-- Grant privileges to the application user
GRANT ALL PRIVILEGES ON mastero.* TO 'mastero'@'%';
FLUSH PRIVILEGES;