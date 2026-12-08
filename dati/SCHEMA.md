# Scheda dati — Segnale, festival di design

Festival immaginario a Torino, 12–13 giugno 2026, realizzato per un'esercitazione universitaria. I dati risiedono in due tabelle su **Supabase** (`eventi` e `sedi`), con Row Level Security attiva, regola di sola lettura (`SELECT`) e permesso `SELECT` al ruolo `anon`.

## 1. Entità

- **Evento**: un appuntamento del programma (incontro, laboratorio o mostra). Definito nella tabella `eventi`.
- **Sede**: un luogo che ospita gli eventi (zero o più eventi per sede). Definita nella tabella `sedi`.

## 2. Campi

### Evento (tabella `eventi`)

| Campo | Tipo Supabase | Descrizione / Formato | Esempio |
|---|---|---|---|
| `id` | `int8` (PK) | Numero intero, chiave primaria | `1` |
| `titolo` | `text` | Testo | `"Lettere in movimento"` |
| `data` | `text` | Testo, formato `AAAA-MM-GG` | `"2026-06-12"` |
| `orario` | `text` | Testo, formato `HH:MM` | `"10:00"` |
| `categoria` | `text` | Testo (`Incontro`, `Laboratorio` o `Mostra`) | `"Incontro"` |
| `descrizione` | `text` | Testo | `"Come cambia un messaggio quando cambiano le lettere? Un incontro su tipografia, ritmo e comunicazione visiva."` |
| `immagine` | `text` | Testo, percorso relativo alla radice del sito | `"assets/lettere-in-movimento.svg"` |
| `immagine_alt` | `text` | Testo, descrizione dell'immagine | `"Lettere geometriche disposte su una griglia"` |
| `sede_id` | `int8` (FK) | Numero intero, chiave esterna verso `sedi.id` | `1` |

### Sede (tabella `sedi`)

| Campo | Tipo Supabase | Descrizione / Formato | Esempio |
|---|---|---|---|
| `id` | `int8` (PK) | Numero intero, chiave primaria | `1` |
| `nome` | `text` | Testo, nome nel festival | `"Sede Centrale"` |
| `indirizzo` | `text` | Testo | `"Corso Duca degli Abruzzi 24, Torino"` |
| `luogo` | `text` | Testo, luogo / spazio | `"Officina Nord"` |
| `immagine` | `text` | Testo, percorso relativo dell'immagine | `"assets/luoghi/sede-centrale.jpg"` |
| `immagine_alt` | `text` | Testo, testo alternativo dell'immagine | `"Sede Centrale"` |
| `latitudine` | `float8` | Numero decimale | `45.0625` |
| `longitudine` | `float8` | Numero decimale | `7.6625` |

I dettagli della sede si scrivono **solo** nella tabella `sedi`: gli eventi non li ripetono, li richiamano tramite `sede_id`.

## 3. Chiave primaria e accesso in lettura

Per le tabelle **`eventi`** e **`sedi`** la chiave primaria è `id` (`int8`):

- è **univoca** all'interno della tabella (non esistono due righe con lo stesso `id`);
- è **stabile**: una volta assegnato non cambia e non viene riutilizzato.

Su entrambe le tabelle è attiva la **Row Level Security (RLS)** con:
- una regola (`policy`) di sola lettura (`SELECT`, condizione `true` per tutti);
- il permesso di sola lettura assegnato al ruolo `anon` (`grant select on sedi to anon;` e `grant select on eventi to anon;`).

Non sono previste regole di scrittura (`INSERT`, `UPDATE`, `DELETE`) per utenti anonimi.

## 4. Relazione e chiave esterna

Una sede può ospitare zero o più eventi; ogni evento fa riferimento al massimo a una sede (relazione uno-a-molti).
`eventi.sede_id` è una **chiave esterna** (`eventi_sede_id_fkey`) verso `sedi.id`, così Supabase impedisce di associare un `sede_id` inesistente in `sedi`.

| `sede_id` | Sede (`nome` / `luogo`) | Eventi |
|---|---|---|
| 1 | Sede Centrale / Officina Nord | Lettere in movimento, Oggetti in dialogo |
| 2 | Politecnico Valentino / Spazio Forma | Materia seconda, Mappe da abitare, Progettare insieme |
| 3 | Sede di Mirafiori / Cortile Comune | La città in un manifesto |

## 5. Quantità

- 6 eventi (`id` 1, 2, 3, 4, 5, 6)
- 3 sedi (`id` 1, 2, 3)

## 6. Chi aggiorna i dati e come

I dati vengono aggiornati da chi cura il progetto direttamente dal **pannello di Supabase** (Table Editor), **senza modificare i file nella repository né fare commit o push su GitHub**:

1. Si apre il progetto su Supabase (assicurandosi che non sia in pausa) e si modificano o aggiungono righe nelle tabelle **`eventi`** o **`sedi`**.
2. Se si aggiunge un evento, si assegna un `id` (`int8`) nuovo e un `sede_id` (`int8`) presente in `sedi.id`.
3. Le modifiche sono subito disponibili alle pagine del sito tramite le API di Supabase in sola lettura, senza toccare il codice su GitHub.
4. Anche la pagina **Info e luoghi** (`info.html`) legge dinamicamente `sedi` ed `eventi` da Supabase, quindi non richiede modifiche manuali all'HTML quando cambiano sedi o eventi.

## 7. Che cosa mostra la pagina

- **Programma** (`programma.html`): legge in parallelo le tabelle `eventi` e `sedi` da Supabase tramite `supabase-js` (da CDN) e costruisce le schede. Per ogni evento mostra immagine, giorno, orario e categoria, titolo, descrizione e nome della sede ricavato tramite `sede_id` (numero). Gli eventi sono ordinati per data e orario. Se `sede_id` non corrisponde a nessuna sede, mostra «Sede da definire». Durante il caricamento, quando non ci sono eventi e in caso di errore di lettura, mostra un messaggio dedicato.
- **Info e luoghi** (`info.html`): legge `sedi` ed `eventi` da Supabase tramite `supabase-js` per generare la galleria fotografica (inizializzando **Swiper** solo dopo aver popolato le slide con immagine, testo alternativo e didascalia con luogo e indirizzo) e le schede delle sedi (con luogo, nome, indirizzo, link alle indicazioni ed elenco degli eventi ospitati o messaggio se assenti), mantenendo stati dedicati senza bloccare il resto della pagina, il meteo (Open-Meteo) e la mappa uMap.

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita

    SEDE {
        int8 id PK
        text nome
        text indirizzo
        text luogo
        text immagine
        text immagine_alt
        float8 latitudine
        float8 longitudine
    }

    EVENTO {
        int8 id PK
        text titolo
        text data
        text orario
        text categoria
        text descrizione
        text immagine
        text immagine_alt
        int8 sede_id FK
    }
