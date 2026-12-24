# `.mbmap` — Modbus Map-formaat, weergawe 2

'n `.mbmap.json`-lêer beskryf die Modbus-registerkaart van een toestelmodel: wie dit maak, hoe om daarmee te praat en wat elke register beteken. Dit is 'n JSON-dokument, sodat enige programmeertaal dit met sy standaard JSON-ontleder kan lees, en 'n [JSON Schema](schema/mbmap-2.schema.json) beskryf sy struktuur.

Die sleutelwoorde **MUST** (moet), **SHOULD** (behoort) en **MAY** (mag) word gebruik soos in [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119).

## 1. Voorbeeld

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

'n Volledige voorbeeld is in [examples/example-corp/em-100.mbmap.json](examples/example-corp/em-100.mbmap.json).

## 2. Lêer

- 'n Kaart is een JSON-objek ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)), as UTF-8 geënkodeer. Lesers **MUST** 'n voorafgaande BOM aanvaar en ignoreer. Skrywers **SHOULD NOT** een skryf nie.
- Die lêernaam eindig op `.mbmap.json`.
- 'n Kaart in 'n ander taal as Engels het die taalmerker voor die lêernaam, in kleinletters: ISO 639-1 plus, wanneer die dialek saak maak, die ISO 3166-1-streek (`pt-br-st9250r.mbmap.json` vir die Engelse `st9250r.mbmap.json`). Slegs vrye teks word vertaal; elke sleutel en waarde wat 'n nutsprogram lees, bly dieselfde. Sien [CONTRIBUTING.md](CONTRIBUTING.md#maps-in-other-languages).
- 'n Objek **MUST NOT** 'n sleutel herhaal nie. JSON-ontleders hanteer duplikaatsleutels verskillend, daarom is 'n lêer met een ongeldig.
- Stringe word gebruik soos geskryf: niks word afgesny nie, en opsommingswaardes is hooflettergevoelig (`"holding"`, nie `"Holding"` nie).
- JSON `null` is vir geen sleutel 'n geldige waarde nie; laat eerder die sleutel weg.
- JSON het geen kommentaar nie. Notas oor die hele lêer gaan in `notes`, 'n nota oor een register in sy `comment`. Albei is vrye teks wat nutsgoed **MAY** wys en **MUST NOT** vertolk.
- Skrywers **SHOULD** die uitleg van §1 gebruik: inkeping van twee spasies, en een reël per register en per `enums`-/`sentinels`-tabel, sodat 'n verandering aan een register 'n verskil van een reël is.
- `$schema` is opsioneel en wys redigeerders na die JSON Schema. Lesers **MUST** dit ignoreer.

### 2.1 Heelgetalle

Waar 'n waarde 'n **heelgetal** is, **MAY** dit as 'n JSON-heelgetal (`1040`) geskryf word, of as 'n string met 'n desimale heelgetal of `0x`-heks (`"0x0410"`). Stringe behou die heksskryfwyse wat handleidings vir adresse en identifiseerders gebruik, en dra 64-bis-waardes wat nie elke JSON-ontleder presies as getalle lees nie (groter as 2^53). Die sleutels van `enums`- en `sentinels`-tabelle is altyd stringe, in dieselfde twee vorme.

### 2.2 Tabelle

'n **Tabel** koppel rou waardes aan etikette: 'n objek waarvan die sleutels heelgetalle as stringe is (§2.1) en die waardes nie-leë etikette, bv. `{"0": "Stopped", "1": "Idle", "0xFFFF": "Unimplemented"}`. 'n Tabel het ten minste een inskrywing, en twee sleutels **MUST NOT** vir dieselfde waarde staan nie (`"1"` en `"0x1"`).

## 3. Boonste-vlak sleutels

`mbmap`, `vendor`, `model` en `registers` is verpligtend. Elke ander sleutel is opsioneel; wanneer dit ontbreek, geld die verstek.

| Sleutel | JSON-tipe | Verstek | Betekenis |
|---|---|---|---|
| `mbmap` | heelgetal `2` | | Formaatweergawe (§3.1, §8) |
| `vendor` | nie-leë string | | Vervaardiger |
| `model` | nie-leë string | | Model of modelfamilie, soos aan mense gewys |
| `models` | skikking van nie-leë stringe | `[model]` | Elke modelnaam of -kode waarvoor die kaart geld (§3.2) |
| `vendor_website` | string: 'n domein of 'n `http(s)://`-URL | | Vervaardiger se webwerf, bv. `se.com` of `https://www.se.com` |
| `description` | string | | Kort beskrywing |
| `revision` | heelgetal ≥ 1 | | Hersiening van die kaart se inhoud (§3.1) |
| `revised` | string `YYYY-MM-DD` | | Datum van daardie hersiening |
| `firmware` | string | | Vrye teks oor die fermware waarvoor die kaart geld |
| `firmware_min` | weergawestring (§3.2) | | Oudste fermware waarvoor die kaart geld |
| `firmware_max` | weergawestring (§3.2) | | Nuutste fermware waarvoor die kaart geld |
| `source` | string | | Vryeteksopsomming van waar die kaart vandaan kom |
| `sources` | skikking van bronobjekte | | Dokumente waaruit die kaart gebou of waarteen dit nagegaan is (§3.3) |
| `notes` | skikking van stringe | | Vrye notas oor die lêer |
| `protocol` | `"tcp"`, `"rtu"`, `"tcp+rtu"` | `"tcp+rtu"` | Vervoere wat die toestel ondersteun |
| `unit_id` | heelgetal `0`–`255` | `1` | Verstek unit / slave id |
| `port` | heelgetal `1`–`65535` | `502` | Verstek TCP-poort |
| `baudrate` | heelgetal | `9600` | Verstek RTU-baudtempo |
| `parity` | `"N"`, `"E"`, `"O"` | `"E"` | Verstek RTU-pariteit |
| `databits` | `7`, `8` | `8` | Verstek RTU-databisse |
| `stopbits` | `1`, `2` | `1` | Verstek RTU-stopbisse |
| `byte_order` | `"big"`, `"little"` | `"big"` | Verstek greepvolgorde binne elke register (§6) |
| `word_order` | `"big"`, `"little"` | `"big"` | Verstek volgorde van die registers van 'n multiregisterwaarde (§6) |
| `address_base` | `0`, `1` | `0` | Of `address` vanaf 0 of vanaf 1 tel (§5) |
| `max_read_registers` | heelgetal `1`–`125` | `125` | Grootste blok wat die toestel per lees aanvaar (FC03/04) |
| `max_read_bits` | heelgetal `1`–`2000` | `2000` | Grootste blok wat die toestel per lees aanvaar (FC01/02) |
| `enums` | objek: naam → tabel | | Benoemde vertaaltabelle (§4.1). Name gebruik `a`–`z`, `0`–`9` en `_` |
| `sentinels` | objek: tipe → tabel | | Gereserveerde rou waardes per heelgetaltipe (§4.2) |
| `identify` | objek | | Hoe om die toestelidentiteit met Report Slave ID (FC17) of Read Device Identification (FC43) te lees (§4.8) |
| `function_reads` | skikking van funksieleesobjekte | | Leeswerk met 'n funksiekode buite die vier datagebiede (§4.11) |
| `registers` | skikking van registerobjekte | | Die registers (§4) |

Verbindingswaardes is **verstekke**: die gebruiker kan hulle steeds verander wanneer hy koppel.

