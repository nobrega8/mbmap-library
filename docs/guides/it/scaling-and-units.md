# Scala e unità: quando il valore è sbagliato di dieci o mille volte

Il registro è letto con l'ordine giusto eppure la tensione è 2301 invece di 230,1, o la corrente è 4560 invece di 4,56 A. La maggior parte dei contatori invia interi e si aspetta che tu applichi una scala fissa.

## Scala fissa

I manuali scrivono la scala in diversi modi che significano la stessa cosa:

| Il manuale dice | Significato | Valore letto 2301 |
|---|---|---|
| «resolution 0.1 V», «× 0.1», «unit 0.1 V» | moltiplica per 0,1 | 230,1 V |
| «Value weight: Volt × 10», «÷ 10» | dividi per 10 | 230,1 V |
| «1 decimal», «format XXX.X» | dividi per 10 | 230,1 V |
| «mA», «mV», «Wh» come unità | l'intero è già in quell'unità | 2301 mV |

Guarda l'unità oltre al fattore: un contatore di energia in Wh e uno in kWh × 0,01 differiscono di un fattore dieci.

## Scala impostata dalla configurazione

Alcuni dispositivi cambiano la scala con un'impostazione: il numero di decimali mostrati sul display, il rapporto TA o il campo di tensione. Il manuale fornisce allora una tabella («se il registro 40018 è 2, dividi per 100»). Leggi prima quell'impostazione.

<mb-scaling></mb-scaling>

## Registri del fattore di scala (SunSpec e altri)

Inverter e contatori SunSpec inviano ogni valore con un registro separato di *fattore di scala*, una potenza di dieci con segno. Il valore è `registro × 10^fattore_di_scala`: una potenza di 4523 con fattore di scala −1 è 452,3 W. Il fattore di scala può cambiare mentre il dispositivo funziona, quindi leggilo insieme al valore, nella stessa richiesta.

## Float

I valori inviati come float a 32 bit (IEEE 754) non richiedono scala; sono già in unità ingegneristiche. Se un float sembra assurdo, controlla l'[ordine delle parole](byte-and-word-order) prima della scala.

## Come lo registrano le mappe MBMap

Un registro ha una `scale` (il moltiplicatore), un `offset` facoltativo, una `unit`, oppure un `scale_factor` che indica il registro contenente la potenza di dieci. Le pagine dei dispositivi e le esportazioni li applicano, così il numero che configuri è quello del manuale.
