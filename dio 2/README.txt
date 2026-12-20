WT LV7 (2. dio) - AJAX

Potrebno: Node.js 18 ili novije (preporuceno 24).
Instalacija (jednom, u ovom folderu):   npm install
Svi serveri slusaju na portu 8080, pa se pokrece JEDAN po JEDAN (Ctrl+C za zaustavljanje).
Stranice se otvaraju preko servera (http://localhost:8080), NE dvoklikom na html datoteku.

ZADATAK 1 (kartice)
  node zadatak1/server.js      ->  http://localhost:8080/index.html
  Klik na Stranica 1/2/3 ucitava stranicaN.html u okvir ispod menija preko XMLHttpRequest-a
  (bez reload-a). Sadrzaj kartica se nalazi u zadatak1/public/stranica1.html, ...

ZADATAK 2 (dva nezavisna resursa)
  node zadatak2/server.js      ->  http://localhost:8080
  Rute: GET /api/sala i GET /api/oprema (JSON sa nazivom i brojem).
  Server namjerno kasni 300-2000 ms (nasumicno), pa odgovori stizu razlicitim redoslijedom.
  Kvacica "Simuliraj gresku" dodaje ?greska=1 u zahtjev, pa server vraca 500 - tako se vidi
  poseban prikaz greske za svaki resurs. Dugme "Osvjezi" je onemoguceno dok traju oba zahtjeva.

ZADATAK 3 (pretraga kataloga)
  node zadatak3/server.js      ->  http://localhost:8080
  Ruta: GET /api/katalog?naziv=...&kategorija=...  (10 zapisa, 4 kategorije)
  Primjeri:  curl "http://localhost:8080/api/katalog?naziv=java&kategorija=Knjige"
             curl "http://localhost:8080/api/katalog?naziv=&kategorija=Sve"
  Server kasni 400 ms samo da bi se poruka "Ucitavanje..." mogla vidjeti.

Napomena za GitHub: dodajte screenshotove po potrebi; node_modules ne postavljati (npm install ga pravi).
