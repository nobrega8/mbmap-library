# Timeout Modbus: il dispositivo non risponde

Un timeout significa che non è tornato nulla che il tuo strumento potesse accettare. Procedi nell'elenco dal basso dello stack verso l'alto.

<mb-flow name="timeout"></mb-flow>

## Modbus RTU (RS-485)

1. **Cablaggio.** A e B (o D+ e D−, o + e −) non sono indicati allo stesso modo da tutti i produttori. Se nulla risponde, inverti i due fili: non fa danni.
2. **Massa comune.** Collega la massa del segnale (GND, C, 0 V) se il dispositivo la ha; i cavi lunghi senza di essa danno errori intermittenti.
3. **Terminazione.** Metti una resistenza da 120 Ω a entrambi i capi del bus, non su ogni dispositivo. I cavi corti da banco di solito funzionano senza.
4. **Impostazioni seriali.** Baud rate, bit di dati, parità e bit di stop devono corrispondere esattamente. Un'impostazione di fabbrica comune è 9600 o 19200 baud, 8 bit di dati, parità pari o nessuna. Una parità diversa è silenziosa.
5. **Unit ID.** Ogni dispositivo sul bus ha bisogno di un proprio indirizzo, da 1 a 247. Un dispositivo impostato su 1 non risponde alle richieste per 2. Vedi [unit ID](modbus-unit-id-slave-id).
6. **Un solo master.** Due master sullo stesso bus (un PLC e un portatile) si scontrano.
7. **Direzione del convertitore.** I convertitori USB–RS-485 economici a volte commutano la direzione troppo lentamente a baud rate elevati. Prova una velocità più bassa.

## Modbus TCP

1. **Raggiungi prima il dispositivo.** Fai `ping` e verifica che la porta 502 sia aperta.
2. **Limite di connessioni.** Molti dispositivi accettano solo poche connessioni TCP. Uno strumento che lascia connessioni aperte può escludere gli altri finché il dispositivo non le chiude per timeout.
3. **Unit ID attraverso i gateway.** Dietro un gateway da TCP a RTU l'unit ID sceglie il dispositivo seriale e deve corrispondere al suo indirizzo; alcuni gateway richiedono 0 o 255 per sé.
4. **Modbus TCP abilitato?** Alcuni dispositivi sono forniti con esso disattivato, o rispondono solo su un'altra porta.

## Il dispositivo risponde ad alcune richieste ma non ad altre

- Le richieste troppo grandi, o che coprono vuoti nella tabella dei registri, possono ricevere un'eccezione o essere ignorate. Leggi blocchi più piccoli.
- Alcuni dispositivi richiedono una pausa tra le richieste (3,5 tempi di carattere su RTU, di più sui dispositivi lenti). Aumenta l'intervallo di interrogazione.
- Alcuni rispondono solo dopo un ritardo di decine o centinaia di millisecondi; aumenta il timeout di risposta prima di ogni altra cosa.
