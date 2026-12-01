// 1. Elementi della pagina e dati caricati.
const elenco = document.getElementById('elenco-eventi');
const messaggio = document.getElementById('messaggio');
let eventi = [];
let sedi = [];

function creaElemento(tag, classe, testo) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (testo !== undefined) elemento.textContent = testo;
  return elemento;
}

function dataLeggibile(data) {
  // L'ora locale evita che il giorno cambi per effetto del fuso orario.
  const giorno = new Date(data + 'T12:00:00');
  return giorno.toLocaleDateString('it-IT', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
}

// 2. Ogni evento trova la propria sede attraverso la chiave esterna.
function creaScheda(evento) {
  const sede = sedi.find(sede => sede.id === evento.sede_id);
  if (!sede) console.warn('Sede inesistente per evento', evento.id, evento.sede_id);

  // 3. Le schede mantengono gli elementi e le classi del sito precedente.
  const scheda = creaElemento('article', 'event-card');
  const immagine = creaElemento('img');
  immagine.src = evento.immagine;
  immagine.alt = evento.immagine_alt;
  immagine.width = 900;
  immagine.height = 600;
  const corpo = creaElemento('div', 'event-body');
  const meta = creaElemento('p', 'event-meta',
    dataLeggibile(evento.data) + ' · ' + evento.orario + ' · ' + evento.categoria);
  const titolo = creaElemento('h3', '', evento.titolo);
  const descrizione = creaElemento('p', '', evento.descrizione);
  const luogo = creaElemento('p', 'event-place');
  const etichetta = creaElemento('strong', '', 'Sede: ');
  luogo.appendChild(etichetta);
  luogo.appendChild(document.createTextNode(sede ? sede.nome : 'Sede da definire'));
  corpo.append(meta, titolo, descrizione, luogo);
  scheda.append(immagine, corpo);
  return scheda;
}

// 4. Elenco vuoto oppure una scheda per ogni evento.
function mostraProgramma() {
  elenco.replaceChildren();
  if (eventi.length === 0) {
    messaggio.textContent = 'Nessun evento in programma.';
    return;
  }
  messaggio.textContent = eventi.length === 1
    ? '1 evento in programma.'
    : eventi.length + ' eventi in programma.';
  for (const evento of eventi) elenco.appendChild(creaScheda(evento));
}

// 5. Richiesta dei file: risposta HTTP, lettura JSON e avvio del rendering.
async function caricaProgramma() {
  elenco.replaceChildren();
  messaggio.textContent = 'Caricamento del programma…';
  try {
    const rispostaEventi = await fetch('dati/eventi.json');
    if (!rispostaEventi.ok) throw new Error('File eventi non disponibile');
    const datiEventi = await rispostaEventi.json();
    const rispostaSedi = await fetch('dati/sedi.json');
    if (!rispostaSedi.ok) throw new Error('File sedi non disponibile');
    const datiSedi = await rispostaSedi.json();
    if (!Array.isArray(datiEventi) || !Array.isArray(datiSedi)) {
      throw new Error('I file devono contenere elenchi JSON');
    }
    eventi = datiEventi;
    sedi = datiSedi;
    mostraProgramma();
  } catch (errore) {
    elenco.replaceChildren();
    messaggio.textContent = 'Il programma non è disponibile. Riprova più tardi.';
    console.error(errore);
  }
}

caricaProgramma();
