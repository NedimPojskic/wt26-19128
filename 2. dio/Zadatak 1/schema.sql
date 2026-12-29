CREATE DATABASE IF NOT EXISTS wt_lv9_zadatak1
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wt_lv9_zadatak1;

DROP TABLE IF EXISTS artikli;

CREATE TABLE artikli (
  id INT AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(255) NOT NULL,
  kolicina INT NOT NULL DEFAULT 0,
  CONSTRAINT chk_kolicina_nonnegative CHECK (kolicina >= 0)
);

INSERT INTO artikli (naziv, kolicina) VALUES
  ('Laptop', 5),
  ('Tastatura', 12),
  ('Miš', 3),
  ('Monitor', 0),
  ('USB kabl', 20);
