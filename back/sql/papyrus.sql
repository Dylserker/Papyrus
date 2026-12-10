-- Papyrus : Schéma MariaDB complet


DROP DATABASE IF EXISTS papyrus;
CREATE DATABASE papyrus
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE papyrus;

-- 1. Utilisateurs (3 rôles : super_admin, admin, user)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'admin', 'user') NOT NULL DEFAULT 'user',
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB;

-- 2. Connexions BDD importées (page Import BDD)
CREATE TABLE database_connections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  db_type ENUM('Oracle', 'SQL Server', 'MariaDB', 'PostgreSQL') NOT NULL DEFAULT 'Oracle',
  host VARCHAR(255) NOT NULL,
  port INT NOT NULL,
  database_name VARCHAR(120) NOT NULL,
  username VARCHAR(120) NULL,
  password_encrypted VARCHAR(255) NULL,
  environment ENUM('Production', 'Test', 'Développement') NOT NULL DEFAULT 'Production',
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_db_conn_user
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE = InnoDB;

-- 3. Catégories (page Liste des Versions)
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_categories_user
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE = InnoDB;

-- 4. Codes clés pour les paramètres dynamiques (page Home)
CREATE TABLE key_codes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  label VARCHAR(120) NOT NULL
) ENGINE = InnoDB;

-- 5. Requêtes SQL (pages Home, Liste des Versions, Super Admin)
CREATE TABLE queries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NULL,
  connection_id INT NULL,
  title VARCHAR(180) NOT NULL,
  source ENUM('Oracle', 'SQL Server', 'MariaDB', 'PostgreSQL') NOT NULL DEFAULT 'Oracle',
  environment ENUM('Production', 'Test', 'Développement') NOT NULL DEFAULT 'Production',
  row_limit INT NOT NULL DEFAULT 1000,
  author_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_queries_category
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_queries_connection
    FOREIGN KEY (connection_id) REFERENCES database_connections(id) ON DELETE SET NULL,
  CONSTRAINT fk_queries_author
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- 6. Versions des requêtes (page Liste des Versions)
CREATE TABLE query_versions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  query_id INT NOT NULL,
  version_number VARCHAR(40) NOT NULL,
  sql_content LONGTEXT NOT NULL,
  status ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  author_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_versions_query
    FOREIGN KEY (query_id) REFERENCES queries(id) ON DELETE CASCADE,
  CONSTRAINT fk_versions_author
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- 7. Paramètres des requêtes (Texte, Nombre, Décimal, Monétaire, Date + Code clé)
CREATE TABLE query_parameters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  query_id INT NOT NULL,
  label VARCHAR(120) NOT NULL,
  field_type ENUM('text', 'number', 'decimal', 'currency', 'date') NOT NULL DEFAULT 'text',
  default_value VARCHAR(255) NULL,
  use_key_code BOOLEAN NOT NULL DEFAULT FALSE,
  key_code VARCHAR(50) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_params_query
    FOREIGN KEY (query_id) REFERENCES queries(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- 8. Droits d'accès par requête : Lecture / Écriture (page Gestion des Droits)
CREATE TABLE query_permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  query_id INT NOT NULL,
  user_id INT NOT NULL,
  can_read BOOLEAN NOT NULL DEFAULT TRUE,
  can_write BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uq_query_user (query_id, user_id),
  CONSTRAINT fk_perms_query
    FOREIGN KEY (query_id) REFERENCES queries(id) ON DELETE CASCADE,
  CONSTRAINT fk_perms_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- 9. Rapports planifiés / en cours (pages Envoi du Rapport, Rapports en cours, Super Admin)
CREATE TABLE reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  query_id INT NULL,
  name VARCHAR(180) NOT NULL,
  destination ENUM('email', 'directory') NOT NULL DEFAULT 'email',
  periodicity ENUM('once', 'daily', 'weekly', 'monthly', 'yearly') NOT NULL DEFAULT 'weekly',
  interval_value INT NOT NULL DEFAULT 1,
  weekdays JSON NULL,
  monthly_mode ENUM('dayNumber', 'weekday') NULL,
  month_day INT NULL,
  month_ordinal VARCHAR(10) NULL,
  month_weekday VARCHAR(20) NULL,
  annual_day INT NULL,
  annual_month INT NULL,
  execution_time TIME NOT NULL DEFAULT '08:00:00',
  start_date DATE NULL,
  end_mode ENUM('never', 'after', 'date') NOT NULL DEFAULT 'never',
  occurrences INT NULL,
  end_date DATE NULL,
  format ENUM('HTML', 'Excel', 'CSV', 'PDF', 'XML') NOT NULL DEFAULT 'Excel',
  skip_empty_attachment BOOLEAN NOT NULL DEFAULT FALSE,
  email_to TEXT NULL,
  email_subject VARCHAR(255) NULL,
  email_body TEXT NULL,
  directory_path VARCHAR(500) NULL,
  status ENUM('running', 'paused', 'completed', 'stopped') NOT NULL DEFAULT 'running',
  next_run DATETIME NULL,
  owner_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reports_query
    FOREIGN KEY (query_id) REFERENCES queries(id) ON DELETE SET NULL,
  CONSTRAINT fk_reports_owner
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- 10. Utilisateurs concernés par un rapport
CREATE TABLE report_recipients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  user_id INT NOT NULL,
  UNIQUE KEY uq_report_user (report_id, user_id),
  CONSTRAINT fk_rr_report
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  CONSTRAINT fk_rr_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- 11. File d'attente d'exécution des rapports
CREATE TABLE report_queue (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  status ENUM('pending', 'running', 'sent', 'error') NOT NULL DEFAULT 'pending',
  error_message TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at DATETIME NULL,
  CONSTRAINT fk_queue_report
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- 12. Logs d'activité (page Log)
CREATE TABLE logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  query_id INT NULL,
  report_id INT NULL,
  action VARCHAR(100) NOT NULL,
  details TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_logs_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_logs_query
    FOREIGN KEY (query_id) REFERENCES queries(id) ON DELETE SET NULL,
  CONSTRAINT fk_logs_report
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE SET NULL
) ENGINE = InnoDB;

-- Données initiales

INSERT INTO key_codes (code, label) VALUES
  ('DateSystem', 'DateSystem (Date du système)'),
  ('DebutMois', 'DebutMois (Début du mois)'),
  ('FinMois', 'FinMois (Fin du mois)'),
  ('DebutAnnee', 'DebutAnnee (Début de l''année)'),
  ('AnneeEnCours', 'AnneeEnCours (Année en cours)'),
  ('Utilisateur', 'Utilisateur (Utilisateur connecté)');

-- comptes par défaut
INSERT INTO users (full_name, email, password_hash, role, status) VALUES
  ('admin', 'admin@admin.fr', '$2b$10$sLWUoQEcB7WHMPvLasXow.8jXbCrjRkgOp2tty.FYgU3lcJxCO9RK', 'super_admin', 'active'),
  ('Admin', 'admin@papyrus.local', '$2b$10$2WWL8U7hNAAVNeVSIzo0muYl.DHhu72Qd8bAYxNRqZWG21TDzCHGy', 'admin', 'active'),
  ('Utilisateur', 'user@papyrus.local', '$2b$10$2WWL8U7hNAAVNeVSIzo0muYl.DHhu72Qd8bAYxNRqZWG21TDzCHGy', 'user', 'active');
