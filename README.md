# WT LV6 – Node.js (uvod)

Potreban je samo Node.js (bez `npm install`). Svi serveri slušaju na portu 8080, pa se pokreće **jedan po jedan** (zaustavljanje: Ctrl+C).
U PowerShellu koristite `curl.exe` (a ne `curl`), ili Postman.

| Fajl | Zadatak | Pokretanje |
|---|---|---|
| `zadatak1.js`, `imenik.txt` | Zadatak 1: GET vraća JSON niz iz imenika | `node zadatak1.js` |
| `imenik_post.js` | Poglavlje 1.4: POST dodaje red u `imenik.txt` | `node imenik_post.js` |
| `zadatak2.js`, `podaci.csv` | Zadatak 2: sažetak u JSON/XML | `node zadatak2.js` |
| `zadatak3.js`, `katalog.csv` | Zadatak 3: POST /provjera (XML) | `node zadatak3.js` |

## Testiranje

```powershell
# Zadatak 1 (ili otvoriti http://localhost:8080 u pretraživaču)
curl.exe http://localhost:8080

# 1.4 (x-www-form-urlencoded)
curl.exe -X POST -d "ime=Test&prezime=Testic&adresa=Ulica 1&broj_telefona=060/000-000" http://localhost:8080

# Zadatak 2
curl.exe "http://localhost:8080/sazetak?format=json"
curl.exe "http://localhost:8080/sazetak?format=xml"
curl.exe "http://localhost:8080/sazetak"
curl.exe "http://localhost:8080/sazetak?format=csv"      # 400, poruka o gresci

# Zadatak 3
curl.exe -X POST -d "sifra=A100&kolicina=5"  http://localhost:8080/provjera   # 200, moguce=true
curl.exe -X POST -d "sifra=A100&kolicina=13" http://localhost:8080/provjera   # 409, nedovoljna kolicina
curl.exe -X POST -d "sifra=B200&kolicina=1"  http://localhost:8080/provjera   # 409 (dostupno=0)
curl.exe -X POST -d "sifra=ZZZ&kolicina=1"   http://localhost:8080/provjera   # 404, nepoznata sifra
curl.exe -X POST -d "sifra=A100&kolicina=0"  http://localhost:8080/provjera   # 400, neispravna kolicina
```

U Postmanu: Body → **x-www-form-urlencoded** i polja `ime`, `prezime`, `adresa`, `broj_telefona` (odnosno `sifra`, `kolicina`).

## Odluke u implementaciji

- Zadatak 2: podrazumijevani format (parametar `format` ne postoji) je JSON. Nepodržan format → `400` i tekstualna poruka. Parametri se čitaju preko `url` modula (`URL.searchParams`).
- Zadatak 3 – statusni kodovi razlikuju slučajeve: `200` dovoljno na zalihi, `409` nedovoljna količina (isti XML s poljem `moguce=false`), `404` nepoznata šifra, `400` neispravan ulaz, `500` greška čitanja `katalog.csv`. Zalihe se ne mijenjaju.
- Zadatak 1: ako želite tačno `[{'ime':...}]` s jednostrukim navodnicima iz teksta zadatka, to nije validan JSON; server vraća validan JSON s dvostrukim navodnicima (provjera na jsonlint.com).
