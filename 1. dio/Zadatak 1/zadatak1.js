// Zadatak 1:
// a) brojčana vrijednost praćena znakom donje crte "_" i dva ili više znakova
// b) datum u formatu dd-mm-yyyy

const regexBrojDonjaCrta = /^\d+_.{2,}$/;
const regexDatum = /^(0[1-9]|[12]\d|3[01])-(0[1-9]|1[0-2])-\d{4}$/;

function provjeriBrojIDonjuCrtu(unos) {
    return regexBrojDonjaCrta.test(unos);
}

function provjeriDatum(unos) {
    return regexDatum.test(unos);
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        regexBrojDonjaCrta,
        regexDatum,
        provjeriBrojIDonjuCrtu,
        provjeriDatum
    };
}

// Pokretanje primjera ako se skripta izvršava direktno u Node.js
if (typeof require !== 'undefined' && require.main === module) {
    const primjeriA = ['123_ab', '0_123', '42_x!', '123_a', '123_', '_ab', 'abc_12'];
    const primjeriB = ['29-12-2026', '01-01-2000', '31-12-1999', '00-01-2026', '32-05-2026', '15-13-2026', '5-5-2026', '29/12/2026'];

    console.log('--- Zadatak 1a: /^\\d+_.{2,}$/ ---');
    primjeriA.forEach((p) => console.log(`${JSON.stringify(p)} -> ${provjeriBrojIDonjuCrtu(p)}`));

    console.log('\n--- Zadatak 1b: /^(0[1-9]|[12]\\d|3[01])-(0[1-9]|1[0-2])-\\d{4}$/ ---');
    primjeriB.forEach((p) => console.log(`${JSON.stringify(p)} -> ${provjeriDatum(p)}`));
}
