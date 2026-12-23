# Codici di eccezione Modbus: cosa ti dice il dispositivo

Quando un dispositivo Modbus capisce una richiesta ma non può eseguirla, risponde con un'eccezione: il codice funzione con il bit più alto impostato (`0x83` per una lettura fallita di registri di mantenimento) e un codice di un byte.

| Codice | Nome | Causa abituale | Cosa provare |
|---|---|---|---|
| 01 | Illegal function | Il dispositivo non supporta questo codice funzione: lettura di registri di ingresso (04) da un dispositivo con soli registri di mantenimento, o scrittura con 16 su un dispositivo che accetta solo 06 | Usa il codice funzione che il manuale indica per quella tabella |
| 02 | Illegal data address | L'indirizzo non esiste, oppure il blocco richiesto incontra un vuoto | Controlla lo [sfasamento degli indirizzi](modbus-address-off-by-one); leggi meno registri alla volta |
| 03 | Illegal data value | La quantità è troppo grande (più di 125 registri) o un valore scritto è fuori intervallo | Leggi blocchi più piccoli; controlla l'intervallo consentito prima di scrivere |
| 04 | Server device failure | Il dispositivo ha avuto un guasto mentre eseguiva la richiesta; alcuni lo usano per qualsiasi scrittura rifiutata o per la lettura di un blocco non consentito | Leggi un registro alla volta; controlla lo stato del dispositivo |
| 05 | Acknowledge | Accettata, ma richiederà del tempo (programmazione, salvataggio) | Attendi, poi interroga |
| 06 | Server device busy | Il dispositivo è occupato | Riprova più tardi |
| 0A | Gateway path unavailable | Un gateway non ha raggiunto il dispositivo che sta dietro di sé | Controlla il lato seriale del gateway e il suo instradamento |
| 0B | Gateway target failed to respond | Il gateway ha inoltrato la richiesta ma il dispositivo non ha risposto | Controlla unit ID, baud rate e cablaggio dietro il gateway |

<mb-exceptions></mb-exceptions>

## Nessuna risposta non è un'eccezione

Un dispositivo che riceve un frame con CRC errato, unit ID sbagliato o errore di parità resta in silenzio: ottieni un timeout, non un'eccezione. Vedi [timeout](modbus-timeout-no-response).

## Blocchi che attraversano dei vuoti

Molti dispositivi rifiutano una lettura che include qualsiasi indirizzo inutilizzato, anche se tutti i registri che ti servono esistono. Se la lettura di 20 registri fallisce con 02 ma leggerli uno a uno funziona, dividi la richiesta in corrispondenza dei vuoti. Le mappe possono indicare quanti registri un dispositivo accetta per richiesta (`max_read_registers`).
