# Modbus unit ID (slave ID): watter toestel antwoord

Elke Modbus-versoek dra 'n unit ID van een greep, ook genoem slave ID, slave-adres of toesteladres.

## Op RS-485 (Modbus RTU)

- Elke toestel op die bus het sy eie adres van 1 tot 247, op sy skerm, met DIP-skakelaars of in sy konfigurasiesagteware gestel.
- Adres 0 is uitsending: elke toestel tree op 'n skryfopdrag op, en nie een antwoord nie. Lesings na 0 kry geen antwoord nie.
- 'n Toestel wat op 'n ander adres gestel is, ignoreer jou versoek heeltemal, dus lyk 'n verkeerde unit ID soos 'n dooie toestel: jy kry 'n [uittel](modbus-timeout-no-response), nie 'n fout nie.

## Op Modbus TCP

- 'n Toestel wat direk per IP bereik word, ignoreer gewoonlik die unit ID of verwag 1. Sommige verwag 0 of 255, en 'n paar weier enigiets behalwe hul gekonfigureerde waarde.
- Agter 'n TCP-na-RTU-gateway kies die unit ID die seriële toestel: dit moet by daardie toestel se RS-485-adres pas. Die gateway self antwoord dikwels op 0, 255 of 'n gekonfigureerde ID.
- Sommige toestelle met verskeie interne dele ('n omsetter met 'n meter en 'n battery) antwoord op verskillende unit ID's vir elke deel.

<mb-gateway></mb-gateway>

## 'n Onbekende adres vind

- Lees dit van die toestel se skerm of etiket af.
- Skandeer: stuur 'n lees van 'n algemene register na elke adres van 1 tot 247 teen die toestel se baudtempo en let op watter antwoord. Doen dit met slegs daardie toestel gekoppel.
- Herstel die fabrieksinstellings; die handleiding gee die verstek (dikwels 1).

## Hoe MBMap-kaarte dit aanteken

'n Kaart gee die toestel se verstek `unit_id` (en seriële instellings en TCP-poort). Die verstek is slegs 'n beginpunt: toestelle word gewoonlik by installasie herkonfigureer.
