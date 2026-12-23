# Är det säkert att skriva till en Modbus-enhet?

Att läsa ett register är ofarligt. Att skriva till ett ändrar enheten, ibland på sätt som är svåra att ångra.

## Vad som kan gå fel

- **Fel register.** En [adress ett steg fel](modbus-address-off-by-one) skriver ditt värde i grannens inställning: en strömtransformatoromsättning, en skyddsgräns, en baudhastighet.
- **Kommunikationsinställningar.** Skriver du enhets-ID, baudhastighet eller paritet tappar du kontakten tills du ansluter igen med de nya värdena.
- **Slitage på minnet.** Många enheter sparar inställningar i flash eller EEPROM med ett begränsat antal skrivningar. Att skriva ett börvärde varje sekund kan slita ut det på några månader. Vissa enheter har en adress som bara går till RAM för täta skrivningar.
- **Kommandon verkar direkt.** Start/stopp, brytare till/från, nollställning av energiräknare och fabriksåterställning sker vid skrivningen, utan bekräftelse.
- **Halvskrivna värden.** Skrivs de två registren i ett 32-bitarsvärde i separata begäranden kan värdet för en stund bli blandat, eller skrivningen nekas.

<mb-flow name="write"></mb-flow>

## Innan du skriver

1. Kontrollera kartan mot tillverkarens dokument och välj helst kartor märkta *verifierad* eller *officiell*.
2. Läs registret först och bekräfta att det innehåller det du väntar dig.
3. Kontrollera tillåtet intervall; många enheter begränsar eller nekar värden utanför det.
4. Skriv värden med flera register i en enda begäran (funktion 16).
5. Vet hur du återställer det gamla värdet.
6. På utrustning som styr kraft eller maskiner, testa med den frånskild.

## Hur MBMap-kartorna hjälper

Register har en `access` (`R`, `W`, `RW`), och skrivbara kan ha `write_min` och `write_max`. Varje karta har en status som anger om den testats på en enhet, hämtats ur tillverkarens dokument eller ännu inte kontrollerats. Verktyg bör varna före skrivning till en enhet vars modell inte stämmer med kartan.
