# Kody funkcji Modbus i obszary rejestrów

Każde żądanie Modbus podaje kod funkcji. Decyduje on zarówno o czynności, jak i o obszarze urządzenia, na którym działa.

| Kod | Nazwa | Obszar | Rozmiar |
|---|---|---|---|
| 01 | Read Coils | coile (0x) | bity, odczyt/zapis |
| 02 | Read Discrete Inputs | wejścia dyskretne (1x) | bity, tylko odczyt |
| 03 | Read Holding Registers | rejestry przechowujące (4x) | 16 bitów, odczyt/zapis |
| 04 | Read Input Registers | rejestry wejściowe (3x) | 16 bitów, tylko odczyt |
| 05 | Write Single Coil | coile | zapisz `0xFF00` dla włączenia, `0x0000` dla wyłączenia |
| 06 | Write Single Register | rejestry przechowujące | jeden rejestr |
| 15 (0x0F) | Write Multiple Coils | coile | kilka bitów |
| 16 (0x10) | Write Multiple Registers | rejestry przechowujące | kilka rejestrów |
| 17 (0x11) | Report Server ID | — | tożsamość urządzenia, format określa urządzenie |
| 43 / 14 (0x2B/0x0E) | Read Device Identification | — | producent, kod produktu, rewizja jako tekst |

## Przechowujący czy wejściowy?

Mówi o tym tabela w instrukcji lub prefiks adresu: `3xxxx` odczytuje się funkcją 04, `4xxxx` funkcją 03. Niektóre urządzenia odpowiadają na obie funkcje tymi samymi danymi; inne odrzucają niewłaściwą wyjątkiem 01 (illegal function). Jeśli instrukcja nie podaje ani prefiksu, ani funkcji, najpierw spróbuj 03.

## Zapis

- Wartość 32-bitowa wymaga dwóch rejestrów zapisanych razem funkcją 16; zapis jej połówek osobno funkcją 06 może zostawić w urządzeniu wartość mieszaną albo zostać odrzucony.
- Niektóre urządzenia przyjmują tylko 06, inne tylko 16. Lista obsługiwanych funkcji w instrukcji rozstrzyga sprawę.
- Coile zapisywane funkcją 05 muszą nieść dokładnie `0xFF00` lub `0x0000`.

## Jak zapisują to mapy MBMap

Każdy rejestr ma `area` (`coil`, `discrete`, `input`, `holding`) i `access` (`R`, `W`, `RW`); narzędzie wybiera na ich podstawie funkcję. Mapy mogą też opisywać funkcje tożsamości 17 i 43, dzięki czemu narzędzie może sprawdzić, z jakim urządzeniem rozmawia.
