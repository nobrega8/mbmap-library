# Modbus CRC-fel på RS-485

Ett CRC-fel betyder att en ram kom fram men att kontrollsumman inte stämde: byte har ändrats eller gått förlorade på vägen. Till skillnad från en felaktig adress pekar det på den fysiska länken eller tidtagningen.

## Vanliga orsaker

- **Störningar.** Oskärmad kabel dragen intill kraftkablar eller frekvensomriktare. Använd partvinnad, skärmad kabel med skärmen jordad i endast ena änden.
- **Saknad eller överflödig terminering.** Ett motstånd på 120 Ω i vardera änden av bussen; inget däremellan.
- **Ingen förspänning.** En vilande buss utan förspänningsmotstånd flyter, och de första byten i en ram kan läsas fel. Många omvandlare och mastrar har förspänning som tillval.
- **Stickledningar och stjärnkoppling.** RS-485 vill ha en linje från enhet till enhet, inte förgreningar.
- **Något fel baudhastighet** på billiga omvandlare eller vid höga hastigheter. Prova en lägre.
- **Ramar som flyter ihop.** Om mastern skickar nästa begäran innan bussen varit tyst i 3,5 teckentider ser enheterna en enda lång, trasig ram. Öka fördröjningen mellan begärandena.
- **Två mastrar**, eller två enheter som svarar på samma adress.

<mb-crc></mb-crc>

## Steg

1. Sänk baudhastigheten och se om felen upphör.
2. Testa med en enhet och en kort kabel. Fungerar det ligger felet i bussen, inte i enheten.
3. Kontrollera termineringen med strömmen av: resistansen mellan A och B ska vara omkring 60 Ω med båda motstånden monterade.
4. Lägg till förspänning om mastern eller omvandlaren erbjuder det.
5. Öka avfrågningsintervallet och timeouten.

Enstaka CRC-fel på en lång industribuss är normalt; ett verktyg bör försöka igen. Fel på de flesta ramar är inte normalt.
