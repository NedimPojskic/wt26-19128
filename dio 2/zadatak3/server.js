// LV7 (2. dio), Zadatak 3: pretraga i filtriranje kataloga
//   GET /api/katalog?naziv=dio_naziva&kategorija=Knjige   -> JSON niz zapisa
// - naziv: dio naziva, neosjetljivo na velika/mala slova; prazan naziv ne ogranicava rezultate
// - kategorija: "Sve" (ili prazno) vraca sve kategorije
// Pokretanje: npm install, pa node zadatak3/server.js, otvoriti http://localhost:8080
const express = require('express');
const path = require('path');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

const katalog = [
  { id: 1, naziv: 'Programiranje u JavaScriptu', kategorija: 'Knjige' },
  { id: 2, naziv: 'Uvod u web tehnologije', kategorija: 'Knjige' },
  { id: 3, naziv: 'Bežični miš', kategorija: 'Elektronika' },
  { id: 4, naziv: 'Mehanička tastatura', kategorija: 'Elektronika' },
  { id: 5, naziv: 'Monitor 27 inča', kategorija: 'Elektronika' },
  { id: 6, naziv: 'Jakna za kišu', kategorija: 'Odjeća' },
  { id: 7, naziv: 'Majica kratkih rukava', kategorija: 'Odjeća' },
  { id: 8, naziv: 'Fudbalska lopta', kategorija: 'Sport' },
  { id: 9, naziv: 'Pumpa za bicikl', kategorija: 'Sport' },
  { id: 10, naziv: 'JavaScript: dobri dijelovi', kategorija: 'Knjige' }
];

app.get('/api/katalog', function (req, res) {
  const naziv = req.query.naziv === undefined ? '' : req.query.naziv;
  const kategorija = req.query.kategorija === undefined ? 'Sve' : req.query.kategorija;

  // Parametri moraju biti obicni tekst (npr. ?naziv=a&naziv=b daje niz)
  if (typeof naziv !== 'string' || typeof kategorija !== 'string') {
    res.status(400).json({ greska: 'Parametri naziv i kategorija moraju biti tekst.' });
    return;
  }

  const trazeniNaziv = naziv.trim().toLowerCase();
  const sveKategorije = kategorija === '' || kategorija === 'Sve';

  const rezultat = katalog.filter(function (zapis) {
    const nazivOdgovara = trazeniNaziv === '' || zapis.naziv.toLowerCase().includes(trazeniNaziv);
    const kategorijaOdgovara = sveKategorije || zapis.kategorija === kategorija;
    return nazivOdgovara && kategorijaOdgovara; // oba kriterija istovremeno
  });

  // Kratko kasnjenje samo da se poruka o ucitavanju stigne vidjeti
  setTimeout(function () {
    res.json(rezultat);
  }, 400);
});

app.listen(8080, function () {
  console.log('Zadatak 3 radi na http://localhost:8080');
});
