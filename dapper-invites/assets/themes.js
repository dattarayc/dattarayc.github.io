// All theme data lives here. Adding a theme = adding one entry (plus its art pieces in art.js
// and its body[data-theme] block in themes.css, which a unit test keeps in sync with `vars`).
// melody: root = MIDI note; scale = semitone offsets; pattern = [[scaleDegree, beats], ...]
// (degrees past the scale length wrap up an octave, negative degrees wrap down).
const T=(id,label,swatch,vars,art,envelope,melody)=>({id,label,swatch,vars:{...vars,'--env-body':envelope.body,'--env-flap':envelope.flap,'--env-seal':envelope.seal},art,envelope,melody});

const MAJOR=[0,2,4,5,7,9,11], PENT=[0,2,4,7,9], MINOR=[0,2,3,5,7,8,10];

export const THEMES=[
  T('unicorn','Unicorn Magic',['#805589','#f0e3f5','#b18a52'],
    {'--ink':'#493651','--accent':'#805589','--gold':'#b18a52','--paper':'#fffaf8','--bg':'#f0e3f5','--edge':'#e4cfe4'},
    ['unicorn','rainbow','cloud','sparkle','star','heart'],
    {body:'#e9cce8',flap:'#cda9d2',seal:'#c6a065'},
    {bpm:104,root:79,scale:PENT,wave:'sine',pad:false,   // music-box, high register
     pattern:[[0,1],[2,.5],[4,.5],[5,1],[4,1],[2,.5],[3,.5],[1,1],[2,.5],[4,.5],[6,1],[5,1],[4,.5],[2,.5],[0,2]]}),
  T('zoo','Petting Zoo & Ponies',['#c2703d','#fbe7bd','#5f8f4e'],
    {'--ink':'#4a3422','--accent':'#9d5429','--gold':'#8a6516','--paper':'#fffaf0','--bg':'#fbe7bd','--edge':'#ecd29b'},
    ['horse','lamb','bunny','chick','barn','hay'],
    {body:'#e9b979',flap:'#c98b4b',seal:'#5f8f4e'},
    {bpm:132,root:60,scale:MAJOR,wave:'triangle',pad:false,   // bouncy
     pattern:[[0,.5],[2,.5],[4,.5],[2,.5],[5,.5],[4,.5],[2,.5],[0,.5],[4,.5],[5,.5],[7,1],[5,.5],[4,.5],[2,.5],[0,1]]}),
  T('garden','Enchanted Garden',['#507650','#e4efdb','#d98aa5'],
    {'--ink':'#304b3b','--accent':'#4d714d','--gold':'#86662a','--paper':'#fffdf1','--bg':'#e4efdb','--edge':'#c4d5b9'},
    ['butterfly','flower','ladybug','leaf','sparkle'],
    {body:'#cfe0bd',flap:'#a9c58f',seal:'#d98aa5'},
    {bpm:96,root:67,scale:MAJOR,wave:'sine',pad:false,   // gentle harp arpeggios
     pattern:[[0,.5],[2,.5],[4,.5],[7,.5],[4,.5],[2,.5],[1,.5],[3,.5],[5,.5],[8,.5],[5,.5],[3,.5],[0,.5],[2,.5],[4,1.5]]}),
  T('midnight','Midnight Stars',['#e9c38c','#15172b','#57516b'],
    {'--ink':'#f6e9dd','--accent':'#e9c38c','--gold':'#d9b36c','--paper':'#20223b','--bg':'#15172b','--edge':'#57516b'},
    ['moon','star','castle','cloud','sparkle'],
    {body:'#33365c',flap:'#44487a',seal:'#e9c38c'},
    {bpm:56,root:57,scale:MINOR,wave:'sine',pad:true,   // slow minor pad
     pattern:[[0,2],[2,2],[4,2],[6,2],[4,2],[3,2],[1,2],[0,4]]}),
  T('shooting-stars','Shooting Stars',['#7ec8ff','#0e1a3d','#ffd86b'],
    {'--ink':'#e8f1ff','--accent':'#7ec8ff','--gold':'#ffd86b','--paper':'#172552','--bg':'#0e1a3d','--edge':'#3a4d8a'},
    ['comet','star','sparkle','moon'],
    {body:'#26397a',flap:'#35509c',seal:'#ffd86b'},
    {bpm:120,root:64,scale:PENT,wave:'triangle',pad:false,   // ascending arpeggios
     pattern:[[0,.5],[1,.5],[2,.5],[3,.5],[4,.5],[5,.5],[6,.5],[7,1],[2,.5],[3,.5],[4,.5],[5,.5],[6,.5],[7,.5],[8,1],[9,2]]}),
  T('wizardry','Wizardry',['#6a3fa0','#2a1747','#e0b93f'],
    {'--ink':'#f0e6ff','--accent':'#c9a0ff','--gold':'#e0b93f','--paper':'#35205a','--bg':'#2a1747','--edge':'#6a4a9c'},
    ['hat','wand','potion','spellbook','star'],
    {body:'#4b2d7f',flap:'#6a3fa0',seal:'#e0b93f'},
    {bpm:84,root:62,scale:[0,2,3,5,7,9,10],wave:'triangle',pad:true,   // dorian, mystical
     pattern:[[0,1],[2,1],[3,.5],[4,.5],[2,1],[1,1],[0,.5],[-1,.5],[0,2],[4,1],[5,.5],[4,.5],[3,1],[2,1],[0,2]]}),
  T('fairyland','Fairyland',['#3fae8f','#e3f7ee','#f2a6d2'],
    {'--ink':'#2c4a45','--accent':'#257a65','--gold':'#866a2b','--paper':'#fbfffd','--bg':'#e3f7ee','--edge':'#bfe3d6'},
    ['fairy','mushroom','glow-dots','flower','sparkle'],
    {body:'#c4ecdc',flap:'#92d6bd',seal:'#f2a6d2'},
    {bpm:112,root:76,scale:[0,2,4,6,7,9,11],wave:'sine',pad:false,   // lydian sparkle
     pattern:[[0,.5],[2,.5],[4,.5],[6,.5],[7,.5],[6,.5],[4,.5],[9,1],[7,.5],[6,.5],[4,.5],[2,.5],[3,.5],[4,.5],[0,1]]}),
  T('wonderland','Wonderland',['#b3283f','#f5e9d3','#2b6f8a'],
    {'--ink':'#3b2a33','--accent':'#a82a45','--gold':'#816624','--paper':'#fffaf0','--bg':'#f5e9d3','--edge':'#e0c9a6'},
    ['teacup','card-suits','pocket-watch','swirl','key'],
    {body:'#e8c9a0',flap:'#c9786f',seal:'#2b6f8a'},
    {bpm:138,root:64,scale:[0,2,4,6,8,10],wave:'sine',pad:false,   // whole-tone, odd waltz
     pattern:[[0,1],[2,.5],[3,.5],[1,1],[4,1],[3,.5],[2,.5],[5,1],[3,1],[1,.5],[0,.5],[2,1],[4,1],[1,1],[0,1]]}),
  T('legos','Legos',['#d62828','#fff3d6','#1d6fd6'],
    {'--ink':'#2b2b3a','--accent':'#d62828','--gold':'#916700','--paper':'#ffffff','--bg':'#fff3d6','--edge':'#f0d58a'},
    ['brick-red','brick-blue','brick-yellow','brick-green'],
    {body:'#ffd23f',flap:'#e0b000',seal:'#d62828'},
    {bpm:140,root:60,scale:MAJOR,wave:'square',pad:false,   // playful chiptune
     pattern:[[0,.5],[2,.5],[0,.5],[4,.5],[2,.5],[5,.5],[4,1],[7,.5],[5,.5],[4,.5],[2,.5],[3,.5],[1,.5],[0,1]]}),
];

const ALIASES={fairytale:'unicorn'};
export function getTheme(id){
  const k=ALIASES[id]??id;
  return THEMES.find(t=>t.id===k)??THEMES[0];
}
