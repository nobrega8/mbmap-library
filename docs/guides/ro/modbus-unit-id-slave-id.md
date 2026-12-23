# ID-ul de unitate Modbus (ID slave): ce dispozitiv răspunde

Fiecare cerere Modbus poartă un ID de unitate de un octet, numit și ID slave, adresă slave sau adresa dispozitivului.

## Pe RS-485 (Modbus RTU)

- Fiecare dispozitiv de pe magistrală are adresa lui, de la 1 la 247, setată pe afișaj, din comutatoare DIP sau în programul de configurare.
- Adresa 0 este difuzare: toate dispozitivele execută o scriere și niciunul nu răspunde. Citirile către 0 nu primesc răspuns.
- Un dispozitiv cu altă adresă ignoră complet cererea, deci un ID greșit arată ca un dispozitiv mort: primiți [timeout](modbus-timeout-no-response), nu eroare.

## Pe Modbus TCP

- Un dispozitiv accesat direct prin IP ignoră de obicei ID-ul de unitate sau așteaptă 1. Unele așteaptă 0 sau 255, iar câteva refuză orice în afara valorii configurate.
- În spatele unui gateway TCP–RTU, ID-ul de unitate alege dispozitivul serial: trebuie să fie adresa lui RS-485. Gateway-ul însuși răspunde adesea la 0, 255 sau la un ID configurat.
- Unele dispozitive cu mai multe părți interne (un invertor cu contor și baterie) răspund la ID-uri diferite pentru fiecare parte.

<mb-gateway></mb-gateway>

## Găsirea unei adrese necunoscute

- Citiți-o de pe afișajul sau eticheta dispozitivului.
- Scanați: trimiteți citirea unui registru obișnuit către fiecare adresă de la 1 la 247, la viteza dispozitivului, și notați care răspunde. Faceți-o cu doar acel dispozitiv conectat.
- Reveniți la setările din fabrică; manualul dă valoarea implicită (adesea 1).

## Cum o notează hărțile MBMap

O hartă dă `unit_id` implicit al dispozitivului (plus setările seriale și portul TCP). Valoarea implicită e doar un punct de plecare: dispozitivele sunt de obicei reconfigurate la instalare.