### 3.1 Formaatweergawe en kaarthersiening

Twee getalle beskryf 'n kaart, en hulle verander om verskillende redes:

- **`mbmap`, die formaatweergawe**, sê watter weergawe van hierdie spesifikasie die lêer volg, sodat 'n leser weet of dit die lêer kan lees (§8). Dit is dieselfde vir elke kaart wat volgens hierdie spesifikasie geskryf is en verander slegs wanneer die formaat verander.
- **`revision`, die kaarthersiening**, sê watter uitgawe van die kaart se inhoud die lêer is. Dit begin by `1` en **SHOULD** met een toeneem met elke gepubliseerde verandering wat raak hoe 'n toestel gelees of geskryf word: 'n register, 'n verbindingsverstek, 'n tabel, 'n fermwarebereik of 'n model. Dit **MAY** dieselfde bly vir veranderinge aan slegs vrye teks (`description`, `notes`, `comment`, `source`). `revised` gee die datum van daardie verandering.

'n Nutsprogram met twee kopieë van dieselfde kaart (dieselfde `vendor` en `model`) **SHOULD** die hoër `revision` as die nuwer een beskou, en **MAY** die nuwer een aan die gebruiker aanbied. 'n Kaart sonder `revision` kan nie so vergelyk word nie. Die hersiening is nie die toestel se fermwareweergawe nie: fermware hoort by §3.2.

### 3.2 Modelle en fermware

'n Kaart geld vir die modelle in `models`, of slegs vir `model` wanneer `models` ontbreek. `model` is die naam wat aan mense gewys word: een toestel, of die familie- of reeksnaam wanneer die kaart verskeie dek (`"PM5100 and PM5300 series"`), nie 'n lys toestelle nie. `models` lys elke naam of kode wat 'n toestel kan rapporteer, sodat 'n nutsprogram dit met die gekoppelde toestel kan vergelyk (§9):

```json
"model": "PM5100 and PM5300 series",
"models": ["PM5110", "PM5111", "PM5310", "PM5320", "PM5330"]
```

`firmware_min` en `firmware_max` sê vir watter fermwareweergawes die kaart geld. Albei is opsioneel: sonder hulle geld die kaart vir elke fermware, wat ook die regte keuse is wanneer die weergawe onbekend is. `firmware` bly beskikbaar vir enigiets wat 'n bereik nie kan sê nie ("2.x, behalwe 2.3 beta").

'n **Weergawestring** is een of meer heelgetalle geskei deur punte: `"2"`, `"2.1"`, `"1.02.7"`. Komponente word van links af as getalle vergelyk (`"1.10"` is nuwer as `"1.9"`, en `"1.02"` is dieselfde as `"1.2"`), skryf weergawes dus soos die toestel hulle rapporteer. 'n Grens dek elke weergawe wat daarmee begin:

- `firmware_min` `"2.1"` sluit `2.1`, `2.1.4` en `3.0` in, maar nie `2.0.9` nie;
- `firmware_max` `"2"` sluit elke `2.x` en `2.x.y` in, maar nie `3.0` nie; `firmware_max` `"2.3"` sluit `2.3.7` in maar nie `2.4` nie.

`"firmware_min": "1", "firmware_max": "2"` lees dus as "fermware 1.x en 2.x". `firmware_min` **MUST NOT** ná `firmware_max` kom nie.

