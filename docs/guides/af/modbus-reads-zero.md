# 'n Modbus-register lees 0, 0xFFFF of 0x8000

Die versoek slaag, maar die waarde maak nie sin nie. Voordat jy die toestel verdink, kyk wat dit vir jou probeer sê.

## Algemene redes

- **Verkeerde gebied.** Dieselfde adres kan as 'n insetregister en as 'n houregister met verskillende inhoud bestaan. Om die houregister te lees wanneer die waarde 'n insetregister is, kan nulle gee. Sien [funksiekodes](modbus-function-codes).
- **Een uit.** Om die tweede helfte van 'n 32-bis-waarde te lees in plaas van die eerste helfte gee dikwels 0 vir klein waardes. Sien [adresse](modbus-address-off-by-one).
- **Nie geïmplementeer nie.** Baie toestelle antwoord lesings van ongebruikte registers met 0, 0xFFFF, 0x7FFF of 0x8000 in plaas van 'n uitsondering. SunSpec-toestelle gebruik 0x8000 (−32768) vir "not implemented" in velde met 'n teken en 0xFFFF in velde daarsonder.
- **Nie gemeet nie.** 'n Neutrale stroom op 'n driedraadverbinding, 'n fase wat nie bedraad is nie, of 'n sensorinset sonder iets gekoppel lees 0 of 'n vaste merker.
- **Nie gereed nie.** Sommige toestelle gee 'n paar sekondes ná aanskakeling nulle terug, of totdat hul eerste meetsiklus klaar is.
- **Modelverskille.** 'n Register wat in 'n familiehandleiding gelys is, bestaan dalk net op sommige modelle: die ander gee 0.
- **Skaal te grof.** 'n Klein stroom met 'n skaal van 1 A lees 0.

<mb-scaling></mb-scaling>

## Hoe MBMap-kaarte dit aanteken

'n Kaart kan `sentinels` lys, die waardes wat vir elke tipe "nie beskikbaar nie" beteken, sodat 'n nutsprogram hulle as ontbrekend wys eerder as 'n lesing. Registerbeskrywings noem watter modelle of bedrading 'n waarde benodig.
