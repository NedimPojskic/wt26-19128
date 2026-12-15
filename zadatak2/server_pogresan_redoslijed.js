// LV7, Zadatak 2: POCETNA verzija (namjerno s greskom) - samo za demonstraciju problema.
// Ruta /ponude/:id je registrovana PRIJE /ponude/izvjestaj, pa zahtjev
// GET /ponude/izvjestaj dobija odgovor 404 umjesto izvjestaja.
// Pokretanje: node zadatak2/server_pogresan_redoslijed.js, pa u pretrazivaču /ponude/izvjestaj
const express = require('express');
const app = express();

const ponude = [
  { id: 1, naziv: 'Izrada web stranice', cijena: 1200 },
  { id: 2, naziv: 'Mobilna aplikacija', cijena: 2500 },
  { id: 3, naziv: 'SEO optimizacija', cijena: 450.5 },
  { id: 4, naziv: 'Hosting (godisnje)', cijena: 99.99 },
  { id: 5, naziv: 'Odrzavanje sistema', cijena: 300 }
];

function nadjiPonudu(idTekst) {
  if (!/^[0-9]+$/.test(idTekst)) {
    return undefined;
  }
  const id = Number(idTekst);
  return ponude.find(function (p) {
    return p.id === id;
  });
}

// POGRESAN REDOSLIJED: opcenita ruta je prva
app.get('/ponude/:id', function (req, res) {
  const ponuda = nadjiPonudu(req.params.id);
  if (!ponuda) {
    res.status(404).json({ greska: 'Ponuda sa id-em "' + req.params.id + '" ne postoji.' });
    return;
  }
  res.json(ponuda);
});

// Ova ruta se nikada ne izvrsi, jer je /ponude/izvjestaj vec uhvaćen gore (id = "izvjestaj")
app.get('/ponude/izvjestaj', function (req, res) {
  const ukupno = ponude.reduce(function (zbir, p) {
    return zbir + p.cijena;
  }, 0);
  res.json({
    ukupan_broj_ponuda: ponude.length,
    ukupna_vrijednost: Math.round(ukupno * 100) / 100
  });
});

app.listen(8080, function () {
  console.log('Pogresna verzija na http://localhost:8080 - probajte /ponude/izvjestaj');
});
