const BOOKS = [
  {id:'bukhari', name:'Sahih al-Bukhari', ico:'📗'},
  {id:'muslim', name:'Sahih Muslim', ico:'📘'},
  {id:'abudawud', name:'Sunan Abu Dawud', ico:'📙'},
  {id:'tirmidhi', name:"Jami’ at-Tirmidhi", ico:'📓'},
  {id:'nasai', name:"Sunan an-Nasa’i", ico:'📒'},
  {id:'ibnmajah', name:'Sunan Ibn Majah', ico:'📕'},
  {id:'malik', name:'Muwatta Malik', ico:'🕌'},
  {id:'nawawi', name:'40 Hadiths Nawawi', ico:'🌿'},
  {id:'qudsi', name:'40 Hadiths Qudsi', ico:'✨'}
];

let state = {
  lang:'fr', book:'bukhari', chapter:'', grade:'', q:'', page:1, perPage:24,
  data:{}, loaded:{}, counts:{}, currentList:[], currentHadith:null, currentIndex:0,
  favorites: JSON.parse(localStorage.getItem('hadithia_favs_v4') || '[]'),
  daily:null
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const escapeHtml = (str='') => String(str).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const bookName = id => BOOKS.find(b=>b.id===id)?.name || id;
const bookIcon = id => BOOKS.find(b=>b.id===id)?.ico || '📖';

function normalizeGrade(value=''){
  const g = String(value).toLowerCase();
  if(!g.trim()) return 'unknown';
  if(g.includes('sahih') || g.includes('authentic')) return 'sahih';
  if(g.includes('hasan') || g.includes('good')) return 'hasan';
  if(g.includes('daif') || g.includes("da'if") || g.includes('weak')) return 'daif';
  if(g.includes('mawdu') || g.includes('fabricated') || g.includes('forged')) return 'mawdu';
  return 'unknown';
}

function gradeLabel(g){
  return {
    sahih:'✅ Sahih',
    hasan:'🔵 Hasan',
    daif:"🔴 Da'if",
    mawdu:"🟣 Mawdu'",
    unknown:'⬜ Non classé'
  }[g || 'unknown'] || '⬜ Non classé';
}

const CHAPTER_FR = {
  // Bukhari
  "Revelation":"La Révélation",
  "Belief":"La Foi",
  "Knowledge":"La Science",
  "Ablutions (Wudu')":"Les Ablutions",
  "Bathing (Ghusl)":"Le Bain rituel (Ghusl)",
  "Menstrual Periods":"Les Menstrues",
  "Rubbing hands and feet with dust (Tayammum)":"Le Tayammum",
  "Prayers (Salat)":"Les Prières",
  "Times of the Prayers":"Les horaires des prières",
  "Call to Prayers (Adhaan)":"L’appel à la prière",
  "Friday Prayer":"La prière du vendredi",
  "Fear Prayer":"La prière de la peur",
  "The Two Festivals (Eids)":"Les deux fêtes",
  "Witr Prayer":"La prière du Witr",
  "Invoking Allah for Rain (Istisqaa)":"La demande de pluie",
  "Eclipses":"Les éclipses",
  "Prostration During Recital of Qur'an":"La prosternation de récitation",
  "Shortening the Prayers (At-Taqseer)":"Le raccourcissement des prières",
  "Prayer at Night (Tahajjud)":"La prière de nuit",
  "Virtues of Prayer at Masjid Makkah and Madinah":"Le mérite de la prière à La Mecque et Médine",
  "Actions while Praying":"Les actes pendant la prière",
  "Forgetfulness in Prayer":"L’oubli dans la prière",
  "Funerals (Al-Janaa'iz)":"Les funérailles",
  "Obligatory Charity Tax (Zakat)":"La Zakât obligatoire",
  "Hajj (Pilgrimage)":"Le Hajj",
  "`Umrah (Minor pilgrimage)":"La ‘Omra",
  "Pilgrims Prevented from Completing the Pilgrimage":"Les pèlerins empêchés",
  "Penalty of Hunting while on Pilgrimage":"La sanction de la chasse pendant le pèlerinage",
  "Virtues of Madinah":"Les mérites de Médine",
  "Fasting":"Le jeûne",
  "Praying at Night in Ramadaan (Taraweeh)":"Les prières de nuit pendant Ramadan",
  "Virtues of the Night of Qadr":"Les mérites de Laylat al-Qadr",
  "Retiring to a Mosque for Remembrance of Allah (I'tikaf)":"La retraite spirituelle (I‘tikâf)",
  "Sales and Trade":"La vente et le commerce",
  "Sales in which a Price is paid for Goods to be Delivered Later (As-Salam)":"La vente As-Salam",
  "Shuf'a":"Le droit de préemption",
  "Hiring":"La location et l’embauche",
  "Transferance of a Debt from One Person to Another (Al-Hawaala)":"Le transfert de dette",
  "Kafala":"La garantie",
  "Representation, Authorization, Business by Proxy":"La procuration",
  "Agriculture":"L’agriculture",
  "Distribution of Water":"La distribution de l’eau",
  "Loans, Payment of Loans, Freezing of Property, Bankruptcy":"Les prêts, remboursements et faillites",
  "Lost Things Picked up by Someone (Luqatah)":"Les objets trouvés",
  "Oppressions":"Les injustices",
  "Partnership":"Le partenariat",
  "Mortgaging":"Le gage",
  "Manumission of Slaves":"L’affranchissement",
  "Makaatib":"Le contrat d’affranchissement",
  "Gifts":"Les dons",
  "Witnesses":"Les témoins",
  "Peacemaking":"La réconciliation",
  "Conditions":"Les conditions",
  "Wills and Testaments (Wasaayaa)":"Les testaments",
  "Fighting for the Cause of Allah (Jihaad)":"Le Jihâd",
  "One-fifth of Booty to the Cause of Allah (Khumus)":"Le Khumus",
  "Jizyah and Mawaada'ah":"La Jizya et les pactes",
  "Beginning of Creation":"Le début de la création",
  "Prophets":"Les prophètes",
  "Virtues and Merits of the Prophet (pbuh) and his Companions":"Les mérites du Prophète ﷺ et de ses compagnons",
  "Companions of the Prophet":"Les compagnons du Prophète ﷺ",
  "Merits of the Helpers in Madinah (Ansaar)":"Les mérites des Ansâr",
  "Military Expeditions led by the Prophet (pbuh) (Al-Maghaazi)":"Les expéditions du Prophète ﷺ",
  "Prophetic Commentary on the Qur'an (Tafseer of the Prophet (pbuh))":"Le Tafsîr prophétique",
  "Virtues of the Qur'an":"Les mérites du Coran",
  "Wedlock, Marriage (Nikaah)":"Le mariage",
  "Divorce":"Le divorce",
  "Supporting the Family":"L’entretien de la famille",
  "Food, Meals":"La nourriture et les repas",
  "Sacrifice on Occasion of Birth (`Aqiqa)":"La ‘Aqîqa",
  "Hunting, Slaughtering":"La chasse et l’abattage",
  "Al-Adha Festival Sacrifice (Adaahi)":"Le sacrifice de l’Aïd al-Adha",
  "Drinks":"Les boissons",
  "Patients":"Les malades",
  "Medicine":"La médecine",
  "Dress":"Les vêtements",
  "Good Manners and Form (Al-Adab)":"Les bonnes manières",
  "Asking Permission":"Demander la permission",
  "Invocations":"Les invocations",
  "To make the Heart Tender (Ar-Riqaq)":"L’attendrissement des cœurs",
  "Divine Will (Al-Qadar)":"Le destin",
  "Oaths and Vows":"Les serments et les vœux",
  "Expiation for Unfulfilled Oaths":"L’expiation des serments",
  "Laws of Inheritance (Al-Faraa'id)":"Les règles de l’héritage",
  "Limits and Punishments set by Allah (Hudood)":"Les peines légales",
  "Blood Money (Ad-Diyat)":"Le prix du sang",
  "Apostates":"Les apostats",
  "Saying Something under Compulsion (Ikraah)":"La contrainte",
  "Tricks":"Les ruses",
  "Interpretation of Dreams":"L’interprétation des rêves",
  "Afflictions and the End of the World":"Les troubles et la fin des temps",
  "Judgments (Ahkaam)":"Les jugements",
  "Wishes":"Les souhaits",
  "Accepting Information Given by a Truthful Person":"Accepter l’information d’une personne fiable",
  "Holding Fast to the Qur'an and Sunnah":"S’attacher au Coran et à la Sunna",
  "Oneness, Uniqueness of Allah (Tawheed)":"L’unicité d’Allah (Tawhîd)",

  // Muslim / Abu Dawud / Tirmidhi / Nasa'i / Ibn Majah - common book titles
  "The Book of Faith":"Le livre de la foi",
  "The Book of Purification":"Le livre de la purification",
  "The Book of Menstruation":"Le livre des menstrues",
  "The Book of Prayer":"Le livre de la prière",
  "The Book of Mosques and Places of Prayer":"Le livre des mosquées et des lieux de prière",
  "The Book of Travellers' Prayers and Shortening Thereof":"Le livre de la prière du voyageur et de son raccourcissement",
  "The Book of Prayer - Friday":"Le livre de la prière du vendredi",
  "The Book of Prayer - Two Eids":"Le livre de la prière des deux fêtes",
  "The Book of Prayer - Rain":"Le livre de la prière de demande de pluie",
  "The Book of Prayer - Eclipses":"Le livre de la prière de l’éclipse",
  "The Book of Prayer - Funerals":"Le livre de la prière funéraire",
  "The Book of Zakat":"Le livre de la Zakât",
  "The Book of Fasting":"Le livre du jeûne",
  "The Book of I'tikaf":"Le livre de l’I‘tikâf",
  "The Book of Pilgrimage":"Le livre du pèlerinage",
  "The Book of Marriage":"Le livre du mariage",
  "The Book of Divorce":"Le livre du divorce",
  "The Book of Suckling":"Le livre de l’allaitement",
  "The Book of Transactions":"Le livre des transactions",
  "The Book of Musaqah":"Le livre de la Musâqâh",
  "The Book of Inheritance":"Le livre de l’héritage",
  "The Book of Gifts":"Le livre des dons",
  "The Book of Wills":"Le livre des testaments",
  "The Book of Vows":"Le livre des vœux",
  "The Book of Oaths":"Le livre des serments",
  "The Book of Oaths and Vows":"Le livre des serments et des vœux",
  "The Book of Expiation":"Le livre de l’expiation",
  "The Book of Legal Punishments":"Le livre des peines légales",
  "The Book of Judicial Decisions":"Le livre des jugements",
  "The Book of Lost Property":"Le livre des objets trouvés",
  "The Book of Jihad and Expeditions":"Le livre du Jihâd et des expéditions",
  "The Book of Leadership":"Le livre du commandement",
  "The Book of Hunting, Slaughter, and what may be Eaten":"Le livre de la chasse, de l’abattage et des aliments permis",
  "The Book of Sacrifices":"Le livre des sacrifices",
  "The Book of Drinks":"Le livre des boissons",
  "The Book of Clothes and Adornment":"Le livre des vêtements et de la parure",
  "The Book of Manners":"Le livre du comportement",
  "The Book of Greetings":"Le livre des salutations",
  "The Book of General Behavior":"Le livre du comportement général",
  "The Book of Knowledge":"Le livre de la science",
  "The Book of Heart-Melting Traditions":"Le livre de l’attendrissement des cœurs",
  "The Book of Repentance":"Le livre du repentir",
  "The Book of Paradise":"Le livre du paradis",
  "The Book of Paradise, its Description, its Bounties and its Inhabitants":"Le livre du paradis, sa description, ses bienfaits et ses habitants",
  "The Book of Hell-Fire and its Inhabitants":"Le livre de l’enfer et de ses habitants",
  "The Book of Destiny":"Le livre du destin",
  "The Book of Tribulations and Portents of the Last Hour":"Le livre des troubles et des signes de la fin des temps",
  "The Book of Zuhd and Softening of Hearts":"Le livre de l’ascétisme et de l’attendrissement des cœurs",
  "The Book of Virtues":"Le livre des mérites",
  "The Book of the Merits of the Companions":"Le livre des mérites des compagnons",
  "The Book of Virtue, Enjoining Good Manners, and Joining of the Ties of Kinship":"Le livre de la vertu, des bonnes manières et des liens de parenté",
  "The Book of Remembering Allah, Supplication, Repentance and Seeking Forgiveness":"Le livre du rappel d’Allah, des invocations, du repentir et de la demande de pardon",
  "The Book of Supplication":"Le livre des invocations",
  "The Book of Medicine":"Le livre de la médecine",
  "The Book of Dreams":"Le livre des rêves",
  "The Book of Commentary on the Qur'an":"Le livre du commentaire du Coran",
  "The Book of Tafsir":"Le livre du Tafsîr",
  "The Book of the Sunnah":"Le livre de la Sunna",
  "The Book of Etiquette":"Le livre du comportement",
  "The Book of Food":"Le livre de la nourriture",
  "The Book of Foods":"Le livre des aliments",
  "The Book of Adornment":"Le livre de la parure",
  "The Book of Business Transactions":"Le livre des transactions commerciales",
  "The Book of Shares of Inheritance":"Le livre des parts d’héritage",
  "The Book of Blood Money":"Le livre du prix du sang",
  "The Book of Retaliation":"Le livre du talion",
  "The Book of Al-Fitan":"Le livre des troubles",
  "The Book of Witnesses":"Le livre des témoins",
  "The Book of Charity":"Le livre de l’aumône",
  "The Book of Adhan":"Le livre de l’appel à la prière",
  "The Book of Salat":"Le livre de la prière",
  "The Book of Funerals":"Le livre des funérailles",
  "The Book of Hajj":"Le livre du Hajj",
  "The Book of Fasting (Siyam)":"Le livre du jeûne",
  "The Book of Zakah":"Le livre de la Zakât",
  "The Book of Jihad":"Le livre du Jihâd",
  "The Book of Marriage (Nikah)":"Le livre du mariage",
  "The Book of Divorce (Talaq)":"Le livre du divorce",
  "The Book of Sales":"Le livre des ventes",
  "The Book of Commercial Transactions":"Le livre des transactions commerciales",
  "The Book of Drinks (Kitab Al-Ashribah)":"Le livre des boissons",
  "The Book of Clothing":"Le livre des vêtements",
  "The Book of Dialects and Readings of the Qur'an":"Le livre des lectures du Coran",
  "The Book of Witr":"Le livre du Witr",
  "The Book of Reciting the Qur'an":"Le livre de la récitation du Coran",
  "The Book of The Prayer for Rain":"Le livre de la demande de pluie",
  "The Book of The Two Eids":"Le livre des deux fêtes",
  "The Book of The Eclipse Prayer":"Le livre de la prière de l’éclipse",
  "The Book of The Funeral Prayer":"Le livre de la prière funéraire",
  "The Book of Oaths and Li'an":"Le livre des serments et du Li‘ân",
  "The Book of Emancipation":"Le livre de l’affranchissement",
  "The Book of Endowments":"Le livre des biens de mainmorte",
  "The Book of Pre-emption":"Le livre du droit de préemption",
  "The Book of Loans":"Le livre des prêts",
  "The Book of Rulings":"Le livre des jugements",
  "The Book of Interpretation of Dreams":"Le livre de l’interprétation des rêves",
  "The Book of Military Expeditions":"Le livre des expéditions militaires",

  // Nawawi / Qudsi common
  "Forty Hadith of an-Nawawi":"Les 40 hadiths de Nawawi",
  "Forty Hadith Qudsi":"Les 40 hadiths Qudsi",
  "Riyad as-Salihin":"Riyad as-Salihin",
  "The Book of Miscellany":"Le livre des sujets variés",
  "The Book of Good Manners":"Le livre des bonnes manières",
  "The Book of the Etiquette of Eating":"Le livre des règles du repas",
  "The Book of Dress":"Le livre des vêtements",
  "The Book of Visiting the Sick":"Le livre de la visite aux malades",
  "The Book of Greetings":"Le livre des salutations",
  "The Book of Du'a":"Le livre des invocations",
  "The Book of Forgiveness":"Le livre du pardon",
  "The Book of Patience":"Le livre de la patience",
  "The Book of Truthfulness":"Le livre de la sincérité",
  "The Book of Piety":"Le livre de la piété",
  "The Book of Remembrance of Allah":"Le livre du rappel d’Allah",
  "The Book of Prohibited Actions":"Le livre des interdictions"
};
function chapterFr(name){
  const original = String(name || '').trim();
  if(!original) return original;

  if(CHAPTER_FR[original]) return CHAPTER_FR[original];

  let s = original
    .replace(/\s+/g,' ')
    .replace(/\(.*?pbuh.*?\)/gi, 'ﷺ')
    .replace(/\(Kitab.*?\)/gi, '')
    .replace(/^Book of /i, 'The Book of ')
    .trim();

  if(CHAPTER_FR[s]) return CHAPTER_FR[s];

  // Supprime "The Book of" et traduit les mots importants
  let clean = s.replace(/^The Book of /i,'').trim();
  const direct = {
    "Faith":"la foi",
    "Purification":"la purification",
    "Prayer":"la prière",
    "Prayers":"les prières",
    "Zakat":"la Zakât",
    "Zakah":"la Zakât",
    "Fasting":"le jeûne",
    "Siyam":"le jeûne",
    "Pilgrimage":"le pèlerinage",
    "Hajj":"le Hajj",
    "Marriage":"le mariage",
    "Divorce":"le divorce",
    "Jihad":"le Jihâd",
    "Knowledge":"la science",
    "Medicine":"la médecine",
    "Manners":"le comportement",
    "Etiquette":"le comportement",
    "Dreams":"les rêves",
    "Food":"la nourriture",
    "Foods":"les aliments",
    "Drinks":"les boissons",
    "Clothing":"les vêtements",
    "Dress":"les vêtements",
    "Funerals":"les funérailles",
    "Greetings":"les salutations",
    "Supplication":"les invocations",
    "Invocations":"les invocations",
    "Repentance":"le repentir",
    "Paradise":"le paradis",
    "Hell":"l’enfer",
    "Destiny":"le destin",
    "Inheritance":"l’héritage",
    "Sales":"les ventes",
    "Transactions":"les transactions",
    "Business Transactions":"les transactions commerciales",
    "Oaths":"les serments",
    "Vows":"les vœux",
    "Sacrifices":"les sacrifices",
    "Sunnah":"la Sunna",
    "Tafsir":"le Tafsîr",
    "Qur'an":"le Coran",
    "Adhan":"l’appel à la prière",
    "Witr":"le Witr",
    "Blood Money":"le prix du sang"
  };
  if(direct[clean]) return "Le livre de " + direct[clean];

  // Traduction par morceaux pour les titres inconnus
  let t = clean;
  const repl = [
    [/Faith/gi, "la foi"],
    [/Purification/gi, "la purification"],
    [/Prayer/gi, "la prière"],
    [/Prayers/gi, "les prières"],
    [/Mosques/gi, "les mosquées"],
    [/Places of Prayer/gi, "les lieux de prière"],
    [/Zakat|Zakah/gi, "la Zakât"],
    [/Fasting|Siyam/gi, "le jeûne"],
    [/Pilgrimage|Hajj/gi, "le pèlerinage"],
    [/Marriage|Nikah/gi, "le mariage"],
    [/Divorce|Talaq/gi, "le divorce"],
    [/Jihad/gi, "le Jihâd"],
    [/Knowledge/gi, "la science"],
    [/Medicine/gi, "la médecine"],
    [/Manners|Etiquette|Good Manners/gi, "les bonnes manières"],
    [/Dreams/gi, "les rêves"],
    [/Food|Foods/gi, "la nourriture"],
    [/Drinks/gi, "les boissons"],
    [/Clothing|Dress/gi, "les vêtements"],
    [/Funerals/gi, "les funérailles"],
    [/Greetings/gi, "les salutations"],
    [/Supplication|Invocations|Du'a/gi, "les invocations"],
    [/Repentance/gi, "le repentir"],
    [/Paradise/gi, "le paradis"],
    [/Hell[- ]?Fire/gi, "l’enfer"],
    [/Destiny|Qadar/gi, "le destin"],
    [/Inheritance/gi, "l’héritage"],
    [/Sales/gi, "les ventes"],
    [/Transactions/gi, "les transactions"],
    [/Oaths/gi, "les serments"],
    [/Vows/gi, "les vœux"],
    [/Sacrifices/gi, "les sacrifices"],
    [/Sunnah/gi, "la Sunna"],
    [/Tafsir|Commentary/gi, "le Tafsîr"],
    [/Qur'?an/gi, "le Coran"],
    [/Adhan/gi, "l’appel à la prière"],
    [/Witr/gi, "le Witr"],
    [/Blood Money/gi, "le prix du sang"],
    [/Virtues/gi, "les mérites"],
    [/Companions/gi, "les compagnons"],
    [/Trials|Tribulations|Fitan/gi, "les troubles"],
    [/Judgments|Rulings/gi, "les jugements"],
    [/Charity/gi, "l’aumône"],
    [/Witnesses/gi, "les témoins"],
    [/Loans/gi, "les prêts"]
  ];
  for(const [a,b] of repl) t = t.replace(a,b);

  if(t !== clean) return "Le livre de " + t.replace(/^la |^le |^les |^l’/i, m => m);

  return original;
}


function normalizeHadith(raw, bookId, lang){
  const source = raw.hadiths ? raw.hadiths : raw;
  const hadiths = Array.isArray(source) ? source : Object.values(source || {});
  const sections = raw.metadata?.sections || raw.sections || {};
  return hadiths.map((x,i)=>{
    const section = String(x.reference?.book || x.book || x.chapterId || x.chapter || x.section || '');
    return {
      uid:`${lang}-${bookId}-${x.hadithnumber || x.hadithNumber || x.number || i}`,
      bookId, lang,
      number:x.hadithnumber || x.hadithNumber || x.number || x.id || i+1,
      text:x.text || x.hadith || x.body || '',
      arabic:x.arabic || '',
      chapterId:section,
      chapterName:chapterFr(sections[section] || x.chapter || x.book?.name || (section ? `Chapitre ${section}` : '')),
      grade: normalizeGrade(x.grade || x.grade_en || x.status || x.authenticity || (Array.isArray(x.grades) ? x.grades.map(g => g.grade || g.name || '').join(' ') : '')),
      raw:x
    };
  });
}

async function loadBook(bookId=state.book, lang=state.lang){
  const key = `${lang}/${bookId}`;
  if(state.loaded[key]) return state.data[key];
  const res = await fetch(`data/hadith_api/${lang}/${bookId}.json`);
  if(!res.ok) throw new Error(`Fichier absent : data/hadith_api/${lang}/${bookId}.json`);
  const raw = await res.json();
  const list = normalizeHadith(raw, bookId, lang);
  state.loaded[key] = true;
  state.data[key] = {raw,list};
  state.counts[bookId] = Math.max(state.counts[bookId] || 0, list.length);
  return state.data[key];
}
async function tryArabic(bookId){ try{return (await loadBook(bookId,'ar')).list}catch{return []} }

function chapterArray(list){
  const map = new Map();
  list.forEach(h=>{
    const id = String(h.chapterId || '');
    if(!id) return;
    if(!map.has(id)) map.set(id,{id,name:h.chapterName || `Chapitre ${id}`,count:0});
    map.get(id).count++;
  });
  return [...map.values()].sort((a,b)=>(+a.id||9999)-(+b.id||9999));
}

async function preload(){
  let total=0, books=0, chapters=0;
  for(const b of BOOKS){
    try{
      const d = await loadBook(b.id,state.lang);
      total += d.list.length; books++;
      chapters += chapterArray(d.list).length;
    }catch{}
  }
  $('#totalHadiths').textContent = total.toLocaleString('fr-FR');
  $('#sideTotal').textContent = total.toLocaleString('fr-FR');
  $('#totalBooks').textContent = books;
  $('#totalChapters').textContent = chapters;
  renderBooks();
}

async function updateData(){
  $('#cards').innerHTML = `<article class="card">Chargement...</article>`;
  try{
    const data = await loadBook();
    const arList = state.lang === 'ar' ? data.list : await tryArabic(state.book);
    const arMap = new Map(arList.map(h=>[String(h.number),h.text]));
    let list = data.list.map(h=>({...h, arabic:state.lang==='ar'?h.text:(arMap.get(String(h.number)) || '')}));
    if(state.chapter) list = list.filter(h=>String(h.chapterId) === String(state.chapter));
    if(state.grade) list = list.filter(h=> (h.grade || 'unknown') === state.grade);
    if(state.q.trim()){
      const q = state.q.toLowerCase();
      list = list.filter(h =>
        String(h.text).toLowerCase().includes(q) ||
        String(h.arabic).toLowerCase().includes(q) ||
        String(h.number).includes(q) ||
        String(h.chapterName).toLowerCase().includes(q)
      );
    }
    state.currentList = list;
    renderChapters(data.list);
    renderCards();
    renderPager();
    renderStats();
    renderChapterSelect(data.list);
    dailyHadith();
  }catch(e){
    state.currentList=[];
    $('#cards').innerHTML = `<article class="card"><b>Fichier non trouvé</b><p>${escapeHtml(e.message)}</p><p>Certains recueils/langues n'existent pas dans la base.</p></article>`;
    renderStats();
  }
}

function renderStats(){
  $('#totalFavs').textContent = state.favorites.length;
  $('#countLabel').textContent = `${state.currentList.length.toLocaleString('fr-FR')} résultat(s)`;
  $('#currentTitle').textContent = `${bookIcon(state.book)} ${bookName(state.book)}`;
  $('#currentSub').textContent = state.chapter ? 'Chapitre sélectionné' : 'Tous les hadiths';
}

function renderBooks(){
  $('#booksGrid').innerHTML = BOOKS.map(b=>`
    <article class="book-card ${b.id===state.book?'active':''}" data-book="${b.id}">
      <div class="book-cover">${b.ico}</div>
      <div>
        <b>${b.name}</b>
        <span>${(state.counts[b.id] || '—').toLocaleString?.('fr-FR') || '—'} hadiths</span>
        <span>${b.id==='bukhari'?'97 chapitres':'Cliquer pour ouvrir'}</span>
      </div>
      <div class="book-progress"><i></i></div>
    </article>`).join('');
  $$('.book-card').forEach(card=>card.onclick=()=>{
    state.book=card.dataset.book; state.chapter=''; state.page=1; syncControls(); renderBooks(); updateData(); scrollTo('reader');
  });
}

function renderBookSelect(){
  $('#bookSelect').innerHTML = BOOKS.map(b=>`<option value="${b.id}">${b.ico} ${b.name}</option>`).join('');
  $('#bookSelect').value = state.book;
}

function renderChapterSelect(list){
  const chapters = chapterArray(list);
  $('#chapterSelect').innerHTML = `<option value="">Tous les chapitres</option>` + chapters.map(c=>`<option value="${escapeHtml(c.id)}">${escapeHtml(c.id)}. ${escapeHtml(c.name)} (${c.count})</option>`).join('');
  $('#chapterSelect').value = state.chapter;
}

function renderChapters(list){
  const chapters = chapterArray(list);
  $('#chapterCount').textContent = chapters.length;
  $('#chaptersList').innerHTML = `<button class="chap ${state.chapter===''?'active':''}" data-ch="">Tous les chapitres</button>` +
    chapters.map(c=>`<button class="chap ${String(state.chapter)===String(c.id)?'active':''}" data-ch="${escapeHtml(c.id)}">${escapeHtml(c.id)}. ${escapeHtml(c.name)} <small>(${c.count})</small></button>`).join('');
  $$('.chap').forEach(btn=>btn.onclick=()=>{state.chapter=btn.dataset.ch; state.page=1; syncControls(); updateData();});
}

function renderCards(){
  const start=(state.page-1)*state.perPage;
  const items=state.currentList.slice(start,start+state.perPage);
  if(!items.length){$('#cards').innerHTML=`<article class="card">Aucun résultat.</article>`;return}
  $('#cards').innerHTML = items.map((h,idx)=>`
    <article class="card" data-index="${start+idx}">
      <div class="meta"><span>${escapeHtml(bookName(h.bookId))}</span><span>#${escapeHtml(h.number)}</span></div>
      <div class="grade-pill ${h.grade || 'unknown'}">${gradeLabel(h.grade)}</div>
      ${h.arabic ? `<div class="arabic">${escapeHtml(h.arabic).slice(0,430)}</div>` : ''}
      <div class="excerpt">${escapeHtml(h.text).slice(0,680)}</div>
    </article>`).join('');
  $$('.card[data-index]').forEach(c=>c.onclick=()=>openReadPage(Number(c.dataset.index)));
}

function renderPager(){
  const pages=Math.max(1,Math.ceil(state.currentList.length/state.perPage));
  if(pages<=1){$('#pager').innerHTML='';return}
  let nums=[];
  for(let i=1;i<=pages;i++) if(i===1 || i===pages || Math.abs(i-state.page)<=2) nums.push(i);
  $('#pager').innerHTML=[...new Set(nums)].map(n=>`<button class="${n===state.page?'active':''}" data-page="${n}">${n}</button>`).join('');
  $$('#pager button').forEach(b=>b.onclick=()=>{state.page=Number(b.dataset.page);renderCards();renderPager();scrollTo('reader');});
}

function openHadith(index){
  const h=state.currentList[index]; if(!h)return;
  state.currentHadith=h;
  recordRead(h);
  $('#modalBook').textContent=bookName(h.bookId);
  $('#modalRef').textContent=`Hadith n° ${h.number}${h.chapterName?' · '+h.chapterName:''} · ${gradeLabel(h.grade)}`;
  $('#modalArabic').style.display=h.arabic?'block':'none';
  $('#modalArabic').textContent=h.arabic||'';
  $('#modalText').textContent=h.text||'';
  $('#modal').showModal();
}


function fillReadPage(h, index = 0){
  if(!h) return;
  state.currentHadith = h;
  state.currentIndex = index;
  recordRead(h);

  $('#readBook').textContent = bookName(h.bookId);
  $('#readGrade').textContent = gradeLabel(h.grade);
  $('#readTitle').textContent = `Hadith n° ${h.number}`;
  $('#readChapter').textContent = h.chapterName || '';
  $('#readArabic').style.display = h.arabic ? 'block' : 'none';
  $('#readArabic').textContent = h.arabic || '';
  $('#readText').textContent = h.text || '';

  $('#readPrev').disabled = index <= 0;
  $('#readNext').disabled = index >= state.currentList.length - 1;
}

function openReadPage(index){
  const h = state.currentList[index];
  if(!h) return;
  fillReadPage(h, index);
  $('#readPage').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeReadPage(){
  $('#readPage').classList.remove('open');
  document.body.style.overflow = '';
}

function readPrevNext(step){
  const next = state.currentIndex + step;
  if(next >= 0 && next < state.currentList.length){
    fillReadPage(state.currentList[next], next);
  }
}

async function copyCurrentHadith(){
  const h = state.currentHadith;
  if(!h) return;
  await navigator.clipboard.writeText(`${bookName(h.bookId)} #${h.number}\n\n${h.arabic || ''}\n\n${h.text || ''}`);
  alert('Copié.');
}

async function shareCurrentHadith(){
  const h = state.currentHadith;
  if(!h) return;
  const text = `${bookName(h.bookId)} #${h.number}\n${h.text}`;
  if(navigator.share) navigator.share({title:'HadithIA', text});
  else { await navigator.clipboard.writeText(text); alert('Texte copié.'); }
}

function saveCurrentFavorite(){
  const h = state.currentHadith;
  if(!h) return;
  const key = `${h.bookId}-${h.number}-${h.lang}`;
  if(!state.favorites.find(x => x.key === key)){
    state.favorites.unshift({key, bookId:h.bookId, number:h.number, text:h.text, arabic:h.arabic});
    localStorage.setItem('hadithia_favs_v4', JSON.stringify(state.favorites));
    renderStats();
  }
  alert('Ajouté aux favoris.');
}


function syncControls(){
  $('#bookSelect').value=state.book;
  $('#langSelect').value=state.lang;
  $('#sideLang').value=state.lang;
  $('#searchInput').value=state.q;
  if($('#gradeSelect')) $('#gradeSelect').value=state.grade;
  if($('#chapterSelect')) $('#chapterSelect').value=state.chapter;
}

function scrollTo(id){
  if(id==='top') window.scrollTo({top:0,behavior:'smooth'});
  else document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
}

function showFavorites(){
  state.currentList = state.favorites.map(f=>({...f,chapterName:'Favori',lang:state.lang}));
  $('#currentTitle').textContent='♡ Favoris';
  $('#currentSub').textContent='Hadiths sauvegardés';
  $('#countLabel').textContent=`${state.currentList.length} favori(s)`;
  renderCards(); renderPager(); scrollTo('reader');
}

function randomHadith(){
  if(!state.currentList.length) return;
  let last = Number(sessionStorage.getItem('hadithia_last_random_index') || -1);
  let idx = Math.floor(Math.random() * state.currentList.length);
  if(state.currentList.length > 1){
    while(idx === last) idx = Math.floor(Math.random() * state.currentList.length);
  }
  sessionStorage.setItem('hadithia_last_random_index', String(idx));
  openReadPage(idx);
}

function todayKey(){
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function dailyHadith(){
  const source = state.data[`${state.lang}/${state.book}`]?.list || state.currentList;
  if(!source.length) return;

  // Hadith du jour : change 1 fois par jour selon la date locale du PC
  const key = `hadithia_daily_${state.lang}_${state.book}`;
  const today = todayKey();
  let saved = JSON.parse(localStorage.getItem(key) || 'null');

  if(!saved || saved.date !== today){
    const seed = Number(today.replaceAll('-', '')) + state.book.length * 97 + state.lang.length * 31;
    const idx = seed % source.length;
    saved = {date: today, number: source[idx].number};
    localStorage.setItem(key, JSON.stringify(saved));
  }

  const h = source.find(x => String(x.number) === String(saved.number)) || source[0];
  state.daily = h;
  $('#dailyText').textContent = `${bookName(h.bookId)} #${h.number} — ${String(h.text).slice(0,210)}...`;
}
function openDaily(){
  if(!state.daily) dailyHadith();
  const h = state.daily;
  if(!h) return;
  state.currentHadith = h;
  recordRead(h);
  $('#modalBook').textContent=bookName(h.bookId);
  $('#modalRef').textContent=`Hadith n° ${h.number}${h.chapterName?' · '+h.chapterName:''} · ${gradeLabel(h.grade)}`;
  $('#modalArabic').style.display=h.arabic?'block':'none';
  $('#modalArabic').textContent=h.arabic||'';
  $('#modalText').textContent=h.text||'';
  $('#modal').showModal();
}


function getStats(){
  return JSON.parse(localStorage.getItem('hadithia_stats_v9') || '{"read":0,"books":{},"days":{}}');
}

function saveStats(stats){
  localStorage.setItem('hadithia_stats_v9', JSON.stringify(stats));
}

function recordRead(h){
  if(!h) return;
  const stats = getStats();
  const today = new Date().toISOString().slice(0,10);
  const key = `${h.bookId}-${h.number}`;
  stats.seen = stats.seen || {};
  if(!stats.seen[key]){
    stats.read = (stats.read || 0) + 1;
    stats.seen[key] = true;
  }
  stats.books[h.bookId] = (stats.books[h.bookId] || 0) + 1;
  stats.days[today] = (stats.days[today] || 0) + 1;
  saveStats(stats);
}

function openStatsModal(){
  const stats = getStats();
  const booksExplored = Object.keys(stats.books || {}).length;
  const activeDays = Object.keys(stats.days || {}).length || 1;

  $('#statRead').textContent = (stats.read || 0).toLocaleString('fr-FR');
  $('#statFavs').textContent = state.favorites.length.toLocaleString('fr-FR');
  $('#statBooks').textContent = booksExplored.toLocaleString('fr-FR');
  $('#statDays').textContent = activeDays.toLocaleString('fr-FR');

  const entries = Object.entries(stats.books || {}).sort((a,b)=>b[1]-a[1]);
  if(!entries.length){
    $('#statsBooksList').innerHTML = `<div class="stats-book-row"><strong>Aucun recueil encore lu</strong><small>Ouvre quelques hadiths pour voir tes statistiques.</small></div>`;
  } else {
    const max = Math.max(...entries.map(x=>x[1]));
    $('#statsBooksList').innerHTML = entries.map(([book,count]) => `
      <div class="stats-book-row">
        <strong>${bookIcon(book)} ${bookName(book)}</strong>
        <small>${count} ouverture(s)</small>
        <div class="stats-bar"><i style="width:${Math.max(8, Math.round(count/max*100))}%"></i></div>
      </div>
    `).join('');
  }

  const days = stats.days || {};
  const today = new Date();
  let cells = '';
  for(let i=111;i>=0;i--){
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const k = d.toISOString().slice(0,10);
    const v = days[k] || 0;
    const level = v === 0 ? '' : v < 2 ? 'on1' : v < 4 ? 'on2' : v < 8 ? 'on3' : 'on4';
    cells += `<span class="${level}" title="${k}: ${v} lecture(s)"></span>`;
  }
  $('#activityGrid').innerHTML = cells;

  $('#statsModal').showModal();
}


$('#hamb').onclick=()=>$('#sidebar').classList.toggle('open');
$$('[data-scroll]').forEach(b=>b.onclick=()=>{scrollTo(b.dataset.scroll); $('#sidebar').classList.remove('open')});
$('#searchInput').addEventListener('input',e=>{state.q=e.target.value;state.page=1;updateData();});
$('#bookSelect').addEventListener('change',e=>{state.book=e.target.value;state.chapter='';state.page=1;renderBooks();updateData();});
$('#chapterSelect').addEventListener('change',e=>{state.chapter=e.target.value;state.page=1;updateData();});
$('#gradeSelect').addEventListener('change',e=>{state.grade=e.target.value;state.page=1;updateData();});
$('#langSelect').addEventListener('change',e=>{state.lang=e.target.value;state.chapter='';state.page=1;syncControls();updateData();preload();});
$('#sideLang').addEventListener('change',e=>{state.lang=e.target.value;state.chapter='';state.page=1;syncControls();updateData();preload();});
$('#resetBtn').onclick=()=>{state.q='';state.chapter='';state.grade='';state.page=1;syncControls();updateData();};
function toggleDark(){document.body.classList.toggle('dark');localStorage.setItem('hadithia_dark_v4',document.body.classList.contains('dark')?'1':'0')}
$('#darkBtn').onclick=toggleDark;
if($('#topDarkBtn')) $('#topDarkBtn').onclick=toggleDark;
$('#randomNav').onclick=$('#randomHero').onclick=randomHadith;
$('#favNav').onclick=showFavorites;
$('#dailyNav').onclick=$('#openDaily').onclick=openDaily;
$('#statsNav').onclick=openStatsModal;
$('#closeModal').onclick=()=>$('#modal').close();
$('#readBack').onclick=closeReadPage;
$('#readPrev').onclick=()=>readPrevNext(-1);
$('#readNext').onclick=()=>readPrevNext(1);
$('#readCopy').onclick=copyCurrentHadith;
$('#readFav').onclick=saveCurrentFavorite;
$('#readShare').onclick=shareCurrentHadith;
$('#closeStats').onclick=()=>$('#statsModal').close();
$('#copyBtn').onclick=copyCurrentHadith;
$('#saveFavBtn').onclick=saveCurrentFavorite;
$('#shareBtn').onclick=shareCurrentHadith;
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('#readPage').classList.contains('open')) closeReadPage(); if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#searchInput').focus();}});

async function init(){
  if(localStorage.getItem('hadithia_dark_v4')==='1') document.body.classList.add('dark');
  renderBookSelect(); syncControls(); renderBooks();
  await updateData();
  await preload();
}
init();
