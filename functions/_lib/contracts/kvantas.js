// UAB „ADMONEO“ (Kvantas / e.monet.lt) kliento paslaugų sutarties šablonas.
// Parengtas pagal pasirašytą 2uno partnerystės sutartį ir Kvanto pateiktą sutarties šabloną
// (Kvanto_paslaugų_sutarties_šablonas_KLIENTAMS_(2).docx).
import { PdfDoc } from '../pdf.js';

export const KVANTAS_PARTNER = {
  id: 'kvantas',
  name: 'UAB „ADMONEO“',
  shortName: 'ADMONEO, UAB',
  brand: 'Kvantas',
  code: '301844037',
  vat: 'LT100008119519',
  address: 'Justiniškių g. 62A - 201, LT-05239, Vilnius',
  addressShort: 'Justiniškių g. 62A-201',
  bank: 'LT237300010109799277',
  representative: 'Justina Zakarienė',
  position: 'įgaliotas asmuo',
  basis: 'įgaliojimą',
  email: 'info@kvantas.lt',
  phone: '+370 5 2077 987',
  servedLegalForms: ['UAB', 'MB', 'VšĮ', 'Asociacija'],
};

const LEGAL_FORM_DEFAULTS = {
  UAB: { position: 'direktorius (-ė)', basis: 'bendrovės įstatus' },
  MB: { position: 'vadovas (-ė)', basis: 'mažosios bendrijos nuostatus' },
  'VšĮ': { position: 'vadovas (-ė)', basis: 'įstaigos įstatus' },
  Asociacija: { position: 'vadovas (-ė)', basis: 'asociacijos įstatus' },
};

const MONTHS_LT = [
  'sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio',
  'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio',
];

export function formatLtDate(d) {
  const dt = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d || '');
  return `${dt.getFullYear()} m. ${MONTHS_LT[dt.getMonth()]} ${dt.getDate()} d.`;
}

// Išskaido lietuvišką adresą į gatvę, pašto kodą (LT-XXXXX) ir miestą,
// kad Kvanto šablono laukai (${client_address}, ${client_zip}, ${client_city})
// būtų užpildyti tiksliai ir be pasikartojančių kablelių.
export function parseLtAddress(client = {}) {
  const explicitZip = String(client.zip || '').trim();
  const explicitCity = String(client.city || '').trim();
  const rawAddr = String(client.address || '').replace(/\s+/g, ' ').trim();

  if (explicitZip || explicitCity) {
    return {
      address: rawAddr,
      zip: explicitZip,
      city: explicitCity,
      formatted: [rawAddr, explicitZip, explicitCity].filter(Boolean).join(', '),
    };
  }

  if (!rawAddr) {
    return { address: '', zip: '', city: '', formatted: '' };
  }

  let street = rawAddr;
  let zip = '';
  let city = '';

  const zipMatch = rawAddr.match(/\b(LT-?\d{5})\b/i);
  if (zipMatch) {
    const rawZip = zipMatch[1].toUpperCase();
    zip = rawZip.startsWith('LT-') ? rawZip : `LT-${rawZip.slice(2)}`;
    const before = rawAddr.slice(0, zipMatch.index).replace(/[,\s]+$/, '').trim();
    const after = rawAddr.slice(zipMatch.index + zipMatch[0].length).replace(/^[,\s]+/, '').trim();
    if (after) {
      street = before;
      city = after.replace(/,\s*(Lietuva|Lithuania)$/i, '').trim();
    } else {
      const parts = before.split(',').map((s) => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        city = parts[0];
        street = parts.slice(1).join(', ');
      } else {
        street = before;
      }
    }
  }

  const formatted = [street, zip, city].filter(Boolean).join(', ') || rawAddr;
  return { address: street, zip, city, formatted };
}

export function splitRepresentativeName(client = {}) {
  const explicitFirst = String(client.firstName || '').trim();
  const explicitLast = String(client.lastName || '').trim();
  if (explicitFirst || explicitLast) {
    return { firstName: explicitFirst, lastName: explicitLast };
  }
  const full = String(client.representative || '').replace(/\s+/g, ' ').trim();
  if (!full) return { firstName: '', lastName: '' };
  const parts = full.split(' ');
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts.slice(0, -1).join(' '),
    lastName: parts[parts.length - 1],
  };
}

function resolveLegalForm(client = {}, summary = {}) {
  const raw = String(client.legalForm || summary.legalForm || '').trim();
  if (raw) {
    if (/^uab$/i.test(raw) || /uždaroji akcinė/i.test(raw)) return 'UAB';
    if (/^mb$/i.test(raw) || /mažoji bendrija/i.test(raw)) return 'MB';
    if (/^všį$/i.test(raw) || /viešoji įstaiga/i.test(raw)) return 'VšĮ';
    if (/asociacij/i.test(raw)) return 'Asociacija';
  }
  const name = String(client.name || '');
  if (/\bUAB\b/i.test(name)) return 'UAB';
  if (/\bMB\b/i.test(name)) return 'MB';
  if (/\bVšĮ\b/i.test(name)) return 'VšĮ';
  if (/asociacij/i.test(name)) return 'Asociacija';
  return 'UAB';
}

export function resolveRepresentativeClause(client = {}, summary = {}) {
  const form = resolveLegalForm(client, summary);
  const defaults = LEGAL_FORM_DEFAULTS[form] || LEGAL_FORM_DEFAULTS.UAB;
  const rawPos = String(client.position || '').trim();
  const rawBasis = String(client.basis || '').trim();
  const position = rawPos ? rawPos.charAt(0).toLowerCase() + rawPos.slice(1) : defaults.position;
  // Jei validateClient įrašė bendrinį 'įstatus', parenkame tikslesnį pagal veiklos formą
  const basis = !rawBasis || rawBasis.toLowerCase() === 'įstatus' || rawBasis.toLowerCase() === 'įmonės įstatus'
    ? defaults.basis
    : rawBasis;
  const { firstName, lastName } = splitRepresentativeName(client);
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || '______________';
  return { form, position, basis, firstName, lastName, fullName };
}

function fmtEur(n) {
  return `${Number(n).toFixed(2).replace('.', ',')} €`;
}

