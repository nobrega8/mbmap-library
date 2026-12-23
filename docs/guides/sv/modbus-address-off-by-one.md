# Modbus-adresser: därför hamnar avläsningen ett register fel

Du läser register 40001 och får värdet som manualen anger för 40002, eller så svarar enheten *illegal data address* för ett register som finns i tabellen. Orsaken är nästan alltid densamma: manualen och ditt verktyg räknar register olika.

## Tre sätt att skriva samma register

| Vad manualen visar | Vad det betyder | Vad som skickas på ledningen |
|---|---|---|
| `40001` (Modicon-referens) | hållregister nummer 1, räknat från 1, med `4` som områdesprefix | adress `0` |
| `1` (registernummer) | hållregister 1, räknat från 1 | adress `0` |
| `0` eller `0x0000` (offset) | själva adressen | adress `0` |

En Modbus-ram bär alltid en adress mellan 0 och 65535. Prefixen `4` (håll), `3` (ingång), `1` (diskret ingång) och `0` (spole) skickas inte: området väljs av funktionskoden (03 för hållregister, 04 för ingångsregister, 02 för diskreta ingångar, 01 för spolar). Numret som blir kvar räknas ofta från 1, så ledningsadressen är det numret **minus ett**.

Sexsiffriga referenser som `400001` eller `300013` fungerar likadant: stryk den första siffran och dra bort ett (`300013` → ingångsregister `12`).

<mb-address></mb-address>

## Så ser du vilket sätt manualen använder

- **Hexadecimala adresser** (`0x0BB7`, `1004h`) är nästan alltid ledningsadressen.
- **Ett första register på 40001 eller 30001** betyder Modicon-referenser: dra bort 40001 eller 30001.
- **Ett första register på 1** betyder oftast nummer räknade från 1; ett första register på 0 betyder ledningsadresser.
- **Leta efter ett räkneexempel.** Många manualer visar en begäransram (”läs register 40011: 01 03 00 0A 00 01 …”). De två byten efter funktionskoden är ledningsadressen och avgör saken.
- **Vissa manualer blandar**, till exempel en decimal ”register”-kolumn som är ett mer än den hexadecimala ”adress”-kolumnen bredvid. Lita på hexkolumnen och exempelramarna.

## Vad ditt verktyg förväntar sig

Även verktygen skiljer sig. Vissa vill ha ledningsadressen, andra ett registernummer räknat från 1, och en del tar emot en Modicon-referens och tar bort prefixet. Om ett värde är förskjutet exakt ett register (ett 32-bitarsvärde ser ut som skräp, eller varje värde verkar tillhöra grannen), prova adressen ett steg lägre eller högre.

## Hur MBMap-kartorna anger det

Varje `.mbmap.json`-fil anger med `address_base` vilken konvention adresserna följer: `0` betyder att adresserna är ledningsadresser, `1` att de räknas från 1 och att ledningsadressen är ett mindre. Enhetssidorna på webbplatsen, CSV-exporten och Home Assistant-exporten visar ledningsadressen bredvid adressen som den står i kartan, så du behöver aldrig gissa.
