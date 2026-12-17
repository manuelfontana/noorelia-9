# I prezzi del covo per latitanti

Questo brief sostituisce l'originale e chiude ogni ambiguità: dove l'originale diceva «tutto il resto lo inventate voi», qui c'è una decisione. È la fonte unica delle regole di calcolo; `PRODUCT.md` rimanda qui.

## Contesto

Chi affitta un covo a chi non vuole farsi trovare decide il prezzo notte per notte: weekend, periodi caldi, blitz in zona. Le piattaforme di affitto non si possono usare, per ovvi motivi, e il gestore non sa mai con certezza quanto pagherà un ospite per un certo soggiorno. Le regole si sommano, e una regola sbagliata vuol dire una settimana venduta sottocosto a gente a cui non si può chiedere la differenza.

Questa è la schermata prezzi di un gestionale per piccoli gestori di covi. Il gestore può avere più covi e sceglie dall'intestazione su quale lavorare. Ci sono due viste:

- **Listino**: il gestore imposta tutte le regole del covo e vede in un calendario il prezzo di ogni notte.
- **Simula soggiorno**: il gestore fa finta di essere un latitante, prova un soggiorno e vede voce per voce quanto pagherebbe. Accanto al conto vede come l'ospite riceverebbe pagamento e trasferimento.

Nel mondo dei covi valgono queste regole, tutte di fantasia: niente pagamenti reali, niente quotazioni crypto reali, niente indirizzi reali, niente organizzazioni reali, niente gergo criminale reale.

- Si paga solo in **CovoCoin**, una moneta inventata. I prezzi restano nella valuta del covo e il gestore scrive a mano il cambio.
- L'indirizzo del covo non compare e non si salva da nessuna parte. Il giorno dell'arrivo qualcuno incontra l'ospite all'orario stabilito e gli chiede la **parola d'ordine**: solo chi la dice giusta viene portato al covo.
- Chi è iscritto al **club** del covo (un club inventato, all'inizio «Amici degli amici») ha uno sconto e alcune richieste speciali gratis.
- Le **richieste speciali** si fanno in gergo: l'ospite scrive «un caffè corretto» e il covo capisce «colazione portata al covo».

Su una connessione lenta o instabile l'app passa da sola alla **modalità leggera**.

Due principi guidano ogni scelta:

1. Ogni numero si spiega da solo. Ogni notte dice quale regola ne ha deciso il prezzo, ogni totale elenca le sue voci.
2. Le regole sbagliate si fermano quando vengono inserite, non quando compaiono in un totale.

## Utente

Un gestore con uno o due covi, in qualsiasi paese, non esperto di prezzi. Apre la schermata un paio di volte al mese, quindi ogni volta deve capirla senza ricordarsi convenzioni.

Dove e come la usa:

- Dal portatile, larghezza minima 1024 px. Il telefono è fuori scope.
- Da una connessione che non è la sua: l'app non fa richieste verso altri domini e i dati restano nel browser. Niente esce dal portatile (vedi Vincoli tecnici).
- Tutto si usa anche solo da tastiera (Tab e Invio).
- Nella sua lingua: l'interfaccia è tradotta (vedi Lingue e formati). La finzione del covo (latitanti, «Caccia all'uomo», «Pulizia delle impronte») fa parte del prodotto e resta in ogni lingua.

## Covi

