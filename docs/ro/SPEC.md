# `.mbmap` — formatul Modbus Map, versiunea 2

Un fișier `.mbmap.json` descrie harta registrelor Modbus a unui model de dispozitiv: cine îl produce, cum se comunică cu el și ce înseamnă fiecare registru. Este un document JSON, deci orice limbaj îl poate citi cu propriul parser JSON standard, iar un [JSON Schema](schema/mbmap-2.schema.json) îi descrie structura.

Cuvintele-cheie **MUST**, **SHOULD** și **MAY** sunt folosite ca în [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119): **MUST** înseamnă obligatoriu, **SHOULD** recomandat (cu excepții justificate), iar **MAY** opțional. Această traducere păstrează cuvintele în engleză pentru a ușura comparația cu originalul.

## 1. Exemplu

```json
{
  "$schema": "https://raw.githubusercontent.com/nobrega8/mbmap-library/main/schema/mbmap-2.schema.json",
  "mbmap": 2,
  "vendor": "Example Corp",
  "model": "EM-100",
  "description": "Single-phase energy meter",
  "protocol": "rtu",
  "unit_id": 1,
  "baudrate": 9600,
  "parity": "E",
  "stopbits": 1,
  "byte_order": "big",
  "word_order": "big",
  "address_base": 0,
  "enums": {
    "relay": {"0": "Open", "1": "Closed"}
  },
  "registers": [
    {"name": "Voltage", "group": "Measurements", "area": "input", "address": 0, "type": "float32", "unit": "V", "description": "RMS voltage"},
    {"name": "Current", "group": "Measurements", "area": "input", "address": 6, "type": "float32", "unit": "A", "description": "RMS current"},
    {"name": "Active energy", "group": "Energy", "area": "holding", "address": 256, "type": "uint32", "scale": 0.01, "unit": "kWh", "word_order": "little"},
    {"name": "Relay state", "group": "Status", "area": "holding", "address": 512, "type": "bool", "bit": 3, "enum": "relay", "description": "Bit 3 of the status word"},
    {"name": "Reset energy", "group": "Commands", "area": "coil", "address": 0, "type": "bool", "access": "W", "description": "Write 1 to reset counters"},
    {"name": "Serial number", "group": "Info", "area": "holding", "address": 1024, "type": "string", "length": 8, "description": "16 ASCII characters"}
  ]
}
```

Un exemplu complet se află în [examples/example-corp/em-100.mbmap.json](examples/example-corp/em-100.mbmap.json).

## 2. Fișierul

