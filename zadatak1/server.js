// LV7, Zadatak 1: Express + forma za unos u imenik
//   GET  /unos -> vraca formu (forma.html)
//   POST /     -> dodaje red u imenik.txt i vraca HTML tabelu sa svim zapisima
// Pokretanje: npm install express, zatim node server.js, pa http://localhost:8080/unos
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const DATOTEKA = path.join(__dirname, 'imenik.txt');

// Omogucava citanje podataka poslanih iz HTML forme (x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));

// Zamjena posebnih HTML znakova da uneseni tekst ne moze ubaciti HTML/JS u stranicu
function escapeHtml(tekst) {
  return String(tekst)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Pretvara sadrzaj imenik.txt u HTML tabelu
function napraviTabelu(sadrzaj) {
  const redovi = sadrzaj
    .split(/\r?\n/)
    .filter(function (red) {
      return red.trim() !== '';
    });

  let html = '<table border="1">\n';
  html += '  <tr><th>Ime</th><th>Prezime</th><th>Adresa</th><th>Broj telefona</th></tr>\n';
  redovi.forEach(function (red) {
    const polja = red.split(',');
    html += '  <tr>';
    for (let i = 0; i < 4; i++) {
      html += '<td>' + escapeHtml((polja[i] || '').trim()) + '</td>';
    }
    html += '</tr>\n';
  });
  html += '</table>\n';
  return html;
}

// GET /unos -> forma
app.get('/unos', function (req, res) {
  res.sendFile(path.join(__dirname, 'forma.html'));
});

// POST / -> upis u datoteku, pa ispis svih zapisa
app.post('/', function (req, res) {
  const tijelo = req.body;
  const polja = [tijelo.ime, tijelo.prezime, tijelo.adresa, tijelo.broj_telefona];

  // Sva polja moraju postojati i ne smiju kvariti CSV format (zarez, novi red)
  for (const polje of polja) {
    if (typeof polje !== 'string' || polje.trim() === '' || /[,\r\n]/.test(polje)) {
      res.status(400).send('Sva polja su obavezna i ne smiju sadrzavati zarez ni novi red.');
      return;
    }
  }

  const novaLinija = polja
    .map(function (p) {
      return p.trim();
    })
    .join(',');

  fs.appendFile(DATOTEKA, novaLinija + '\r\n', function (err) {
    if (err) {
      res.status(500).send('Upis nije uspio.');
      return;
    }

    // Tek nakon uspjesnog upisa citamo cijelu datoteku i saljemo tabelu
    fs.readFile(DATOTEKA, function (err2, data) {
      if (err2) {
        res.status(500).send('Citanje imenika nije uspjelo.');
        return;
      }
      const stranica =
        '<!DOCTYPE html>\n<html lang="bs">\n<head>\n<meta charset="utf-8">\n' +
        '<title>Imenik</title>\n</head>\n<body>\n' +
        '<h1>Imenik</h1>\n' +
        napraviTabelu(data.toString('utf-8')) +
        '<p><a href="/unos">Novi unos</a></p>\n</body>\n</html>';
      res.send(stranica);
    });
  });
});

app.listen(8080, function () {
  console.log('Server radi na http://localhost:8080 (forma: /unos)');
});
