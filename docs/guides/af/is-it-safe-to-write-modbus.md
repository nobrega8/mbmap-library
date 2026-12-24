# Is dit veilig om na 'n Modbus-toestel te skryf?

Om 'n register te lees is skadeloos. Om een te skryf verander die toestel, soms op maniere wat moeilik ongedaan gemaak word.

## Wat kan verkeerd loop

- **Verkeerde register.** 'n [Adres wat een uit is](modbus-address-off-by-one) skryf jou waarde in die buurinstelling: 'n CT-verhouding, 'n beskermingsperk, 'n baudtempo.
- **Kommunikasie-instellings.** Om die unit ID, baudtempo of pariteit te skryf sny jou af totdat jy met die nuwe waardes herkoppel.
- **Geheue wat verslyt.** Baie toestelle stoor instellings in flash of EEPROM met 'n beperkte aantal skryfsiklusse. Om elke sekonde 'n stelpunt te skryf kan dit binne maande verslyt. Sommige toestelle bied 'n adres wat slegs na RAM skryf vir gereelde skryfwerk.
- **Opdragte tree dadelik in werking.** Begin/stop, stroombreker oop/toe, terugstel van energietellers en fabrieksherstel gebeur met die skryfopdrag, sonder bevestiging.
- **Halfgeskrewe waardes.** As die twee registers van 'n 32-bis-waarde in aparte versoeke geskryf word, kan daar vir 'n oomblik 'n gemengde waarde staan, of dit kan geweier word.

<mb-flow name="write"></mb-flow>

## Voordat jy skryf

1. Kontroleer die kaart teen die vervaardiger se dokument, en verkies kaarte wat as *geverifieer* of *amptelik* gemerk is.
2. Lees eers die register en bevestig dat dit bevat wat jy verwag.
3. Kontroleer die toegelate bereik; baie toestelle knip of verwerp waardes daarbuite.
4. Skryf multiregisterwaardes in een versoek (funksie 16).
5. Weet hoe om die ou waarde te herstel.
6. Op toerusting wat krag of masjinerie beheer, toets terwyl dit geïsoleer is.

## Hoe MBMap-kaarte help

Registers het 'n `access` (`R`, `W`, `RW`), en skryfbares kan `write_min` en `write_max` dra. Elke kaart het 'n status wat sê of dit op 'n toestel getoets is, uit die vervaardiger se dokument geneem is, of nog nie nagegaan is nie. Nutsgoed behoort te waarsku voordat daar geskryf word na 'n toestel wie se model nie by die kaart pas nie.
