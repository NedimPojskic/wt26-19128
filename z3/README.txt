WT LV8 - PUG, AJAX sesije: ZADATAK 3 (nacrt prijedloga aktivnosti)

Potrebno: Node.js 18 ili novije (preporuceno 24).
Instalacija (jednom, u ovom folderu):   npm install      (instalira express, express-session i pug)
Pokretanje:                              node server.js    ->  http://localhost:3000

Datoteke
  server.js          Express + express-session, rute GET /, GET/POST/DELETE /nacrt
  views/nacrt.pug    Pug template sa formom (kategorije dolaze iz servera kao podaci)
  public/nacrt.js    front-end: sav saobracaj sa serverom ide preko XMLHttpRequest

Ponasanje
  - GET /nacrt: vraca {"postoji":true,"nacrt":{...}} ili {"postoji":false,"poruka":"Nema sacuvanih podataka."}
  - POST /nacrt (JSON: naslov, opis, kategorija): provjerava tipove, duzine (naslov do 100, opis do 500
    znakova) i da je kategorija jedna od: Sport, Kultura, Edukacija, Druzenje; sprema u req.session.nacrt.
    Neispravno -> 400 i {"greska": "..."}.
  - DELETE /nacrt: brise samo req.session.nacrt (nacrt iz sesije korisnika koji salje zahtjev).
  - Pri ucitavanju stranice nacrt se automatski dohvata i popunjava polja forme.

Testiranje curl-om (cookie se cuva u datoteci, kao pretrazivac):
  curl -c k.txt -b k.txt http://localhost:3000/nacrt
  curl -c k.txt -b k.txt -X POST -H "Content-Type: application/json" -d '{"naslov":"Turnir","opis":"Mali turnir","kategorija":"Sport"}' http://localhost:3000/nacrt
  curl -c k.txt -b k.txt http://localhost:3000/nacrt
  curl -c k.txt -b k.txt -X POST -H "Content-Type: application/json" -d '{"naslov":"x","opis":"y","kategorija":"Nepoznata"}' http://localhost:3000/nacrt     (400)
  curl -c k.txt -b k.txt -X DELETE http://localhost:3000/nacrt
  curl http://localhost:3000/nacrt        (bez cookie-ja = drugi korisnik: nema nacrta)

Napomena: zadatak 2 (analiza i pokretanje primjera 1 i 2 iz PDF-a) nije dio ovog paketa.
