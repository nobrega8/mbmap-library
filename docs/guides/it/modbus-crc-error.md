# Errori CRC Modbus su RS-485

Un errore CRC significa che un frame è arrivato ma il suo checksum non corrispondeva: dei byte sono stati modificati o persi lungo il percorso. A differenza di un indirizzo sbagliato, indica il collegamento fisico o la temporizzazione.

## Cause comuni

- **Rumore.** Cavo non schermato posato accanto a cavi di potenza o inverter. Usa un doppino twistato schermato, con la schermatura a terra a un solo capo.
- **Terminazione mancante o in eccesso.** Una resistenza da 120 Ω a ciascun capo del bus; nessuna in mezzo.
- **Nessuna polarizzazione.** Un bus inattivo senza resistenze di polarizzazione fluttua e i primi byte di un frame possono essere letti male. Molti convertitori e master hanno un'opzione di polarizzazione.
- **Derivazioni e cablaggio a stella.** RS-485 vuole un'unica linea da dispositivo a dispositivo, non diramazioni.
- **Baud rate leggermente sbagliato** sui convertitori economici o a velocità elevate. Prova un baud rate più basso.
- **Frame che si fondono.** Se il master invia la richiesta successiva prima che il bus sia silenzioso per 3,5 tempi di carattere, i dispositivi vedono un unico frame lungo e rotto. Aumenta il ritardo tra le richieste.
- **Due master**, o un dispositivo che risponde allo stesso indirizzo di un altro.

<mb-crc></mb-crc>

## Passaggi

1. Abbassa il baud rate e verifica se gli errori scompaiono.
2. Prova con un solo dispositivo e un cavo corto. Se funziona, il problema è il bus, non il dispositivo.
3. Controlla la terminazione a impianto spento: la resistenza tra A e B dovrebbe essere di circa 60 Ω con entrambi i terminatori inseriti.
4. Aggiungi la polarizzazione se il master o il convertitore la offre.
5. Aumenta l'intervallo di interrogazione e il timeout.

Un errore CRC occasionale su un lungo bus industriale è normale; uno strumento dovrebbe riprovare. Errori sulla maggior parte dei frame no.
