# Timeout Modbus: dispozitivul nu răspunde

Un timeout înseamnă că nu s-a întors nimic pe care unealta să îl poată accepta. Parcurgeți lista de la baza stivei în sus.

<mb-flow name="timeout"></mb-flow>

## Modbus RTU (RS-485)

1. **Cablaj.** A și B (sau D+ și D−, ori + și −) nu sunt numite la fel de toți producătorii. Dacă nu răspunde nimic, inversați cele două fire: nu strică nimic.
2. **Masă comună.** Conectați masa de semnal (GND, C, 0 V) când dispozitivul o are; cablurile lungi fără ea dau erori intermitente.
3. **Terminare.** Puneți o rezistență de 120 Ω la ambele capete ale magistralei, nu la fiecare dispozitiv. Cablurile scurte de banc merg de obicei și fără.
4. **Setări seriale.** Viteza, biții de date, paritatea și biții de stop trebuie să coincidă exact. O setare din fabrică obișnuită este 9600 sau 19200 baud, 8 biți de date, paritate pară sau fără. O paritate greșită nu se vede decât ca tăcere.
5. **ID de unitate.** Fiecare dispozitiv de pe magistrală are nevoie de adresa lui, de la 1 la 247. Un dispozitiv setat pe 1 nu răspunde la cereri pentru 2. Vedeți [ID-ul de unitate](modbus-unit-id-slave-id).
6. **Un singur master.** Doi masteri pe aceeași magistrală (un PLC și un laptop) se ciocnesc.
7. **Comutarea convertorului.** Convertoarele USB–RS-485 ieftine comută uneori direcția prea încet la viteze mari. Încercați o viteză mai mică.

## Modbus TCP

1. **Ajungeți întâi la dispozitiv.** Dați-i `ping` și verificați că portul 502 este deschis.
2. **Limita de conexiuni.** Multe dispozitive acceptă doar câteva conexiuni TCP. O unealtă care lasă conexiuni deschise îi poate bloca pe alții până când dispozitivul le închide.
3. **ID de unitate prin gateway-uri.** În spatele unui gateway TCP–RTU, ID-ul de unitate alege dispozitivul serial și trebuie să fie adresa lui; unele gateway-uri cer 0 sau 255 pentru ele însele.
4. **Modbus TCP activat?** Unele dispozitive vin cu el oprit sau răspund doar pe alt port.

## Dispozitivul răspunde la unele cereri, dar nu la altele

- Cererile prea mari sau care acoperă goluri din tabel pot primi o excepție sau pot fi ignorate. Citiți blocuri mai mici.
- Unele dispozitive au nevoie de o pauză între cereri (3,5 timpi de caracter pe RTU, mai mult la cele lente). Măriți intervalul de interogare.
- Unele răspund abia după zeci sau sute de milisecunde; măriți timeout-ul de răspuns înainte de orice altceva.
