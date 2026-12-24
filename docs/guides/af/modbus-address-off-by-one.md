# Modbus-adresse: waarom jou lesing een register uit is

Jy lees register 40001 en kry die waarde wat die handleiding vir 40002 lys, of die toestel antwoord *illegal data address* vir 'n register wat in die tabel is. Die oorsaak is byna altyd dieselfde: die handleiding en jou nutsprogram tel registers verskillend.

## Drie maniere om dieselfde register te skryf

| Wat die handleiding druk | Wat dit beteken | Wat op die lyn gaan |
|---|---|---|
| `40001` (Modicon-verwysing) | houregister nommer 1, vanaf 1 getel, met `4` as die gebiedsvoorvoegsel | adres `0` |
| `1` (registernommer) | houregister 1, vanaf 1 getel | adres `0` |
| `0` of `0x0000` (verskuiwing) | die adres self | adres `0` |

'n Modbus-raam dra altyd 'n adres van 0 tot 65535. Die voorvoegsels `4` (hou), `3` (inset), `1` (diskrete inset) en `0` (spoel) word nie gestuur nie: die gebied word deur die funksiekode gekies (03 vir hou, 04 vir inset, 02 vir diskrete insette, 01 vir spoele). Die oorblywende nommer word dikwels vanaf 1 getel, dus is die lynadres daardie nommer **minus een**.

Verwysings van ses syfers soos `400001` of `300013` werk net so: laat die eerste syfer val en trek een af (`300013` → insetregister `12`).

<mb-address></mb-address>

## Hoe om te weet watter een jou handleiding gebruik

- **Heksadesimale adresse** (`0x0BB7`, `1004h`) is byna altyd die lynadres.
- **'n Eerste register van 40001 of 30001** beteken Modicon-verwysings: trek 40001 of 30001 af.
- **'n Eerste register van 1** beteken gewoonlik nommers vanaf 1; 'n eerste register van 0 beteken lynadresse.
- **Soek 'n uitgewerkte voorbeeld.** Baie handleidings wys 'n versoekraam ("read register 40011: 01 03 00 0A 00 01 …"). Die twee grepe ná die funksiekode is die lynadres en besleg die vraag.
- **Sommige handleidings meng dit**, byvoorbeeld 'n desimale "register"-kolom wat een meer is as die heks "address"-kolom daarnaas. Vertrou die hekskolom en die voorbeeldrame.

## Wat jou nutsprogram verwag

Nutsgoed verskil ook. Sommige vra die lynadres, sommige 'n registernommer vanaf 1, en sommige aanvaar 'n Modicon-verwysing en verwyder die voorvoegsel. As 'n waarde met presies een register geskuif is ('n 32-bis-waarde lyk soos gemors, of elke waarde lyk asof dit aan sy buurman behoort), probeer die adres een laer of een hoër.

## Hoe MBMap-kaarte dit aanteken

Elke `.mbmap.json`-lêer sê met `address_base` watter konvensie sy adresse gebruik: `0` beteken die adresse is die lynadresse, `1` beteken hulle tel vanaf 1 en die lynadres is een minder. Die toestelbladsye op hierdie werf, die CSV-uitvoer en die Home Assistant-uitvoer wys die lynadres langs die adres soos in die kaart geskryf, sodat jy nooit hoef te raai nie.
