# È sicuro scrivere su un dispositivo Modbus?

Leggere un registro è innocuo. Scriverlo modifica il dispositivo, a volte in modi difficili da annullare.

## Cosa può andare storto

- **Registro sbagliato.** Un [indirizzo sfasato di uno](modbus-address-off-by-one) scrive il tuo valore nell'impostazione vicina: un rapporto TA, un limite di protezione, un baud rate.
- **Impostazioni di comunicazione.** Scrivere l'unit ID, il baud rate o la parità ti isola finché non ti riconnetti con i nuovi valori.
- **Usura della memoria.** Molti dispositivi salvano le impostazioni in flash o EEPROM, con un numero limitato di scritture. Scrivere un setpoint ogni secondo può consumarla in pochi mesi. Alcuni dispositivi offrono un indirizzo solo RAM per le scritture frequenti.
- **I comandi agiscono subito.** Avvio/arresto, apertura/chiusura dell'interruttore, azzeramento dei contatori di energia e ripristino di fabbrica avvengono alla scrittura, senza conferma.
- **Valori scritti a metà.** Scrivere i due registri di un valore a 32 bit in richieste separate può lasciare per un attimo un valore misto, oppure essere rifiutato.

<mb-flow name="write"></mb-flow>

## Prima di scrivere

1. Controlla la mappa con il documento del produttore e preferisci le mappe contrassegnate come *verificate* o *ufficiali*.
2. Leggi prima il registro e verifica che contenga ciò che ti aspetti.
3. Controlla l'intervallo consentito; molti dispositivi limitano o rifiutano i valori fuori intervallo.
4. Scrivi i valori a più registri in un'unica richiesta (funzione 16).
5. Sappi come ripristinare il valore precedente.
6. Su apparecchiature che controllano energia o macchinari, prova con l'apparecchio isolato.

## Come aiutano le mappe MBMap

I registri hanno un `access` (`R`, `W`, `RW`) e quelli scrivibili possono avere `write_min` e `write_max`. Ogni mappa ha uno stato che indica se è stata provata su un dispositivo, ricavata dal documento del produttore o non ancora controllata. Gli strumenti dovrebbero avvisare prima di scrivere su un dispositivo il cui modello non corrisponde alla mappa.
