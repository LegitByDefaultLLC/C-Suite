const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs'),path=require('path');
const HTML=fs.readFileSync(path.join(__dirname,'..','cipher-suite.html'),'utf8');
const mk=(store)=>{const v=new VirtualConsole();v.on('jsdomError',e=>{if(!/navigation/i.test(e.message))console.log('ERR',e.message,e.detail&&e.detail.message)});
 return new JSDOM(HTML,{runScripts:'dangerously',url:'http://localhost/',virtualConsole:v,beforeParse(x){x.HTMLCanvasElement.prototype.getContext=()=>({});x.TextEncoder=TextEncoder;x.TextDecoder=TextDecoder;x.confirm=()=>true;if(store)for(const k in store)x.localStorage.setItem(k,store[k])}}).window};
let w=mk(),q=i=>w.document.getElementById(i);const ev=s=>w.eval(s);
let pass=0,fail=0;const T=(name,ok,extra)=>{ok?pass++:fail++;console.log((ok?'PASS ':'FAIL ')+name+(extra&&!ok?'  -> '+extra:''))};
// 1 template
const tpl=ev('JSON.stringify(PACK_TEMPLATE)');const vt=ev('validatePack')(tpl);
T('blank template validates with no errors',!vt.err&&vt.results.every(r=>r.ok),JSON.stringify((vt.results||[]).filter(r=>!r.ok)));
T('template has all 11 item types',new Set(JSON.parse(tpl).items.map(i=>i.type)).size==11);
// 2 real pack with good and bad items
const pack={format:'cipher-suite-pack',version:1,name:'Test pack',author:'Tester',created:'2026-12-25',notes:'for testing',items:[
 {type:'library',year:1890,label:'1890',name:'Imported thing',text:'about the thing',source:'a book'},
 {type:'famous',name:'Imported cipher',date:'1901',text:'QWERT YUIOP ASDFG HJKLZ',source:'Some Book p. 3',status:'Unsolved',note:'second line unclear'},
 {type:'famous',name:'Evil markup',date:'1902',text:'<img src=x onerror="window.__pwned=1"> ZZZZZ',source:'<b>x</b>',status:'?'},
 {type:'link',group:'Test links',title:'A link',url:'https://example.org/page',note:'ok'},
 {type:'link',group:'Bad',title:'Plain http',url:'http://example.org/'},
 {type:'link',group:'Bad',title:'Script',url:'javascript:alert(1)'},
 {type:'link',group:'Bad',title:'Quote trick',url:'https://x.org/" onmouseover="alert(1)'},
 {type:'method',kind:'substitution',name:'Test symbols',year:1899,label:'1899',hint:'No key.',cipher:['@','#','$','%','&','*','+','=','?','!','~','^','<','>','¤','|','1','2','3','4','5','6','7','8','9','0']},
 {type:'method',kind:'substitution',name:'Test letters',year:1920,label:'1920',hint:'No key.',cipher:'ZYXWVUTSRQPONMLKJIHGFEDCBA'},
 {type:'method',kind:'codebook',name:'Test codebook',year:null,label:'Uncertain',hint:'Words.',pairs:[['attack','ZEBRA'],['dawn','MAPLE'],['bridge','OTTER']]},
 {type:'method',kind:'javascript',name:'Code injection',code:'alert(1)'},
 {type:'method',kind:'substitution',name:'Caesar',year:1,cipher:'ZYXWVUTSRQPONMLKJIHGFEDCBA'},
 {type:'method',kind:'substitution',name:'Short alphabet',cipher:'ABC'},
 {type:'recipe',name:'Test recipe',steps:[{method:'Test letters',key:''},{method:'Caesar',key:'4'}]},
 {type:'recipe',name:'Broken recipe',steps:[{method:'No such method',key:''}]},
 {type:'helper_knowledge',keywords:['zxqv'],answer:'ZXQV is a made-up cipher used for testing.'},
 {type:'helper_rule',name:'Digits rule',when:{charset:'digits',minLength:10,distinctMax:3},say:'Rule fired: very few different digits.',try:[{method:'Test letters',keys:['']}]},
 {type:'helper_rule',name:'Bad rule',when:{evil:true},say:'x'},
 {type:'keywords',words:['Moonstone','ab','not a word!','Cobalt']},
 {type:'story_questions',key:'mind',text:'Custom mind question?'},
 {type:'date',method:'Atbash',year:-500,label:'About 500 BC (corrected)'},
 {type:'helper_settings',settings:{top:2,detail:'Short'}},
 {type:'helper_settings',settings:{nonsense:1}},
 {type:'mystery',x:1}]};
