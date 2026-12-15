import assert from 'node:assert/strict';
import {
  renderContract,
  renderKvantasContract,
  validateClient,
} from '../functions/_lib/contract-template.js';
import {
  parseLtAddress,
  resolveRepresentativeClause,
  KVANTAS_PRICE_LIST,
  KVANTAS_FOOTNOTES,
} from '../functions/_lib/contracts/kvantas.js';

// 1. Adreso skaidymas iš Registrų centro / VIES formato ir atskirų laukų
const a1 = parseLtAddress({ address: 'Justiniškių g. 62A-201, LT-05239 Vilnius' });
assert.equal(a1.address, 'Justiniškių g. 62A-201');
assert.equal(a1.zip, 'LT-05239');
assert.equal(a1.city, 'Vilnius');
assert.equal(a1.formatted, 'Justiniškių g. 62A-201, LT-05239, Vilnius');

const a2 = parseLtAddress({ address: 'Gedimino pr. 1', zip: 'LT-01103', city: 'Vilnius' });
assert.equal(a2.formatted, 'Gedimino pr. 1, LT-01103, Vilnius');

const a3 = parseLtAddress({ address: 'Vilnius, Laisvės pr. 60, LT-05120' });
assert.equal(a3.address, 'Laisvės pr. 60');
assert.equal(a3.zip, 'LT-05120');
assert.equal(a3.city, 'Vilnius');

// 2. Atstovo pareigos ir pagrindas pagal kliento veiklos formą
const rUab = resolveRepresentativeClause({ name: 'UAB „Pavyzdys“', representative: 'Jonas Jonaitis', basis: 'įstatus' });
assert.equal(rUab.form, 'UAB');
assert.equal(rUab.position, 'direktorius (-ė)');
assert.equal(rUab.basis, 'bendrovės įstatus');

const rMb = resolveRepresentativeClause({ name: 'MB „Duvienas“', representative: 'Viktorija Andrulytė', basis: 'įstatus' });
assert.equal(rMb.form, 'MB');
assert.equal(rMb.position, 'vadovas (-ė)');
assert.equal(rMb.basis, 'mažosios bendrijos nuostatus');

const rVsi = resolveRepresentativeClause({ name: 'VšĮ „Pagalba“', representative: 'Ona Onaitė' }, { legalForm: 'VšĮ' });
assert.equal(rVsi.form, 'VšĮ');
assert.equal(rVsi.basis, 'įstaigos įstatus');

const rAsoc = resolveRepresentativeClause({ name: 'Asociacija „Grupė“', representative: 'Petras Petraitis' });
assert.equal(rAsoc.form, 'Asociacija');
assert.equal(rAsoc.basis, 'asociacijos įstatus');

// 3. Kainoraščio vientisumas (visos 108 eilutės + 3 išnašos iš Kvanto v2)
assert.equal(KVANTAS_PRICE_LIST.length, 108);
assert.equal(KVANTAS_PRICE_LIST[0][0], 'B1');
assert.equal(KVANTAS_PRICE_LIST[KVANTAS_PRICE_LIST.length - 1][0], 'P52');
assert.equal(KVANTAS_FOOTNOTES.length, 3);

// 4. validateClient išsaugo papildomus zip / city / legalForm laukus
const v = validateClient({
  name: 'MB „Duvienas“',
  code: '308188308',
  vat: 'LT100012345678',
  address: 'Gedimino pr. 1, LT-01103 Vilnius',
  legalForm: 'MB',
  representative: 'Viktorija Andrulytė',
  position: 'vadovė',
  email: 'info@2uno.lt',
  phone: '+370 600 12345',
});
assert.equal(v.ok, true);
assert.equal(v.client.legalForm, 'MB');

// 5. Pilno Kvanto sutarties PDF generavimas per renderContract({ templateKey: 'kvantas' })
const pdf = await renderContract({
  templateKey: 'kvantas',
  number: '2UNO-20261214-KV1',
  date: new Date('2026-12-14T12:00:00Z'),
  client: v.client,
  startDate: '2027-01-01',
  priceEur: 145,
  annualEur: 150,
  summary: { legalForm: 'MB', vat: 'Taip', employees: '1', invoices: '20' },
  items: [
    { id: 'B1', name: 'Apskaita PVM ir Ne PVM mokėtojui (≤ 60 000 Eur/m.)', qty: 1, unit: 'mėn.', unitPriceEur: 59, totalEur: 59 },
    { id: 'M1', name: 'PVM deklaracijų PVM mokėtojui teikimas', qty: 1, unit: 'mėn.', unitPriceEur: 40, totalEur: 40 },
    { id: 'M7', name: 'Darbo užmokesčio apskaita (etatinė be dokumentų tvarkymo)', qty: 1, unit: 'vnt.', unitPriceEur: 15, totalEur: 15 },
  ],
});
assert.ok(pdf instanceof Uint8Array);
assert.ok(pdf.length > 25000, `PDF per mažas: ${pdf.length}`);
const header = new TextDecoder().decode(pdf.slice(0, 8));
assert.equal(header, '%PDF-1.7');

// Patikriname, kad PDF yra ir portrait, ir landscape puslapiai (Priedas 1.1 ir 1.2)
const pdfStr = new TextDecoder('latin1').decode(pdf);
assert.ok(pdfStr.includes('/MediaBox [0 0 595.28 841.89]'), 'Trūksta portrait A4 puslapių');
assert.ok(pdfStr.includes('/MediaBox [0 0 841.89 595.28]'), 'Trūksta landscape A4 puslapių (Priedas 1.1/1.2)');
// Patikriname, kad neliko neužpildytų ${...} kintamųjų
assert.ok(!pdfStr.includes('${'), 'PDF neturi likti ${...} šablono kintamųjų');

// Direct export taip pat veikia
const pdf2 = await renderKvantasContract({
  number: '2UNO-20261214-KV2',
  date: new Date('2026-12-14T12:00:00Z'),
  client: v.client,
  priceEur: 145,
});
assert.ok(pdf2.length > 25000);

console.log('Visi Kvanto sutarties šablono testai praėjo');