**Registers wat van die fermware afhang.** 'n Register kan sy eie `firmware_min` en `firmware_max` dra, met dieselfde betekenis, wanneer dit slegs in sommige fermwareweergawes bestaan. Dit hou een lêer vir fermwarehersienings wat in 'n paar registers verskil. 'n Register daarsonder geld oral waar die kaart geld. Twee registers mag 'n `name` (en 'n adres) deel wanneer hul fermwarebereike nie oorvleuel nie: die nutsprogram gebruik die een wat by die toestel pas.

Voorbeeld: fermware 2.1 het die energieteller geskuif en 'n drywingsfaktorregister bygevoeg:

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

Wanneer die verskille groot is (die meeste adresse verander, of die verbindingsinstellings), is aparte lêers duideliker: een kaart per fermwarebereik, elk met sy eie `firmware_min` en `firmware_max`.

### 3.3 Bronne

`sources` teken die dokumente aan waaruit 'n kaart gebou of waarteen dit nagegaan is, sodat 'n leser hulle kan vind en kan sien watter uitgawe gebruik is. Elke item is 'n objek:

| Sleutel | JSON-tipe | Betekenis |
|---|---|---|
| `title` | nie-leë string, verpligtend | Dokumenttitel, bv. `"EM530/EM540 Modbus communication protocol"` |
| `version` | string | Uitgawe of hersiening van die dokument, soos daarop gedruk |
| `date` | string `YYYY`, `YYYY-MM` of `YYYY-MM-DD` | Publikasiedatum van daardie uitgawe |
| `url` | `http(s)://`-URL | Waar die dokument gevind kan word |
| `note` | string | Watter deel gebruik is, of hoe die kaart nagegaan is (bv. `"tables 4.1-4.24"`, `"tested on a device with firmware 2.1"`) |
| `accessed` | string `YYYY-MM-DD` | Wanneer die dokument afgelaai of gelees is, omdat 'n dokument by dieselfde URL sonder 'n nuwe weergawe kan verander |
| `sha256` | string van 64 heksyfers | SHA-256 van die lêer wat gebruik is, sodat 'n leser kan sien of die dokument by `url` steeds dieselfde een is |

```json
"sources": [
  {"title": "EM530/EM540 Modbus communication protocol", "version": "1.3", "date": "2024-02-13", "url": "https://www.gavazziautomation.com/...", "note": "tables 4.1-4.24", "accessed": "2026-11-14", "sha256": "9f2b…"}
]
```

`sha256` word hierbo verkort gewys; in 'n lêer is dit al 64 heksyfers. 'n Nutsprogram **MAY** dit met die afgelaaide dokument vergelyk en waarsku wanneer hulle verskil: die dokument is opgedateer, en die kaart moet dalk weer nagegaan word.

`source` bly 'n vryeteksopsomming van een reël vir mense en vir kaarte waarvan die bronne nie in hierdie detail bekend is nie. 'n Kaart **MAY** albei hê.

## 4. Registers

Elke item van `registers` is 'n objek. `name`, `area`, `address` en `type` is verpligtend; elke ander sleutel is opsioneel, en die verstek geld wanneer dit ontbreek.

| Sleutel | JSON-tipe | Verstek | Betekenis |
|---|---|---|---|
| `name` | nie-leë string | | Veranderlikenaam. **SHOULD** uniek in die lêer wees |
| `group` | string | | Vrye groepering vir vertoon (bv. `Measurements`) |
| `area` | `"coil"`, `"discrete"`, `"input"`, `"holding"` | | Modbus-datagebied (§5) |
| `address` | heelgetal (§2.1) | | Eerste register- / bisadres (§5) |
| `type` | sien §6 | | Datatipe |
| `length` | heelgetal ≥ 1 | | Aantal registers. Verpligtend vir `string`, andersins geïgnoreer |
| `bit` | heelgetal `0`–`15` | | Vir `bool` in `input`/`holding`: watter bis van die register, 0 = minste beduidend. Vir 'n `uint16`-bisveld: sy laagste bis |
| `bits` | heelgetal `1`–`16` | | Vir `uint16` in `input`/`holding`: breedte van 'n bisveld wat by `bit` begin (§4.3) |
| `scale` | getal | `1` | Vermenigvuldiger |
| `scale_factor` | string: 'n register se `name` | | Register wie se heelgetalwaarde 'n eksponent van tien vir hierdie een is (§4.4) |
| `offset` | getal | `0` | Ná skalering bygetel |
| `unit` | string | | Ingenieurseenheid (`V`, `kWh`, `°C`…) |
| `access` | `"R"`, `"W"`, `"RW"` | `"R"` | Toegelate bewerkings |
| `byte_order` | `"big"`, `"little"` | lêer se `byte_order` | Oorskryf die lêer se verstek vir hierdie register (§6) |
| `word_order` | `"big"`, `"little"` | lêer se `word_order` | Oorskryf die lêer se verstek vir hierdie register (§6) |
| `write_min` | getal | | Kleinste waarde wat by skryf aanvaar word, in ingenieurseenhede (§4.5) |
| `write_max` | getal | | Grootste waarde wat by skryf aanvaar word, in ingenieurseenhede (§4.5) |
| `enum` | string ('n naam in `enums`) of tabel | | Etikette vir heelgetal- of bool-waardes (§4.1) |
| `reference` | sien §4.6 | | Rou waarde wat hierdie register op 'n gesonde toestel behoort te bevat |
| `firmware_min` | weergawestring (§3.2) | | Oudste fermware wat hierdie register het |
| `firmware_max` | weergawestring (§3.2) | | Nuutste fermware wat hierdie register het |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Hierdie register identifiseer die toestel (§4.7) |
| `read_alone` | boolean | `false` | Die register word in 'n versoek van sy eie gelees (§4.9) |
| `read_group` | nie-leë string | | Die register word slegs saam met registers van dieselfde groep gelees (§4.9) |
| `parts` | skikking van objekte | | Benoem die waardes binne 'n blokregister, of die bisvelde van 'n woordregister, sodat 'n nutsprogram hulle een vir een kan wys en wysig (§4.10) |
| `description` | string | | Vrye teks |
| `comment` | string | | Vrye nota oor die register, vir mense wat die kaart wysig |

Ingenieurswaarde = rou × 10^`scale_factor` × `scale` + `offset` (sonder 'n `scale_factor`: rou × `scale` + `offset`). By skryf pas 'n nutsprogram die omgekeerde toe en rond vir heelgetaltipes tot die naaste heelgetal af.

### 4.1 Vertaaltabelle

Baie registers bevat 'n getal wat vir 'n toestand staan: `0` is gestop, `1` is ledig, `2` is besig om te begin, ensovoorts. `enum` maak van daardie getalle etikette. Dit is óf:

- **'n tabel** wat in die register geskryf is: `"enum": {"0": "Stopped", "1": "Idle", "2": "Starting"}`;
- **die naam van 'n tabel** in die boonste-vlak `enums`, sodat dieselfde lys een keer geskryf word vir elke register wat dit gebruik:

```json
"enums": {
  "run_state": {"0": "Stopped", "1": "Idle", "2": "Starting", "3": "Running", "4": "Fault"}
},
"registers": [
  {"name": "Pump 1 state", "area": "holding", "address": 100, "type": "uint16", "enum": "run_state"},
  {"name": "Pump 2 state", "area": "holding", "address": 101, "type": "uint16", "enum": "run_state"}
]
```

Waardes word met die **rou** waarde vergelyk, voor `scale` en `offset`. 'n Waarde wat nie in die tabel is nie, word as 'n gewone getal gewys. Nutsgoed **SHOULD** die etikette aanbied wanneer daar geskryf word.

### 4.2 Wagwaardes (sentinels)

Sommige toestelle antwoord met 'n gereserveerde rou waarde in plaas van 'n lesing: een waarde beteken "nie geïmplementeer nie", 'n ander "bo bereik", 'n ander "sensorfout". `sentinels` verklaar hulle vir elke register van een tipe:

```json
"sentinels": {
  "uint16": {"0xFFFF": "Unimplemented", "0xFFFE": "Over range", "0xFFFD": "Under range"},
  "int16": {"0x7FFF": "Unimplemented", "0x7FFE": "Over range", "0x7FFD": "Under range"},
  "uint32": {"0xFFFFFFFF": "Unimplemented"}
}
```

- Die sleutels van `sentinels` is `int16`, `uint16`, `int32`, `uint32`, `int64`, `uint64`. 'n Tabel geld vir elke register van daardie tipe.
- Waardes **MUST** in die tipe pas, en word met die **rou** waarde vergelyk, voor `scale` en `offset`.
- Wanneer 'n lesing pas, **SHOULD** nutsgoed die etiket in plaas van 'n getal wys en **SHOULD NOT** dit as 'n meting behandel nie (in grafieke, perke of gemiddeldes).
- 'n `enum`-etiket vir dieselfde rou waarde geniet voorrang bo die sentinel.

### 4.3 Bisvelde

Sommige toestelle pak verskeie klein waardes in een register, byvoorbeeld vier alarmkodes van 4 bisse. 'n `uint16`-register met `bit` en `bits` lees een daarvan: rou waarde = (register >> `bit`) & (2^`bits` − 1). `bit` + `bits` **MUST NOT** 16 oorskry nie.

```json
{"name": "Alarm A", "area": "holding", "address": 100, "type": "uint16", "bit": 12, "bits": 4, "enum": "alarm_condition"},
{"name": "Alarm B", "area": "holding", "address": 100, "type": "uint16", "bit": 8, "bits": 4, "enum": "alarm_condition"}
```

Registers wat verskillende velde van dieselfde register lees, oorvleuel nie. Om 'n veld te skryf **SHOULD** die register gelees, slegs die veld se bisse verander en dit teruggeskryf word.

### 4.4 Skaalfaktore

Sommige toestelle, veral SunSpec-omsetters en -meters, stuur 'n aparte eksponentregister vir 'n waarde in plaas van 'n vaste skaal: die waarde is rou × 10^eksponent, en die eksponent kan met die toestel se bereik verander. `scale_factor` noem daardie eksponentregister:

```json
{"name": "AC power", "area": "holding", "address": 40083, "type": "int16", "unit": "W", "scale_factor": "W_SF"},
{"name": "W_SF", "area": "holding", "address": 40084, "type": "int16"}
```

- Die genoemde register **MUST** 'n register van dieselfde lêer wees met 'n heelgetaltipe (`int16` … `uint64`) en sonder `bits`, en **MUST NOT** self 'n `scale_factor` hê nie. As verskeie registers die naam deel, tel die eerste een.
- Slegs numeriese tipes kan 'n `scale_factor` hê (nie `bool` of `string` nie).
- 'n Nutsprogram lees die eksponentregister saam met die waarde, ook wanneer die gebruiker gekies het om dit nie te wys nie. As die eksponent nie gelees kan word nie, of 'n sentinel is (§4.2, bv. SunSpec se `-32768` = nie geïmplementeer nie), is die waarde nie beskikbaar nie.
- By skryf lees 'n nutsprogram eers die eksponent en pas die omgekeerde toe.

### 4.5 Skryfperke

`write_min` en `write_max` verklaar watter waardes 'n register by skryf aanvaar, sodat 'n nutsprogram 'n slegte waarde kan verwerp voordat dit die toestel bereik.

- Albei is getalle in **ingenieurseenhede**: die waarde wat die gebruiker sien, ná `scale_factor`, `scale` en `offset` toegepas is. 'n Perk van `0.5` op 'n register met `scale` `0.1` beteken 'n rou waarde van 5.
- Enigeen mag weggelaat word: 'n ontbrekende perk laat daardie kant oop. As albei ontbreek, het 'n register geen verklaarde perk nie (die toestel besluit).
- `write_min` **MUST NOT** groter as `write_max` wees nie. Die perke is insluitend.
- 'n Nutsprogram **MUST NOT** 'n skryfopdrag stuur wie se ingenieurswaarde onder `write_min` of bo `write_max` is nie, en **SHOULD** die gebruiker sê watter perk oorskry is.
- Hulle geld vir die waarde wat die gebruiker vra, voordat dit na 'n rou waarde omgeskakel en afgerond word. 'n Waarde binne die perke wat steeds nie in die register se tipe pas nie, word deur die gewone tipekontroles geweier.
- Hulle het geen betekenis vir `bool`- en `string`-registers of vir registers wat nie geskryf kan word nie (`access` `"R"`), en word daar geïgnoreer.

```json
{"name": "Setpoint", "area": "holding", "address": 100, "type": "uint16", "scale": 0.1, "unit": "°C", "access": "RW", "write_min": 5, "write_max": 30}
```

### 4.6 Verwysingswaardes

`reference` gee 'n waarde wat 'n gesonde toestel bekend is om in hierdie register te bevat ('n modelnommer, 'n vaste protokolidentifiseerder, 'n vervaardigerkode). 'n Nutsprogram kan die register lees en dit met die verwysing vergelyk om 'n verkeerde adres, basis, greepvolgorde of datatipe op te spoor voordat die gebruiker die ander waardes vertrou. Nie elke toestel het so 'n register nie, daarom het die meeste registers geen `reference` nie.

- Dit is die **rou** waarde, voor `scale_factor`, `scale` en `offset`, in die JSON-tipe van daardie waarde: 'n heelgetal (§2.1) vir die heelgetaltipes en bisvelde, 'n getal vir `float32` en `float64`, `true` / `false` vir `bool`, 'n string vir `string`. Dit **MUST** in die tipe pas (en die breedte van 'n bisveld, of `2 × length` karakters vir 'n string).
- Die toets is die register self: 'n nutsprogram lees sy `area` en `address` (reeds vir `address_base` aangepas) en dekodeer sy `type` met sy greep- en woordvolgorde.
- 'n Kaart kan enige aantal registers met 'n `reference` hê.
- Uitslag van elke toets: **match** (die gedekodeerde rou waarde is gelyk aan die verwysing), **mismatch** (dit verskil), **failed** (die lees het 'n fout gegee of uitgetel, dus is niks bekend nie), **not checked** (die register is nie gelees nie). 'n Nutsprogram **SHOULD** hulle apart rapporteer: 'n mismatch wys na 'n verkeerde kaart of instellings, 'n mislukte lees na 'n verbindings- of adresprobleem.
- Floats word met die tipe se eie presisie vergelyk ('n `float32`-verwysing word as 'n 32-bis-float vergelyk). Stringe word vergelyk nadat agterste NUL- en spasiekarakters afgesny is.
- 'n Verwysing ondersteun slegs 'n diagnose. Verskeie greep- of woordvolgordes kan dieselfde grepe na dieselfde waarde dekodeer ('n klein getal of 'n palindroom lees dieselfde in meer as een volgorde), daarom bewys 'n match nie dat die hele kaart reg is nie. Kaarte **SHOULD** 'n kenmerkende waarde gebruik en **SHOULD** meer as een gee waar die toestel hulle het.
- 'n `reference` op 'n register wat nie gelees kan word nie (`access` `"W"`), is 'n fout.

```json
{"name": "Manufacturer code", "area": "holding", "address": 768, "type": "uint16", "reference": "0x016A"},
{"name": "Serial prefix", "area": "holding", "address": 770, "type": "uint32", "word_order": "little", "reference": "0x00010002"}
```

### 4.7 Identiteitsregisters

`role` merk die registers wat sê watter toestel gekoppel is, sodat 'n nutsprogram die kaart daarteen kan toets (§9):

- **`"model"`**: die toestel se modelnaam of -kode. Sy waarde, of sy `enum`-etiket wanneer dit een het, word met `models` vergelyk. 'n Numeriese modelkode kry die beste 'n etiket: `"enum": {"0x016A": "EM-100"}`.
- **`"firmware"`**: die fermwareweergawe. 'n Stringregister word as teks gelees, en die eerste weergawestring daarin word gebruik (`"V2.01b"` gee `2.01`). 'n Getal gee sy ingenieurswaarde (`102` met `scale` `0.01` gee `1.02`). Wanneer verskeie registers hierdie rol het, word hul waardes met punte in die lêer se volgorde saamgevoeg, wat toestelle pas wat die hoof- en subweergawe apart hou, byvoorbeeld as twee bisvelde van een register (`"bit": 8, "bits": 8` en `"bit": 0, "bits": 8`).
- **`"serial"`**: die reeksnommer. Nutsgoed **MAY** dit wys; dit word nooit vergelyk nie.

Hoogstens een register **MAY** die rol `"model"` hê en hoogstens een `"serial"`. 'n Register met 'n rol **MUST** leesbaar wees. Andersins is registers met 'n rol gewone registers: hulle word soos die ander gelees en gewys, en kan ook 'n `reference` hê.

### 4.8 Identiteit van die toestel (FC17, FC43)

Sommige toestelle rapporteer wat hulle is met 'n funksie van hul eie en het geen identiteitsregister nie. `identify` sê watter funksie om te stuur en waar die identiteit in die antwoord is, sodat 'n nutsprogram die kaart kan toets soos met die registers van §4.7 (§9). 'n Kaart het hoogstens een `identify`.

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

| Sleutel | JSON-tipe | Verstek | Betekenis |
|---|---|---|---|
| `function` | `17` of `43` | | `17`: Report Slave ID. `43`: Read Device Identification (encapsulated interface transport, MEI type `0x0E`) |
| `fields` | nie-leë skikking van veldobjekte | | Die waardes om uit die antwoord te neem |

Elke veld is 'n objek. `name` is altyd verpligtend. `role` en die sleutels hieronder hang van `function` af.

| Sleutel | JSON-tipe | Verstek | Betekenis |
|---|---|---|---|
| `name` | nie-leë string | | Naam wat aan mense gewys word |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Betekenis van die waarde, soos vir registers (§4.7). Hoogstens een `"model"` en een `"serial"` |
| `offset` | heelgetal ≥ 0 | | **Slegs FC17, verpligtend.** Posisie van die veld, in grepe, in die data van die antwoord. Offset `0` is die eerste greep ná die greeptelling, dus is die data die grepe wat 'n toestel in sy handleiding ná "byte count" lys |
| `type` | `"uint8"`, `"uint16"`, `"string"` | | **Slegs FC17, verpligtend.** `uint16` is big-endian. `string` is ASCII, met agterste NUL- en spasiekarakters afgesny |
| `length` | heelgetal ≥ 1 | | **Slegs FC17.** Lengte in grepe. Verpligtend vir `string` |
| `enum` | tabelnaam of inlyn-tabel | | **Slegs FC17.** Vertaal 'n getal na 'n etiket (§4.1). 'n Modelkode kry die beste 'n etiket, wat dan met `models` vergelyk word |
| `object` | heelgetal 0–255 | | **Slegs FC43, verpligtend.** Objek-id: `0x00` VendorName, `0x01` ProductCode, `0x02` MajorMinorRevision, `0x03` VendorUrl, `0x04` ProductName, `0x05` ModelName, `0x06` UserApplicationName, `0x80`–`0xFF` deur die toestel gedefinieer |

- **FC43:** die waarde van 'n objek is 'n ASCII-string, met agterste NUL- en spasiekarakters afgesny. 'n Nutsprogram vra die toegangsvlak (basic, regular of extended) wat elke objek insluit wat die velde noem, en volg die "more follows"-vlag totdat dit hulle het. Vir `"firmware"` word die eerste weergawestring in die teks gebruik, soos vir 'n stringregister (§4.7).
- **Albei funksies:** 'n toestel antwoord op 'n unit id, nie op 'n registeradres nie, daarom geld `address_base` nie.
- **Geen waarde:** 'n antwoord korter as wat 'n veld benodig, 'n uitsonderingsantwoord, 'n ontbrekende objek of 'n toestel wat die funksie nie ondersteun nie, gee geen waarde nie. Die toets is **unknown** (§9), nie 'n mismatch nie.
- **Verskeie bronne:** `identify` en registers met 'n `role` kan albei teenwoordig wees. Wanneer albei 'n waarde vir dieselfde rol gee, **SHOULD** 'n nutsprogram die registers gebruik en **MAY** `identify` gebruik vir die rolle wat geen register gee nie.

### 4.9 Lees in aparte versoeke

'n Leser voeg gewoonlik aangrensende registers in een versoek saam. Sommige toestelle weier 'n versoek wat oor die grens tussen twee interne tabelle loop, al bestaan elke register daarin. Twee opsionele sleutels beperk hoe registers saamgevoeg word:

- **`read_alone`**: `true` beteken die register word in 'n versoek gelees wat geen ander register bevat nie. Bisvelde en ander registers wat dieselfde woorde beslaan, tel as dieselfde register.
- **`read_group`**: 'n naam. Registers met dieselfde naam **MAY** in een versoek gelees word, en 'n versoek **MUST NOT** registers van verskillende groepe of 'n register sonder 'n groep bevat nie. Registers sonder `read_group` word saamgevoeg soos voorheen.

```json
{"name": "Digital input status", "area": "holding", "address": 768, "type": "uint16", "read_group": "status"},
{"name": "Active tariff", "area": "holding", "address": 769, "type": "uint16", "read_group": "status"},
{"name": "Firmware", "area": "holding", "address": 770, "type": "uint16", "read_alone": true}
```

Wanneer albei sleutels teenwoordig is, wen `read_alone`. Die sleutels beperk slegs samevoeging: 'n leser is vry om meer versoeke te maak as nodig, en `max_read_registers` en `max_read_bits` geld steeds. Hulle raak slegs hoe die registers aangevra word, nie wat hulle beteken nie, dus lees 'n leser wat hulle nie ken nie dieselfde registers, saamgevoeg soos altyd. Daarom benodig hulle geen nuwe `mbmap`-weergawe nie (§8): op 'n toestel wat die saamgevoegde versoek weier, misluk 'n ouer leser presies soos sonder die sleutels.

### 4.10 Dele van 'n blok

Sommige toestelle hou verskeie waardes in een blok en aanvaar die blok slegs as 'n geheel: 'n skryfopdrag wat in die middel begin, of wat dit nie dek nie, word geweier (uitsondering `0x02` of `0x03`). 'n Tipiese geval is 'n SMS-gateway wie se blok die ontvanger se nommer en dan die boodskapteks bevat. Die kaart beskryf daardie blok as **een** register, soos altyd, en `parts` sê wat daarin is:

```json
{
  "name": "Add SMS", "area": "holding", "address": 397, "type": "string", "length": 90, "access": "RW",
  "parts": [
    {"name": "Recipient", "offset": 0, "length": 10, "description": "Phone number as 00 + digits (00 stands for +)"},
    {"name": "Text", "offset": 10, "length": 80}
  ]
}
```

| Sleutel | JSON-tipe | Verstek | Betekenis |
|---|---|---|---|
| `name` | nie-leë string | | Naam wat aan mense gewys word |
| `offset` | heelgetal ≥ 0 | | Posisie van die deel in die blok, in **registers** vanaf die eerste register van die register |
| `type` | `"string"` of 'n numeriese tipe (§6) | `"string"` | Hoe die deel gelees en geskryf word |
| `length` | heelgetal ≥ 1 | | Aantal registers. Verpligtend vir `string`, geïgnoreer vir die ander tipes |
| `description` | string | | Vrye teks |

- `parts` is slegs vir 'n `string`-register. Dit **MUST NOT** leeg wees nie. Elke deel **MUST** binne die blok lê (`offset` plus sy registers is hoogstens die register se `length`), en dele **MUST NOT** oorvleuel nie. Registers wat geen deel dek nie, word toegelaat: hulle is opvulling.
- Die register self behou sy betekenis. 'n Leser wat `parts` nie ken nie, lees en skryf die hele blok as een string, in een versoek, presies soos voorheen, dus bly so 'n kaart in elke nutsprogram werk.
- 'n Nutsprogram wat `parts` ken, **SHOULD** elke deel as 'n eie veld wys. Om te lees, dekodeer dit elke deel uit die blok, met die register se `byte_order` en `word_order` (§6). Om te skryf, bou dit die **hele** blok uit die dele en stuur dit in een versoek (FC16): 'n deel wat die gebruiker leeg gelaat het, word as nulgrepe gestuur, sodat 'n leë veld nooit per ongeluk 'n ou waarde behou nie. 'n Nutsprogram **MUST NOT** 'n skryfopdrag stuur wat slegs sommige dele dek nie, omdat die toestel dit weier.
- 'n `string`-deel is ASCII, met NUL-karakters tot by sy `length` opgevul. Die nutsprogram **MUST** 'n teks langer as `2 × length` karakters weier. 'n Numeriese deel word soos gewoonlik geënkodeer (§6).
- `access` is die register s'n: dele kan nie skryfbaarder as die blok wees nie.
- `parts` beskryf slegs wat binne 'n register is, dus benodig dit geen nuwe `mbmap`-weergawe nie (§8). Lesers wat dit ignoreer, tree soos voorheen op.

#### Bisvelde van 'n woord

Sommige toestelle hou verskeie instellings in een woord wat hulle slegs **in sy geheel** aanvaar: 'n skryfopdrag wat een bis stel, maak die ander nul. Dieselfde `parts`-sleutel beskryf daardie woord op 'n `uint16`-, `uint32`- of `uint64`-register. Die register bly een gewone getal, dus lees en skryf 'n leser wat `parts` nie ken nie dit presies soos voorheen.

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

| Sleutel | JSON-tipe | Verstek | Betekenis |
|---|---|---|---|
| `name` | nie-leë string | | Naam wat aan mense gewys word |
| `bit` | heelgetal ≥ 0 | | Laagste bis van die veld, 0 = minste beduidende bis van die waarde soos gedekodeer met die register se `byte_order` en `word_order` (§6) |
| `bits` | heelgetal ≥ 1 | `1` | Breedte van die veld |
| `enum` | string | | Naam van 'n vertaaltabel (§4.1) vir die waarde van die veld |
| `description` | string | | Vrye teks |

- `bit` + `bits` **MUST NOT** die breedte van die register (16, 32 of 64) oorskry nie. Velde **MUST NOT** oorvleuel nie. Bisse wat geen veld dek nie, word toegelaat: hulle is ongebruik of gereserveer.
- 'n Bisveld het geen `offset`, `length` of `type` nie: dié hoort by die dele van 'n `string`-register, en die twee soorte word nie in een register gemeng nie.
- 'n Nutsprogram wat `parts` ken, **SHOULD** elke veld apart wys. Om te lees, haal dit die veld uit die gedekodeerde waarde. Om te skryf, bou dit die **hele** waarde uit die velde ('n veld wat die gebruiker nie gestel het nie, word as 0 gestuur) en skryf al die registers van die woord in een versoek (FC16). Dit **MUST NOT** 'n skryfopdrag stuur wat slegs sommige velde of registers dek nie.
- `access` is die register s'n. Leesalleen-bisvelde in 'n leesbare register gebruik steeds `bit` en `bits` op die register self (§4.3); `parts` is vir woorde wat in hul geheel geskryf moet word.
- Registers wat hierdie `parts` gebruik, slaag nie in 'n ouer valideerder nie (`bad-parts`: voor hierdie byvoeging was `parts` slegs vir stringe), maar lesers wat `parts` ignoreer, lees die register soos voorheen. Daarom is geen nuwe `mbmap`-weergawe nodig nie (§8).

### 4.11 Lees met ander funksiekodes

Sommige toestelle gee 'n deel van hul lewende toestand slegs deur 'n funksie wat nie een van die vier gebiede (§5) lees nie, byvoorbeeld 'n statusgreep wat met Read Exception Status (FC07) gelees word. `function_reads` lys sulke leeswerk. Dit is 'n boonste-vlak sleutel, 'n nie-leë skikking:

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

| Sleutel | JSON-tipe | Verstek | Betekenis |
|---|---|---|---|
| `name` | nie-leë string, verpligtend | | Naam wat aan mense gewys word |
| `function` | heelgetal, verpligtend | | Die funksiekode, een uit die tabel hieronder |
| `description` | string | | Vrye teks |
| `fields` | nie-leë skikking van veldobjekte, verpligtend | | Die waardes om uit die antwoord te neem |

| `function` | Naam | Versoekdata | Antwoord |
|---|---|---|---|
| `7` | Read Exception Status | geen | een statusgreep |

Elke veld is 'n waarde van die statusgreep:

| Sleutel | JSON-tipe | Verstek | Betekenis |
|---|---|---|---|
| `name` | nie-leë string, verpligtend | | Naam wat aan mense gewys word |
| `bit` | heelgetal `0`–`7` | | Laagste bis van die waarde, 0 = minste beduidend. Sonder `bit` is die waarde die hele greep, van 0 tot 255 |
| `bits` | heelgetal `1`–`8` | `1` | Breedte van die waarde. Benodig `bit`, en `bit` + `bits` **MUST NOT** 8 oorskry nie |
| `enum` | tabelnaam of inlyn-tabel | | Vertaal die waarde na 'n etiket (§4.1) |
| `description` | string | | Vrye teks |

- **Die lys funksies is geslote.** 'n Kaart is data wat iemand anders geskryf het, en 'n nutsprogram lees dit sonder om oor elke versoek te vra, terwyl 'n funksiekode wat 'n nutsprogram nie verstaan nie die toestel kan verander of herbegin. 'n Kaart kan dus geen ander funksie noem nie, openbaar of gebruikergedefinieer, en kan nie versoekdata gee nie. 'n Funksie word slegs by hierdie spesifikasie gevoeg wanneer dit niks anders as lees doen nie, met sy versoek en antwoord hier gedefinieer.
- 'n Nutsprogram **MUST NOT** 'n funksie stuur wat die tabel van sy weergawe van hierdie spesifikasie nie lys nie, selfs al sou die gebruiker dit bevestig. Dit slaan daardie inskrywing oor en lees die res van die kaart.
- Die versoek is slegs die funksiekode. 'n Kaart bevat hoogstens een inskrywing vir elke funksie.
- Hierdie waardes is slegs om te lees: 'n veld kan nie geskryf word nie.
- 'n Toestel antwoord op 'n unit id, nie op 'n registeradres nie, daarom geld `address_base` nie.
- **Geen waarde:** 'n uitsonderingsantwoord, geen antwoord, 'n antwoord wat nie een statusgreep is nie, of 'n toestel of gateway wat die funksie nie ondersteun nie, gee geen waarde nie. Dit is nie 'n fout in die kaart nie, en die registers word soos gewoonlik gelees. Modbus definieer FC07 vir seriële lyne, dus mag 'n Modbus TCP-gateway dit weier.
- Die betekenis van elke bis van die FC07-greep hang van die toestel af.
- `function_reads` voeg waardes by en verander niks anders nie, dus tree 'n leser wat dit ignoreer soos voorheen op en is geen nuwe `mbmap`-weergawe nodig nie (§8).

## 5. Gebiede en adresse

| `area` | Eenheid | Lees | Skryf | Toegelate `access` |
|---|---|---|---|---|
| `coil` | bis | FC01 | FC05 / FC15 | `R`, `W`, `RW` |
| `discrete` | bis | FC02 | — | `R` |
| `input` | 16-bis-register | FC04 | — | `R` |
| `holding` | 16-bis-register | FC03 | FC06 / FC16 | `R`, `W`, `RW` |

Met `address_base` `0` is `address` die adres wat op die lyn gestuur word (0–65535). Met `address_base` `1` is die adres op die lyn `address − 1` (1–65536), wat pas by handleidings wat registers vanaf 1 nommer.

Die "Modicon"-notasie van 5 en 6 syfers (`40001`, `300010`) is **nie** geldig in `address` nie. Skryf dit as 'n gebied plus 'n nommer: `40001` word `"area": "holding"`, `"address": 1`, met `"address_base": 1`.

## 6. Tipes, greepvolgorde en woordvolgorde

| `type` | Registers | Notas |
|---|---|---|
| `bool` | — | In `coil`/`discrete`: een bis. In `input`/`holding`: een bis van 'n register, daarom is `bit` verpligtend |
| `int16`, `uint16` | 1 | |
| `int32`, `uint32`, `float32` | 2 | Floats is IEEE 754 |
| `int64`, `uint64`, `float64` | 4 | |
| `string` | `length` | 2 ASCII-karakters per register. Agterste NUL- en spasiekarakters word by lees afgesny |

Twee onafhanklike instellings sê hoe die grepe van 'n waarde aankom:

- **`byte_order`**, binne elke 16-bis-register: `"big"` stuur die hoë greep eerste (die Modbus-standaard), `"little"` die lae greep eerste.
- **`word_order`**, oor die registers van 'n 32- of 64-bis-waarde: `"big"` sit die mees beduidende register eerste (by die laagste adres), `"little"` die minste beduidende register eerste.

Die boonste-vlak sleutels stel die verstek vir die lêer; 'n register se `byte_order` en `word_order` oorskryf dit elk op sy eie ('n register wat slegs `"word_order": "little"` stel, behou die lêer se greepvolgorde).

| Tipe | `byte_order` | `word_order` |
|---|---|---|
| `bool` | nie gebruik nie | nie gebruik nie |
| `int16`, `uint16` | ruil die twee grepe van die register om | nie gebruik nie (een register) |
| `int32`, `uint32`, `float32` | ruil die twee grepe van elke register om | bepaal watter van die 2 registers die hoë woord is |
| `int64`, `uint64`, `float64` | ruil die twee grepe van elke register om | `"little"` keer die 4 registers as 'n geheel om |
| `string` | `"big"`: die eerste ontvangde greep is die eerste karakter; `"little"`: die tweede ontvangde greep is die eerste karakter | nie gebruik nie (registers word in adresvolgorde gelees) |

Vir 64-bis-waardes keer little-woordvolgorde die hele reeks van vier registers om; dit ruil nie twee 32-bis-helftes apart om nie.

Lynvolgorde van die 32-bis-waarde `0x0A0B0C0D`:

| `byte_order` | `word_order` | Grepe op die lyn | Algemene naam |
|---|---|---|---|
| `big` | `big` | `0A 0B 0C 0D` | Modbus-standaard |
| `big` | `little` | `0C 0D 0A 0B` | "word swap", deur baie meters en PLC's gebruik |
| `little` | `big` | `0B 0A 0D 0C` | "byte swap" (skaars) |
| `little` | `little` | `0D 0C 0B 0A` | little-endian |

## 7. Validering

Lesers **SHOULD** elke probleem rapporteer met een van die kodes hieronder en 'n [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) na die waarde (`/registers/3/address`, `/enums/relay`), sodat nutsgoed saamstem oor wat verkeerd is. Probleme wat aan die hele lêer behoort, het geen pointer nie. 'n **Error** maak die lêer ongeldig. 'n **Warning** word gerapporteer, maar die lêer is steeds bruikbaar.

| Kode | Erns | Wanneer |
|---|---|---|
| `not-utf8` | error | Die lêer is nie geldige UTF-8 nie |
| `not-json` | error | Die lêer is nie een geldige JSON-objek nie, of herhaal 'n sleutel in 'n objek. Vir die hele lêer gerapporteer: ontleders plaas sintaksfoute op verskillende posisies, daarom gaan die posisie in die boodskap |
| `bad-json-type` | error | 'n Bekende sleutel bevat die verkeerde JSON-tipe ('n string waar 'n getal verwag word, `null`, …) |
| `missing-key` | error | `mbmap`, `vendor`, `model` of `registers` ontbreek (vir die hele lêer), of 'n register het nie `name`, `area`, `address` of `type` nie, of dit is leeg (by die register) |
| `bad-meta-value` | error | 'n Boonste-vlak sleutel het 'n waarde buite sy toegelate versameling of bereik, insluitend `mbmap` anders as `2` |
| `bad-area` | error | Onbekende `area`, of nie in kleinletters nie |
| `bad-type` | error | Onbekende `type`, of nie in kleinletters nie |
| `type-area` | error | 'n Ander tipe as `bool` in `coil` of `discrete` |
| `bad-address` | error | `address` is nie 'n heelgetal nie |
| `address-range` | error | Die adres is onder `address_base`, of die waarde strek verby adres 65535 |
| `missing-bit` | error | `bool` in `input`/`holding` sonder `bit` |
| `bad-bit` | error | `bit` buite `0`–`15` |
| `missing-length` | error | `string` sonder `length` |
| `bad-length` | error | `length` is nie 'n heelgetal ≥ 1 nie |
| `bad-access` | error | Onbekende `access` (of nie in hoofletters nie), of nie vir die `area` toegelaat nie |
| `bad-byte-order` | error | 'n Register se `byte_order` of `word_order` is nie `"big"` of `"little"` nie |
| `bad-enum` | error | 'n Enum-tabel (§2.2) het 'n sleutel wat nie 'n heelgetal is nie, 'n leë etiket, 'n herhaalde waarde of geen inskrywings nie, of 'n `enums`-naam is nie `a`–`z`, `0`–`9`, `_` nie |
| `bad-sentinel` | error | `sentinels` noem 'n nie-ondersteunde tipe, of 'n tabel is nie geldig nie (§2.2) of het 'n waarde wat nie in die tipe pas nie |
| `bad-bits` | error | `bits` is nie 'n heelgetal van 1 tot 16 nie, word op 'n ander tipe as `uint16` of buite `input`/`holding` gebruik, het geen `bit` nie, of `bit` + `bits` oorskry 16 |
| `unknown-enum` | error | `enum` noem 'n tabel wat `enums` nie definieer nie |
| `bad-write-limit` | error | `write_min` is groter as `write_max` |
| `bad-reference` | error | `reference` is nie 'n geldige rou waarde vir die register se `type` nie (nie 'n heelgetal nie, buite die tipe se bereik, wyer as die bisveld, nie 'n boolean vir `bool` nie, nie 'n eindige getal vir floats nie, langer as die string), of is op 'n register gestel wat nie gelees kan word nie |
| `unknown-scale-factor` | error | `scale_factor` noem geen register van die lêer nie (registers met foute tel nie) |
| `bad-scale-factor` | error | `scale_factor` is op 'n `bool` of `string` gestel, of noem 'n register wat nie 'n volle heelgetal is nie ('n float, `bool`, `string` of bisveld) of wat self 'n `scale_factor` het |
| `bad-version` | error | `firmware_min` of `firmware_max`, in die lêer of 'n register, is nie 'n weergawestring nie (§3.2) |
| `bad-firmware-range` | error | `firmware_min` is ná `firmware_max`, in die lêer of 'n register |
| `bad-source` | error | 'n Item van `sources` is nie 'n objek met 'n nie-leë `title` nie, of het 'n `version`, `date`, `url`, `note`, `accessed` of `sha256` van die verkeerde vorm |
| `bad-role` | error | `role` is nie `"model"`, `"firmware"` of `"serial"` nie, is op 'n register gestel wat nie gelees kan word nie, of `"model"` of `"serial"` word meer as een keer gebruik |
| `bad-identify` | error | `identify` is nie geldig nie (§4.8): `function` is nie `17` of `43` nie, `fields` is leeg, of 'n veld het nie 'n `name` nie, het 'n `role` wat onbekend is of vir `"model"` of `"serial"` herhaal word, of breek die reëls van sy funksie (FC17: `offset` ontbreek of is negatief, `type` ontbreek of is onbekend, `string` sonder `length`, 'n `enum` wat geen tabel noem nie of nie 'n geldige tabel is nie, 'n `object`; FC43: `object` ontbreek of is buite 0–255, 'n `offset`, `type`, `length` of `enum`) |
| `bad-parts` | error | `parts` is leeg, is op 'n register gestel wat nóg 'n `string` met 'n geldige `length` nóg 'n `uint16`, `uint32` of `uint64` is, of het 'n deel sonder 'n `name` of `offset`, met 'n negatiewe `offset`, 'n onbekende of `bool`-`type`, 'n `string`-deel sonder `length`, 'n deel wat verby die blok strek, of dele wat oorvleuel. Op 'n `uint16`-, `uint32`- of `uint64`-register is die dele bisvelde, en dit is 'n deel sonder 'n `bit`, met 'n negatiewe `bit`, met `bits` onder 1, met 'n `offset`, `length` of `type`, 'n veld verby die breedte van die register, of velde wat oorvleuel; 'n `enum` wat geen tabel noem nie, is `unknown-enum` (§4.10) |
| `bad-function-read` | error | `function_reads` is nie geldig nie (§4.11): dit is leeg, of 'n inskrywing is nie 'n objek nie, het nie 'n `name` nie, het 'n `function` wat nie in die tabel van §4.11 is nie of twee keer gebruik word, het 'n `request`, of het geen `fields` nie; of 'n veld is nie 'n objek nie, het nie 'n `name` nie, het 'n `bit` buite `0`–`7`, `bits` sonder 'n `bit` of verby die 8 bisse van die greep, of 'n `enum` wat geen tabel noem nie of nie 'n geldige tabel is nie; of 'n `description` is nie 'n string nie |
| `no-rows` | warning | `registers` is leeg |
| `duplicate-name` | warning | 'n `name` word meer as een keer gebruik deur registers wie se fermwarebereike oorvleuel (§3.2) |
| `model-list` | warning | `model` lys toestelle geskei deur " / "; gee die familienaam en lys die toestelle in `models` (§3.2) |
| `overlap` | warning | 'n Waarde begin binne 'n ander waarde se registers in dieselfde gebied, wat gewoonlik 'n verkeerde adres of tipe beteken. Registers wat by dieselfde adres begin, is alternatiewe lesings van dieselfde data (byvoorbeeld 'n kode as getal en as teks gelees) en tel nooit as oorvleueling nie; ook nie bisse en bisvelde van een register nie (`bool` + `bit`, `uint16` + `bit` + `bits`), of registers wie se fermwarebereike nie oorvleuel nie |
| `firmware-outside-map` | warning | 'n Register se fermwarebereik het geen weergawe in gemeen met die lêer s'n nie, dus geld dit nooit |
| `bad-read` | error | `read_group` is 'n leë string |
| `unknown-key` | warning | 'n Register het 'n sleutel wat nie in hierdie spesifikasie is nie en nie met `x_` begin nie |
| `unused-write-limit` | warning | `write_min` of `write_max` is op 'n register gestel waar dit geen uitwerking het nie (`bool`, `string`, of `access` `"R"`) |
| `unused-bit` | warning | `bit` is op 'n register gestel waar dit geen uitwerking het nie (enige tipe behalwe `bool`, tensy `bits` ook op 'n `uint16` gestel is) |