q('imtext').value=JSON.stringify(pack);q('imcheck').click();
const boxes=[...q('imrep').querySelectorAll('input[type=checkbox][data-i]')];
T('check lists every item',boxes.length==pack.items.length,boxes.length);
const okCount=boxes.filter(b=>!b.disabled).length;console.log('   importable:',okCount,'of',boxes.length,'| rejected reasons:',[...q('imrep').querySelectorAll('.item')].filter(d=>/^Skipped/.test(d.textContent.trim())).map(d=>d.textContent.replace(/Skipped\. /,'').slice(0,55)).join(' ; '));
const rejected=boxes.filter(b=>b.disabled).length;T('exactly the 8 bad items are rejected',rejected==8,rejected);
const dupBox=boxes[11];T('item that clashes with a built-in method is not ticked',!dupBox.checked);
q('imset')&&(q('imset').checked=true);
[...q('imrep').querySelectorAll('button')].find(b=>/Import/.test(b.textContent)).click();
console.log('   result:',q('imrep').textContent.replace(/\n/g,' | ').slice(0,300));
// effects
T('library entry shows in Library',/Imported thing/.test(q('lib').textContent)&&/From imported packs/.test(q('lib').textContent));
const famIdx=ev('FAM.findIndex(f=>f[0]=="Imported cipher")');T('famous entry added and selectable',famIdx>0);q('fam').value=famIdx;q('fam').onchange();T('famous text shown',q('famtext').textContent=='QWERT YUIOP ASDFG HJKLZ');
T('famous entry usable in the Challenge presets',[...q('chpre').options].some(o=>o.text=='Imported cipher'));
const ei=ev('FAM.findIndex(f=>f[0]=="Evil markup")');q('fam').value=ei;q('fam').onchange();T('markup is shown as plain text, not run',q('famtext').querySelector('img')===null&&!w.__pwned&&/<img/.test(q('famtext').textContent));
T('markup in the source line is plain text',q('faminfo').querySelector('b')===null);
T('good link is shown with https',[...q('linkbox').querySelectorAll('a')].some(a=>a.href=='https://example.org/page'));
T('no http or javascript links got in',![...q('linkbox').querySelectorAll('a')].some(a=>/^(http:|javascript:)/.test(a.href)));
const sym=ev('M["Test symbols"][0]'),sl=ev('M["Test letters"][0]'),cb=ev('M["Test codebook"][0]');
T('substitution (symbols) round trips (strict)',sym(sym('HELLO WORLD','',false),'',true)=='HELLO WORLD'&&sym('HELLO','',false)!='HELLO',sym('HELLO WORLD','',false));
T('a pack using / as a symbol is rejected',!ev('validateItem')({type:'method',kind:'substitution',name:'Slash',cipher:['/','#','$','%','&','*','+','=','?','!','~','^','<','>','¤','|','1','2','3','4','5','6','7','8','9','0']}).ok);
T('substitution (letters) is Atbash-like',sl('HELLO','',false)=='SVOOL'&&sl('SVOOL','',true)=='HELLO');
T('codebook round trips',cb('Attack the bridge at dawn','',false)=='ZEBRA the OTTER at MAPLE'&&cb('ZEBRA the OTTER at MAPLE','',true)=='attack the bridge at dawn',cb('Attack the bridge at dawn','',false));
q('old').checked=false;q('old').onchange();T('imported methods appear in Make or read with their dates',[...q('m').options].some(o=>/1899\s+Test symbols/.test(o.text)));
T('imported methods appear in Create a cipher',[...q('wsadd').options].some(o=>/Test letters/.test(o.text)));
T('good recipe added, broken recipe skipped',/Test recipe/.test(q('wslist').textContent)&&!/Broken recipe/.test(q('wslist').textContent));
T('helper answers from imported knowledge',/made-up cipher used for testing/.test(ev('answer')('what is a zxqv')));
const dig='1112 2121 1122 1211 2112';const an=ev('analyse')(dig);T('imported rule fires and tries its method',/Rule fired/.test(an),an.slice(0,200));
T('rule matching is conditional (no fire on 20 different digits)',!/Rule fired/.test(ev('analyse')('9876543210 1234567890')));
T('keywords added (valid ones only; 2-letter words are allowed, punctuation is not)',ev('KWX.join(",")')=='MOONSTONE,AB,COBALT',ev('KWX.join(",")'));
T('story question wording replaced',ev('getQ().find(q=>q[0]=="mind")[1]')=='Custom mind question?');
T('date correction applied',ev('DT["Atbash"][1]')=='About 500 BC (corrected)'&&ev('DT["Atbash"][0]')==-500);
T('helper settings applied when ticked',ev('HS.top')==2&&ev('HS.detail')=='Short');
T('pack saved',JSON.parse(w.localStorage.packs).length==1&&JSON.parse(w.localStorage.packs)[0].items.length>=14);
// persistence: new page with only the stored data
const store={packs:w.localStorage.packs,hsettings:w.localStorage.hsettings};
const w2=mk(store);const q2=i=>w2.document.getElementById(i);
T('after reload: imported method exists',!!w2.eval('M["Test codebook"]'));
const parts={library:/Imported thing/.test(q2('lib').textContent),famous:w2.eval('FAM.some(f=>f[0]=="Imported cipher")'),link:[...q2('linkbox').querySelectorAll('a')].some(a=>a.href=='https://example.org/page'),recipe:/Test recipe/.test(q2('wslist').textContent),rule:w2.eval('HR.length')==1,knowledge:w2.eval('HK.length')==1,keywords:w2.eval('KWX.length')==3,story:w2.eval('SQX.mind')=='Custom mind question?',date:w2.eval('DT["Atbash"][0]')==-500};
T('after reload: every kind of imported item is back',Object.values(parts).every(Boolean),JSON.stringify(parts));
T('after reload: pack listed under Installed packs',/Test pack/.test(q2('imlist').textContent));
// remove
[...q2('imlist').querySelectorAll('button')].find(b=>b.textContent=='Remove').click();T('remove pack empties storage',JSON.parse(w2.localStorage.packs).length==0);
// not json, wrong format, too many
for(const[txt,re,label]of[['hello','not valid JSON','plain text'],['{"format":"other"}','not a Cipher Suite pack','wrong format'],[JSON.stringify({format:'cipher-suite-pack',version:2,items:[]}),'version 2','wrong version'],[JSON.stringify({format:'cipher-suite-pack',version:1,items:new Array(3001).fill({type:'keywords',words:['AB']})}),'Too many','too many items'],[JSON.stringify({format:'cipher-suite-pack',version:1})  ,'no “items”','no items']]){const r=ev('validatePack')(txt);T('rejects '+label,r.err&&new RegExp(re).test(r.err),r.err)}
const big=ev('validatePack')(JSON.stringify({format:'cipher-suite-pack',version:1,items:[{type:'famous',name:'x',date:'1',text:'A'.repeat(25000)}]}));T('rejects an oversize text item',!big.results[0].ok);
// 3 settings
w.eval('HS.oldOnly=true');
const vig='LXFOPVEFRNHRLXFOPVEFRNHR'; // short
const text=ev('M["Vigenère"][0]')('THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGANDTHENRUNSAWAYTOTHEHILLSBEYONDTHERIVERANDHIDESTHEREUNTILNIGHTFALLS','LEMON',false);
const guessCount=()=>(ev('analyse')(text).match(/\n\n/g)||[]).length;
w.eval('HS.top=1');const g1=ev('analyse')(text).split('Best guesses:')[1].trim().split('\n\n').length;w.eval('HS.top=5');const g5=ev('analyse')(text).split('Best guesses:')[1].trim().split('\n\n').length;
T('"how many guesses" setting works',g1==1&&g5==5,g1+' / '+g5);
w.eval('HS.top=1;HS.detail="Detailed"');const dtl=ev('analyse')(text);T('detailed mode adds real-word coverage and method notes',/% of letters in real words/.test(dtl));
w.eval('HS.detail="Short"');const sh=ev('analyse')(text);T('short mode gives only the text',!/key /.test(sh.split('Best guesses:')[1])&&sh.length<dtl.length);
w.eval('HS.detail="Normal";HS.showDates=true');T('dates shown when switched on',/\(1553\)/.test(ev('analyse')(text))||/\(\d{3,4}|\(About/.test(ev('analyse')(text)));
w.eval('HS.showDates=false');T('dates hidden when switched off',!/\(1553\)/.test(ev('analyse')(text)));
w.eval('HS.minLen=500');T('"too short" threshold works',/short \(under 500/.test(ev('analyse')(text)));w.eval('HS.minLen=20');
w.eval('HS.top=3;HS.useKw=true;HS.kw="NIGHTFALL"');const kwRes=ev('analyse')(ev('M["Vigenère"][0]')('ATTACKTHEFORTATDAWNTHENIGHTFALLSANDTHESOLDIERSRETREAT','NIGHTFALL',false));T('your own keyword is tried (found a key not in the built-in list)',/NIGHTFALL/.test(kwRes),kwRes.slice(0,200));
w.eval('HS.kw=""');
w.eval('HS.ask_date=false;HS.w_title="What is the place called?"');const qs=ev('getQ')();T('story: date question can be switched off and wording replaced',!qs.some(x=>x[0]=='date')&&qs.find(x=>x[0]=='title')[1]=='What is the place called?');
q('hs').click();T('story mode starts with the changed question',/What is the place called\?/.test(q('chat').textContent));
q('hsbox').querySelector('button').click();T('reset restores defaults',ev('HS.top')==3&&ev('HS.detail')=='Normal'&&ev('HS.ask_date')===true);
T('settings are saved',JSON.parse(w.localStorage.hsettings).top==3);
// 4 prompts
q('imtopic').value='ciphers in Victorian novels';w.navigator.clipboard={writeText:async()=>{throw 1}};q('imp1').click();
setTimeout(()=>{const t=q('imprompt').value;T('AI instructions include topic, format, rules and the list of what the app has',/Victorian novels/.test(t)&&/cipher-suite-pack/.test(t)&&/Never invent/.test(t)&&/Atbash/.test(t)&&/Tamam Shud/.test(t),t.length);
 q('imp2').click();setTimeout(()=>{const t2=q('imprompt').value;T('Helper-improvement instructions mention rules and index of coincidence',/helper_rule/.test(t2)&&/index of coincidence/.test(t2));
  w.eval("wsEncOut='HELLOTEST'");q('wschal').click();T('workshop "Challenge the app" button sends the text',q('chin').value=='HELLOTEST');
  T('backup covers packs and settings',/'packs','hsettings'/.test(HTML));
  console.log('\n'+pass+' passed, '+fail+' failed');process.exit(fail?1:0)},50)},50);
