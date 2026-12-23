# Skalning och enheter: när värdet är tio eller tusen gånger fel

Registret läses i rätt ordning och ändå är spänningen 2301 i stället för 230,1, eller strömmen 4560 i stället för 4,56 A. De flesta mätare skickar heltal och förutsätter att du tillämpar en fast skala.

## Fast skala

Manualer skriver skalan på flera sätt som betyder samma sak:

| Manualen säger | Betydelse | Avläst värde 2301 |
|---|---|---|
| ”resolution 0.1 V”, ”× 0.1”, ”unit 0.1 V” | multiplicera med 0,1 | 230,1 V |
| ”Value weight: Volt × 10”, ”÷ 10” | dividera med 10 | 230,1 V |
| ”1 decimal”, ”format XXX.X” | dividera med 10 | 230,1 V |
| ”mA”, ”mV”, ”Wh” som enhet | heltalet är redan i den enheten | 2301 mV |

Håll koll på enheten lika mycket som faktorn: en energiräknare i Wh och en i kWh × 0,01 skiljer sig med en faktor tio.

## Skala som styrs av konfigurationen

Vissa enheter ändrar skalan med en inställning: antalet decimaler på displayen, strömtransformatorns omsättning eller spänningsområdet. Manualen har då en tabell (”om register 40018 är 2, dividera med 100”). Läs den inställningen först.

<mb-scaling></mb-scaling>

## Skalfaktorregister (SunSpec med flera)

SunSpec-växelriktare och mätare skickar varje värde med ett separat *skalfaktorregister*, en tiopotens med tecken. Värdet är `register × 10^scale_factor`: effekten 4523 med skalfaktorn −1 är 452,3 W. Skalfaktorn kan ändras medan enheten går, så läs den tillsammans med värdet, i samma begäran.

## Flyttal

Värden som skickas som 32-bitars flyttal (IEEE 754) behöver ingen skala; de är redan i tekniska enheter. Om ett flyttal ser orimligt ut, kontrollera [ordordningen](byte-and-word-order) före skalan.

## Hur MBMap-kartorna anger det

Ett register har en `scale` (multiplikatorn), en valfri `offset`, en `unit`, eller en `scale_factor` som namnger registret med tiopotensen. Enhetssidorna och exporterna tillämpar dem, så talet du konfigurerar är det som står i manualen.
