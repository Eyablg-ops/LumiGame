CREATE DATABASE IF NOT EXISTS lumi_quest
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lumi_quest;

CREATE TABLE IF NOT EXISTS parent_users (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(40) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY username_unique (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
