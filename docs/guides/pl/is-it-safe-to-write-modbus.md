# Czy zapis do urządzenia Modbus jest bezpieczny?

Odczyt rejestru jest nieszkodliwy. Zapis zmienia urządzenie, czasem w sposób trudny do cofnięcia.

## Co może pójść źle

- **Zły rejestr.** [Adres przesunięty o jeden](modbus-address-off-by-one) zapisuje Twoją wartość w sąsiednim ustawieniu: przekładni przekładnika, limicie zabezpieczenia, prędkości transmisji.
- **Ustawienia komunikacji.** Zapis unit ID, prędkości transmisji lub parzystości odcina Cię, dopóki nie połączysz się ponownie z nowymi wartościami.
- **Zużycie pamięci.** Wiele urządzeń zapisuje ustawienia we flash lub EEPROM, które mają ograniczoną liczbę zapisów. Zapisywanie wartości zadanej co sekundę może ją zużyć w ciągu miesięcy. Niektóre urządzenia oferują adres tylko w RAM do częstych zapisów.
- **Polecenia działają od razu.** Start/stop, otwarcie/zamknięcie wyłącznika, zerowanie liczników energii i reset fabryczny następują w chwili zapisu, bez potwierdzenia.
- **Wartości zapisane w połowie.** Zapis dwóch rejestrów wartości 32-bitowej w osobnych żądaniach może na chwilę zostawić wartość mieszaną albo zostać odrzucony.

<mb-flow name="write"></mb-flow>

## Zanim zaczniesz zapisywać

1. Porównaj mapę z dokumentem producenta i wybieraj mapy oznaczone jako *zweryfikowane* lub *oficjalne*.
2. Najpierw odczytaj rejestr i upewnij się, że zawiera to, czego oczekujesz.
3. Sprawdź dozwolony zakres; wiele urządzeń przycina lub odrzuca wartości spoza niego.
4. Wartości wielorejestrowe zapisuj jednym żądaniem (funkcja 16).
5. Wiedz, jak przywrócić poprzednią wartość.
6. W urządzeniach sterujących zasilaniem lub maszynami testuj je w stanie odizolowanym.

## Jak pomagają mapy MBMap

Rejestry mają `access` (`R`, `W`, `RW`), a zapisywalne mogą mieć `write_min` i `write_max`. Każda mapa ma status, który mówi, czy została przetestowana na urządzeniu, wzięta z dokumentu producenta, czy jeszcze niesprawdzona. Narzędzia powinny ostrzegać przed zapisem do urządzenia, którego model nie pasuje do mapy.
