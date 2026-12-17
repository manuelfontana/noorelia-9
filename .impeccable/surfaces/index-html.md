---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: index.html (Listino + Simula soggiorno)

Scope: the single-file pricing tool. Mode: Operate. Minimum width 1024 px (BRIEF.md: phone out of scope).
Audience/job: non-expert hideout manager, laptop, twice a month; sets the listino, then simulates a stay and reads the total item by item.
Constraints: BRIEF.md is the single source of rules, validations and behaviours (weekend fixed Fri/Sat; click on a night opens «Nuovo periodo»; reset asks confirmation; simulation not persisted across openings). Italian UI, no network requests, localStorage only, keyboard-only use with Tab and Enter.
Memorable moment: changing a rule ticks the nights it touched, each showing «era X €», with Annulla in the last-change bar (addition beyond BRIEF.md, not in its out-of-scope list).
Unresolved: none blocking. Index month tabs and undo are additions beyond BRIEF.md.

## Direction contract

THESIS: The listino is a libro mastro: every night is a written entry, every rule a column you can check; every number names the rule that produced it. It refuses the platform pricing calendar (white rounded cards, numbers with no origin).

OWN-WORLD: Pale green ledger paper, faint blue horizontal ruling, thin double red rules fencing the amount columns and under section headings. Ink grammar is the state system: blue ink = what the manager wrote (every editable value), black = calculated, red = what is taken away (discount, blocked nights struck with a diagonal, errors). Black cloth binding as the top bar with a white paper label in a red double border (Bodoni Moda for the label, month titles, statement title and «Totale»). Month index tabs down the sheet's right edge; each rule owns a colour bar on its cells, each period an index-tab colour.

STORY: The manager opens on the current month written night by night, edits a blue figure, sees «Salvato», the touched nights ticked with «era X €», and can undo; then turns to Simula soggiorno and reads the stay as a ledger account (nights grouped by rule, discount in red, supplement, cleaning) down to a double-underlined Totale, or a «Non prenotabile» notice with every reason and a «Solo indicativo» stamp.

FIRST VIEWPORT: Sticky black binding: covo label left, Listino/Simula soggiorno as paper tabs, «Salvato» and «Ripristina dati di prova» right. Below: left column (340–420 px) of rule accounts in BRIEF.md order (Covo, Prezzi a notte, Periodi, Regole di soggiorno, Pagamento, Trasferimento, Date bloccate; the calendar is the 8th part, on the right) with blue-ink amounts in a red-ruled column; right, the month sheet: 7 columns of night cells (date, price, rule written), legend above, the pinned note «Prezzo della notte, senza supplemento ospiti, sconto e pulizia.» below, index tabs on the right edge. Primary action: edit a blue amount.

FORM: Libro mastro, position 1 on my ordered list (user chose the IMPECCABLE'S PICK card over the rolled Quadro di comando); seed key 4a3e0f62. Signature interaction: pencil tick + «era X €» on changed nights, last-change bar with Mostra and Annulla.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

SIMULA SOGGIORNO (added 2026-12-17 with BRIEF.md CovoCoin + Trasferimento): form in a sticky left column (Arrivo, Partenza, Ospiti, «Oggi (per la prova)» with the real date ghosted in grey, «Prova il giorno dell'arrivo»); right, the ledger statement: bill in euro, then «Da pagare in CovoCoin» as the one cloth-dark emphasised row (rate written beside it, rounding explained below), then the Trasferimento account under a double red rule: one written state line, or on arrival day a paper slip with meeting time and password in ledger lettering. No address anywhere. Seed key 4a3e0f62 corroborated in the session transcript (roll output: mode operate, approved pool c3b204a1eed6).