const KVANTAS_SECTIONS = [
  [
    "SUTARTIES DALYKAS",
    [
      [
        "1.1.",
        "Prieigos prie internetinio tinklalapio E.MONET.LT."
      ],
      [
        "1.2.",
        "Taip pat Paslaugų teikėjas, vadovaudamasis Lietuvos Respublikos įstatymais, šios Sutarties nuostatomis ir pagal Kliento pateiktą informaciją bei dokumentus, įsipareigoja tvarkyti buhalterinę Kliento apskaitą ir atlikti visus ir bet kokius kitus, su buhalterinės apskaitos tvarkymu susijusius darbus, įskaitant bet neapsiribojant:"
      ],
      [
        "1.2.1.",
        "ataskaitų, deklaracijų, pranešimų bei kitų teisės aktuose numatytų dokumentų Valstybinei mokesčių inspekcijai (toliau – VMI) paruošimą, pasirašymą ir pateikimą teisės aktų nustatyta tvarka ir terminais;"
      ],
      [
        "1.2.2.",
        "ataskaitų, deklaracijų, pranešimų bei kitų teisės aktuose numatytų dokumentų Valstybinei socialinio draudimo fondo valdybai (toliau – Sodra) paruošimą, pasirašymą ir pateikimą teisės aktų nustatyta tvarka ir terminais;"
      ],
      [
        "1.2.3.",
        "ataskaitų bei kitų teisės aktų numatytų dokumentų Lietuvos Statistikos departamentui paruošimą, pasirašymą ir pateikimą teisės aktų nustatyta tvarka ir terminais;"
      ],
      [
        "1.2.4.",
        "Kliento interesų atstovavimą, VMI, Sodroje, kitose valstybės bei savivaldos institucijose, mokesčių, kitų privalomų mokėjimų bei buhalterinės apskaitos klausimais;"
      ],
      [
        "1.2.5.",
        "konsultavimą mokesčių ir apskaitos klausimais, susijusiais su Kliento veikla;"
      ],
      [
        "1.2.6.",
        "bendradarbiavimą su VMI darbuotojais VMI patikrinimo metu;"
      ],
      [
        "1.2.7.",
        "apskaitos vykdymą, pirminių apskaitos dokumentų, banko duomenų suvedimą į Programą, ir kitus darbus, kuriuos paprastai atlieka vyr. buhalteris (toliau – Paslaugos)."
      ],
      [
        "1.3.",
        "Klientas įsipareigoja apmokėti Teikėjo sąskaitas už suteiktas Paslaugas šioje Sutartyje nustatytais terminais ir tvarka."
      ]
    ]
  ],
  [
    "PASLAUGŲ TEIKĖJO TEISĖS IR PAREIGOS",
    [
      [
        "2.1.",
        "Paslaugų teikėjas įsipareigoja tinkamai ir laiku vykdyti visus Sutarties 1.2. punkte numatytus įsipareigojimus, vadovaujantis pagal Kliento į Programą suvestus duomenis ir naudojantis Programa."
      ],
      [
        "2.2.",
        "Paslaugų teikėjas įsipareigoja į Programą suvesti pirkimo operacijų duomenis per 2 darbo dienas nuo jų gavimo momento, jei duomenys buvo pateikti laikantis 3.5 sutarties dalyje nurodytais terminais."
      ],
      [
        "2.3.",
        "Paslaugų teikėjas įsipareigoja nedelsiant elektroniniu paštu informuoti Klientą apie aplinkybes, kurios trukdo ar gali sutrukdyti Teikėjui tinkamai ir laiku suteikti Paslaugas ir (ar) Klientui naudotis Programa."
      ],
      [
        "2.4.",
        "Paslaugų teikėjas įsipareigoja konsultuoti Klientą su Programos naudojimu ir su Paslaugų teikimu susijusiais klausimais pagal Sutarties priede Nr. 1 nurodytas sąlygas."
      ],
      [
        "2.5.",
        "Paslaugų teikėjas įsipareigoja užtikrinti Kliento apskaitos duomenų saugumą, įskaitant bet neapsiribojant duomenų atsarginių kopijų padarymą, konfidencialiai saugoti visą informaciją, kuri jam tampa žinoma šios Sutarties vykdymo eigoje."
      ],
      [
        "2.6.",
        "Klientui pareikalavus, Paslaugų teikėjas įsipareigoja neatlygintinai ir ne rečiau nei kartą per metus pateikti išsamią Paslaugos teikimo ataskaitą (didžiosios knygos įrašus, klientų sąrašus ir jų operacijų įrašus, tiekėjų sąrašus ir jų operacijų įrašus, kitą panašaus pobūdžio informaciją)."
      ],
      [
        "2.7.",
        "Sutarties vykdymo tikslais Paslaugų teikėjas turi teisę pasitelkti trečiuosius asmenis, už kuriuos pilnai atsako Paslaugų teikėjas."
      ],
      [
        "2.8.",
        "Įspėjęs Klientą ne vėliau nei prieš 5 (penkias) darbo dienas, Paslaugų teikėjas turi teisę laikinai apriboti arba sustabdyti Paslaugų teikimą ir (ar) naudojimąsi Programa, siekiant atlikti planinius patikrinimus ar atnaujinimus, taip pat siekiant užtikrinti Kliento interesų ir/ar duomenų saugumą. Toks apribojimas arba sustabdymas nebus laikomas Sutarties pažeidimu."
      ],
      [
        "2.9.",
        "Įspėjęs Klientą, Paslaugų teikėjas turi teisę sustabdyti paslaugų teikimą, jei Klientas laiku neatsiskaito ar nevykdo kitų įsipareigojimų."
      ]
    ]
  ],
  [
    "KLIENTO TEISĖS IR PAREIGOS",
    [
      [
        "3.1.",
        "Sutarties vykdymo tikslais Klientas įsipareigoja bendradarbiauti su Paslaugų teikėju, tinkamai ir laiku teikti jam duomenis bei sudaryti sąlygas, būtinas šios Sutarties tinkamam įvykdymui."
      ],
      [
        "3.2.",
        "Klientas įsipareigoja apmokėti už Paslaugų teikėjo suteiktas Paslaugas Sutarties priede Nr. 1 nustatytomis sąlygomis ir tvarka."
      ],
      [
        "3.3.",
        "Klientas įsipareigoja vykdyti pagrįstus Paslaugų teikėjo nurodymus, instrukcijas ir reikalavimus, susijusius su buhalterinės apskaitos tvarkymu ir (ar) Programos naudojimu."
      ],
      [
        "3.4.",
        "Klientas įsipareigoja tinkamai naudotis Programa, nekelti į Programą informacijos, prieštaraujančios gerai moralei ir (ar) viešajai tvarkai, savarankiškai nesinaudoti Programos funkcijomis, kurios yra išimtinai priskirtos Paslaugų teikėjui, ir neperleisti Programos naudojimosi teisių tretiesiems asmenims."
      ],
      [
        "3.5.",
        "Klientas įsipareigoja pateikti Paslaugų teikėjui iki: einamojo mėnesio 3 dienos - darbuotojų darbo laiko apskaitos žiniaraštį; einamojo mėnesio 5 dienos - banko operacijų duomenis (XML/ACC formatu); einamojo mėnesio 13 dienos - pirkimo bei pardavimo operacijų duomenis už ataskaitinį (praėjusio mėnesio) laikotarpį.  Jei klientas nevykdo įsipareigojimų numatytų Sutarties 3.5. dalyje t. y. neteikia reikiamų duomenų nurodytais terminais, paslaugos teikėjas pasilieka teisę papildomai apmokestini sugaištą laiką ateityje tvarkant ankstesnių mėnesių apskaitos duomenis."
      ],
      [
        "3.6.",
        "Klientas įsipareigoja užtikrinti prieigą prie interneto bei pasirūpinti tam atitinkama įranga, reikalinga tinkamam naudojimuisi Programa."
      ],
      [
        "3.7.",
        "Klientas turi teisę reikalauti Paslaugų teikimo ataskaitų."
      ]
    ]
  ],
  [
    "PASLAUGŲ KAINA IR ATSISKAITYMO TVARKA",
    [
      [
        "4.1.",
        "Už Sutarties objektą sudarančių Paslaugų teikimą Klientas įsipareigoja Paslaugų teikėjui mokėti kainą, nurodytą Sutarties priede Nr. 1., minėtame priede nustatytais terminais."
      ],
      [
        "4.2.",
        "Visos šioje Sutartyje ir jos prieduose nurodytos Paslaugų kainos yra be pridėtinės vertės mokesčio."
      ]
    ]
  ],
  [
    "ATSAKOMYBĖ",
    [
      [
        "5.1.",
        "Paslaugų teikėjas įstatymų nustatyta tvarka atlygina Klientui nuostolius, kurie kyla dėl Paslaugų teikėjo kaltės, vykdant šia Sutartimi prisiimtus įsipareigojimus."
      ],
      [
        "5.2.",
        "Paslaugų teikėjas neatsako už nuostolius, atsiradusius dėl Kliento kaltės, trečiųjų asmenų neteisėtų veiksmų, kompiuterinių virusų, programinių klaidų."
      ],
      [
        "5.3.",
        "Laiku neapmokėjęs pateiktos Paslaugų teikėjo sąskaitos, Klientas įsipareigoja mokėti 0,2 (dviejų dešimtųjų) procento dydžio delspinigius nuo laiku nesumokėtos sumos už kiekvieną pradelstą atsiskaityti dieną."
      ],
      [
        "5.4.",
        "Už Paslaugos teikimo sutrikimus, įvykusius dėl Paslaugos teikėjo kaltės, pastarasis įsipareigoja sumažinti ateinančio mėnesio mokėtiną Paslaugos kainą dalimi, kuri gaunama mėnesinę sumą padauginus iš sutrikimo dienų skaičiaus ir padalijus iš sutrikimo mėnesio dienų skaičiaus."
      ]
    ]
  ],
  [
    "SUTARTIES GALIOJIMAS, KEITIMAS, NUTRAUKIMAS",
    [
      [
        "6.1.",
        "Sutartis galioja ir pasibaigia Sutarties priede Nr.1 nurodytais terminais."
      ],
      [
        "6.2.",
        "Pasibaigus Sutarties terminui, Sutartis laikoma pratęsiama tam laikui, už kurį avansu yra sumokėta paslaugų kaina."
      ],
      [
        "6.3.",
        "Sutartis gali būti nutraukta vienašališkai, jei viena Sutarties Šalis raštiškai informuoja kitą Sutarties šalį apie tai prieš 1 (vieną) mėnesį ir grąžinant sumokėtą paslaugų kainą, proporcingą nesuteiktų paslaugų laikotarpiui."
      ],
      [
        "6.4.",
        "Sutartis gali būti nutraukta vienašališkai, jei viena Sutarties Šalis raštiškai informuoja kitą Sutarties šalį apie tai prieš 10 (dešimt) dienų, jei kita Šalis tinkamai nevykdo šioje Sutartyje numatytų reikalavimų."
      ],
      [
        "6.5.",
        "Bet kokie Sutarties papildymai ir pakeitimai sudaromi raštu, pasirašomi abiejų šalių įgaliotų atstovų ir yra prijungiami prie Sutarties kaip priedai."
      ]
    ]
  ],
  [
    "BAIGIAMOSIOS NUOSTATOS",
    [
      [
        "7.1.",
        "Iš šios Sutarties kylantys ginčai pirmiausia sprendžiami abipusių derybų keliu, ir tik po to kreipiantis į teismą."
      ],
      [
        "7.2.",
        "Santykiams, kylantiems iš šios Sutarties, reguliuoti yra taikoma Lietuvos Respublikos teisė."
      ],
      [
        "7.3.",
        "Sutartis sudaryta dviem vienodą juridinę galią turinčiais egzemplioriais – po vieną kiekvienai šaliai."
      ],
      [
        "7.4.",
        "Visi priedai yra neatskiriama šios Sutarties dalis. Šalys patvirtina tokius priedus: PRIEDAS NR. 1.1, PRIEDAS NR. 1.2."
      ]
    ]
  ]
];

