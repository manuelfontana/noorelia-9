---
name: Prezzi del covo
description: Il listino di un covo per latitanti, dove ogni prezzo arriva come un telegramma.
---

<!-- SEED: established with the user before implementation; re-run /impeccable document once there's code to capture the actual tokens and components. -->

# Design System: Prezzi del covo

Direzione scelta dall'utente il 17/12/2026: **Telegramma** (seed key `e2f9f05c`). Sostituisce il «Libro mastro» dell'`index.html` attuale. Obiettivi dichiarati dall'utente: la finzione (CovoCoin, parola d'ordine, gergo) deve vedersi di più e con ironia; prezzi e totale più leggibili, con meno righe e meno colori. La strategia della singola schermata sta in `.impeccable/surfaces/index-html.md`.

## Overview

Ogni prezzo arriva come un telegramma. Il listino è il modulo; ogni regola è una striscia di telescrivente incollata sul modulo; il conto e i messaggi all'ospite sono telegrammi che finiscono con STOP. Il mondo rifiuta il pannello prezzi delle piattaforme (schede bianche arrotondate, numeri senza origine) e il registro contabile a righe.

- **Materiali**: testata nera; fondo del modulo bianco carta; giallo telegrafo come campo pieno; strisce di carta con le estremità tagliate a mano; timbro rosso a inchiostro.
- **Ironia**: sta nei testi dei telegrammi (maiuscole, STOP, frasi corte) e nel timbro, non in decorazioni aggiunte.
- **Movimento**: un solo gesto firma. Una notte o un messaggio che cambia viene «ribattuto»: la striscia esce dalla telescrivente da sinistra (circa 180 ms, ease-out esponenziale). Nessun movimento in modalità leggera e con `prefers-reduced-motion`.
- **Immagini**: nessuna. Il mondo è fatto di tipografia, campi di colore e strisce.

## Colors

Strategia: **Restrained** con un campo pieno. Neutri carta e nero, un giallo che possiede una sola regione, un rosso riservato a un solo significato.

### Primary
- **Giallo telegrafo** (#F2C400): campo pieno solo sulla colonna «Cosa vede l'ospite» e sotto le strisce dei messaggi. Mai come colore di testo, mai su pulsanti generici.

### Secondary
- **Rosso timbro** (#D0201E): solo ciò che toglie, blocca o annulla (sconti, «Bloccata», timbro NON PRENOTABILE, errori, «era X» sulle notti ribattute).

### Neutral
- **Carta del modulo** (#FAFAF7): fondo di lavoro del gestore e delle strisce.
- **Inchiostro** (#141414): testo, numeri, testata, filetti di sezione.
- Grigi di servizio (testo secondario, notti passate, bordi dei campi): [to be resolved during implementation], ricavati dall'inchiostro e verificati ad almeno 4,5:1 sul fondo dove compaiono.

### Named Rules
**La regola dell'inchiostro unico.** Tutti i numeri sono in inchiostro nero; il colore non distingue mai un importo da un altro, tranne il rosso per ciò che si toglie.

**La regola del rosso che toglie.** Il rosso timbro ha un solo significato: meno, bloccato, annullato, sbagliato. Non decora.

**La regola del giallo che parla all'ospite.** Il giallo pieno appartiene a ciò che l'ospite riceverebbe. Se il gestore lo vede nella sua colonna, è un errore.

## Typography

- **Telescrivente** (B612 Mono, OFL, self-hosted in `fonts/b612mono-regular.woff2` e `fonts/b612mono-bold.woff2`, sottoinsieme latino; licenza in `fonts/OFL-B612Mono.txt`): testi dei telegrammi e delle strisce, in maiuscolo; titoli di sezione; cifre grandi dei totali.
- **Modulo** (font di sistema sans, `system-ui`): campi, etichette, note, conto voce per voce, in minuscolo normale.
- Arabo e cinese: il sottoinsieme non ha quei glifi, quindi ricadono sui font di sistema; le maiuscole non si applicano.
- Cifre tabellari (`font-variant-numeric: tabular-nums`) in ogni colonna di importi.

### Hierarchy
Una sola scala di grandezze per i numeri: l'importo in CovoCoin è il numero più grande della pagina, poi il totale nella valuta del covo, poi i prezzi delle notti nel calendario, poi le righe del conto. Dimensioni esatte: [to be resolved during implementation].

### Named Rules
**La regola delle maiuscole sui messaggi.** Il monospazio maiuscolo compare solo dove c'è un messaggio (strisce, telegrammi, titoli). Campi, etichette e conto restano in testo normale: è la condizione della leggibilità.

**La regola dell'etichetta unica.** Nessuna etichetta ripetuta: il conto nomina la regola una volta, il calendario la richiama con la stessa parola.

## Layout

- Larghezza minima 1024 px, nessun layout da telefono.
- **Listino**: colonna sinistra del modulo (circa 400 px) con le sezioni nell'ordine di `BRIEF.md`; a destra il calendario del mese, una cella-striscia per notte (giorno, prezzo grande, parola della regola).
- **Simula soggiorno**: due colonne. A sinistra il gestore (campi in alto, conto sotto); a destra la colonna gialla «Cosa vede l'ospite», circa 38% della larghezza, con i telegrammi Pagamento e Trasferimento. In arabo le colonne si scambiano e l'intera pagina si specchia.
- Un solo telegramma in primo piano per riquadro dell'ospite: quello che vale per «Oggi».
- Gruppi stretti, separazioni ampie, più spazio sopra un titolo che sotto. Valori di spaziatura: [to be resolved during implementation].

## Elevation & Depth

Mondo piatto di carta. La profondità la danno la sovrapposizione delle strisce sul modulo e un filetto nero di sezione, non le ombre. Se serve un'ombra (striscia sollevata durante la ribattitura), è morbida e con offset: mai un alone colorato, mai un'ombra piena senza sfocatura.

### Named Rules
**La regola del filetto unico.** Una sola linea nera sottile per sezione. Niente doppie righe, niente griglie decorative.

## Shapes

Angoli vivi (0 px) su moduli, campi e pulsanti. Le strisce hanno le estremità tagliate a mano (taglio leggermente obliquo o irregolare, disegnato, non poligoni complessi). Il timbro NON PRENOTABILE è un rettangolo con bordo doppio, ruotato di pochi gradi.

Regole del calendario distinte da tre trame di striscia più la parola scritta: **base** liscia, **weekend** tratteggiata, **periodo** a righe oblique con il nome del periodo. Notte bloccata: striscia barrata in rosso con «Bloccata».

## Do's and Don'ts

### Do:
- Scrivi i messaggi all'ospite come telegrammi: frasi corte, maiuscole, STOP in fondo.
- Tieni i numeri in nero e grandi, con la scala unica descritta in Typography.
- Usa il rosso timbro solo per ciò che si toglie, si blocca o si annulla.
- Personalizza selezione del testo, cursore, anelli di focus e barre di scorrimento con i colori del mondo.
- Spegni ogni animazione in modalità leggera e con `prefers-reduced-motion`.

### Don't:
- Non usare schede bianche arrotondate con ombra, né il registro a righe verdine del design precedente.
- Non mettere il giallo nella colonna del gestore, né il monospazio maiuscolo su campi ed etichette.
- Non aggiungere un terzo colore decorativo: le regole si distinguono con trame e parole.
- Non usare emoji o caratteri Unicode al posto delle icone: icone disegnate, un solo spessore di tratto.
- Non caricare font o risorse da altri domini: il font è nel progetto.
