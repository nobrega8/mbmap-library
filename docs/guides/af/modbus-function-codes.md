# Modbus-funksiekodes en registergebiede

Elke Modbus-versoek noem 'n funksiekode. Dit bepaal sowel die aksie as die gebied van die toestel waarop dit werk.

| Kode | Naam | Gebied | Grootte |
|---|---|---|---|
| 01 | Read Coils | spoele (0x) | bisse, lees/skryf |
| 02 | Read Discrete Inputs | diskrete insette (1x) | bisse, slegs lees |
| 03 | Read Holding Registers | houregisters (4x) | 16-bis, lees/skryf |
| 04 | Read Input Registers | insetregisters (3x) | 16-bis, slegs lees |
| 05 | Write Single Coil | spoele | skryf `0xFF00` vir aan, `0x0000` vir af |
| 06 | Write Single Register | houregisters | een register |
| 15 (0x0F) | Write Multiple Coils | spoele | verskeie bisse |
| 16 (0x10) | Write Multiple Registers | houregisters | verskeie registers |
| 17 (0x11) | Report Server ID | — | toestelidentiteit, formaat deur die toestel bepaal |
| 43 / 14 (0x2B/0x0E) | Read Device Identification | — | verskaffer, produkkode, hersiening as teks |

## Hou of inset?

Die handleiding se tabel of sy adresvoorvoegsel sê vir jou: `3xxxx` word met 04 gelees, `4xxxx` met 03. Sommige toestelle beantwoord albei funksies met dieselfde data; ander weier die verkeerde een met uitsondering 01 (illegal function). As 'n handleiding geen voorvoegsel en geen funksie gee nie, probeer eers 03.

## Skryf

- 'n 32-bis-waarde benodig twee registers wat saam met 16 geskryf word; om die helftes een op 'n slag met 06 te skryf kan die toestel met 'n gemengde waarde laat, of geweier word.
- Sommige toestelle aanvaar slegs 06, ander slegs 16. Die handleiding se lys van ondersteunde funksies besleg dit.
- Spoele wat met 05 geskryf word, moet presies `0xFF00` of `0x0000` dra.

## Hoe MBMap-kaarte dit aanteken

Elke register het 'n `area` (`coil`, `discrete`, `input`, `holding`) en 'n `access` (`R`, `W`, `RW`); 'n nutsprogram kies die funksie daaruit. Kaarte kan ook die identiteitsfunksies 17 en 43 beskryf, sodat 'n nutsprogram kan toets met watter toestel dit praat.
