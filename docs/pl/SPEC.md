# `.mbmap` — format Modbus Map, wersja 2

Plik `.mbmap.json` opisuje mapę rejestrów Modbus jednego modelu urządzenia: kto je produkuje, jak się z nim komunikować i co oznacza każdy rejestr. Jest to dokument JSON, więc każdy język może go odczytać standardowym parserem JSON, a jego strukturę opisuje [JSON Schema](schema/mbmap-2.schema.json).

Słowa kluczowe **MUST**, **SHOULD** i **MAY** są używane jak w [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119): **MUST** oznacza wymóg, **SHOULD** zalecenie (z uzasadnionymi wyjątkami), a **MAY** możliwość. To tłumaczenie zachowuje te słowa po angielsku, aby ułatwić porównanie z oryginałem.

## 1. Przykład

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

Kompletny przykład znajduje się w [examples/example-corp/em-100.mbmap.json](examples/example-corp/em-100.mbmap.json).

## 2. Plik

- Mapa to jeden obiekt JSON ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)) zakodowany w UTF-8. Czytniki **MUST** akceptować i ignorować początkowy BOM. Programy zapisujące **SHOULD NOT** go dodawać.
- Nazwa pliku kończy się na `.mbmap.json`.
- Mapa napisana w języku innym niż angielski ma kod języka przed nazwą pliku, małymi literami: ISO 639-1 oraz, gdy dialekt ma znaczenie, region ISO 3166-1 (`pt-br-st9250r.mbmap.json` dla angielskiego `st9250r.mbmap.json`). Tłumaczy się tylko tekst swobodny; każdy klucz i każda wartość odczytywana przez narzędzie pozostają bez zmian. Zobacz [CONTRIBUTING.md](CONTRIBUTING.md#maps-in-other-languages).
- Obiekt **MUST NOT** powtarzać klucza. Parsery JSON różnie traktują zduplikowane klucze, dlatego plik, który je zawiera, jest nieprawidłowy.
- Łańcuchy znaków są używane tak, jak zostały zapisane: nie są przycinane, a w wartościach wyliczeniowych wielkość liter ma znaczenie (`"holding"`, nie `"Holding"`).
- `null` z JSON nie jest poprawną wartością żadnego klucza; zamiast tego pomija się klucz.
- JSON nie ma komentarzy. Uwagi dotyczące całego pliku trafiają do `notes`, a uwaga o jednym rejestrze do jego `comment`. Oba to tekst swobodny, który narzędzia **MAY** wyświetlać i **MUST NOT** interpretować.
- Programy zapisujące **SHOULD** stosować układ z §1: wcięcie dwóch spacji i po jednym wierszu na rejestr oraz na tabelę `enums`/`sentinels`, tak aby zmiana jednego rejestru była różnicą w jednym wierszu.
- `$schema` jest opcjonalny i wskazuje edytorom JSON Schema. Czytniki **MUST** go ignorować.

### 2.1 Liczby całkowite

Tam, gdzie wartość jest **liczbą całkowitą**, **MAY** być zapisana jako liczba całkowita JSON (`1040`) albo jako łańcuch zawierający liczbę dziesiętną lub szesnastkową z `0x` (`"0x0410"`). Łańcuchy zachowują zapis szesnastkowy, którego instrukcje używają dla adresów i identyfikatorów, i przenoszą wartości 64-bitowe, których nie każdy parser JSON odczytuje dokładnie jako liczby (powyżej 2^53). Klucze tabel `enums` i `sentinels` są zawsze łańcuchami w tych samych dwóch postaciach.

### 2.2 Tabele

**Tabela** przypisuje etykiety surowym wartościom: to obiekt, którego klucze są liczbami całkowitymi zapisanymi jako łańcuchy (§2.1), a wartości niepustymi etykietami, na przykład `{"0": "Stopped", "1": "Idle", "0xFFFF": "Unimplemented"}`. Tabela ma co najmniej jeden wpis, a dwa klucze **MUST NOT** oznaczać tej samej wartości (`"1"` i `"0x1"`).

## 3. Klucze najwyższego poziomu

`mbmap`, `vendor`, `model` i `registers` są wymagane. Wszystkie pozostałe klucze są opcjonalne; gdy ich brakuje, obowiązuje wartość domyślna.

| Klucz | Typ JSON | Domyślnie | Znaczenie |
|---|---|---|---|
| `mbmap` | liczba całkowita `2` | | Wersja formatu (§3.1, §8) |
| `vendor` | niepusty łańcuch | | Producent |
| `model` | niepusty łańcuch | | Model lub rodzina modeli w postaci pokazywanej ludziom |
| `models` | tablica niepustych łańcuchów | `[model]` | Każda nazwa lub kod modelu, którego dotyczy mapa (§3.2) |
| `vendor_website` | łańcuch: domena lub adres URL `http(s)://` | | Strona producenta, np. `se.com` lub `https://www.se.com` |
| `description` | łańcuch | | Krótki opis |
| `revision` | liczba całkowita ≥ 1 | | Rewizja treści tej mapy (§3.1) |
| `revised` | łańcuch `YYYY-MM-DD` | | Data tej rewizji |
| `firmware` | łańcuch | | Swobodny tekst o oprogramowaniu, którego dotyczy mapa |
| `firmware_min` | łańcuch wersji (§3.2) | | Najstarsze oprogramowanie, którego dotyczy mapa |
| `firmware_max` | łańcuch wersji (§3.2) | | Najnowsze oprogramowanie, którego dotyczy mapa |
| `source` | łańcuch | | Swobodne streszczenie pochodzenia mapy |
| `sources` | tablica obiektów źródeł | | Dokumenty, na podstawie których sporządzono lub sprawdzono mapę (§3.3) |
| `notes` | tablica łańcuchów | | Swobodne uwagi o pliku |
| `protocol` | `"tcp"`, `"rtu"`, `"tcp+rtu"` | `"tcp+rtu"` | Transporty obsługiwane przez urządzenie |
| `unit_id` | liczba całkowita `0`–`255` | `1` | Domyślny unit id / slave id |
| `port` | liczba całkowita `1`–`65535` | `502` | Domyślny port TCP |
| `baudrate` | liczba całkowita | `9600` | Domyślna prędkość transmisji RTU |
| `parity` | `"N"`, `"E"`, `"O"` | `"E"` | Domyślna parzystość RTU |
| `databits` | `7`, `8` | `8` | Domyślna liczba bitów danych RTU |
| `stopbits` | `1`, `2` | `1` | Domyślna liczba bitów stopu RTU |
| `byte_order` | `"big"`, `"little"` | `"big"` | Domyślna kolejność bajtów w każdym rejestrze (§6) |
| `word_order` | `"big"`, `"little"` | `"big"` | Domyślna kolejność rejestrów w wartości wielorejestrowej (§6) |
| `address_base` | `0`, `1` | `0` | Czy `address` liczony jest od 0, czy od 1 (§5) |
| `max_read_registers` | liczba całkowita `1`–`125` | `125` | Największy blok przyjmowany przez urządzenie w jednym odczycie (FC03/04) |
| `max_read_bits` | liczba całkowita `1`–`2000` | `2000` | Największy blok przyjmowany przez urządzenie w jednym odczycie (FC01/02) |
| `enums` | obiekt: nazwa → tabela | | Nazwane tabele tłumaczeń (§4.1). Nazwy używają `a`–`z`, `0`–`9` i `_` |
| `sentinels` | obiekt: typ → tabela | | Zarezerwowane surowe wartości dla typu całkowitego (§4.2) |
| `identify` | obiekt | | Jak odczytać tożsamość urządzenia funkcją Report Slave ID (FC17) lub Read Device Identification (FC43) (§4.8) |
| `function_reads` | tablica obiektów odczytu funkcją | | Odczyty wykonywane kodem funkcji spoza czterech obszarów danych (§4.11) |
| `registers` | tablica obiektów rejestrów | | Rejestry (§4) |

Wartości połączenia są **domyślne**: użytkownik nadal może je zmienić podczas łączenia.

### 3.1 Wersja formatu i rewizja mapy

Mapę opisują dwie liczby, a zmieniają się one z różnych powodów:

- **`mbmap`, wersja formatu**, mówi, której wersji tej specyfikacji trzyma się plik, aby czytnik wiedział, czy potrafi go odczytać (§8). Jest taka sama dla wszystkich map zapisanych według tej specyfikacji i zmienia się tylko wtedy, gdy zmienia się format.
- **`revision`, rewizja mapy**, mówi, którym wydaniem treści tej mapy jest plik. Zaczyna się od `1` i **SHOULD** rosnąć o jeden przy każdej opublikowanej zmianie, która wpływa na sposób odczytu lub zapisu urządzenia: rejestr, domyślną wartość połączenia, tabelę, zakres oprogramowania lub model. **MAY** pozostać bez zmian przy poprawkach samego tekstu swobodnego (`description`, `notes`, `comment`, `source`). `revised` to data tej zmiany.

Narzędzie, które ma dwie kopie tej samej mapy (te same `vendor` i `model`), **SHOULD** uznać za nowszą tę z wyższą `revision` i **MAY** zaproponować ją użytkownikowi. Mapy bez `revision` nie da się w ten sposób porównać. Rewizja nie jest wersją oprogramowania urządzenia: oprogramowanie należy do §3.2.

### 3.2 Modele i oprogramowanie

Mapa dotyczy modeli z `models`, a gdy brak `models`, samego `model`. `model` to nazwa pokazywana ludziom: jedno urządzenie albo nazwa rodziny lub serii, gdy mapa obejmuje kilka (`"PM5100 and PM5300 series"`), a nie lista urządzeń. `models` wymienia każdą nazwę i kod, jaki urządzenie może zgłosić, aby narzędzie mogło go porównać z podłączonym urządzeniem (§9):

```json
"model": "PM5100 and PM5300 series",
"models": ["PM5110", "PM5111", "PM5310", "PM5320", "PM5330"]
```

`firmware_min` i `firmware_max` mówią, których wersji oprogramowania dotyczy mapa. Oba są opcjonalne: bez nich mapa dotyczy każdego oprogramowania i tak też należy postąpić, gdy wersja jest nieznana. `firmware` pozostaje dostępny dla wszystkiego, czego zakres nie wyrazi ("2.x, except 2.3 beta").

**Łańcuch wersji** to jedna lub więcej liczb całkowitych rozdzielonych kropkami: `"2"`, `"2.1"`, `"1.02.7"`. Składniki porównuje się jak liczby od lewej (`"1.10"` jest nowsza niż `"1.9"`, a `"1.02"` to to samo co `"1.2"`), więc wersje zapisuje się tak, jak zgłasza je urządzenie. Ograniczenie obejmuje każdą wersję, która się od niego zaczyna:

- `firmware_min` `"2.1"` obejmuje `2.1`, `2.1.4` i `3.0`, ale nie `2.0.9`;
- `firmware_max` `"2"` obejmuje każde `2.x` i `2.x.y`, ale nie `3.0`; `firmware_max` `"2.3"` obejmuje `2.3.7`, ale nie `2.4`.

Zatem `"firmware_min": "1", "firmware_max": "2"` czyta się jako „oprogramowanie 1.x i 2.x”. `firmware_min` **MUST NOT** być późniejsza niż `firmware_max`.

**Rejestry zależne od oprogramowania.** Rejestr może mieć własne `firmware_min` i `firmware_max`, o tym samym znaczeniu, gdy istnieje tylko w niektórych wersjach oprogramowania. Dzięki temu jeden plik wystarcza dla rewizji oprogramowania różniących się kilkoma rejestrami. Rejestr bez nich obowiązuje wszędzie tam, gdzie obowiązuje mapa. Dwa rejestry mogą mieć wspólne `name` (i adres), gdy ich zakresy oprogramowania się nie nakładają: narzędzie używa tego, który pasuje do urządzenia.

Przykład: oprogramowanie 2.1 przeniosło licznik energii i dodało rejestr współczynnika mocy:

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

Gdy różnice są duże (zmienia się większość adresów lub ustawienia połączenia), czytelniejsze są osobne pliki: jedna mapa na zakres oprogramowania, każda z własnymi `firmware_min` i `firmware_max`.

### 3.3 Źródła

`sources` zapisuje dokumenty, na podstawie których sporządzono lub sprawdzono mapę, aby czytelnik mógł je znaleźć i wiedział, którego wydania użyto. Każdy element to obiekt:

| Klucz | Typ JSON | Znaczenie |
|---|---|---|
| `title` | niepusty łańcuch, wymagany | Tytuł dokumentu, np. `"EM530/EM540 Modbus communication protocol"` |
| `version` | łańcuch | Wydanie lub rewizja dokumentu, tak jak na nim wydrukowano |
| `date` | łańcuch `YYYY`, `YYYY-MM` lub `YYYY-MM-DD` | Data publikacji tego wydania |
| `url` | adres URL `http(s)://` | Gdzie znajduje się dokument |
| `note` | łańcuch | Której części użyto albo jak sprawdzono mapę (np. `"tables 4.1-4.24"`, `"tested on a device with firmware 2.1"`) |
| `accessed` | łańcuch `YYYY-MM-DD` | Kiedy dokument pobrano lub przeczytano, bo dokument pod tym samym adresem może się zmienić bez nowej wersji |
| `sha256` | łańcuch 64 cyfr szesnastkowych | SHA-256 użytego pliku, aby czytelnik mógł stwierdzić, czy dokument pod `url` jest nadal ten sam |

```json
"sources": [
  {"title": "EM530/EM540 Modbus communication protocol", "version": "1.3", "date": "2024-02-13", "url": "https://www.gavazziautomation.com/...", "note": "tables 4.1-4.24", "accessed": "2026-11-14", "sha256": "9f2b…"}
]
```

`sha256` pokazano powyżej w skrócie; w pliku są to wszystkie 64 cyfry szesnastkowe. Narzędzie **MAY** porównać go z pobranym dokumentem i ostrzec, gdy się różnią: dokument zaktualizowano i mapę być może trzeba sprawdzić ponownie.

`source` pozostaje jednowierszowym, swobodnym streszczeniem dla ludzi i dla map, których źródeł nie znamy tak szczegółowo. Mapa **MAY** mieć oba.

## 4. Rejestry

Każdy element `registers` to obiekt. `name`, `area`, `address` i `type` są wymagane; wszystkie pozostałe klucze są opcjonalne, a gdy ich brakuje, obowiązuje wartość domyślna.

| Klucz | Typ JSON | Domyślnie | Znaczenie |
|---|---|---|---|
| `name` | niepusty łańcuch | | Nazwa zmiennej. **SHOULD** być unikalna w pliku |
| `group` | łańcuch | | Swobodne grupowanie do wyświetlania (np. `Measurements`) |
| `area` | `"coil"`, `"discrete"`, `"input"`, `"holding"` | | Obszar danych Modbus (§5) |
| `address` | liczba całkowita (§2.1) | | Adres pierwszego rejestru / bitu (§5) |
| `type` | zobacz §6 | | Typ danych |
| `length` | liczba całkowita ≥ 1 | | Liczba rejestrów. Wymagana dla `string`, poza tym ignorowana |
| `bit` | liczba całkowita `0`–`15` | | Dla `bool` w `input`/`holding`: który bit rejestru, 0 = najmniej znaczący. Dla pola bitowego `uint16`: jego najniższy bit |
| `bits` | liczba całkowita `1`–`16` | | Dla `uint16` w `input`/`holding`: szerokość pola bitowego zaczynającego się od `bit` (§4.3) |
| `scale` | liczba | `1` | Mnożnik |
| `scale_factor` | łańcuch: `name` rejestru | | Rejestr, którego wartość całkowita jest wykładnikiem dziesiątki dla tego rejestru (§4.4) |
| `offset` | liczba | `0` | Dodawany po przeskalowaniu |
| `unit` | łańcuch | | Jednostka fizyczna (`V`, `kWh`, `°C`…) |
| `access` | `"R"`, `"W"`, `"RW"` | `"R"` | Dozwolone operacje |
| `byte_order` | `"big"`, `"little"` | `byte_order` pliku | Zastępuje domyślną wartość pliku dla tego rejestru (§6) |
| `word_order` | `"big"`, `"little"` | `word_order` pliku | Zastępuje domyślną wartość pliku dla tego rejestru (§6) |
| `write_min` | liczba | | Najmniejsza wartość przyjmowana przy zapisie, w jednostkach fizycznych (§4.5) |
| `write_max` | liczba | | Największa wartość przyjmowana przy zapisie, w jednostkach fizycznych (§4.5) |
| `enum` | łańcuch (nazwa w `enums`) lub tabela | | Etykiety dla wartości całkowitych lub logicznych (§4.1) |
| `reference` | zobacz §4.6 | | Surowa wartość, którą ten rejestr powinien przechowywać na sprawnym urządzeniu |
| `firmware_min` | łańcuch wersji (§3.2) | | Najstarsze oprogramowanie mające ten rejestr |
| `firmware_max` | łańcuch wersji (§3.2) | | Najnowsze oprogramowanie mające ten rejestr |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Ten rejestr identyfikuje urządzenie (§4.7) |
| `read_alone` | wartość logiczna | `false` | Rejestr jest odczytywany osobnym żądaniem (§4.9) |
| `read_group` | niepusty łańcuch | | Rejestr jest odczytywany tylko razem z rejestrami z tej samej grupy (§4.9) |
| `parts` | tablica obiektów | | Nazywa wartości wewnątrz rejestru blokowego albo pola bitowe rejestru słowowego, aby narzędzie mogło je pokazywać i edytować pojedynczo (§4.10) |
| `description` | łańcuch | | Tekst swobodny |
| `comment` | łańcuch | | Swobodna uwaga o rejestrze, dla osób edytujących mapę |

Wartość fizyczna = surowa × 10^`scale_factor` × `scale` + `offset` (bez `scale_factor`: surowa × `scale` + `offset`). Przy zapisie narzędzie wykonuje operację odwrotną i dla typów całkowitych zaokrągla do najbliższej liczby całkowitej.

### 4.1 Tabele tłumaczeń

Wiele rejestrów przechowuje liczbę oznaczającą stan: `0` to zatrzymany, `1` bezczynny, `2` uruchamianie i tak dalej. `enum` zamienia te liczby na etykiety. Jest to:

- **tabela** zapisana w rejestrze: `"enum": {"0": "Stopped", "1": "Idle", "2": "Starting"}`;
- **nazwa tabeli** z `enums` najwyższego poziomu, dzięki czemu ta sama lista jest zapisana tylko raz dla wszystkich rejestrów, które jej używają:

```json
"enums": {
  "run_state": {"0": "Stopped", "1": "Idle", "2": "Starting", "3": "Running", "4": "Fault"}
},
"registers": [
  {"name": "Pump 1 state", "area": "holding", "address": 100, "type": "uint16", "enum": "run_state"},
  {"name": "Pump 2 state", "area": "holding", "address": 101, "type": "uint16", "enum": "run_state"}
]
```

Wartości dopasowuje się do wartości **surowej**, przed `scale` i `offset`. Wartość spoza tabeli jest pokazywana jako zwykła liczba. Przy zapisie narzędzia **SHOULD** proponować etykiety.

### 4.2 Wartości specjalne (sentinel)

Niektóre urządzenia zamiast odczytu odpowiadają zarezerwowaną surową wartością: jedna oznacza „niezaimplementowane”, inna „poza zakresem”, jeszcze inna „usterka czujnika”. `sentinels` deklaruje je dla wszystkich rejestrów danego typu:

```json
"sentinels": {
  "uint16": {"0xFFFF": "Unimplemented", "0xFFFE": "Over range", "0xFFFD": "Under range"},
  "int16": {"0x7FFF": "Unimplemented", "0x7FFE": "Over range", "0x7FFD": "Under range"},
  "uint32": {"0xFFFFFFFF": "Unimplemented"}
}
```

- Kluczami `sentinels` są `int16`, `uint16`, `int32`, `uint32`, `int64`, `uint64`. Tabela dotyczy każdego rejestru tego typu.
- Wartości **MUST** mieścić się w typie i są dopasowywane do wartości **surowej**, przed `scale` i `offset`.
- Gdy odczyt pasuje, narzędzia **SHOULD** pokazać etykietę zamiast liczby i **SHOULD NOT** traktować go jako pomiaru (na wykresach, w limitach ani w średnich).
- Etykieta `enum` dla tej samej surowej wartości ma pierwszeństwo przed wartością specjalną.

### 4.3 Pola bitowe

Niektóre urządzenia pakują kilka małych wartości w jeden rejestr, na przykład cztery 4-bitowe kody alarmów. Rejestr `uint16` z `bit` i `bits` odczytuje jedną z nich: surowa wartość = (rejestr >> `bit`) & (2^`bits` − 1). `bit` + `bits` **MUST NOT** przekraczać 16.

```json
{"name": "Alarm A", "area": "holding", "address": 100, "type": "uint16", "bit": 12, "bits": 4, "enum": "alarm_condition"},
{"name": "Alarm B", "area": "holding", "address": 100, "type": "uint16", "bit": 8, "bits": 4, "enum": "alarm_condition"}
```

Rejestry odczytujące różne pola jednego rejestru nie nakładają się. Zapis pola **SHOULD** odczytać rejestr, zmienić tylko bity pola i zapisać go z powrotem.

### 4.4 Współczynniki skali

Niektóre urządzenia, zwłaszcza falowniki i liczniki SunSpec, zamiast stałej skali przesyłają dla wartości osobny rejestr wykładnika: wartość to surowa × 10^wykładnik, a wykładnik może się zmieniać wraz z zakresem urządzenia. `scale_factor` wskazuje ten rejestr wykładnika:

```json
{"name": "AC power", "area": "holding", "address": 40083, "type": "int16", "unit": "W", "scale_factor": "W_SF"},
{"name": "W_SF", "area": "holding", "address": 40084, "type": "int16"}
```

- Wskazany rejestr **MUST** być rejestrem z tego samego pliku o typie całkowitym (`int16` … `uint64`) i bez `bits`, i **MUST NOT** sam mieć `scale_factor`. Jeśli kilka rejestrów ma tę samą nazwę, liczy się pierwszy.
- `scale_factor` mogą mieć tylko typy liczbowe (nie `bool` ani `string`).
- Narzędzie odczytuje rejestr wykładnika razem z wartością, nawet gdy użytkownik zdecydował go nie pokazywać. Jeśli wykładnika nie da się odczytać albo jest wartością specjalną (§4.2, np. `-32768` w SunSpec = niezaimplementowane), wartość jest niedostępna.
- Przy zapisie narzędzie najpierw odczytuje wykładnik i wykonuje operację odwrotną.

### 4.5 Limity zapisu

`write_min` i `write_max` deklarują, jakie wartości rejestr przyjmuje przy zapisie, aby narzędzie mogło odrzucić złą wartość, zanim dotrze ona do urządzenia.

- Oba są liczbami w **jednostkach fizycznych**: to wartość, którą widzi użytkownik, po zastosowaniu `scale_factor`, `scale` i `offset`. Limit `0.5` na rejestrze ze `scale` `0.1` odpowiada surowej wartości 5.
- Każdy z nich można pominąć: brak limitu pozostawia tę stronę otwartą. Gdy brakuje obu, rejestr nie ma zadeklarowanych limitów (decyduje urządzenie).
- `write_min` **MUST NOT** być większy niż `write_max`. Limity są włączające.
- Narzędzie **MUST NOT** wysłać zapisu, którego wartość fizyczna jest niższa niż `write_min` lub wyższa niż `write_max`, i **SHOULD** powiedzieć użytkownikowi, który limit przekroczono.
- Obowiązują dla wartości, o którą prosi użytkownik, przed przeliczeniem na surową i zaokrągleniem. Wartość mieszcząca się w limitach, która mimo to nie mieści się w typie rejestru, jest odrzucana przez zwykłe kontrole typu.
- Nie mają znaczenia dla rejestrów `bool` i `string` ani dla rejestrów bez możliwości zapisu (`access` `"R"`) i są tam ignorowane.

```json
{"name": "Setpoint", "area": "holding", "address": 100, "type": "uint16", "scale": 0.1, "unit": "°C", "access": "RW", "write_min": 5, "write_max": 30}
```

### 4.6 Wartości referencyjne

`reference` podaje wartość, o której wiadomo, że sprawne urządzenie przechowuje ją w tym rejestrze (numer modelu, stały identyfikator protokołu, kod producenta). Narzędzie może odczytać rejestr i porównać go z wartością referencyjną, aby wykryć zły adres, bazę, kolejność bajtów lub typ danych, zanim użytkownik zaufa pozostałym wartościom. Nie każde urządzenie ma taki rejestr, więc większość rejestrów nie ma `reference`.

- To wartość **surowa**, przed `scale_factor`, `scale` i `offset`, w typie JSON tej wartości: liczba całkowita (§2.1) dla typów całkowitych i pól bitowych, liczba dla `float32` i `float64`, `true` / `false` dla `bool`, łańcuch dla `string`. **MUST** mieścić się w typie (oraz w szerokości pola bitowego lub w `2 × length` znakach dla łańcucha).
- Sprawdzany jest sam rejestr: narzędzie odczytuje jego `area` i `address` (już skorygowany o `address_base`) i dekoduje jego `type` z jego kolejnością bajtów i słów.
- Mapa może mieć dowolną liczbę rejestrów z `reference`.
- Wynik każdej kontroli: **zgodność** (zdekodowana surowa wartość równa się referencyjnej), **niezgodność** (różni się), **niepowodzenie** (odczyt zwrócił błąd lub przekroczył czas, więc nic nie wiadomo), **niesprawdzone** (rejestru nie odczytano). Narzędzie **SHOULD** zgłaszać je osobno: niezgodność wskazuje na złą mapę lub ustawienia, nieudany odczyt na problem z połączeniem lub adresowaniem.
- Liczby zmiennoprzecinkowe porównuje się z dokładnością typu (referencję `float32` porównuje się jako 32-bitowy float). Łańcuchy porównuje się po usunięciu końcowych znaków NUL i spacji.
- Wartość referencyjna to tylko pomoc diagnostyczna. Różne kolejności bajtów lub słów mogą zdekodować te same bajty do tej samej wartości (mała lub palindromiczna liczba czyta się tak samo w więcej niż jednej kolejności), więc zgodność nie dowodzi, że cała mapa jest poprawna. Mapy **SHOULD** używać charakterystycznej wartości i **SHOULD** podać więcej niż jedną, gdy urządzenie je ma.
- `reference` na rejestrze bez możliwości odczytu (`access` `"W"`) to błąd.

```json
{"name": "Manufacturer code", "area": "holding", "address": 768, "type": "uint16", "reference": "0x016A"},
{"name": "Serial prefix", "area": "holding", "address": 770, "type": "uint32", "word_order": "little", "reference": "0x00010002"}
```

### 4.7 Rejestry tożsamości

`role` oznacza rejestry, które mówią, które urządzenie jest podłączone, aby narzędzie mogło sprawdzić względem niego mapę (§9):

- **`"model"`**: nazwa lub kod modelu urządzenia. Jego wartość albo etykietę `enum`, gdy ją ma, porównuje się z `models`. Liczbowemu kodowi modelu najlepiej nadać etykietę: `"enum": {"0x016A": "EM-100"}`.
- **`"firmware"`**: wersja oprogramowania. Rejestr łańcuchowy czyta się jako tekst i używa pierwszego zawartego w nim łańcucha wersji (`"V2.01b"` daje `2.01`). Liczba daje swoją wartość fizyczną (`102` ze `scale` `0.01` daje `1.02`). Gdy kilka rejestrów ma tę rolę, ich wartości łączy się kropkami w kolejności z pliku, co pasuje do urządzeń przechowujących osobno wersję główną i poboczną, na przykład jako dwa pola bitowe jednego rejestru (`"bit": 8, "bits": 8` i `"bit": 0, "bits": 8`).
- **`"serial"`**: numer seryjny. Narzędzia **MAY** go pokazywać; nigdy się go nie porównuje.

Najwyżej jeden rejestr **MAY** mieć rolę `"model"` i najwyżej jeden `"serial"`. Rejestr z rolą **MUST** dać się odczytać. Poza tym rejestry z rolą są zwykłymi rejestrami: odczytuje się je i pokazuje jak inne i mogą też mieć `reference`.

### 4.8 Tożsamość z urządzenia (FC17, FC43)

Niektóre urządzenia mówią, czym są, specjalną funkcją i nie mają rejestru tożsamości. `identify` mówi, którą funkcję wysłać i gdzie w odpowiedzi znajduje się tożsamość, aby narzędzie mogło sprawdzić mapę tak, jak robi to z rejestrami z §4.7 (§9). Mapa ma najwyżej jedno `identify`.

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

| Klucz | Typ JSON | Domyślnie | Znaczenie |
|---|---|---|---|
| `function` | `17` lub `43` | | `17`: Report Slave ID. `43`: Read Device Identification (encapsulated interface transport, typ MEI `0x0E`) |
| `fields` | niepusta tablica obiektów pól | | Wartości do pobrania z odpowiedzi |

Każde pole to obiekt. `name` jest zawsze wymagane. `role` i pozostałe klucze zależą od `function`.

| Klucz | Typ JSON | Domyślnie | Znaczenie |
|---|---|---|---|
| `name` | niepusty łańcuch | | Nazwa pokazywana ludziom |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Co oznacza wartość, jak dla rejestrów (§4.7). Najwyżej jeden `"model"` i jeden `"serial"` |
| `offset` | liczba całkowita ≥ 0 | | **Tylko FC17, wymagany.** Pozycja pola w bajtach w danych odpowiedzi. Offset `0` to pierwszy bajt po liczniku bajtów, więc dane to bajty, które urządzenie wymienia w instrukcji po „byte count” |
| `type` | `"uint8"`, `"uint16"`, `"string"` | | **Tylko FC17, wymagany.** `uint16` jest big-endian. `string` to ASCII z usuniętymi końcowymi znakami NUL i spacjami |
| `length` | liczba całkowita ≥ 1 | | **Tylko FC17.** Długość w bajtach. Wymagana dla `string` |
| `enum` | nazwa tabeli lub tabela w miejscu | | **Tylko FC17.** Tłumaczy liczbę na etykietę (§4.1). Kodowi modelu najlepiej nadać etykietę, którą potem porównuje się z `models` |
| `object` | liczba całkowita 0–255 | | **Tylko FC43, wymagany.** Id obiektu: `0x00` VendorName, `0x01` ProductCode, `0x02` MajorMinorRevision, `0x03` VendorUrl, `0x04` ProductName, `0x05` ModelName, `0x06` UserApplicationName, `0x80`–`0xFF` zdefiniowane przez urządzenie |

- **FC43:** wartość obiektu to łańcuch ASCII z usuniętymi końcowymi znakami NUL i spacjami. Narzędzie żąda poziomu dostępu (basic, regular lub extended), który obejmuje każdy obiekt wymieniony w polach, i podąża za wskaźnikiem „more follows”, aż ma je wszystkie. Dla `"firmware"` używa się pierwszego łańcucha wersji w tekście, jak dla rejestru łańcuchowego (§4.7).
- **Obie funkcje:** urządzenie odpowiada na unit id, a nie na adres rejestru, więc `address_base` nie ma zastosowania.
- **Brak wartości:** odpowiedź krótsza, niż potrzebuje pole, odpowiedź z wyjątkiem, brakujący obiekt lub urządzenie nieobsługujące funkcji nie dają żadnej wartości. Kontrola ma wynik **nieznany** (§9), a nie niezgodność.
- **Więcej niż jedno pochodzenie:** `identify` i rejestry z `role` mogą występować razem. Gdy oba dają wartość dla tej samej roli, narzędzie **SHOULD** użyć rejestrów i **MAY** użyć `identify` dla ról, których nie podaje żaden rejestr.

### 4.9 Odczyt w osobnych żądaniach

Zwykle czytnik łączy sąsiednie rejestry w jedno żądanie. Niektóre urządzenia odrzucają żądanie przekraczające granicę między dwiema wewnętrznymi tabelami, choć każdy rejestr w nim istnieje. Dwa opcjonalne klucze ograniczają sposób łączenia rejestrów:

- **`read_alone`**: `true` oznacza, że rejestr jest odczytywany żądaniem, które nie zawiera innych rejestrów. Pola bitowe i inne rejestry zajmujące te same słowa liczą się jako ten sam rejestr.
- **`read_group`**: nazwa. Rejestry o tej samej nazwie **MAY** być odczytane jednym żądaniem, a żądanie **MUST NOT** zawierać rejestrów z różnych grup ani rejestru bez grupy. Rejestry bez `read_group` są łączone jak dotąd.

```json
{"name": "Digital input status", "area": "holding", "address": 768, "type": "uint16", "read_group": "status"},
{"name": "Active tariff", "area": "holding", "address": 769, "type": "uint16", "read_group": "status"},
{"name": "Firmware", "area": "holding", "address": 770, "type": "uint16", "read_alone": true}
```

Gdy występują oba klucze, wygrywa `read_alone`. Klucze jedynie ograniczają łączenie: czytnik może wykonać więcej żądań, niż potrzeba, a `max_read_registers` i `max_read_bits` nadal obowiązują. Dotyczą tylko sposobu żądania rejestrów, nie ich znaczenia, więc czytnik, który ich nie zna, odczytuje te same rejestry, łącząc je tak jak zawsze. Dlatego nie wymagają nowej wersji `mbmap` (§8): na urządzeniu, które odrzuca połączone żądanie, starszy czytnik zawodzi dokładnie tak, jak zawiódłby bez tych kluczy.

### 4.10 Części bloku

Niektóre urządzenia trzymają kilka wartości w jednym bloku i przyjmują tylko cały blok: zapis zaczynający się w środku lub nieobejmujący całości jest odrzucany (wyjątek `0x02` lub `0x03`). Typowy przypadek to bramka SMS, której blok zawiera numer odbiorcy, a po nim treść wiadomości. Mapa opisuje taki blok jako **jeden** rejestr, tak jak dotąd, a `parts` mówi, co w nim jest:

```json
{
  "name": "Add SMS", "area": "holding", "address": 397, "type": "string", "length": 90, "access": "RW",
  "parts": [
    {"name": "Recipient", "offset": 0, "length": 10, "description": "Phone number as 00 + digits (00 stands for +)"},
    {"name": "Text", "offset": 10, "length": 80}
  ]
}
```

| Klucz | Typ JSON | Domyślnie | Znaczenie |
|---|---|---|---|
| `name` | niepusty łańcuch | | Nazwa pokazywana ludziom |
| `offset` | liczba całkowita ≥ 0 | | Pozycja części w bloku, w **rejestrach** od pierwszego rejestru tego rejestru |
| `type` | `"string"` lub typ liczbowy (§6) | `"string"` | Jak część jest odczytywana i zapisywana |
| `length` | liczba całkowita ≥ 1 | | Liczba rejestrów. Wymagana dla `string`, dla innych typów ignorowana |
| `description` | łańcuch | | Tekst swobodny |

- `parts` służy tylko rejestrowi `string`. **MUST NOT** być puste. Każda część **MUST** mieścić się w bloku (`offset` plus jej rejestry nie przekracza `length` rejestru), a części **MUST NOT** się nakładać. Dozwolone są rejestry nieobjęte żadną częścią: to wypełnienie.
- Rejestr zachowuje swoje znaczenie. Czytnik, który nie zna `parts`, odczytuje i zapisuje cały blok jako jeden łańcuch, w jednym żądaniu, dokładnie jak dotąd, więc taka mapa działa w każdym narzędziu.
- Narzędzie, które zna `parts`, **SHOULD** pokazywać każdą część jako osobne pole. Przy odczycie dekoduje każdą część z bloku, z `byte_order` i `word_order` rejestru (§6). Przy zapisie buduje **cały** blok z części i wysyła go jednym żądaniem (FC16): część pozostawiona przez użytkownika pusta jest wysyłana jako bajty zerowe, więc puste pole nigdy nie zachowuje przez przypadek starej wartości. Narzędzie **MUST NOT** wysyłać zapisu obejmującego tylko niektóre części, bo urządzenie go odrzuca.
- Część `string` to ASCII dopełnione znakami NUL do swojej `length`. Narzędzie **MUST** odrzucić tekst dłuższy niż `2 × length` znaków. Część liczbowa jest kodowana jak zwykle (§6).
- `access` pochodzi z rejestru: części nie mogą być bardziej zapisywalne niż blok.
- `parts` opisuje tylko zawartość rejestru, więc nie wymaga nowej wersji `mbmap` (§8). Czytniki, które go ignorują, zachowują się jak dotąd.

#### Pola bitowe słowa

Niektóre urządzenia trzymają kilka ustawień w jednym słowie, które przyjmują tylko **w całości**: zapis ustawiający jeden bit zeruje pozostałe. Ten sam klucz `parts` opisuje takie słowo na rejestrze `uint16`, `uint32` lub `uint64`. Rejestr pozostaje zwykłą liczbą, więc czytnik, który nie zna `parts`, odczytuje go i zapisuje dokładnie jak dotąd.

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

| Klucz | Typ JSON | Domyślnie | Znaczenie |
|---|---|---|---|
| `name` | niepusty łańcuch | | Nazwa pokazywana ludziom |
| `bit` | liczba całkowita ≥ 0 | | Najniższy bit pola, 0 = najmniej znaczący bit wartości zdekodowanej z `byte_order` i `word_order` rejestru (§6) |
| `bits` | liczba całkowita ≥ 1 | `1` | Szerokość pola |
| `enum` | łańcuch | | Nazwa tabeli tłumaczeń (§4.1) dla wartości pola |
| `description` | łańcuch | | Tekst swobodny |

- `bit` + `bits` **MUST NOT** przekraczać szerokości rejestru (16, 32 lub 64). Pola **MUST NOT** się nakładać. Dozwolone są bity nieobjęte żadnym polem: są nieużywane lub zarezerwowane.
- Pole bitowe nie ma `offset`, `length` ani `type`: należą one do części rejestru `string` i w jednym rejestrze nie miesza się obu rodzajów.
- Narzędzie, które zna `parts`, **SHOULD** pokazywać każde pole osobno. Przy odczycie wyodrębnia pole ze zdekodowanej wartości. Przy zapisie buduje **całą** wartość z pól (pole nieustawione przez użytkownika jest wysyłane jako 0) i zapisuje wszystkie rejestry słowa jednym żądaniem (FC16). **MUST NOT** wysyłać zapisu obejmującego tylko niektóre pola lub rejestry.
- `access` pochodzi z rejestru. Pola bitowe tylko do odczytu w czytelnym rejestrze nadal używają `bit` i `bits` na samym rejestrze (§4.3); `parts` jest dla słów, które trzeba zapisywać w całości.
- Rejestry używające tego `parts` nie przechodzą walidacji w starszym walidatorze (`bad-parts`: przed tym dodatkiem `parts` było tylko dla łańcuchów), ale czytniki ignorujące `parts` odczytują rejestr jak dotąd. Dlatego nie potrzeba nowej wersji `mbmap` (§8).

### 4.11 Odczyty innymi kodami funkcji

Niektóre urządzenia udostępniają część bieżącego stanu tylko przez funkcję, która nie odczytuje żadnego z czterech obszarów (§5), na przykład bajt stanu odczytywany przez Read Exception Status (FC07). `function_reads` wymienia takie odczyty. To klucz najwyższego poziomu, niepusta tablica:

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

| Klucz | Typ JSON | Domyślnie | Znaczenie |
|---|---|---|---|
| `name` | niepusty łańcuch, wymagany | | Nazwa pokazywana ludziom |
| `function` | liczba całkowita, wymagana | | Kod funkcji, jeden z tych w następnej tabeli |
| `description` | łańcuch | | Tekst swobodny |
| `fields` | niepusta tablica obiektów pól, wymagana | | Wartości do pobrania z odpowiedzi |

| `function` | Nazwa | Dane żądania | Odpowiedź |
|---|---|---|---|
| `7` | Read Exception Status | brak | jeden bajt stanu |

Każde pole to jedna wartość bajtu stanu:

| Klucz | Typ JSON | Domyślnie | Znaczenie |
|---|---|---|---|
| `name` | niepusty łańcuch, wymagany | | Nazwa pokazywana ludziom |
| `bit` | liczba całkowita `0`–`7` | | Najniższy bit wartości, 0 = najmniej znaczący. Bez `bit` wartością jest cały bajt, od 0 do 255 |
| `bits` | liczba całkowita `1`–`8` | `1` | Szerokość wartości. Wymaga `bit`, a `bit` + `bits` **MUST NOT** przekraczać 8 |
| `enum` | nazwa tabeli lub tabela w miejscu | | Tłumaczy wartość na etykietę (§4.1) |
| `description` | łańcuch | | Tekst swobodny |

- **Lista funkcji jest zamknięta.** Mapa to dane napisane przez kogoś innego, a narzędzie czyta ją bez pytania o zgodę na każde żądanie, tymczasem kod funkcji, którego narzędzie nie rozumie, może zmienić lub zrestartować urządzenie. Dlatego mapa nie może wskazać żadnej innej funkcji, publicznej ani zdefiniowanej przez użytkownika, i nie może dostarczać danych żądania. Funkcję dodaje się do tej specyfikacji tylko wtedy, gdy nie robi nic poza odczytem, a jej żądanie i odpowiedź są tu zdefiniowane.
- Narzędzie **MUST NOT** wysłać funkcji, której nie wymienia tabela jego wersji tej specyfikacji, nawet gdyby użytkownik to potwierdził. Pomija ten wpis i odczytuje resztę mapy.
- Żądanie to sam kod funkcji. Mapa ma najwyżej jeden wpis na funkcję.
- Te wartości są tylko do odczytu: pola nie można zapisać.
- Urządzenie odpowiada na unit id, a nie na adres rejestru, więc `address_base` nie ma zastosowania.
- **Brak wartości:** odpowiedź z wyjątkiem, brak odpowiedzi, odpowiedź inna niż jeden bajt stanu albo urządzenie lub bramka nieobsługujące funkcji nie dają żadnej wartości. To nie błąd w mapie, a rejestry odczytuje się jak zwykle. Modbus definiuje FC07 dla łączy szeregowych, więc bramka Modbus TCP może ją odrzucić.
- Znaczenie każdego bitu bajtu FC07 zależy od urządzenia.
- `function_reads` dodaje wartości i nie zmienia niczego innego, więc czytnik, który je ignoruje, zachowuje się jak dotąd i nie potrzeba nowej wersji `mbmap` (§8).

## 5. Obszary i adresy

| `area` | Jednostka | Odczyt | Zapis | Dozwolony `access` |
|---|---|---|---|---|
| `coil` | bit | FC01 | FC05 / FC15 | `R`, `W`, `RW` |
| `discrete` | bit | FC02 | — | `R` |
| `input` | rejestr 16-bitowy | FC04 | — | `R` |
| `holding` | rejestr 16-bitowy | FC03 | FC06 / FC16 | `R`, `W`, `RW` |

Przy `address_base` `0` `address` to adres wysyłany w ramce (0–65535). Przy `address_base` `1` adres w ramce to `address − 1` (1–65536), jak w instrukcjach numerujących rejestry od 1.

5- i 6-cyfrowa notacja „Modicon” (`40001`, `300010`) **nie** jest poprawna w `address`. Zapisuje się ją jako obszar i numer: `40001` to `"area": "holding"`, `"address": 1`, z `"address_base": 1`.

## 6. Typy, kolejność bajtów i kolejność słów

| `type` | Rejestry | Uwagi |
|---|---|---|
| `bool` | — | W `coil`/`discrete`: jeden bit. W `input`/`holding`: jeden bit rejestru, więc `bit` jest wymagany |
| `int16`, `uint16` | 1 | |
| `int32`, `uint32`, `float32` | 2 | Liczby zmiennoprzecinkowe to IEEE 754 |
| `int64`, `uint64`, `float64` | 4 | |
| `string` | `length` | 2 znaki ASCII na rejestr. Przy odczycie usuwa się końcowe znaki NUL i spacje |

Dwa niezależne ustawienia mówią, w jakiej kolejności przychodzą bajty wartości:

- **`byte_order`**, wewnątrz każdego rejestru 16-bitowego: `"big"` wysyła najpierw starszy bajt (standard Modbus), `"little"` najpierw młodszy.
- **`word_order`**, między rejestrami wartości 32- lub 64-bitowej: `"big"` umieszcza najbardziej znaczący rejestr jako pierwszy (pod najniższym adresem), `"little"` rejestr najmniej znaczący.

Klucze najwyższego poziomu ustawiają domyślne wartości pliku; `byte_order` i `word_order` rejestru zastępują je, każdy osobno (rejestr, który ustawia tylko `"word_order": "little"`, zachowuje kolejność bajtów z pliku).

| Typ | `byte_order` | `word_order` |
|---|---|---|
| `bool` | nieużywane | nieużywane |
| `int16`, `uint16` | zamienia dwa bajty rejestru | nieużywane (jeden rejestr) |
| `int32`, `uint32`, `float32` | zamienia dwa bajty w każdym rejestrze | decyduje, który z 2 rejestrów jest starszym słowem |
| `int64`, `uint64`, `float64` | zamienia dwa bajty w każdym rejestrze | `"little"` odwraca kolejność wszystkich 4 rejestrów |
| `string` | `"big"`: pierwszy odebrany bajt jest pierwszym znakiem; `"little"`: drugi odebrany bajt jest pierwszym znakiem | nieużywane (rejestry czyta się w kolejności adresów) |

Dla wartości 64-bitowych kolejność słów little odwraca całą sekwencję czterech rejestrów; nie zamienia osobno dwóch 32-bitowych połówek.

Kolejność w ramce dla 32-bitowej wartości `0x0A0B0C0D`:

| `byte_order` | `word_order` | Bajty w ramce | Potoczna nazwa |
|---|---|---|---|
| `big` | `big` | `0A 0B 0C 0D` | standard Modbus |
| `big` | `little` | `0C 0D 0A 0B` | "word swap", używany przez wiele liczników i sterowników PLC |
| `little` | `big` | `0B 0A 0D 0C` | "byte swap" (rzadki) |
| `little` | `little` | `0D 0C 0B 0A` | little-endian |

## 7. Walidacja

Czytniki **SHOULD** zgłaszać każdy problem jednym z poniższych kodów oraz [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) do wartości (`/registers/3/address`, `/enums/relay`), aby narzędzia zgadzały się co do tego, co jest źle. Problemy dotyczące całego pliku nie mają wskaźnika. **Błąd** czyni plik nieprawidłowym. **Ostrzeżenie** jest zgłaszane, ale pliku można używać.

| Kod | Waga | Kiedy |
|---|---|---|
| `not-utf8` | błąd | Plik nie jest poprawnym UTF-8 |
| `not-json` | błąd | Plik nie jest jednym poprawnym obiektem JSON albo powtarza klucz w obiekcie. Zgłaszane dla całego pliku: parsery umieszczają błędy składni w różnych miejscach, więc pozycja trafia do komunikatu |
| `bad-json-type` | błąd | Znany klucz ma niewłaściwy typ JSON (łańcuch tam, gdzie oczekiwana jest liczba, `null`, …) |
| `missing-key` | błąd | Brak `mbmap`, `vendor`, `model` lub `registers` (dla całego pliku) albo rejestrowi brakuje `name`, `area`, `address` lub `type`, lub są puste (na rejestrze) |
| `bad-meta-value` | błąd | Klucz najwyższego poziomu ma wartość spoza dozwolonego zbioru lub zakresu, w tym `mbmap` inne niż `2` |
| `bad-area` | błąd | Nieznany `area` albo zapisany nie małymi literami |
| `bad-type` | błąd | Nieznany `type` albo zapisany nie małymi literami |
| `type-area` | błąd | Typ inny niż `bool` w `coil` lub `discrete` |
| `bad-address` | błąd | `address` nie jest liczbą całkowitą |
| `address-range` | błąd | Adres jest mniejszy niż `address_base` albo wartość wychodzi poza adres 65535 |
| `missing-bit` | błąd | `bool` w `input`/`holding` bez `bit` |
| `bad-bit` | błąd | `bit` poza `0`–`15` |
| `missing-length` | błąd | `string` bez `length` |
| `bad-length` | błąd | `length` nie jest liczbą całkowitą ≥ 1 |
| `bad-access` | błąd | Nieznany `access` (lub nie wielkimi literami) albo niedozwolony dla danego `area` |
| `bad-byte-order` | błąd | `byte_order` lub `word_order` rejestru nie jest ani `"big"`, ani `"little"` |
| `bad-enum` | błąd | Tabela enum (§2.2) ma klucz niecałkowity, pustą etykietę, powtórzoną wartość lub żadnego wpisu, albo nazwa w `enums` nie składa się z `a`–`z`, `0`–`9`, `_` |
| `bad-sentinel` | błąd | `sentinels` wskazuje nieobsługiwany typ albo tabela jest nieprawidłowa (§2.2) lub ma wartość niemieszczącą się w typie |
| `bad-bits` | błąd | `bits` nie jest liczbą całkowitą od 1 do 16, użyto go dla typu innego niż `uint16` lub poza `input`/`holding`, brak `bit` albo `bit` + `bits` przekracza 16 |
| `unknown-enum` | błąd | `enum` wskazuje tabelę, której `enums` nie definiuje |
| `bad-write-limit` | błąd | `write_min` jest większy niż `write_max` |
| `bad-reference` | błąd | `reference` nie jest poprawną surową wartością dla `type` rejestru (nie jest liczbą całkowitą, poza zakresem typu, szersza niż pole bitowe, nie jest wartością logiczną dla `bool`, nie jest skończoną liczbą dla floatów, dłuższa niż łańcuch) albo ustawiono ją na rejestrze bez możliwości odczytu |
| `unknown-scale-factor` | błąd | `scale_factor` nie wskazuje żadnego rejestru z pliku (rejestry z błędami się nie liczą) |
| `bad-scale-factor` | błąd | `scale_factor` ustawiono na `bool` lub `string` albo wskazuje on rejestr, który nie jest pełną liczbą całkowitą (float, `bool`, `string` lub pole bitowe) lub sam ma `scale_factor` |
| `bad-version` | błąd | `firmware_min` lub `firmware_max`, w pliku lub rejestrze, nie jest łańcuchem wersji (§3.2) |
| `bad-firmware-range` | błąd | `firmware_min` jest późniejsza niż `firmware_max`, w pliku lub rejestrze |
| `bad-source` | błąd | Element `sources` nie jest obiektem z niepustym `title` albo ma `version`, `date`, `url`, `note`, `accessed` lub `sha256` w złej postaci |
| `bad-role` | błąd | `role` nie jest `"model"`, `"firmware"` ani `"serial"`, ustawiono go na rejestrze bez możliwości odczytu albo `"model"` lub `"serial"` użyto więcej niż raz |
| `bad-identify` | błąd | `identify` jest nieprawidłowy (§4.8): `function` nie jest `17` ani `43`, `fields` jest puste albo pole nie ma `name`, ma nieznaną lub powtórzoną `role` `"model"` lub `"serial"` albo łamie reguły swojej funkcji (FC17: brakujący lub ujemny `offset`, brakujący lub nieznany `type`, `string` bez `length`, `enum` niewskazujący tabeli lub niebędący poprawną tabelą, `object`; FC43: brakujący lub spoza 0–255 `object`, `offset`, `type`, `length` lub `enum`) |
| `bad-parts` | błąd | `parts` jest puste, ustawione na rejestrze, który nie jest ani `string` z poprawnym `length`, ani `uint16`, `uint32` czy `uint64`, albo ma część bez `name` lub `offset`, z ujemnym `offset`, z nieznanym `type` lub `bool`, część `string` bez `length`, część wychodzącą poza blok lub nakładające się części. Na rejestrze `uint16`, `uint32` lub `uint64` części są polami bitowymi i jest to część bez `bit`, z ujemnym `bit`, z `bits` mniejszym niż 1, z `offset`, `length` lub `type`, pole wychodzące poza szerokość rejestru lub nakładające się pola; `enum` niewskazujący żadnej tabeli to `unknown-enum` (§4.10) |
| `bad-function-read` | błąd | `function_reads` jest nieprawidłowy (§4.11): jest pusty albo wpis nie jest obiektem, nie ma `name`, ma `function` spoza tabeli z §4.11 lub użytą dwukrotnie, ma `request` albo nie ma `fields`; albo pole nie jest obiektem, nie ma `name`, ma `bit` poza `0`–`7`, `bits` bez `bit` lub poza 8 bitami bajtu, albo `enum` niewskazujący tabeli lub niebędący poprawną tabelą; albo `description` nie jest łańcuchem |
| `no-rows` | ostrzeżenie | `registers` jest puste |
| `duplicate-name` | ostrzeżenie | `name` jest użyte więcej niż raz przez rejestry, których zakresy oprogramowania się nakładają (§3.2) |
| `model-list` | ostrzeżenie | `model` wymienia urządzenia rozdzielone " / "; należy podać nazwę rodziny, a urządzenia wymienić w `models` (§3.2) |
| `overlap` | ostrzeżenie | Wartość zaczyna się wewnątrz rejestrów innej wartości w tym samym obszarze, co zwykle oznacza zły adres lub typ. Rejestry zaczynające się pod tym samym adresem to alternatywne odczyty tych samych danych (np. kod czytany jako liczba i jako tekst) i nigdy nie liczą się jako nakładanie; podobnie bity i pola bitowe jednego rejestru (`bool` + `bit`, `uint16` + `bit` + `bits`) oraz rejestry, których zakresy oprogramowania się nie nakładają |
| `firmware-outside-map` | ostrzeżenie | Zakres oprogramowania rejestru nie ma wspólnych wersji z zakresem pliku, więc nigdy nie obowiązuje |
| `bad-read` | błąd | `read_group` jest pustym łańcuchem |
| `unknown-key` | ostrzeżenie | Rejestr ma klucz, którego nie ma w tej specyfikacji i który nie zaczyna się od `x_` |
| `unused-write-limit` | ostrzeżenie | `write_min` lub `write_max` ustawiono na rejestrze, na którym nie ma efektu (`bool`, `string` lub `access` `"R"`) |
| `unused-bit` | ostrzeżenie | `bit` ustawiono na rejestrze, na którym nie ma efektu (dowolny typ poza `bool`, chyba że na `uint16` ustawiono też `bits`) |

Rejestr z błędem w `name`, `area`, `address` lub `type` nie jest dalej sprawdzany. Rejestr z jakimkolwiek błędem jest pomijany w kontroli `overlap`.

[JSON Schema](schema/mbmap-2.schema.json) sprawdza strukturę, typy JSON i zakresy wartości; reguły wiążące kilka wartości (`unknown-enum`, współczynniki skali, `overlap`, `address-range`, `bad-reference` dla typu, zduplikowane klucze) wymagają kodu. Katalog [`tests/`](tests/) zawiera przykładowe pliki z diagnostykami, które każdy z nich musi wygenerować, aby każda implementacja mogła się z nimi sprawdzić.

## 8. Zgodność i wersje

- Czytniki **MUST** ignorować nieznane im klucze, na najwyższym poziomie i w rejestrach. Dzięki temu nowsze pliki otwierają się w starszych czytnikach.
- Klucze specyficzne dla producenta lub narzędzia **SHOULD** zaczynać się od `x_` (`"x_modbench_icon"`, `"x_alarm_high"`), aby nigdy nie kolidowały z przyszłymi wersjami tej specyfikacji. Ich wartości **MAY** być dowolnego typu JSON.
- `mbmap` to wersja **główna**. Czytnik **MUST** odrzucić plik, którego `mbmap` nie obsługuje, i **SHOULD** powiedzieć, jaką wersję znalazł.
- Nowe opcjonalne klucze, które starsze czytniki mogą bezpiecznie ignorować, dodaje się bez zmiany `mbmap`. Klucz, którego znaczenie starszy czytnik zrozumiałby błędnie, ignorując go, wymaga nowej wersji głównej.
- Nazwa pliku schematu pochodzi od wersji głównej (`mbmap-2.schema.json`), a w jej obrębie przybywają tylko klucze opcjonalne.

## 9. Sprawdzanie mapy względem podłączonego urządzenia

Narzędzie, które odczytuje rejestry tożsamości (§4.7) lub odpowiedź o tożsamości opisaną przez `identify` (§4.8) z podłączonego urządzenia, **SHOULD** porównać je z mapą, aby użytkownik nie ufał wartościom mapy napisanej dla innego modelu lub oprogramowania. Może też pozwolić użytkownikowi podać model lub oprogramowanie ręcznie, gdy urządzenie ich nie zgłasza.

Każda kontrola ma jeden z trzech wyników:

| Wynik | Model | Oprogramowanie |
|---|---|---|
| **zgodność** | Model urządzenia, porównany bez względu na wielkość liter i otaczające spacje, jest jednym z `models` (lub `model`) | Wersja urządzenia mieści się w `firmware_min` … `firmware_max` |
| **niezgodność** | Nie jest | Jest poza zakresem |
| **nieznany** | Mapa nie ma rejestru `"model"`, nie dało się go odczytać lub nie dał wartości | Mapa nie ma rejestru `"firmware"`, nie dało się go odczytać, nie znaleziono w nim łańcucha wersji albo mapa nie deklaruje zakresu |

Co narzędzie robi w każdym przypadku:

- **zgodność**: nie ma czego zgłaszać; narzędzie **MAY** pokazać, że urządzenie rozpoznano.
- **niezgodność**: narzędzie **SHOULD** wyraźnie ostrzec, mówiąc, czego oczekuje mapa i co zgłosiło urządzenie, i **SHOULD** poprosić o potwierdzenie przed pierwszym zapisem do urządzenia. **MUST NOT** przestać z tego powodu odczytywać: odczyt jest nieszkodliwy, a użytkownik może wiedzieć lepiej (urządzenie pod inną marką, nowsze oprogramowanie, które zachowało te same rejestry).
- **nieznany**: to nie jest problem. Większość urządzeń nie zgłasza modelu ani oprogramowania, a większość map dotyczy każdego oprogramowania. Narzędzie **MUST NOT** traktować tego jak niezgodności i **MAY** wspomnieć, że mapa deklaruje zakres oprogramowania, którego nie dało się sprawdzić.

Rejestry z własnym zakresem oprogramowania (§3.2):

- Gdy oprogramowanie jest **znane**, narzędzie **SHOULD** używać tylko rejestrów, których zakres je obejmuje: pozostałe na tym urządzeniu nie istnieją, a nazwa wspólna dla kilku zakresów wskazuje wtedy jeden rejestr.
- Gdy oprogramowanie jest **nieznane**, narzędzie **SHOULD** odczytać każdy rejestr i **SHOULD** pokazać, które zależą od oprogramowania (np. „oprogramowanie 2.1 i nowsze”), oraz **MAY** pozwolić użytkownikowi wybrać wersję.

Mapa bez `models`, `firmware_min`, `firmware_max` i rejestrów tożsamości nie jest sprawdzana względem niczego, co jest poprawne dla mapy dotyczącej każdego urządzenia swojego modelu.

## 10. Starsze pliki

Wersja 1 formatu, oparta na CSV, jest przestarzała. Nowe czytniki nie muszą jej obsługiwać; pliki w tym formacie można przekonwertować za pomocą [`tools/migrate/migrate.py`](tools/migrate/migrate.py) (zobacz [legacy/v1](https://github.com/nobrega8/mbmap-library/tree/legacy/legacy/v1)).
