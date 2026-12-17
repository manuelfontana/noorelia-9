---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: index.html (Listino + Simula soggiorno)

Scope: the pricing tool, plain HTML/CSS/JS (index.html + styles.css + app scripts + sw.js), no build. Mode: Operate. Minimum width 1024 px.
Audience/job: non-expert hideout manager, laptop, twice a month, borrowed connection; sets the listino of one of several covi, then simulates a stay and reads the bill line by line, next to what the guest would receive.
Constraints: BRIEF.md is the single source of rules, validations, behaviours, languages (it, en, es, fr, ar RTL, zh), currencies, club, slang requests, light mode, service worker, 150 KB gzip budget, no requests to other domains, localStorage only, keyboard use with Tab and Enter.
User asked (2026-12-17): replace Libro mastro; more visible irony on the fiction (CovoCoin, parola d'ordine, gergo); fewer lines and colours, clearer prices and total.
Memorable moment: a rule change re-types the touched nights as fresh teleprinter strips with «era X» in stamp red; the guest's telegrams re-type on every change.
Unresolved: none blocking.

## Direction contract

THESIS: Every price arrives as a telegram: the listino is the form, each rule a teleprinter strip glued on it, the bill and the guest's messages are telegrams ending in STOP. It refuses the platform pricing panel (white rounded cards, numbers with no origin) and the ruled ledger of the previous round.

OWN-WORLD: Black header band; form ground in white paper #FAFAF7 with one black hairline per section; telegraph yellow #F2C400 as a full field only on the «Cosa vede l'ospite» column and on message strips; every number in black ink; stamp red #D0201E only for what is taken away, blocked or void (discounts, «Bloccata», rotated NON PRENOTABILE stamp). Strips: white paper on yellow or black hairline on white, hand-cut ends, B612 Mono uppercase (self-hosted, Latin subset); fields and labels in system sans, sentence case. Calendar rules told apart by strip texture (plain, dashed, hatched) plus the written word; periods add their name. Raises kept: one ink for numbers (Ikeda); one size ramp where CovoCoin is the largest figure, then total, then night prices (star atlas); one telegram in front per guest card (vertical feed); no label repeated (Saville).

STORY: The manager opens on the current month, edits a price, sees «Salvato» and the touched nights re-typed with «era X»; switches covo or language from the header; turns to Simula soggiorno and reads the bill on the left and, on the yellow right column, the two telegrams the guest would get: payment in CovoCoin and the transfer with the password on arrival day.

FIRST VIEWPORT: Black header: covo selector + Nuovo/Elimina, tabs Listino / Simula soggiorno, language selector, light-mode switch, «Salvato», «Ripristina dati di prova». Listino: left column 400 px with the form sections in BRIEF order; right, the month grid of strip cells (day, large price, rule word), legend and the pinned note below. Simula: left (fields band on top, bill below), right yellow column 38% wide with Pagamento and Trasferimento telegrams. Primary action: edit a price / pick dates.

FORM: Telegramma, position 5 of my ordered list (Televideo, bar price letterboard, Smorfia, ricevuta fiscale, Telegramma, hotel key rack, pizzino); seed key e2f9f05c. Signature interaction: changed nights re-type as a strip sliding out of the teleprinter (180 ms, ease-out, off in light mode and reduced motion) with «era X» in red; guest telegrams re-type on change.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
