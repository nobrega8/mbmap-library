# Byteordning och ordordning: när 32-bitarsvärden blir fel

En spänning visar 1,7 × 10³⁸, en energiräknare hoppar 65 536 åt gången eller en temperatur är ett pyttelitet negativt tal. Registren stämmer; ordningen som de två registren i ett 32-bitarsvärde sätts ihop i gör det inte.

## Ett register är enkelt, två är det inte

Ett Modbus-register är 16 bitar och skickas med den mest signifikanta byten först. Standarden säger inget om värden som är längre än ett register, så varje tillverkare väljer själv hur ett 32-bitars heltal eller flyttal delas över två register (och ett 64-bitarsvärde över fyra).

De fyra ordningarna brukar namnges efter värdets byte, där `A` är den mest signifikanta:

| Namn | Register 1 | Register 2 | Kallas även |
|---|---|---|---|
| `ABCD` | A B | C D | big-endian, höga ordet först |
| `CDAB` | C D | A B | ordbyte, låga ordet först, LSW först |
| `BADC` | B A | D C | bytebyte |
| `DCBA` | D C | B A | little-endian, båda omkastade |

`ABCD` och `CDAB` täcker nästan alla enheter. `CDAB` är vanligt hos Schneider, Carlo Gavazzi och många kinesiska mätare; `ABCD` hos Siemens, Janitza och de flesta SunSpec-enheter.

<mb-byte-order></mb-byte-order>

## Så hittar du rätt ordning

1. **Läs manualens avsnitt om dataformat.** Leta efter ”word order”, ”LSW first”, ”MSW first”, ”high word first” eller ”big endian”.
2. **Läs ett värde du känner till.** Läs en spänning som bör ligga runt 230 V som flyttal i varje ordning. Bara en ger ett rimligt tal.
3. **Följ en räknare.** Om det låga registret i en energiräknare slår över till det som verktyget visar som den höga delen, byt plats på orden.
4. **Kontrollera 64-bitarsvärden separat.** Vissa enheter lagrar 32-bitarsvärden med höga ordet först men 64-bitarsvärden i en annan ordning.

## Textsträngar

Text har oftast två tecken per register, med det första tecknet i den höga byten. Några få enheter lägger det första tecknet i den låga byten, vilket gör att ”EM24” läses som ”ME42”.

## Hur MBMap-kartorna anger det

En karta anger `byte_order` och `word_order` för hela enheten, och varje register kan åsidosätta dem. Enhetssidorna visar ordningen för varje värde med flera register med notationen ovan (till exempel `float32 CDAB`), och Home Assistant-exporten omvandlar den till rätt `swap:`-alternativ.
