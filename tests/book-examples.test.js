const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs'),path=require('path');
const v=new VirtualConsole();v.on('jsdomError',e=>console.log('ERR',e.message,e.detail&&e.detail.message));
const w=new JSDOM(fs.readFileSync(path.join(__dirname,'..','cipher-suite.html'),'utf8'),{runScripts:'dangerously',url:'http://localhost/',virtualConsole:v,beforeParse(x){x.HTMLCanvasElement.prototype.getContext=()=>({});x.TextEncoder=TextEncoder;x.TextDecoder=TextDecoder;Object.defineProperty(x,'crypto',{value:require('crypto').webcrypto})}}).window;
const q=i=>w.document.getElementById(i);q('old').checked=false;q('old').onchange();
const run=(m,k,i,d)=>{q('m').value=m;q('k').value=k;q('in').value=i;q(d?'dec':'enc').click();return q('out').textContent};
const has=m=>[...q('m').options].some(o=>o.value==m);
// Vectors taken from Helen Gaines, Elementary Cryptanalysis (1939), Project Gutenberg 75074
const V=[
['Columnar transposition','HALIFAX','LETUSHEARFROMYOUATONCECONCERNINGJEWELSXXXX','ERUCILHMNEEXSOOCJXLAOENEURTNGXTFAONSEYCRWX','Fig. 11 columnar, key HALIFAX'],
['Nihilist transposition','SCOTIA','LETUSHEARFROMYOUATONCEABOUTJEWELSXXX','EUJWTORAFOREANEBCOXLXXSEAYUTOMSEUHTL','Fig. 12 Nihilist, key SCOTIA'],
['Turning grille (4x4)','6:3,11,12,14,20,21,24,32,36','MISFIREONVIADUCTJOBXRUSHINSTRUCTIONS','BTMRXUVCIAISRFDUSUTIRIHEINONCSTOJSON','Fig. 19-20 Fleissner grille, 6x6'],
['Tri-numeral (Trithemius)','','AJZ','111 211 332','Fig. 4 tri-numeral alphabet']];
let pass=0;for(const[m,k,i,e,label]of V){if(!has(m)){console.log('MISSING METHOD',m);continue}let o;try{o=run(m,k,i)}catch(x){o='ERR'}const ok=o.replace(/\s/g,'')==e.replace(/\s/g,'');if(ok)pass++;else console.log('MISMATCH',label,'\n  got     ',o,'\n  expected',e)}
console.log('Worked examples from Gaines (1939) passing:',pass,'of',V.length);process.exitCode=pass==V.length?0:1;
// repeated-letter key longer than 10: compare with an independent reference
const refCol=(t,k)=>{const n=k.length,ord=[...k].map((c,i)=>[c,i]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]).map(x=>x[1]),r=t.length/n;let o='';for(const c of ord)for(let i=0;i<r;i++)o+=t[i*n+c];return o};
const T24='THEQUICKBROWNFOXJUMPSOVERLAZYDG',pt=T24.slice(0,24),key='ABRACADABRAA';
const refOK=run('Columnar transposition',key,pt)==refCol(pt,key);console.log('columnar, 12-letter key with repeats matches reference:',refOK);if(!refOK)process.exitCode=1;