const PRIEDAS_1_1_TEXT = {
  "p1": "Nuo sutarties pasirašymo dienos Klientas įsipareigoja ne vėliau nei per 30 dienų (mėnesį) perduoti buhalterinius likučius. Buhalterinių likučių perėmimas yra nemokamas, jei visi apskaitos duomenys pateikiami Excel formatu tvarkingose lentelėse, kur klientų, tiekėjų, darbuotojų, ilgalaikio turto, prekių likučiai su privaloma informacija yra atskiruose lakštuose ar failuose. Kitais atvejais apmokestinama valandiniu įkainiu (50 EUR/val.). Jei perduodami likučiai yra netvarkingi, prieštaringi, nepilni ar tenka derinti trūkumus, neatitikimus su buvusiais buhalteriais, jų sutvarkymas taip pat apmokestinamas valandiniu įkainiu (50 EUR/val.). Jei per 30 dienų Klientas nepateikia reikiamų duomenų, - paslaugos Teikėjas neatsako už balanso nekorektiškumą ir finansinių ataskaitų nepateikimą Registrų centrui iki teisės aktais nustatytos datos. Paslaugos Teikėjas įsipareigoja apskaityt tik einamojo laikotarpio duomenis, kuriuos pateikia Klientas. Buhalterinių likučių atidavimas nutraukus sutartį (nesant įsiskolinimo už paslaugas) apmokestinamas valandiniu įkainiu (50 EUR/val.). Tarpinės metinės deklaracijos ar tarpinės finansinės ataskaitos nėra sudaromos, jei klientas to pageidauja, apmokama valandiniu įkainiu (50 EUR/val.).",
  "p2Intro": "Klientas įsipareigoja atsiskaityti su Teikėju sutarties ir abiejų šalių suderinto priedo nurodytus punktus už Teikėjo suteiktas Paslaugas pagal šią tvarką:",
  "p2a": "pirmasis mokėjimas atliekamas per 5 (penkias) kalendorines dienas nuo sutarties pasirašymo dienos laikant, kad Paslauga teikta nuo mėnesio pradžios;",
  "p2b": "vėlesni mokėjimai atliekami pagal Teikėjo už einamąjį mėnesį jo pradžioje išrašytą sąskaitą, kurią Klientas apmoka per 5 (penkias) kalendorines dienas nuo sąskaitos datos. Klientui sąskaitos negavus, mokėjimas atliekamas einamojo mėnesio 10-tą dieną.",
  "p3": "E.MONET.lt sistema pasiekiama ir naudojama internetu naudojant tipinės internetinės naršyklės funkcionalumą.",
  "p4": "Prisijungimo adresas: https://e.monet.lt",
  "p5": "Teikėjas konsultuoja ir reaguoja į Kliento pranešimus ir užklausimus darbo dienomis nuo 8:00 iki 17:00 val. per 3 val."
};

