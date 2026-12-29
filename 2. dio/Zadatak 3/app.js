const path = require('path');
const express = require('express');

/**
 * Grupise stavke po kategorijama i racuna zbirne vrijednosti iskljucivo u JavaScript-u.
 * @param {Array<{ id: number, naziv: string, kategorija: string, kolicina: number }>} rows
 */
function izracunajPregled(rows) {
  const mapaKategorija = new Map();
  let ukupanBrojStavki = 0;
  let ukupnaKolicina = 0;

  for (const row of rows) {
    const kategorija = row.kategorija;
    const kolicina = Number(row.kolicina);

    if (!mapaKategorija.has(kategorija)) {
      mapaKategorija.set(kategorija, {
        kategorija,
        brojStavki: 0,
        ukupnaKolicina: 0
      });
    }

    const grupa = mapaKategorija.get(kategorija);
    grupa.brojStavki += 1;
    grupa.ukupnaKolicina += kolicina;

    ukupanBrojStavki += 1;
    ukupnaKolicina += kolicina;
  }

  return {
    kategorije: Array.from(mapaKategorija.values()),
    ukupanBrojStavki,
    ukupnaKolicina
  };
}

function createApp(pool) {
  const app = express();

  app.use(express.static(path.join(__dirname, 'public')));

  // Upit bez SQL agregacijskih funkcija; sve agregacije se rade u JavaScript-u.
  app.get('/pregled', (_req, res) => {
    pool.query('SELECT id, naziv, kategorija, kolicina FROM stavka', (err, rows) => {
      if (err) {
        console.error('Greška prilikom izvršavanja SQL upita:', err.message);
        return res.status(500).json({
          greska: true,
          poruka: 'Greška prilikom izvršavanja SQL upita nad bazom podataka.'
        });
      }

      if (!rows || rows.length === 0) {
        return res.status(200).json({
          prazno: true,
          poruka: 'Tabela stavka je prazna. Nema evidentiranih stavki.',
          kategorije: [],
          ukupanBrojStavki: 0,
          ukupnaKolicina: 0
        });
      }

      const pregled = izracunajPregled(rows);
      return res.status(200).json({
        prazno: false,
        ...pregled
      });
    });
  });

  return app;
}

module.exports = { createApp, izracunajPregled };
