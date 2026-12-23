# Coduri de excepție Modbus: ce vă spune dispozitivul

Când un dispozitiv Modbus înțelege o cerere, dar nu o poate îndeplini, răspunde cu o excepție: codul de funcție cu bitul superior setat (`0x83` pentru o citire eșuată de registre holding) și un cod de un octet.

| Cod | Nume | Cauza obișnuită | De încercat |
|---|---|---|---|
| 01 | Illegal function | Dispozitivul nu acceptă codul de funcție: citire de registre de intrare (04) de la un dispozitiv doar cu registre holding, sau scriere cu 16 la unul care acceptă doar 06 | Folosiți codul de funcție din manual pentru acel tabel |
| 02 | Illegal data address | Adresa nu există, sau blocul cerut intră într-un gol | Verificați [decalajul adreselor](modbus-address-off-by-one); citiți mai puține registre odată |
| 03 | Illegal data value | Cantitatea e prea mare (peste 125 de registre) sau valoarea scrisă e în afara intervalului | Citiți blocuri mai mici; verificați intervalul permis înainte de scriere |
| 04 | Server device failure | Dispozitivul a eșuat la execuție; unele îl folosesc pentru orice scriere refuzată sau pentru un bloc nepermis | Citiți câte un registru; verificați starea dispozitivului |
| 05 | Acknowledge | Acceptat, dar durează (programare, salvare) | Așteptați, apoi interogați |
| 06 | Server device busy | Dispozitivul e ocupat | Reîncercați mai târziu |
| 0A | Gateway path unavailable | Un gateway nu a putut ajunge la dispozitivul din spatele lui | Verificați partea serială a gateway-ului și dirijarea |
| 0B | Gateway target failed to respond | Gateway-ul a trimis cererea, dar dispozitivul nu a răspuns | Verificați ID-ul de unitate, viteza și cablajul din spatele gateway-ului |

<mb-exceptions></mb-exceptions>

## Lipsa răspunsului nu este o excepție

Un dispozitiv care primește un cadru cu CRC greșit, ID de unitate greșit sau eroare de paritate tace: primiți timeout, nu excepție. Vedeți [timeout](modbus-timeout-no-response).

## Blocuri peste goluri

Multe dispozitive refuză o citire care acoperă vreo adresă nefolosită, chiar dacă toate registrele dorite există. Dacă citirea a 20 de registre dă 02, dar citite pe rând merg, împărțiți cererea la goluri. Hărțile pot spune câte registre acceptă un dispozitiv pe cerere (`max_read_registers`).