export const KVANTAS_PRICE_LIST = [
  [
    "B1",
    "Apskaita PVM ir Ne PVM mokėtojui (mažos įmonės, pajamos ≤ 60 000 Eur/metus):monet.lt sistema (vartotojų ir prisijungimų kiekis neribojamas);Nemokami baziniai moduliai: Didžiosios knygos, Pirkimų, Pardavimų, Ilgalaikio turto, Ataskaitų ir Darbo užmokesčio;SAF ataskaitų teikimas;Atstovavimas VMI, SODRA, DI, Muitinė, SD, RC, FNTT,Mokestinė ir finansinė apskaitos priežiūra;Konsultacijos paslaugos teikimo ir mokesčių klausimais 1 val/mėn.",
    "mėn.",
    "59,00 €"
  ],
  [
    "B2",
    "Apskaita PVM mokėtojams (vidutinės įmonės, pajamos ≤400 000 Eur/metus)monet.lt sistema (vartotojų ir prisijungimų kiekis neribojamas);Nemokami baziniai moduliai: Didžiosios knygos, Pirkimų, Pardavimų, Ilgalaikio turto, Ataskaitų ir Darbo užmokesčio;SAF ataskaitų teikimas;Atstovavimas VMI, SODRA, DI, Muitinė, SD, RC, FNTT,Mokestinė ir finansinė apskaitos priežiūra;Konsultacijos paslaugos teikimo ir mokesčių klausimais 1 val/mėn.",
    "mėn.",
    "79,00 €"
  ],
  [
    "B3",
    "Apskaita PVM mokėtojams (didelės įmonės, pajamos >400 000 Eur/metus)monet.lt sistema (vartotojų ir prisijungimų kiekis neribojamas);Nemokami baziniai moduliai: Didžiosios knygos, Pirkimų, Pardavimų, Ilgalaikio turto, Ataskaitų ir Darbo užmokesčio;SAF ataskaitų teikimas;Atstovavimas VMI, SODRA, DI, Muitinė, SD, RC, FNTT,Mokestinė ir finansinė apskaitos priežiūra;Konsultacijos paslaugos teikimo ir mokesčių klausimais 1 val/mėn.",
    "mėn.",
    "99,00 €"
  ],
  [
    "B1.1",
    "Pelno nuostolio ataskaitos mėnesinis rengimas",
    "val.",
    "50,00 €"
  ],
  [
    "Y1",
    "Metinės finansinės ataskaitos ir deklaracijos(šios paslaugos kaina paskaičiuojama kaip metų apskaitos paslaugų SF vidurkis, bet ne mažesnė nei 150 eurų)",
    "metinis",
    "Vidutinė"
  ],
  [
    "Y2",
    "Metinis skolų derinimas (akto siuntimas)",
    "vnt.",
    "1,20 €"
  ],
  [
    "M1",
    "PVM deklaracijų PVM mokėtojui teikimas",
    "mėn.",
    "40,00 €"
  ],
  [
    "M2",
    "Pardavimo sąskaitų tiksli apskaita (API/ failo importo šaltiniai)",
    "vnt.",
    "35,00 €"
  ],
  [
    "M2.1",
    "Pirkimo sąskaitų tiksli apskaita (API/ failo importo šaltiniai)",
    "vnt.",
    "35,00 €"
  ],
  [
    "M3",
    "POS pardavimo sąskaitų apskaita",
    "vnt.",
    "0,06 €"
  ],
  [
    "M4",
    "Kasos operacijų šaltiniai",
    "vnt.",
    "11,00 €"
  ],
  [
    "M5",
    "Pinigų operacijų šaltiniai",
    "vnt.",
    "5,50 €"
  ],
  [
    "M6",
    "Banko operacijų vedimas",
    "vnt.",
    "0,20 €"
  ],
  [
    "M7",
    "Darbo užmokesčio apskaita (etatinė be dokumentų tvarkymo)",
    "vnt.",
    "15,00 €"
  ],
  [
    "M8",
    "Darbo užmokesčio apskaita (suminė be dokumentų tvarkymo)",
    "vnt.",
    "18,00 €"
  ],
  [
    "M9",
    "Darbo užmokesčio apskaita (etatinė su dokumentų tvarkymu)",
    "vnt.",
    "24,00 €"
  ],
  [
    "M10",
    "Darbo užmokesčio apskaita (suminė su dokumentų tvarkymu)",
    "vnt.",
    "26,00 €"
  ],
  [
    "M11",
    "Kitų GPM objektų, nesusijusi su darbo santykiais, apskaita",
    "vnt.",
    "7,00 €"
  ],
  [
    "M12",
    "PVM deklaracijų ne PVM mokėtojui teikimas (FR0608)",
    "mėn.",
    "28,00 €"
  ],
  [
    "M13",
    "Ilgalaikio turto apskaita",
    "vnt.",
    "1,10 €"
  ],
  [
    "M14",
    "Grynųjų pinigų apskaitos operacijų apskaita",
    "vnt.",
    "0,20 €"
  ],
  [
    "M15",
    "Grynųjų pinigų apskaitos vedimas",
    "vnt.",
    "1,10 €"
  ],
  [
    "M16",
    "Apskaita pajamų, kurios apskaitomos kitoje šalyje su tos šalies PVM kodu",
    "val.",
    "50,00 €"
  ],
  [
    "M17",
    "Filialo užsienio šalyje apskaita Lietuvos įmonėje",
    "val.",
    "50,00 €"
  ],
  [
    "M18",
    "Mišraus PVM apskaitos deklaracijų teikimas",
    "mėn.",
    "77,00 €"
  ],
  [
    "M19",
    "Pirkimo sąskaitų suvedimas (tiksli prekių apskaita)**",
    "vnt.",
    "1,20+0,5 už kitas eilutes"
  ],
  [
    "M20",
    "Kliento suvestų banko operacijų apskaita",
    "vnt.",
    "0,06 €"
  ],
  [
    "M21",
    "Pirkimo sąskaitų patikra (suminė prekių apskaita)***",
    "vnt.",
    "0,20 €"
  ],
  [
    "M22",
    "Pirkimo sąskaitų patikra (tiksli prekių apskaita)***",
    "vnt.",
    "0,22 €"
  ],
  [
    "M23",
    "Pardavimo sąskaitų patikra (suminė prekių apskaita)***",
    "vnt.",
    "0,20 €"
  ],
  [
    "M24",
    "Pardavimo sąskaitų patikra (tiksli prekių apskaita)***",
    "vnt.",
    "0,22 €"
  ],
  [
    "M25",
    "Pirkimo sąskaitų suvedimas (suminė prekių apskaita)**",
    "vnt.",
    "1,20 €"
  ],
  [
    "M26",
    "Pardavimo sąskaitų suvedimas (tiksli prekių apskaita)**",
    "vnt.",
    "1,80+0,5 už kitas eilutes"
  ],
  [
    "M27",
    "Pardavimo sąskaitų suvedimas (suminė prekių apskaita)**",
    "vnt.",
    "1,80 €"
  ],
  [
    "M28",
    "Pardavimo sąskaitų suminė apskaita API/ failo importo šaltiniai",
    "vnt.",
    "20,00 €"
  ],
  [
    "M28.1",
    "Pirkimo sąskaitų suminė apskaita API/ failo importo šaltiniai",
    "vnt.",
    "20,00 €"
  ],
  [
    "M29",
    "Gamybos (komplektavimo) paslauga (modulis + konsultacijos)",
    "mėn.",
    "35,00 €"
  ],
  [
    "M30",
    "GPAIS paslauga (modulis + konsultacijos)",
    "mėn.",
    "55,00 €"
  ],
  [
    "M31",
    "Intrastato modulis (konsultacijos į kainą neįeina)",
    "mėn.",
    "15,00 €"
  ],
  [
    "M32",
    "Automatinio SF siuntimo modulis",
    "mėn.",
    "25,00 €"
  ],
  [
    "M33",
    "Monet.lt API palaikymas (duomenys pateikiami iš mūsų sistemos)",
    "mėn.",
    "60,00 €"
  ],
  [
    "M34",
    "Valiutos konvertavimas",
    "vnt.",
    "1,00 €"
  ],
  [
    "M35",
    "Kliento suvestų valiutos konvertavimų apskaita",
    "vnt.",
    "0,15 €"
  ],
  [
    "M36",
    "Pardavimo sąskaitų komisinių/skolų nurašymai",
    "vnt.",
    "0,80 €"
  ],
  [
    "M37",
    "Kliento suvestų pardavimo sąskaitų komisinių/skolų apskaita",
    "vnt.",
    "0,05 €"
  ],
  [
    "M38",
    "Skolų tiekėjams, komisinių ir kiti nurašymai",
    "vnt.",
    "0,80 €"
  ],
  [
    "M39",
    "Kliento suvestų skolų tiekėjams, komisinių ir kitų nurašymų apskaita",
    "vnt.",
    "0,05 €"
  ],
  [
    "M40",
    "Klientų mokėjimo keitimas/DK sąsajos keitimas",
    "vnt.",
    "0,80 €"
  ],
  [
    "M41",
    "Kliento suvestų klientų mokėjimo keitimas/DK sąsajos keitimo apskaita",
    "vnt.",
    "0,05 €"
  ],
  [
    "M42",
    "Tiekėjų mokėjimo keitimas/DK sąsajos keitimas",
    "vnt.",
    "0,80 €"
  ],
  [
    "M43",
    "Kliento suvestų tiekėjų mokėjimo keitimas/DK sąsajos keitimo apskaita",
    "vnt.",
    "0,05 €"
  ],
  [
    "M44",
    "Antstolių paskaičiavimas",
    "vnt.",
    "5,00 €"
  ],
  [
    "M45",
    "Pajamų natūra paskaičiavimas",
    "vnt.",
    "1,10 €"
  ],
  [
    "M46",
    "Įmonių ir filialų konsolidavimas",
    "val.",
    "50,00 €"
  ],
  [
    "M47",
    "Bankų komisiniai***",
    "vnt.",
    "0,10 €"
  ],
  [
    "M48",
    "Bankų komisinių apskaita",
    "vnt.",
    "0,02 €"
  ],
  [
    "P1",
    "Kliento prašymu deklaracijų tikslinimas",
    "vnt.",
    "17,00 €"
  ],
  [
    "P2",
    "Elektroninės parduotuvės adaptavimo kliento poreikiams darbai",
    "val.",
    "60,00 €"
  ],
  [
    "P3",
    "Vienkartinis integracijos (diegimo) mokestis (API, eshop)",
    "vnt.",
    "150,00 €"
  ],
  [
    "P4",
    "Programavimo darbai ir konsultacijos: API, SF formos, ataskaitos",
    "val.",
    "90,00 €"
  ],
  [
    "P5",
    "Paslaugos atnaujinimo mokestis (po nutraukimo pvz. dėl skolų)",
    "vnt.",
    "25,00 €"
  ],
  [
    "P6",
    "Kiti papildomi apskaitos darbai (skolų suderinimas, duomenų rengimas institucijoms ir kt.)",
    "val.",
    "50,00 €"
  ],
  [
    "P7",
    "Papildomos konsultacijos (telefonu arba gyvai)",
    "val.",
    "50,00 €"
  ],
  [
    "P8",
    "Papildomi Monet.lt vartotojų mokymai",
    "val.",
    "50,00 €"
  ],
  [
    "P9",
    "Konsultavimas ir mokymai užsienio kalba",
    "mėn.",
    "55,00 €"
  ],
  [
    "P10",
    "Registravimas/ Išregistravimas PVM mokėtoju",
    "vnt.",
    "65,00 €"
  ],
  [
    "P11",
    "Ankstesnės veiklos apskaitos sąsaja(likučių importas, duomenų suvedimas, klaidų taisymas, ankstesnių periodų kontrolė)",
    "val.",
    "50,00 €"
  ],
  [
    "P12",
    "Likučių atidavimas",
    "val.",
    "50,00 €"
  ],
  [
    "P13",
    "Kiti kliento pageidavimai",
    "val.",
    "70,00 €"
  ],
  [
    "P14",
    "POS darbo vietos",
    "vnt.",
    "40,00 €"
  ],
  [
    "P15",
    "Bankinių pavedimų paslauga",
    "val.",
    "55,00 €"
  ],
  [
    "P16",
    "POS pajungimas",
    "vnt.",
    "150,00 €"
  ],
  [
    "P17",
    "Pinigų surinkimo pajungimas",
    "vnt.",
    "90,00 €"
  ],
  [
    "P18",
    "Pinigų surinkimo paslauga (Mokėjimo nuoroda per Swedbank)",
    "mėn.",
    "5,00 €"
  ],
  [
    "P19",
    "Statistikos depatamentui teikiamos deklaracijos",
    "val.",
    "50,00 €"
  ],
  [
    "P20",
    "Konsultacijos teikiant deklaracijas/ataskaitas MIGRIS (Migracijos departamentas)",
    "val.",
    "50,00 €"
  ],
  [
    "P21",
    "Duomenų teikimas lizingo bendrovėms",
    "val.",
    "50,00 €"
  ],
  [
    "P22",
    "Personalo įsakymo arba pažymos rengimas*",
    "vnt.",
    "6,00 €"
  ],
  [
    "P23",
    "Rašto prokuratūrai rengimas",
    "val.",
    "50,00 €"
  ],
  [
    "P24",
    "VMI patikrinimo duomenų tikslinimas/paaiškinimas",
    "val.",
    "50,00 €"
  ],
  [
    "P25",
    "RC duomenų keitimas",
    "vnt.",
    "50,00 €"
  ],
  [
    "P26",
    "Akcizų deklaracija",
    "val.",
    "50,00 €"
  ],
  [
    "P27",
    "Akcininkų keitimo dokumentų rengimas ir informacijos teikimas VĮ Registrų centrui",
    "val.",
    "50,00 €"
  ],
  [
    "P28",
    "Automobilio nuomos/panaudos sutarties parengimas",
    "vnt.",
    "18,00 €"
  ],
  [
    "P29",
    "Civilinės paslaugų sutarties sudarymas ir konsultacija",
    "vnt.",
    "80,00 €"
  ],
  [
    "P30",
    "Dokumentų ruošimas Užimtumo tarnybai",
    "val.",
    "50,00 €"
  ],
  [
    "P31",
    "Darbo sutarties rūšies keitimas SODRA",
    "vnt.",
    "18,00 €"
  ],
  [
    "P32",
    "Finansavimų panaudojimo ataskaitų pildymas",
    "val.",
    "50,00 €"
  ],
  [
    "P33",
    "Mokestinės paskolos prašymo dokumentų rengimas ir pateikimas VMI",
    "val.",
    "50,00 €"
  ],
  [
    "P34",
    "SAV deklaracija",
    "val.",
    "50,00 €"
  ],
  [
    "P35",
    "VMI užskaitos prašymas",
    "vnt.",
    "17,00 €"
  ],
  [
    "P36",
    "OSS apskaitos ir deklaravimo administravimas – mėnesinis mokestis",
    "mėn.",
    "40,00 €"
  ],
  [
    "P37",
    "Registravimas/Išregistravimas OSS sistemos dalyviu",
    "vnt.",
    "65,00 €"
  ],
  [
    "P38",
    "PVM101 deklaracijos teikimas (SVS)",
    "vnt.",
    "30,00 €"
  ],
  [
    "P39",
    "Intrastato deklaracija",
    "mėn.",
    "35,00 €"
  ],
  [
    "P40",
    "Komandiruotė",
    "vnt.",
    "7,00 €"
  ],
  [
    "P41",
    "Įmonės steigimo paslauga",
    "vnt.",
    "125,00 €"
  ],
  [
    "P42",
    "Registravimas JADIS ir JANGIS",
    "vnt.",
    "50,00 €"
  ],
  [
    "P43",
    "Adreso suteikimo paslauga",
    "vnt.",
    "50,00 €"
  ],
  [
    "P44",
    "Metinis adreso mokestis (be laiškų administravimo)",
    "metinis",
    "19,00 €"
  ],
  [
    "P45",
    "Metinis adreso mokestis (su laiškų administravimu)",
    "metinis",
    "29,00 €"
  ],
  [
    "P46",
    "Teismo įsakymo pareiškimo pateikimo paslauga (skolos išieškojimas)",
    "val.",
    "100,00 €"
  ],
  [
    "P47",
    "Įvesk.lt integracijos palaikymas",
    "vnt.",
    "1,00 €"
  ],
  [
    "P48",
    "Sąskaitų atpažinimas keliant į programą (suminė apskaita)",
    "vnt.",
    "0,20 €"
  ],
  [
    "P49",
    "Sąskaitų atpažinimas keliant į programą (tiksli apskaita)",
    "vnt.",
    "0,30 €"
  ],
  [
    "P50",
    "Prekių rezervavimo funkcija",
    "vnt.",
    "60,00 €"
  ],
  [
    "P51",
    "Darbuotojų neatvykimai (visi neatvykimai-neapmokestinamos, ligos, kariuomenė)",
    "vnt.",
    "1,10 €"
  ],
  [
    "P52",
    "Konsultacija dėl prekių: prekių judėjimas, savikainų perskaičiavimas ir kt.",
    "vnt.",
    "50,00 €"
  ]
];

