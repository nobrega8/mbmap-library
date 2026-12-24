# Greepvolgorde en woordvolgorde: wanneer 32-bis-waardes verkeerd uitkom

'n Spanning lees 1,7 × 10³⁸, 'n energieteller spring 65 536 op 'n slag, of 'n temperatuur is 'n piepklein negatiewe getal. Die registers is reg; die volgorde waarin die twee registers van 'n 32-bis-waarde saamgevoeg word, is nie.

## Een register is maklik, twee is nie

'n Modbus-register is 16 bisse, met die mees beduidende greep eerste gestuur. Die standaard sê niks oor waardes langer as een register nie, daarom kies elke vervaardiger self hoe om 'n 32-bis-heelgetal of -float oor twee registers te verdeel (en 'n 64-bis-waarde oor vier).

Die vier volgordes word gewoonlik na die grepe van die waarde genoem, met `A` die mees beduidende:

| Naam | Register 1 | Register 2 | Ook genoem |
|---|---|---|---|
| `ABCD` | A B | C D | big-endian, hoë woord eerste |
| `CDAB` | C D | A B | woordomruiling, lae woord eerste, LSW first |
| `BADC` | B A | D C | greepomruiling |
| `DCBA` | D C | B A | little-endian, albei omgeruil |

`ABCD` en `CDAB` dek byna elke toestel. `CDAB` is algemeen by Schneider, Carlo Gavazzi en baie Chinese meters; `ABCD` by Siemens, Janitza en die meeste SunSpec-toestelle.

<mb-byte-order></mb-byte-order>

## Hoe om die regte een te vind

1. **Lees die handleiding se afdeling oor dataformaat.** Soek na "word order", "LSW first", "MSW first", "high word first" of "big endian".
2. **Lees 'n waarde wat jy ken.** Lees 'n spanning wat ongeveer 230 V behoort te wees as 'n float in elke volgorde. Slegs een gee 'n sinvolle getal.
3. **Hou 'n teller dop.** As 'n energieteller se lae register oorrol na wat jou nutsprogram as die hoë deel wys, ruil die woorde om.
4. **Kontroleer 64-bis-waardes afsonderlik.** Sommige toestelle stoor 32-bis-waardes met die hoë woord eerste en 64-bis-waardes in 'n ander volgorde.

## Stringe

Teks is gewoonlik twee karakters per register, met die eerste karakter in die hoë greep. 'n Paar toestelle sit die eerste karakter in die lae greep, wat "EM24" as "ME42" laat lees.

## Hoe MBMap-kaarte dit aanteken

'n Kaart stel `byte_order` en `word_order` vir die hele toestel, en enige register kan dit oorskryf. Die toestelbladsye wys die volgorde van elke multiregisterwaarde in die notasie hierbo (byvoorbeeld `float32 CDAB`), en die Home Assistant-uitvoer maak daarvan die regte `swap:`-opsie.
