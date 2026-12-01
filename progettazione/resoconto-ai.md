# Resoconto dell'uso dell'AI — Segnale

## Sessione 1 — Migrazione ai CSV di Google Fogli, feed RSS ANSA Piemonte e aggiornamento documentazione

### Obiettivo della sessione
Sostituire i file JSON locali (`dati/eventi.json` e `dati/sedi.json`) con i fogli Google pubblicati sul web in formato CSV, integrare nella Home le notizie di ANSA Piemonte tramite Google Fogli + Apps Script e aggiornare la documentazione di progetto.

### Materiali forniti all'assistente
- File HTML e CSS del progetto (`index.html`, `programma.html`, `info.html`, `style.css`).
- Dati iniziali (`eventi.json`, `sedi.json`) e struttura dati precedente (`dati/SCHEMA.md`).
- Indirizzi pubblici di Google Fogli convertiti nel formato `pub?gid=...&single=true&output=csv` per le schede `eventi`, `sedi` e `notizie`.

### Attività svolte (una modifica alla volta)
1. **Aggiornamento di `programma.html` con Papa Parse**:
   - Inclusa la libreria Papa Parse da CDN (`papaparse@5`).
   - Sostituita la lettura dei JSON (`leggiJson`) con `leggiCsv`, mantenendo invariati schede, ordinamento cronologico, stile, gestione degli errori e il testo di riserva «Sede da definire».
2. **Creazione e pubblicazione della scheda `notizie` su Google Fogli**:
   - Impostate le colonne `titolo`, `link`, `data` e inserita in `A2` la formula `=CHOOSECOLS(IMPORTFEED("https://www.ansa.it/piemonte/notizie/piemonte_rss.xml";"items";FALSO;5);1;2;3)`.
   - Pubblicata la scheda in formato CSV.
3. **Sezione «Notizie da Torino» in `index.html` e stili in `style.css`**:
   - Aggiunto un riquadro coerente con lo stile del sito (`.info-card.news-box`) che legge il CSV della scheda `notizie`, mostra al massimo 5 notizie con data in italiano e link all'articolo originale, cita la fonte ANSA Piemonte e gestisce eventuali errori di rete senza bloccare il resto della pagina.
4. **Automazione aggiornamento feed con Google Apps Script**:
   - Configurato lo script `aggiornaNotizie` e l'attivatore orario tramite `attivaOgniOra` per aggiornare ogni ora il parametro `?v=` nell'URL della cella `A2` e forzare Google Fogli a rileggere il feed RSS.
5. **Aggiornamento di `dati/SCHEMA.md` e stesura del resoconto**:
   - Allineata la scheda dati al nuovo flusso basato su Google Fogli e CSV pubblicati senza necessità di commit per aggiornare eventi e sedi.

### Verifiche effettuate
- Controllo della sintassi HTML/JS e rimozione dei delimitatori Markdown (` ```js `) nell'editor di Apps Script prima di salvare ed eseguire `attivaOgniOra`.
- Verifica della creazione dell'attivatore orario in Apps Script e dell'aggiunta del parametro `?v=` nella cella `A2`.
- Verifica del caricamento delle pagine tramite server locale per evitare blocchi sulle richieste ai CSV remoti.