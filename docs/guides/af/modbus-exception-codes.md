# Modbus-uitsonderingskodes: wat die toestel vir jou sê

Wanneer 'n Modbus-toestel 'n versoek verstaan maar dit nie kan uitvoer nie, antwoord dit met 'n uitsondering: die funksiekode met sy boonste bis aan (`0x83` vir 'n mislukte lees van houregisters) en 'n kode van een greep.

| Kode | Naam | Gewone oorsaak | Wat om te probeer |
|---|---|---|---|
| 01 | Illegal function | Die toestel ondersteun nie hierdie funksiekode nie: insetregisters (04) lees van 'n toestel met slegs houregisters, of met 16 skryf na 'n toestel wat slegs 06 aanvaar | Gebruik die funksiekode wat die handleiding vir daardie tabel lys |
| 02 | Illegal data address | Die adres bestaan nie, of die blok wat jy gevra het loop in 'n gaping in | Kontroleer die [adresverskuiwing](modbus-address-off-by-one); lees minder registers op 'n slag |
| 03 | Illegal data value | Die aantal is te groot (meer as 125 registers) of 'n geskrewe waarde is buite bereik | Lees kleiner blokke; kontroleer die toegelate bereik voor jy skryf |
| 04 | Server device failure | Die toestel het gefaal terwyl dit dit gedoen het; sommige toestelle gebruik dit vir enige geweierde skryfopdrag of om 'n blok te lees wat hulle nie toelaat nie | Lees een register op 'n slag; kontroleer die toestel se toestand |
| 05 | Acknowledge | Aanvaar, maar dit sal 'n rukkie neem (programmering, stoor) | Wag en peil dan |
| 06 | Server device busy | Die toestel is besig | Probeer later weer |
| 0A | Gateway path unavailable | 'n Gateway kon nie die toestel daaragter bereik nie | Kontroleer die seriële kant van die gateway en sy roetering |
| 0B | Gateway target failed to respond | Die gateway het die versoek aangestuur, maar die toestel het nie geantwoord nie | Kontroleer die unit ID, baudtempo en bedrading agter die gateway |

<mb-exceptions></mb-exceptions>

## Geen antwoord is nie 'n uitsondering nie

'n Toestel wat 'n raam met 'n slegte CRC, 'n verkeerde unit ID of 'n pariteitsfout ontvang, bly stil: jy kry 'n uittel, nie 'n uitsondering nie. Sien [uitteltye](modbus-timeout-no-response).

## Blokke wat oor gapings strek

Baie toestelle weier 'n lees wat enige ongebruikte adres dek, selfs wanneer elke register wat jy nodig het bestaan. As die lees van 20 registers met 02 misluk maar een vir een werk, verdeel die versoek by die gapings. Kaarte kan sê hoeveel registers 'n toestel per versoek aanvaar (`max_read_registers`).
