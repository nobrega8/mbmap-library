# Jak znaleźć mapę rejestrów Modbus urządzenia

Mapa rejestrów (zwana też tabelą Modbus, listą punktów, mapą pamięci lub protokołem komunikacyjnym) rzadko znajduje się w karcie instalacyjnej. Gdzie jej szukać:

1. **W tej bibliotece**, według modelu, kodu modelu lub aliasu. Każda mapa odsyła do dokumentu, z którego została napisana.
2. **W strefie pobierania producenta.** Szukaj „communication protocol”, „Modbus protocol”, „Modbus register map”, „Modbus table” lub „point map” z nazwą modelu. Często jest to osobny plik PDF, poza instrukcją obsługi.
3. **W pełnej instrukcji obsługi.** W wielu instrukcjach tabela jest w rozdziale pod koniec („Komunikacja”, „Modbus”, „Dodatek B”).
4. **W oprogramowaniu konfiguracyjnym.** Niektórzy producenci dołączają mapę do oprogramowania lub w pliku Excel obok niego.
5. **W dokumencie rodziny urządzeń.** Model często dzieli mapę ze swoją rodziną („EM24 DIN”, „seria PM5000”). Sprawdź, czy instrukcja rodziny obejmuje Twój wariant.
6. **U pomocy technicznej producenta.** Niektóre mapy są wysyłane tylko na prośbę, czasem na podstawie NDA; sprawdź, czy możesz ją udostępnić, zanim opublikujesz mapę z niej utworzoną.
7. **W integracjach innych projektów.** Konfiguracje Home Assistant, openHAB, Node-RED i EVCC często zawierają działające listy rejestrów, ale porównaj je z instrukcją.

<mb-flow name="find"></mb-flow>

## Co w niej przeczytać

- **Konwencję adresowania** (adres w ramce, numeracja od 1 lub Modicon). Zobacz [adresy](modbus-address-off-by-one).
- **Typy danych**, **kolejność słów** i **skalę** każdej wartości. Zobacz [kolejność bajtów i słów](byte-and-word-order) oraz [skalowanie](scaling-and-units).
- **Obsługiwane kody funkcji** i największą liczbę rejestrów na żądanie.
- **Domyślne ustawienia szeregowe** i unit ID.

## Nie ma jej w tej bibliotece?

[Zgłoś prośbę o mapę](https://github.com/nobrega8/mbmap-library/issues/new/choose) z linkiem do dokumentu albo napisz ją sam: format to zwykły JSON, a [specyfikacja](/spec) objaśnia każdy klucz.
