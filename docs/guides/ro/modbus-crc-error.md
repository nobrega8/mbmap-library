# Erori CRC Modbus pe RS-485

O eroare CRC înseamnă că un cadru a ajuns, dar suma de control nu s-a potrivit: octeții au fost modificați sau pierduți pe drum. Spre deosebire de o adresă greșită, indică legătura fizică sau temporizarea.

## Cauze frecvente

- **Zgomot.** Cablu neecranat pozat lângă cabluri de putere sau convertizoare de frecvență. Folosiți pereche torsadată, ecranată, cu ecranul legat la masă doar la un capăt.
- **Terminare lipsă sau în plus.** O rezistență de 120 Ω la fiecare capăt al magistralei; niciuna între ele.
- **Fără polarizare.** O magistrală în repaus fără rezistențe de polarizare plutește, iar primii octeți ai unui cadru pot fi citiți greșit. Multe convertoare și mastere au opțiunea de polarizare.
- **Derivații și cablare în stea.** RS-485 vrea o singură linie de la dispozitiv la dispozitiv, nu ramificații.
- **Viteză ușor greșită** la convertoare ieftine sau la viteze mari. Încercați una mai mică.
- **Cadre lipite.** Dacă masterul trimite următoarea cerere înainte ca magistrala să fie liniștită 3,5 timpi de caracter, dispozitivele văd un singur cadru lung și stricat. Măriți întârzierea dintre cereri.
- **Doi masteri**, sau două dispozitive care răspund la aceeași adresă.

<mb-crc></mb-crc>

## Pași

1. Micșorați viteza și vedeți dacă erorile dispar.
2. Testați cu un singur dispozitiv și un cablu scurt. Dacă merge, problema e magistrala, nu dispozitivul.
3. Verificați terminarea cu alimentarea oprită: rezistența dintre A și B trebuie să fie în jur de 60 Ω cu ambele terminatoare montate.
4. Adăugați polarizare dacă masterul sau convertorul o oferă.
5. Măriți intervalul de interogare și timeout-ul.

O eroare CRC ocazională pe o magistrală industrială lungă e normală; unealta ar trebui să reîncerce. Erorile pe majoritatea cadrelor nu sunt.
