# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Runs entirely in the browser: plain HTML/CSS/JS, or React bundled with Vite (never from a CDN). No server, no requests to other domains (no CDN, web fonts, analytics, APIs), mock data only. Deploys to Vercel by importing the Git repo, no configuration. Details: `BRIEF.md` → Vincoli tecnici.

## Users

A manager of one or two "covi" (hideouts rented to people who don't want to be found). Not a pricing expert. Opens the screen from a laptop a couple of times a month, from a connection that isn't theirs.

## Product Purpose

A pricing screen inside a small management tool for hideout managers. It lets the manager set the whole price list (listino) and then, in a separate function, pretend to be a guest and simulate a stay to see what it would cost, line by line. Platforms can't be used, so the manager never otherwise knows what a guest will actually pay. Success: the manager can set rules and trust the total, because a wrong rule means a week sold below cost to people you can't ask for the difference.

## Positioning

Every night's price is explained by the rule that produced it, and every stay total is shown item by item. Nothing is a black box.

## Operating Context

- Infrequent use (a couple of times a month): the screen must be self-explanatory on each visit, without remembered conventions.
- Laptop, borrowed/foreign connection: no requests to other domains; data stays in the browser.
- Seed data loads on open. A "Ripristina dati di prova" button, always reachable, wipes every change and reloads the seed.

## Capabilities and Constraints

Multiple hideouts: each has its own complete listino and currency; a selector in the header switches between them.

Listino (rules, per hideout):
- Currency of the listino (any active ISO 4217 currency; decimals from a fixed dataset).
- Base nightly price, weekend nightly price (weekend nights configurable per hideout, default Fri+Sat), special periods with their own nightly price.
- Minimum nights, long-stay discounts, cleaning fee.
- Per-night supplement for each guest beyond an included number; maximum guests.
- Blocked dates (hideout unavailable).
- Calendar showing the price of every night.
- Fictional game mechanics: hand-typed CovoCoin exchange rate (payment is crypto-only); transfer password and meeting time. The hideout's address is never shown or stored.
- Fictional club (invented name, default "Amici degli amici"): discount on nights applied after the long-stay discount, plus special requests free for members.
- Special requests in invented slang: expression(s) → plain meaning → price per stay; recognised in the guest's free text from a fixed per-hideout list (no AI).

Simulation (separate function): choose arrival, departure, number of guests; see what the guest would pay, item by item.
- Two columns: the manager's inputs and bill on one side, "Cosa vede l'ospite" on the other with a Payment card (CovoCoin total, simulated, no pay button) and a Transfer card that reveals meeting time and password only on the arrival day; an optional "today" date lets the manager test every case.
- Club checkbox and free-text special requests.

Light mode: switches on automatically on slow or unstable connections (Network Information API where available, slow page load, offline); manual toggle. A service worker caches the app for offline use; 150 KB compressed budget.

Calculation rules, validations, simulation behavior and verification examples: see `BRIEF.md` (single source, user-approved via grilling, 2026-12-17). Weekend nights are configurable per hideout (default Friday and Saturday nights).

- Persistence: browser only (localStorage) until "Ripristina dati di prova".

Seed data (from the brief):
- Covo "Il fienile", doppia uscita sul retro, fino a 6 ospiti.
- Base 100 €/notte, weekend 130 €/notte.
- Periodo "Caccia all'uomo", 1–31 agosto 2027: 150 €/notte.
- Notti minime 2. Sconto 10% da 7 notti in su. Pulizia delle impronte 50 €.
- Supplemento 15 €/notte per ogni ospite oltre il quarto.
- Nessuna data bloccata.
- Second seed hideout "La cantina" (JPY): see `BRIEF.md` → Dati di partenza.

## Brand Commitments

Language: multilingual UI (it, en, es, fr, ar with RTL, zh), formats from the browser's Intl engine; details in `BRIEF.md` → Lingue e formati. The tongue-in-cheek fiction (covo, latitanti, "pulizia delle impronte", "Caccia all'uomo") is part of the brief's voice and stays in every language; data typed by the manager is never translated.

## Evidence on Hand

Only the brief's seed data. No real customers, bookings, or revenue figures exist; none may be fabricated as claims.

## Product Principles

1. Every number explains itself: a night's price names its rule; a total lists its items.
2. Prevent wrong rules at input time rather than discovering them in a total.
3. Self-explanatory on every visit: no hidden modes, no remembered conventions.
4. Nothing leaves the laptop.
