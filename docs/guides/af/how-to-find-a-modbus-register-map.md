# Hoe om die Modbus-registerkaart van 'n toestel te vind

Die registerkaart (ook genoem Modbus-tabel, puntelys, geheuekaart of kommunikasieprotokol) is selde in die installasieblad. Waar om te soek:

1. **Soek in hierdie biblioteek** volgens model, modelkode of alias. Elke kaart skakel na die dokument waaruit dit geskryf is.
2. **Die vervaardiger se aflaaigebied.** Soek na "communication protocol", "Modbus protocol", "Modbus register map", "Modbus table" of "point map" saam met die modelnaam. Dit is dikwels 'n aparte PDF, los van die gebruikershandleiding.
3. **Die volledige gebruikershandleiding.** Baie handleidings het die tabel in 'n hoofstuk naby die einde ("Communication", "Modbus", "Appendix B").
4. **Konfigurasiesagteware.** Sommige verskaffers lewer die kaart binne hul sagteware of as 'n Excel-lêer daarby.
5. **Die familiedokument.** 'n Model deel dikwels sy kaart met sy familie ("EM24 DIN", "PM5000 series"). Maak seker dat die familiehandleiding jou variant dek.
6. **Vra die vervaardiger se ondersteuning.** Sommige kaarte word slegs op versoek gestuur, soms onder 'n NDA; kontroleer of jy dit mag deel voordat jy 'n kaart daaruit publiseer.
7. **Integrasies van ander projekte.** Konfigurasies van Home Assistant, openHAB, Node-RED en EVCC bevat dikwels werkende registerlyste, maar kontroleer hulle teen die handleiding.

<mb-flow name="find"></mb-flow>

## Wat om daarin te lees

- Die **adresseringskonvensie** (lynadres, vanaf 1 of Modicon). Sien [adresse](modbus-address-off-by-one).
- Die **datatipes**, **woordvolgorde** en **skaal** van elke waarde. Sien [greep- en woordvolgorde](byte-and-word-order) en [skalering](scaling-and-units).
- Die **ondersteunde funksiekodes** en die grootste aantal registers per versoek.
- Die **verstek seriële instellings** en unit ID.

## Nie in hierdie biblioteek nie?

[Versoek 'n kaart](https://github.com/nobrega8/mbmap-library/issues/new/choose) met 'n skakel na die dokument, of skryf self een: die formaat is gewone JSON en die [spesifikasie](/spec) verduidelik elke sleutel.
