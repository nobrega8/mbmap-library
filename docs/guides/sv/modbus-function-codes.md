# Modbus funktionskoder och registerområden

Varje Modbus-begäran anger en funktionskod. Den bestämmer både åtgärden och vilket område i enheten den gäller.

| Kod | Namn | Område | Storlek |
|---|---|---|---|
| 01 | Read Coils | spolar (0x) | bitar, läsning/skrivning |
| 02 | Read Discrete Inputs | diskreta ingångar (1x) | bitar, endast läsning |
| 03 | Read Holding Registers | hållregister (4x) | 16 bitar, läsning/skrivning |
| 04 | Read Input Registers | ingångsregister (3x) | 16 bitar, endast läsning |
| 05 | Write Single Coil | spolar | skriv `0xFF00` för till, `0x0000` för från |
| 06 | Write Single Register | hållregister | ett register |
| 15 (0x0F) | Write Multiple Coils | spolar | flera bitar |
| 16 (0x10) | Write Multiple Registers | hållregister | flera register |
| 17 (0x11) | Report Server ID | — | enhetsidentitet, formatet bestäms av enheten |
| 43 / 14 (0x2B/0x0E) | Read Device Identification | — | tillverkare, produktkod, revision som text |

## Håll- eller ingångsregister?

Manualens tabell eller adressprefix visar det: `3xxxx` läses med 04, `4xxxx` med 03. Vissa enheter svarar på båda funktionerna med samma data; andra nekar fel funktion med undantag 01 (illegal function). Ger manualen varken prefix eller funktion, prova 03 först.

## Skrivning

- Ett 32-bitarsvärde kräver att två register skrivs tillsammans med 16; skrivs halvorna en i taget med 06 kan enheten få ett blandat värde, eller neka.
- Vissa enheter tar bara 06, andra bara 16. Manualens lista över stödda funktioner avgör.
- Spolar som skrivs med 05 måste få exakt `0xFF00` eller `0x0000`.

## Hur MBMap-kartorna anger det

Varje register har ett `area` (`coil`, `discrete`, `input`, `holding`) och en `access` (`R`, `W`, `RW`); verktyget väljer funktion utifrån dem. Kartor kan även beskriva identitetsfunktionerna 17 och 43, så att ett verktyg kan kontrollera vilken enhet det talar med.
