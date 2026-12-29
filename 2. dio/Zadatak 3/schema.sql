CREATE DATABASE IF NOT EXISTS wt_lv9_zadatak3
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wt_lv9_zadatak3;

DROP TABLE IF EXISTS stavka;

CREATE TABLE stavka (
  id INT AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(255) NOT NULL,
  kategorija VARCHAR(255) NOT NULL,
  kolicina INT NOT NULL
);

INSERT INTO stavka (naziv, kategorija, kolicina) VALUES
  ('Laptop', 'Elektronika', 4),
  ('Monitor', 'Elektronika', 6),
  ('Miš', 'Elektronika', 10),
  ('Papir A4', 'Kancelarijski materijal', 25),
  ('Hemijske olovke', 'Kancelarijski materijal', 40),
  ('Stolica', 'Namještaj', 8),
  ('Radni sto', 'Namještaj', 3);
