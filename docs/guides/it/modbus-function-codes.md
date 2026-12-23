# Codici funzione Modbus e aree dei registri

Ogni richiesta Modbus indica un codice funzione. Esso decide sia l'azione sia l'area del dispositivo su cui agisce.

| Codice | Nome | Area | Dimensione |
|---|---|---|---|
| 01 | Read Coils | coil (0x) | bit, lettura/scrittura |
| 02 | Read Discrete Inputs | ingressi discreti (1x) | bit, sola lettura |
| 03 | Read Holding Registers | registri di mantenimento (4x) | 16 bit, lettura/scrittura |
| 04 | Read Input Registers | registri di ingresso (3x) | 16 bit, sola lettura |
| 05 | Write Single Coil | coil | scrivi `0xFF00` per acceso, `0x0000` per spento |
| 06 | Write Single Register | registri di mantenimento | un registro |
| 15 (0x0F) | Write Multiple Coils | coil | più bit |
| 16 (0x10) | Write Multiple Registers | registri di mantenimento | più registri |
| 17 (0x11) | Report Server ID | — | identità del dispositivo, formato stabilito dal dispositivo |
| 43 / 14 (0x2B/0x0E) | Read Device Identification | — | produttore, codice prodotto, revisione come testo |

## Mantenimento o ingresso?

Lo dice la tabella del manuale o il prefisso dell'indirizzo: `3xxxx` si legge con 04, `4xxxx` con 03. Alcuni dispositivi rispondono a entrambe le funzioni con gli stessi dati; altri rifiutano quella sbagliata con l'eccezione 01 (illegal function). Se un manuale non indica né prefisso né funzione, prova prima con 03.

## Scrittura

- Un valore a 32 bit richiede due registri scritti insieme con 16; scriverne le metà una alla volta con 06 può lasciare il dispositivo con un valore misto, oppure essere rifiutato.
- Alcuni dispositivi accettano solo 06, altri solo 16. L'elenco delle funzioni supportate nel manuale risolve il dubbio.
- Le coil scritte con 05 devono contenere esattamente `0xFF00` o `0x0000`.

## Come lo registrano le mappe MBMap

Ogni registro ha un `area` (`coil`, `discrete`, `input`, `holding`) e un `access` (`R`, `W`, `RW`); uno strumento sceglie da essi la funzione. Le mappe possono anche descrivere le funzioni di identità 17 e 43, così uno strumento può verificare con quale dispositivo sta parlando.
