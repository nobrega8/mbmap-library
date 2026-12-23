# Adrese Modbus: de ce citirea este decalată cu un registru

Citiți registrul 40001 și primiți valoarea pe care manualul o dă pentru 40002, sau dispozitivul răspunde *illegal data address* pentru un registru care e în tabel. Cauza e aproape mereu aceeași: manualul și unealta numără registrele diferit.

## Trei feluri de a scrie același registru

| Ce tipărește manualul | Ce înseamnă | Ce circulă pe fir |
|---|---|---|
| `40001` (referință Modicon) | registrul holding numărul 1, numărat de la 1, cu `4` ca prefix de zonă | adresa `0` |
| `1` (număr de registru) | registrul holding 1, numărat de la 1 | adresa `0` |
| `0` sau `0x0000` (offset) | chiar adresa | adresa `0` |

Un cadru Modbus poartă mereu o adresă de la 0 la 65535. Prefixele `4` (holding), `3` (intrare), `1` (intrare discretă) și `0` (coil) nu se trimit: zona este aleasă de codul de funcție (03 pentru holding, 04 pentru intrare, 02 pentru intrări discrete, 01 pentru coiluri). Numărul rămas este adesea numărat de la 1, deci adresa pe fir este acel număr **minus unu**.

Referințele de șase cifre, precum `400001` sau `300013`, funcționează la fel: eliminați prima cifră și scădeți unu (`300013` → registrul de intrare `12`).

<mb-address></mb-address>

## Cum aflați ce folosește manualul

- **Adresele hex** (`0x0BB7`, `1004h`) sunt aproape mereu adresa pe fir.
- **Un prim registru 40001 sau 30001** înseamnă referințe Modicon: scădeți 40001 sau 30001.
- **Un prim registru 1** înseamnă de obicei numere de la 1; un prim registru 0 înseamnă adrese pe fir.
- **Căutați un exemplu lucrat.** Multe manuale arată un cadru de cerere („citiți registrul 40011: 01 03 00 0A 00 01 …”). Cei doi octeți de după codul de funcție sunt adresa pe fir și lămuresc întrebarea.
- **Unele manuale le amestecă**, de exemplu o coloană zecimală „registru” cu unu mai mare decât coloana hex „adresă” de alături. Aveți încredere în coloana hex și în cadrele de exemplu.

## Ce așteaptă unealta

Și uneltele diferă. Unele cer adresa pe fir, altele un număr de registru de la 1, iar unele acceptă o referință Modicon și elimină prefixul. Dacă o valoare e deplasată exact cu un registru (o valoare pe 32 de biți arată ca gunoi sau fiecare valoare pare a vecinului), încercați adresa cu unu mai mică sau mai mare.

## Cum o notează hărțile MBMap

Fiecare fișier `.mbmap.json` spune prin `address_base` ce convenție folosesc adresele: `0` înseamnă că sunt adresele pe fir, `1` că sunt numărate de la 1 și adresa pe fir este cu unu mai mică. Paginile dispozitivelor, exportul CSV și exportul Home Assistant arată adresa pe fir lângă adresa scrisă în hartă, deci nu trebuie să ghiciți.
