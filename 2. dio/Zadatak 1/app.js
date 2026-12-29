const path = require('path');
const express = require('express');

/**
 * Parses a strict positive integer (> 0). Rejects decimals, zero, negatives, and non-numeric strings.
 * @param {unknown} value
 * @returns {number | null}
 */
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

function rollbackAndRespond(conn, res, status, payload) {
  conn.rollback(() => {
    conn.release();
    res.status(status).json(payload);
  });
}

function createApp(pool) {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ poruka: 'Neispravan JSON format zahtjeva.' });
    }
    return next(err);
  });

  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/artikli', (_req, res) => {
    pool.query('SELECT id, naziv, kolicina FROM artikli ORDER BY id ASC', (err, rows) => {
      if (err) {
        console.error('Greška pri dohvatu artikala:', err.message);
        return res.status(500).json({ poruka: 'Greška pri komunikaciji s bazom podataka.' });
      }
      return res.status(200).json(rows);
    });
  });

  app.get('/artikli/:id', (req, res) => {
    const artikalId = parsePositiveInt(req.params.id);
    if (artikalId === null) {
      return res.status(400).json({ poruka: 'Identifikator artikla mora biti pozitivan cijeli broj.' });
    }

    pool.query('SELECT id, naziv, kolicina FROM artikli WHERE id = ?', [artikalId], (err, rows) => {
      if (err) {
        console.error('Greška pri dohvatu artikla:', err.message);
        return res.status(500).json({ poruka: 'Greška pri komunikaciji s bazom podataka.' });
      }
      if (!rows || rows.length === 0) {
        return res.status(404).json({ poruka: 'Artikal sa traženim identifikatorom ne postoji.' });
      }
      return res.status(200).json(rows[0]);
    });
  });

  app.post('/izdaj', (req, res) => {
    const body = req.body || {};
    const artikalId = parsePositiveInt(body.id !== undefined ? body.id : body.artikalId);
    if (artikalId === null) {
      return res.status(400).json({ poruka: 'Identifikator artikla mora biti pozitivan cijeli broj.' });
    }

    const trazenaKolicina = parsePositiveInt(body.kolicina);
    if (trazenaKolicina === null) {
      return res.status(400).json({ poruka: 'Količina za izdavanje mora biti pozitivan cijeli broj.' });
    }

    pool.getConnection((connErr, conn) => {
      if (connErr) {
        console.error('Greška pri dobijanju konekcije:', connErr.message);
        return res.status(500).json({ poruka: 'Greška pri povezivanju s bazom podataka.' });
      }

      conn.beginTransaction((txErr) => {
        if (txErr) {
          conn.release();
          console.error('Greška pri pokretanju transakcije:', txErr.message);
          return res.status(500).json({ poruka: 'Greška pri pokretanju transakcije.' });
        }

        // Zaključavanje reda (FOR UPDATE) sprječava negativne zalihe pri istovremenim zahtjevima.
        conn.query(
          'SELECT id, naziv, kolicina FROM artikli WHERE id = ? FOR UPDATE',
          [artikalId],
          (selectErr, rows) => {
            if (selectErr) {
              console.error('Greška pri čitanju artikla:', selectErr.message);
              return rollbackAndRespond(conn, res, 500, {
                poruka: 'Greška pri čitanju podataka iz baze.'
              });
            }

            if (!rows || rows.length === 0) {
              return rollbackAndRespond(conn, res, 404, {
                poruka: 'Artikal sa traženim identifikatorom ne postoji.'
              });
            }

            const artikal = rows[0];
            if (artikal.kolicina < trazenaKolicina) {
              return rollbackAndRespond(conn, res, 409, {
                poruka: `Nedovoljna količina artikla "${artikal.naziv}" na zalihama. Dostupno: ${artikal.kolicina}.`,
                dostupno: artikal.kolicina
              });
            }

            conn.query(
              'UPDATE artikli SET kolicina = kolicina - ? WHERE id = ? AND kolicina >= ?',
              [trazenaKolicina, artikalId, trazenaKolicina],
              (updateErr, result) => {
                if (updateErr) {
                  console.error('Greška pri ažuriranju zaliha:', updateErr.message);
                  return rollbackAndRespond(conn, res, 500, {
                    poruka: 'Greška pri ažuriranju zaliha u bazi podataka.'
                  });
                }

                if (!result || result.affectedRows !== 1) {
                  return rollbackAndRespond(conn, res, 409, {
                    poruka: 'Nedovoljna količina artikla na zalihama.'
                  });
                }

                conn.commit((commitErr) => {
                  if (commitErr) {
                    console.error('Greška pri potvrdi transakcije:', commitErr.message);
                    return rollbackAndRespond(conn, res, 500, {
                      poruka: 'Greška pri snimanju promjena u bazu podataka.'
                    });
                  }

                  conn.release();
                  return res.status(200).json({
                    poruka: 'Artikal je uspješno izdat.',
                    id: artikal.id,
                    naziv: artikal.naziv,
                    izdato: trazenaKolicina,
                    preostalo: artikal.kolicina - trazenaKolicina
                  });
                });
              }
            );
          }
        );
      });
    });
  });

  return app;
}

module.exports = { createApp, parsePositiveInt };
