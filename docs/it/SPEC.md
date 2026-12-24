# `.mbmap` — formato Modbus Map, versione 2

Un file `.mbmap.json` descrive la mappa dei registri Modbus di un modello di dispositivo: chi lo produce, come comunicare con esso e che cosa significa ogni registro. È un documento JSON, quindi qualsiasi linguaggio può leggerlo con il proprio parser JSON standard, e un [JSON Schema](schema/mbmap-2.schema.json) ne descrive la struttura.

Le parole chiave **MUST**, **SHOULD** e **MAY** sono usate come nella [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119): **MUST** indica un obbligo, **SHOULD** una raccomandazione (con eccezioni motivate) e **MAY** una possibilità. Questa traduzione mantiene le parole in inglese per facilitare il confronto con l'originale.

## 1. Esempio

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

Un esempio completo si trova in [examples/example-corp/em-100.mbmap.json](examples/example-corp/em-100.mbmap.json).

## 2. File

- Una mappa è un unico oggetto JSON ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)), codificato in UTF-8. I lettori **MUST** accettare e ignorare un BOM iniziale. Chi scrive il file **SHOULD NOT** inserirlo.
- Il nome del file termina con `.mbmap.json`.
- Una mappa scritta in una lingua diversa dall'inglese ha il codice della lingua davanti al nome del file, in minuscolo: ISO 639-1 più, quando il dialetto è rilevante, la regione ISO 3166-1 (`pt-br-st9250r.mbmap.json` per l'inglese `st9250r.mbmap.json`). Si traduce solo il testo libero; ogni chiave e ogni valore che uno strumento legge restano identici. Vedere [CONTRIBUTING.md](CONTRIBUTING.md#maps-in-other-languages).
- Un oggetto **MUST NOT** ripetere una chiave. I parser JSON trattano le chiavi duplicate in modi diversi, perciò un file che ne contiene non è valido.
- Le stringhe sono usate così come sono scritte: non vengono rifilate, e i valori enumerati distinguono maiuscole e minuscole (`"holding"`, non `"Holding"`).
- Il `null` di JSON non è un valore valido per nessuna chiave; si omette invece la chiave.
- JSON non ha commenti. Le note sull'intero file vanno in `notes`, una nota su un singolo registro nel suo `comment`. Entrambi sono testo libero che gli strumenti **MAY** mostrare e **MUST NOT** interpretare.
- Chi scrive il file **SHOULD** usare il layout del §1: rientro di due spazi e una riga per registro e per tabella `enums`/`sentinels`, così che la modifica di un registro sia una differenza di una sola riga.
- `$schema` è facoltativo e indica agli editor il JSON Schema. I lettori **MUST** ignorarlo.

### 2.1 Interi

Dove un valore è un **intero**, **MAY** essere scritto come intero JSON (`1040`) o come stringa contenente un intero decimale o esadecimale con `0x` (`"0x0410"`). Le stringhe conservano la grafia esadecimale che i manuali usano per indirizzi e identificatori, e trasportano valori a 64 bit che non tutti i parser JSON leggono esattamente come numeri (oltre 2^53). Le chiavi delle tabelle `enums` e `sentinels` sono sempre stringhe, nelle stesse due forme.

### 2.2 Tabelle

Una **tabella** associa valori grezzi a etichette: un oggetto le cui chiavi sono interi scritti come stringhe (§2.1) e i cui valori sono etichette non vuote, ad esempio `{"0": "Stopped", "1": "Idle", "0xFFFF": "Unimplemented"}`. Una tabella ha almeno una voce, e due chiavi **MUST NOT** rappresentare lo stesso valore (`"1"` e `"0x1"`).

## 3. Chiavi di primo livello

`mbmap`, `vendor`, `model` e `registers` sono obbligatorie. Tutte le altre chiavi sono facoltative; quando mancano vale il valore predefinito.

| Chiave | Tipo JSON | Predefinito | Significato |
|---|---|---|---|
| `mbmap` | intero `2` | | Versione del formato (§3.1, §8) |
| `vendor` | stringa non vuota | | Produttore |
| `model` | stringa non vuota | | Modello o famiglia di modelli, come mostrato alle persone |
| `models` | array di stringhe non vuote | `[model]` | Ogni nome o codice di modello a cui si applica la mappa (§3.2) |
| `vendor_website` | stringa: un dominio o un URL `http(s)://` | | Sito del produttore, ad esempio `se.com` o `https://www.se.com` |
| `description` | stringa | | Breve descrizione |
| `revision` | intero ≥ 1 | | Revisione del contenuto di questa mappa (§3.1) |
| `revised` | stringa `YYYY-MM-DD` | | Data di quella revisione |
| `firmware` | stringa | | Testo libero sul firmware a cui si applica la mappa |
| `firmware_min` | stringa di versione (§3.2) | | Firmware più vecchio a cui si applica la mappa |
| `firmware_max` | stringa di versione (§3.2) | | Firmware più recente a cui si applica la mappa |
| `source` | stringa | | Riassunto in testo libero della provenienza della mappa |
| `sources` | array di oggetti fonte | | Documenti da cui la mappa è stata ricavata o con cui è stata controllata (§3.3) |
| `notes` | array di stringhe | | Note libere sul file |
| `protocol` | `"tcp"`, `"rtu"`, `"tcp+rtu"` | `"tcp+rtu"` | Trasporti supportati dal dispositivo |
| `unit_id` | intero `0`–`255` | `1` | Unit id / slave id predefinito |
| `port` | intero `1`–`65535` | `502` | Porta TCP predefinita |
| `baudrate` | intero | `9600` | Baud rate RTU predefinito |
| `parity` | `"N"`, `"E"`, `"O"` | `"E"` | Parità RTU predefinita |
| `databits` | `7`, `8` | `8` | Bit di dati RTU predefiniti |
| `stopbits` | `1`, `2` | `1` | Bit di stop RTU predefiniti |
| `byte_order` | `"big"`, `"little"` | `"big"` | Ordine predefinito dei byte in ogni registro (§6) |
| `word_order` | `"big"`, `"little"` | `"big"` | Ordine predefinito dei registri di un valore su più registri (§6) |
| `address_base` | `0`, `1` | `0` | Se `address` parte da 0 o da 1 (§5) |
| `max_read_registers` | intero `1`–`125` | `125` | Blocco più grande che il dispositivo accetta per lettura (FC03/04) |
| `max_read_bits` | intero `1`–`2000` | `2000` | Blocco più grande che il dispositivo accetta per lettura (FC01/02) |
| `enums` | oggetto: nome → tabella | | Tabelle di traduzione con nome (§4.1). I nomi usano `a`–`z`, `0`–`9` e `_` |
| `sentinels` | oggetto: tipo → tabella | | Valori grezzi riservati per tipo intero (§4.2) |
| `identify` | oggetto | | Come leggere l'identità del dispositivo con Report Slave ID (FC17) o Read Device Identification (FC43) (§4.8) |
| `function_reads` | array di oggetti di lettura con funzione | | Letture eseguite con un codice funzione esterno alle quattro aree dati (§4.11) |
| `registers` | array di oggetti registro | | I registri (§4) |

I valori di connessione sono **predefiniti**: l'utente può comunque cambiarli al momento della connessione.

### 3.1 Versione del formato e revisione della mappa

Due numeri descrivono una mappa, e cambiano per motivi diversi:

- **`mbmap`, la versione del formato**, dice quale versione di questa specifica segue il file, così che un lettore sappia se è in grado di leggerlo (§8). È la stessa per tutte le mappe scritte secondo questa specifica e cambia solo quando cambia il formato.
- **`revision`, la revisione della mappa**, dice quale edizione del contenuto di questa mappa è il file. Parte da `1` e **SHOULD** aumentare di uno a ogni modifica pubblicata che influisce su come un dispositivo viene letto o scritto: un registro, un valore di connessione predefinito, una tabella, un intervallo di firmware o un modello. **MAY** restare invariata per modifiche al solo testo libero (`description`, `notes`, `comment`, `source`). `revised` indica la data di quella modifica.

Uno strumento che ha due copie della stessa mappa (stessi `vendor` e `model`) **SHOULD** considerare più recente quella con la `revision` più alta, e **MAY** proporla all'utente. Una mappa senza `revision` non può essere confrontata in questo modo. La revisione non è la versione del firmware del dispositivo: il firmware va nel §3.2.

### 3.2 Modelli e firmware

Una mappa si applica ai modelli in `models`, o al solo `model` quando `models` manca. `model` è il nome mostrato alle persone: un dispositivo, oppure il nome della famiglia o della serie quando la mappa ne copre diversi (`"PM5100 and PM5300 series"`), non un elenco di dispositivi. `models` elenca ogni nome o codice che un dispositivo può riportare, così che uno strumento possa confrontarlo con il dispositivo connesso (§9):

```json
"model": "PM5100 and PM5300 series",
"models": ["PM5110", "PM5111", "PM5310", "PM5320", "PM5330"]
```

`firmware_min` e `firmware_max` dicono a quali versioni del firmware si applica la mappa. Sono entrambi facoltativi: senza di essi la mappa si applica a ogni firmware, che è anche la scelta corretta quando la versione è sconosciuta. `firmware` resta disponibile per tutto ciò che un intervallo non può esprimere ("2.x, except 2.3 beta").

Una **stringa di versione** è composta da uno o più numeri interi separati da punti: `"2"`, `"2.1"`, `"1.02.7"`. I componenti si confrontano come numeri da sinistra (`"1.10"` è più recente di `"1.9"`, e `"1.02"` equivale a `"1.2"`), perciò si scrivono le versioni come le riporta il dispositivo. Un limite copre ogni versione che inizia con esso:

- `firmware_min` `"2.1"` include `2.1`, `2.1.4` e `3.0`, ma non `2.0.9`;
- `firmware_max` `"2"` include ogni `2.x` e `2.x.y`, ma non `3.0`; `firmware_max` `"2.3"` include `2.3.7` ma non `2.4`.

Quindi `"firmware_min": "1", "firmware_max": "2"` si legge "firmware 1.x e 2.x". `firmware_min` **MUST NOT** essere successivo a `firmware_max`.

**Registri che dipendono dal firmware.** Un registro può avere i propri `firmware_min` e `firmware_max`, con lo stesso significato, quando esiste solo in alcune versioni del firmware. Così un solo file basta per revisioni del firmware che differiscono in pochi registri. Un registro senza di essi si applica ovunque si applichi la mappa. Due registri possono condividere un `name` (e un indirizzo) quando i loro intervalli di firmware non si sovrappongono: lo strumento usa quello che corrisponde al dispositivo.

Esempio: il firmware 2.1 ha spostato il contatore di energia e aggiunto un registro del fattore di potenza:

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

Quando le differenze sono grandi (cambiano la maggior parte degli indirizzi o le impostazioni di connessione), file separati sono più chiari: una mappa per intervallo di firmware, ognuna con i propri `firmware_min` e `firmware_max`.

### 3.3 Fonti

`sources` registra i documenti da cui una mappa è stata ricavata o con cui è stata controllata, così che un lettore possa trovarli e sapere quale edizione è stata usata. Ogni elemento è un oggetto:

| Chiave | Tipo JSON | Significato |
|---|---|---|
| `title` | stringa non vuota, obbligatoria | Titolo del documento, ad esempio `"EM530/EM540 Modbus communication protocol"` |
| `version` | stringa | Edizione o revisione del documento, come stampata su di esso |
| `date` | stringa `YYYY`, `YYYY-MM` o `YYYY-MM-DD` | Data di pubblicazione di quell'edizione |
| `url` | URL `http(s)://` | Dove si trova il documento |
| `note` | stringa | Quale parte è stata usata, o come è stata controllata la mappa (ad esempio `"tables 4.1-4.24"`, `"tested on a device with firmware 2.1"`) |
| `accessed` | stringa `YYYY-MM-DD` | Quando il documento è stato scaricato o letto, dato che un documento allo stesso URL può cambiare senza una nuova versione |
| `sha256` | stringa di 64 cifre esadecimali | SHA-256 del file usato, così che un lettore possa capire se il documento all'`url` è ancora lo stesso |

```json
"sources": [
  {"title": "EM530/EM540 Modbus communication protocol", "version": "1.3", "date": "2024-02-13", "url": "https://www.gavazziautomation.com/...", "note": "tables 4.1-4.24", "accessed": "2026-11-14", "sha256": "9f2b…"}
]
```

`sha256` è mostrato qui sopra abbreviato; in un file sono tutte le 64 cifre esadecimali. Uno strumento **MAY** confrontarlo con il documento che scarica e avvisare quando differiscono: il documento è stato aggiornato e la mappa potrebbe dover essere ricontrollata.

`source` resta un riassunto di una riga, in testo libero, per le persone e per le mappe le cui fonti non sono note in questo dettaglio. Una mappa **MAY** avere entrambi.

## 4. Registri

Ogni elemento di `registers` è un oggetto. `name`, `area`, `address` e `type` sono obbligatori; tutte le altre chiavi sono facoltative, e quando mancano vale il valore predefinito.

| Chiave | Tipo JSON | Predefinito | Significato |
|---|---|---|---|
| `name` | stringa non vuota | | Nome della variabile. **SHOULD** essere unico nel file |
| `group` | stringa | | Raggruppamento libero per la visualizzazione (ad esempio `Measurements`) |
| `area` | `"coil"`, `"discrete"`, `"input"`, `"holding"` | | Area dati Modbus (§5) |
| `address` | intero (§2.1) | | Indirizzo del primo registro / bit (§5) |
| `type` | vedere §6 | | Tipo di dato |
| `length` | intero ≥ 1 | | Numero di registri. Obbligatorio per `string`, ignorato altrimenti |
| `bit` | intero `0`–`15` | | Per `bool` in `input`/`holding`: quale bit del registro, 0 = meno significativo. Per un campo di bit `uint16`: il suo bit più basso |
| `bits` | intero `1`–`16` | | Per `uint16` in `input`/`holding`: larghezza di un campo di bit che inizia a `bit` (§4.3) |
| `scale` | numero | `1` | Moltiplicatore |
| `scale_factor` | stringa: il `name` di un registro | | Registro il cui valore intero è l'esponente di dieci per questo (§4.4) |
| `offset` | numero | `0` | Sommato dopo la scalatura |
| `unit` | stringa | | Unità ingegneristica (`V`, `kWh`, `°C`…) |
| `access` | `"R"`, `"W"`, `"RW"` | `"R"` | Operazioni consentite |
| `byte_order` | `"big"`, `"little"` | `byte_order` del file | Sostituisce il valore predefinito del file per questo registro (§6) |
| `word_order` | `"big"`, `"little"` | `word_order` del file | Sostituisce il valore predefinito del file per questo registro (§6) |
| `write_min` | numero | | Valore più piccolo accettato in scrittura, in unità ingegneristiche (§4.5) |
| `write_max` | numero | | Valore più grande accettato in scrittura, in unità ingegneristiche (§4.5) |
| `enum` | stringa (un nome in `enums`) o tabella | | Etichette per valori interi o booleani (§4.1) |
| `reference` | vedere §4.6 | | Valore grezzo che questo registro dovrebbe contenere su un dispositivo sano |
| `firmware_min` | stringa di versione (§3.2) | | Firmware più vecchio che ha questo registro |
| `firmware_max` | stringa di versione (§3.2) | | Firmware più recente che ha questo registro |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Questo registro identifica il dispositivo (§4.7) |
| `read_alone` | booleano | `false` | Il registro viene letto con una richiesta a sé (§4.9) |
| `read_group` | stringa non vuota | | Il registro viene letto solo insieme a registri dello stesso gruppo (§4.9) |
| `parts` | array di oggetti | | Dà un nome ai valori dentro un registro a blocco, o ai campi di bit di un registro a parola, così che uno strumento possa mostrarli e modificarli uno per uno (§4.10) |
| `description` | stringa | | Testo libero |
| `comment` | stringa | | Nota libera sul registro, per chi modifica la mappa |

Valore ingegneristico = grezzo × 10^`scale_factor` × `scale` + `offset` (senza `scale_factor`: grezzo × `scale` + `offset`). In scrittura, uno strumento applica l'operazione inversa e, per i tipi interi, arrotonda all'intero più vicino.

### 4.1 Tabelle di traduzione

Molti registri contengono un numero che rappresenta uno stato: `0` è fermo, `1` è in attesa, `2` è in avviamento, e così via. `enum` trasforma quei numeri in etichette. È:

- **una tabella** scritta nel registro: `"enum": {"0": "Stopped", "1": "Idle", "2": "Starting"}`;
- **il nome di una tabella** nell'`enums` di primo livello, così che lo stesso elenco sia scritto una sola volta per tutti i registri che lo usano:

```json
"enums": {
  "run_state": {"0": "Stopped", "1": "Idle", "2": "Starting", "3": "Running", "4": "Fault"}
},
"registers": [
  {"name": "Pump 1 state", "area": "holding", "address": 100, "type": "uint16", "enum": "run_state"},
  {"name": "Pump 2 state", "area": "holding", "address": 101, "type": "uint16", "enum": "run_state"}
]
```

I valori si confrontano con il valore **grezzo**, prima di `scale` e `offset`. Un valore non presente nella tabella è mostrato come numero semplice. In scrittura gli strumenti **SHOULD** proporre le etichette.

### 4.2 Valori sentinella

Alcuni dispositivi rispondono con un valore grezzo riservato invece di una lettura: un valore significa "non implementato", un altro "fuori scala", un altro "guasto del sensore". `sentinels` li dichiara per tutti i registri di un tipo:

```json
"sentinels": {
  "uint16": {"0xFFFF": "Unimplemented", "0xFFFE": "Over range", "0xFFFD": "Under range"},
  "int16": {"0x7FFF": "Unimplemented", "0x7FFE": "Over range", "0x7FFD": "Under range"},
  "uint32": {"0xFFFFFFFF": "Unimplemented"}
}
```

- Le chiavi di `sentinels` sono `int16`, `uint16`, `int32`, `uint32`, `int64`, `uint64`. Una tabella si applica a ogni registro di quel tipo.
- I valori **MUST** rientrare nel tipo, e si confrontano con il valore **grezzo**, prima di `scale` e `offset`.
- Quando una lettura corrisponde, gli strumenti **SHOULD** mostrare l'etichetta invece di un numero e **SHOULD NOT** trattarla come una misura (in grafici, limiti o medie).
- Un'etichetta `enum` per lo stesso valore grezzo ha la precedenza sulla sentinella.

### 4.3 Campi di bit

Alcuni dispositivi impacchettano più valori piccoli in un registro, ad esempio quattro codici di allarme di 4 bit. Un registro `uint16` con `bit` e `bits` ne legge uno: valore grezzo = (registro >> `bit`) & (2^`bits` − 1). `bit` + `bits` **MUST NOT** superare 16.

```json
{"name": "Alarm A", "area": "holding", "address": 100, "type": "uint16", "bit": 12, "bits": 4, "enum": "alarm_condition"},
{"name": "Alarm B", "area": "holding", "address": 100, "type": "uint16", "bit": 8, "bits": 4, "enum": "alarm_condition"}
```

Registri che leggono campi diversi dello stesso registro non si sovrappongono. La scrittura di un campo **SHOULD** leggere il registro, modificare solo i bit del campo e riscriverlo.

### 4.4 Fattori di scala

Alcuni dispositivi, in particolare inverter e contatori SunSpec, inviano per un valore un registro esponente separato invece di una scala fissa: il valore è grezzo × 10^esponente, e l'esponente può cambiare con la portata del dispositivo. `scale_factor` indica quel registro esponente:

```json
{"name": "AC power", "area": "holding", "address": 40083, "type": "int16", "unit": "W", "scale_factor": "W_SF"},
{"name": "W_SF", "area": "holding", "address": 40084, "type": "int16"}
```

- Il registro indicato **MUST** essere un registro dello stesso file con tipo intero (`int16` … `uint64`) e senza `bits`, e **MUST NOT** avere a sua volta uno `scale_factor`. Se più registri condividono il nome, vale il primo.
- Solo i tipi numerici possono avere uno `scale_factor` (non `bool` né `string`).
- Uno strumento legge il registro esponente insieme al valore, anche quando l'utente ha scelto di non mostrarlo. Se l'esponente non può essere letto, o è una sentinella (§4.2, ad esempio il `-32768` di SunSpec = non implementato), il valore non è disponibile.
- In scrittura, uno strumento legge prima l'esponente e applica l'operazione inversa.

### 4.5 Limiti di scrittura

`write_min` e `write_max` dichiarano quali valori un registro accetta in scrittura, così che uno strumento possa rifiutare un valore errato prima che arrivi al dispositivo.

- Entrambi sono numeri in **unità ingegneristiche**: il valore che l'utente vede, dopo l'applicazione di `scale_factor`, `scale` e `offset`. Un limite di `0.5` su un registro con `scale` `0.1` corrisponde a un valore grezzo di 5.
- Ciascuno può essere omesso: un limite mancante lascia aperto quel lato. Se mancano entrambi, il registro non ha limiti dichiarati (decide il dispositivo).
- `write_min` **MUST NOT** essere maggiore di `write_max`. I limiti sono inclusi.
- Uno strumento **MUST NOT** inviare una scrittura il cui valore ingegneristico è inferiore a `write_min` o superiore a `write_max`, e **SHOULD** dire all'utente quale limite è stato superato.
- Si applicano al valore richiesto dall'utente, prima che sia convertito in valore grezzo e arrotondato. Un valore entro i limiti che comunque non sta nel tipo del registro viene rifiutato dai normali controlli di tipo.
- Non hanno significato per registri `bool` e `string` né per registri non scrivibili (`access` `"R"`), e lì vengono ignorati.

```json
{"name": "Setpoint", "area": "holding", "address": 100, "type": "uint16", "scale": 0.1, "unit": "°C", "access": "RW", "write_min": 5, "write_max": 30}
```

### 4.6 Valori di riferimento

`reference` indica un valore che un dispositivo sano contiene notoriamente in questo registro (un numero di modello, un identificatore di protocollo fisso, un codice produttore). Uno strumento può leggere il registro e confrontarlo con il riferimento per rilevare un indirizzo, una base, un ordine dei byte o un tipo di dato sbagliato prima che l'utente si fidi degli altri valori. Non tutti i dispositivi hanno un registro simile, perciò la maggior parte dei registri non ha `reference`.

- È il valore **grezzo**, prima di `scale_factor`, `scale` e `offset`, nel tipo JSON di quel valore: un intero (§2.1) per i tipi interi e i campi di bit, un numero per `float32` e `float64`, `true` / `false` per `bool`, una stringa per `string`. **MUST** rientrare nel tipo (e nella larghezza di un campo di bit, o in `2 × length` caratteri per una stringa).
- Il controllo riguarda il registro stesso: uno strumento legge la sua `area` e il suo `address` (già corretto per `address_base`) e decodifica il suo `type` con il suo ordine di byte e parole.
- Una mappa può avere un numero qualsiasi di registri con `reference`.
- Esito di ogni controllo: **corrispondenza** (il valore grezzo decodificato è uguale al riferimento), **discordanza** (è diverso), **fallito** (la lettura ha restituito un errore o è scaduta, quindi non si sa nulla), **non controllato** (il registro non è stato letto). Uno strumento **SHOULD** riportarli separatamente: una discordanza indica una mappa o impostazioni sbagliate, una lettura fallita un problema di connessione o di indirizzamento.
- I numeri in virgola mobile si confrontano alla precisione del tipo (un riferimento `float32` si confronta come float a 32 bit). Le stringhe si confrontano dopo aver rimosso i caratteri NUL e gli spazi finali.
- Un riferimento è solo un aiuto alla diagnosi. Diversi ordini di byte o parole possono decodificare gli stessi byte nello stesso valore (un numero piccolo o palindromo si legge uguale in più di un ordine), perciò una corrispondenza non prova che l'intera mappa sia corretta. Le mappe **SHOULD** usare un valore distintivo e **SHOULD** darne più di uno quando il dispositivo li ha.
- Un `reference` su un registro non leggibile (`access` `"W"`) è un errore.

```json
{"name": "Manufacturer code", "area": "holding", "address": 768, "type": "uint16", "reference": "0x016A"},
{"name": "Serial prefix", "area": "holding", "address": 770, "type": "uint32", "word_order": "little", "reference": "0x00010002"}
```

### 4.7 Registri di identità

`role` contrassegna i registri che dicono quale dispositivo è connesso, così che uno strumento possa controllare la mappa rispetto a esso (§9):

- **`"model"`**: il nome o codice di modello del dispositivo. Il suo valore, o la sua etichetta `enum` quando ne ha una, si confronta con `models`. A un codice di modello numerico è meglio dare un'etichetta: `"enum": {"0x016A": "EM-100"}`.
- **`"firmware"`**: la versione del firmware. Un registro stringa è letto come testo e si usa la prima stringa di versione che contiene (`"V2.01b"` dà `2.01`). Un numero dà il suo valore ingegneristico (`102` con `scale` `0.01` dà `1.02`). Quando più registri hanno questo ruolo, i loro valori vengono uniti con punti nell'ordine del file, il che si adatta ai dispositivi che tengono separate le versioni maggiore e minore, ad esempio come due campi di bit di un registro (`"bit": 8, "bits": 8` e `"bit": 0, "bits": 8`).
- **`"serial"`**: il numero di serie. Gli strumenti **MAY** mostrarlo; non viene mai confrontato.

Al massimo un registro **MAY** avere il ruolo `"model"` e al massimo uno `"serial"`. Un registro con un ruolo **MUST** essere leggibile. Per il resto i registri con un ruolo sono registri ordinari: si leggono e si mostrano come gli altri, e possono anche avere un `reference`.

### 4.8 Identità dal dispositivo (FC17, FC43)

Alcuni dispositivi dicono che cosa sono con una funzione apposita e non hanno un registro di identità. `identify` dice quale funzione inviare e dove si trova l'identità nella risposta, così che uno strumento possa controllare la mappa come fa con i registri del §4.7 (§9). Una mappa ha al massimo un `identify`.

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

| Chiave | Tipo JSON | Predefinito | Significato |
|---|---|---|---|
| `function` | `17` o `43` | | `17`: Report Slave ID. `43`: Read Device Identification (encapsulated interface transport, tipo MEI `0x0E`) |
| `fields` | array non vuoto di oggetti campo | | I valori da estrarre dalla risposta |

Ogni campo è un oggetto. `name` è sempre obbligatorio. `role` e le chiavi seguenti dipendono da `function`.

| Chiave | Tipo JSON | Predefinito | Significato |
|---|---|---|---|
| `name` | stringa non vuota | | Nome mostrato alle persone |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Significato del valore, come per i registri (§4.7). Al massimo un `"model"` e un `"serial"` |
| `offset` | intero ≥ 0 | | **Solo FC17, obbligatorio.** Posizione del campo, in byte, nei dati della risposta. L'offset `0` è il primo byte dopo il conteggio dei byte, quindi i dati sono i byte che un dispositivo elenca dopo "byte count" nel suo manuale |
| `type` | `"uint8"`, `"uint16"`, `"string"` | | **Solo FC17, obbligatorio.** `uint16` è big-endian. `string` è ASCII, con i caratteri NUL e gli spazi finali rimossi |
| `length` | intero ≥ 1 | | **Solo FC17.** Lunghezza in byte. Obbligatoria per `string` |
| `enum` | nome di tabella o tabella in linea | | **Solo FC17.** Traduce un numero in un'etichetta (§4.1). A un codice di modello è meglio dare un'etichetta, che poi si confronta con `models` |
| `object` | intero 0–255 | | **Solo FC43, obbligatorio.** Id dell'oggetto: `0x00` VendorName, `0x01` ProductCode, `0x02` MajorMinorRevision, `0x03` VendorUrl, `0x04` ProductName, `0x05` ModelName, `0x06` UserApplicationName, `0x80`–`0xFF` definiti dal dispositivo |

- **FC43:** il valore di un oggetto è una stringa ASCII, con i caratteri NUL e gli spazi finali rimossi. Uno strumento richiede il livello di accesso (basic, regular o extended) che include ogni oggetto nominato dai campi, e segue l'indicatore "more follows" finché non li ha tutti. Per `"firmware"` si usa la prima stringa di versione nel testo, come per un registro stringa (§4.7).
- **Entrambe le funzioni:** un dispositivo risponde su un unit id, non su un indirizzo di registro, quindi `address_base` non si applica.
- **Nessun valore:** una risposta più corta di quanto serve a un campo, una risposta di eccezione, un oggetto mancante o un dispositivo che non supporta la funzione non danno alcun valore. Il controllo è **sconosciuto** (§9), non una discordanza.
- **Più origini:** `identify` e registri con un `role` possono essere entrambi presenti. Quando entrambi danno un valore per lo stesso ruolo, uno strumento **SHOULD** usare i registri e **MAY** usare `identify` per i ruoli che nessun registro fornisce.

### 4.9 Lettura in richieste separate

Di norma un lettore unisce registri vicini in un'unica richiesta. Alcuni dispositivi rifiutano una richiesta che attraversa il confine tra due tabelle interne, anche se ogni registro in essa esiste. Due chiavi facoltative limitano il modo in cui i registri vengono uniti:

- **`read_alone`**: `true` significa che il registro viene letto in una richiesta che non contiene altri registri. I campi di bit e altri registri che occupano le stesse parole contano come lo stesso registro.
- **`read_group`**: un nome. Registri con lo stesso nome **MAY** essere letti in una richiesta, e una richiesta **MUST NOT** contenere registri di gruppi diversi o un registro senza gruppo. I registri senza `read_group` vengono uniti come prima.

```json
{"name": "Digital input status", "area": "holding", "address": 768, "type": "uint16", "read_group": "status"},
{"name": "Active tariff", "area": "holding", "address": 769, "type": "uint16", "read_group": "status"},
{"name": "Firmware", "area": "holding", "address": 770, "type": "uint16", "read_alone": true}
```

Quando sono presenti entrambe le chiavi, prevale `read_alone`. Le chiavi limitano solo l'unione: un lettore è libero di fare più richieste del necessario, e `max_read_registers` e `max_read_bits` si applicano comunque. Riguardano solo il modo in cui i registri vengono richiesti, non il loro significato, perciò un lettore che non le conosce legge gli stessi registri, uniti come ha sempre fatto. Per questo non richiedono una nuova versione di `mbmap` (§8): su un dispositivo che rifiuta la richiesta unita, un lettore più vecchio fallisce esattamente come farebbe senza le chiavi.

### 4.10 Parti di un blocco

Alcuni dispositivi tengono più valori in un blocco e accettano solo il blocco intero: una scrittura che inizia nel mezzo, o che non lo copre tutto, viene rifiutata (eccezione `0x02` o `0x03`). Un caso tipico è un gateway SMS il cui blocco contiene il numero del destinatario seguito dal testo del messaggio. La mappa descrive quel blocco come **un solo** registro, come ha sempre fatto, e `parts` dice che cosa contiene:

```json
{
  "name": "Add SMS", "area": "holding", "address": 397, "type": "string", "length": 90, "access": "RW",
  "parts": [
    {"name": "Recipient", "offset": 0, "length": 10, "description": "Phone number as 00 + digits (00 stands for +)"},
    {"name": "Text", "offset": 10, "length": 80}
  ]
}
```

| Chiave | Tipo JSON | Predefinito | Significato |
|---|---|---|---|
| `name` | stringa non vuota | | Nome mostrato alle persone |
| `offset` | intero ≥ 0 | | Posizione della parte nel blocco, in **registri** a partire dal primo registro del registro |
| `type` | `"string"` o un tipo numerico (§6) | `"string"` | Come la parte viene letta e scritta |
| `length` | intero ≥ 1 | | Numero di registri. Obbligatorio per `string`, ignorato per gli altri tipi |
| `description` | stringa | | Testo libero |

- `parts` è solo per un registro `string`. **MUST NOT** essere vuoto. Ogni parte **MUST** stare dentro il blocco (`offset` più i suoi registri non supera la `length` del registro), e le parti **MUST NOT** sovrapporsi. Sono ammessi registri non coperti da alcuna parte: sono riempimento.
- Il registro conserva il proprio significato. Un lettore che non conosce `parts` legge e scrive l'intero blocco come una stringa, in una richiesta, esattamente come prima, perciò una mappa così continua a funzionare in ogni strumento.
- Uno strumento che conosce `parts` **SHOULD** mostrare ogni parte come un campo a sé. Per leggere, decodifica ogni parte dal blocco, con il `byte_order` e il `word_order` del registro (§6). Per scrivere, costruisce l'**intero** blocco dalle parti e lo invia in una richiesta (FC16): una parte lasciata vuota dall'utente viene inviata come byte a zero, così un campo vuoto non conserva mai per sbaglio un vecchio valore. Uno strumento **MUST NOT** inviare una scrittura che copre solo alcune parti, perché il dispositivo la rifiuta.
- Una parte `string` è ASCII, completata con caratteri NUL fino alla sua `length`. Lo strumento **MUST** rifiutare un testo più lungo di `2 × length` caratteri. Una parte numerica è codificata come al solito (§6).
- `access` è quello del registro: le parti non possono essere più scrivibili del blocco.
- `parts` descrive solo il contenuto di un registro, perciò non richiede una nuova versione di `mbmap` (§8). I lettori che lo ignorano si comportano come prima.

#### Campi di bit di una parola

Alcuni dispositivi tengono più impostazioni in una parola che accettano solo **intera**: una scrittura che imposta un bit azzera gli altri. La stessa chiave `parts` descrive quella parola su un registro `uint16`, `uint32` o `uint64`. Il registro resta un numero ordinario, così un lettore che non conosce `parts` lo legge e lo scrive esattamente come prima.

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

| Chiave | Tipo JSON | Predefinito | Significato |
|---|---|---|---|
| `name` | stringa non vuota | | Nome mostrato alle persone |
| `bit` | intero ≥ 0 | | Bit più basso del campo, 0 = bit meno significativo del valore decodificato con il `byte_order` e il `word_order` del registro (§6) |
| `bits` | intero ≥ 1 | `1` | Larghezza del campo |
| `enum` | stringa | | Nome di una tabella di traduzione (§4.1) per il valore del campo |
| `description` | stringa | | Testo libero |

- `bit` + `bits` **MUST NOT** superare la larghezza del registro (16, 32 o 64). I campi **MUST NOT** sovrapporsi. Sono ammessi bit non coperti da alcun campo: sono inutilizzati o riservati.
- Un campo di bit non ha `offset`, `length` né `type`: appartengono alle parti di un registro `string`, e i due generi non si mescolano in un registro.
- Uno strumento che conosce `parts` **SHOULD** mostrare ogni campo a sé. Per leggere, estrae il campo dal valore decodificato. Per scrivere, costruisce il valore **intero** dai campi (un campo non impostato dall'utente è inviato come 0) e scrive tutti i registri della parola in una richiesta (FC16). **MUST NOT** inviare una scrittura che copre solo alcuni campi o registri.
- `access` è quello del registro. I campi di bit di sola lettura in un registro leggibile continuano a usare `bit` e `bits` sul registro stesso (§4.3); `parts` è per le parole che vanno scritte intere.
- I registri che usano questo `parts` non superano la validazione in un validatore più vecchio (`bad-parts`: prima di questa aggiunta `parts` era solo per le stringhe), ma i lettori che ignorano `parts` leggono il registro come prima. Per questo non serve una nuova versione di `mbmap` (§8).

### 4.11 Letture con altri codici funzione

Alcuni dispositivi forniscono parte del loro stato in tempo reale solo tramite una funzione che non legge una delle quattro aree (§5), ad esempio un byte di stato letto con Read Exception Status (FC07). `function_reads` elenca queste letture. È una chiave di primo livello, un array non vuoto:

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

| Chiave | Tipo JSON | Predefinito | Significato |
|---|---|---|---|
| `name` | stringa non vuota, obbligatoria | | Nome mostrato alle persone |
| `function` | intero, obbligatorio | | Il codice funzione, uno di quelli della tabella seguente |
| `description` | stringa | | Testo libero |
| `fields` | array non vuoto di oggetti campo, obbligatorio | | I valori da estrarre dalla risposta |

| `function` | Nome | Dati della richiesta | Risposta |
|---|---|---|---|
| `7` | Read Exception Status | nessuno | un byte di stato |

Ogni campo è un valore del byte di stato:

| Chiave | Tipo JSON | Predefinito | Significato |
|---|---|---|---|
| `name` | stringa non vuota, obbligatoria | | Nome mostrato alle persone |
| `bit` | intero `0`–`7` | | Bit più basso del valore, 0 = meno significativo. Senza `bit`, il valore è l'intero byte, da 0 a 255 |
| `bits` | intero `1`–`8` | `1` | Larghezza del valore. Richiede `bit`, e `bit` + `bits` **MUST NOT** superare 8 |
| `enum` | nome di tabella o tabella in linea | | Traduce il valore in un'etichetta (§4.1) |
| `description` | stringa | | Testo libero |

- **L'elenco delle funzioni è chiuso.** Una mappa è un dato scritto da qualcun altro, e uno strumento la legge senza chiedere conferma per ogni richiesta, mentre un codice funzione che uno strumento non comprende può modificare o riavviare il dispositivo. Perciò una mappa non può nominare nessun'altra funzione, pubblica o definita dall'utente, e non può fornire dati della richiesta. Una funzione viene aggiunta a questa specifica solo quando non fa altro che leggere, con richiesta e risposta definite qui.
- Uno strumento **MUST NOT** inviare una funzione che la tabella della sua versione di questa specifica non elenca, anche se l'utente la confermasse. Salta quella voce e legge il resto della mappa.
- La richiesta è il solo codice funzione. Una mappa contiene al massimo una voce per ogni funzione.
- Questi valori sono di sola lettura: un campo non può essere scritto.
- Un dispositivo risponde su un unit id, non su un indirizzo di registro, quindi `address_base` non si applica.
- **Nessun valore:** una risposta di eccezione, nessuna risposta, una risposta che non è un singolo byte di stato, o un dispositivo o gateway che non supporta la funzione non danno alcun valore. Non è un errore nella mappa, e i registri si leggono come al solito. Modbus definisce FC07 per le linee seriali, perciò un gateway Modbus TCP può rifiutarla.
- Il significato di ogni bit del byte di FC07 dipende dal dispositivo.
- `function_reads` aggiunge valori e non cambia altro, perciò un lettore che lo ignora si comporta come prima e non serve una nuova versione di `mbmap` (§8).

## 5. Aree e indirizzi

| `area` | Unità | Lettura | Scrittura | `access` consentiti |
|---|---|---|---|---|
| `coil` | bit | FC01 | FC05 / FC15 | `R`, `W`, `RW` |
| `discrete` | bit | FC02 | — | `R` |
| `input` | registro a 16 bit | FC04 | — | `R` |
| `holding` | registro a 16 bit | FC03 | FC06 / FC16 | `R`, `W`, `RW` |

Con `address_base` `0`, `address` è l'indirizzo inviato sulla linea (0–65535). Con `address_base` `1`, l'indirizzo sulla linea è `address − 1` (1–65536), come nei manuali che numerano i registri da 1.

La notazione "Modicon" a 5 e 6 cifre (`40001`, `300010`) **non** è valida in `address`. Si scrive come area più numero: `40001` diventa `"area": "holding"`, `"address": 1`, con `"address_base": 1`.

## 6. Tipi, ordine dei byte e ordine delle parole

| `type` | Registri | Note |
|---|---|---|
| `bool` | — | In `coil`/`discrete`: un bit. In `input`/`holding`: un bit di un registro, quindi `bit` è obbligatorio |
| `int16`, `uint16` | 1 | |
| `int32`, `uint32`, `float32` | 2 | I float sono IEEE 754 |
| `int64`, `uint64`, `float64` | 4 | |
| `string` | `length` | 2 caratteri ASCII per registro. In lettura i caratteri NUL e gli spazi finali vengono rimossi |

Due impostazioni indipendenti dicono come arrivano i byte di un valore:

- **`byte_order`**, dentro ogni registro a 16 bit: `"big"` invia prima il byte alto (lo standard Modbus), `"little"` prima il byte basso.
- **`word_order`**, tra i registri di un valore a 32 o 64 bit: `"big"` mette per primo il registro più significativo (all'indirizzo più basso), `"little"` il registro meno significativo.

Le chiavi di primo livello fissano il valore predefinito del file; il `byte_order` e il `word_order` di un registro lo sostituiscono ciascuno per conto proprio (un registro che imposta solo `"word_order": "little"` conserva l'ordine dei byte del file).

| Tipo | `byte_order` | `word_order` |
|---|---|---|
| `bool` | non usato | non usato |
| `int16`, `uint16` | scambia i due byte del registro | non usato (un registro) |
| `int32`, `uint32`, `float32` | scambia i due byte di ogni registro | decide quale dei 2 registri è la parola alta |
| `int64`, `uint64`, `float64` | scambia i due byte di ogni registro | `"little"` inverte i 4 registri nel loro insieme |
| `string` | `"big"`: il primo byte ricevuto è il primo carattere; `"little"`: il secondo byte ricevuto è il primo carattere | non usato (i registri si leggono in ordine di indirizzo) |

Per i valori a 64 bit, l'ordine delle parole little inverte l'intera sequenza di quattro registri; non scambia separatamente due metà da 32 bit.

Ordine sulla linea del valore a 32 bit `0x0A0B0C0D`:

| `byte_order` | `word_order` | Byte sulla linea | Nome comune |
|---|---|---|---|
| `big` | `big` | `0A 0B 0C 0D` | standard Modbus |
| `big` | `little` | `0C 0D 0A 0B` | "word swap", usato da molti contatori e PLC |
| `little` | `big` | `0B 0A 0D 0C` | "byte swap" (raro) |
| `little` | `little` | `0D 0C 0B 0A` | little-endian |

## 7. Validazione

I lettori **SHOULD** segnalare ogni problema con uno dei codici seguenti e un [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) al valore (`/registers/3/address`, `/enums/relay`), così che gli strumenti concordino su che cosa è sbagliato. I problemi che riguardano l'intero file non hanno puntatore. Un **errore** rende il file non valido. Un **avviso** viene segnalato, ma il file resta utilizzabile.

| Codice | Gravità | Quando |
|---|---|---|
| `not-utf8` | errore | Il file non è UTF-8 valido |
| `not-json` | errore | Il file non è un unico oggetto JSON valido, o ripete una chiave in un oggetto. Segnalato per l'intero file: i parser collocano gli errori di sintassi in posizioni diverse, quindi la posizione va nel messaggio |
| `bad-json-type` | errore | Una chiave nota contiene il tipo JSON sbagliato (una stringa dove è atteso un numero, `null`, …) |
| `missing-key` | errore | Manca `mbmap`, `vendor`, `model` o `registers` (per l'intero file), oppure a un registro manca `name`, `area`, `address` o `type`, o è vuoto (sul registro) |
| `bad-meta-value` | errore | Una chiave di primo livello ha un valore fuori dall'insieme o dall'intervallo consentito, incluso `mbmap` diverso da `2` |
| `bad-area` | errore | `area` sconosciuta, o non scritta in minuscolo |
| `bad-type` | errore | `type` sconosciuto, o non scritto in minuscolo |
| `type-area` | errore | Un tipo diverso da `bool` in `coil` o `discrete` |
| `bad-address` | errore | `address` non è un intero |
| `address-range` | errore | L'indirizzo è inferiore ad `address_base`, o il valore va oltre l'indirizzo 65535 |
| `missing-bit` | errore | `bool` in `input`/`holding` senza `bit` |
| `bad-bit` | errore | `bit` fuori da `0`–`15` |
| `missing-length` | errore | `string` senza `length` |
| `bad-length` | errore | `length` non è un intero ≥ 1 |
| `bad-access` | errore | `access` sconosciuto (o non in maiuscolo), o non consentito per l'`area` |
| `bad-byte-order` | errore | Il `byte_order` o il `word_order` di un registro non è `"big"` né `"little"` |
| `bad-enum` | errore | Una tabella enum (§2.2) ha una chiave non intera, un'etichetta vuota, un valore ripetuto o nessuna voce, oppure un nome in `enums` non è `a`–`z`, `0`–`9`, `_` |
| `bad-sentinel` | errore | `sentinels` nomina un tipo non supportato, oppure una tabella non è valida (§2.2) o ha un valore che non sta nel tipo |
| `bad-bits` | errore | `bits` non è un intero da 1 a 16, è usato su un tipo diverso da `uint16` o fuori da `input`/`holding`, non ha `bit`, oppure `bit` + `bits` supera 16 |
| `unknown-enum` | errore | `enum` nomina una tabella che `enums` non definisce |
| `bad-write-limit` | errore | `write_min` è maggiore di `write_max` |
| `bad-reference` | errore | `reference` non è un valore grezzo valido per il `type` del registro (non intero, fuori dall'intervallo del tipo, più largo del campo di bit, non booleano per `bool`, non un numero finito per i float, più lungo della stringa), oppure è impostato su un registro non leggibile |
| `unknown-scale-factor` | errore | `scale_factor` non nomina alcun registro del file (i registri con errori non contano) |
| `bad-scale-factor` | errore | `scale_factor` è impostato su un `bool` o una `string`, o nomina un registro che non è un intero completo (un float, `bool`, `string` o campo di bit) o che ha a sua volta uno `scale_factor` |
| `bad-version` | errore | `firmware_min` o `firmware_max`, nel file o in un registro, non è una stringa di versione (§3.2) |
| `bad-firmware-range` | errore | `firmware_min` è successivo a `firmware_max`, nel file o in un registro |
| `bad-source` | errore | Un elemento di `sources` non è un oggetto con un `title` non vuoto, o ha `version`, `date`, `url`, `note`, `accessed` o `sha256` in forma errata |
| `bad-role` | errore | `role` non è `"model"`, `"firmware"` né `"serial"`, è impostato su un registro non leggibile, oppure `"model"` o `"serial"` è usato più di una volta |
| `bad-identify` | errore | `identify` non è valido (§4.8): `function` non è `17` né `43`, `fields` è vuoto, oppure un campo non ha `name`, ha un `role` sconosciuto o ripetuto per `"model"` o `"serial"`, o viola le regole della sua funzione (FC17: `offset` mancante o negativo, `type` mancante o sconosciuto, `string` senza `length`, un `enum` che non nomina alcuna tabella o non è una tabella valida, un `object`; FC43: `object` mancante o fuori da 0–255, un `offset`, `type`, `length` o `enum`) |
| `bad-parts` | errore | `parts` è vuoto, è impostato su un registro che non è né una `string` con `length` valida né un `uint16`, `uint32` o `uint64`, oppure ha una parte senza `name` o `offset`, con `offset` negativo, un `type` sconosciuto o `bool`, una parte `string` senza `length`, una parte che va oltre il blocco, o parti sovrapposte. Su un registro `uint16`, `uint32` o `uint64` le parti sono campi di bit, ed è una parte senza `bit`, con `bit` negativo, con `bits` inferiore a 1, con `offset`, `length` o `type`, un campo oltre la larghezza del registro, o campi sovrapposti; un `enum` che non nomina alcuna tabella è `unknown-enum` (§4.10) |
| `bad-function-read` | errore | `function_reads` non è valido (§4.11): è vuoto, oppure una voce non è un oggetto, non ha `name`, ha una `function` non presente nella tabella del §4.11 o usata due volte, ha un `request`, o non ha `fields`; oppure un campo non è un oggetto, non ha `name`, ha un `bit` fuori da `0`–`7`, `bits` senza `bit` o oltre gli 8 bit del byte, o un `enum` che non nomina alcuna tabella o non è una tabella valida; oppure una `description` non è una stringa |
| `no-rows` | avviso | `registers` è vuoto |
| `duplicate-name` | avviso | Un `name` è usato più di una volta da registri i cui intervalli di firmware si sovrappongono (§3.2) |
| `model-list` | avviso | `model` elenca dispositivi separati da " / "; indicare il nome della famiglia ed elencare i dispositivi in `models` (§3.2) |
| `overlap` | avviso | Un valore inizia dentro i registri di un altro valore nella stessa area, il che di solito indica un indirizzo o un tipo errato. Registri che iniziano allo stesso indirizzo sono letture alternative degli stessi dati (ad esempio un codice letto come numero e come testo) e non contano mai come sovrapposizione; nemmeno i bit e i campi di bit di un registro (`bool` + `bit`, `uint16` + `bit` + `bits`), né i registri i cui intervalli di firmware non si sovrappongono |
| `firmware-outside-map` | avviso | L'intervallo di firmware di un registro non ha versioni in comune con quello del file, quindi non si applica mai |
| `bad-read` | errore | `read_group` è una stringa vuota |
| `unknown-key` | avviso | Un registro ha una chiave che non è in questa specifica e non inizia con `x_` |
| `unused-write-limit` | avviso | `write_min` o `write_max` è impostato su un registro dove non ha effetto (`bool`, `string`, o `access` `"R"`) |
| `unused-bit` | avviso | `bit` è impostato su un registro dove non ha effetto (qualsiasi tipo tranne `bool`, a meno che `bits` sia impostato anche su un `uint16`) |

Un registro con un errore in `name`, `area`, `address` o `type` non viene controllato oltre. Un registro con un errore qualsiasi è escluso dal controllo `overlap`.

Il [JSON Schema](schema/mbmap-2.schema.json) controlla la struttura, i tipi JSON e gli intervalli dei valori; le regole che mettono in relazione più valori (`unknown-enum`, fattori di scala, `overlap`, `address-range`, `bad-reference` per tipo, chiavi duplicate) richiedono codice. La cartella [`tests/`](tests/) contiene file di esempio con le diagnostiche che ciascuno deve produrre, così che ogni implementazione possa verificarsi con essi.

## 8. Compatibilità e versioni

- I lettori **MUST** ignorare le chiavi che non conoscono, al primo livello e nei registri. Così i file più nuovi si aprono nei lettori più vecchi.
- Le chiavi specifiche di un produttore o di uno strumento **SHOULD** iniziare con `x_` (`"x_modbench_icon"`, `"x_alarm_high"`), così non entrano mai in conflitto con versioni future di questa specifica. I loro valori **MAY** essere di qualsiasi tipo JSON.
- `mbmap` è la versione **major**. Un lettore **MUST** rifiutare un file di cui non supporta il `mbmap`, e **SHOULD** dire quale versione ha trovato.
- Le nuove chiavi facoltative che i lettori più vecchi possono ignorare senza rischi si aggiungono senza cambiare `mbmap`. Una chiave il cui significato un lettore più vecchio sbaglierebbe ignorandola richiede una nuova versione major.
- Il file dello schema prende il nome dalla versione major (`mbmap-2.schema.json`) e al suo interno acquisisce solo chiavi facoltative.

## 9. Controllo di una mappa rispetto al dispositivo connesso

Uno strumento che legge i registri di identità (§4.7), o la risposta di identità descritta da `identify` (§4.8), del dispositivo connesso **SHOULD** confrontarli con la mappa, così che l'utente non si fidi dei valori di una mappa scritta per un altro modello o firmware. Può anche lasciare che l'utente indichi a mano il modello o il firmware quando il dispositivo non li riporta.

Ogni controllo ha uno di tre esiti:

| Esito | Modello | Firmware |
|---|---|---|
| **corrispondenza** | Il modello del dispositivo, confrontato senza distinguere maiuscole e spazi ai lati, è uno di `models` (o `model`) | La versione del dispositivo è entro `firmware_min` … `firmware_max` |
| **discordanza** | Non lo è | È fuori dall'intervallo |
| **sconosciuto** | La mappa non ha un registro `"model"`, non è stato possibile leggerlo, o non ha dato alcun valore | La mappa non ha un registro `"firmware"`, non è stato possibile leggerlo, non vi si è trovata una stringa di versione, o la mappa non dichiara alcun intervallo |

Che cosa fa uno strumento in ciascun caso:

- **corrispondenza**: niente da segnalare; lo strumento **MAY** mostrare che il dispositivo è stato riconosciuto.
- **discordanza**: lo strumento **SHOULD** avvisare chiaramente, dicendo che cosa si aspetta la mappa e che cosa ha riportato il dispositivo, e **SHOULD** chiedere conferma prima della prima scrittura sul dispositivo. **MUST NOT** smettere di leggere per questo: la lettura è innocua, e l'utente potrebbe saperne di più (un dispositivo rimarchiato, un firmware più recente che ha mantenuto gli stessi registri).
- **sconosciuto**: non è un problema. La maggior parte dei dispositivi non riporta modello né firmware, e la maggior parte delle mappe si applica a ogni firmware. Lo strumento **MUST NOT** trattarlo come una discordanza, e **MAY** accennare che la mappa dichiara un intervallo di firmware che non è stato possibile controllare.

Registri con un proprio intervallo di firmware (§3.2):

- Quando il firmware è **noto**, uno strumento **SHOULD** usare solo i registri il cui intervallo lo include: gli altri non esistono su questo dispositivo, e un nome di registro condiviso da più intervalli di firmware indica allora un solo registro.
- Quando il firmware è **sconosciuto**, uno strumento **SHOULD** leggere ogni registro e **SHOULD** mostrare quali dipendono dal firmware (ad esempio "firmware 2.1 e successivi"), e **MAY** lasciare scegliere la versione all'utente.

Una mappa senza `models`, `firmware_min`, `firmware_max` e registri di identità non viene controllata rispetto a nulla, il che è corretto per una mappa che si applica a ogni dispositivo del suo modello.

## 10. File più vecchi

La versione 1 del formato, basata su CSV, è deprecata. I nuovi lettori non devono supportarla; i file in quel formato si possono convertire con [`tools/migrate/migrate.py`](tools/migrate/migrate.py) (vedere [legacy/v1](https://github.com/nobrega8/mbmap-library/tree/legacy/legacy/v1)).
