# Un registru Modbus citește 0, 0xFFFF sau 0x8000

Cererea reușește, dar valoarea nu are sens. Înainte de a suspecta dispozitivul, vedeți ce încearcă să vă spună.

## Cauze frecvente

- **Zonă greșită.** Aceeași adresă poate exista și ca registru de intrare, și ca registru holding, cu conținut diferit. Citirea registrului holding când valoarea este într-unul de intrare poate da zerouri. Vedeți [codurile de funcție](modbus-function-codes).
- **Decalaj de unu.** Citirea celei de-a doua jumătăți a unei valori pe 32 de biți în locul primei dă adesea 0 pentru valori mici. Vedeți [adresele](modbus-address-off-by-one).
- **Neimplementat.** Multe dispozitive răspund la registre nefolosite cu 0, 0xFFFF, 0x7FFF sau 0x8000 în loc de excepție. Dispozitivele SunSpec folosesc 0x8000 (−32768) pentru „neimplementat” în câmpurile cu semn și 0xFFFF în cele fără semn.
- **Nemăsurat.** Un curent de nul pe o conexiune cu trei fire, o fază necablată sau o intrare de senzor fără nimic conectat arată 0 sau un marcaj fix.
- **Nepregătit.** Unele dispozitive întorc zerouri câteva secunde după pornire sau până la terminarea primului ciclu de măsurare.
- **Diferențe între modele.** Un registru din manualul familiei poate exista doar la unele modele: celelalte întorc 0.
- **Scală prea grosieră.** Un curent mic cu scala de 1 A arată 0.

<mb-scaling></mb-scaling>

## Cum o notează hărțile MBMap

O hartă poate lista `sentinels`, valorile care înseamnă „indisponibil” pentru fiecare tip, ca unealta să le arate ca lipsă și nu ca măsurare. Descrierile registrelor notează ce modele sau ce cablaj cere o valoare.
