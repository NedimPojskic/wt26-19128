# Zadatak 2 - Javni pregled prijava

## Zašto skrivanje CSS-om nije dovoljno

Skrivanje osjetljivih podataka (kao što su `kontakt` i `internaNapomena`) pomoću CSS pravila (npr. `display: none` ili `visibility: hidden`) utiče samo na vizuelni prikaz u pregledniku. Server u tom slučaju i dalje šalje kompletne podatke klijentu u HTTP odgovoru, pa su oni dostupni putem alata za programere (Network tab, DOM/Elements), `View Source` opcije ili direktnim pozivom API rute (`curl`, `fetch`).

Zbog toga se zaštita mora provesti na strani servera i baze podataka:
- SQL upit izdvaja isključivo javno dozvoljene kolone (`SELECT id, naziv FROM prijave`) umjesto `SELECT *`.
- Server formira JSON odgovor koji sadrži samo javna polja (`id`, `naziv`).
