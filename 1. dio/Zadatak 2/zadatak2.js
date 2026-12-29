// Zadatak 2:
// Pronalaženje i djelimično maskiranje oznaka formata [ABC-1234]
// Koristi capturing grupe:
//   $1 -> tri velika ASCII slova
//   $2 -> prve dvije cifre
//   $3 -> posljednje dvije cifre

const regexOznaka = /\[([A-Z]{3})-(\d{2})(\d{2})\]/g;

/**
 * Pronalazi sve validne oznake formata [ABC-1234] u tekstu.
 * @param {string} tekst
 * @returns {string[]}
 */
function pronadjiOznake(tekst) {
    const pogodci = tekst.match(regexOznaka);
    return pogodci ? pogodci : [];
}

/**
 * Maskira pronađene oznake u tekstu.
 * @param {string} tekst
 * @param {'sve' | 'prve_dvije'} nacin - 'sve' za [ABC-****], 'prve_dvije' za [ABC-**34]
 * @returns {string}
 */
function maskirajOznake(tekst, nacin = 'prve_dvije') {
    if (nacin === 'sve') {
        return tekst.replace(regexOznaka, '[$1-****]');
    }
    return tekst.replace(regexOznaka, '[$1-**$3]');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        regexOznaka,
        pronadjiOznake,
        maskirajOznake
    };
}

if (typeof require !== 'undefined' && require.main === module) {
    const biljeska = 'Zahtjev [ABC-1234] i nalog [XYZ-9876] su odobreni, dok [abC-1234], [ABCD-1234], [ČĆŽ-1234] i [DEF-123] nisu validni.';
    console.log('Original:', biljeska);
    console.log('Pronađene oznake:', pronadjiOznake(biljeska));
    console.log('Maskirane prve dvije cifre:', maskirajOznake(biljeska, 'prve_dvije'));
    console.log('Maskirane sve cifre:', maskirajOznake(biljeska, 'sve'));
}
