/**
 * Built-in wordlists and word generation — no React imports.
 */

/* ─── Language catalogue shown in the modal ─── */

export interface LanguageEntry {
  id: string;
  label: string;
}

export const LANGUAGE_LIST: readonly LanguageEntry[] = [
  { id: "english",                     label: "english" },
  { id: "english_1k",                  label: "english 1k" },
  { id: "english_5k",                  label: "english 5k" },
  { id: "english_10k",                 label: "english 10k" },
  { id: "english_commonly_misspelled", label: "english commonly misspelled" },
  { id: "javascript_keywords",         label: "javascript keywords" },
] as const;

/* ─── Embedded wordlists ─── */

const ENGLISH: readonly string[] = [
  "the","of","and","to","in","is","you","that","it","he","was","for","on","are","as",
  "with","his","they","at","be","this","have","from","or","one","had","by","but","not",
  "what","all","were","we","when","your","can","said","there","use","an","each","which",
  "she","do","how","their","if","will","up","other","about","out","many","then","them",
  "these","so","some","her","would","make","like","him","into","time","has","look","two",
  "more","write","go","see","number","no","way","could","people","my","than","first",
  "water","been","call","who","oil","its","find","long","down","day","did","get","come",
  "made","may","part","over","new","after","also","back","work","just","only","know",
  "take","year","still","good","give","most","very","here","need","great","tell","end",
  "want","much","right","old","well","home","read","hand","high","far","next","last",
  "live","name","same","keep","show","think","turn","play","run","help","ask","place",
  "small","point","change","kind","start","try","move","set","put","must","off","big",
  "even","such","line","world","close","own","under","left","open","seem","stand","side",
  "while","learn","head","few","should","story","both","between","group","begin","life",
  "every","children","city","state","never","again","house","found","school","going",
  "study","area","order","always","together","real","night","light","mean","feel",
];

const ENGLISH_1K: readonly string[] = [
  "ability","above","accept","according","account","across","action","activity","actually",
  "addition","address","administration","admit","adult","affect","afternoon","agency",
  "agent","agree","agreement","ahead","air","allow","almost","along","already","although",
  "american","among","amount","analysis","animal","announce","annual","anything","anyway",
  "apartment","apparent","appeal","appear","apply","approach","appropriate","argue",
  "argument","arrive","article","artist","assume","attack","attention","audience",
  "authority","available","avoid","award","aware","baby","beat","beautiful","become",
  "bedroom","behavior","behind","believe","benefit","best","better","beyond","billion",
  "bit","black","blood","blue","board","body","book","born","break","bring","brother",
  "broad","budget","build","building","business","camera","campaign","cancer","capital",
  "card","care","career","carry","catch","cause","center","central","century","certain",
  "chair","challenge","chance","character","charge","cheap","check","choice","choose",
  "church","citizen","civil","claim","class","clear","clearly","coach","cold","collection",
  "college","color","commercial","common","community","company","compare","computer",
  "concern","condition","conference","consider","consumer","contain","continue","control",
  "cost","couple","course","court","cover","create","cultural","culture","cup","current",
  "customer","cut","dark","data","daughter","dead","deal","death","debate","decade",
  "decide","decision","deep","defense","degree","democrat","department","design","despite",
  "detail","develop","die","difference","difficult","dinner","direction","director",
  "discover","discuss","discussion","disease","doctor","dog","door","draw","dream",
  "drive","drop","during","east","easy","eat","economic","economy","edge","education",
  "effect","effort","election","employee","energy","enjoy","enough","enter","entire",
  "environment","especially","establish","evening","event","everyone","evidence",
  "exactly","example","executive","exist","expect","experience","expert","explain",
];

