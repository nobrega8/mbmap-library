# Modbus RTU, Modbus TCP en RS-485

Drie name wat dikwels verwar word.

| | Modbus RTU | Modbus TCP |
|---|---|---|
| Medium | seriële lyn, byna altyd RS-485 (soms RS-232) | Ethernet of Wi-Fi |
| Adressering | unit ID 1–247 op die bus | IP-adres en poort (502), plus 'n unit ID |
| Foutkontrole | CRC-16 in elke raam | TCP se eie kontroles; geen CRC |
| Raamvorming | stilte van 3,5 karakters tussen rame | kopstuk van 7 grepe (MBAP) met 'n lengte |
| Toestelle per skakel | tot 32 eenheidslaste per segment (meer met laelas-sendontvangers), een master | baie kliënte per toestel, beperk deur die toestel |
| Tipiese spoed | 9600–115200 baud | 10/100 Mbit/s, beperk deur die toestel |

**RS-485** is slegs die elektriese laag: twee drade, 'n differensiële sein, 'n bus. Modbus RTU loop daarop, en so ook ander protokolle (BACnet MS/TP, DMX, M-Bus oor RS-485-adapters).

**Modbus ASCII** stuur dieselfde versoeke as leesbare heksteks; dit is vandag skaars.

<mb-adu></mb-adu>

## Dieselfde registers

Die registerkaart is dieselfde ongeag die vervoer: 'n toestel wat albei bied, antwoord met dieselfde adresse, tipes en skale. Wat verander, is hoe jy dit bereik: seriële instellings en unit ID op RTU, IP-adres en poort op TCP.

## Gateways

'n Modbus TCP-na-RTU-gateway laat Ethernet-nutsgoed seriële toestelle bereik. Die unit ID van die TCP-versoek kies die toestel aan die seriële kant. Gateways voeg hul eie uitteltye by; as 'n toestel daaragter nie antwoord nie, kontroleer eers die seriële instellings op die gateway.

## Hoe MBMap-kaarte dit aanteken

'n Kaart sê watter vervoere die toestel bied (`protocol`: `rtu`, `tcp` of albei) en hul verstekke (`baudrate`, `parity`, `databits`, `stopbits`, `port`, `unit_id`).
