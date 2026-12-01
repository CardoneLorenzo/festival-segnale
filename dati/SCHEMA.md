# Scheda dati — Segnale, festival di design

Festival immaginario a Torino, 12–13 giugno 2026, realizzato per un'esercitazione universitaria. I dati non risiedono più in file JSON locali nella cartella `dati/`, ma in un foglio Google Fogli («Segnale - dati») pubblicato sul web in formato CSV su tre schede: `eventi`, `sedi` e `notizie`.

## 1. Entità

- **Evento**: un appuntamento del programma (incontro, laboratorio o mostra). Definito nella scheda `eventi` (`gid=1818538392`).
- **Sede**: un luogo che ospita gli eventi. Definita nella scheda `sedi` (`gid=503601132`).
- **Notizia**: una notizia recente su Torino e il Piemonte acquisita dal feed RSS di ANSA Piemonte tramite `IMPORTFEED`. Definita nella scheda `notizie` (`gid=15020806`).

## 2. Campi

### Evento (scheda `eventi`)

| Campo | Tipo | Esempio |
|---|---|---|
| `id` | numero intero | `1` |
| `titolo` | testo | `"Lettere in movimento"` |
| `data` | testo, formato `AAAA-MM-GG` | `"2026-06-12"` |
| `orario` | testo, formato `HH:MM` | `"10:00"` |
| `categoria` | testo (`Incontro`, `Laboratorio` o `Mostra`) | `"Incontro"` |
| `descrizione` | testo | `"Come cambia un messaggio quando cambiano le lettere? Un incontro su tipografia, ritmo e comunicazione visiva."` |
| `immagine` | testo, percorso relativo alla radice del sito | `"assets/lettere-in-movimento.svg"` |
| `immagine_alt` | testo, descrizione dell'immagine | `"Lettere geometriche disposte su una griglia"` |
| `sede_id` | numero intero, riferimento a `Sede.id` | `1` |

### Sede (scheda `sedi`)

| Campo | Tipo | Esempio |
|---|---|---|
| `id` | numero intero | `1` |
| `nome` | testo, nel formato «nome del luogo — nome della sede» | `"Officina Nord — Sede centrale"` |
| `indirizzo` | testo | `"Corso Duca degli Abruzzi 24, Torino"` |

Nome e indirizzo della sede si scrivono **solo** nella scheda `sedi`: gli eventi non li ripetono, li richiamano con `sede_id`.

### Notizia (scheda `notizie`)

| Campo | Tipo | Esempio |
|---|---|---|
| `titolo` | testo | `"Torino, mostra dedicata al design contemporaneo"` |
| `link` | URL dell'articolo originale | `"https://www.ansa.it/piemonte/..."` |
| `data` | data/ora di pubblicazione dal feed RSS | `"2026-12-01 15:30:00"` |

## 3. Chiave primaria

Per le entità **Evento** e **Sede** la chiave primaria è `id`, un numero intero che:

- è **univoco** all'interno dell'entità (non esistono due eventi, né due sedi, con lo stesso `id`);
- è **stabile**: una volta assegnato non cambia e non viene riutilizzato, anche se il titolo, il nome o l'indirizzo vengono modificati.

Gli `id` non devono essere consecutivi. La scheda `notizie` non ha una chiave primaria propria: è popolata automaticamente dalle prime 5 voci del feed RSS.

## 4. Relazione

Una sede può ospitare più eventi; ogni evento si svolge in una sola sede (relazione uno-a-molti).
`Evento.sede_id` fa riferimento a `Sede.id`.

| `sede_id` | Sede | Eventi |
|---|---|---|
| 1 | Officina Nord — Sede centrale | Lettere in movimento, Oggetti in dialogo |
| 2 | Spazio Forma — Politecnico al Valentino | Materia seconda, Mappe da abitare, Progettare insieme |
| 3 | Cortile Comune — Sede di Mirafiori | La città in un manifesto |

## 5. Quantità

- 6 eventi (`id` 1, 2, 3, 4, 5, 6)
- 3 sedi (`id` 1, 2, 3)
- Massimo 5 notizie nella scheda `notizie`

## 6. Chi aggiorna i dati e come

I dati sono aggiornati da chi cura il progetto direttamente dal foglio Google Fogli pubblicato sul web, **senza dover modificare i file nella repository né fare commit o push su GitHub**:

1. Si apre il documento Google Fogli («Segnale - dati») e si modificano le righe nella scheda **`eventi`** o nella scheda **`sedi`**.
2. Se si aggiunge un evento, si assegna un `id` nuovo e un `sede_id` presente nella scheda `sedi`.
3. Poiché le tre schede sono già pubblicate sul web come CSV (`pub?...&output=csv`), le modifiche diventano disponibili alle pagine del sito automaticamente (entro i tempi di aggiornamento della cache di Google Fogli), senza toccare il codice su GitHub.
4. La scheda **`notizie`** si aggiorna in automatico: la cella `A2` contiene `=CHOOSECOLS(IMPORTFEED("https://www.ansa.it/piemonte/notizie/piemonte_rss.xml?v=...";"items";FALSO;5);1;2;3)` e uno script Google Apps Script (`aggiornaNotizie`) modifica ogni ora il parametro `?v=` tramite un attivatore orario per forzare la rilettura del feed RSS.
5. La pagina **Info e luoghi** (`info.html`) resta invece scritta staticamente nell'HTML: eventuali cambi strutturali alle sedi vanno riportati anche lì (vedi punto 7).

## 7. Che cosa mostra la pagina

- **Home** (`index.html`): oltre alla presentazione del festival e dei luoghi, contiene la sezione **Notizie da Torino**, che legge il CSV della scheda `notizie` tramite Papa Parse (da CDN) e mostra fino a 5 notizie con data formattata in italiano, titolo collegato all'articolo originale e attribuzione ad ANSA Piemonte. Se il CSV non è raggiungibile, mostra un messaggio di errore senza bloccare il resto della pagina.
- **Programma** (`programma.html`): legge in parallelo i CSV delle schede `eventi` e `sedi` tramite Papa Parse (da CDN) e costruisce le schede. Per ogni evento mostra immagine, giorno, orario e categoria, titolo, descrizione e nome della sede preso dalla scheda `sedi` tramite `sede_id`. Gli eventi sono ordinati per data e orario. Se un `sede_id` non corrisponde a nessuna sede, l'evento compare comunque con «Sede da definire». Durante il caricamento, quando non ci sono eventi e quando un CSV non si legge, la pagina mostra un messaggio.
- **Info e luoghi** (`info.html`): mostra il meteo attuale di Torino tramite API Open-Meteo, il carosello fotografico delle sedi (Swiper), le schede delle sedi con gli eventi ospitati, la mappa uMap e gli indirizzi con link alle indicazioni.

Il caricamento dei CSV tramite Papa Parse funziona correttamente quando le pagine sono servite da un server web (GitHub Pages oppure Live Server in VS Code).

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita

    SEDE {
        int id PK
        string nome
        string indirizzo
    }

    EVENTO {
        int id PK
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        int sede_id FK
    }