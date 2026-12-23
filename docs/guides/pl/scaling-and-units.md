# Skalowanie i jednostki: gdy wartość jest błędna o dziesięć lub tysiąc razy

Rejestr jest odczytany w dobrej kolejności, a mimo to napięcie wynosi 2301 zamiast 230,1 albo prąd 4560 zamiast 4,56 A. Większość mierników wysyła liczby całkowite i oczekuje, że zastosujesz stałą skalę.

## Stała skala

Instrukcje zapisują skalę na kilka sposobów, które znaczą to samo:

| Instrukcja podaje | Znaczenie | Odczyt 2301 |
|---|---|---|
| „resolution 0.1 V”, „× 0.1”, „unit 0.1 V” | pomnóż przez 0,1 | 230,1 V |
| „Value weight: Volt × 10”, „÷ 10” | podziel przez 10 | 230,1 V |
| „1 decimal”, „format XXX.X” | podziel przez 10 | 230,1 V |
| „mA”, „mV”, „Wh” jako jednostka | liczba całkowita jest już w tej jednostce | 2301 mV |

Patrz na jednostkę, a nie tylko na współczynnik: licznik energii w Wh i licznik w kWh × 0,01 różnią się dziesięciokrotnie.

## Skala ustawiana konfiguracją

Niektóre urządzenia zmieniają skalę ustawieniem: liczbą miejsc dziesiętnych na wyświetlaczu, przekładnią przekładnika lub zakresem napięcia. Instrukcja podaje wtedy tabelę („jeśli rejestr 40018 ma wartość 2, podziel przez 100”). Najpierw odczytaj to ustawienie.

<mb-scaling></mb-scaling>

## Rejestry współczynnika skali (SunSpec i inne)

Falowniki i mierniki SunSpec wysyłają każdą wartość z osobnym rejestrem *współczynnika skali*, czyli potęgi dziesięciu ze znakiem. Wartość to `rejestr × 10^współczynnik_skali`: moc 4523 ze współczynnikiem skali −1 to 452,3 W. Współczynnik skali może zmieniać się podczas pracy urządzenia, więc odczytuj go razem z wartością, w tym samym żądaniu.

## Floaty

Wartości wysyłane jako 32-bitowe floaty (IEEE 754) nie wymagają skali; są już w jednostkach fizycznych. Jeśli float wygląda absurdalnie, sprawdź [kolejność słów](byte-and-word-order) przed skalą.

## Jak zapisują to mapy MBMap

Rejestr ma `scale` (mnożnik), opcjonalny `offset`, `unit` albo `scale_factor` wskazujący rejestr z potęgą dziesięciu. Strony urządzeń i eksporty je stosują, więc liczba, którą konfigurujesz, jest tą z instrukcji.
