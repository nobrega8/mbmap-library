# Ett Modbus-register visar 0, 0xFFFF eller 0x8000

Begäran lyckas men värdet är obegripligt. Innan du misstänker enheten, kontrollera vad den försöker säga.

## Vanliga orsaker

- **Fel område.** Samma adress kan finnas både som ingångsregister och hållregister med olika innehåll. Läser du hållregistret när värdet är ett ingångsregister kan du få nollor. Se [funktionskoder](modbus-function-codes).
- **Ett steg fel.** Läser du andra halvan av ett 32-bitarsvärde i stället för den första får du ofta 0 för små värden. Se [adresser](modbus-address-off-by-one).
- **Inte implementerat.** Många enheter svarar på oanvända register med 0, 0xFFFF, 0x7FFF eller 0x8000 i stället för ett undantag. SunSpec-enheter använder 0x8000 (−32768) för ”inte implementerat” i fält med tecken och 0xFFFF i fält utan tecken.
- **Inte uppmätt.** En nollströmsmätning på en treledaranslutning, en fas som inte är inkopplad eller en givaringång utan något anslutet visar 0 eller en fast markör.
- **Inte redo.** Vissa enheter ger nollor några sekunder efter uppstart, eller tills den första mätcykeln är klar.
- **Skillnader mellan modeller.** Ett register i en familjemanual kan finnas bara på vissa modeller: de övriga ger 0.
- **För grov skala.** En liten ström med skalan 1 A visar 0.

<mb-scaling></mb-scaling>

## Hur MBMap-kartorna anger det

En karta kan lista `sentinels`, de värden som betyder ”inte tillgängligt” för varje typ, så att ett verktyg visar dem som saknade i stället för som en mätning. Registerbeskrivningarna anger vilka modeller eller vilken inkoppling ett värde kräver.
