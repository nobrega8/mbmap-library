# Ordinea octeților și a cuvintelor: când valorile pe 32 de biți ies greșit

O tensiune arată 1,7 × 10³⁸, un contor de energie sare câte 65 536 sau o temperatură este un număr negativ minuscul. Registrele sunt corecte; ordinea în care sunt puse împreună cele două registre ale unei valori pe 32 de biți nu este.

## Un registru e simplu, două nu

Un registru Modbus are 16 biți, trimiși cu octetul cel mai semnificativ primul. Standardul nu spune nimic despre valorile mai lungi de un registru, așa că fiecare producător alege cum împarte un întreg sau un float pe 32 de biți în două registre (și o valoare pe 64 de biți în patru).

Cele patru ordini se numesc de obicei după octeții valorii, `A` fiind cel mai semnificativ:

| Nume | Registrul 1 | Registrul 2 | Numit și |
|---|---|---|---|
| `ABCD` | A B | C D | big-endian, cuvântul superior primul |
| `CDAB` | C D | A B | inversare de cuvinte, cuvântul inferior primul, LSW first |
| `BADC` | B A | D C | inversare de octeți |
| `DCBA` | D C | B A | little-endian, ambele inversate |

`ABCD` și `CDAB` acoperă aproape toate dispozitivele. `CDAB` este frecvent la Schneider, Carlo Gavazzi și multe contoare chinezești; `ABCD` la Siemens, Janitza și majoritatea dispozitivelor SunSpec.

<mb-byte-order></mb-byte-order>

## Cum găsiți ordinea corectă

1. **Citiți secțiunea despre formatul datelor din manual.** Căutați „word order”, „LSW first”, „MSW first”, „high word first” sau „big endian”.
2. **Citiți o valoare cunoscută.** Citiți ca float, în fiecare ordine, o tensiune care ar trebui să fie în jur de 230 V. Doar una dă un număr rezonabil.
3. **Urmăriți un contor.** Dacă registrul inferior al unui contor de energie trece în ceea ce unealta arată ca partea superioară, inversați cuvintele.
4. **Verificați separat valorile pe 64 de biți.** Unele dispozitive păstrează valorile pe 32 de biți cu cuvântul superior primul, iar cele pe 64 în altă ordine.

## Șiruri de caractere

Textul are de obicei două caractere pe registru, primul în octetul superior. Câteva dispozitive pun primul caracter în octetul inferior, și atunci „EM24” se citește „ME42”.

## Cum o notează hărțile MBMap

O hartă stabilește `byte_order` și `word_order` pentru tot dispozitivul, iar orice registru le poate suprascrie. Paginile dispozitivelor arată ordinea fiecărei valori pe mai multe registre în notația de mai sus (de exemplu `float32 CDAB`), iar exportul Home Assistant o transformă în opțiunea `swap:` potrivită.
