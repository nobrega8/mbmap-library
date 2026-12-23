# Przekroczenia czasu Modbus: urządzenie nie odpowiada

Przekroczenie czasu oznacza, że nic nie wróciło w postaci, którą Twoje narzędzie mogłoby przyjąć. Przejdź listę od dołu stosu ku górze.

<mb-flow name="timeout"></mb-flow>

## Modbus RTU (RS-485)

1. **Okablowanie.** A i B (albo D+ i D−, albo + i −) nie są nazywane tak samo przez wszystkich producentów. Jeśli nic nie odpowiada, zamień oba przewody: to nie szkodzi.
2. **Wspólna masa.** Podłącz masę sygnałową (GND, C, 0 V), jeśli urządzenie ją ma; długie kable bez niej dają błędy, które pojawiają się i znikają.
3. **Terminacja.** Włóż rezystor 120 Ω na obu końcach magistrali, a nie przy każdym urządzeniu. Krótkie kable na biurku zwykle działają bez niego.
4. **Ustawienia szeregowe.** Prędkość transmisji, bity danych, parzystość i bity stopu muszą zgadzać się dokładnie. Częste ustawienie fabryczne to 9600 lub 19200 bodów, 8 bitów danych, parzystość parzysta lub brak. Niezgodność parzystości jest niema.
5. **Unit ID.** Każde urządzenie na magistrali potrzebuje własnego adresu, od 1 do 247. Urządzenie ustawione na 1 nie odpowiada na żądania do 2. Zobacz [unit ID](modbus-unit-id-slave-id).
6. **Jeden master.** Dwa mastery na tej samej magistrali (sterownik PLC i laptop) kolidują.
7. **Kierunek konwertera.** Tanie konwertery USB–RS-485 czasem zbyt wolno przełączają kierunek przy wysokich prędkościach. Spróbuj niższej prędkości.

## Modbus TCP

1. **Najpierw dotrzyj do urządzenia.** Wykonaj `ping` i sprawdź, czy port 502 jest otwarty.
2. **Limit połączeń.** Wiele urządzeń przyjmuje tylko kilka połączeń TCP. Narzędzie, które zostawia otwarte połączenia, może zablokować inne, dopóki urządzenie ich nie zamknie po czasie.
3. **Unit ID przez bramy.** Za bramą TCP–RTU unit ID wybiera urządzenie szeregowe i musi pasować do jego adresu; niektóre bramy dla siebie wymagają 0 lub 255.
4. **Czy Modbus TCP jest włączony?** Niektóre urządzenia są dostarczane z wyłączonym lub odpowiadają tylko na innym porcie.

## Urządzenie odpowiada na niektóre żądania, ale nie na inne

- Żądania zbyt duże lub obejmujące luki w tabeli rejestrów mogą dostać wyjątek lub zostać zignorowane. Czytaj mniejsze bloki.
- Niektóre urządzenia potrzebują przerwy między żądaniami (3,5 czasu znaku w RTU, więcej w wolnych urządzeniach). Zwiększ interwał odpytywania.
- Niektóre odpowiadają dopiero po opóźnieniu rzędu dziesiątek lub setek milisekund; przede wszystkim zwiększ limit czasu odpowiedzi.
