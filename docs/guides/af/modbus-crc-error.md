# Modbus CRC-foute op RS-485

'n CRC-fout beteken 'n raam het aangekom maar sy kontrolesom pas nie: grepe is onderweg verander of verloor. Anders as 'n verkeerde adres wys dit na die fisiese skakel of die tydsberekening.

## Algemene oorsake

- **Geraas.** Onafgeskermde kabel langs kragkabels of aandrywings. Gebruik gedraaide paar, afgeskerm, met die skerm slegs aan een kant geaard.
- **Ontbrekende of ekstra terminering.** Een weerstand van 120 Ω aan elke ent van die bus; niks tussenin nie.
- **Geen voorspanning nie.** 'n Ledige bus sonder voorspanningsweerstande dryf, en die eerste grepe van 'n raam kan verkeerd gelees word. Baie omsetters en masters het 'n voorspanningsopsie.
- **Takke en sterbedrading.** RS-485 wil een lyn van toestel tot toestel hê, nie vertakkings nie.
- **Baudtempo effens verkeerd** op goedkoop omsetters of by hoë tempo's. Probeer 'n laer baudtempo.
- **Rame wat saamsmelt.** As die master die volgende versoek stuur voordat die bus vir 3,5 karaktertye stil was, sien toestelle een lang, gebreekte raam. Vergroot die vertraging tussen versoeke.
- **Twee masters**, of 'n toestel wat op dieselfde adres as 'n ander antwoord.

<mb-crc></mb-crc>

## Stappe

1. Verlaag die baudtempo en kyk of die foute ophou.
2. Toets met een toestel en 'n kort kabel. As dit werk, is die probleem die bus, nie die toestel nie.
3. Kontroleer die terminering met die krag af: die weerstand tussen A en B moet ongeveer 60 Ω wees met albei termineerders aangebring.
4. Voeg voorspanning by as die master of omsetter dit bied.
5. Vergroot die peilinterval en die uitteltyd.

'n Af en toe CRC-fout op 'n lang industriële bus is normaal; 'n nutsprogram behoort weer te probeer. Foute op die meeste rame is nie normaal nie.
