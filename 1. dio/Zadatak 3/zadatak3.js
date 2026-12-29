// Zadatak 3:
// 1. Provjera ispravnosti unesenog vremena u 24-satnom formatu HH:MM (00:00 - 23:59)
// 2. Pronalaženje svih ispravnih vremenskih oznaka u rečenici (odvojene razmacima ili na početku/kraju)

const regexVrijeme = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const regexVremenskeOznake = /(?<=^|\s)(?:[01]\d|2[0-3]):[0-5]\d(?=\s|$)/g;

/**
 * Provjerava da li je cijeli unos ispravno vrijeme u formatu HH:MM (00-23, 00-59).
 * @param {string} unos
 * @returns {boolean}
 */
function provjeriVrijeme(unos) {
    return regexVrijeme.test(unos);
}

/**
 * Pronalazi i izdvaja sve ispravne vremenske oznake iz teksta koristeći String.prototype.match.
 * @param {string} tekst
 * @returns {string[]}
 */
function pronadjiVremenskeOznake(tekst) {
    const pogodci = tekst.match(regexVremenskeOznake);
    return pogodci ? pogodci : [];
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        regexVrijeme,
        regexVremenskeOznake,
        provjeriVrijeme,
        pronadjiVremenskeOznake
    };
}

if (typeof require !== 'undefined' && require.main === module) {
    const vremena = ['00:00', '09:45', '23:59', '24:00', '12:60', '9:30', '12:30a', ' 12:30'];
    console.log('--- Provjera vremena ---');
    vremena.forEach((v) => console.log(`${JSON.stringify(v)} -> ${provjeriVrijeme(v)}`));

    const recenica = '08:00 Sastanak počinje u 09:30 a pauza je od 12:00 do 12:45 dok 25:00 i 14:65 i 10:20:30 nisu ispravni 23:59';
    console.log('\n--- Izdvajanje iz rečenice ---');
    console.log('Tekst:', recenica);
    console.log('Pronađene oznake:', pronadjiVremenskeOznake(recenica));
}
