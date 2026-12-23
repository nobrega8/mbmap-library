# Cum găsiți harta registrelor Modbus a unui dispozitiv

Harta registrelor (numită și tabel Modbus, listă de puncte, hartă de memorie sau protocol de comunicație) rar apare în foaia de instalare. Unde să căutați:

1. **Căutați în această bibliotecă** după model, cod de model sau alias. Fiecare hartă trimite la documentul după care a fost scrisă.
2. **Zona de descărcări a producătorului.** Căutați „communication protocol”, „Modbus protocol”, „Modbus register map”, „Modbus table” sau „point map” cu numele modelului. Adesea este un PDF separat de manualul utilizatorului.
3. **Manualul complet.** Multe manuale au tabelul într-un capitol spre final („Communication”, „Modbus”, „Appendix B”).
4. **Programul de configurare.** Unii furnizori livrează harta în program sau ca fișier Excel alături.
5. **Documentul familiei.** Un model își împarte adesea harta cu familia („EM24 DIN”, „PM5000 series”). Verificați că manualul familiei acoperă varianta dvs.
6. **Întrebați suportul producătorului.** Unele hărți se trimit doar la cerere, uneori sub NDA; verificați dacă aveți voie să o distribuiți înainte de a publica o hartă făcută după ea.
7. **Integrările altor proiecte.** Configurațiile pentru Home Assistant, openHAB, Node-RED și EVCC conțin adesea liste de registre funcționale, dar verificați-le cu manualul.

<mb-flow name="find"></mb-flow>

## Ce să citiți din ea

- **Convenția de adresare** (adresă pe fir, de la 1 sau Modicon). Vedeți [adresele](modbus-address-off-by-one).
- **Tipul de date**, **ordinea cuvintelor** și **scala** fiecărei valori. Vedeți [ordinea octeților și cuvintelor](byte-and-word-order) și [scalarea](scaling-and-units).
- **Codurile de funcție** acceptate și numărul maxim de registre pe cerere.
- **Setările seriale implicite** și ID-ul de unitate.

## Nu e în această bibliotecă?

[Cereți o hartă](https://github.com/nobrega8/mbmap-library/issues/new/choose) cu un link către document, sau scrieți una singur: formatul este JSON simplu, iar [specificația](/spec) explică fiecare cheie.
