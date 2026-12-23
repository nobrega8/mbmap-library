# Kody wyjątków Modbus: co mówi urządzenie

Gdy urządzenie Modbus rozumie żądanie, ale nie może go wykonać, odpowiada wyjątkiem: kodem funkcji z ustawionym najstarszym bitem (`0x83` dla nieudanego odczytu rejestrów przechowujących) i jednobajtowym kodem.

| Kod | Nazwa | Zwykła przyczyna | Co spróbować |
|---|---|---|---|
| 01 | Illegal function | Urządzenie nie obsługuje tego kodu funkcji: odczyt rejestrów wejściowych (04) z urządzenia mającego tylko rejestry przechowujące albo zapis funkcją 16 do urządzenia przyjmującego tylko 06 | Użyj kodu funkcji, który instrukcja podaje dla tej tabeli |
| 02 | Illegal data address | Adres nie istnieje albo żądany blok wchodzi w lukę | Sprawdź [przesunięcie adresów](modbus-address-off-by-one); czytaj mniej rejestrów naraz |
| 03 | Illegal data value | Liczba jest zbyt duża (ponad 125 rejestrów) lub zapisywana wartość jest poza zakresem | Czytaj mniejsze bloki; przed zapisem sprawdź dozwolony zakres |
| 04 | Server device failure | Urządzenie uległo awarii podczas wykonywania; niektóre używają go przy każdym odrzuconym zapisie lub odczycie niedozwolonego bloku | Czytaj po jednym rejestrze; sprawdź stan urządzenia |
| 05 | Acknowledge | Przyjęte, ale potrwa to chwilę (programowanie, zapis) | Poczekaj, potem odpytaj |
| 06 | Server device busy | Urządzenie jest zajęte | Spróbuj później |
| 0A | Gateway path unavailable | Brama nie dotarła do urządzenia za nią | Sprawdź stronę szeregową bramy i jej trasowanie |
| 0B | Gateway target failed to respond | Brama przekazała żądanie, ale urządzenie nie odpowiedziało | Sprawdź unit ID, prędkość transmisji i okablowanie za bramą |

<mb-exceptions></mb-exceptions>

## Brak odpowiedzi to nie wyjątek

Urządzenie, które odbierze ramkę ze złym CRC, złym unit ID lub błędem parzystości, milczy: dostajesz przekroczenie czasu, a nie wyjątek. Zobacz [przekroczenia czasu](modbus-timeout-no-response).

## Bloki obejmujące luki

Wiele urządzeń odrzuca odczyt obejmujący jakikolwiek nieużywany adres, nawet jeśli wszystkie potrzebne rejestry istnieją. Jeśli odczyt 20 rejestrów kończy się kodem 02, a odczyt po jednym działa, podziel żądanie w miejscach luk. Mapy mogą podawać, ile rejestrów urządzenie przyjmuje na żądanie (`max_read_registers`).
