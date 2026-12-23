# Modbus enhets-ID (slav-ID): vilken enhet som svarar

Varje Modbus-begäran bär ett enhets-ID på en byte, även kallat slav-ID, slavadress eller enhetsadress.

## På RS-485 (Modbus RTU)

- Varje enhet på bussen har en egen adress från 1 till 247, inställd på displayen, med DIP-omkopplare eller i konfigurationsprogrammet.
- Adress 0 är rundsändning: alla enheter utför en skrivning, och ingen svarar. Läsningar till 0 får inget svar.
- En enhet med en annan adress ignorerar din begäran helt, så ett fel enhets-ID ser ut som en död enhet: du får [timeout](modbus-timeout-no-response), inte ett fel.

## På Modbus TCP

- En enhet som nås direkt via IP ignorerar oftast enhets-ID eller väntar sig 1. Vissa väntar sig 0 eller 255, och några nekar allt utom sitt inställda värde.
- Bakom en gateway från TCP till RTU väljer enhets-ID den seriella enheten: det måste motsvara enhetens RS-485-adress. Gatewayen själv svarar ofta på 0, 255 eller ett inställt ID.
- Vissa enheter med flera inbyggda delar (en växelriktare med mätare och batteri) svarar på olika enhets-ID för varje del.

<mb-gateway></mb-gateway>

## Hitta en okänd adress

- Läs den på enhetens display eller etikett.
- Sök av: skicka en läsning av ett vanligt register till varje adress från 1 till 247 med enhetens baudhastighet och notera vilken som svarar. Gör det med bara den enheten inkopplad.
- Återställ till fabriksinställningarna; manualen anger standardvärdet (ofta 1).

## Hur MBMap-kartorna anger det

En karta anger enhetens standard-`unit_id` (samt seriella inställningar och TCP-port). Standardvärdet är bara en utgångspunkt: enheter brukar konfigureras om vid installationen.
