const path = require('path');
const express = require('express');

function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^[1-9]\d*$/.test(trimmed)) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

function toPublicPrijava(row) {
  return {
    id: row.id,
    naziv: row.naziv
  };
}

function createApp(pool) {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  // Izdvajamo iskljucivo javne kolone (id, naziv); kontakt i internaNapomena se nikad ne dohvacaju niti salju.
  app.get('/prijave', (_req, res) => {
    pool.query('SELECT id, naziv FROM prijave ORDER BY id ASC', (err, rows) => {
      if (err) {
        console.error('Greška pri dohvatu prijava:', err.message);
        return res.status(500).json({ poruka: 'Greška pri komunikaciji s bazom podataka.' });
      }
      const javnePrijave = rows.map(toPublicPrijava);
      return res.status(200).json(javnePrijave);
    });
  });

  app.get('/prijave/:id', (req, res) => {
    const prijavaId = parsePositiveInt(req.params.id);
    if (prijavaId === null) {
      return res.status(400).json({ poruka: 'Identifikator prijave mora biti pozitivan cijeli broj.' });
    }

    pool.query('SELECT id, naziv FROM prijave WHERE id = ?', [prijavaId], (err, rows) => {
      if (err) {
        console.error('Greška pri dohvatu prijave:', err.message);
        return res.status(500).json({ poruka: 'Greška pri komunikaciji s bazom podataka.' });
      }
      if (!rows || rows.length === 0) {
        return res.status(404).json({ poruka: 'Prijava sa traženim identifikatorom ne postoji.' });
      }
      return res.status(200).json(toPublicPrijava(rows[0]));
    });
  });

  return app;
}

module.exports = { createApp, parsePositiveInt };
