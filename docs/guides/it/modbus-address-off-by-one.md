# Indirizzi Modbus: perché la lettura è sfasata di un registro

Leggi il registro 40001 e ottieni il valore che il manuale elenca per 40002, oppure il dispositivo risponde *illegal data address* per un registro presente in tabella. Quasi sempre la causa è la stessa: il manuale e il tuo strumento contano i registri in modo diverso.

## Tre modi di scrivere lo stesso registro

| Cosa stampa il manuale | Cosa significa | Cosa va sul bus |
|---|---|---|
| `40001` (riferimento Modicon) | registro di mantenimento numero 1, contato da 1, con `4` come prefisso dell'area | indirizzo `0` |
| `1` (numero di registro) | registro di mantenimento 1, contato da 1 | indirizzo `0` |
| `0` o `0x0000` (offset) | l'indirizzo stesso | indirizzo `0` |

Un frame Modbus porta sempre un indirizzo da 0 a 65535. I prefissi `4` (mantenimento), `3` (ingresso), `1` (ingresso discreto) e `0` (coil) non vengono inviati: l'area è scelta dal codice funzione (03 per mantenimento, 04 per ingresso, 02 per ingressi discreti, 01 per coil). Il numero rimasto è spesso contato da 1, quindi l'indirizzo sul bus è quel numero **meno uno**.

I riferimenti a sei cifre come `400001` o `300013` funzionano allo stesso modo: elimina la prima cifra e sottrai uno (`300013` → registro di ingresso `12`).

<mb-address></mb-address>

## Come capire quale usa il tuo manuale

- **Gli indirizzi esadecimali** (`0x0BB7`, `1004h`) sono quasi sempre l'indirizzo sul bus.
- **Un primo registro 40001 o 30001** indica riferimenti Modicon: sottrai 40001 o 30001.
- **Un primo registro 1** significa di solito numeri con base 1; un primo registro 0 significa indirizzi sul bus.
- **Cerca un esempio svolto.** Molti manuali mostrano un frame di richiesta («read register 40011: 01 03 00 0A 00 01 …»). I due byte dopo il codice funzione sono l'indirizzo sul bus e risolvono il dubbio.
- **Alcuni manuali li mescolano**, ad esempio una colonna «registro» decimale di una unità maggiore della colonna «indirizzo» esadecimale accanto. Fidati della colonna esadecimale e dei frame di esempio.

## Cosa si aspetta il tuo strumento

Anche gli strumenti differiscono. Alcuni chiedono l'indirizzo sul bus, altri un numero di registro con base 1, altri accettano un riferimento Modicon e tolgono il prefisso. Se un valore è spostato esattamente di un registro (un valore a 32 bit sembra spazzatura, o ogni valore sembra appartenere al vicino), prova l'indirizzo precedente o quello successivo.

## Come lo registrano le mappe MBMap

Ogni file `.mbmap.json` indica quale convenzione usano i suoi indirizzi con `address_base`: `0` significa che gli indirizzi sono quelli sul bus, `1` che hanno base 1 e l'indirizzo sul bus è uno in meno. Le pagine dei dispositivi di questo sito, l'esportazione CSV e quella per Home Assistant mostrano l'indirizzo sul bus accanto a quello scritto nella mappa, così non devi mai indovinare.
