# Kolejność bajtów i słów: gdy wartości 32-bitowe wychodzą źle

Napięcie wynosi 1,7 × 10³⁸, licznik energii skacze co 65 536, a temperatura to malutka liczba ujemna. Rejestry są poprawne; źle jest złożona kolejność dwóch rejestrów wartości 32-bitowej.

## Jeden rejestr jest prosty, dwa już nie

Rejestr Modbus ma 16 bitów, wysyłanych od najstarszego bajtu. Standard nic nie mówi o wartościach dłuższych niż jeden rejestr, więc każdy producent sam wybiera, jak podzielić liczbę całkowitą lub float 32-bitowy na dwa rejestry (a wartość 64-bitową na cztery).

Cztery kolejności nazywa się zwykle od bajtów wartości, gdzie `A` to bajt najstarszy:

| Nazwa | Rejestr 1 | Rejestr 2 | Inne nazwy |
|---|---|---|---|
| `ABCD` | A B | C D | big-endian, najpierw starsze słowo |
| `CDAB` | C D | A B | zamiana słów, najpierw młodsze słowo, LSW first |
| `BADC` | B A | D C | zamiana bajtów |
| `DCBA` | D C | B A | little-endian, obie zamiany |

`ABCD` i `CDAB` obejmują prawie wszystkie urządzenia. `CDAB` jest częste w urządzeniach Schneider, Carlo Gavazzi i wielu chińskich licznikach; `ABCD` w Siemens, Janitza i większości urządzeń SunSpec.

<mb-byte-order></mb-byte-order>

## Jak znaleźć właściwą

1. **Przeczytaj w instrukcji sekcję o formacie danych.** Szukaj „word order”, „LSW first”, „MSW first”, „high word first” lub „big endian”.
2. **Odczytaj wartość, którą znasz.** Odczytaj napięcie, które powinno wynosić około 230 V, jako float w każdej kolejności. Tylko jedna daje sensowną liczbę.
3. **Obserwuj licznik.** Jeśli młodszy rejestr licznika energii przepełnia się w to, co Twoje narzędzie pokazuje jako część starszą, zamień słowa.
4. **Sprawdź osobno wartości 64-bitowe.** Niektóre urządzenia zapisują wartości 32-bitowe ze starszym słowem na początku, a 64-bitowe w innej kolejności.

## Łańcuchy znaków

Tekst to zwykle dwa znaki na rejestr, pierwszy znak w starszym bajcie. Niektóre urządzenia umieszczają pierwszy znak w młodszym bajcie, przez co „EM24” odczytuje się jako „ME42”.

## Jak zapisują to mapy MBMap

Mapa ustawia `byte_order` i `word_order` dla całego urządzenia, a każdy rejestr może je nadpisać. Strony urządzeń pokazują kolejność każdej wartości wielorejestrowej w powyższym zapisie (na przykład `float32 CDAB`), a eksport do Home Assistant zamienia ją na właściwą opcję `swap:`.
