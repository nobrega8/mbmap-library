# Unit ID Modbus (slave ID): które urządzenie odpowiada

Każde żądanie Modbus niesie jednobajtowy unit ID, zwany też slave ID, adresem urządzenia podrzędnego lub adresem urządzenia.

## Na RS-485 (Modbus RTU)

- Każde urządzenie na magistrali ma własny adres od 1 do 247, ustawiany na wyświetlaczu, przełącznikami DIP lub w oprogramowaniu konfiguracyjnym.
- Adres 0 to rozgłaszanie: każde urządzenie wykonuje zapis, a żadne nie odpowiada. Odczyty na 0 nie dostają odpowiedzi.
- Urządzenie ustawione na inny adres całkowicie ignoruje Twoje żądanie, więc zły unit ID wygląda jak martwe urządzenie: dostajesz [przekroczenie czasu](modbus-timeout-no-response), a nie błąd.

## W Modbus TCP

- Urządzenie osiągane bezpośrednio przez IP zwykle ignoruje unit ID lub oczekuje 1. Niektóre oczekują 0 lub 255, a nieliczne odrzucają wszystko poza skonfigurowaną wartością.
- Za bramą TCP–RTU unit ID wybiera urządzenie szeregowe: musi odpowiadać jego adresowi RS-485. Sama brama często odpowiada na 0, 255 lub skonfigurowany ID.
- Niektóre urządzenia z kilkoma częściami wewnętrznymi (falownik z licznikiem i baterią) odpowiadają na różne unit ID dla każdej części.

<mb-gateway></mb-gateway>

## Znajdowanie nieznanego adresu

- Odczytaj go z wyświetlacza lub etykiety urządzenia.
- Przeskanuj: wyślij odczyt popularnego rejestru na każdy adres od 1 do 247 z prędkością transmisji urządzenia i zanotuj, który odpowiada. Rób to z podłączonym tylko tym urządzeniem.
- Przywróć ustawienia fabryczne; instrukcja podaje wartość domyślną (często 1).

## Jak zapisują to mapy MBMap

Mapa podaje domyślny `unit_id` urządzenia (oraz ustawienia szeregowe i port TCP). Wartość domyślna to tylko punkt wyjścia: urządzenia zwykle są przekonfigurowywane przy instalacji.
