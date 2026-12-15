// LV7, Zadatak 3: POST /procjena - klasifikacija aktivnosti kao kratka ili duga
// Podaci se mogu poslati kao JSON ili kao application/x-www-form-urlencoded (HTML forma).
// Polja: naziv (tekst) i trajanje (pozitivan broj, u minutama).
// Pokretanje: npm install, pa node zadatak3/server.js (port 8080); forma na http://localhost:8080
const express = require('express');
const path = require('path');

const app = express();

// Prag trajanja (u minutama): do ukljucivo 60 minuta je "kratka", iznad toga "duga"
const PRAG_MINUTA = 60;

// Obrada oba formata - oba parsera popunjavaju req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Pretvara trajanje u broj. Vraca broj ili NaN ako je vrijednost neispravna.
// JSON moze poslati broj (5) ili string ("5"), forma uvijek string ("5"),
// pa oba slucaja prolaze kroz isti postupak i daju isti rezultat.
function parsirajTrajanje(vrijednost) {
  if (typeof vrijednost === 'number') {
    return vrijednost;
  }
  if (typeof vrijednost === 'string') {
    const tekst = vrijednost.trim();
    // samo obican decimalni zapis (npr. 45, 2.5, 1e2); odbija prazno, "abc", "0x10"
    if (/^[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?$/.test(tekst)) {
      return Number(tekst);
    }
  }
  return NaN; // boolean, null, niz, objekat, undefined...
}

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'forma.html'));
});

app.post('/procjena', function (req, res) {
  const tijelo = req.body || {};

  const naziv = typeof tijelo.naziv === 'string' ? tijelo.naziv.trim() : '';
  if (naziv === '') {
    res.status(400).json({ greska: 'Polje naziv je obavezno i mora biti neprazan tekst.' });
    return;
  }

  const trajanje = parsirajTrajanje(tijelo.trajanje);
  if (!Number.isFinite(trajanje) || trajanje <= 0) {
    res.status(400).json({ greska: 'Polje trajanje mora biti pozitivan konacan broj.' });
    return;
  }

  const oznaka = trajanje <= PRAG_MINUTA ? 'kratka' : 'duga';
  res.json({ naziv: naziv, oznaka: oznaka });
});

// Neispravan JSON u tijelu zahtjeva -> JSON odgovor umjesto podrazumijevane HTML greske
app.use(function (err, req, res, next) {
  if (err && err.type === 'entity.parse.failed') {
    res.status(400).json({ greska: 'Tijelo zahtjeva nije ispravan JSON.' });
    return;
  }
  next(err);
});

app.listen(8080, function () {
  console.log('Zadatak 3 radi na http://localhost:8080 (POST /procjena)');
});
