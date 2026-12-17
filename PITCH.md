# Pitch: I prezzi del covo, le novità

Fonte: `BRIEF.md` aggiornato al 17/12/2026, confrontato con la versione iniziale (commit `abb04a1`). Il pitch parla solo delle tre funzioni nuove: le richieste in gergo, il club «Amici degli amici» e la colonna «Cosa vede l'ospite». CovoCoin, parola d'ordine, calendario, più covi e lingue c'erano già e restano sullo sfondo. Durata: 2 minuti di parlato, 1 minuto di demo.

In una frase: i latitanti chiedono le cose in codice, gli amici degli amici pagano meno, e il gestore vede il conto con gli occhi dell'ospite.

## Copione (2 minuti)

### 0:00 · Gancio (15 secondi)

«Un ospite vi scrive: "Un caffè corretto e un ombrello nero, grazie." Quanto gli fate pagare?»

### 0:15 · Le richieste in gergo (40 secondi)

«Nel covo nessuno chiede le cose per nome. Il gestore si fa un dizionarietto: "caffè corretto" vuol dire colazione portata al covo, 15 euro; "ombrello nero" vuol dire arrivo dopo mezzanotte, 20 euro. Quando l'ospite scrive il messaggio, l'app evidenzia le frasi che conosce e mette in conto solo quelle. Maiuscole, accenti e punteggiatura non contano: "CAFFE CORRETTO" è la stessa frase. Quello che l'app non conosce non ha un prezzo e lo valuta il gestore. Nessuna intelligenza artificiale prova a indovinare quanto costa un capriccio.»

### 0:55 · Il club Amici degli amici (30 secondi)

«Chi è del giro paga meno. Ogni covo ha il suo club, all'inizio si chiama Amici degli amici: sconto sulle notti e alcune richieste gratis. Nel conto il caffè corretto compare a zero con i 15 euro barrati, così l'ospite vede il regalo. Lo sconto del club arriva dopo quello per la lunga latitanza e si calcola su quello che resta. Se i due sconti insieme superano il 30%, l'app avvisa il gestore prima che regali il covo.»

### 1:25 · Cosa vede l'ospite (25 secondi)

«La simulazione adesso è divisa in due. A sinistra il gestore, con il conto voce per voce. A destra quello che vedrebbe l'ospite: quanti CovoCoin pagare, scritto in grande, e la parola d'ordine, che compare solo il giorno dell'arrivo. Cambi una regola e la colonna dell'ospite si aggiorna subito. In arabo le due colonne si scambiano di posto.»

### 1:50 · Chiusura (10 secondi)

«Un caffè corretto e un ombrello nero: 20 euro. Il caffè, per gli amici degli amici, lo offre la casa.»

## Demo (1 minuto)

Si parte da Simula soggiorno sul «Fienile», con il soggiorno già compilato (28/07/2027 → 04/08/2027, 6 ospiti): totale 1.079,00 €, 10,79 CovoCoin.

1. Nelle richieste scrivi «una pizza margherita»: sotto compare «Non riconosciuta: la valuta il gestore.» Il totale non cambia.
2. Sostituisci con «Un caffè corretto e un ombrello nero, grazie»: le due espressioni si evidenziano e compare «Il resto del messaggio non ha un prezzo: lo valuta il gestore.» Totale 1.114,00 €, cioè 11,14 CovoCoin.
3. Spunta «L'ospite è del club Amici degli amici»: compare lo sconto club di −40,95 €, il caffè va a 0 con 15,00 € barrato. Totale 1.058,05 €, cioè 10,59 CovoCoin, anche nella colonna dell'ospite.
4. Premi «Prova il giorno dell'arrivo»: nella colonna dell'ospite compare «Incontro: 28/07/2027 alle 23:00 · Parola d'ordine: «Il fieno è asciutto»».

Se avanza tempo: passa la lingua ad العربية e mostra le due colonne scambiate.

## Concetti complessi, spiegati semplici

| Concetto | Come funziona | Detto a un bambino di 5 anni |
|---|---|---|
| Leggere il messaggio dell'ospite | Messaggio ed espressioni del covo passano dalla stessa pulizia: tutto minuscolo, accenti tolti, punteggiatura trasformata in spazi, spazi doppi ridotti a uno. | Prima di confrontare due frasi le laviamo tutte e due allo stesso modo, così una virgola o un accento non le fanno sembrare diverse. |
| Quale frase vince | Un'espressione vale solo se compare a parole intere. Se due espressioni si sovrappongono nello stesso punto, vince la più lunga. Ogni richiesta si paga una volta sola, anche se l'ospite la ripete. | Se nel dizionarietto ci sono sia «caffè» sia «caffè corretto», vince la frase più lunga: l'ospite ha chiesto il corretto. E se lo chiede tre volte, la colazione arriva una volta sola. |
| Sconto del club | Si applica dopo lo sconto lunga latitanza, su quello che resta delle notti: 910 € di notti, −10% fa −91,00 €, poi −5% su 819 € fa −40,95 €. Non tocca supplemento, richieste e pulizia. | Hai 100 caramelle. Il primo sconto te ne toglie 10. Il secondo è il 5% delle 90 rimaste, non delle 100 iniziali. |
| Avviso sopra il 30% | Lo sconto complessivo sulle notti è 1 − (1 − scaglione) × (1 − club). Con 10% e 5% fa 14,5%; con 10% e 25% fa 32,5% e l'app avvisa, senza bloccare. | Due sconti uno dopo l'altro non si sommano del tutto: 10 e 5 fanno 14,5, non 15. Quando insieme diventano troppi, si accende la spia gialla. |
| Parola d'ordine nella colonna dell'ospite | Prima dell'arrivo l'ospite legge «sarà disponibile il giorno dell'arrivo», il giorno dell'arrivo la vede in chiaro, dopo legge «non vale più». Il campo «Oggi (per la prova)» serve al gestore per provare i tre casi. | È il biglietto di una caccia al tesoro: te lo danno solo il giorno della gara, e il giorno dopo non apre più niente. |

## Domande probabili della giuria

1. «Perché non usate l'intelligenza artificiale per capire il gergo?» Perché un prezzo deve essere ripetibile: stessa frase, stesso conto. Quello che non sta nel dizionarietto del covo lo decide il gestore.
2. «Non è gergo criminale?» No. Il gergo è inventato e parla solo di comodità e logistica del soggiorno, come la colazione o l'orario di arrivo. Il brief vieta espressioni reali per droghe, armi o violenza e vieta nomi di organizzazioni reali per il club.
3. «E se due richieste usano la stessa frase?» L'app non lo permette: la stessa espressione due volte nello stesso covo è un errore, anche se una è scritta con l'accento e l'altra senza.

## Prima di salire sul palco

1. Oggi `index.html` non ha nessuna delle tre funzioni: nel file non compaiono né «club», né «gergo», né «Cosa vede l'ospite». Tutta la demo dipende dal costruirle.
2. I numeri della demo usano valori che il brief mostra solo nell'esempio del conto e non nei «Dati di partenza» del «Fienile»: club al 5%, «caffè corretto» a 15 € gratis per il club, «ombrello nero» a 20 €. Vanno aggiunti ai dati di partenza.
3. Anche la «modalità leggera» è nuova, ma il brief la cita in una riga sola senza dire cosa fa. Il pitch non la nomina.
