# Modbus RTU, Modbus TCP och RS-485

Tre namn som ofta blandas ihop.

| | Modbus RTU | Modbus TCP |
|---|---|---|
| Medium | seriell linje, nästan alltid RS-485 (ibland RS-232) | Ethernet eller Wi-Fi |
| Adressering | enhets-ID 1–247 på bussen | IP-adress och port (502), plus ett enhets-ID |
| Felkontroll | CRC-16 i varje ram | TCP:s egna kontroller; ingen CRC |
| Ramindelning | tystnad i 3,5 tecken mellan ramar | huvud på 7 byte (MBAP) med längd |
| Enheter per länk | upp till 32 enhetslaster per segment (fler med lågbelastande sändtagare), en master | många klienter per enhet, begränsat av enheten |
| Typisk hastighet | 9600–115200 baud | 10/100 Mbit/s, begränsat av enheten |

**RS-485** är bara det elektriska lagret: två ledare, en differentiell signal, en buss. Modbus RTU körs på det, och det gör även andra protokoll (BACnet MS/TP, DMX, M-Bus via RS-485-adaptrar).

**Modbus ASCII** skickar samma begäranden som läsbar hextext; det är ovanligt i dag.

<mb-adu></mb-adu>

## Samma register

Registerkartan är densamma oavsett transport: en enhet som erbjuder båda svarar med samma adresser, typer och skalor. Det som skiljer är hur du når den: seriella inställningar och enhets-ID på RTU, IP-adress och port på TCP.

## Gateways

En gateway från Modbus TCP till RTU låter Ethernet-verktyg nå seriella enheter. TCP-begärans enhets-ID väljer enheten på den seriella sidan. Gatewayer har egna timeouter; svarar inte en enhet bakom en sådan, kontrollera först gatewayens seriella inställningar.

## Hur MBMap-kartorna anger det

En karta anger vilka transporter enheten erbjuder (`protocol`: `rtu`, `tcp` eller båda) och deras standardvärden (`baudrate`, `parity`, `databits`, `stopbits`, `port`, `unit_id`).
