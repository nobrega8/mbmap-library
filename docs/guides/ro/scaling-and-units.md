# Scalare și unități: când valoarea e greșită de zece sau o mie de ori

Registrul e citit în ordinea corectă și totuși tensiunea este 2301 în loc de 230,1, sau curentul 4560 în loc de 4,56 A. Majoritatea contoarelor trimit întregi și așteaptă să aplicați o scală fixă.

## Scală fixă

Manualele scriu scala în mai multe feluri care înseamnă același lucru:

| Manualul spune | Înseamnă | Valoarea citită 2301 |
|---|---|---|
| „resolution 0.1 V”, „× 0.1”, „unit 0.1 V” | înmulțiți cu 0,1 | 230,1 V |
| „Value weight: Volt × 10”, „÷ 10” | împărțiți la 10 | 230,1 V |
| „1 decimal”, „format XXX.X” | împărțiți la 10 | 230,1 V |
| „mA”, „mV”, „Wh” ca unitate | întregul este deja în acea unitate | 2301 mV |

Atenție la unitate la fel de mult ca la factor: un contor de energie în Wh și unul în kWh × 0,01 diferă de zece ori.

## Scală stabilită de configurație

Unele dispozitive schimbă scala după o setare: numărul de zecimale de pe afișaj, raportul transformatorului de curent sau domeniul de tensiune. Manualul dă atunci un tabel („dacă registrul 40018 este 2, împărțiți la 100”). Citiți întâi acea setare.

<mb-scaling></mb-scaling>

## Registre de factor de scală (SunSpec și altele)

Invertoarele și contoarele SunSpec trimit fiecare valoare cu un registru separat de *factor de scală*, o putere a lui zece cu semn. Valoarea este `registru × 10^scale_factor`: puterea 4523 cu factorul −1 înseamnă 452,3 W. Factorul se poate schimba în timpul funcționării, deci citiți-l împreună cu valoarea, în aceeași cerere.

## Float-uri

Valorile trimise ca float pe 32 de biți (IEEE 754) nu au nevoie de scală; sunt deja în unități inginerești. Dacă un float pare absurd, verificați [ordinea cuvintelor](byte-and-word-order) înaintea scalei.

## Cum o notează hărțile MBMap

Un registru are o `scale` (multiplicatorul), un `offset` opțional, o `unit` sau un `scale_factor` care numește registrul cu puterea lui zece. Paginile dispozitivelor și exporturile le aplică, deci numărul pe care îl configurați este cel din manual.
