# Rejestr Modbus odczytuje 0, 0xFFFF lub 0x8000

Żądanie się udaje, ale wartość nie ma sensu. Zanim zaczniesz podejrzewać urządzenie, sprawdź, co próbuje Ci powiedzieć.

## Częste powody

- **Zły obszar.** Ten sam adres może istnieć jako rejestr wejściowy i jako przechowujący, z różną zawartością. Odczyt rejestru przechowującego, gdy wartość jest w rejestrze wejściowym, może zwrócić zera. Zobacz [kody funkcji](modbus-function-codes).
- **Przesunięcie o jeden.** Odczyt drugiej połowy wartości 32-bitowej zamiast pierwszej często daje 0 dla małych wartości. Zobacz [adresy](modbus-address-off-by-one).
- **Nie zaimplementowano.** Wiele urządzeń odpowiada na odczyt nieużywanych rejestrów wartością 0, 0xFFFF, 0x7FFF lub 0x8000 zamiast wyjątkiem. Urządzenia SunSpec używają 0x8000 (−32768) jako „nie zaimplementowano” w polach ze znakiem i 0xFFFF w polach bez znaku.
- **Nie zmierzono.** Prąd neutralny w połączeniu trójprzewodowym, niepodłączona faza lub wejście czujnika bez niczego podłączonego odczytują 0 albo stały znacznik.
- **Nie jest gotowe.** Niektóre urządzenia zwracają zera przez kilka sekund po włączeniu lub dopóki nie zakończą pierwszego cyklu pomiarowego.
- **Różnice między modelami.** Rejestr wymieniony w instrukcji rodziny może istnieć tylko w niektórych modelach: pozostałe zwracają 0.
- **Zbyt gruba skala.** Mały prąd przy skali 1 A odczytuje się jako 0.

<mb-scaling></mb-scaling>

## Jak zapisują to mapy MBMap

Mapa może wymieniać `sentinels`, czyli wartości oznaczające „niedostępne” dla każdego typu, dzięki czemu narzędzie pokazuje je jako brak, a nie jako pomiar. Opisy rejestrów zaznaczają, jakich modeli lub okablowania wymaga dana wartość.
