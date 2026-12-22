// LV8, Zadatak 3: nacrt prijedloga aktivnosti pohranjen u sesiji
//   GET    /        -> Pug stranica sa formom
//   GET    /nacrt   -> JSON sa sacuvanim nacrtom iz sesije (ili postoji:false)
//   POST   /nacrt   -> (JSON) provjera i cuvanje nacrta u sesiji
//   DELETE /nacrt   -> brise nacrt iz sesije TRENUTNOG korisnika
// Pokretanje: npm install, pa node server.js, otvoriti http://localhost:3000
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

const KATEGORIJE = ['Sport', 'Kultura', 'Edukacija', 'Druzenje'];
const MAX_NASLOV = 100;
const MAX_OPIS = 500;

app.use(express.json());
app.use(session({
  secret: 'neka tajna sifra',
  resave: false,
  saveUninitialized: false, // sesija se kreira tek kada se nesto upise u nju
  cookie: { httpOnly: true, sameSite: 'lax' }
}));

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Stranica sa formom (Pug); kategorije se proslijedjuju kao podaci u template
app.get('/', function (req, res) {
  res.render('nacrt', { kategorije: KATEGORIJE });
});

// Vraca nacrt iz trenutne sesije
app.get('/nacrt', function (req, res) {
  if (!req.session.nacrt) {
    res.json({ postoji: false, poruka: 'Nema sačuvanih podataka.' });
    return;
  }
  res.json({ postoji: true, nacrt: req.session.nacrt });
});

// Provjera ispravnosti i cuvanje nacrta u sesiji
app.post('/nacrt', function (req, res) {
  const tijelo = req.body || {};

  if (typeof tijelo.naslov !== 'string' ||
      typeof tijelo.opis !== 'string' ||
      typeof tijelo.kategorija !== 'string') {
    res.status(400).json({ greska: 'Naslov, opis i kategorija moraju biti tekst.' });
    return;
  }

  const naslov = tijelo.naslov.trim();
  const opis = tijelo.opis.trim();

  if (naslov.length > MAX_NASLOV) {
    res.status(400).json({ greska: 'Naslov može imati najviše ' + MAX_NASLOV + ' znakova.' });
    return;
  }
  if (opis.length > MAX_OPIS) {
    res.status(400).json({ greska: 'Opis može imati najviše ' + MAX_OPIS + ' znakova.' });
    return;
  }
  if (!KATEGORIJE.includes(tijelo.kategorija)) {
    res.status(400).json({ greska: 'Odabrana kategorija nije ispravna.' });
    return;
  }

  req.session.nacrt = { naslov: naslov, opis: opis, kategorija: tijelo.kategorija };
  res.json({ poruka: 'Nacrt je uspješno sačuvan.', nacrt: req.session.nacrt });
});

// Brise samo nacrt iz sesije korisnika koji salje zahtjev
app.delete('/nacrt', function (req, res) {
  delete req.session.nacrt;
  res.json({ poruka: 'Nacrt je obrisan.' });
});

// Neispravan JSON u tijelu zahtjeva -> JSON odgovor
app.use(function (err, req, res, next) {
  if (err && err.type === 'entity.parse.failed') {
    res.status(400).json({ greska: 'Tijelo zahtjeva nije ispravan JSON.' });
    return;
  }
  next(err);
});

app.listen(3000, function () {
  console.log('LV8 zadatak 3 radi na http://localhost:3000');
});
