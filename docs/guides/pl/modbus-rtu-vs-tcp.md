# Modbus RTU, Modbus TCP i RS-485

Trzy nazwy, które często się myli.

| | Modbus RTU | Modbus TCP |
|---|---|---|
| Medium | linia szeregowa, prawie zawsze RS-485 (czasem RS-232) | Ethernet lub Wi-Fi |
| Adresowanie | unit ID 1–247 na magistrali | adres IP i port (502), plus unit ID |
| Kontrola błędów | CRC-16 w każdej ramce | własne kontrole TCP; bez CRC |
| Ramkowanie | cisza 3,5 znaku między ramkami | 7-bajtowy nagłówek (MBAP) z długością |
| Urządzeń na łączu | do 32 obciążeń jednostkowych na segment (więcej przy transceiverach o małym obciążeniu), jeden master | wielu klientów na urządzenie, ograniczenie ustala urządzenie |
| Typowa prędkość | 9600–115200 bodów | 10/100 Mbit/s, ograniczona przez urządzenie |

**RS-485** to tylko warstwa elektryczna: dwa przewody, sygnał różnicowy, magistrala. Modbus RTU działa na niej, tak jak inne protokoły (BACnet MS/TP, DMX, M-Bus przez adaptery RS-485).

**Modbus ASCII** wysyła te same żądania jako czytelny tekst szesnastkowy; dziś jest rzadki.

<mb-adu></mb-adu>

## Te same rejestry

Mapa rejestrów jest taka sama niezależnie od transportu: urządzenie oferujące oba odpowiada tymi samymi adresami, typami i skalami. Zmienia się sposób dotarcia do niego: ustawienia szeregowe i unit ID w RTU, adres IP i port w TCP.

## Bramy

Brama Modbus TCP–RTU pozwala narzędziom Ethernet dotrzeć do urządzeń szeregowych. Unit ID żądania TCP wybiera urządzenie po stronie szeregowej. Bramy dodają własne limity czasu; jeśli urządzenie za bramą nie odpowiada, najpierw sprawdź ustawienia szeregowe bramy.

## Jak zapisują to mapy MBMap

Mapa podaje, jakie transporty oferuje urządzenie (`protocol`: `rtu`, `tcp` lub oba) i ich wartości domyślne (`baudrate`, `parity`, `databits`, `stopbits`, `port`, `unit_id`).
