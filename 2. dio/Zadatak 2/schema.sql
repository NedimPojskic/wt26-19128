CREATE DATABASE IF NOT EXISTS wt_lv9_zadatak2
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wt_lv9_zadatak2;

DROP TABLE IF EXISTS prijave;

CREATE TABLE prijave (
  id INT AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(255) NOT NULL,
  kontakt VARCHAR(255) NOT NULL,
  internaNapomena TEXT NOT NULL
);

INSERT INTO prijave (naziv, kontakt, internaNapomena) VALUES
  ('Prijava kvara projektora u sali A1', 'marko@example.com', 'Interna napomena: Zamijeniti lampu prije ispita'),
  ('Nedostaje mrežni kabl u laboratoriji 3', '061-111-222', 'Interna napomena: Provjeriti evidenciju zaduženja'),
  ('Zahtjev za produženje pristupa laboratoriji', 'amina@example.com', 'Interna napomena: Odobreno od strane asistenta'),
  ('Problem s pristupom lokalnom serveru', 'tarik@example.com', 'Interna napomena: Ponovljeni zahtjev, kontaktirati administratora');
