# Modbus undantagskoder: vad enheten försöker säga

När en Modbus-enhet förstår en begäran men inte kan utföra den svarar den med ett undantag: funktionskoden med högsta biten satt (`0x83` för en misslyckad läsning av hållregister) och en kod på en byte.

| Kod | Namn | Vanlig orsak | Att prova |
|---|---|---|---|
| 01 | Illegal function | Enheten stöder inte funktionskoden: läsning av ingångsregister (04) på en enhet som bara har hållregister, eller skrivning med 16 till en enhet som bara tar 06 | Använd den funktionskod manualen anger för tabellen |
| 02 | Illegal data address | Adressen finns inte, eller blocket du begärde går in i en lucka | Kontrollera [adressförskjutningen](modbus-address-off-by-one); läs färre register i taget |
| 03 | Illegal data value | Antalet är för stort (mer än 125 register) eller ett skrivet värde ligger utanför intervallet | Läs mindre block; kontrollera tillåtet intervall före skrivning |
| 04 | Server device failure | Enheten misslyckades med utförandet; vissa använder den för alla nekade skrivningar eller för block de inte tillåter | Läs ett register i taget; kontrollera enhetens tillstånd |
| 05 | Acknowledge | Godtaget, men det tar en stund (programmering, sparning) | Vänta och fråga sedan igen |
| 06 | Server device busy | Enheten är upptagen | Försök igen senare |
| 0A | Gateway path unavailable | En gateway kunde inte nå enheten bakom den | Kontrollera gatewayens seriella sida och dirigering |
| 0B | Gateway target failed to respond | Gatewayen skickade begäran vidare men enheten svarade inte | Kontrollera enhets-ID, baudhastighet och kablage bakom gatewayen |

<mb-exceptions></mb-exceptions>

## Inget svar alls är inte ett undantag

En enhet som får en ram med fel CRC, fel enhets-ID eller paritetsfel är tyst: du får en timeout, inte ett undantag. Se [timeout](modbus-timeout-no-response).

## Block som går över luckor

Många enheter nekar en läsning som täcker en oanvänd adress, även om alla register du behöver finns. Om läsning av 20 register ger 02 men det går att läsa dem ett i taget, dela begäran vid luckorna. Kartor kan ange hur många register en enhet tar emot per begäran (`max_read_registers`).
