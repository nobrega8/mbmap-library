# Modbus RTU, Modbus TCP e RS-485

Tre nomi spesso confusi.

| | Modbus RTU | Modbus TCP |
|---|---|---|
| Mezzo | linea seriale, quasi sempre RS-485 (a volte RS-232) | Ethernet o Wi-Fi |
| Indirizzamento | unit ID 1–247 sul bus | indirizzo IP e porta (502), più un unit ID |
| Controllo errori | CRC-16 in ogni frame | controlli propri di TCP; nessun CRC |
| Framing | silenzio di 3,5 caratteri tra i frame | intestazione di 7 byte (MBAP) con una lunghezza |
| Dispositivi per collegamento | fino a 32 carichi unitari per segmento (di più con transceiver a basso carico), un solo master | molti client per dispositivo, limitati dal dispositivo |
| Velocità tipica | 9600–115200 baud | 10/100 Mbit/s, limitata dal dispositivo |

**RS-485** è solo il livello elettrico: due fili, un segnale differenziale, un bus. Modbus RTU vi gira sopra, così come altri protocolli (BACnet MS/TP, DMX, M-Bus tramite adattatori RS-485).

**Modbus ASCII** invia le stesse richieste come testo esadecimale leggibile; oggi è raro.

<mb-adu></mb-adu>

## Gli stessi registri

La mappa dei registri è la stessa qualunque sia il trasporto: un dispositivo che offre entrambi risponde con gli stessi indirizzi, tipi e scale. Cambia il modo di raggiungerlo: impostazioni seriali e unit ID su RTU, indirizzo IP e porta su TCP.

## Gateway

Un gateway Modbus da TCP a RTU permette agli strumenti Ethernet di raggiungere i dispositivi seriali. L'unit ID della richiesta TCP sceglie il dispositivo sul lato seriale. I gateway aggiungono propri timeout; se un dispositivo dietro uno di essi non risponde, controlla prima le impostazioni seriali del gateway.

## Come lo registrano le mappe MBMap

Una mappa indica quali trasporti offre il dispositivo (`protocol`: `rtu`, `tcp` o entrambi) e i loro valori predefiniti (`baudrate`, `parity`, `databits`, `stopbits`, `port`, `unit_id`).
