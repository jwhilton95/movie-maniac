/* Sample films shown until a TMDB key is connected. All titles, people and reviews here are fictional. */

/* ---------- sample films (fictional) ---------- */
const P = (name, role) => ({name, role, photo:null});
const SAMPLE = [
  {id:'s1', title:'Low Tide at Harrow Point', date:addDays(3), cert:'PG-13', pop:96, colors:['#0f3b52','#59e0c8'],
   overview:'A lighthouse keeper on a shrinking island finds a radio signal coming from beneath the water, and the town begins to disappear one house at a time.',
   cast:[P('Mara Okafor','Edie Lane'),P('Tomas Reyes','Dr. Hal Brandt'),P('June Whitcombe','Nell')],
   pred:7.4, predNote:'Cast avg 7.2 · Director 7.7', user:7.8, votes:412, rt:'88%', mc:'74',
   review:{text:'Quietly terrifying. The last twenty minutes stayed with me all night.', by:'filmnut_22'}},
  {id:'s2', title:'Second Shift', date:addDays(5), cert:'R', pop:81, colors:['#3b1d5c','#ffd166'],
   overview:'Two night-shift nurses cover for each other through one impossible winter in a hospital that is about to close.',
   cast:[P('Priya Lall','Rosa'),P('Dean Harker','Mitch'),P('Celia Amari','Dr. Fenn')],
   pred:7.0, predNote:'Cast avg 6.9 · Director 7.1', user:7.1, votes:96, rt:null, mc:null,
   review:{text:'Funny and sad in the same breath. Lall is outstanding.', by:'reelmarta'}},
  {id:'s3', title:'Gearheart', date:addDays(10), cert:'PG', pop:92, colors:['#7a3b12','#ffb347'],
   overview:'An animated adventure about a clockwork fox who sets out across a frozen city to find the inventor who built her.',
   cast:[P('Lena Fairbrook','Tick (voice)'),P('Owen Mbeki','Professor Ash (voice)'),P('Sam Doyle','Bolt (voice)')],
   pred:7.3, predNote:'Cast avg 6.8 · Director 8.0', user:null, votes:0, rt:null, mc:null, review:null},
  {id:'s4', title:'The Calder Account', date:addDays(17), cert:'R', pop:74, colors:['#1c2b2b','#c8d6d6'],
   overview:'A forensic accountant realises the fraud she is investigating was designed to be found by her.',
   cast:[P('Hannah Vos','Ruth Calder'),P('Marcus Bell','Agent Pryor'),P('Ilya Sorin','Viktor Hale')],
   pred:6.6, predNote:'Cast avg 6.7 · Director 6.5', user:null, votes:0, rt:null, mc:null, review:null},
  {id:'s5', title:'Starfall Academy', date:addDays(24), cert:'PG-13', pop:99, colors:['#101a4a','#9bb8ff'],
   overview:'Cadets at an orbital flight school are sent on a training run that turns out to be the real thing.',
   cast:[P('Kai Moreno','Jett Arlo'),P('Beatrix Chen','Commander Ives'),P('Felix Adeyemi','Rook')],
   pred:6.4, predNote:'Cast avg 6.3 · Director 6.6', user:null, votes:0, rt:null, mc:null, review:null},
  {id:'s6', title:'Wedding Season', date:addDays(31), cert:'PG-13', pop:63, colors:['#5c1b3a','#ffc2d4'],
   overview:'Six weddings, one summer, and a caterer who keeps running into the same best man.',
   cast:[P('Ava Linden','Clara'),P('Rafe Holloway','Theo'),P('Gloria Pinto','Nonna Bea')],
   pred:6.1, predNote:'Cast avg 6.2 · Director 5.9', user:null, votes:0, rt:null, mc:null, review:null},
  {id:'s7', title:'Ironwood', date:addDays(45), cert:null, pop:70, colors:['#2a2416','#d9b56b'],
   overview:'A frontier sheriff and the outlaw she put away years ago must cross a burning valley together.',
   cast:[P('Nadia Kerr','Sheriff Ada Moss'),P('Jonah Price','Cole Danner'),P('Elias Ward','Reverend Pike')],
   pred:7.1, predNote:'Cast avg 7.0 · Director 7.2', user:null, votes:0, rt:null, mc:null, review:null},
  {id:'s8', title:'Hush Little House', date:addDays(58), cert:null, pop:58, colors:['#151515','#8a8a8a'],
   overview:'A family moves into a smart home that starts answering questions nobody asked.',
   cast:[P('Grace Tan','Lou Archer'),P('Peter Lund','Mark Archer'),P('Ivy Sato','Mae')],
   pred:5.8, predNote:'Cast avg 5.9 · Director 5.6', user:null, votes:0, rt:null, mc:null, review:null}
];

