# Skalering en eenhede: wanneer die waarde tien of duisend keer uit is

Die register word in die regte volgorde gelees en steeds is die spanning 2301 in plaas van 230,1, of die stroom 4560 in plaas van 4,56 A. Die meeste meters stuur heelgetalle en verwag dat jy 'n vaste skaal toepas.

## Vaste skaal

Handleidings skryf die skaal op verskeie maniere wat dieselfde beteken:

| Handleiding sê | Betekenis | Waarde gelees 2301 |
|---|---|---|
| "resolution 0.1 V", "× 0.1", "unit 0.1 V" | vermenigvuldig met 0,1 | 230,1 V |
| "Value weight: Volt × 10", "÷ 10" | deel deur 10 | 230,1 V |
| "1 decimal", "format XXX.X" | deel deur 10 | 230,1 V |
| "mA", "mV", "Wh" as die eenheid | die heelgetal is reeds in daardie eenheid | 2301 mV |

Let op die eenheid sowel as die faktor: 'n energieteller in Wh en een in kWh × 0,01 verskil met 'n faktor van tien.

## Skaal deur die konfigurasie bepaal

Sommige toestelle verander die skaal met 'n instelling: die aantal desimale op die skerm, die CT-verhouding of die spanningsbereik. Die handleiding gee dan 'n tabel ("as register 40018 2 is, deel deur 100"). Lees eers daardie instelling.

<mb-scaling></mb-scaling>

## Skaalfaktorregisters (SunSpec en ander)

SunSpec-omsetters en -meters stuur elke waarde met 'n aparte *scale factor*-register, 'n mag van tien met 'n teken. Die waarde is `register × 10^scale_factor`: 'n drywing van 4523 met 'n skaalfaktor van −1 is 452,3 W. Die skaalfaktor kan verander terwyl die toestel loop, lees dit dus saam met die waarde, in dieselfde versoek.

## Floats

Waardes wat as 32-bis-floats (IEEE 754) gestuur word, benodig geen skaal nie; hulle is reeds in ingenieurseenhede. As 'n float absurd lyk, kontroleer die [woordvolgorde](byte-and-word-order) voor die skaal.

## Hoe MBMap-kaarte dit aanteken

'n Register het 'n `scale` (die vermenigvuldiger), 'n opsionele `offset`, 'n `unit`, of 'n `scale_factor` wat die register noem wat die mag van tien bevat. Die toestelbladsye en die uitvoere pas dit toe, sodat die getal wat jy konfigureer die een in die handleiding is.
