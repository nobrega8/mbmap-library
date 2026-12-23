# Adresy Modbus: dlaczego odczyt jest przesunięty o jeden rejestr

Odczytujesz rejestr 40001 i dostajesz wartość, którą instrukcja podaje dla 40002, albo urządzenie odpowiada *illegal data address* dla rejestru, który jest w tabeli. Prawie zawsze przyczyna jest ta sama: instrukcja i Twoje narzędzie inaczej liczą rejestry.

## Trzy sposoby zapisu tego samego rejestru

| Co drukuje instrukcja | Co to znaczy | Co idzie w ramce |
|---|---|---|
| `40001` (odwołanie Modicon) | rejestr przechowujący numer 1, liczony od 1, z `4` jako prefiksem obszaru | adres `0` |
| `1` (numer rejestru) | rejestr przechowujący 1, liczony od 1 | adres `0` |
| `0` lub `0x0000` (przesunięcie) | sam adres | adres `0` |

Ramka Modbus zawsze niesie adres od 0 do 65535. Prefiksy `4` (przechowujący), `3` (wejściowy), `1` (wejście dyskretne) i `0` (coil) nie są wysyłane: obszar wybiera kod funkcji (03 dla przechowujących, 04 dla wejściowych, 02 dla wejść dyskretnych, 01 dla coili). Pozostała liczba jest często liczona od 1, więc adres w ramce to ta liczba **minus jeden**.

Sześciocyfrowe odwołania, takie jak `400001` lub `300013`, działają tak samo: odrzuć pierwszą cyfrę i odejmij jeden (`300013` → rejestr wejściowy `12`).

<mb-address></mb-address>

## Jak poznać, której konwencji używa instrukcja

- **Adresy szesnastkowe** (`0x0BB7`, `1004h`) to prawie zawsze adres w ramce.
- **Pierwszy rejestr 40001 lub 30001** oznacza odwołania Modicon: odejmij 40001 lub 30001.
- **Pierwszy rejestr 1** zwykle oznacza numery liczone od 1; pierwszy rejestr 0 oznacza adresy w ramce.
- **Poszukaj przykładu.** Wiele instrukcji pokazuje ramkę żądania („read register 40011: 01 03 00 0A 00 01 …”). Dwa bajty po kodzie funkcji to adres w ramce i rozstrzygają sprawę.
- **Niektóre instrukcje je mieszają**, na przykład dziesiętna kolumna „rejestr” jest o jeden większa niż szesnastkowa kolumna „adres” obok. Zaufaj kolumnie szesnastkowej i przykładowym ramkom.

## Czego oczekuje Twoje narzędzie

Narzędzia też się różnią. Jedne pytają o adres w ramce, inne o numer rejestru liczony od 1, a jeszcze inne przyjmują odwołanie Modicon i same zdejmują prefiks. Jeśli wartość jest przesunięta dokładnie o jeden rejestr (wartość 32-bitowa wygląda jak śmieci albo każda wartość zdaje się należeć do sąsiada), spróbuj adresu o jeden niższego lub wyższego.

## Jak zapisują to mapy MBMap

Każdy plik `.mbmap.json` podaje przez `address_base`, której konwencji używają jego adresy: `0` oznacza adresy w ramce, `1` oznacza numerację od 1 i adres w ramce jest o jeden mniejszy. Strony urządzeń na tym serwisie, eksport CSV i eksport do Home Assistant pokazują adres w ramce obok adresu zapisanego w mapie, więc nigdy nie musisz zgadywać.
