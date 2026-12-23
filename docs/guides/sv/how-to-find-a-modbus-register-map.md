# Så hittar du en enhets Modbus-registerkarta

Registerkartan (även kallad Modbus-tabell, punktlista, minneskarta eller kommunikationsprotokoll) finns sällan i installationsbladet. Här kan du leta:

1. **Sök i det här biblioteket** på modell, modellkod eller alias. Varje karta länkar till dokumentet den skrevs utifrån.
2. **Tillverkarens nedladdningssida.** Sök på ”communication protocol”, ”Modbus protocol”, ”Modbus register map”, ”Modbus table” eller ”point map” tillsammans med modellnamnet. Det är ofta en separat PDF, skild från användarmanualen.
3. **Den fullständiga användarmanualen.** Många manualer har tabellen i ett kapitel mot slutet (”Communication”, ”Modbus”, ”Appendix B”).
4. **Konfigurationsprogramvaran.** Vissa leverantörer skickar med kartan i programmet eller som en Excel-fil bredvid.
5. **Familjedokumentet.** En modell delar ofta karta med sin familj (”EM24 DIN”, ”PM5000 series”). Kontrollera att familjemanualen täcker din variant.
6. **Fråga tillverkarens support.** Vissa kartor skickas bara på begäran, ibland under sekretessavtal; kontrollera att du får dela den innan du publicerar en karta baserad på den.
7. **Integrationer i andra projekt.** Konfigurationer för Home Assistant, openHAB, Node-RED och EVCC innehåller ofta fungerande registerlistor, men kontrollera dem mot manualen.

<mb-flow name="find"></mb-flow>

## Vad du ska läsa i den

- **Adresseringskonventionen** (ledningsadress, räknad från 1 eller Modicon). Se [adresser](modbus-address-off-by-one).
- **Datatyp**, **ordordning** och **skala** för varje värde. Se [byte- och ordordning](byte-and-word-order) och [skalning](scaling-and-units).
- Vilka **funktionskoder** som stöds och största antalet register per begäran.
- **Seriella standardinställningar** och enhets-ID.

## Finns den inte i biblioteket?

[Begär en karta](https://github.com/nobrega8/mbmap-library/issues/new/choose) med en länk till dokumentet, eller skriv en själv: formatet är vanlig JSON och [specifikationen](/spec) förklarar varje nyckel.
