# Este sigur să scrieți pe un dispozitiv Modbus?

Citirea unui registru este inofensivă. Scrierea lui schimbă dispozitivul, uneori în feluri greu de anulat.

## Ce poate merge prost

- **Registru greșit.** O [adresă decalată cu unu](modbus-address-off-by-one) scrie valoarea în setarea vecină: un raport de transformare, o limită de protecție, o viteză de comunicație.
- **Setări de comunicație.** Scrierea ID-ului de unitate, a vitezei sau a parității vă deconectează până reveniți cu noile valori.
- **Uzura memoriei.** Multe dispozitive salvează setările în flash sau EEPROM, cu un număr limitat de scrieri. O valoare de referință scrisă în fiecare secundă o poate epuiza în câteva luni. Unele dispozitive oferă o adresă doar în RAM pentru scrieri dese.
- **Comenzile acționează imediat.** Pornire/oprire, închidere/deschidere de întrerupător, resetarea contoarelor de energie și revenirea la setările din fabrică au loc la scriere, fără confirmare.
- **Valori scrise pe jumătate.** Scrierea celor două registre ale unei valori pe 32 de biți în cereri separate poate lăsa pentru o clipă o valoare amestecată sau poate fi refuzată.

<mb-flow name="write"></mb-flow>

## Înainte de a scrie

1. Verificați harta cu documentul producătorului și preferați hărțile marcate *verificată* sau *oficială*.
2. Citiți întâi registrul și confirmați că are ce vă așteptați.
3. Verificați intervalul permis; multe dispozitive limitează sau refuză valorile din afara lui.
4. Scrieți valorile pe mai multe registre într-o singură cerere (funcția 16).
5. Știți cum să reveniți la valoarea veche.
6. La echipamente care comandă energie sau utilaje, testați cu ele izolate.

## Cum ajută hărțile MBMap

Registrele au un `access` (`R`, `W`, `RW`), iar cele inscriptibile pot avea `write_min` și `write_max`. Fiecare hartă are un statut care spune dacă a fost testată pe un dispozitiv, preluată din documentul producătorului sau încă neverificată. Uneltele ar trebui să avertizeze înainte de a scrie pe un dispozitiv al cărui model nu corespunde hărții.