const ENGLISH_5K: readonly string[] = [
  "abandon","absorb","abstract","abuse","academic","acceptable","accomplish","accurate",
  "accuse","acknowledge","acquire","adapt","adequate","adjust","administrative","adolescent",
  "adopt","advocate","aesthetic","affordable","afterward","aggressive","aide","aircraft",
  "alcohol","align","allegation","allocate","alter","alternative","altogether","ambassador",
  "amend","analogy","ancestor","anchor","anger","anticipate","anxiety","apologize",
  "appetite","applaud","applicable","appoint","appreciation","arbitrary","arena","arise",
  "armor","articulate","assault","assemble","assert","assess","asset","assign","assist",
  "assumption","assure","atmosphere","attach","attain","attribute","authentic","authorize",
  "automobile","autonomy","backward","bandwidth","bargain","barrier","basement","battlefield",
  "benchmark","beneath","biography","blade","blanket","blend","blessing","boast","bombard",
  "boundary","bracket","breakdown","breed","breeze","broadcast","bruise","brutal","bubble",
  "bundle","burden","bureaucracy","cabin","calcium","calculate","calendar","capability",
  "capacity","capture","carbon","catalog","category","caution","ceiling","cement","ceremony",
  "chamber","champion","chaos","characterize","charter","chase","chemistry","chronic",
  "chunk","circulate","civic","civilian","clarity","classify","clergy","clinical","cluster",
  "coalition","coastal","cognitive","coincide","collaborate","collapse","colonial","column",
  "combat","commence","commentary","commodity","communicate","companion","comparable",
  "compel","compensate","compile","complement","complexity","compliance","complicate",
  "comprehensive","comprise","compromise","compute","conceal","concentrate","conception",
  "condemn","confront","confusion","conscience","consciousness","consensus","consent",
  "consequence","conservation","contemplate","controversy","conversion","coordinate",
  "critique","cultivate","curriculum","database","debris","deficit","delegation","denounce",
  "deployment","descendant","deteriorate","devastating","discourse","discrimination",
  "displacement","disposition","distinction","dominance","donation","elaborate","elevation",
];

const ENGLISH_10K: readonly string[] = [
  "abyss","accolade","acrimonious","admonish","affidavit","aggrandize","alchemy",
  "amalgamate","ambivalent","ameliorate","anachronism","antithesis","apocryphal",
  "apprehensive","archaic","arduous","ascertain","assiduous","auspicious","avarice",
  "belligerent","benevolent","bequeath","bespoke","bombastic","bravado","brevity",
  "bucolic","burgeon","cacophony","cajole","calamity","candor","capitulate","capricious",
  "castigate","catalyst","caustic","cerebral","circumspect","clandestine","coalesce",
  "cogent","colloquial","commensurate","compendium","complacent","concomitant","concur",
  "conflagration","congenial","conjecture","connive","consecrate","contemporaneous",
  "contentious","contiguous","contrite","conundrum","converge","convivial","copious",
  "cordial","corroborate","crestfallen","cumbersome","cursory","dauntless","debilitate",
  "decorum","deference","delineate","deluge","demeanor","denigrate","deplete","derelict",
  "deride","despondent","deter","dexterous","dichotomy","didactic","diffident","digress",
  "dilapidated","diligent","diminutive","discern","discordant","discreet","disparage",
  "disseminate","dissolution","diverge","docile","dogmatic","dormant","dubious",
  "ebullient","eclectic","edify","effervescent","egregious","elicit","eloquent",
  "elucidate","embellish","eminent","empirical","emulate","encapsulate","endemic",
  "enigma","ensconce","ephemeral","epitome","equanimity","equivocal","erratic","erudite",
  "eschew","esoteric","espouse","ethereal","euphoria","evanescent","exacerbate",
  "exasperate","exemplary","exhaustive","exhort","expedient","explicit","expunge",
  "exquisite","extol","extraneous","exuberant","fabricate","facetious","fallacious",
  "fastidious","fathom","feasible","fervent","fickle","flagrant","flippant","flourish",
  "foible","forbearance","formidable","forthcoming","fortuitous","frivolous","frugal",
  "furtive","futile","garrulous","germane","grandiose","gratuitous","gregarious",
  "hackneyed","hallmark","hapless","harbinger","heinous","hierarchy","hindrance",
  "holistic","homogeneous","hubris","hypothetical","iconoclast","idiosyncratic",
  "ignominious","immutable","impeccable","impertinent","impervious","implausible",
  "impromptu","inadvertent","incandescent","incisive","incongruous","indispensable",
];