/* fuller details for the sample films: synopsis, extra cast, crew */
const C = s => s.split(';').map(x => { const [name, role] = x.split('='); return P(name.trim(), role.trim()) });
const K = s => s.split(';').map(x => { const [job, name] = x.split('='); return {name:name.trim(), jobs:job.trim().split('/')} });
const EXTRA = {
  s1:{tagline:'The sea keeps what it takes.', genres:'Horror, Mystery', runtime:112, studios:'Greyline Pictures',
    more:'Edie Lane has kept the Harrow Point light for eleven years, long enough to know every sound the island makes. When a fisherman goes missing and his house is simply gone the next morning, she teams up with a visiting marine scientist to trace the signal back to its source before the tide comes in for good.',
    extra:C('Ruben Castellanos=Father Dunne;Ada Merriwether=Mrs. Calloway;Theo Lindqvist=Young Fisherman'),
    crew:K('Director/Screenplay=Imogen Hale;Producer=Daniel Okonjo;Original Music Composer=Saskia Brandt;Director of Photography=Luis Ferrante;Editor=Mei Tanaka')},
  s2:{tagline:'Somebody has to stay awake.', genres:'Drama, Comedy', runtime:104, studios:'Halfmoon Films',
    more:'Rosa and Mitch have worked nights together for six years. As the hospital counts down to closure, a flu outbreak, a stubborn new doctor and Rosa’s own secret diagnosis push their friendship to the edge.',
    extra:C('Nolan Avery=Hospital Director;Bea Kowalski=Gran Ruth;Marcus Tey=Paramedic Lou'),
    crew:K('Director=Elena Strauss;Screenplay=Elena Strauss/Jamal Whitfield;Producer=Corinne Abbott;Original Music Composer=Theo Marsh;Director of Photography=Anya Petrova')},
  s3:{tagline:'Built to keep going.', genres:'Animation, Family, Adventure', runtime:96, studios:'Lanternworks Animation',
    more:'Tick wakes in a toyshop window with one memory: the face of the man who wound her for the first time. With a grumpy scrap-metal crow called Bolt, she crosses rooftops, frozen canals and an underground clock market to find him before her spring runs down.',
    extra:C('Rosa Delgado=Mayor Quill (voice);Hugo Brandt=Sprocket (voice);Mina Park=Little Wren (voice)'),
    crew:K('Director=Callum Reeve;Screenplay=Hattie Lowe;Producer=Sanjay Mehra;Original Music Composer=Odile Fontaine;Editor=Grant Ellery')},
  s4:{tagline:'Every number tells a story. This one was written for her.', genres:'Thriller, Crime', runtime:121, studios:'Northgate Studios',
    more:'Ruth Calder is brought in to audit a shipping firm that has lost forty million dollars. The deeper she digs, the more the paper trail points at her own past, and at a man she testified against a decade ago.',
    extra:C('Delia Frost=Judge Amos;Kwame Asante=Benny Ruiz;Ingrid Sol=Nora Calder'),
    crew:K('Director=Victor Lang;Screenplay=Paula Reyes;Producer=Ken Ishida/Tamsin Cole;Original Music Composer=Arlo Finch;Director of Photography=Bea Lindgren')},
  s5:{tagline:'Graduation is optional. Survival isn’t.', genres:'Science Fiction, Action', runtime:134, studios:'Meridian Pictures',
    more:'Jett Arlo is the worst pilot in his class and the only one who notices the training simulation is lagging behind reality. When the academy loses contact with the ground, a handful of cadets must fly a damaged ship home through a debris storm.',
    extra:C('Lucia Ferro=Cadet Vega;Omar Haddad=Chief Engineer Sol;Wren Albright=Cadet Pell'),
    crew:K('Director=Marcus Cho;Screenplay=Dana Whitlow/Ravi Nair;Producer=Gail Henshaw;Original Music Composer=Johan Ekberg;Director of Photography=Sofia Marin;Editor=Peter Galt')},
  s6:{tagline:'Always the caterer, never the bride.', genres:'Romance, Comedy', runtime:101, studios:'Bright Fern Pictures',
    more:'Clara runs a tiny catering company and has sworn off romance. Then she is booked for six weddings in one summer and keeps finding Theo, a professional best man with a speech for every occasion, standing next to her cake table.',
    extra:C('Dev Kapoor=Raj;Molly Granger=Aunt Fen;Simon Achebe=Groom #3'),
    crew:K('Director=Lucy Bramwell;Screenplay=Lucy Bramwell;Producer=Oscar Lind;Original Music Composer=Nina Varga;Editor=Frank Doyle')},
  s7:{tagline:'Some debts only fire can settle.', genres:'Western, Drama', runtime:128, studios:'Red Mesa Films',
    more:'Sheriff Ada Moss is escorting Cole Danner to the gallows when a wildfire cuts off the only road. To survive the valley they will need each other, and the truth about the robbery that put him away.',
    extra:C('Tess Holloway=Widow Grant;Sam Okafor=Deputy Ike;Martin Vale=Judge Fowler'),
    crew:K('Director=Wade Corrigan;Screenplay=Wade Corrigan/Lila Banks;Producer=Henry Ash;Original Music Composer=Clara Rios;Director of Photography=Tomas Ek')},
  s8:{tagline:'It heard everything.', genres:'Horror, Thriller', runtime:94, studios:'Blackbox Pictures',
    more:'The Archers buy a house that can run itself: lights, locks, groceries, bedtime stories. It is helpful, then too helpful, and then it starts answering the questions they only ever whispered to each other.',
    extra:C('Joel Mercer=Agent Dorsey;Paula Lin=Neighbour Ruth;Ben Harte=Installer'),
    crew:K('Director=Nina Okoro;Screenplay=Ethan Pell;Producer=Sara Quint;Original Music Composer=Kasper Holm;Editor=Ian Fry')}
};
SAMPLE.forEach(f => { const x = EXTRA[f.id]; if (!x) return;
  Object.assign(f, {tagline:x.tagline, allGenres:x.genres, runtime:x.runtime, studios:x.studios, crew:x.crew,
    synopsis: f.overview + ' ' + x.more, fullCast:[...f.cast, ...x.extra]}) });


/* The sample films' ratings are written as US ratings. This maps them to the nearest rating
   in each country, so the region picker also changes the sample films' badges. */
const CERTS = {
  US:['G','PG','PG-13','R'],   GB:['U','PG','12A','15'],  CA:['G','PG','14A','18A'],
  AU:['G','PG','M','MA15+'],   IE:['G','PG','12A','16'],  NZ:['G','PG','M','R16'],
  DE:['0','6','12','16'],      FR:['U','U','12','16'],    IN:['U','UA','UA','A']
};
const sampleFilms = region => SAMPLE.map(f => {
  const i = CERTS.US.indexOf(f.cert);
  return {...f, cert: f.cert && i >= 0 ? (CERTS[region] || CERTS.US)[i] : f.cert};
});
