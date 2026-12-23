# Coduri de funcție Modbus și zone de registre

Fiecare cerere Modbus numește un cod de funcție. El decide atât acțiunea, cât și zona dispozitivului asupra căreia acționează.

| Cod | Nume | Zonă | Dimensiune |
|---|---|---|---|
| 01 | Read Coils | coiluri (0x) | biți, citire/scriere |
| 02 | Read Discrete Inputs | intrări discrete (1x) | biți, doar citire |
| 03 | Read Holding Registers | registre holding (4x) | 16 biți, citire/scriere |
| 04 | Read Input Registers | registre de intrare (3x) | 16 biți, doar citire |
| 05 | Write Single Coil | coiluri | scrieți `0xFF00` pentru pornit, `0x0000` pentru oprit |
| 06 | Write Single Register | registre holding | un registru |
| 15 (0x0F) | Write Multiple Coils | coiluri | mai mulți biți |
| 16 (0x10) | Write Multiple Registers | registre holding | mai multe registre |
| 17 (0x11) | Report Server ID | — | identitatea dispozitivului, format stabilit de dispozitiv |
| 43 / 14 (0x2B/0x0E) | Read Device Identification | — | producător, cod produs, revizie ca text |

## Holding sau intrare?

Tabelul din manual sau prefixul adresei o spune: `3xxxx` se citește cu 04, `4xxxx` cu 03. Unele dispozitive răspund la ambele funcții cu aceleași date; altele o refuză pe cea greșită cu excepția 01 (illegal function). Dacă manualul nu dă nici prefix, nici funcție, încercați întâi 03.

## Scriere

- O valoare pe 32 de biți cere două registre scrise împreună cu 16; scrierea jumătăților pe rând cu 06 poate lăsa dispozitivul cu o valoare amestecată sau poate fi refuzată.
- Unele dispozitive acceptă doar 06, altele doar 16. Lista funcțiilor acceptate din manual lămurește.
- Coilurile scrise cu 05 trebuie să poarte exact `0xFF00` sau `0x0000`.

## Cum o notează hărțile MBMap

Fiecare registru are o `area` (`coil`, `discrete`, `input`, `holding`) și un `access` (`R`, `W`, `RW`); unealta alege funcția din ele. Hărțile pot descrie și funcțiile de identificare 17 și 43, ca unealta să verifice cu ce dispozitiv vorbește.