const COMMONLY_MISSPELLED: readonly string[] = [
  "accommodate","achievement","acquaintance","acquisition","amateur","apparent","argument",
  "assassination","beginning","believe","bizarre","broccoli","bureau","calendar",
  "camouflage","caribbean","category","cemetery","changeable","collectible","committed",
  "conscientious","consensus","controversy","coolly","daiquiri","deceive","definite",
  "desiccate","desperate","dictionary","disappoint","discipline","drunkenness","dumbbell",
  "embarrass","equipment","exaggerate","exceed","existence","experience","fiery",
  "fluorescent","foreign","gauge","grateful","guarantee","handkerchief","harass","height",
  "hierarchy","humorous","ignorance","immediate","independent","indispensable","inoculate",
  "intelligence","jewelry","judgment","kernel","knowledge","leisure","liaison","library",
  "license","lightning","maintenance","maneuver","medieval","memento","millennium",
  "miniature","minuscule","mischievous","misspell","necessary","neighbor","noticeable",
  "occasion","occurrence","parallel","parliament","pastime","perseverance","personnel",
  "pharaoh","playwright","possession","precede","prejudice","privilege","pronunciation",
  "propaganda","publicly","questionnaire","receive","recommend","reference","relevant",
  "restaurant","rhythm","schedule","scissors","separate","sergeant","supersede",
  "surveillance","threshold","tomorrow","tyranny","until","vacuum","vicious","weather",
  "weird","acceptable","accidentally","accidentally","acknowledgment","acquiesce",
  "camaraderie","connoisseur","entrepreneur","immediately","miscellaneous","occasionally",
  "perseverance","superintendent","temperature","unnecessary","wherever","withhold",
];

const JAVASCRIPT_KEYWORDS: readonly string[] = [
  "abstract","arguments","async","await","boolean","break","byte","case","catch","char",
  "class","const","continue","debugger","default","delete","do","double","else","enum",
  "eval","export","extends","false","final","finally","float","for","function","goto",
  "if","implements","import","in","instanceof","int","interface","let","long","native",
  "new","null","of","package","private","protected","public","return","short","static",
  "super","switch","synchronized","this","throw","throws","transient","true","try",
  "typeof","undefined","var","void","volatile","while","with","yield","console",
  "document","window","array","object","string","number","promise","symbol","iterator",
  "generator","proxy","reflect","map","set","regexp","error","json","math","date",
  "fetch","request","response","module","require","prototype","constructor","length",
  "push","pop","shift","slice","splice","reduce","filter","forEach","indexOf",
  "toString","valueOf","hasOwnProperty","addEventListener","querySelector","createElement",
  "appendChild","removeChild","setAttribute","getAttribute","className","innerHTML",
  "textContent","setTimeout","setInterval","clearTimeout","clearInterval","parseFloat",
  "parseInt","isNaN","encodeURI","decodeURI","async","then","catch","finally","resolve",
  "reject","all","race","allSettled","any","from","keys","values","entries","assign",
  "freeze","seal","create","defineProperty","getPrototypeOf","bind","call","apply",
];

/** All wordlists keyed by language id. */
export const WORDLISTS: Readonly<Record<string, readonly string[]>> = {
  english:                     ENGLISH,
  english_1k:                  ENGLISH_1K,
  english_5k:                  ENGLISH_5K,
  english_10k:                 ENGLISH_10K,
  english_commonly_misspelled: COMMONLY_MISSPELLED,
  javascript_keywords:         JAVASCRIPT_KEYWORDS,
};

/* ─── Word generation ─── */

/**
 * Pick `count` random words from `wordlist`, optionally adding
 * punctuation and numbers.
 */
export function generateWords(
  wordlist: readonly string[],
  count: number,
  punctuation: boolean,
  numbers: boolean,
): string[] {
  const result: string[] = [];
  let sentenceLen = 0;
  let sentenceStart = true;

  for (let i = 0; i < count; i++) {
    /* occasional number substitution */
    if (numbers && Math.random() < 0.06) {
      result.push(String(Math.floor(Math.random() * 9999) + 1));
      sentenceLen++;
      continue;
    }

    let word = wordlist[Math.floor(Math.random() * wordlist.length)];

    if (punctuation) {
      /* capitalise sentence start */
      if (sentenceStart) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
        sentenceStart = false;
      }
      sentenceLen++;

      /* end sentence (5–14 words) */
      if (sentenceLen >= 5 + Math.floor(Math.random() * 10)) {
        const ends = [".", ".", ".", "!", "?"];
        word += ends[Math.floor(Math.random() * ends.length)];
        sentenceLen = 0;
        sentenceStart = true;
      } else if (Math.random() < 0.08) {
        word += ",";
      } else if (Math.random() < 0.02) {
        word += ";";
      }
    }

    result.push(word);
  }

  return result;
}
