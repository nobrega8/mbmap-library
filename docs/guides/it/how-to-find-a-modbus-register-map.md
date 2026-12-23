# Come trovare la mappa dei registri Modbus di un dispositivo

La mappa dei registri (detta anche tabella Modbus, point list, memory map o protocollo di comunicazione) raramente è nella scheda di installazione. Dove cercarla:

1. **Cerca in questa libreria** per modello, codice modello o alias. Ogni mappa rimanda al documento da cui è stata scritta.
2. **L'area download del produttore.** Cerca «communication protocol», «Modbus protocol», «Modbus register map», «Modbus table» o «point map» con il nome del modello. Spesso è un PDF separato dal manuale d'uso.
3. **Il manuale d'uso completo.** In molti manuali la tabella è in un capitolo verso la fine («Comunicazione», «Modbus», «Appendice B»).
4. **Il software di configurazione.** Alcuni produttori includono la mappa nel software o in un file Excel accanto.
5. **Il documento della famiglia.** Un modello spesso condivide la mappa con la sua famiglia («EM24 DIN», «serie PM5000»). Verifica che il manuale della famiglia copra la tua variante.
6. **Chiedi all'assistenza del produttore.** Alcune mappe vengono inviate solo su richiesta, a volte con un NDA; verifica se puoi condividerla prima di pubblicare una mappa ricavata da essa.
7. **Integrazioni di altri progetti.** Le configurazioni di Home Assistant, openHAB, Node-RED ed EVCC spesso contengono elenchi di registri funzionanti, ma controllali con il manuale.

<mb-flow name="find"></mb-flow>

## Cosa leggere

- La **convenzione di indirizzamento** (indirizzo sul bus, base 1 o Modicon). Vedi [indirizzi](modbus-address-off-by-one).
- I **tipi di dati**, l'**ordine delle parole** e la **scala** di ogni valore. Vedi [ordine di byte e parole](byte-and-word-order) e [scala](scaling-and-units).
- I **codici funzione supportati** e il numero massimo di registri per richiesta.
- Le **impostazioni seriali predefinite** e l'unit ID.

## Non è in questa libreria?

[Richiedi una mappa](https://github.com/nobrega8/mbmap-library/issues/new/choose) con un link al documento, oppure scrivila tu: il formato è JSON semplice e la [specifica](/spec) spiega ogni chiave.
