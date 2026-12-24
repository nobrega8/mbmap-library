# Modbus-uitteltye: die toestel antwoord nie

'n Uittel beteken niks het teruggekom wat jou nutsprogram kon aanvaar nie. Werk die lys van die onderste laag af na bo deur.

<mb-flow name="timeout"></mb-flow>

## Modbus RTU (RS-485)

1. **Bedrading.** A en B (of D+ en D−, of + en −) word nie deur elke vervaardiger eenders genoem nie. As niks antwoord nie, ruil die twee drade om: dit doen geen skade nie.
2. **Gemeenskaplike aarde.** Koppel die seinaarde (GND, C, 0 V) wanneer die toestel een het; lang kabels daarsonder gee foute wat kom en gaan.
3. **Terminering.** Sit 'n weerstand van 120 Ω aan albei ente van die bus, nie by elke toestel nie. Kort toetsbankkabels werk gewoonlik daarsonder.
4. **Seriële instellings.** Baudtempo, databisse, pariteit en stopbisse moet presies ooreenstem. 'n Algemene fabrieksinstelling is 9600 of 19200 baud, 8 databisse, ewe of geen pariteit. 'n Pariteitsverskil is stil.
5. **Unit ID.** Elke toestel op die bus benodig sy eie adres, 1 tot 247. 'n Toestel op 1 gestel antwoord nie versoeke vir 2 nie. Sien [unit ID](modbus-unit-id-slave-id).
6. **Een master.** Twee masters op dieselfde bus ('n PLC en 'n skootrekenaar) bots.
7. **Rigting van die omsetter.** Goedkoop USB–RS-485-omsetters skakel soms te stadig van rigting by hoë baudtempo's. Probeer 'n laer tempo.

## Modbus TCP

1. **Bereik eers die toestel.** `ping` dit en kontroleer dat poort 502 oop is.
2. **Verbindingsperk.** Baie toestelle aanvaar slegs 'n paar TCP-verbindings. 'n Nutsprogram wat verbindings oop los, kan ander uitsluit totdat die toestel hulle laat uittel.
3. **Unit ID deur gateways.** Agter 'n TCP-na-RTU-gateway kies die unit ID die seriële toestel en moet dit by sy adres pas; sommige gateways benodig 0 of 255 vir hulself.
4. **Is Modbus TCP geaktiveer?** Sommige toestelle word met dit af gelewer, of antwoord slegs op 'n ander poort.

## Die toestel antwoord sommige versoeke maar nie ander nie

- Versoeke wat te groot is, of wat gapings in die registertabel dek, kan met 'n uitsondering beantwoord of geïgnoreer word. Lees kleiner blokke.
- Sommige toestelle benodig 'n pouse tussen versoeke (3,5 karaktertye op RTU, meer op stadige toestelle). Vergroot die peilinterval.
- Sommige antwoord eers ná tien of honderde millisekondes; vergroot eers die antwoorduittel voor enigiets anders.
