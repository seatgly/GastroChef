
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS gastro_chef
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gastro_chef;

-- Сначала удаляем дочернюю таблицу, которая ссылается на справочник (advantages -> advantage_categories).
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS advantages;
DROP TABLE IF EXISTS advantage_categories;

-- Категории преимуществ: справочник (связь «один ко многим» с таблицей advantages).
CREATE TABLE advantage_categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(40) NOT NULL,
  name VARCHAR(80) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_advantage_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Преимущества сервиса: основная таблица (раньше эти данные лежали в data/advantages.json).
CREATE TABLE advantages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id INT UNSIGNED NOT NULL,
  slug VARCHAR(40) NOT NULL,
  title VARCHAR(150) NOT NULL,
  icon VARCHAR(255) NOT NULL,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_advantages_slug (slug),
  KEY idx_advantages_category (category_id),
  CONSTRAINT fk_advantages_category
    FOREIGN KEY (category_id) REFERENCES advantage_categories (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Заявки с формы «Оформить заказ» (записываются через POST API).
CREATE TABLE orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(80) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  discount TINYINT(1) UNSIGNED NOT NULL DEFAULT 0,
  agreement TINYINT(1) UNSIGNED NOT NULL DEFAULT 1,
  order_type ENUM('phone', 'online') NOT NULL DEFAULT 'online',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  login VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE orders
  ADD COLUMN user_id INT UNSIGNED NULL AFTER id,
  ADD CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id);