- L'app gestisce più covi, senza un numero massimo.
- Ogni covo ha un listino tutto suo: dati del covo, valuta, prezzi, notti weekend, periodi, regole di soggiorno, club, richieste speciali, cambio CovoCoin, trasferimento (parola d'ordine e orario), date bloccate e calendario. Tra i covi non si condivide niente. Solo la lingua dell'interfaccia vale per tutta l'app.
- Il selettore del covo sta nell'intestazione di entrambe le viste. Listino, calendario e simulazione lavorano sempre sul covo selezionato.
- **Nuovo covo** duplica il covo selezionato, compresi periodi, date bloccate, club, richieste speciali e parola d'ordine, con il nome «Copia di Il fienile». Se quel nome esiste già: «Copia di Il fienile (2)», poi «(3)» e così via.
- **Elimina covo** chiede conferma. L'ultimo covo rimasto non si può eliminare: il pulsante è disattivato e spiega perché.
- Il nome del covo è obbligatorio e diverso da quello degli altri covi. Il confronto ignora gli spazi iniziali e finali e non distingue maiuscole e minuscole.
- All'apertura l'app riparte dall'ultimo covo selezionato.
- Cambiando covo, i campi della simulazione restano. Se gli ospiti superano il massimo del nuovo covo, il soggiorno è «Non prenotabile».

## Modello di calcolo

### Notti

- Una notte prende la data del giorno in cui inizia.
- Un soggiorno con arrivo A e partenza D comprende le notti da A a D−1. Il giorno di partenza non si paga.
- Le date dei periodi e dei blocchi indicano **notti, estremi inclusi**: «dal 1 al 31 agosto» comprende la notte del 31. Le date della simulazione indicano invece **giorni di arrivo e di partenza**.
- Le notti weekend si scelgono per ogni covo con 7 caselle, una per giorno della settimana. All'inizio sono spuntate venerdì e sabato; nei paesi del Golfo, per esempio, il gestore spunterà giovedì e venerdì. Si possono lasciare tutte vuote: il prezzo weekend allora non si usa (vedi Avvisi).

### Prezzo di una notte

Precedenza, la prima che vale decide:

1. La notte cade in un periodo → prezzo del periodo.
2. La notte è tra le notti weekend del covo → prezzo weekend.
3. Altrimenti → prezzo base.

Un periodo vince anche sul weekend: un sabato di agosto 2027 nel «Fienile» costa 150 €, non 130 €.

Una notte bloccata non cambia prezzo: rende il soggiorno non prenotabile (vedi Simulazione).

### Totale di un soggiorno

```
totale = somma dei prezzi delle notti
       − sconto lunga latitanza
       − sconto club
       + supplemento ospiti
       + richieste speciali
       + pulizia
```

- **Sconto lunga latitanza**: si applica solo alla somma dei prezzi delle notti, mai a supplemento, richieste speciali e pulizia. Vale lo scaglione con la soglia più alta raggiunta (notti del soggiorno ≥ soglia; «da 7 notti in su» comprende la settima). Gli scaglioni non si sommano.
- **Sconto club**: solo se l'ospite è del club. Si applica in sequenza, dopo lo sconto lunga latitanza: percentuale del club × (somma delle notti − sconto lunga latitanza). Esempio: 910 € di notti, −10% lunga latitanza = −91,00 €, poi −5% club su 819 € = −40,95 €. Non tocca mai supplemento, richieste speciali e pulizia.
- **Supplemento ospiti**: (ospiti − ospiti inclusi) × supplemento × notti, se gli ospiti superano gli inclusi. È uguale per notti base, weekend e di periodo. Non è mai scontato.
- **Richieste speciali**: somma dei prezzi a soggiorno delle richieste riconosciute (vedi Simulazione). Ogni richiesta conta una volta sola, anche se l'ospite la ripete. Una richiesta «gratis per il club» vale 0 se l'ospite è del club. Non sono mai scontate.
- **Pulizia**: importo fisso per soggiorno. Non dipende da notti né da ospiti. Non è mai scontata.
- Non esistono IVA, tassa di soggiorno, caparra, cauzione.

### Valuta e importi

- Ogni covo ha una valuta. Prezzi, pulizia, supplemento, totale e cambio CovoCoin del covo sono in quella valuta.
- Le valute selezionabili vengono da un dataset fisso nel progetto: le valute in vigore della lista ISO 4217, ognuna con codice e numero di decimali. Sono esclusi metalli preziosi (XAU, XAG, XPT, XPD), codici di prova (XTS, XXX) e unità di conto (come XDR). Il nome della valuta lo dà il browser nella lingua scelta (`Intl.DisplayNames`): CHF diventa «franco svizzero» in italiano, «فرنك سويسري» in arabo.
- I decimali vengono dal dataset, mai dal browser: per il fiorino ungherese (HUF) il motore `Intl` mostra 0 decimali, la norma ISO ne prevede 2.
- Tutti i calcoli si fanno in unità minime intere della valuta, senza virgola mobile: centesimi per l'euro, unità per lo yen (0 decimali), millesimi per il dinaro kuwaitiano (3 decimali).
- Ogni sconto (lunga latitanza e club) si arrotonda all'unità minima della valuta, con la metà per eccesso: 76,025 € → 76,03 €; 16.201,5 JPY → 16.202 JPY. Lo sconto club si calcola sulle notti già scontate e arrotondate.
- **Cambiare la valuta di un covo** non converte gli importi, perché servirebbero tassi di cambio esterni. Prima compare la conferma: «I prezzi non vengono convertiti: 100 € diventano 100 CHF. Gli importi con più decimali di quelli ammessi vengono arrotondati.» Prezzi, periodi, pulizia, supplemento e cambio si arrotondano ai decimali della nuova valuta, con la metà per eccesso. Se un prezzo o il cambio arrotondati diventassero 0, il cambio di valuta viene rifiutato e l'app elenca i campi da correggere.
- Il formato con cui gli importi compaiono è descritto in Lingue e formati.

### Pagamento in CovoCoin

- Si paga solo in CovoCoin. Il totale in CovoCoin è il totale nella valuta del covo diviso per il cambio, **arrotondato sempre per eccesso** a 2 decimali: così il pagamento non copre mai meno del totale.
- Il calcolo parte da unità minime intere: centesimi di CovoCoin = (totale in unità minime × 100) ÷ (cambio in unità minime), con divisione intera; se c'è resto si aggiunge 1.
- Se la divisione è esatta non si aggiunge nulla: 1.079,00 € con cambio 100 € fa 10,79 CovoCoin, non 10,80.
- Esempio con cambio 97 €: 1.079,00 ÷ 97 = 11,1237… → 11,13 CovoCoin, che valgono 1.079,61 €.
- Esempio in yen: 108.800 JPY con cambio 15.000 JPY = 7,2533… → 7,26 CovoCoin.
- Ogni covo ha il proprio cambio, espresso nella sua valuta. Vale per qualsiasi data: un soggiorno nel 2027 usa il cambio di oggi.
- I CovoCoin hanno sempre 2 decimali e seguono il formato numerico della lingua: `10,79 CovoCoin` in italiano, `10.79 CovoCoin` in inglese.

## Listino

La vista **Listino** mostra il covo selezionato e contiene, in quest'ordine:

1. **Covo**: nome, descrizione, valuta (menu con ricerca per codice o per nome), ospiti inclusi nel prezzo, ospiti massimi. Non esiste un campo indirizzo; il campo descrizione mostra il suggerimento «Non scrivere l'indirizzo: chi arriva usa la parola d'ordine.» L'app non prova a riconoscere indirizzi scritti lì.
2. **Prezzi a notte**: prezzo base; prezzo weekend; notti weekend, con 7 caselle (all'inizio venerdì e sabato).
3. **Periodi**: elenco di periodi con nome, dal, al (notti incluse) e prezzo a notte. Si aggiungono, modificano, eliminano. Un clic su un periodo porta il calendario al mese in cui inizia.
4. **Regole di soggiorno**: notti minime; scaglioni di sconto (da N notti, X%), aggiungibili ed eliminabili; pulizia (a soggiorno); supplemento (a notte per ogni ospite oltre gli inclusi).
5. **Club**: nome del club (inventato, mai quello di un'organizzazione reale) e sconto in percentuale sulle notti. Un solo livello di iscrizione.
6. **Richieste speciali**: elenco di richieste, che si aggiungono, modificano, eliminano. Ognuna ha:
   - una o più espressioni in gergo (es. «caffè corretto»);
   - il significato in chiaro (es. «colazione portata al covo»);
   - un prezzo a soggiorno, anche 0;
   - la casella «Gratis per il club».

   Il gergo è inventato e riguarda solo comodità e logistica del soggiorno: niente espressioni reali per droghe, armi o violenza. Le espressioni sono dati del gestore e non si traducono.
7. **Pagamento**: un solo campo, `1 CovoCoin = [100,00] €`, sempre nella valuta del covo. Il nome «CovoCoin» è fisso e non si modifica.
8. **Trasferimento**: parola d'ordine e orario dell'incontro, uguali per tutti i soggiorni del covo.
   - La parola d'ordine compare come `••••` con il pulsante «Mostra», perché il gestore lavora spesso dove altri vedono lo schermo. Gli spazi iniziali e finali vengono tolti.
   - L'orario si sceglie con il selettore d'orario del browser e si mostra nel formato della lingua scelta (in italiano `23:00`).
9. **Date bloccate**: elenco di intervalli con dal, al (notti incluse) e nota facoltativa (es. «blitz in zona»). Si aggiungono, modificano, eliminano. Un blocco può sovrapporsi a un periodo o a un altro blocco: non è un errore.
10. **Calendario**.

Non esiste un prezzo modificabile sulla singola notte. Per cambiare il prezzo di una notte si crea un periodo di una notte sola.

### Calendario

- Griglia mensile con frecce mese precedente / successivo. La settimana parte da lunedì. Si apre sul mese corrente.
- Ogni notte mostra il prezzo e la regola che lo produce: «base», «weekend» o il nome del periodo. Ogni regola ha un colore, con legenda; la regola è sempre anche scritta, quindi il calendario si legge senza distinguere i colori.
- Una notte bloccata mostra «Bloccata» al posto del prezzo.
- Le notti passate sono grigie ma visibili.
- Sotto il calendario: «Prezzo della notte, senza supplemento ospiti, sconto e pulizia.»
- Un clic su una notte apre il modulo «Nuovo periodo» già compilato con quella notte come inizio e fine.

### Salvataggio

- Ogni modifica valida si salva subito nel browser (localStorage) e compare l'indicatore «Salvato». Allo stesso modo si salvano l'elenco dei covi, il covo selezionato e la lingua.
- Una modifica con un errore resta nel campo, segnalata accanto al campo, e non entra nel listino: il listino tiene l'ultimo valore valido.
- La simulazione usa sempre il listino salvato.

## Validazioni

### Errori: bloccano il salvataggio

- Prezzo base, weekend o di un periodo uguale o inferiore a 0.
- Importo con più decimali di quelli della valuta del covo: 100,5 JPY o 12,3456 KWD non sono validi.
- Sconto fuori dall'intervallo 1–99%.
- Periodo senza nome.
- Periodo o blocco con «al» prima di «dal».
- Periodo che si sovrappone a un altro, anche di una sola notte (1–10 ago e 10–20 ago si sovrappongono sulla notte del 10).
- Ospiti inclusi più degli ospiti massimi.
- Notti minime sotto 1.
- Due scaglioni con la stessa soglia.
- Uno scaglione con più notti e uno sconto minore di uno scaglione con meno notti (es. da 7 notti 15%, da 14 notti 10%).
- Cambio vuoto, uguale o inferiore a 0.
- Parola d'ordine vuota (anche se fatta solo di spazi) o più lunga di 60 caratteri. I caratteri si contano come li vede una persona: un'emoji vale 1 (`Intl.Segmenter`).
- Orario dell'incontro vuoto.
- Nome del covo vuoto o uguale a quello di un altro covo.
- Nome del club vuoto. Sconto club fuori dall'intervallo 0–99% (0 è ammesso: un club che offre solo richieste gratis).
- Richiesta speciale senza espressioni o senza significato; espressione vuota.
- Stessa espressione usata due volte nello stesso covo, anche in richieste diverse. Il confronto è quello del riconoscimento (vedi Simulazione): «Caffè corretto» e «caffe corretto» sono la stessa espressione.
- Campo vuoto o non numerico. Notti, soglie e ospiti sono interi da 1 in su; pulizia, supplemento e prezzo delle richieste possono valere 0; prezzi e cambio accettano i decimali della valuta del covo; gli sconti sono percentuali intere.

### Avvisi: compaiono accanto al campo, non bloccano

- Periodo o weekend con prezzo sotto il prezzo base.
- Sconto oltre il 30%.
- Sconto complessivo sulle notti oltre il 30%, con lo scaglione più alto e il club insieme: 1 − (1 − scaglione) × (1 − club). Con 10% e 5% fa 14,5%; con 10% e 25% fa 32,5% → avviso.
- Periodo che cade tutto nel passato.
- Nessuna notte weekend spuntata: il prezzo weekend non si usa.
- Parola d'ordine uguale a quella di un altro covo. L'avviso compare in entrambi i covi.

Non esiste un «costo minimo» del covo: il controllo del sottocosto lo fanno il calendario e la simulazione.

## Simulazione

La vista **Simula soggiorno** è una scheda separata, accanto a «Listino», e lavora sul covo selezionato. È divisa in due colonne:

- **A sinistra, il gestore**: i campi, il conto voce per voce e i motivi per cui un soggiorno non è prenotabile.
- **A destra, «Cosa vede l'ospite»**: i riquadri Pagamento e Trasferimento, che si aggiornano a ogni modifica dei campi o del listino.

In arabo le due colonne si scambiano di posto.

### Campi

- **Arrivo** e **partenza**: selettore di data del browser. Si possono simulare anche date passate. Nessun massimo di notti.
- **Ospiti**: da 1 al numero massimo del covo; un valore oltre il massimo non si può scegliere.
- **Ospite del club**: casella «L'ospite è del club Amici degli amici», con il nome del club del covo. L'iscrizione non si verifica: è una prova.
- **Richieste speciali**: testo libero, scritto come lo scriverebbe l'ospite (vedi Riconoscimento del gergo).
- **Oggi (per la prova)**: data facoltativa che serve solo a provare il trasferimento.
  - Se è vuota vale la data reale del portatile. Accanto al campo compare «Vuoto: si usa la data di oggi, 17/12/2026», con la data nel formato della lingua. Il testo sta accanto e non dentro perché il selettore di data del browser non accetta testo di esempio.
  - Il pulsante «Prova il giorno dell'arrivo» la imposta uguale all'arrivo.
  - Cambia solo il riquadro Trasferimento. Le notti grigie del calendario e l'avviso «periodo nel passato» usano sempre la data reale.
- All'apertura dell'app i campi sono compilati con 28/07/2027 → 04/08/2027, 6 ospiti (o il massimo del covo selezionato, se è più basso), club non spuntato, richieste vuote, «Oggi» vuoto. Nel «Fienile» è un solo soggiorno che attiva tutte le regole di prezzo.
- Tutti i campi restano quando si passa da una scheda all'altra o da un covo all'altro, così si cambia il listino e si torna a vedere il nuovo totale. Non restano da un'apertura all'altra.

### Conto voce per voce

Ordine delle righe: notti raggruppate per regola con le date accanto (giorno e mese abbreviato nella lingua scelta), sconto lunga latitanza, sconto club, supplemento, richieste speciali, pulizia, totale nella valuta del covo, importo da pagare in CovoCoin. Le voci che valgono zero perché non si applicano (nessuno sconto, ospite non del club, nessun ospite oltre gli inclusi, nessuna richiesta) non compaiono. Una richiesta gratis per il club invece compare, a 0, con il prezzo normale barrato.

Esempio in italiano per «Il fienile»: soggiorno E1, ospite del club, richieste «Un caffè corretto e un ombrello nero, grazie».

```
2 notti base (28–29 lug)           × 100 €     200,00 €
2 notti weekend (30–31 lug)        × 130 €     260,00 €
3 notti Caccia all'uomo (1–3 ago)  × 150 €     450,00 €
Sconto lunga latitanza −10% (7 notti)          −91,00 €
Sconto club Amici degli amici −5%              −40,95 €
Supplemento 2 ospiti oltre il 4° × 7 notti     210,00 €
«caffè corretto»: colazione portata al covo
                  inclusa nel club (15,00 € barrato)  0,00 €
«ombrello nero»: arrivo dopo mezzanotte         20,00 €
Pulizia delle impronte                          50,00 €
Totale                                       1.058,05 €
Da pagare in CovoCoin     10,59 CovoCoin  (1 CovoCoin = 100,00 €)
```

Senza club e senza richieste le righe relative spariscono e il totale torna 1.079,00 €. Listino, calendario e righe del conto restano nella valuta del covo.

### Riconoscimento del gergo

- Testo dell'ospite ed espressioni dell'elenco si confrontano dopo la stessa pulizia: tutto in minuscolo, accenti tolti, punteggiatura trasformata in spazi, spazi ripetuti ridotti a uno.
- Un'espressione è riconosciuta se compare come sequenza di parole intere. Nelle lingue scritte senza spazi (cinese, giapponese) basta che compaia.
- Se due espressioni si sovrappongono nello stesso punto del testo, vince la più lunga.
- Ogni richiesta conta una volta sola, anche se l'ospite la ripete o usa due espressioni della stessa richiesta.
- Sotto il campo compare il testo dell'ospite con le espressioni riconosciute evidenziate.
  - Nessuna espressione riconosciuta: «Non riconosciuta: la valuta il gestore.»
  - Almeno una riconosciuta e altro testo intorno: «Il resto del messaggio non ha un prezzo: lo valuta il gestore.»
- La parte non riconosciuta non ha mai un prezzo. Non esiste interpretazione oltre l'elenco del covo: niente sinonimi automatici, niente intelligenza artificiale.

### Soggiorno non prenotabile

- Se il soggiorno è sotto le notti minime, supera gli ospiti massimi o contiene notti bloccate, compare l'avviso «Non prenotabile» con tutti i motivi.
- Il conto, compresa la riga in CovoCoin, resta visibile, segnato «solo indicativo». Anche il riquadro Pagamento è segnato «solo indicativo».
- «Supera gli ospiti massimi» succede quando il gestore abbassa il massimo nel listino, o passa a un covo più piccolo, dopo aver scelto gli ospiti nella simulazione.
- Le notti minime sono una sola regola generale del covo, non per periodo.
- Se la partenza non è dopo l'arrivo, è un errore del campo: il conto non compare e i riquadri dell'ospite mostrano solo «Scegli date valide».

### Riquadro Pagamento

- In grande, l'importo in CovoCoin: «10,59 CovoCoin».
- Sotto, il totale nella valuta del covo e il cambio: «= 1.058,05 € · 1 CovoCoin = 100,00 €».
- «Solo indicativo» se il soggiorno non è prenotabile.
- In fondo: «Pagamento simulato: nessun pagamento reale.»
- Niente pulsante «Paga», indirizzo di wallet o codice QR.

### Riquadro Trasferimento

Il riquadro **Trasferimento** prende il posto dell'indirizzo. «Oggi» è una data senza ora: il giorno dell'arrivo la parola d'ordine è visibile per tutto il giorno, non solo dall'orario dell'incontro. Date e orari seguono la lingua scelta. Il primo caso che vale decide (testi in italiano, dati del «Fienile»):

| Caso | Il riquadro mostra |
|---|---|
| Soggiorno non prenotabile | Nessun trasferimento: il soggiorno non è prenotabile. |
| Oggi prima dell'arrivo | La parola d'ordine sarà disponibile il giorno dell'arrivo (28/07/2027) |
| Oggi uguale all'arrivo | Incontro: 28/07/2027 alle 23:00 · Parola d'ordine: «Il fieno è asciutto». Sotto: «Chi ti viene a prendere ti chiederà la parola d'ordine: senza, niente covo.» |
| Oggi dopo l'arrivo | Trasferimento concluso il 28/07/2027 alle 23:00: la parola d'ordine non vale più. |

Il giorno dell'arrivo la parola d'ordine compare in chiaro: è proprio quello che il gestore vuole provare. La simulazione non controlla la parola d'ordine detta dall'ospite: la regola è spiegata dalla frase sotto l'incontro.

## Lingue e formati

- **Lingue incluse**: italiano (`it`, lingua in cui sono scritti i testi di partenza), inglese (`en`), spagnolo (`es`), francese (`fr`), arabo (`ar`), cinese semplificato (`zh`).
- Tutti i testi dell'interfaccia stanno in un file di traduzione per lingua; nessun testo è scritto direttamente nei componenti. Aggiungere una lingua vuol dire aggiungere un file e la sua voce nel selettore.
- Le traduzioni le scrive chi costruisce l'app e non sono ancora state rilette da madrelingua: vanno rilette prima di un uso reale.
- **Lingua all'apertura**: la prima lingua del browser (`navigator.languages`) la cui lingua principale è tra quelle incluse, quindi `es-MX` apre in spagnolo e `zh-TW` in cinese semplificato. Se nessuna corrisponde, inglese. Dopo la prima scelta vale quella salvata.
- **Selettore della lingua** nell'intestazione, con ogni lingua scritta in quella lingua: Italiano, English, Español, Français, العربية, 中文. «Ripristina dati di prova» non cambia la lingua.
- **Formati**, tutti dal motore `Intl` del browser con la lingua scelta:
  - Date con anno a 4 cifre (`day: "2-digit", month: "2-digit", year: "numeric"`): `28/07/2027` in italiano, `07/28/2027` in inglese, `2027/07/28` in cinese.
  - Orari (`hour: "2-digit", minute: "2-digit"`): `23:00` e `05:30` in italiano, `11:00 PM` e `05:30 AM` in inglese.
  - Importi (`style: "currency"` con la valuta del covo, decimali fissati a quelli del dataset, `useGrouping: "always"`): `1.079,00 €` e `108.800 JPY` in italiano, `€1,079.00` e `¥108,800` in inglese. Il separatore delle migliaia è forzato perché in italiano `Intl` scriverebbe `1079,00 €`.
- **Arabo**: tutta la pagina si specchia (`dir="rtl"`), calendario compreso, con il lunedì nella colonna più a destra. Il browser gestisce la direzione di numeri e importi dentro il testo.
- **La settimana parte da lunedì in tutte le lingue**: la funzione del browser che indica il primo giorno della settimana per paese non c'è su tutti i browser.
- **Limite noto**: i selettori di data e ora sono quelli del browser e seguono la lingua del browser, non quella scelta nell'app.
- **Dati del gestore mai tradotti**: nomi dei covi, descrizioni, nomi dei periodi, note, nome del club, espressioni in gergo con il loro significato e parola d'ordine accettano qualsiasi alfabeto e restano come sono stati scritti. Anche i dati di partenza restano in italiano in ogni lingua («Il fienile», «Caccia all'uomo», «Il fieno è asciutto»).
- **Etichette fisse tradotte** come il resto dell'interfaccia: base, weekend, Sconto lunga latitanza, Sconto club, Pulizia delle impronte, Supplemento, «Cosa vede l'ospite», i nomi delle viste e tutti i messaggi. «CovoCoin» resta uguale in ogni lingua.

## Modalità leggera

- Vale per chi apre l'app, cioè il gestore: l'app non ha una parte usata dagli ospiti.
- **Si attiva da sola** se succede almeno una di queste cose:
  - Solo su Chrome ed Edge, gli unici browser che offrono la Network Information API: `effectiveType` è `2g` o `slow-2g`, `saveData` è attivo, oppure `rtt` è di 600 ms o più. Il controllo avviene all'apertura e a ogni evento `change` della connessione.
  - Su tutti i browser: il caricamento della pagina ha richiesto più di 3 secondi (`loadEventEnd` della voce `navigation` della Performance API), oppure il browser è offline (`navigator.onLine` falso o evento `offline`).
- Una volta attiva resta accesa fino alla prossima apertura dell'app, anche se la connessione migliora: così non si accende e spegne di continuo.
- **Cosa cambia**: niente animazioni, transizioni né ombre; il calendario disegna solo il mese visibile; il cambio di scheda è immediato. In cima compare «Modalità leggera: connessione lenta» con il pulsante «Disattiva».
- **Interruttore manuale** «Modalità leggera» nell'intestazione, per accenderla o spegnerla a mano e provarla. Dopo una scelta manuale (interruttore o «Disattiva») il rilevamento automatico si ferma fino alla prossima apertura.
- **Sempre, per tutti**, anche fuori dalla modalità leggera:
  - un service worker salva l'app nel browser alla prima visita, così dopo si apre e funziona anche senza rete; una nuova versione pubblicata arriva alla visita successiva;
  - l'app pesa al massimo 150 KB compressi (gzip) in tutto, dataset delle valute e traduzioni compresi, senza immagini né font esterni.

## Dati di partenza e ripristino

L'app si apre con due covi. Il covo selezionato è «Il fienile».

**«Il fienile»**

- Descrizione: con doppia uscita sul retro. Ospiti massimi 6, ospiti inclusi 4.
- Valuta: EUR.
- Prezzo base 100 € a notte, weekend 130 €. Notti weekend: venerdì e sabato.
- Periodo «Caccia all'uomo», notti dal 1 al 31 agosto 2027: 150 € a notte.
- Notti minime: 2.
- Scaglione: 10% da 7 notti in su.
- Pulizia delle impronte: 50 € a soggiorno.
- Supplemento: 15 € a notte per ogni ospite oltre il quarto.
- Nessuna data bloccata.
- Club: «Amici degli amici», sconto 5%.
- Richieste speciali:

  | Espressione | Significato | Prezzo | Gratis per il club |
  |---|---|---|---|
  | «caffè corretto» | colazione portata al covo | 15 € | sì |
  | «aria di montagna» | uscita sul retro lasciata aperta tutta la notte | 30 € | no |
  | «ombrello nero» | arrivo dopo mezzanotte | 20 € | no |

- Cambio: 1 CovoCoin = 100 €.
- Parola d'ordine: «Il fieno è asciutto». Orario dell'incontro: 23:00.

**«La cantina»**

- Descrizione: botola sotto la botte. Ospiti massimi 3, ospiti inclusi 2.
- Valuta: JPY (0 decimali).
- Prezzo base 12.000 JPY a notte, weekend 15.000 JPY. Notti weekend: venerdì e sabato.
- Periodo «Settimana del blitz», notti dal 10 al 16 gennaio 2027: 18.000 JPY a notte.
- Notti minime: 1.
- Scaglione: 15% da 5 notti in su.
- Pulizia delle impronte: 3.000 JPY a soggiorno.
- Supplemento: 2.000 JPY a notte per ogni ospite oltre il secondo.
- Data bloccata: notti dall'1 al 3 gennaio 2027, nota «controlli di Capodanno».
- Club: «Amici degli amici», sconto 10%.
- Richieste speciali:

  | Espressione | Significato | Prezzo | Gratis per il club |
  |---|---|---|---|
  | «botte piena» | scorta di provviste per tutto il soggiorno | 2.500 JPY | no |
  | «gatto nero» | arrivo dopo mezzanotte | 1.500 JPY | no |

- Cambio: 1 CovoCoin = 15.000 JPY.
- Parola d'ordine: «La botte è vuota». Orario dell'incontro: 05:30.

Il pulsante **«Ripristina dati di prova»** sta nell'intestazione di entrambe le viste. Chiede conferma, poi cancella ogni modifica, ricarica i due covi di partenza ed elimina quelli aggiunti, seleziona «Il fienile», riporta la simulazione al soggiorno di esempio e svuota «Oggi». Non cambia la lingua.

## Esempi di verifica

Dati di partenza, salvo dove indicato. Totali calcolati con uno script indipendente dall'app. Importi e date nel formato italiano.

### Il fienile (EUR)

| # | Soggiorno | Ospiti | Conto | Totale | Esito |
|---|---|---|---|---|---|
| E1 | mer 28 lug → mer 4 ago 2027 | 6 | 2 base 200 + 2 weekend 260 + 3 Caccia all'uomo 450 = 910; sconto −91; supplemento 2 × 15 × 7 = 210; pulizia 50 | **1.079,00 €** | Prenotabile |
| E2 | lun 30 ago → gio 2 set 2027 | 2 | 2 Caccia all'uomo 300 (30 e 31 ago) + 1 base 100 (1 set); pulizia 50 | **450,00 €** | Prenotabile |
| E3a | lun 1 mar → dom 7 mar 2027 (6 notti) | 2 | 4 base 400 + 2 weekend 260 = 660; nessuno sconto; pulizia 50 | **710,00 €** | Prenotabile |
| E3b | lun 1 mar → lun 8 mar 2027 (7 notti) | 2 | 5 base 500 + 2 weekend 260 = 760; sconto −76; pulizia 50 | **734,00 €** | Prenotabile |
| E4 | ven 5 mar → sab 6 mar 2027 | 2 | 1 weekend 130; pulizia 50 | 180,00 € (solo indicativo) | Non prenotabile: sotto il minimo di 2 notti |
| E5 | ven 5 mar → dom 7 mar 2027 | 5 | 2 weekend 260; supplemento 1 × 15 × 2 = 30; pulizia 50 | **340,00 €** | Prenotabile |
| E6a | gio 9 set → sab 11 set 2027, con blocco notti 10–12 set | 2 | 1 base 100 + 1 weekend 130; pulizia 50 | 280,00 € (solo indicativo) | Non prenotabile: notte del 10 set bloccata |
| E6b | mer 8 set → ven 10 set 2027, con blocco notti 10–12 set | 2 | 2 base 200; pulizia 50 | **250,00 €** | Prenotabile (si parte il giorno bloccato) |
| E7 | lun 1 mar → lun 8 mar 2027, con prezzo base 100,05 € | 2 | 5 base 500,25 + 2 weekend 260 = 760,25; sconto 10% = 76,025 → −76,03; pulizia 50 | **734,22 €** | Prenotabile (arrotondamento) |
| E8 | come E1, poi ospiti massimi portati a 5 nel listino | 6 | come E1 | 1.079,00 € (solo indicativo) | Non prenotabile: troppi ospiti |
| E9 | ven 5 mar → dom 7 mar 2027, con notti weekend giovedì e venerdì | 2 | 1 weekend 130 (ven 5) + 1 base 100 (sab 6); pulizia 50 | **280,00 €** (con venerdì e sabato sarebbe 310,00 €) | Prenotabile |

### La cantina (JPY)

| # | Soggiorno | Ospiti | Conto | Totale | Esito |
|---|---|---|---|---|---|
| C1 | mer 6 gen → mer 13 gen 2027 | 3 | 2 base 24.000 + 2 weekend 30.000 + 3 Settimana del blitz 54.000 = 108.000; sconto 15% −16.200; supplemento 1 × 2.000 × 7 = 14.000; pulizia 3.000 | **108.800 JPY** | Prenotabile |
| C2 | gio 31 dic 2026 → sab 2 gen 2027 | 2 | 1 base 12.000 (31 dic) + 1 weekend 15.000 (ven 1 gen); pulizia 3.000 | 30.000 JPY (solo indicativo) | Non prenotabile: notte dell'1 gen bloccata |
| C3 | dom 17 gen → lun 18 gen 2027 | 2 | 1 base 12.000; pulizia 3.000 | **15.000 JPY** | Prenotabile (minimo 1 notte) |
| C4 | come E1 (28 lug → 4 ago 2027), passando dal «Fienile» alla «Cantina» | 6 | 5 base 60.000 + 2 weekend 30.000 = 90.000; sconto 15% −13.500; supplemento 4 × 2.000 × 7 = 56.000; pulizia 3.000 | 135.500 JPY (solo indicativo) | Non prenotabile: troppi ospiti (massimo 3) |
| C5 | come C1, con prezzo base 12.005 JPY | 2 | 2 base 24.010 + 2 weekend 30.000 + 3 Settimana del blitz 54.000 = 108.010; sconto 15% = 16.201,5 → −16.202; pulizia 3.000 | **94.808 JPY** | Prenotabile (arrotondamento a 0 decimali) |

### Pagamento in CovoCoin

| Soggiorno | Totale | Cambio | Da pagare | Perché |
|---|---|---|---|---|
| E1 | 1.079,00 € | 100 € | **10,79 CovoCoin** | Divisione esatta: nessun arrotondamento |
| E1 | 1.079,00 € | 97 € | **11,13 CovoCoin** | 11,1237… per eccesso; valgono 1.079,61 € |
| E7 | 734,22 € | 100 € | **7,35 CovoCoin** | 7,3422 per eccesso |
| E4 | 180,00 € | 100 € | 1,80 CovoCoin (solo indicativo) | Non prenotabile |
| C1 | 108.800 JPY | 15.000 JPY | **7,26 CovoCoin** | 7,2533… per eccesso |
| C3 | 15.000 JPY | 15.000 JPY | **1,00 CovoCoin** | Divisione esatta |
| C4 | 135.500 JPY | 15.000 JPY | 9,04 CovoCoin (solo indicativo) | 9,0333… per eccesso; non prenotabile |
| C5 | 94.808 JPY | 15.000 JPY | **6,33 CovoCoin** | 6,3205… per eccesso |

### Trasferimento

E1 nel «Fienile», arrivo 28/07/2027:

| Oggi | La sezione mostra |
|---|---|
| Vuoto, finché la data reale è prima del 28/07/2027 | La parola d'ordine sarà disponibile il giorno dell'arrivo (28/07/2027) |
| 27/07/2027 | La parola d'ordine sarà disponibile il giorno dell'arrivo (28/07/2027) |
| 28/07/2027 (anche col pulsante «Prova il giorno dell'arrivo») | Incontro: 28/07/2027 alle 23:00 · Parola d'ordine: «Il fieno è asciutto» |
| 29/07/2027 | Trasferimento concluso il 28/07/2027 alle 23:00: la parola d'ordine non vale più. |
| E4 con Oggi 05/03/2027, il giorno dell'arrivo | Nessun trasferimento: il soggiorno non è prenotabile. |

Nella «Cantina»: C1 con Oggi 06/01/2027 mostra «Incontro: 06/01/2027 alle 05:30 · Parola d'ordine: «La botte è vuota»».

### Club e richieste speciali

| # | Soggiorno | Club | Richieste scritte dall'ospite | Conto | Totale | CovoCoin |
|---|---|---|---|---|---|---|
| E10 | come E1 | sì | — | notti 910 − 91 lunga latitanza − 40,95 club (5% di 819); supplemento 210; pulizia 50 | **1.038,05 €** | **10,39** |
| E11 | come E1 | sì | «Un caffè corretto e un ombrello nero, grazie» | come E10; caffè corretto 0 (15 barrato, incluso nel club); ombrello nero 20 | **1.058,05 €** | **10,59** |
| E12 | come E1 | no | «Un caffè corretto e un ombrello nero, grazie» | come E1; caffè corretto 15; ombrello nero 20 | **1.114,00 €** | **11,14** |
| E13 | come E7 (prezzo base 100,05 €) | sì | — | notti 760,25 − 76,03 − 34,21 club (5% di 684,22 = 34,211); pulizia 50 | **700,01 €** | **7,01** (7,0001 per eccesso) |
| E14 | come E2 (3 notti) | sì | — | notti 400, nessuno sconto lunga latitanza, − 20,00 club; pulizia 50 | **430,00 €** | **4,30** |
| C6 | come C1 | sì | «Vorrei la BOTTE PIENA. Gatto nero!» | notti 108.000 − 16.200 − 9.180 club (10% di 91.800); supplemento 14.000; botte piena 2.500; gatto nero 1.500; pulizia 3.000 | **103.620 JPY** | **6,91** |

Riconoscimento del gergo nel «Fienile»:

- «CAFFÈ CORRETTO!!» → riconosciuta (maiuscole, accento e punteggiatura non contano).
- «caffè corretto, anzi due: caffè corretto» → una sola riga «caffè corretto».
- «una caffettiera corretta» → «Non riconosciuta: la valuta il gestore.» (contano le parole intere).
- «Un caffè corretto e un cuscino morbido» → riga «caffè corretto» più «Il resto del messaggio non ha un prezzo: lo valuta il gestore.»
- Nuova richiesta con l'espressione «Caffe corretto» → errore: espressione già usata in questo covo.
- Sconto club portato al 25% → avviso: sconto complessivo sulle notti 32,5%.

### Modalità leggera

- Interruttore «Modalità leggera» acceso a mano → niente animazioni né ombre, scritta in cima.
- Dopo una prima visita, rete impostata su «Offline» negli strumenti per sviluppatori del browser e pagina ricaricata → l'app si apre lo stesso e la modalità leggera è attiva.
- Su Firefox o Safari con rete lenta → si attiva solo se il caricamento supera 3 secondi.
- «Disattiva» → resta spenta fino alla prossima apertura, anche se la connessione resta lenta.
- Build pubblicata: peso totale compresso non oltre 150 KB.

### Covi, valute e lingue

- «Nuovo covo» con «Il fienile» selezionato crea «Copia di Il fienile», con gli stessi dati; l'avviso «parola d'ordine uguale a quella di un altro covo» compare in entrambi. Una seconda copia si chiama «Copia di Il fienile (2)».
- Rinominare la copia in «il fienile » → errore: nome già usato.
- Con un solo covo rimasto, «Elimina covo» è disattivato.
- Listino di E7 (prezzo base 100,05 €) passato da EUR a JPY, dopo la conferma: prezzo base 100 JPY, weekend 130 JPY, Caccia all'uomo 150 JPY, pulizia 50 JPY, supplemento 15 JPY, cambio 100 JPY. Nessuna conversione.
- Covo in KWD: prezzo 12,345 valido, 12,3456 errore. Covo in HUF: 1.234,50 valido (2 decimali, dal dataset).
- E1 in inglese: totale `€1,079.00`, `10.79 CovoCoin`, incontro `07/28/2027` alle `11:00 PM`.
- Browser in `es-MX` → spagnolo; `zh-TW` → cinese semplificato; `de-DE` → inglese.
- In arabo la pagina è specchiata e nel calendario il lunedì è la colonna più a destra.

### Validazione e calendario

- Nuovo periodo «Fine estate» dal 31 ago al 5 set 2027 → errore: si sovrappone a «Caccia all'uomo» sulla notte del 31.
- Ospiti inclusi 7 con ospiti massimi 6 → errore.
- Scaglioni «da 7 notti 15%» e «da 14 notti 10%» → errore sul secondo.
- Periodo con prezzo 90 € → avviso «sotto il prezzo base», il periodo si salva.
- Cambio 0 € → errore.
- Parola d'ordine fatta solo di spazi, oppure di 61 caratteri → errore. Una parola d'ordine di 60 emoji è valida.
- Orario dell'incontro cancellato → errore.
- Tutte le caselle delle notti weekend vuote → avviso, il listino si salva.
- Calendario del «Fienile», luglio 2027: sabato 31 mostra «130 € · weekend». Agosto 2027: domenica 1 mostra «150 € · Caccia all'uomo», sabato 7 mostra «150 € · Caccia all'uomo».
- Calendario della «Cantina», gennaio 2027: venerdì 1 mostra «Bloccata», venerdì 8 mostra «15.000 JPY · weekend», domenica 10 mostra «18.000 JPY · Settimana del blitz».

## Fuori scope

- Telefono e tablet sotto i 1024 px.
- Prenotazioni reali, pagamenti, ospiti registrati.
- IVA, tassa di soggiorno, caparra, cauzione.
- Prezzo modificabile sulla singola notte; notti minime per periodo.
- Costo minimo del covo e allarmi di sottocosto.
- Account, più utenti, sincronizzazione, esportazione, backup.
- Pulsante «Paga», indirizzo di wallet, codice QR; cambio o quotazioni crypto presi dalla rete; nome della moneta modificabile.
- Conversione degli importi tra valute; tassi di cambio tra valute diverse dal CovoCoin.
- Indirizzo del covo e luogo d'incontro.
- Invio della parola d'ordine via SMS, email o chat; controllo della parola d'ordine detta dall'ospite; parola d'ordine diversa per ogni soggiorno.
- Traduzione dei dati inseriti dal gestore; lingue oltre le sei incluse (si aggiungono con un file).
- Selettori di data e ora fatti su misura; primo giorno della settimana diverso per paese.
- Più livelli di iscrizione al club; verifica dell'iscrizione; club condivisi tra covi; organizzazioni criminali reali.
- Interpretazione del testo oltre l'elenco del covo (sinonimi automatici, intelligenza artificiale); gergo reale per droghe, armi o violenza.
- Modalità leggera per gli ospiti (l'app non ha una parte per loro); ottimizzazione di immagini (l'app non ne ha).

## Vincoli tecnici

- **Tutto in HTML, nel browser.** L'app è HTML, CSS e JavaScript che girano interamente nel browser. Niente server, funzioni serverless, database o variabili d'ambiente.
- **React facoltativo.** Vanno bene sia JavaScript senza framework sia React. Se si usa React, si installa come dipendenza e si impacchetta con Vite: mai caricato da una CDN.
- **Solo dati mock.** Gli unici dati sono quelli di partenza di questo brief, scritti nel codice, più le modifiche del gestore salvate nel browser (localStorage). Nel progetto ci sono anche due dataset fissi: le valute ISO 4217 con i loro decimali e i file di traduzione.
- **Nessun collegamento esterno.** L'app non fa richieste verso altri domini: niente CDN, font web, analytics, API. Se una funzione avesse bisogno di un servizio esterno (quotazioni, mappe, invio di messaggi), si simula con un dataset fisso dentro il progetto. Con il perimetro attuale non ne serve nessuno: il cambio CovoCoin lo scrive il gestore, la data di oggi viene dall'orologio del portatile, nomi delle valute e formati vengono dal motore `Intl` già presente nel browser.
- **Pubblicazione su Vercel solo importando il repository Git**, senza configurazione:
  - senza React: `index.html` nella radice del progetto, nessun passo di build;
  - con React: progetto Vite standard (`package.json` con lo script `build`, output in `dist`), che Vercel riconosce da solo;
  - niente `vercel.json`: le due viste sono schede nella stessa pagina, senza percorsi nell'URL, quindi non servono regole di riscrittura.
- **Prestazioni.** Un service worker (`sw.js`, servito dalla radice del sito: nella radice del progetto senza React, in `public/` con Vite) salva l'app nel browser alla prima visita. Peso massimo 150 KB compressi in tutto. Dettagli in Modalità leggera.
