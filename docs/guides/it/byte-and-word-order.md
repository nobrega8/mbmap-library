# Ordine dei byte e delle parole: quando i valori a 32 bit sono sbagliati

Una tensione risulta 1,7 × 10³⁸, un contatore di energia salta di 65 536 alla volta o una temperatura è un piccolo numero negativo. I registri sono giusti; è sbagliato l'ordine in cui vengono messi insieme i due registri di un valore a 32 bit.

## Un registro è facile, due no

Un registro Modbus è di 16 bit, inviati partendo dal byte più significativo. Lo standard non dice nulla sui valori più lunghi di un registro, quindi ogni produttore sceglie come dividere un intero o un float a 32 bit su due registri (e un valore a 64 bit su quattro).

I quattro ordini prendono di solito il nome dai byte del valore, dove `A` è il più significativo:

| Nome | Registro 1 | Registro 2 | Chiamato anche |
|---|---|---|---|
| `ABCD` | A B | C D | big-endian, prima la parola alta |
| `CDAB` | C D | A B | parole invertite, prima la parola bassa, LSW first |
| `BADC` | B A | D C | byte invertiti |
| `DCBA` | D C | B A | little-endian, entrambi invertiti |

`ABCD` e `CDAB` coprono quasi tutti i dispositivi. `CDAB` è comune su Schneider, Carlo Gavazzi e molti contatori cinesi; `ABCD` su Siemens, Janitza e la maggior parte dei dispositivi SunSpec.

<mb-byte-order></mb-byte-order>

## Come trovare quello giusto

1. **Leggi la sezione del manuale sul formato dei dati.** Cerca «word order», «LSW first», «MSW first», «high word first» o «big endian».
2. **Leggi un valore che conosci.** Leggi come float, in ciascun ordine, una tensione che dovrebbe essere intorno a 230 V. Solo un ordine dà un numero sensato.
3. **Osserva un contatore.** Se il registro basso di un contatore di energia va in overflow su quella che il tuo strumento mostra come parte alta, inverti le parole.
4. **Controlla a parte i valori a 64 bit.** Alcuni dispositivi memorizzano i valori a 32 bit con la parola alta per prima e quelli a 64 bit in un altro ordine.

## Stringhe

Il testo è di solito di due caratteri per registro, con il primo carattere nel byte alto. Alcuni dispositivi mettono il primo carattere nel byte basso, e così «EM24» si legge «ME42».

## Come lo registrano le mappe MBMap

Una mappa imposta `byte_order` e `word_order` per l'intero dispositivo, e ogni registro può sostituirli. Le pagine dei dispositivi mostrano l'ordine di ogni valore a più registri con la notazione sopra (ad esempio `float32 CDAB`), e l'esportazione per Home Assistant lo trasforma nell'opzione `swap:` corretta.
