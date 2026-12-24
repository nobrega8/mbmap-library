# `.mbmap` — formatet Modbus Map, version 2

En `.mbmap.json`-fil beskriver Modbus-registerkartan för en enhetsmodell: vem som tillverkar den, hur man kommunicerar med den och vad varje register betyder. Det är ett JSON-dokument, så vilket språk som helst kan läsa det med sin vanliga JSON-tolk, och ett [JSON Schema](schema/mbmap-2.schema.json) beskriver strukturen.

Nyckelorden **MUST**, **SHOULD** och **MAY** används som i [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119): **MUST** betyder ett krav, **SHOULD** en rekommendation (med motiverade undantag) och **MAY** något valfritt. Den här översättningen behåller orden på engelska för att göra det lätt att jämföra med originalet.

## 1. Exempel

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

Ett fullständigt exempel finns i [examples/example-corp/em-100.mbmap.json](examples/example-corp/em-100.mbmap.json).

## 2. Fil

- En karta är ett enda JSON-objekt ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)), kodat i UTF-8. Läsare **MUST** acceptera och ignorera en inledande BOM. Skrivare **SHOULD NOT** lägga till en.
- Filnamnet slutar på `.mbmap.json`.
- En karta skriven på ett annat språk än engelska har språkkoden före filnamnet, med gemener: ISO 639-1 plus, när dialekten spelar roll, regionen enligt ISO 3166-1 (`pt-br-st9250r.mbmap.json` för den engelska `st9250r.mbmap.json`). Bara fritexten översätts; varje nyckel och varje värde som ett verktyg läser förblir desamma. Se [CONTRIBUTING.md](CONTRIBUTING.md#maps-in-other-languages).
- Ett objekt **MUST NOT** upprepa en nyckel. JSON-tolkar hanterar dubbla nycklar olika, så en fil som har sådana är ogiltig.
- Strängar används som de är skrivna: de trimmas inte, och uppräknade värden skiljer på versaler och gemener (`"holding"`, inte `"Holding"`).
- JSON:s `null` är inte ett giltigt värde för någon nyckel; utelämna nyckeln i stället.
- JSON har inga kommentarer. Anmärkningar om hela filen hör hemma i `notes`, en anmärkning om ett enskilt register i dess `comment`. Båda är fritext som verktyg **MAY** visa och **MUST NOT** tolka.
- Skrivare **SHOULD** använda layouten i §1: två blankstegs indrag och en rad per register och per tabell i `enums`/`sentinels`, så att en ändring av ett register blir en skillnad på en rad.
- `$schema` är valfri och pekar editorer till JSON Schema. Läsare **MUST** ignorera den.

### 2.1 Heltal

Där ett värde är ett **heltal** **MAY** det skrivas som ett JSON-heltal (`1040`) eller som en sträng med ett decimalt eller `0x`-hexadecimalt heltal (`"0x0410"`). Strängar bevarar det hexadecimala skrivsätt som manualer använder för adresser och identifierare och kan bära 64-bitarsvärden som inte alla JSON-tolkar läser exakt som tal (över 2^53). Nycklarna i tabellerna `enums` och `sentinels` är alltid strängar, i samma två former.

### 2.2 Tabeller

En **tabell** kopplar råvärden till etiketter: ett objekt vars nycklar är heltal skrivna som strängar (§2.1) och vars värden är icke-tomma etiketter, till exempel `{"0": "Stopped", "1": "Idle", "0xFFFF": "Unimplemented"}`. En tabell har minst en post, och två nycklar **MUST NOT** stå för samma värde (`"1"` och `"0x1"`).

## 3. Nycklar på översta nivån

`mbmap`, `vendor`, `model` och `registers` är obligatoriska. Alla andra nycklar är valfria; när de saknas gäller standardvärdet.

| Nyckel | JSON-typ | Standard | Betydelse |
|---|---|---|---|
| `mbmap` | heltalet `2` | | Formatversion (§3.1, §8) |
| `vendor` | icke-tom sträng | | Tillverkare |
| `model` | icke-tom sträng | | Modell eller modellfamilj, så som den visas för människor |
| `models` | array av icke-tomma strängar | `[model]` | Varje modellnamn eller -kod som kartan gäller för (§3.2) |
| `vendor_website` | sträng: en domän eller en `http(s)://`-URL | | Tillverkarens webbplats, t.ex. `se.com` eller `https://www.se.com` |
| `description` | sträng | | Kort beskrivning |
| `revision` | heltal ≥ 1 | | Revision av kartans innehåll (§3.1) |
| `revised` | sträng `YYYY-MM-DD` | | Datum för den revisionen |
| `firmware` | sträng | | Fritext om den firmware kartan gäller för |
| `firmware_min` | versionssträng (§3.2) | | Äldsta firmware kartan gäller för |
| `firmware_max` | versionssträng (§3.2) | | Nyaste firmware kartan gäller för |
| `source` | sträng | | Sammanfattning i fritext av var kartan kommer ifrån |
| `sources` | array av källobjekt | | Dokument som kartan gjorts utifrån eller kontrollerats mot (§3.3) |
| `notes` | array av strängar | | Fria anmärkningar om filen |
| `protocol` | `"tcp"`, `"rtu"`, `"tcp+rtu"` | `"tcp+rtu"` | Transporter enheten stöder |
| `unit_id` | heltal `0`–`255` | `1` | Standardvärde för unit id / slave id |
| `port` | heltal `1`–`65535` | `502` | Standard-TCP-port |
| `baudrate` | heltal | `9600` | Standard-baudrate för RTU |
| `parity` | `"N"`, `"E"`, `"O"` | `"E"` | Standardparitet för RTU |
| `databits` | `7`, `8` | `8` | Standardantal databitar för RTU |
| `stopbits` | `1`, `2` | `1` | Standardantal stoppbitar för RTU |
| `byte_order` | `"big"`, `"little"` | `"big"` | Standardordning för byte i varje register (§6) |
| `word_order` | `"big"`, `"little"` | `"big"` | Standardordning för registren i ett värde över flera register (§6) |
| `address_base` | `0`, `1` | `0` | Om `address` räknas från 0 eller från 1 (§5) |
| `max_read_registers` | heltal `1`–`125` | `125` | Största blocket enheten accepterar per läsning (FC03/04) |
| `max_read_bits` | heltal `1`–`2000` | `2000` | Största blocket enheten accepterar per läsning (FC01/02) |
| `enums` | objekt: namn → tabell | | Namngivna översättningstabeller (§4.1). Namn använder `a`–`z`, `0`–`9` och `_` |
| `sentinels` | objekt: typ → tabell | | Reserverade råvärden för en heltalstyp (§4.2) |
| `identify` | objekt | | Hur enhetens identitet läses med Report Slave ID (FC17) eller Read Device Identification (FC43) (§4.8) |
| `function_reads` | array av funktionsläsningsobjekt | | Läsningar med en funktionskod utanför de fyra dataområdena (§4.11) |
| `registers` | array av registerobjekt | | Registren (§4) |

Anslutningsvärdena är **standardvärden**: användaren kan fortfarande ändra dem vid anslutningen.

### 3.1 Formatversion och kartrevision

Två tal beskriver en karta, och de ändras av olika skäl:

- **`mbmap`, formatversionen**, säger vilken version av den här specifikationen filen följer, så att en läsare vet om den kan läsa den (§8). Den är densamma för alla kartor skrivna enligt den här specifikationen och ändras bara när formatet ändras.
- **`revision`, kartans revision**, säger vilken utgåva av just den här kartans innehåll filen är. Den börjar på `1` och **SHOULD** öka med ett vid varje publicerad ändring som påverkar hur en enhet läses eller skrivs: ett register, ett standardvärde för anslutningen, en tabell, ett firmwareintervall eller en modell. Den **MAY** vara oförändrad vid ändringar av enbart fritext (`description`, `notes`, `comment`, `source`). `revised` är datumet för den ändringen.

Ett verktyg som har två exemplar av samma karta (samma `vendor` och `model`) **SHOULD** se den med högre `revision` som nyare och **MAY** erbjuda den till användaren. En karta utan `revision` kan inte jämföras så. Revisionen är inte enhetens firmwareversion: firmware hör till §3.2.

### 3.2 Modeller och firmware

En karta gäller modellerna i `models`, eller bara `model` när `models` saknas. `model` är namnet som visas för människor: en enhet, eller namnet på familjen eller serien när kartan täcker flera (`"PM5100 and PM5300 series"`), inte en lista över enheter. `models` räknar upp varje namn eller kod som en enhet kan rapportera, så att ett verktyg kan jämföra det med den anslutna enheten (§9):

```json
"model": "PM5100 and PM5300 series",
"models": ["PM5110", "PM5111", "PM5310", "PM5320", "PM5330"]
```

`firmware_min` och `firmware_max` säger vilka firmwareversioner kartan gäller för. Båda är valfria: utan dem gäller kartan all firmware, vilket också är rätt val när versionen är okänd. `firmware` finns kvar för allt som ett intervall inte kan uttrycka ("2.x, except 2.3 beta").

En **versionssträng** är ett eller flera heltal åtskilda av punkter: `"2"`, `"2.1"`, `"1.02.7"`. Delarna jämförs som tal från vänster (`"1.10"` är nyare än `"1.9"`, och `"1.02"` är samma som `"1.2"`), så skriv versioner så som enheten rapporterar dem. En gräns täcker varje version som börjar med den:

- `firmware_min` `"2.1"` omfattar `2.1`, `2.1.4` och `3.0`, men inte `2.0.9`;
- `firmware_max` `"2"` omfattar alla `2.x` och `2.x.y`, men inte `3.0`; `firmware_max` `"2.3"` omfattar `2.3.7` men inte `2.4`.

Alltså läses `"firmware_min": "1", "firmware_max": "2"` som ”firmware 1.x och 2.x”. `firmware_min` **MUST NOT** vara senare än `firmware_max`.

**Register som beror på firmware.** Ett register kan ha egna `firmware_min` och `firmware_max`, med samma betydelse, när det bara finns i vissa firmwareversioner. Då räcker en fil för firmwarerevisioner som skiljer sig i några få register. Ett register utan dem gäller överallt där kartan gäller. Två register får dela `name` (och adress) när deras firmwareintervall inte överlappar: verktyget använder det som passar enheten.

Exempel: firmware 2.1 flyttade energiräknaren och lade till ett register för effektfaktor:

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

När skillnaderna är stora (de flesta adresser eller anslutningsinställningarna ändras) är separata filer tydligare: en karta per firmwareintervall, var och en med egna `firmware_min` och `firmware_max`.

### 3.3 Källor

`sources` anger de dokument som en karta gjorts utifrån eller kontrollerats mot, så att en läsare kan hitta dem och veta vilken utgåva som användes. Varje element är ett objekt:

| Nyckel | JSON-typ | Betydelse |
|---|---|---|
| `title` | icke-tom sträng, obligatorisk | Dokumentets titel, t.ex. `"EM530/EM540 Modbus communication protocol"` |
| `version` | sträng | Dokumentets utgåva eller revision, så som den är tryckt på det |
| `date` | sträng `YYYY`, `YYYY-MM` eller `YYYY-MM-DD` | Utgivningsdatum för den utgåvan |
| `url` | `http(s)://`-URL | Var dokumentet finns |
| `note` | sträng | Vilken del som användes, eller hur kartan kontrollerades (t.ex. `"tables 4.1-4.24"`, `"tested on a device with firmware 2.1"`) |
| `accessed` | sträng `YYYY-MM-DD` | När dokumentet hämtades eller lästes, eftersom ett dokument på samma URL kan ändras utan ny version |
| `sha256` | sträng med 64 hexadecimala siffror | SHA-256 för den använda filen, så att en läsare kan se om dokumentet på `url` fortfarande är detsamma |

```json
"sources": [
  {"title": "EM530/EM540 Modbus communication protocol", "version": "1.3", "date": "2024-02-13", "url": "https://www.gavazziautomation.com/...", "note": "tables 4.1-4.24", "accessed": "2026-11-14", "sha256": "9f2b…"}
]
```

`sha256` visas förkortad ovan; i en fil står alla 64 hexadecimala siffrorna. Ett verktyg **MAY** jämföra den med dokumentet det hämtar och varna när de skiljer sig: dokumentet har uppdaterats och kartan kan behöva kontrolleras igen.

`source` finns kvar som en enradig sammanfattning i fritext, för människor och för kartor vars källor inte är kända i den här detaljen. En karta **MAY** ha båda.

## 4. Register

Varje element i `registers` är ett objekt. `name`, `area`, `address` och `type` är obligatoriska; alla andra nycklar är valfria, och när de saknas gäller standardvärdet.

| Nyckel | JSON-typ | Standard | Betydelse |
|---|---|---|---|
| `name` | icke-tom sträng | | Variabelns namn. **SHOULD** vara unikt i filen |
| `group` | sträng | | Fri gruppering för visning (t.ex. `Measurements`) |
| `area` | `"coil"`, `"discrete"`, `"input"`, `"holding"` | | Modbus-dataområde (§5) |
| `address` | heltal (§2.1) | | Adress till första registret / biten (§5) |
| `type` | se §6 | | Datatyp |
| `length` | heltal ≥ 1 | | Antal register. Obligatorisk för `string`, ignoreras annars |
| `bit` | heltal `0`–`15` | | För `bool` i `input`/`holding`: vilken bit i registret, 0 = minst signifikant. För ett `uint16`-bitfält: dess lägsta bit |
| `bits` | heltal `1`–`16` | | För `uint16` i `input`/`holding`: bredden på ett bitfält som börjar vid `bit` (§4.3) |
| `scale` | tal | `1` | Multiplikator |
| `scale_factor` | sträng: `name` för ett register | | Register vars heltalsvärde är tiopotensen för det här (§4.4) |
| `offset` | tal | `0` | Läggs till efter skalningen |
| `unit` | sträng | | Fysikalisk enhet (`V`, `kWh`, `°C`…) |
| `access` | `"R"`, `"W"`, `"RW"` | `"R"` | Tillåtna operationer |
| `byte_order` | `"big"`, `"little"` | filens `byte_order` | Ersätter filens standard för det här registret (§6) |
| `word_order` | `"big"`, `"little"` | filens `word_order` | Ersätter filens standard för det här registret (§6) |
| `write_min` | tal | | Minsta värde som accepteras vid skrivning, i fysikaliska enheter (§4.5) |
| `write_max` | tal | | Största värde som accepteras vid skrivning, i fysikaliska enheter (§4.5) |
| `enum` | sträng (ett namn i `enums`) eller tabell | | Etiketter för heltals- eller booleska värden (§4.1) |
| `reference` | se §4.6 | | Råvärde som registret ska innehålla på en frisk enhet |
| `firmware_min` | versionssträng (§3.2) | | Äldsta firmware som har det här registret |
| `firmware_max` | versionssträng (§3.2) | | Nyaste firmware som har det här registret |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Registret identifierar enheten (§4.7) |
| `read_alone` | boolesk | `false` | Registret läses med en egen begäran (§4.9) |
| `read_group` | icke-tom sträng | | Registret läses bara tillsammans med register i samma grupp (§4.9) |
| `parts` | array av objekt | | Namnger värdena i ett blockregister, eller bitfälten i ett ordregister, så att ett verktyg kan visa och redigera dem ett och ett (§4.10) |
| `description` | sträng | | Fritext |
| `comment` | sträng | | Fri anmärkning om registret, för dem som redigerar kartan |

Fysikaliskt värde = råvärde × 10^`scale_factor` × `scale` + `offset` (utan `scale_factor`: råvärde × `scale` + `offset`). Vid skrivning gör ett verktyg det omvända och avrundar för heltalstyper till närmaste heltal.

### 4.1 Översättningstabeller

Många register innehåller ett tal som står för ett tillstånd: `0` är stoppad, `1` i vila, `2` startar och så vidare. `enum` gör om talen till etiketter. Det är:

- **en tabell** skriven i registret: `"enum": {"0": "Stopped", "1": "Idle", "2": "Starting"}`;
- **namnet på en tabell** i `enums` på översta nivån, så att samma lista bara skrivs en gång för alla register som använder den:

```json
"enums": {
  "run_state": {"0": "Stopped", "1": "Idle", "2": "Starting", "3": "Running", "4": "Fault"}
},
"registers": [
  {"name": "Pump 1 state", "area": "holding", "address": 100, "type": "uint16", "enum": "run_state"},
  {"name": "Pump 2 state", "area": "holding", "address": 101, "type": "uint16", "enum": "run_state"}
]
```

Värden matchas mot **råvärdet**, före `scale` och `offset`. Ett värde som inte finns i tabellen visas som ett vanligt tal. Vid skrivning **SHOULD** verktyg erbjuda etiketterna.

### 4.2 Vaktvärden (sentinels)

Vissa enheter svarar med ett reserverat råvärde i stället för en avläsning: ett värde betyder ”inte implementerat”, ett annat ”utanför området”, ett annat ”givarfel”. `sentinels` deklarerar dem för alla register av en typ:

```json
"sentinels": {
  "uint16": {"0xFFFF": "Unimplemented", "0xFFFE": "Over range", "0xFFFD": "Under range"},
  "int16": {"0x7FFF": "Unimplemented", "0x7FFE": "Over range", "0x7FFD": "Under range"},
  "uint32": {"0xFFFFFFFF": "Unimplemented"}
}
```

- Nycklarna i `sentinels` är `int16`, `uint16`, `int32`, `uint32`, `int64`, `uint64`. En tabell gäller varje register av den typen.
- Värdena **MUST** rymmas i typen och matchas mot **råvärdet**, före `scale` och `offset`.
- När en avläsning matchar **SHOULD** verktyg visa etiketten i stället för ett tal och **SHOULD NOT** behandla den som ett mätvärde (i diagram, gränser eller medelvärden).
- En `enum`-etikett för samma råvärde går före vaktvärdet.

### 4.3 Bitfält

Vissa enheter packar flera små värden i ett register, till exempel fyra larmkoder på 4 bitar. Ett `uint16`-register med `bit` och `bits` läser ett av dem: råvärde = (register >> `bit`) & (2^`bits` − 1). `bit` + `bits` **MUST NOT** överstiga 16.

```json
{"name": "Alarm A", "area": "holding", "address": 100, "type": "uint16", "bit": 12, "bits": 4, "enum": "alarm_condition"},
{"name": "Alarm B", "area": "holding", "address": 100, "type": "uint16", "bit": 8, "bits": 4, "enum": "alarm_condition"}
```

Register som läser olika fält i samma register överlappar inte. En skrivning till ett fält **SHOULD** läsa registret, ändra bara fältets bitar och skriva tillbaka det.

### 4.4 Skalfaktorer

Vissa enheter, särskilt SunSpec-växelriktare och -mätare, skickar ett separat exponentregister för ett värde i stället för en fast skala: värdet är råvärde × 10^exponent, och exponenten kan ändras med enhetens mätområde. `scale_factor` namnger det exponentregistret:

```json
{"name": "AC power", "area": "holding", "address": 40083, "type": "int16", "unit": "W", "scale_factor": "W_SF"},
{"name": "W_SF", "area": "holding", "address": 40084, "type": "int16"}
```

- Det namngivna registret **MUST** vara ett register i samma fil med heltalstyp (`int16` … `uint64`) och utan `bits`, och **MUST NOT** självt ha en `scale_factor`. Om flera register delar namnet gäller det första.
- Bara numeriska typer kan ha `scale_factor` (inte `bool` eller `string`).
- Ett verktyg läser exponentregistret tillsammans med värdet, även när användaren valt att inte visa det. Om exponenten inte kan läsas, eller är ett vaktvärde (§4.2, t.ex. SunSpecs `-32768` = inte implementerat), är värdet inte tillgängligt.
- Vid skrivning läser ett verktyg först exponenten och gör det omvända.

### 4.5 Skrivgränser

`write_min` och `write_max` deklarerar vilka värden ett register accepterar vid skrivning, så att ett verktyg kan vägra ett felaktigt värde innan det når enheten.

- Båda är tal i **fysikaliska enheter**: det värde användaren ser, efter att `scale_factor`, `scale` och `offset` tillämpats. En gräns `0.5` på ett register med `scale` `0.1` motsvarar råvärdet 5.
- Vardera kan utelämnas: en gräns som saknas lämnar den sidan öppen. När båda saknas har registret inga deklarerade gränser (enheten avgör).
- `write_min` **MUST NOT** vara större än `write_max`. Gränserna är inkluderande.
- Ett verktyg **MUST NOT** skicka en skrivning vars fysikaliska värde ligger under `write_min` eller över `write_max`, och **SHOULD** tala om för användaren vilken gräns som överskreds.
- De gäller det värde användaren begär, innan det omvandlas till råvärde och avrundas. Ett värde inom gränserna som ändå inte ryms i registrets typ vägras av de vanliga typkontrollerna.
- De saknar betydelse för `bool`- och `string`-register och för register som inte går att skriva (`access` `"R"`) och ignoreras där.

```json
{"name": "Setpoint", "area": "holding", "address": 100, "type": "uint16", "scale": 0.1, "unit": "°C", "access": "RW", "write_min": 5, "write_max": 30}
```

### 4.6 Referensvärden

`reference` anger ett värde som en frisk enhet är känd för att ha i det här registret (ett modellnummer, en fast protokollidentifierare, en tillverkarkod). Ett verktyg kan läsa registret och jämföra det med referensen för att upptäcka fel adress, bas, byteordning eller datatyp innan användaren litar på de övriga värdena. Inte varje enhet har ett sådant register, så de flesta register har ingen `reference`.

- Det är **råvärdet**, före `scale_factor`, `scale` och `offset`, i det värdets JSON-typ: ett heltal (§2.1) för heltalstyper och bitfält, ett tal för `float32` och `float64`, `true` / `false` för `bool`, en sträng för `string`. Det **MUST** rymmas i typen (och i ett bitfälts bredd, eller i `2 × length` tecken för en sträng).
- Kontrollen görs mot registret självt: ett verktyg läser dess `area` och `address` (redan korrigerad för `address_base`) och avkodar dess `type` med dess byte- och ordordning.
- En karta får ha hur många register med `reference` som helst.
- Utfallet av varje kontroll: **träff** (det avkodade råvärdet är lika med referensen), **avvikelse** (det skiljer sig), **misslyckad** (läsningen gav ett fel eller tog för lång tid, så inget är känt), **inte kontrollerad** (registret lästes inte). Ett verktyg **SHOULD** rapportera dem var för sig: en avvikelse tyder på fel karta eller inställningar, en misslyckad läsning på ett anslutnings- eller adresseringsproblem.
- Flyttal jämförs med typens precision (en `float32`-referens jämförs som ett 32-bitars flyttal). Strängar jämförs efter att avslutande NUL-tecken och blanksteg tagits bort.
- En referens är bara ett hjälpmedel för felsökning. Olika byte- eller ordordningar kan avkoda samma byte till samma värde (ett litet eller palindromiskt tal läses likadant i mer än en ordning), så en träff bevisar inte att hela kartan är rätt. Kartor **SHOULD** använda ett särskiljande värde och **SHOULD** ge mer än ett när enheten har flera.
- En `reference` på ett register som inte går att läsa (`access` `"W"`) är ett fel.

```json
{"name": "Manufacturer code", "area": "holding", "address": 768, "type": "uint16", "reference": "0x016A"},
{"name": "Serial prefix", "area": "holding", "address": 770, "type": "uint32", "word_order": "little", "reference": "0x00010002"}
```

### 4.7 Identitetsregister

`role` markerar de register som säger vilken enhet som är ansluten, så att ett verktyg kan kontrollera kartan mot den (§9):

- **`"model"`**: enhetens modellnamn eller -kod. Dess värde, eller dess `enum`-etikett när den har en, jämförs med `models`. En numerisk modellkod ges helst en etikett: `"enum": {"0x016A": "EM-100"}`.
- **`"firmware"`**: firmwareversionen. Ett strängregister läses som text och den första versionssträngen i det används (`"V2.01b"` ger `2.01`). Ett tal ger sitt fysikaliska värde (`102` med `scale` `0.01` ger `1.02`). När flera register har den här rollen sätts deras värden ihop med punkter i filens ordning, vilket passar enheter som håller huvud- och delversion isär, till exempel som två bitfält i ett register (`"bit": 8, "bits": 8` och `"bit": 0, "bits": 8`).
- **`"serial"`**: serienumret. Verktyg **MAY** visa det; det jämförs aldrig.

Högst ett register **MAY** ha rollen `"model"` och högst ett `"serial"`. Ett register med en roll **MUST** gå att läsa. I övrigt är register med roll vanliga register: de läses och visas som andra och får också ha en `reference`.

### 4.8 Identitet från enheten (FC17, FC43)

Vissa enheter säger vad de är med en särskild funktion och har inget identitetsregister. `identify` säger vilken funktion som ska skickas och var i svaret identiteten finns, så att ett verktyg kan kontrollera kartan på samma sätt som med registren i §4.7 (§9). En karta har högst en `identify`.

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

| Nyckel | JSON-typ | Standard | Betydelse |
|---|---|---|---|
| `function` | `17` eller `43` | | `17`: Report Slave ID. `43`: Read Device Identification (encapsulated interface transport, MEI-typ `0x0E`) |
| `fields` | icke-tom array av fältobjekt | | Värdena att plocka ut ur svaret |

Varje fält är ett objekt. `name` är alltid obligatorisk. `role` och övriga nycklar beror på `function`.

| Nyckel | JSON-typ | Standard | Betydelse |
|---|---|---|---|
| `name` | icke-tom sträng | | Namnet som visas för människor |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Vad värdet betyder, som för register (§4.7). Högst en `"model"` och en `"serial"` |
| `offset` | heltal ≥ 0 | | **Endast FC17, obligatorisk.** Fältets position, i byte, i svarsdata. Offset `0` är första byten efter byteantalet, så data är de byte som en enhet räknar upp efter ”byte count” i sin manual |
| `type` | `"uint8"`, `"uint16"`, `"string"` | | **Endast FC17, obligatorisk.** `uint16` är big-endian. `string` är ASCII, med avslutande NUL-tecken och blanksteg borttagna |
| `length` | heltal ≥ 1 | | **Endast FC17.** Längd i byte. Obligatorisk för `string` |
| `enum` | tabellnamn eller tabell på plats | | **Endast FC17.** Översätter ett tal till en etikett (§4.1). En modellkod ges helst en etikett, som sedan jämförs med `models` |
| `object` | heltal 0–255 | | **Endast FC43, obligatorisk.** Objekt-id: `0x00` VendorName, `0x01` ProductCode, `0x02` MajorMinorRevision, `0x03` VendorUrl, `0x04` ProductName, `0x05` ModelName, `0x06` UserApplicationName, `0x80`–`0xFF` enhetsdefinierade |

- **FC43:** ett objekts värde är en ASCII-sträng, med avslutande NUL-tecken och blanksteg borttagna. Ett verktyg begär den åtkomstnivå (basic, regular eller extended) som omfattar varje objekt fälten nämner och följer indikatorn ”more follows” tills det har alla. För `"firmware"` används den första versionssträngen i texten, som för ett strängregister (§4.7).
- **Båda funktionerna:** en enhet svarar på ett unit id, inte en registeradress, så `address_base` gäller inte.
- **Inget värde:** ett svar som är kortare än ett fält behöver, ett undantagssvar, ett objekt som saknas eller en enhet som inte stöder funktionen ger inget värde. Kontrollen är **okänd** (§9), inte en avvikelse.
- **Mer än ett ursprung:** `identify` och register med `role` får båda finnas. När båda ger ett värde för samma roll **SHOULD** ett verktyg använda registren och **MAY** använda `identify` för roller som inget register ger.

### 4.9 Läsning i separata begäranden

Normalt slår en läsare ihop närliggande register till en begäran. Vissa enheter vägrar en begäran som går över gränsen mellan två interna tabeller, trots att varje register i den finns. Två valfria nycklar begränsar hur register slås ihop:

- **`read_alone`**: `true` betyder att registret läses i en begäran som inte innehåller några andra register. Bitfält och andra register som upptar samma ord räknas som samma register.
- **`read_group`**: ett namn. Register med samma namn **MAY** läsas i en begäran, och en begäran **MUST NOT** innehålla register från olika grupper eller ett register utan grupp. Register utan `read_group` slås ihop som förut.

```json
{"name": "Digital input status", "area": "holding", "address": 768, "type": "uint16", "read_group": "status"},
{"name": "Active tariff", "area": "holding", "address": 769, "type": "uint16", "read_group": "status"},
{"name": "Firmware", "area": "holding", "address": 770, "type": "uint16", "read_alone": true}
```

När båda nycklarna finns vinner `read_alone`. Nycklarna begränsar bara sammanslagningen: en läsare får göra fler begäranden än nödvändigt, och `max_read_registers` och `max_read_bits` gäller fortfarande. De handlar bara om hur register begärs, inte om vad de betyder, så en läsare som inte känner till dem läser samma register, hopslagna som den alltid gjort. Därför kräver de ingen ny `mbmap`-version (§8): på en enhet som vägrar den hopslagna begäran misslyckas en äldre läsare precis som den skulle ha gjort utan nycklarna.

### 4.10 Delar av ett block

Vissa enheter håller flera värden i ett block och accepterar bara hela blocket: en skrivning som börjar i mitten, eller inte täcker allt, vägras (undantag `0x02` eller `0x03`). Ett typiskt fall är en SMS-gateway vars block innehåller mottagarens nummer följt av meddelandetexten. Kartan beskriver ett sådant block som **ett** register, som den alltid gjort, och `parts` säger vad som finns i det:

```json
{
  "name": "Add SMS", "area": "holding", "address": 397, "type": "string", "length": 90, "access": "RW",
  "parts": [
    {"name": "Recipient", "offset": 0, "length": 10, "description": "Phone number as 00 + digits (00 stands for +)"},
    {"name": "Text", "offset": 10, "length": 80}
  ]
}
```

| Nyckel | JSON-typ | Standard | Betydelse |
|---|---|---|---|
| `name` | icke-tom sträng | | Namnet som visas för människor |
| `offset` | heltal ≥ 0 | | Delens position i blocket, i **register** från registrets första register |
| `type` | `"string"` eller en numerisk typ (§6) | `"string"` | Hur delen läses och skrivs |
| `length` | heltal ≥ 1 | | Antal register. Obligatorisk för `string`, ignoreras för andra typer |
| `description` | sträng | | Fritext |

- `parts` är bara för ett `string`-register. Den **MUST NOT** vara tom. Varje del **MUST** ligga inom blocket (`offset` plus dess register överstiger inte registrets `length`), och delar **MUST NOT** överlappa. Register som ingen del täcker är tillåtna: de är utfyllnad.
- Registret behåller sin betydelse. En läsare som inte känner till `parts` läser och skriver hela blocket som en sträng, i en begäran, precis som förut, så en sådan karta fortsätter att fungera i varje verktyg.
- Ett verktyg som känner till `parts` **SHOULD** visa varje del som ett eget fält. Vid läsning avkodar det varje del ur blocket, med registrets `byte_order` och `word_order` (§6). Vid skrivning bygger det **hela** blocket av delarna och skickar det i en begäran (FC16): en del som användaren lämnat tom skickas som nollbyte, så ett tomt fält behåller aldrig ett gammalt värde av misstag. Ett verktyg **MUST NOT** skicka en skrivning som bara täcker vissa delar, eftersom enheten vägrar den.
- En `string`-del är ASCII, utfylld med NUL-tecken upp till sin `length`. Verktyget **MUST** vägra en text längre än `2 × length` tecken. En numerisk del kodas som vanligt (§6).
- `access` är registrets: delar kan inte vara mer skrivbara än blocket.
- `parts` beskriver bara ett registers innehåll, så den kräver ingen ny `mbmap`-version (§8). Läsare som ignorerar den beter sig som förut.

#### Bitfält i ett ord

Vissa enheter håller flera inställningar i ett ord som de bara accepterar **helt**: en skrivning som sätter en bit nollställer de andra. Samma nyckel `parts` beskriver ett sådant ord på ett `uint16`-, `uint32`- eller `uint64`-register. Registret förblir ett vanligt tal, så en läsare som inte känner till `parts` läser och skriver det precis som förut.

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

| Nyckel | JSON-typ | Standard | Betydelse |
|---|---|---|---|
| `name` | icke-tom sträng | | Namnet som visas för människor |
| `bit` | heltal ≥ 0 | | Fältets lägsta bit, 0 = minst signifikanta biten i värdet avkodat med registrets `byte_order` och `word_order` (§6) |
| `bits` | heltal ≥ 1 | `1` | Fältets bredd |
| `enum` | sträng | | Namnet på en översättningstabell (§4.1) för fältets värde |
| `description` | sträng | | Fritext |

- `bit` + `bits` **MUST NOT** överstiga registrets bredd (16, 32 eller 64). Fält **MUST NOT** överlappa. Bitar som inget fält täcker är tillåtna: de är oanvända eller reserverade.
- Ett bitfält har ingen `offset`, `length` eller `type`: de hör till delarna i ett `string`-register, och de två slagen blandas inte i ett register.
- Ett verktyg som känner till `parts` **SHOULD** visa varje fält för sig. Vid läsning plockar det ut fältet ur det avkodade värdet. Vid skrivning bygger det **hela** värdet av fälten (ett fält som användaren inte satt skickas som 0) och skriver ordets alla register i en begäran (FC16). Det **MUST NOT** skicka en skrivning som bara täcker vissa fält eller register.
- `access` är registrets. Skrivskyddade bitfält i ett läsbart register använder fortfarande `bit` och `bits` på själva registret (§4.3); `parts` är för ord som måste skrivas hela.
- Register som använder den här `parts` klarar inte valideringen i en äldre validerare (`bad-parts`: före det här tillägget fanns `parts` bara för strängar), men läsare som ignorerar `parts` läser registret som förut. Därför behövs ingen ny `mbmap`-version (§8).

### 4.11 Läsningar med andra funktionskoder

Vissa enheter lämnar en del av sitt aktuella tillstånd bara genom en funktion som inte läser något av de fyra områdena (§5), till exempel en statusbyte som läses med Read Exception Status (FC07). `function_reads` räknar upp sådana läsningar. Det är en nyckel på översta nivån, en icke-tom array:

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

| Nyckel | JSON-typ | Standard | Betydelse |
|---|---|---|---|
| `name` | icke-tom sträng, obligatorisk | | Namnet som visas för människor |
| `function` | heltal, obligatorisk | | Funktionskoden, en av dem i nästa tabell |
| `description` | sträng | | Fritext |
| `fields` | icke-tom array av fältobjekt, obligatorisk | | Värdena att plocka ut ur svaret |

| `function` | Namn | Data i begäran | Svar |
|---|---|---|---|
| `7` | Read Exception Status | inga | en statusbyte |

Varje fält är ett värde i statusbyten:

| Nyckel | JSON-typ | Standard | Betydelse |
|---|---|---|---|
| `name` | icke-tom sträng, obligatorisk | | Namnet som visas för människor |
| `bit` | heltal `0`–`7` | | Värdets lägsta bit, 0 = minst signifikant. Utan `bit` är värdet hela byten, 0 till 255 |
| `bits` | heltal `1`–`8` | `1` | Värdets bredd. Kräver `bit`, och `bit` + `bits` **MUST NOT** överstiga 8 |
| `enum` | tabellnamn eller tabell på plats | | Översätter värdet till en etikett (§4.1) |
| `description` | sträng | | Fritext |

- **Listan över funktioner är sluten.** En karta är data skriven av någon annan, och ett verktyg läser den utan att fråga om varje begäran, medan en funktionskod som verktyget inte förstår kan ändra eller starta om enheten. Därför kan en karta inte ange någon annan funktion, varken offentlig eller användardefinierad, och kan inte ge data till begäran. En funktion läggs till i den här specifikationen bara när den inte gör annat än att läsa, och dess begäran och svar är definierade här.
- Ett verktyg **MUST NOT** skicka en funktion som tabellen i dess version av specifikationen inte tar upp, även om användaren skulle bekräfta den. Det hoppar över den posten och läser resten av kartan.
- Begäran är enbart funktionskoden. En karta har högst en post per funktion.
- Värdena är skrivskyddade: ett fält kan inte skrivas.
- En enhet svarar på ett unit id, inte en registeradress, så `address_base` gäller inte.
- **Inget värde:** ett undantagssvar, inget svar, ett svar som inte är en statusbyte, eller en enhet eller gateway som inte stöder funktionen ger inget värde. Det är inte ett fel i kartan, och registren läses som vanligt. Modbus definierar FC07 för seriella linjer, så en Modbus TCP-gateway kan vägra den.
- Vad varje bit i FC07-byten betyder beror på enheten.
- `function_reads` lägger till värden och ändrar inget annat, så en läsare som ignorerar den beter sig som förut och ingen ny `mbmap`-version behövs (§8).

## 5. Områden och adresser

| `area` | Enhet | Läsning | Skrivning | Tillåten `access` |
|---|---|---|---|---|
| `coil` | bit | FC01 | FC05 / FC15 | `R`, `W`, `RW` |
| `discrete` | bit | FC02 | — | `R` |
| `input` | 16-bitarsregister | FC04 | — | `R` |
| `holding` | 16-bitarsregister | FC03 | FC06 / FC16 | `R`, `W`, `RW` |

Med `address_base` `0` är `address` adressen som skickas på ledningen (0–65535). Med `address_base` `1` är adressen på ledningen `address − 1` (1–65536), som i manualer som numrerar register från 1.

Den 5- och 6-siffriga ”Modicon”-notationen (`40001`, `300010`) är **inte** giltig i `address`. Skriv den som område och nummer: `40001` är `"area": "holding"`, `"address": 1`, med `"address_base": 1`.

## 6. Typer, byteordning och ordordning

| `type` | Register | Anmärkningar |
|---|---|---|
| `bool` | — | I `coil`/`discrete`: en bit. I `input`/`holding`: en bit i ett register, så `bit` krävs |
| `int16`, `uint16` | 1 | |
| `int32`, `uint32`, `float32` | 2 | Flyttal är IEEE 754 |
| `int64`, `uint64`, `float64` | 4 | |
| `string` | `length` | 2 ASCII-tecken per register. Avslutande NUL-tecken och blanksteg tas bort vid läsning |

Två oberoende inställningar säger hur byten i ett värde kommer:

- **`byte_order`**, inom varje 16-bitarsregister: `"big"` skickar den höga byten först (Modbus-standarden), `"little"` den låga först.
- **`word_order`**, mellan registren i ett 32- eller 64-bitarsvärde: `"big"` lägger det mest signifikanta registret först (på lägsta adressen), `"little"` det minst signifikanta.

Nycklarna på översta nivån sätter filens standard; ett registers `byte_order` och `word_order` ersätter var för sig (ett register som bara sätter `"word_order": "little"` behåller filens byteordning).

| Typ | `byte_order` | `word_order` |
|---|---|---|
| `bool` | används inte | används inte |
| `int16`, `uint16` | byter plats på registrets två byte | används inte (ett register) |
| `int32`, `uint32`, `float32` | byter plats på de två byten i varje register | vilket av de 2 registren som är det höga ordet |
| `int64`, `uint64`, `float64` | byter plats på de två byten i varje register | `"little"` vänder ordningen på alla 4 register |
| `string` | `"big"`: först mottagna byten är första tecknet; `"little"`: andra mottagna byten är första tecknet | används inte (registren läses i adressordning) |

För 64-bitarsvärden vänder little-ordordning hela sekvensen på fyra register; den byter inte två 32-bitarshalvor var för sig.

Ordningen på ledningen för 32-bitarsvärdet `0x0A0B0C0D`:

| `byte_order` | `word_order` | Byte på ledningen | Vanligt namn |
|---|---|---|---|
| `big` | `big` | `0A 0B 0C 0D` | Modbus-standard |
| `big` | `little` | `0C 0D 0A 0B` | "word swap", används av många mätare och PLC:er |
| `little` | `big` | `0B 0A 0D 0C` | "byte swap" (sällsynt) |
| `little` | `little` | `0D 0C 0B 0A` | little-endian |

## 7. Validering

Läsare **SHOULD** rapportera varje problem med en av koderna nedan och en [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) till värdet (`/registers/3/address`, `/enums/relay`), så att verktyg är överens om vad som är fel. Problem som gäller hela filen har ingen pekare. Ett **fel** gör filen ogiltig. En **varning** rapporteras men filen kan användas.

| Kod | Allvar | När |
|---|---|---|
| `not-utf8` | fel | Filen är inte giltig UTF-8 |
| `not-json` | fel | Filen är inte ett enda giltigt JSON-objekt, eller upprepar en nyckel i ett objekt. Rapporteras för hela filen: tolkar placerar syntaxfel på olika ställen, så positionen hör hemma i meddelandet |
| `bad-json-type` | fel | En känd nyckel har fel JSON-typ (en sträng där ett tal väntas, `null`, …) |
| `missing-key` | fel | `mbmap`, `vendor`, `model` eller `registers` saknas (för hela filen), eller ett register saknar `name`, `area`, `address` eller `type`, eller den är tom (på registret) |
| `bad-meta-value` | fel | En nyckel på översta nivån har ett värde utanför tillåten mängd eller intervall, inklusive `mbmap` annat än `2` |
| `bad-area` | fel | Okänd `area`, eller inte skriven med gemener |
| `bad-type` | fel | Okänd `type`, eller inte skriven med gemener |
| `type-area` | fel | En annan typ än `bool` i `coil` eller `discrete` |
| `bad-address` | fel | `address` är inte ett heltal |
| `address-range` | fel | Adressen är under `address_base`, eller värdet går förbi adress 65535 |
| `missing-bit` | fel | `bool` i `input`/`holding` utan `bit` |
| `bad-bit` | fel | `bit` utanför `0`–`15` |
| `missing-length` | fel | `string` utan `length` |
| `bad-length` | fel | `length` är inte ett heltal ≥ 1 |
| `bad-access` | fel | Okänd `access` (eller inte med versaler), eller inte tillåten för `area` |
| `bad-byte-order` | fel | Ett registers `byte_order` eller `word_order` är varken `"big"` eller `"little"` |
| `bad-enum` | fel | En enum-tabell (§2.2) har en nyckel som inte är heltal, en tom etikett, ett upprepat värde eller inga poster, eller ett namn i `enums` är inte `a`–`z`, `0`–`9`, `_` |
| `bad-sentinel` | fel | `sentinels` namnger en typ utan stöd, eller en tabell är ogiltig (§2.2) eller har ett värde som inte ryms i typen |
| `bad-bits` | fel | `bits` är inte ett heltal 1 till 16, används på en annan typ än `uint16` eller utanför `input`/`holding`, saknar `bit`, eller `bit` + `bits` överstiger 16 |
| `unknown-enum` | fel | `enum` namnger en tabell som `enums` inte definierar |
| `bad-write-limit` | fel | `write_min` är större än `write_max` |
| `bad-reference` | fel | `reference` är inte ett giltigt råvärde för registrets `type` (inte heltal, utanför typens område, bredare än bitfältet, inte booleskt för `bool`, inte ett ändligt tal för flyttal, längre än strängen), eller sitter på ett register som inte går att läsa |
| `unknown-scale-factor` | fel | `scale_factor` namnger inget register i filen (register med fel räknas inte) |
| `bad-scale-factor` | fel | `scale_factor` sitter på en `bool` eller `string`, eller namnger ett register som inte är ett helt heltal (flyttal, `bool`, `string` eller bitfält) eller som självt har en `scale_factor` |
| `bad-version` | fel | `firmware_min` eller `firmware_max`, i filen eller ett register, är inte en versionssträng (§3.2) |
| `bad-firmware-range` | fel | `firmware_min` är senare än `firmware_max`, i filen eller ett register |
| `bad-source` | fel | Ett element i `sources` är inte ett objekt med icke-tom `title`, eller har `version`, `date`, `url`, `note`, `accessed` eller `sha256` i fel form |
| `bad-role` | fel | `role` är inte `"model"`, `"firmware"` eller `"serial"`, sitter på ett register som inte går att läsa, eller `"model"` eller `"serial"` används mer än en gång |
| `bad-identify` | fel | `identify` är ogiltig (§4.8): `function` är inte `17` eller `43`, `fields` är tom, eller ett fält saknar `name`, har en okänd eller upprepad `role` för `"model"` eller `"serial"`, eller bryter mot reglerna för sin funktion (FC17: saknad eller negativ `offset`, saknad eller okänd `type`, `string` utan `length`, en `enum` som inte namnger någon tabell eller inte är en giltig tabell, ett `object`; FC43: saknat `object` eller utanför 0–255, en `offset`, `type`, `length` eller `enum`) |
| `bad-parts` | fel | `parts` är tom, sitter på ett register som varken är en `string` med giltig `length` eller en `uint16`, `uint32` eller `uint64`, eller har en del utan `name` eller `offset`, med negativ `offset`, okänd `type` eller `bool`, en `string`-del utan `length`, en del som går utanför blocket eller överlappande delar. På ett `uint16`-, `uint32`- eller `uint64`-register är delarna bitfält, och då är det en del utan `bit`, med negativ `bit`, `bits` under 1, med `offset`, `length` eller `type`, ett fält utanför registrets bredd eller överlappande fält; en `enum` som inte namnger någon tabell är `unknown-enum` (§4.10) |
| `bad-function-read` | fel | `function_reads` är ogiltig (§4.11): den är tom, eller en post inte är ett objekt, saknar `name`, har en `function` som inte finns i tabellen i §4.11 eller används två gånger, har en `request` eller saknar `fields`; eller ett fält inte är ett objekt, saknar `name`, har en `bit` utanför `0`–`7`, `bits` utan `bit` eller förbi byten 8 bitar, eller en `enum` som inte namnger någon tabell eller inte är en giltig tabell; eller en `description` inte är en sträng |
| `no-rows` | varning | `registers` är tom |
| `duplicate-name` | varning | Ett `name` används mer än en gång av register vars firmwareintervall överlappar (§3.2) |
| `model-list` | varning | `model` räknar upp enheter åtskilda av " / "; ange familjens namn och räkna upp enheterna i `models` (§3.2) |
| `overlap` | varning | Ett värde börjar inne i registren för ett annat värde i samma område, vilket oftast betyder fel adress eller typ. Register som börjar på samma adress är alternativa avläsningar av samma data (t.ex. en kod läst som tal och som text) och räknas aldrig som överlapp; inte heller bitarna och bitfälten i ett register (`bool` + `bit`, `uint16` + `bit` + `bits`), eller register vars firmwareintervall inte överlappar |
| `firmware-outside-map` | varning | Ett registers firmwareintervall har inga versioner gemensamt med filens, så det gäller aldrig |
| `bad-read` | fel | `read_group` är en tom sträng |
| `unknown-key` | varning | Ett register har en nyckel som inte finns i den här specifikationen och inte börjar med `x_` |
| `unused-write-limit` | varning | `write_min` eller `write_max` sitter på ett register där den inte har någon effekt (`bool`, `string` eller `access` `"R"`) |
| `unused-bit` | varning | `bit` sitter på ett register där den inte har någon effekt (alla typer utom `bool`, om inte `bits` också sitter på en `uint16`) |

Ett register med ett fel i `name`, `area`, `address` eller `type` kontrolleras inte vidare. Ett register med något fel över huvud taget utelämnas ur `overlap`-kontrollen.

[JSON Schema](schema/mbmap-2.schema.json) kontrollerar strukturen, JSON-typerna och värdeområdena; reglerna som knyter samman flera värden (`unknown-enum`, skalfaktorer, `overlap`, `address-range`, `bad-reference` mot typen, dubbla nycklar) kräver kod. Katalogen [`tests/`](tests/) innehåller exempelfiler med de diagnoser var och en måste ge, så att varje implementation kan kontrollera sig mot dem.

## 8. Kompatibilitet och versioner

- Läsare **MUST** ignorera nycklar de inte känner till, på översta nivån och i register. Så öppnas nyare filer i äldre läsare.
- Nycklar som är specifika för en tillverkare eller ett verktyg **SHOULD** börja med `x_` (`"x_modbench_icon"`, `"x_alarm_high"`), så att de aldrig krockar med framtida versioner av den här specifikationen. Deras värden **MAY** vara av vilken JSON-typ som helst.
- `mbmap` är **huvudversionen**. En läsare **MUST** vägra en fil vars `mbmap` den inte stöder och **SHOULD** säga vilken version den hittade.
- Nya valfria nycklar som äldre läsare tryggt kan ignorera läggs till utan att `mbmap` ändras. En nyckel vars innebörd en äldre läsare skulle få fel genom att ignorera den kräver en ny huvudversion.
- Schemafilen har namn efter huvudversionen (`mbmap-2.schema.json`) och får inom den bara valfria nycklar.

## 9. Kontrollera en karta mot den anslutna enheten

Ett verktyg som läser identitetsregistren (§4.7), eller det identitetssvar som `identify` beskriver (§4.8), från den anslutna enheten **SHOULD** jämföra dem med kartan, så att användaren inte litar på värdena i en karta skriven för en annan modell eller firmware. Det kan också låta användaren ange modell eller firmware för hand när enheten inte rapporterar dem.

Varje kontroll har ett av tre utfall:

| Utfall | Modell | Firmware |
|---|---|---|
| **träff** | Enhetens modell, jämförd utan hänsyn till versaler och omgivande blanksteg, är en av `models` (eller `model`) | Enhetens version ligger inom `firmware_min` … `firmware_max` |
| **avvikelse** | Den är inte det | Den ligger utanför intervallet |
| **okänd** | Kartan har inget `"model"`-register, det gick inte att läsa eller det gav inget värde | Kartan har inget `"firmware"`-register, det gick inte att läsa, ingen versionssträng hittades i det, eller kartan deklarerar inget intervall |

Vad ett verktyg gör i varje fall:

- **träff**: inget att rapportera; verktyget **MAY** visa att enheten känts igen.
- **avvikelse**: verktyget **SHOULD** varna tydligt, säga vad kartan väntar sig och vad enheten rapporterade, och **SHOULD** be om bekräftelse före den första skrivningen till enheten. Det **MUST NOT** sluta läsa på grund av den: läsning är ofarlig, och användaren kan veta bättre (en omärkt enhet, en nyare firmware som behållit samma register).
- **okänd**: inget problem. De flesta enheter rapporterar varken modell eller firmware, och de flesta kartor gäller all firmware. Verktyget **MUST NOT** behandla det som en avvikelse och **MAY** nämna att kartan deklarerar ett firmwareintervall som inte kunde kontrolleras.

Register med eget firmwareintervall (§3.2):

- När firmware är **känd** **SHOULD** ett verktyg bara använda de register vars intervall omfattar den: de andra finns inte på den här enheten, och ett registernamn som delas av flera firmwareintervall pekar då ut ett register.
- När firmware är **okänd** **SHOULD** ett verktyg läsa alla register och **SHOULD** visa vilka som beror på firmware (t.ex. ”firmware 2.1 och senare”), och **MAY** låta användaren välja version.

En karta utan `models`, `firmware_min`, `firmware_max` och identitetsregister kontrolleras inte mot något, vilket är rätt för en karta som gäller alla enheter av sin modell.

## 10. Äldre filer

Version 1 av formatet, baserad på CSV, är föråldrad. Nya läsare behöver inte stödja den; filer i det formatet kan konverteras med [`tools/migrate/migrate.py`](tools/migrate/migrate.py) (se [legacy/v1](https://github.com/nobrega8/mbmap-library/tree/legacy/legacy/v1)).
