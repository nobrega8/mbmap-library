# Modbus-timeout: enheten svarar inte

En timeout betyder att inget kom tillbaka som ditt verktyg kunde godta. Gå igenom listan nedifrån i protokollstacken och uppåt.

<mb-flow name="timeout"></mb-flow>

## Modbus RTU (RS-485)

1. **Kablage.** A och B (eller D+ och D−, eller + och −) heter inte samma sak hos alla tillverkare. Svarar inget, byt plats på de två ledarna: det skadar inte.
2. **Gemensam jord.** Anslut signaljorden (GND, C, 0 V) när enheten har en; långa kablar utan den ger fel som kommer och går.
3. **Terminering.** Sätt ett motstånd på 120 Ω i båda ändar av bussen, inte vid varje enhet. Korta kablar på arbetsbänken fungerar oftast utan.
4. **Seriella inställningar.** Baudhastighet, databitar, paritet och stoppbitar måste stämma exakt. En vanlig fabriksinställning är 9600 eller 19200 baud, 8 databitar, jämn eller ingen paritet. Fel paritet märks bara som tystnad.
5. **Enhets-ID.** Varje enhet på bussen behöver en egen adress, 1 till 247. En enhet inställd på 1 svarar inte på begäran till 2. Se [enhets-ID](modbus-unit-id-slave-id).
6. **En master.** Två mastrar på samma buss (en PLC och en bärbar dator) krockar.
7. **Omvandlarens riktningsväxling.** Billiga USB–RS-485-omvandlare växlar ibland riktning för långsamt vid höga hastigheter. Prova en lägre.

## Modbus TCP

1. **Nå enheten först.** Kör `ping` mot den och kontrollera att port 502 är öppen.
2. **Anslutningsgräns.** Många enheter tar bara emot några få TCP-anslutningar. Ett verktyg som lämnar anslutningar öppna kan stänga ute andra tills enheten kopplar ner dem.
3. **Enhets-ID genom gateways.** Bakom en gateway från TCP till RTU väljer enhets-ID den seriella enheten och måste motsvara dess adress; vissa gateways vill ha 0 eller 255 för sig själva.
4. **Är Modbus TCP aktiverat?** Vissa enheter levereras med det avstängt, eller svarar bara på en annan port.

## Enheten svarar på vissa begäranden men inte andra

- För stora begäranden, eller sådana som täcker luckor i registertabellen, kan besvaras med ett undantag eller ignoreras. Läs mindre block.
- Vissa enheter behöver en paus mellan begäranden (3,5 teckentider på RTU, mer för långsamma enheter). Öka avfrågningsintervallet.
- Vissa svarar först efter tiotals eller hundratals millisekunder; höj svarstimeouten före allt annat.