- O hartă este un singur obiect JSON ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)), codificat în UTF-8. Cititoarele **MUST** accepta și ignora un BOM inițial. Programele care scriu fișierul **SHOULD NOT** să îl adauge.
- Numele fișierului se termină în `.mbmap.json`.
- O hartă scrisă în altă limbă decât engleza are codul limbii în fața numelui de fișier, cu litere mici: ISO 639-1 plus, când dialectul contează, regiunea ISO 3166-1 (`pt-br-st9250r.mbmap.json` pentru englezescul `st9250r.mbmap.json`). Se traduce doar textul liber; fiecare cheie și fiecare valoare pe care o citește o unealtă rămân neschimbate. Vezi [CONTRIBUTING.md](CONTRIBUTING.md#maps-in-other-languages).
- Un obiect **MUST NOT** să repete o cheie. Parserele JSON tratează diferit cheile duplicate, așa că un fișier care le conține este invalid.
- Șirurile sunt folosite așa cum sunt scrise: nu sunt tăiate la capete, iar la valorile enumerate contează majusculele și minusculele (`"holding"`, nu `"Holding"`).
- `null` din JSON nu este o valoare validă pentru nicio cheie; în schimb, cheia se omite.
- JSON nu are comentarii. Notele despre întregul fișier se pun în `notes`, iar o notă despre un singur registru în `comment` al acestuia. Ambele sunt text liber pe care uneltele **MAY** să îl afișeze și **MUST NOT** să îl interpreteze.
- Programele care scriu fișierul **SHOULD** folosi aspectul din §1: indentare de două spații și câte un rând pentru fiecare registru și tabel `enums`/`sentinels`, astfel încât modificarea unui registru să fie o diferență de un singur rând.
- `$schema` este opțional și indică editoarelor JSON Schema. Cititoarele **MUST** să îl ignore.

### 2.1 Numere întregi

Acolo unde o valoare este un **întreg**, ea **MAY** fi scrisă ca întreg JSON (`1040`) sau ca șir care conține un întreg zecimal sau hexazecimal cu `0x` (`"0x0410"`). Șirurile păstrează scrierea hexazecimală pe care manualele o folosesc pentru adrese și identificatori și transportă valori pe 64 de biți pe care nu orice parser JSON le citește exact ca numere (peste 2^53). Cheile tabelelor `enums` și `sentinels` sunt întotdeauna șiruri, în aceleași două forme.

### 2.2 Tabele

Un **tabel** asociază valori brute cu etichete: un obiect ale cărui chei sunt întregi scriși ca șiruri (§2.1) și ale cărui valori sunt etichete nevide, de exemplu `{"0": "Stopped", "1": "Idle", "0xFFFF": "Unimplemented"}`. Un tabel are cel puțin o intrare, iar două chei **MUST NOT** să reprezinte aceeași valoare (`"1"` și `"0x1"`).

## 3. Chei de nivel superior

`mbmap`, `vendor`, `model` și `registers` sunt obligatorii. Toate celelalte chei sunt opționale; când lipsesc, se aplică valoarea implicită.

| Cheie | Tip JSON | Implicit | Semnificație |
|---|---|---|---|
| `mbmap` | întregul `2` | | Versiunea formatului (§3.1, §8) |
| `vendor` | șir nevid | | Producătorul |
| `model` | șir nevid | | Modelul sau familia de modele, așa cum este afișat oamenilor |
| `models` | tablou de șiruri nevide | `[model]` | Fiecare nume sau cod de model căruia i se aplică harta (§3.2) |
| `vendor_website` | șir: un domeniu sau un URL `http(s)://` | | Site-ul producătorului, de ex. `se.com` sau `https://www.se.com` |
| `description` | șir | | Descriere scurtă |
| `revision` | întreg ≥ 1 | | Revizia conținutului acestei hărți (§3.1) |
| `revised` | șir `YYYY-MM-DD` | | Data acelei revizii |
| `firmware` | șir | | Text liber despre firmware-ul căruia i se aplică harta |
| `firmware_min` | șir de versiune (§3.2) | | Cel mai vechi firmware căruia i se aplică harta |
| `firmware_max` | șir de versiune (§3.2) | | Cel mai nou firmware căruia i se aplică harta |
| `source` | șir | | Rezumat în text liber al provenienței hărții |
| `sources` | tablou de obiecte sursă | | Documentele din care a fost făcută harta sau cu care a fost verificată (§3.3) |
| `notes` | tablou de șiruri | | Note libere despre fișier |
| `protocol` | `"tcp"`, `"rtu"`, `"tcp+rtu"` | `"tcp+rtu"` | Transporturile acceptate de dispozitiv |
| `unit_id` | întreg `0`–`255` | `1` | Unit id / slave id implicit |
| `port` | întreg `1`–`65535` | `502` | Port TCP implicit |
| `baudrate` | întreg | `9600` | Viteza de transmisie RTU implicită |
| `parity` | `"N"`, `"E"`, `"O"` | `"E"` | Paritate RTU implicită |
| `databits` | `7`, `8` | `8` | Biți de date RTU impliciți |
| `stopbits` | `1`, `2` | `1` | Biți de stop RTU impliciți |
| `byte_order` | `"big"`, `"little"` | `"big"` | Ordinea implicită a octeților în fiecare registru (§6) |
| `word_order` | `"big"`, `"little"` | `"big"` | Ordinea implicită a registrelor unei valori pe mai multe registre (§6) |
| `address_base` | `0`, `1` | `0` | Dacă `address` se numără de la 0 sau de la 1 (§5) |
| `max_read_registers` | întreg `1`–`125` | `125` | Cel mai mare bloc pe care dispozitivul îl acceptă la o citire (FC03/04) |
| `max_read_bits` | întreg `1`–`2000` | `2000` | Cel mai mare bloc pe care dispozitivul îl acceptă la o citire (FC01/02) |
| `enums` | obiect: nume → tabel | | Tabele de traducere cu nume (§4.1). Numele folosesc `a`–`z`, `0`–`9` și `_` |
| `sentinels` | obiect: tip → tabel | | Valori brute rezervate pentru un tip întreg (§4.2) |
| `identify` | obiect | | Cum se citește identitatea dispozitivului cu Report Slave ID (FC17) sau Read Device Identification (FC43) (§4.8) |
| `function_reads` | tablou de obiecte de citire prin funcție | | Citiri făcute cu un cod de funcție din afara celor patru zone de date (§4.11) |
| `registers` | tablou de obiecte registru | | Registrele (§4) |

Valorile de conexiune sunt **implicite**: utilizatorul le poate schimba în continuare la conectare.

### 3.1 Versiunea formatului și revizia hărții

Două numere descriu o hartă și se schimbă din motive diferite:

- **`mbmap`, versiunea formatului**, spune ce versiune a acestei specificații urmează fișierul, pentru ca un cititor să știe dacă îl poate citi (§8). Este aceeași pentru toate hărțile scrise conform acestei specificații și se schimbă numai când se schimbă formatul.
- **`revision`, revizia hărții**, spune ce ediție a conținutului acestei hărți este fișierul. Începe de la `1` și **SHOULD** crește cu unu la fiecare modificare publicată care afectează modul în care un dispozitiv este citit sau scris: un registru, o valoare implicită de conexiune, un tabel, un interval de firmware sau un model. **MAY** rămâne aceeași la modificări doar ale textului liber (`description`, `notes`, `comment`, `source`). `revised` este data acelei modificări.

O unealtă care are două copii ale aceleiași hărți (aceleași `vendor` și `model`) **SHOULD** să o considere mai nouă pe cea cu `revision` mai mare și **MAY** să o propună utilizatorului. O hartă fără `revision` nu poate fi comparată astfel. Revizia nu este versiunea de firmware a dispozitivului: firmware-ul ține de §3.2.

### 3.2 Modele și firmware

O hartă se aplică modelelor din `models` sau numai lui `model` când `models` lipsește. `model` este numele afișat oamenilor: un dispozitiv sau numele familiei ori al seriei când harta acoperă mai multe (`"PM5100 and PM5300 series"`), nu o listă de dispozitive. `models` enumeră fiecare nume sau cod pe care un dispozitiv îl poate raporta, pentru ca o unealtă să îl poată compara cu dispozitivul conectat (§9):

```json
"model": "PM5100 and PM5300 series",
"models": ["PM5110", "PM5111", "PM5310", "PM5320", "PM5330"]
```

`firmware_min` și `firmware_max` spun căror versiuni de firmware li se aplică harta. Ambele sunt opționale: fără ele, harta se aplică oricărui firmware, ceea ce este și alegerea corectă când versiunea este necunoscută. `firmware` rămâne disponibil pentru orice nu poate exprima un interval ("2.x, except 2.3 beta").

Un **șir de versiune** este format din unul sau mai multe numere întregi separate prin puncte: `"2"`, `"2.1"`, `"1.02.7"`. Părțile se compară ca numere de la stânga (`"1.10"` este mai nouă decât `"1.9"`, iar `"1.02"` este același lucru cu `"1.2"`), așa că versiunile se scriu cum le raportează dispozitivul. O limită acoperă fiecare versiune care începe cu ea:

- `firmware_min` `"2.1"` include `2.1`, `2.1.4` și `3.0`, dar nu `2.0.9`;
- `firmware_max` `"2"` include orice `2.x` și `2.x.y`, dar nu `3.0`; `firmware_max` `"2.3"` include `2.3.7`, dar nu `2.4`.

Prin urmare, `"firmware_min": "1", "firmware_max": "2"` se citește „firmware 1.x și 2.x”. `firmware_min` **MUST NOT** să fie ulterioară lui `firmware_max`.

**Registre care depind de firmware.** Un registru poate avea propriile `firmware_min` și `firmware_max`, cu aceeași semnificație, când există doar în unele versiuni de firmware. Astfel, un singur fișier ajunge pentru revizii de firmware care diferă prin câteva registre. Un registru fără ele se aplică oriunde se aplică harta. Două registre pot avea același `name` (și aceeași adresă) când intervalele lor de firmware nu se suprapun: unealta îl folosește pe cel care corespunde dispozitivului.

Exemplu: firmware-ul 2.1 a mutat contorul de energie și a adăugat un registru pentru factorul de putere:

```json
"firmware_min": "1",
"firmware_max": "2",
"registers": [
  {"name": "Firmware version", "area": "holding", "address": 0, "type": "string", "length": 4, "role": "firmware"},
  {"name": "Voltage", "area": "input", "address": 10, "type": "float32", "unit": "V"},
  {"name": "Active energy", "area": "input", "address": 20, "type": "uint32", "unit": "Wh", "firmware_max": "2.0"},
  {"name": "Active energy", "area": "input", "address": 40, "type": "uint64", "unit": "Wh", "firmware_min": "2.1"},
  {"name": "Power factor", "area": "input", "address": 30, "type": "int16", "scale": 0.001, "firmware_min": "2.1"}
]
```

Când diferențele sunt mari (se schimbă majoritatea adreselor sau setările de conexiune), fișierele separate sunt mai clare: o hartă pentru fiecare interval de firmware, fiecare cu propriile `firmware_min` și `firmware_max`.

### 3.3 Surse

`sources` consemnează documentele din care a fost făcută o hartă sau cu care a fost verificată, pentru ca un cititor să le poată găsi și să știe ce ediție a fost folosită. Fiecare element este un obiect:

| Cheie | Tip JSON | Semnificație |
|---|---|---|
| `title` | șir nevid, obligatoriu | Titlul documentului, de ex. `"EM530/EM540 Modbus communication protocol"` |
| `version` | șir | Ediția sau revizia documentului, așa cum este tipărită pe el |
| `date` | șir `YYYY`, `YYYY-MM` sau `YYYY-MM-DD` | Data publicării acelei ediții |
| `url` | URL `http(s)://` | Unde se află documentul |
| `note` | șir | Ce parte a fost folosită sau cum a fost verificată harta (de ex. `"tables 4.1-4.24"`, `"tested on a device with firmware 2.1"`) |
| `accessed` | șir `YYYY-MM-DD` | Când a fost descărcat sau citit documentul, deoarece un document de la același URL se poate schimba fără o versiune nouă |
| `sha256` | șir de 64 de cifre hexazecimale | SHA-256 al fișierului folosit, pentru ca un cititor să poată spune dacă documentul de la `url` este încă același |

```json
"sources": [
  {"title": "EM530/EM540 Modbus communication protocol", "version": "1.3", "date": "2024-02-13", "url": "https://www.gavazziautomation.com/...", "note": "tables 4.1-4.24", "accessed": "2026-11-14", "sha256": "9f2b…"}
]
```

`sha256` este arătat mai sus prescurtat; într-un fișier sunt toate cele 64 de cifre hexazecimale. O unealtă **MAY** să îl compare cu documentul pe care îl descarcă și să avertizeze când diferă: documentul a fost actualizat și harta s-ar putea să trebuiască verificată din nou.

`source` rămâne un rezumat de un rând, în text liber, pentru oameni și pentru hărțile ale căror surse nu sunt cunoscute în acest detaliu. O hartă **MAY** să le aibă pe amândouă.

## 4. Registre

Fiecare element din `registers` este un obiect. `name`, `area`, `address` și `type` sunt obligatorii; toate celelalte chei sunt opționale, iar când lipsesc se aplică valoarea implicită.

| Cheie | Tip JSON | Implicit | Semnificație |
|---|---|---|---|
| `name` | șir nevid | | Numele variabilei. **SHOULD** fi unic în fișier |
| `group` | șir | | Grupare liberă pentru afișare (de ex. `Measurements`) |
| `area` | `"coil"`, `"discrete"`, `"input"`, `"holding"` | | Zona de date Modbus (§5) |
| `address` | întreg (§2.1) | | Adresa primului registru / bit (§5) |
| `type` | vezi §6 | | Tipul de date |
| `length` | întreg ≥ 1 | | Numărul de registre. Obligatoriu pentru `string`, ignorat în rest |
| `bit` | întreg `0`–`15` | | Pentru `bool` în `input`/`holding`: care bit al registrului, 0 = cel mai puțin semnificativ. Pentru un câmp de biți `uint16`: bitul său cel mai de jos |
| `bits` | întreg `1`–`16` | | Pentru `uint16` în `input`/`holding`: lățimea unui câmp de biți care începe la `bit` (§4.3) |
| `scale` | număr | `1` | Multiplicator |
| `scale_factor` | șir: `name` al unui registru | | Registrul a cărui valoare întreagă este exponentul lui zece pentru acesta (§4.4) |
| `offset` | număr | `0` | Adunat după scalare |
| `unit` | șir | | Unitate de măsură (`V`, `kWh`, `°C`…) |
| `access` | `"R"`, `"W"`, `"RW"` | `"R"` | Operațiile permise |
| `byte_order` | `"big"`, `"little"` | `byte_order` al fișierului | Înlocuiește valoarea implicită a fișierului pentru acest registru (§6) |
| `word_order` | `"big"`, `"little"` | `word_order` al fișierului | Înlocuiește valoarea implicită a fișierului pentru acest registru (§6) |
| `write_min` | număr | | Cea mai mică valoare acceptată la scriere, în unități de măsură (§4.5) |
| `write_max` | număr | | Cea mai mare valoare acceptată la scriere, în unități de măsură (§4.5) |
| `enum` | șir (un nume din `enums`) sau tabel | | Etichete pentru valori întregi sau booleene (§4.1) |
| `reference` | vezi §4.6 | | Valoarea brută pe care acest registru trebuie să o conțină pe un dispozitiv în stare bună |
| `firmware_min` | șir de versiune (§3.2) | | Cel mai vechi firmware care are acest registru |
| `firmware_max` | șir de versiune (§3.2) | | Cel mai nou firmware care are acest registru |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Acest registru identifică dispozitivul (§4.7) |
| `read_alone` | boolean | `false` | Registrul este citit într-o cerere separată (§4.9) |
| `read_group` | șir nevid | | Registrul este citit numai împreună cu registre din același grup (§4.9) |
| `parts` | tablou de obiecte | | Dă nume valorilor din interiorul unui registru bloc sau câmpurilor de biți ale unui registru de tip cuvânt, pentru ca o unealtă să le poată afișa și edita pe rând (§4.10) |
| `description` | șir | | Text liber |
| `comment` | șir | | Notă liberă despre registru, pentru cei care editează harta |

Valoarea în unități de măsură = brut × 10^`scale_factor` × `scale` + `offset` (fără `scale_factor`: brut × `scale` + `offset`). La scriere, o unealtă face operația inversă și, pentru tipurile întregi, rotunjește la cel mai apropiat întreg.

### 4.1 Tabele de traducere

Multe registre conțin un număr care reprezintă o stare: `0` este oprit, `1` în așteptare, `2` în pornire și așa mai departe. `enum` transformă acele numere în etichete. Este:

- **un tabel** scris în registru: `"enum": {"0": "Stopped", "1": "Idle", "2": "Starting"}`;
- **numele unui tabel** din `enums` de nivel superior, astfel încât aceeași listă să fie scrisă o singură dată pentru toate registrele care o folosesc:

```json
"enums": {
  "run_state": {"0": "Stopped", "1": "Idle", "2": "Starting", "3": "Running", "4": "Fault"}
},
"registers": [
  {"name": "Pump 1 state", "area": "holding", "address": 100, "type": "uint16", "enum": "run_state"},
  {"name": "Pump 2 state", "area": "holding", "address": 101, "type": "uint16", "enum": "run_state"}
]
```

Valorile se potrivesc cu valoarea **brută**, înainte de `scale` și `offset`. O valoare care nu este în tabel este afișată ca număr simplu. La scriere, uneltele **SHOULD** propune etichetele.

### 4.2 Valori santinelă

Unele dispozitive răspund cu o valoare brută rezervată în loc de o măsurătoare: o valoare înseamnă „neimplementat”, alta „în afara domeniului”, alta „senzor defect”. `sentinels` le declară pentru toate registrele unui tip:

```json
"sentinels": {
  "uint16": {"0xFFFF": "Unimplemented", "0xFFFE": "Over range", "0xFFFD": "Under range"},
  "int16": {"0x7FFF": "Unimplemented", "0x7FFE": "Over range", "0x7FFD": "Under range"},
  "uint32": {"0xFFFFFFFF": "Unimplemented"}
}
```

- Cheile din `sentinels` sunt `int16`, `uint16`, `int32`, `uint32`, `int64`, `uint64`. Un tabel se aplică fiecărui registru de acel tip.
- Valorile **MUST** să încapă în tip și se potrivesc cu valoarea **brută**, înainte de `scale` și `offset`.
- Când o citire se potrivește, uneltele **SHOULD** să afișeze eticheta în locul unui număr și **SHOULD NOT** să o trateze ca pe o măsurătoare (în grafice, limite sau medii).
- O etichetă `enum` pentru aceeași valoare brută are prioritate față de santinelă.

### 4.3 Câmpuri de biți

Unele dispozitive împachetează mai multe valori mici într-un registru, de exemplu patru coduri de alarmă de 4 biți. Un registru `uint16` cu `bit` și `bits` citește una dintre ele: valoarea brută = (registru >> `bit`) & (2^`bits` − 1). `bit` + `bits` **MUST NOT** să depășească 16.

```json
{"name": "Alarm A", "area": "holding", "address": 100, "type": "uint16", "bit": 12, "bits": 4, "enum": "alarm_condition"},
{"name": "Alarm B", "area": "holding", "address": 100, "type": "uint16", "bit": 8, "bits": 4, "enum": "alarm_condition"}
```

Registrele care citesc câmpuri diferite ale aceluiași registru nu se suprapun. Scrierea unui câmp **SHOULD** să citească registrul, să modifice doar biții câmpului și să îl scrie înapoi.

### 4.4 Factori de scară

Unele dispozitive, în special invertoarele și contoarele SunSpec, trimit pentru o valoare un registru separat cu exponentul, în locul unei scări fixe: valoarea este brut × 10^exponent, iar exponentul se poate schimba odată cu domeniul dispozitivului. `scale_factor` numește acel registru exponent:

```json
{"name": "AC power", "area": "holding", "address": 40083, "type": "int16", "unit": "W", "scale_factor": "W_SF"},
{"name": "W_SF", "area": "holding", "address": 40084, "type": "int16"}
```

- Registrul numit **MUST** fi un registru din același fișier, cu tip întreg (`int16` … `uint64`) și fără `bits`, și **MUST NOT** să aibă el însuși un `scale_factor`. Dacă mai multe registre au același nume, contează primul.
- Numai tipurile numerice pot avea `scale_factor` (nu `bool` sau `string`).
- O unealtă citește registrul exponent împreună cu valoarea, chiar și când utilizatorul a ales să nu îl afișeze. Dacă exponentul nu poate fi citit sau este o santinelă (§4.2, de ex. `-32768` din SunSpec = neimplementat), valoarea nu este disponibilă.
- La scriere, o unealtă citește mai întâi exponentul și face operația inversă.

### 4.5 Limite de scriere

`write_min` și `write_max` declară ce valori acceptă un registru la scriere, pentru ca o unealtă să poată refuza o valoare greșită înainte să ajungă la dispozitiv.

- Ambele sunt numere în **unități de măsură**: valoarea pe care o vede utilizatorul, după aplicarea `scale_factor`, `scale` și `offset`. O limită `0.5` pe un registru cu `scale` `0.1` corespunde valorii brute 5.
- Oricare poate fi omisă: o limită lipsă lasă acea parte deschisă. Când lipsesc ambele, registrul nu are limite declarate (decide dispozitivul).
- `write_min` **MUST NOT** să fie mai mare decât `write_max`. Limitele sunt incluse.
- O unealtă **MUST NOT** să trimită o scriere a cărei valoare în unități de măsură este sub `write_min` sau peste `write_max` și **SHOULD** să spună utilizatorului ce limită a fost depășită.
- Se aplică valorii cerute de utilizator, înainte de conversia în valoare brută și de rotunjire. O valoare din interiorul limitelor care tot nu încape în tipul registrului este refuzată de verificările obișnuite de tip.
- Nu au sens pentru registrele `bool` și `string` sau pentru registrele care nu pot fi scrise (`access` `"R"`) și sunt ignorate acolo.

```json
{"name": "Setpoint", "area": "holding", "address": 100, "type": "uint16", "scale": 0.1, "unit": "°C", "access": "RW", "write_min": 5, "write_max": 30}
```

### 4.6 Valori de referință

`reference` dă o valoare pe care se știe că un dispozitiv în stare bună o conține în acest registru (un număr de model, un identificator fix de protocol, un cod de producător). O unealtă poate citi registrul și îl poate compara cu referința pentru a depista o adresă, o bază, o ordine a octeților sau un tip de date greșit înainte ca utilizatorul să aibă încredere în celelalte valori. Nu orice dispozitiv are un astfel de registru, așa că majoritatea registrelor nu au `reference`.

- Este valoarea **brută**, înainte de `scale_factor`, `scale` și `offset`, în tipul JSON al acelei valori: un întreg (§2.1) pentru tipurile întregi și câmpurile de biți, un număr pentru `float32` și `float64`, `true` / `false` pentru `bool`, un șir pentru `string`. **MUST** să încapă în tip (și în lățimea unui câmp de biți sau în `2 × length` caractere pentru un șir).
- Verificarea este asupra registrului însuși: o unealtă îi citește `area` și `address` (deja corectat cu `address_base`) și îi decodează `type` cu ordinea lui de octeți și cuvinte.
- O hartă poate avea oricâte registre cu `reference`.
- Rezultatul fiecărei verificări: **potrivire** (valoarea brută decodată este egală cu referința), **nepotrivire** (diferă), **eșec** (citirea a returnat o eroare sau a expirat, deci nu se știe nimic), **neverificat** (registrul nu a fost citit). O unealtă **SHOULD** să le raporteze separat: o nepotrivire indică o hartă sau setări greșite, o citire eșuată o problemă de conexiune sau de adresare.
- Numerele în virgulă mobilă se compară la precizia tipului (o referință `float32` se compară ca float pe 32 de biți). Șirurile se compară după eliminarea caracterelor NUL și a spațiilor de la final.
- O referință este doar un ajutor de diagnosticare. Ordini diferite ale octeților sau cuvintelor pot decoda aceiași octeți în aceeași valoare (un număr mic sau palindrom se citește la fel în mai multe ordini), așa că o potrivire nu dovedește că toată harta este corectă. Hărțile **SHOULD** folosi o valoare distinctivă și **SHOULD** da mai multe când dispozitivul le are.
- Un `reference` pe un registru care nu poate fi citit (`access` `"W"`) este o eroare.

```json
{"name": "Manufacturer code", "area": "holding", "address": 768, "type": "uint16", "reference": "0x016A"},
{"name": "Serial prefix", "area": "holding", "address": 770, "type": "uint32", "word_order": "little", "reference": "0x00010002"}
```

### 4.7 Registre de identitate

`role` marchează registrele care spun ce dispozitiv este conectat, pentru ca o unealtă să poată verifica harta față de el (§9):

- **`"model"`**: numele sau codul de model al dispozitivului. Valoarea lui, sau eticheta `enum` când are una, se compară cu `models`. Unui cod numeric de model este bine să i se dea o etichetă: `"enum": {"0x016A": "EM-100"}`.
- **`"firmware"`**: versiunea de firmware. Un registru șir este citit ca text și se folosește primul șir de versiune din el (`"V2.01b"` dă `2.01`). Un număr dă valoarea lui în unități (`102` cu `scale` `0.01` dă `1.02`). Când mai multe registre au acest rol, valorile lor se unesc cu puncte în ordinea din fișier, ceea ce se potrivește dispozitivelor care păstrează separat versiunea majoră și cea minoră, de exemplu ca două câmpuri de biți ale unui registru (`"bit": 8, "bits": 8` și `"bit": 0, "bits": 8`).
- **`"serial"`**: numărul de serie. Uneltele **MAY** să îl afișeze; nu se compară niciodată.

Cel mult un registru **MAY** avea rolul `"model"` și cel mult unul `"serial"`. Un registru cu rol **MUST** fi citibil. În rest, registrele cu rol sunt registre obișnuite: se citesc și se afișează ca celelalte și pot avea și un `reference`.

### 4.8 Identitatea de la dispozitiv (FC17, FC43)

Unele dispozitive spun ce sunt printr-o funcție dedicată și nu au niciun registru de identitate. `identify` spune ce funcție se trimite și unde se află identitatea în răspuns, pentru ca o unealtă să poată verifica harta la fel ca în cazul registrelor din §4.7 (§9). O hartă are cel mult un `identify`.

```json
"enums": {"type_codes": {"0x41": "DMG610", "0x57": "DMG620"}},
"identify": {
  "function": 17,
  "fields": [
    {"name": "Type", "offset": 0, "type": "uint8", "role": "model", "enum": "type_codes"},
    {"name": "Software revision", "offset": 1, "type": "uint8", "role": "firmware"},
    {"name": "Hardware revision", "offset": 2, "type": "uint8"}
  ]
}
```

```json
"identify": {
  "function": 43,
  "fields": [
    {"name": "Vendor name", "object": 0},
    {"name": "Product code", "object": 1, "role": "model"},
    {"name": "Revision", "object": 2, "role": "firmware"}
  ]
}
```

| Cheie | Tip JSON | Implicit | Semnificație |
|---|---|---|---|
| `function` | `17` sau `43` | | `17`: Report Slave ID. `43`: Read Device Identification (encapsulated interface transport, tip MEI `0x0E`) |
| `fields` | tablou nevid de obiecte câmp | | Valorile de extras din răspuns |

Fiecare câmp este un obiect. `name` este întotdeauna obligatoriu. `role` și celelalte chei depind de `function`.

| Cheie | Tip JSON | Implicit | Semnificație |
|---|---|---|---|
| `name` | șir nevid | | Numele afișat oamenilor |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Ce înseamnă valoarea, ca la registre (§4.7). Cel mult un `"model"` și un `"serial"` |
| `offset` | întreg ≥ 0 | | **Numai FC17, obligatoriu.** Poziția câmpului, în octeți, în datele răspunsului. Offsetul `0` este primul octet după numărul de octeți, deci datele sunt octeții pe care un dispozitiv îi enumeră în manual după „byte count” |
| `type` | `"uint8"`, `"uint16"`, `"string"` | | **Numai FC17, obligatoriu.** `uint16` este big-endian. `string` este ASCII, cu caracterele NUL și spațiile de la final eliminate |
| `length` | întreg ≥ 1 | | **Numai FC17.** Lungimea în octeți. Obligatorie pentru `string` |
| `enum` | nume de tabel sau tabel pe loc | | **Numai FC17.** Traduce un număr într-o etichetă (§4.1). Unui cod de model este bine să i se dea o etichetă, care apoi se compară cu `models` |
| `object` | întreg 0–255 | | **Numai FC43, obligatoriu.** Id-ul obiectului: `0x00` VendorName, `0x01` ProductCode, `0x02` MajorMinorRevision, `0x03` VendorUrl, `0x04` ProductName, `0x05` ModelName, `0x06` UserApplicationName, `0x80`–`0xFF` definite de dispozitiv |

- **FC43:** valoarea unui obiect este un șir ASCII, cu caracterele NUL și spațiile de la final eliminate. O unealtă cere nivelul de acces (basic, regular sau extended) care include fiecare obiect numit de câmpuri și urmează indicatorul „more follows” până le are pe toate. Pentru `"firmware"` se folosește primul șir de versiune din text, ca la un registru șir (§4.7).
- **Ambele funcții:** un dispozitiv răspunde pe un unit id, nu pe o adresă de registru, deci `address_base` nu se aplică.
- **Nicio valoare:** un răspuns mai scurt decât are nevoie un câmp, un răspuns de excepție, un obiect lipsă sau un dispozitiv care nu acceptă funcția nu dau nicio valoare. Verificarea este **necunoscută** (§9), nu o nepotrivire.
- **Mai multe origini:** `identify` și registrele cu `role` pot fi ambele prezente. Când ambele dau o valoare pentru același rol, o unealtă **SHOULD** să folosească registrele și **MAY** să folosească `identify` pentru rolurile pe care niciun registru nu le dă.

### 4.9 Citirea în cereri separate

În mod normal, un cititor unește registrele apropiate într-o singură cerere. Unele dispozitive refuză o cerere care traversează granița dintre două tabele interne, deși fiecare registru din ea există. Două chei opționale limitează modul în care se unesc registrele:

- **`read_alone`**: `true` înseamnă că registrul se citește într-o cerere care nu conține alte registre. Câmpurile de biți și alte registre care ocupă aceleași cuvinte contează ca același registru.
- **`read_group`**: un nume. Registrele cu același nume **MAY** fi citite într-o cerere, iar o cerere **MUST NOT** să conțină registre din grupuri diferite sau un registru fără grup. Registrele fără `read_group` se unesc ca înainte.

```json
{"name": "Digital input status", "area": "holding", "address": 768, "type": "uint16", "read_group": "status"},
{"name": "Active tariff", "area": "holding", "address": 769, "type": "uint16", "read_group": "status"},
{"name": "Firmware", "area": "holding", "address": 770, "type": "uint16", "read_alone": true}
```

Când sunt prezente ambele chei, are prioritate `read_alone`. Cheile doar restrâng unirea: un cititor poate face mai multe cereri decât este nevoie, iar `max_read_registers` și `max_read_bits` se aplică în continuare. Ele privesc doar modul în care sunt cerute registrele, nu ce înseamnă ele, așa că un cititor care nu le cunoaște citește aceleași registre, unite cum a făcut întotdeauna. De aceea nu au nevoie de o versiune `mbmap` nouă (§8): pe un dispozitiv care refuză cererea unită, un cititor mai vechi eșuează exact cum ar fi eșuat fără chei.

### 4.10 Părțile unui bloc

Unele dispozitive păstrează mai multe valori într-un bloc și acceptă doar blocul întreg: o scriere care începe la mijloc sau nu îl acoperă în întregime este refuzată (excepția `0x02` sau `0x03`). Un caz tipic este un gateway SMS al cărui bloc conține numărul destinatarului, urmat de textul mesajului. Harta descrie un astfel de bloc ca **un singur** registru, ca întotdeauna, iar `parts` spune ce conține:

```json
{
  "name": "Add SMS", "area": "holding", "address": 397, "type": "string", "length": 90, "access": "RW",
  "parts": [
    {"name": "Recipient", "offset": 0, "length": 10, "description": "Phone number as 00 + digits (00 stands for +)"},
    {"name": "Text", "offset": 10, "length": 80}
  ]
}
```

| Cheie | Tip JSON | Implicit | Semnificație |
|---|---|---|---|
| `name` | șir nevid | | Numele afișat oamenilor |
| `offset` | întreg ≥ 0 | | Poziția părții în bloc, în **registre** de la primul registru al registrului |
| `type` | `"string"` sau un tip numeric (§6) | `"string"` | Cum este citită și scrisă partea |
| `length` | întreg ≥ 1 | | Numărul de registre. Obligatoriu pentru `string`, ignorat la celelalte tipuri |
| `description` | șir | | Text liber |

- `parts` este numai pentru un registru `string`. **MUST NOT** fi gol. Fiecare parte **MUST** să stea în interiorul blocului (`offset` plus registrele ei nu depășește `length` al registrului), iar părțile **MUST NOT** să se suprapună. Sunt permise registre neacoperite de nicio parte: sunt umplutură.
- Registrul își păstrează semnificația. Un cititor care nu cunoaște `parts` citește și scrie întregul bloc ca pe un singur șir, într-o cerere, exact ca înainte, așa că o astfel de hartă funcționează în continuare în orice unealtă.
- O unealtă care cunoaște `parts` **SHOULD** să afișeze fiecare parte ca un câmp separat. Pentru citire, decodează fiecare parte din bloc, cu `byte_order` și `word_order` ale registrului (§6). Pentru scriere, construiește blocul **întreg** din părți și îl trimite într-o singură cerere (FC16): o parte lăsată goală de utilizator este trimisă ca octeți zero, astfel că un câmp gol nu păstrează niciodată din greșeală o valoare veche. O unealtă **MUST NOT** să trimită o scriere care acoperă doar unele părți, pentru că dispozitivul o refuză.
- O parte `string` este ASCII, completată cu caractere NUL până la `length`. Unealta **MUST** să refuze un text mai lung de `2 × length` caractere. O parte numerică este codificată ca de obicei (§6).
- `access` este al registrului: părțile nu pot fi mai inscriptibile decât blocul.
- `parts` descrie doar conținutul unui registru, deci nu are nevoie de o versiune `mbmap` nouă (§8). Cititoarele care îl ignoră se comportă ca înainte.

#### Câmpurile de biți ale unui cuvânt

Unele dispozitive păstrează mai multe setări într-un cuvânt pe care îl acceptă doar **întreg**: o scriere care setează un bit le șterge pe celelalte. Aceeași cheie `parts` descrie un astfel de cuvânt pe un registru `uint16`, `uint32` sau `uint64`. Registrul rămâne un număr obișnuit, așa că un cititor care nu cunoaște `parts` îl citește și îl scrie exact ca înainte.

```json
{
  "name": "Control word", "area": "holding", "address": 2001, "type": "uint32", "access": "RW",
  "parts": [
    {"name": "Command", "bit": 0, "bits": 4, "enum": "command", "description": "Play, ready or stop"},
    {"name": "Error acknowledge", "bit": 4},
    {"name": "Enable unit 1", "bit": 21}
  ]
}
```

| Cheie | Tip JSON | Implicit | Semnificație |
|---|---|---|---|
| `name` | șir nevid | | Numele afișat oamenilor |
| `bit` | întreg ≥ 0 | | Cel mai de jos bit al câmpului, 0 = bitul cel mai puțin semnificativ al valorii decodate cu `byte_order` și `word_order` ale registrului (§6) |
| `bits` | întreg ≥ 1 | `1` | Lățimea câmpului |
| `enum` | șir | | Numele unui tabel de traducere (§4.1) pentru valoarea câmpului |
| `description` | șir | | Text liber |

- `bit` + `bits` **MUST NOT** să depășească lățimea registrului (16, 32 sau 64). Câmpurile **MUST NOT** să se suprapună. Sunt permiși biți neacoperiți de niciun câmp: sunt nefolosiți sau rezervați.
- Un câmp de biți nu are `offset`, `length` sau `type`: acestea țin de părțile unui registru `string`, iar cele două feluri nu se amestecă într-un registru.
- O unealtă care cunoaște `parts` **SHOULD** să afișeze fiecare câmp separat. Pentru citire, extrage câmpul din valoarea decodată. Pentru scriere, construiește valoarea **întreagă** din câmpuri (un câmp nesetat de utilizator este trimis ca 0) și scrie toate registrele cuvântului într-o singură cerere (FC16). **MUST NOT** să trimită o scriere care acoperă doar unele câmpuri sau registre.
- `access` este al registrului. Câmpurile de biți doar pentru citire dintr-un registru citibil folosesc în continuare `bit` și `bits` pe registrul însuși (§4.3); `parts` este pentru cuvintele care trebuie scrise întregi.
- Registrele care folosesc acest `parts` nu trec validarea într-un validator mai vechi (`bad-parts`: înainte de această adăugare, `parts` era doar pentru șiruri), dar cititoarele care ignoră `parts` citesc registrul ca înainte. De aceea nu este nevoie de o versiune `mbmap` nouă (§8).

### 4.11 Citiri cu alte coduri de funcție

Unele dispozitive oferă o parte din starea lor curentă numai printr-o funcție care nu citește niciuna dintre cele patru zone (§5), de exemplu un octet de stare citit cu Read Exception Status (FC07). `function_reads` enumeră aceste citiri. Este o cheie de nivel superior, un tablou nevid:

```json
"function_reads": [
  {
    "name": "Controller status",
    "function": 7,
    "fields": [
      {"name": "Alarm", "bit": 0},
      {"name": "Fan speed", "bit": 1, "bits": 2, "enum": {"0": "Stopped", "1": "Low", "2": "High"}}
    ]
  }
]
```

| Cheie | Tip JSON | Implicit | Semnificație |
|---|---|---|---|
| `name` | șir nevid, obligatoriu | | Numele afișat oamenilor |
| `function` | întreg, obligatoriu | | Codul funcției, unul dintre cele din tabelul următor |
| `description` | șir | | Text liber |
| `fields` | tablou nevid de obiecte câmp, obligatoriu | | Valorile de extras din răspuns |

| `function` | Nume | Datele cererii | Răspuns |
|---|---|---|---|
| `7` | Read Exception Status | niciunele | un octet de stare |

Fiecare câmp este o valoare din octetul de stare:

| Cheie | Tip JSON | Implicit | Semnificație |
|---|---|---|---|
| `name` | șir nevid, obligatoriu | | Numele afișat oamenilor |
| `bit` | întreg `0`–`7` | | Cel mai de jos bit al valorii, 0 = cel mai puțin semnificativ. Fără `bit`, valoarea este întregul octet, de la 0 la 255 |
| `bits` | întreg `1`–`8` | `1` | Lățimea valorii. Necesită `bit`, iar `bit` + `bits` **MUST NOT** să depășească 8 |
| `enum` | nume de tabel sau tabel pe loc | | Traduce valoarea într-o etichetă (§4.1) |
| `description` | șir | | Text liber |

- **Lista de funcții este închisă.** O hartă este un set de date scris de altcineva, iar o unealtă o citește fără să ceară confirmare pentru fiecare cerere, în timp ce un cod de funcție pe care o unealtă nu îl înțelege poate modifica sau reporni dispozitivul. De aceea o hartă nu poate numi nicio altă funcție, publică sau definită de utilizator, și nu poate furniza date pentru cerere. O funcție se adaugă în această specificație doar când nu face altceva decât să citească, iar cererea și răspunsul ei sunt definite aici.
- O unealtă **MUST NOT** să trimită o funcție pe care tabelul versiunii sale a acestei specificații nu o enumeră, nici dacă utilizatorul ar confirma-o. Sare peste acea intrare și citește restul hărții.
- Cererea este doar codul funcției. O hartă are cel mult o intrare pentru fiecare funcție.
- Aceste valori sunt doar pentru citire: un câmp nu poate fi scris.
- Un dispozitiv răspunde pe un unit id, nu pe o adresă de registru, deci `address_base` nu se aplică.
- **Nicio valoare:** un răspuns de excepție, lipsa răspunsului, un răspuns care nu este un singur octet de stare sau un dispozitiv ori gateway care nu acceptă funcția nu dau nicio valoare. Nu este o eroare în hartă, iar registrele se citesc ca de obicei. Modbus definește FC07 pentru linii seriale, așa că un gateway Modbus TCP o poate refuza.
- Semnificația fiecărui bit al octetului FC07 depinde de dispozitiv.
- `function_reads` adaugă valori și nu schimbă nimic altceva, așa că un cititor care îl ignoră se comportă ca înainte și nu este nevoie de o versiune `mbmap` nouă (§8).

## 5. Zone și adrese

| `area` | Unitate | Citire | Scriere | `access` permis |
|---|---|---|---|---|
| `coil` | bit | FC01 | FC05 / FC15 | `R`, `W`, `RW` |
| `discrete` | bit | FC02 | — | `R` |
| `input` | registru de 16 biți | FC04 | — | `R` |
| `holding` | registru de 16 biți | FC03 | FC06 / FC16 | `R`, `W`, `RW` |

Cu `address_base` `0`, `address` este adresa trimisă pe linie (0–65535). Cu `address_base` `1`, adresa de pe linie este `address − 1` (1–65536), ca în manualele care numerotează registrele de la 1.

Notația „Modicon” cu 5 și 6 cifre (`40001`, `300010`) **nu** este validă în `address`. Se scrie ca zonă plus număr: `40001` este `"area": "holding"`, `"address": 1`, cu `"address_base": 1`.

## 6. Tipuri, ordinea octeților și ordinea cuvintelor

| `type` | Registre | Note |
|---|---|---|
| `bool` | — | În `coil`/`discrete`: un bit. În `input`/`holding`: un bit al unui registru, deci `bit` este obligatoriu |
| `int16`, `uint16` | 1 | |
| `int32`, `uint32`, `float32` | 2 | Numerele în virgulă mobilă sunt IEEE 754 |
| `int64`, `uint64`, `float64` | 4 | |
| `string` | `length` | 2 caractere ASCII pe registru. La citire se elimină caracterele NUL și spațiile de la final |

Două setări independente spun cum sosesc octeții unei valori:

- **`byte_order`**, în interiorul fiecărui registru de 16 biți: `"big"` trimite întâi octetul superior (standardul Modbus), `"little"` întâi octetul inferior.
- **`word_order`**, între registrele unei valori pe 32 sau 64 de biți: `"big"` pune primul cel mai semnificativ registru (la adresa cea mai mică), `"little"` cel mai puțin semnificativ.

Cheile de nivel superior stabilesc valorile implicite ale fișierului; `byte_order` și `word_order` ale unui registru le înlocuiesc, fiecare separat (un registru care setează doar `"word_order": "little"` păstrează ordinea octeților din fișier).

| Tip | `byte_order` | `word_order` |
|---|---|---|
| `bool` | nefolosit | nefolosit |
| `int16`, `uint16` | inversează cei doi octeți ai registrului | nefolosit (un registru) |
| `int32`, `uint32`, `float32` | inversează cei doi octeți ai fiecărui registru | care dintre cele 2 registre este cuvântul superior |
| `int64`, `uint64`, `float64` | inversează cei doi octeți ai fiecărui registru | `"little"` inversează cele 4 registre ca întreg |
| `string` | `"big"`: primul octet primit este primul caracter; `"little"`: al doilea octet primit este primul caracter | nefolosit (registrele se citesc în ordinea adreselor) |

Pentru valorile pe 64 de biți, ordinea little a cuvintelor inversează întreaga secvență de patru registre; nu inversează separat două jumătăți de 32 de biți.

Ordinea pe linie a valorii pe 32 de biți `0x0A0B0C0D`:

| `byte_order` | `word_order` | Octeți pe linie | Nume uzual |
|---|---|---|---|
| `big` | `big` | `0A 0B 0C 0D` | standard Modbus |
| `big` | `little` | `0C 0D 0A 0B` | "word swap", folosit de multe contoare și PLC-uri |
| `little` | `big` | `0B 0A 0D 0C` | "byte swap" (rar) |
| `little` | `little` | `0D 0C 0B 0A` | little-endian |

## 7. Validare

Cititoarele **SHOULD** să raporteze fiecare problemă cu unul dintre codurile de mai jos și un [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) către valoare (`/registers/3/address`, `/enums/relay`), pentru ca uneltele să fie de acord asupra a ceea ce este greșit. Problemele care privesc tot fișierul nu au pointer. O **eroare** face fișierul invalid. Un **avertisment** este raportat, dar fișierul poate fi folosit.

| Cod | Gravitate | Când |
|---|---|---|
| `not-utf8` | eroare | Fișierul nu este UTF-8 valid |
| `not-json` | eroare | Fișierul nu este un singur obiect JSON valid sau repetă o cheie într-un obiect. Raportat pentru tot fișierul: parserele plasează erorile de sintaxă în locuri diferite, așa că poziția apare în mesaj |
| `bad-json-type` | eroare | O cheie cunoscută are tipul JSON greșit (un șir unde se așteaptă un număr, `null`, …) |
| `missing-key` | eroare | Lipsește `mbmap`, `vendor`, `model` sau `registers` (pentru tot fișierul) ori unui registru îi lipsește `name`, `area`, `address` sau `type`, sau acesta este gol (pe registru) |
| `bad-meta-value` | eroare | O cheie de nivel superior are o valoare în afara mulțimii sau intervalului permis, inclusiv `mbmap` diferit de `2` |
| `bad-area` | eroare | `area` necunoscută sau nescrisă cu litere mici |
| `bad-type` | eroare | `type` necunoscut sau nescris cu litere mici |
| `type-area` | eroare | Un alt tip decât `bool` în `coil` sau `discrete` |
| `bad-address` | eroare | `address` nu este un întreg |
| `address-range` | eroare | Adresa este sub `address_base` sau valoarea trece de adresa 65535 |
| `missing-bit` | eroare | `bool` în `input`/`holding` fără `bit` |
| `bad-bit` | eroare | `bit` în afara `0`–`15` |
| `missing-length` | eroare | `string` fără `length` |
| `bad-length` | eroare | `length` nu este un întreg ≥ 1 |
| `bad-access` | eroare | `access` necunoscut (sau nescris cu majuscule) ori nepermis pentru `area` |
| `bad-byte-order` | eroare | `byte_order` sau `word_order` al unui registru nu este `"big"` sau `"little"` |
| `bad-enum` | eroare | Un tabel enum (§2.2) are o cheie neîntreagă, o etichetă goală, o valoare repetată sau nicio intrare ori un nume din `enums` nu este `a`–`z`, `0`–`9`, `_` |
| `bad-sentinel` | eroare | `sentinels` numește un tip neacceptat ori un tabel este invalid (§2.2) sau are o valoare care nu încape în tip |
| `bad-bits` | eroare | `bits` nu este un întreg de la 1 la 16, este folosit pe alt tip decât `uint16` sau în afara `input`/`holding`, nu are `bit` ori `bit` + `bits` depășește 16 |
| `unknown-enum` | eroare | `enum` numește un tabel pe care `enums` nu îl definește |
| `bad-write-limit` | eroare | `write_min` este mai mare decât `write_max` |
| `bad-reference` | eroare | `reference` nu este o valoare brută validă pentru `type` al registrului (nu e întreg, în afara domeniului tipului, mai lată decât câmpul de biți, nu e booleană pentru `bool`, nu e un număr finit pentru float, mai lungă decât șirul) ori este pusă pe un registru care nu poate fi citit |
| `unknown-scale-factor` | eroare | `scale_factor` nu numește niciun registru din fișier (registrele cu erori nu contează) |
| `bad-scale-factor` | eroare | `scale_factor` este pus pe un `bool` sau `string` ori numește un registru care nu este un întreg complet (float, `bool`, `string` sau câmp de biți) sau care are el însuși un `scale_factor` |
| `bad-version` | eroare | `firmware_min` sau `firmware_max`, în fișier sau într-un registru, nu este un șir de versiune (§3.2) |
| `bad-firmware-range` | eroare | `firmware_min` este ulterioară lui `firmware_max`, în fișier sau într-un registru |
| `bad-source` | eroare | Un element din `sources` nu este un obiect cu `title` nevid ori are `version`, `date`, `url`, `note`, `accessed` sau `sha256` într-o formă greșită |
| `bad-role` | eroare | `role` nu este `"model"`, `"firmware"` sau `"serial"`, este pus pe un registru care nu poate fi citit ori `"model"` sau `"serial"` este folosit de mai multe ori |
| `bad-identify` | eroare | `identify` este invalid (§4.8): `function` nu este `17` sau `43`, `fields` este gol ori un câmp nu are `name`, are un `role` necunoscut sau repetat pentru `"model"` sau `"serial"` ori încalcă regulile funcției sale (FC17: `offset` lipsă sau negativ, `type` lipsă sau necunoscut, `string` fără `length`, un `enum` care nu numește un tabel sau nu este un tabel valid, un `object`; FC43: `object` lipsă sau în afara 0–255, un `offset`, `type`, `length` sau `enum`) |
| `bad-parts` | eroare | `parts` este gol, este pus pe un registru care nu este nici `string` cu `length` valid, nici `uint16`, `uint32` sau `uint64`, ori are o parte fără `name` sau `offset`, cu `offset` negativ, cu `type` necunoscut sau `bool`, o parte `string` fără `length`, o parte care depășește blocul sau părți suprapuse. Pe un registru `uint16`, `uint32` sau `uint64` părțile sunt câmpuri de biți și este o parte fără `bit`, cu `bit` negativ, cu `bits` sub 1, cu `offset`, `length` sau `type`, un câmp dincolo de lățimea registrului sau câmpuri suprapuse; un `enum` care nu numește un tabel este `unknown-enum` (§4.10) |
| `bad-function-read` | eroare | `function_reads` este invalid (§4.11): este gol ori o intrare nu este obiect, nu are `name`, are o `function` care nu este în tabelul din §4.11 sau folosită de două ori, are un `request` sau nu are `fields`; ori un câmp nu este obiect, nu are `name`, are un `bit` în afara `0`–`7`, `bits` fără `bit` sau dincolo de cei 8 biți ai octetului ori un `enum` care nu numește un tabel sau nu este un tabel valid; ori o `description` nu este șir |
| `no-rows` | avertisment | `registers` este gol |
| `duplicate-name` | avertisment | Un `name` este folosit de mai multe ori de registre ale căror intervale de firmware se suprapun (§3.2) |
| `model-list` | avertisment | `model` enumeră dispozitive separate prin " / "; dați numele familiei și enumerați dispozitivele în `models` (§3.2) |
| `overlap` | avertisment | O valoare începe în interiorul registrelor altei valori din aceeași zonă, ceea ce de obicei indică o adresă sau un tip greșit. Registrele care încep la aceeași adresă sunt citiri alternative ale acelorași date (de ex. un cod citit ca număr și ca text) și nu contează niciodată ca suprapunere; nici biții și câmpurile de biți ale unui registru (`bool` + `bit`, `uint16` + `bit` + `bits`), nici registrele ale căror intervale de firmware nu se suprapun |
| `firmware-outside-map` | avertisment | Intervalul de firmware al unui registru nu are versiuni comune cu cel al fișierului, deci nu se aplică niciodată |
| `bad-read` | eroare | `read_group` este un șir gol |
| `unknown-key` | avertisment | Un registru are o cheie care nu este în această specificație și nu începe cu `x_` |
| `unused-write-limit` | avertisment | `write_min` sau `write_max` este pus pe un registru unde nu are efect (`bool`, `string` sau `access` `"R"`) |
| `unused-bit` | avertisment | `bit` este pus pe un registru unde nu are efect (orice tip în afară de `bool`, cu excepția cazului în care pe un `uint16` este pus și `bits`) |

Un registru cu o eroare în `name`, `area`, `address` sau `type` nu este verificat mai departe. Un registru cu orice eroare este omis din verificarea `overlap`.

[JSON Schema](schema/mbmap-2.schema.json) verifică structura, tipurile JSON și intervalele valorilor; regulile care leagă mai multe valori (`unknown-enum`, factorii de scară, `overlap`, `address-range`, `bad-reference` în raport cu tipul, cheile duplicate) necesită cod. Dosarul [`tests/`](tests/) conține fișiere de probă cu diagnosticele pe care fiecare trebuie să le producă, pentru ca orice implementare să se poată verifica cu ele.

## 8. Compatibilitate și versiuni

- Cititoarele **MUST** să ignore cheile pe care nu le cunosc, la nivel superior și în registre. Astfel, fișierele mai noi se deschid în cititoarele mai vechi.
- Cheile specifice unui producător sau unei unelte **SHOULD** începe cu `x_` (`"x_modbench_icon"`, `"x_alarm_high"`), ca să nu intre niciodată în conflict cu versiunile viitoare ale acestei specificații. Valorile lor **MAY** fi de orice tip JSON.
- `mbmap` este versiunea **majoră**. Un cititor **MUST** să refuze un fișier al cărui `mbmap` nu îl acceptă și **SHOULD** să spună ce versiune a găsit.
- Cheile opționale noi pe care cititoarele mai vechi le pot ignora fără risc se adaugă fără a schimba `mbmap`. O cheie a cărei semnificație un cititor mai vechi ar înțelege-o greșit dacă ar ignora-o necesită o versiune majoră nouă.
- Fișierul schemei este numit după versiunea majoră (`mbmap-2.schema.json`) și în cadrul ei primește doar chei opționale.

## 9. Verificarea unei hărți față de dispozitivul conectat

O unealtă care citește de la dispozitivul conectat registrele de identitate (§4.7) sau răspunsul de identitate descris de `identify` (§4.8) **SHOULD** să le compare cu harta, pentru ca utilizatorul să nu aibă încredere în valorile unei hărți scrise pentru alt model sau alt firmware. Poate, de asemenea, să permită utilizatorului să indice manual modelul sau firmware-ul când dispozitivul nu le raportează.

Fiecare verificare are unul din trei rezultate:

| Rezultat | Model | Firmware |
|---|---|---|
| **potrivire** | Modelul dispozitivului, comparat fără a ține cont de majuscule și de spațiile din jur, este unul din `models` (sau `model`) | Versiunea dispozitivului este în `firmware_min` … `firmware_max` |
| **nepotrivire** | Nu este | Este în afara intervalului |
| **necunoscut** | Harta nu are registru `"model"`, acesta nu a putut fi citit sau nu a dat nicio valoare | Harta nu are registru `"firmware"`, acesta nu a putut fi citit, nu s-a găsit în el niciun șir de versiune sau harta nu declară un interval |

Ce face o unealtă în fiecare caz:

- **potrivire**: nimic de raportat; unealta **MAY** să arate că dispozitivul a fost recunoscut.
- **nepotrivire**: unealta **SHOULD** să avertizeze clar, spunând ce așteaptă harta și ce a raportat dispozitivul, și **SHOULD** să ceară confirmare înainte de prima scriere în dispozitiv. **MUST NOT** să se oprească din citit din acest motiv: citirea este inofensivă, iar utilizatorul poate ști mai bine (un dispozitiv sub altă marcă, un firmware mai nou care a păstrat aceleași registre).
- **necunoscut**: nu este o problemă. Majoritatea dispozitivelor nu raportează niciun model sau firmware, iar majoritatea hărților se aplică oricărui firmware. Unealta **MUST NOT** să îl trateze ca pe o nepotrivire și **MAY** să menționeze că harta declară un interval de firmware care nu a putut fi verificat.

Registre cu propriul interval de firmware (§3.2):

- Când firmware-ul este **cunoscut**, o unealtă **SHOULD** să folosească doar registrele al căror interval îl include: celelalte nu există pe acest dispozitiv, iar un nume de registru comun mai multor intervale indică atunci un singur registru.
- Când firmware-ul este **necunoscut**, o unealtă **SHOULD** să citească fiecare registru și **SHOULD** să arate care depind de firmware (de ex. „firmware 2.1 și mai nou”) și **MAY** să îl lase pe utilizator să aleagă versiunea.

O hartă fără `models`, `firmware_min`, `firmware_max` și registre de identitate nu este verificată față de nimic, ceea ce este corect pentru o hartă care se aplică tuturor dispozitivelor modelului ei.

## 10. Fișiere mai vechi

Versiunea 1 a formatului, bazată pe CSV, este depreciată. Cititoarele noi nu trebuie să o accepte; fișierele în acel format se pot converti cu [`tools/migrate/migrate.py`](tools/migrate/migrate.py) (vezi [legacy/v1](https://github.com/nobrega8/mbmap-library/tree/legacy/legacy/v1)).