export const KVANTAS_FOOTNOTES = [
  "*Galioja tuomet, kai nėra užsakoma pilnos DU apskaitos",
  "**Naudojantys kaštų/pajamų centrus papildomai 20%, 30% arba 40% nuo naudojamų požymių skaičiaus",
  "***Valiutinės operacijos +20%"
];

function buildOpportunityItemsRows({ items, summary, priceEur, annualEur }) {
  if (Array.isArray(items) && items.length > 0) {
    const rows = [
      { cells: ['ID', 'Paslauga', 'Kiekis', 'Matas', 'Įkainis (be PVM)', 'Suma (be PVM)'], bold: true },
    ];
    for (const it of items) {
      rows.push({
        cells: [
          String(it.id || ''),
          String(it.name || ''),
          it.qty !== undefined && it.qty !== null ? String(it.qty) : '',
          String(it.unit || ''),
          it.unitPriceEur !== undefined ? fmtEur(it.unitPriceEur) : '',
          it.totalEur !== undefined ? fmtEur(it.totalEur) : '',
        ],
      });
    }
    if (Number(priceEur) > 0) {
      rows.push({ cells: ['', 'Iš viso orientacinė mėnesio suma (be PVM)', '', '', '', fmtEur(priceEur)], bold: true });
    }
    return { rows, colWidths: [48, 354, 56, 56, 110, 118] };
  }

  // Kol skaičiuoklės eilutės dar nesujungtos, parodome tik realiai pateiktus kliento apimties duomenis.
  const rows = [{ cells: ['Paslaugos parametras', 'Reikšmė'], bold: true }];
  if (summary && summary.legalForm) rows.push({ cells: ['Veiklos forma', String(summary.legalForm)] });
  if (summary && summary.vat) rows.push({ cells: ['PVM statusas', String(summary.vat)] });
  if (summary && summary.employees !== undefined && summary.employees !== '') rows.push({ cells: ['Darbuotojų skaičius', String(summary.employees)] });
  if (summary && summary.invoices !== undefined && summary.invoices !== '') rows.push({ cells: ['Sąskaitų kiekis / mėn.', String(summary.invoices)] });
  if (Number(priceEur) > 0) {
    rows.push({ cells: ['Orientacinė mėnesinė paslaugų kaina (be PVM)', fmtEur(priceEur)], bold: true });
  }
  if (Number(annualEur) > 0) {
    rows.push({ cells: ['Metinės finansinės ataskaitos ir deklaracijos (Y1, be PVM)', fmtEur(annualEur)] });
  }
  return { rows, colWidths: [390, 352] };
}