'n Register met 'n fout in `name`, `area`, `address` of `type` word nie verder nagegaan nie. 'n Register met enige fout word uit die `overlap`-toets gelaat.

Die [JSON Schema](schema/mbmap-2.schema.json) toets die struktuur, die JSON-tipes en die waardebereike; die reëls wat verskeie waardes in verband bring (`unknown-enum`, skaalfaktore, `overlap`, `address-range`, `bad-reference` volgens tipe, duplikaatsleutels) benodig kode. Die [`tests/`](tests/)-gids bevat voorbeeldlêers met die diagnoses wat elkeen moet lewer, sodat enige implementering homself daarteen kan toets.

## 8. Versoenbaarheid en weergawes

- Lesers **MUST** sleutels ignoreer wat hulle nie ken nie, op die boonste vlak en in registers. So maak nuwer lêers in ouer lesers oop.
- Verskaffer- of nutsprogramspesifieke sleutels **SHOULD** met `x_` begin (`"x_modbench_icon"`, `"x_alarm_high"`) sodat hulle nooit met toekomstige weergawes van hierdie spesifikasie bots nie. Hul waardes **MAY** van enige JSON-tipe wees.
- `mbmap` is die **hoofweergawe**. 'n Leser **MUST** 'n lêer weier wie se `mbmap` hy nie ondersteun nie, en **SHOULD** sê watter weergawe hy gevind het.
- Nuwe opsionele sleutels wat ouer lesers veilig kan ignoreer, word bygevoeg sonder om `mbmap` te verander. 'n Sleutel wie se betekenis 'n ouer leser verkeerd sou kry as hy dit ignoreer, benodig 'n nuwe hoofweergawe.
- Die skemalêer is na die hoofweergawe genoem (`mbmap-2.schema.json`) en kry daarbinne slegs opsionele sleutels by.

