-- MySQL schema for the MySQL port of the existing Mongo/Mongoose backend
-- Database: fullstack_interview_platform

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  clerk_id VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  profile_image VARCHAR(1024) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_clerk_id (clerk_id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  problem VARCHAR(2048) NOT NULL,
  difficulty ENUM('easy','medium','hard') NOT NULL,
  host_user_id BIGINT UNSIGNED NOT NULL,
  participant_user_id BIGINT UNSIGNED NULL,
  status ENUM('active','completed') NOT NULL DEFAULT 'active',
  call_id VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sessions_status_created (status, created_at),
  KEY idx_sessions_host (host_user_id),
  KEY idx_sessions_participant (participant_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


