# Unit ID Modbus (slave ID): quale dispositivo risponde

Ogni richiesta Modbus porta un unit ID di un byte, detto anche slave ID, indirizzo slave o indirizzo del dispositivo.

## Su RS-485 (Modbus RTU)

- Ogni dispositivo sul bus ha un proprio indirizzo da 1 a 247, impostato sul display, con DIP switch o nel software di configurazione.
- L'indirizzo 0 è il broadcast: ogni dispositivo esegue una scrittura e nessuno risponde. Le letture verso 0 non ricevono risposta.
- Un dispositivo impostato su un altro indirizzo ignora completamente la tua richiesta, quindi un unit ID sbagliato sembra un dispositivo morto: ottieni un [timeout](modbus-timeout-no-response), non un errore.

## Su Modbus TCP

- Un dispositivo raggiunto direttamente via IP di solito ignora l'unit ID o si aspetta 1. Alcuni si aspettano 0 o 255, e pochi rifiutano tutto tranne il valore configurato.
- Dietro un gateway da TCP a RTU l'unit ID seleziona il dispositivo seriale: deve corrispondere all'indirizzo RS-485 di quel dispositivo. Il gateway stesso spesso risponde su 0, 255 o un ID configurato.
- Alcuni dispositivi con più parti interne (un inverter con contatore e batteria) rispondono a unit ID diversi per ciascuna parte.

<mb-gateway></mb-gateway>

## Trovare un indirizzo sconosciuto

- Leggilo dal display o dall'etichetta del dispositivo.
- Scansiona: invia la lettura di un registro comune a ogni indirizzo da 1 a 247 al baud rate del dispositivo e annota quale risponde. Fallo con collegato solo quel dispositivo.
- Ripristina le impostazioni di fabbrica; il manuale indica il valore predefinito (spesso 1).

## Come lo registrano le mappe MBMap

Una mappa indica l'`unit_id` predefinito del dispositivo (oltre alle impostazioni seriali e alla porta TCP). Il valore predefinito è solo un punto di partenza: i dispositivi di solito vengono riconfigurati all'installazione.
