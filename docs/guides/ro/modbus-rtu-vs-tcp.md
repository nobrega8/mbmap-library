# Modbus RTU, Modbus TCP și RS-485

Trei nume adesea confundate.

| | Modbus RTU | Modbus TCP |
|---|---|---|
| Mediu | linie serială, aproape mereu RS-485 (uneori RS-232) | Ethernet sau Wi-Fi |
| Adresare | ID de unitate 1–247 pe magistrală | adresă IP și port (502), plus un ID de unitate |
| Verificarea erorilor | CRC-16 în fiecare cadru | verificările TCP; fără CRC |
| Delimitarea cadrelor | pauză de 3,5 caractere între cadre | antet de 7 octeți (MBAP) cu lungime |
| Dispozitive pe legătură | până la 32 de sarcini unitare pe segment (mai multe cu transceivere de sarcină mică), un master | mulți clienți pe dispozitiv, limitat de dispozitiv |
| Viteză tipică | 9600–115200 baud | 10/100 Mbit/s, limitată de dispozitiv |

**RS-485** este doar stratul electric: două fire, semnal diferențial, o magistrală. Modbus RTU rulează peste el, la fel ca alte protocoale (BACnet MS/TP, DMX, M-Bus prin adaptoare RS-485).

**Modbus ASCII** trimite aceleași cereri ca text hex lizibil; azi este rar.

<mb-adu></mb-adu>

## Aceleași registre

Harta registrelor este aceeași indiferent de transport: un dispozitiv care le oferă pe ambele răspunde cu aceleași adrese, tipuri și scale. Se schimbă doar cum ajungeți la el: setări seriale și ID de unitate la RTU, adresă IP și port la TCP.

## Gateway-uri

Un gateway Modbus TCP–RTU permite uneltelor Ethernet să ajungă la dispozitive seriale. ID-ul de unitate din cererea TCP alege dispozitivul de pe partea serială. Gateway-urile adaugă propriile timeout-uri; dacă un dispozitiv din spatele lor nu răspunde, verificați întâi setările seriale ale gateway-ului.

## Cum o notează hărțile MBMap

O hartă spune ce transporturi oferă dispozitivul (`protocol`: `rtu`, `tcp` sau ambele) și valorile lor implicite (`baudrate`, `parity`, `databits`, `stopbits`, `port`, `unit_id`).
