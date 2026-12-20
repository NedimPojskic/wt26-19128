// LV7 (2. dio), Zadatak 2: dva nezavisna resursa (sale i oprema)
//   GET /api/sala     -> { naziv: "Sala A1", slobodnaMjesta: N }
//   GET /api/oprema   -> { naziv: "Projektori", dostupnoKomada: N }
// Radi testiranja, svaki odgovor kasni nasumicno (300-2000 ms), pa odgovori
// stizu razlicitim redoslijedom. Dodavanjem ?greska=1 na URL server vraca gresku 500.
// Pokretanje: npm install, pa node zadatak2/server.js, otvoriti http://localhost:8080
const express = require('express');
const path = require('path');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

function nasumicno(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Vraca handler koji nakon nasumicnog kasnjenja salje JSON (ili gresku)
function napraviRutu(napraviOdgovor) {
  return function (req, res) {
    setTimeout(function () {
      if (req.query.greska === '1') {
        res.status(500).json({ greska: 'Simulirana greska servera.' });
        return;
      }
      res.json(napraviOdgovor());
    }, nasumicno(300, 2000));
  };
}

app.get('/api/sala', napraviRutu(function () {
  return { naziv: 'Sala A1', slobodnaMjesta: nasumicno(0, 60) };
}));

app.get('/api/oprema', napraviRutu(function () {
  return { naziv: 'Projektori', dostupnoKomada: nasumicno(0, 15) };
}));

app.listen(8080, function () {
  console.log('Zadatak 2 radi na http://localhost:8080');
});
