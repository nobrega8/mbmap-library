# Un registro Modbus legge 0, 0xFFFF o 0x8000

La richiesta riesce ma il valore non ha senso. Prima di sospettare del dispositivo, controlla cosa sta cercando di dirti.

## Motivi comuni

- **Area sbagliata.** Lo stesso indirizzo può esistere come registro di ingresso e come registro di mantenimento con contenuti diversi. Leggere il registro di mantenimento quando il valore è in un registro di ingresso può restituire zeri. Vedi [codici funzione](modbus-function-codes).
- **Sfasato di uno.** Leggere la seconda metà di un valore a 32 bit invece della prima dà spesso 0 per valori piccoli. Vedi [indirizzi](modbus-address-off-by-one).
- **Non implementato.** Molti dispositivi rispondono alle letture di registri inutilizzati con 0, 0xFFFF, 0x7FFF o 0x8000 invece che con un'eccezione. I dispositivi SunSpec usano 0x8000 (−32768) per «non implementato» nei campi con segno e 0xFFFF in quelli senza segno.
- **Non misurato.** Una corrente di neutro in un collegamento a tre fili, una fase non cablata o un ingresso di sensore senza nulla collegato leggono 0 o un marcatore fisso.
- **Non pronto.** Alcuni dispositivi restituiscono zeri per alcuni secondi dopo l'accensione, o finché non hanno completato il primo ciclo di misura.
- **Differenze tra modelli.** Un registro elencato nel manuale di una famiglia può esistere solo su alcuni modelli: gli altri restituiscono 0.
- **Scala troppo grossolana.** Una piccola corrente con scala di 1 A legge 0.

<mb-scaling></mb-scaling>

## Come lo registrano le mappe MBMap

Una mappa può elencare `sentinels`, i valori che per ogni tipo significano «non disponibile», così uno strumento li mostra come mancanti anziché come una misura. Le descrizioni dei registri indicano quali modelli o cablaggi servono per un valore.