## 9. 'n Kaart teen die gekoppelde toestel toets

'n Nutsprogram wat die identiteitsregisters (§4.7), of die identiteitsantwoord wat deur `identify` beskryf word (§4.8), van die gekoppelde toestel lees, **SHOULD** dit met die kaart vergelyk, sodat die gebruiker nie waardes vertrou uit 'n kaart wat vir 'n ander model of fermware geskryf is nie. Dit kan die gebruiker ook die model of fermware met die hand laat opgee wanneer die toestel dit nie rapporteer nie.

Elke toets het een van drie uitslae:

| Uitslag | Model | Fermware |
|---|---|---|
| **match** | Die toestel se model, sonder inagneming van hoofletters en omliggende spasies vergelyk, is een van `models` (of `model`) | Die toestel se weergawe is binne `firmware_min` … `firmware_max` |
| **mismatch** | Dit is nie | Dit is buite die bereik |
| **unknown** | Die kaart het geen `"model"`-register nie, dit kon nie gelees word nie, of dit het geen waarde gegee nie | Die kaart het geen `"firmware"`-register nie, dit kon nie gelees word nie, geen weergawestring kon daarin gevind word nie, of die kaart verklaar geen bereik nie |

Wat 'n nutsprogram met elkeen doen:

- **match**: niks om te rapporteer nie; die nutsprogram **MAY** wys dat die toestel herken is.
- **mismatch**: die nutsprogram **SHOULD** duidelik waarsku, met wat die kaart verwag en wat die toestel gerapporteer het, en **SHOULD** bevestiging vra voor die eerste skryfopdrag na die toestel. Dit **MUST NOT** daarom ophou lees nie: lees is skadeloos, en die gebruiker weet dalk beter ('n herhandelsmerktoestel, 'n nuwer fermware wat dieselfde registers behou).
- **unknown**: nie 'n probleem nie. Die meeste toestelle rapporteer nie 'n model of fermware nie, en die meeste kaarte geld vir elke fermware. Die nutsprogram **MUST NOT** dit as 'n mismatch behandel nie, en **MAY** noem dat die kaart 'n fermwarebereik verklaar wat nie getoets kon word nie.

Registers met hul eie fermwarebereik (§3.2):

- Wanneer die fermware **bekend** is, **SHOULD** 'n nutsprogram slegs die registers gebruik wie se bereik dit insluit: die ander bestaan nie op hierdie toestel nie, en 'n registernaam wat deur verskeie fermwarebereike gedeel word, beteken dan een register.
- Wanneer die fermware **onbekend** is, **SHOULD** 'n nutsprogram elke register lees en **SHOULD** wys watter van die fermware afhang (byvoorbeeld "fermware 2.1 en later"), en **MAY** die gebruiker die weergawe laat kies.

'n Kaart sonder `models`, `firmware_min`, `firmware_max` en identiteitsregisters word teen niks getoets nie, wat reg is vir 'n kaart wat vir elke toestel van sy model geld.

## 10. Ouer lêers

Weergawe 1 van die formaat, op CSV gebaseer, is verouderd. Nuwe lesers hoef dit nie te ondersteun nie; lêers in daardie formaat kan met [`tools/migrate/migrate.py`](tools/migrate/migrate.py) omgeskakel word (sien [legacy/v1](https://github.com/nobrega8/mbmap-library/tree/legacy/legacy/v1)).
