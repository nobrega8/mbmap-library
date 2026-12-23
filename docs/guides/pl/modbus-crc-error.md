# Błędy CRC Modbus na RS-485

Błąd CRC oznacza, że ramka dotarła, ale jej suma kontrolna się nie zgadzała: bajty zostały zmienione lub zgubione po drodze. W odróżnieniu od złego adresu wskazuje na łącze fizyczne lub czasy.

## Częste przyczyny

- **Zakłócenia.** Nieekranowany kabel ułożony obok kabli zasilających lub falowników. Użyj ekranowanej skrętki, z ekranem uziemionym tylko na jednym końcu.
- **Brak lub nadmiar terminacji.** Jeden rezystor 120 Ω na każdym końcu magistrali; żadnego pośrodku.
- **Brak polaryzacji.** Bezczynna magistrala bez rezystorów polaryzujących „pływa”, a pierwsze bajty ramki mogą zostać źle odczytane. Wiele konwerterów i masterów ma opcję polaryzacji.
- **Odgałęzienia i okablowanie gwiazdą.** RS-485 wymaga jednej linii od urządzenia do urządzenia, bez rozgałęzień.
- **Nieco błędna prędkość transmisji** w tanich konwerterach lub przy wysokich prędkościach. Spróbuj niższej prędkości.
- **Zlewanie się ramek.** Jeśli master wysyła kolejne żądanie, zanim magistrala była cicha przez 3,5 czasu znaku, urządzenia widzą jedną długą, uszkodzoną ramkę. Zwiększ opóźnienie między żądaniami.
- **Dwa mastery** lub urządzenie odpowiadające pod tym samym adresem co inne.

<mb-crc></mb-crc>

## Kroki

1. Obniż prędkość transmisji i sprawdź, czy błędy ustępują.
2. Przetestuj z jednym urządzeniem i krótkim kablem. Jeśli działa, problemem jest magistrala, a nie urządzenie.
3. Sprawdź terminację przy wyłączonym zasilaniu: rezystancja między A i B powinna wynosić około 60 Ω przy obu terminatorach.
4. Dodaj polaryzację, jeśli oferuje ją master lub konwerter.
5. Zwiększ interwał odpytywania i limit czasu.

Sporadyczny błąd CRC na długiej magistrali przemysłowej jest normalny; narzędzie powinno ponowić próbę. Błędy w większości ramek — nie.