export async function renderKvantasContract({
  number,
  date = new Date(),
  client,
  startDate = '',
  endDate = '',
  priceEur = 0,
  annualEur = 0,
  summary = {},
  items = null,
  demo = false,
}) {
  const contractDateStr = formatLtDate(date);
  const addr = parseLtAddress(client);
  const rep = resolveRepresentativeClause(client, summary);
  const clientName = String(client.name || '______________').trim();
  const clientCode = String(client.code || '______________').trim();
  const clientVat = String(client.vat || '').trim() || 'Ne PVM mokėtojas';
  const clientPhone = String(client.phone || '').trim() || '______________';
  const clientEmail = String(client.email || '').trim() || '______________';
  const effectiveStart = String(startDate || (summary && summary.startDate) || contractDateStr).trim();
  const effectiveEnd = String(endDate || '').trim() || '______________';

  const doc = new PdfDoc({
    margin: 50,
    title: `Paslaugų teikimo sutartis Nr. ${number}`,
    header: `Sutarties Nr. ${number}`,
    footer: `Sutartis Nr. ${number}`,
  });

  if (demo) {
    doc.paragraph('DEMONSTRACINĖ VERSIJA – TEISINĖS GALIOS NETURI', { bold: true, size: 9, align: 'center', spaceAfter: 8 });
  }

  // Antraštė ir preambulė
  doc.paragraph(
    'VERSLO VALDYMO IR APSKAITOS SISTEMOS E.MONET.LT SUTEIKIMO NAUDOTIS, FINANSINIO BEI MOKESTINIO KONSULTAVIMO IR BUHALTERINIŲ PASLAUGŲ TEIKIMO SUTARTIS',
    { bold: true, size: 11.5, align: 'center', spaceAfter: 6 }
  );
  doc.paragraph(contractDateStr, { size: 10, align: 'center', spaceAfter: 2 });
  doc.paragraph('Vilnius', { size: 10, align: 'center', spaceAfter: 12 });

  doc.paragraph(
    `${KVANTAS_PARTNER.name}, juridinio asmens kodas ${KVANTAS_PARTNER.code}, registruotos buveinės adresas ${KVANTAS_PARTNER.address}, kuriai atstovauja ${KVANTAS_PARTNER.position} ${KVANTAS_PARTNER.representative}, veikianti pagal ${KVANTAS_PARTNER.basis} (toliau – Paslaugų teikėjas),`,
    { size: 10, spaceAfter: 4 }
  );
  doc.paragraph('ir', { size: 10, align: 'left', spaceAfter: 4 });
  doc.paragraph(
    `${clientName}, juridinio asmens kodas ${clientCode}, registruotos buveinės adresas ${addr.formatted || '______________'}, kuriai atstovauja ${rep.position} ${rep.fullName}, veikiantis (-i) pagal ${rep.basis} (toliau – Klientas),`,
    { size: 10, spaceAfter: 6 }
  );
  doc.paragraph(
    'toliau sutartyje Paslaugų teikėjas ir Klientas kartu gali būti vadinami Šalimis, o kiekvienas atskirai – Šalimi, sudarė verslo valdymo ir apskaitos sistemos E.MONET.LT suteikimo naudotis, finansinio bei mokestinio konsultavimo ir buhalterinių paslaugų teikimo sutartį (toliau – Sutartis) ir susitarė dėl šių sąlygų:',
    { size: 10, spaceAfter: 10 }
  );

  // 1–7 skyriai (identiškas Kvanto sutarties tekstas)
  KVANTAS_SECTIONS.forEach(([title, clauses], idx) => {
    doc.ensure(42);
    doc.paragraph(`${idx + 1}. ${title}`, { bold: true, size: 10.5, align: 'left', spaceBefore: 6, spaceAfter: 4 });
    for (const [label, text] of clauses) {
      const isSub = label.split('.').length >= 4; // pvz. 1.2.1.
      doc.paragraph(text, { size: 9.8, indent: isSub ? 46 : 26, label, spaceAfter: 4, lineHeight: 1.28 });
    }
  });

  // 8. ŠALIŲ PARAŠAI IR REKVIZITAI
  doc.ensure(180);
  doc.paragraph('8. ŠALIŲ PARAŠAI IR REKVIZITAI', { bold: true, size: 10.5, align: 'left', spaceBefore: 10, spaceAfter: 6 });
  const halfW = doc.contentWidth / 2;
  doc.table(
    [
      { cells: ['Paslaugos Teikėjas', 'Klientas'], bold: true },
      { cells: [`Pavadinimas: ${KVANTAS_PARTNER.shortName}`, `Pavadinimas: ${clientName}`] },
      { cells: [`Įmonės kodas: ${KVANTAS_PARTNER.code}`, `Įmonės kodas: ${clientCode}`] },
      { cells: [`Adresas: ${KVANTAS_PARTNER.addressShort}`, `Adresas: ${addr.formatted || '______________'}`] },
      { cells: [`PVM kodas: ${KVANTAS_PARTNER.vat}`, `PVM kodas: ${clientVat}`] },
      { cells: [`Banko sąskaita: ${KVANTAS_PARTNER.bank}`, `Telefonas: ${clientPhone}`] },
      { cells: [`Telefonas: ${KVANTAS_PARTNER.phone}`, `El. pašto adresas: ${clientEmail}`] },
      { cells: [`El. pašto adresas: ${KVANTAS_PARTNER.email}`, `Atstovas: ${rep.position} ${rep.fullName}`] },
      { cells: ['Pasirašyta kvalifikuotu el. parašu (eIDAS)', 'Pasirašyta kvalifikuotu el. parašu (eIDAS)'] },
    ],
    { colWidths: [halfW, halfW], size: 9, padding: 4, repeatHeader: false }
  );

  // PRIEDAS NR. 1.1 (gulsčias A4, kaip originaliame Kvanto šablone)
  doc.newPage({ landscape: true });
  doc.paragraph(`PRIEDAS NR. 1.1 prie Sutarties Nr. ${number}, pasirašytos ${contractDateStr}`, { bold: true, size: 10.5, align: 'left', spaceAfter: 2 });
  doc.paragraph('APSKAITOS PASLAUGŲ IR SISTEMOS NAUDOJIMO KAINA, MODULIAI, GALIOJIMAS IR ATSISKAITYMAS', { bold: true, size: 10, align: 'left', spaceAfter: 6 });
  doc.paragraph('Kliento pasirinktos paslaugos', { bold: true, size: 9.5, align: 'left', spaceAfter: 4 });

  const oppTable = buildOpportunityItemsRows({ items, summary, priceEur, annualEur });
  doc.table(oppTable.rows, { colWidths: oppTable.colWidths, size: 9, padding: 4, repeatHeader: true });

  doc.paragraph(PRIEDAS_1_1_TEXT.p1, { size: 9.5, indent: 22, label: '1.', spaceAfter: 5, lineHeight: 1.28 });
  doc.paragraph(PRIEDAS_1_1_TEXT.p2Intro, { size: 9.5, indent: 22, label: '2.', spaceAfter: 3, lineHeight: 1.28 });
  doc.paragraph(PRIEDAS_1_1_TEXT.p2a, { size: 9.5, indent: 40, label: 'a.', spaceAfter: 3, lineHeight: 1.28 });
  doc.paragraph(PRIEDAS_1_1_TEXT.p2b, { size: 9.5, indent: 40, label: 'b.', spaceAfter: 5, lineHeight: 1.28 });
  doc.paragraph(PRIEDAS_1_1_TEXT.p3, { size: 9.5, indent: 22, label: '3.', spaceAfter: 4, lineHeight: 1.28 });
  doc.paragraph(PRIEDAS_1_1_TEXT.p4, { size: 9.5, indent: 22, label: '4.', spaceAfter: 4, lineHeight: 1.28 });
  doc.paragraph(PRIEDAS_1_1_TEXT.p5, { size: 9.5, indent: 22, label: '5.', spaceAfter: 4, lineHeight: 1.28 });
  doc.paragraph(`Sutarties priedas Nr. 1.1 galioja nuo ${effectiveStart} iki ${effectiveEnd}.`, { size: 9.5, indent: 22, label: '6.', spaceAfter: 4, lineHeight: 1.28 });
  doc.paragraph(`Kliento telefono numeriai, iš kurių bus skambinama buhalteriui: ${clientPhone}`, { size: 9.5, indent: 22, label: '7.', spaceAfter: 4, lineHeight: 1.28 });
  doc.paragraph(`Kliento el. pašto adresai, iš kurių bus rašoma buhalteriui: ${clientEmail}`, { size: 9.5, indent: 22, label: '8.', spaceAfter: 8, lineHeight: 1.28 });

  // PRIEDAS NR. 1.2 – PASLAUGŲ KAINORAŠTIS (gulsčias A4)
  doc.newPage({ landscape: true });
  doc.paragraph(`PRIEDAS NR. 1.2 prie Sutarties Nr. ${number}`, { bold: true, size: 10.5, align: 'left', spaceAfter: 2 });
  doc.paragraph('PASLAUGŲ KAINORAŠTIS', { bold: true, size: 10, align: 'left', spaceAfter: 6 });

  const priceTableRows = [
    { cells: ['ID', 'Paslaugos Pavadinimas', 'Matas', 'Kaina'], bold: true },
    ...KVANTAS_PRICE_LIST.map((r) => ({ cells: r })),
  ];
  doc.table(priceTableRows, {
    colWidths: [46, 520, 62, 114],
    size: 8.5,
    padding: 3.5,
    lineHeight: 1.22,
    repeatHeader: true,
    spaceAfter: 6,
  });

  for (const fn of KVANTAS_FOOTNOTES) {
    doc.paragraph(fn, { size: 8.5, align: 'left', spaceAfter: 2, lineHeight: 1.2 });
  }

  return doc.save();
}
