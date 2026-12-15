// LV7, Zadatak 2: ponude - pojedinacna ponuda i zbirni izvjestaj
//   GET /ponude/:id        -> jedna ponuda (404 ako ne postoji)
//   GET /ponude/izvjestaj  -> ukupan broj ponuda i ukupna vrijednost
//
// ISPRAVLJENA VERZIJA: ruta /ponude/izvjestaj je registrovana PRIJE /ponude/:id.
// Pocetna (pogresna) verzija sa obrnutim redoslijedom je u server_pogresan_redoslijed.js.
// Pokretanje: npm install, pa node zadatak2/server.js (port 8080)
const express = require('express');
const app = express();

const ponude = [
  { id: 1, naziv: 'Izrada web stranice', cijena: 1200 },
  { id: 2, naziv: 'Mobilna aplikacija', cijena: 2500 },
  { id: 3, naziv: 'SEO optimizacija', cijena: 450.5 },
  { id: 4, naziv: 'Hosting (godisnje)', cijena: 99.99 },
  { id: 5, naziv: 'Odrzavanje sistema', cijena: 300 }
];

// id iz URL-a je uvijek string; prihvatamo samo cijele brojeve
function nadjiPonudu(idTekst) {
  if (!/^[0-9]+$/.test(idTekst)) {
    return undefined;
  }
  const id = Number(idTekst);
  return ponude.find(function (p) {
    return p.id === id;
  });
}

// 1) Specificna ruta ide PRVA
app.get('/ponude/izvjestaj', function (req, res) {
  const ukupno = ponude.reduce(function (zbir, p) {
    return zbir + p.cijena;
  }, 0);
  res.json({
    ukupan_broj_ponuda: ponude.length,
    ukupna_vrijednost: Math.round(ukupno * 100) / 100
  });
});

// 2) Opcenita ruta sa parametrom ide NAKON specificnih
app.get('/ponude/:id', function (req, res) {
  const ponuda = nadjiPonudu(req.params.id);
  if (!ponuda) {
    res.status(404).json({ greska: 'Ponuda sa id-em "' + req.params.id + '" ne postoji.' });
    return;
  }
  res.json(ponuda);
});

app.listen(8080, function () {
  console.log('Zadatak 2 radi na http://localhost:8080/ponude/1 i /ponude/izvjestaj');
});
