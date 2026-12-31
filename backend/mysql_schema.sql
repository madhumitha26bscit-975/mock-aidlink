-- Aidlink MySQL Database Schema
-- Run: mysql -u root -p < backend/mysql_schema.sql

CREATE DATABASE IF NOT EXISTS aidlink_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aidlink_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  mobile VARCHAR(30) DEFAULT '',
  location VARCHAR(120) DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('citizen', 'lawyer', 'admin') NOT NULL DEFAULT 'citizen',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS password_resets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL,
  token VARCHAR(12) NOT NULL,
  expires_at BIGINT NOT NULL,
  used TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS legal_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(16) NOT NULL
);

CREATE TABLE IF NOT EXISTS legal_resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  content LONGTEXT NOT NULL,
  read_time VARCHAR(40) NOT NULL DEFAULT '4 min read',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES legal_categories(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS lawyers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  specialization VARCHAR(120) NOT NULL,
  experience_years INT NOT NULL,
  location VARCHAR(120) NOT NULL,
  languages VARCHAR(160) NOT NULL,
  pro_bono TINYINT(1) DEFAULT 1,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS aid_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  category VARCHAR(120) NOT NULL,
  urgency ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  description TEXT NOT NULL,
  status ENUM('Pending', 'In Review', 'Assigned', 'Resolved') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS legal_updates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  category VARCHAR(60) NOT NULL,
  priority ENUM('Normal', 'High') NOT NULL DEFAULT 'Normal',
  published_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS indian_rights (
  id INT AUTO_INCREMENT PRIMARY KEY,
  law_name VARCHAR(160) NOT NULL,
  topic VARCHAR(80) NOT NULL,
  simple_title VARCHAR(160) NOT NULL,
  plain_explanation TEXT NOT NULL,
  key_takeaway TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS aid_directory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  org_type VARCHAR(80) NOT NULL,
  location VARCHAR(120) NOT NULL,
  address TEXT,
  focus_area TEXT NOT NULL,
  services TEXT,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(190) NOT NULL,
  website VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  permissions VARCHAR(120) NOT NULL DEFAULT 'all',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('request_update', 'announcement') NOT NULL DEFAULT 'announcement',
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  feedback_type ENUM('Review', 'Suggestion') NOT NULL DEFAULT 'Review',
  rating INT NOT NULL DEFAULT 5,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
