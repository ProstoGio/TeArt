// Small texts the script needs, [Georgian, English]. Texts the owner edits come from the database (see render.ts).
const U={
  "cm": ["სმ", "cm"],
  "other": ["English", "ქართული"],
  "f.ph": ["ზომა, ფერები, როდისთვის გჭირდებათ…", "Size, colours, when you need it…"],
  "o.comm": ["ახალი შეკვეთა", "A new commission"],
  "o.other": ["სხვა შეკითხვა", "Something else"],
  "prev": ["წინა ნამუშევარი", "Previous artwork"],
  "next": ["შემდეგი ნამუშევარი", "Next artwork"],
  "close": ["დახურვა", "Close"],
  "sold": ["გაყიდულია", "Sold"],
  "f.sending": ["იგზავნება…", "Sending…"],
  "f.ok": ["გმადლობთ! შეტყობინება მივიღეთ და მალე გიპასუხებთ.", "Thank you! Your message arrived and you’ll get a reply soon."],
  "n.fail": ["შეტყობინება ვერ გაიგზავნა. სცადეთ ცოტა ხანში ხელახლა ან დაგვირეკეთ.", "The message couldn’t be sent. Try again in a moment, or call us."],
  "n.limit": ["შეტყობინება არ გაიგზავნა: ამ ქსელიდან უკვე მივიღეთ სხვა შეტყობინება. სცადეთ მოგვიანებით ან დაგვირეკეთ.", "Your message was not sent: we already have another one from this connection. Try again later, or call us."],
  "f.country": ["ქვეყნის კოდი", "Country code"],
  "f.find": ["ძებნა", "Search"],
  "f.none": ["ვერ მოიძებნა", "Nothing found"],
  "n.name": ["დაწერეთ თქვენი სახელი.", "Write your name."],
  "n.one": ["დატოვეთ ტელეფონი, ელფოსტა ან სოციალური ქსელის გვერდი, რომ გიპასუხოთ.", "Leave a phone number, an email or a social account so we can reply."],
  "n.phone": ["შეამოწმეთ ტელეფონის ნომერი.", "Check the phone number."],
  "n.mail": ["შეამოწმეთ ელფოსტის მისამართი.", "Check the email address."],
  "n.msg": ["დაწერეთ შეტყობინება.", "Write a message."],
  "n.off": ["ფორმა ჯერ არ მუშაობს და შეტყობინება არ გაიგზავნა. ამასობაში დაგვირეკეთ ან მოგვწერეთ WhatsApp-ზე.", "The form isn’t working yet, so your message was not sent. For now, call or write to us on WhatsApp."],
  "f.name": ["ფილტრი", "Filter"],
  "f.clear": ["ფილტრის მოხსნა", "Clear the filter"],
  "g.aria": ["ნამუშევრების გაფილტვრა", "Filter works"],
  "c.aria": ["დაგვირეკეთ ან მოგვწერეთ", "Call or message us"],
  "f.buy": ["შეძენა, ჩარჩო, მიწოდება ან სხვა შეკითხვა…", "Buying, framing, delivery or another question…"],
  "f.any": ["რით შეგვიძლია დაგეხმაროთ?", "How can we help?"],
  "n.bad": ["შეტყობინება არ გაიგზავნა. შეამოწმეთ ელფოსტა და ტელეფონი და სცადეთ ხელახლა.", "Your message was not sent. Check the email and phone number, then try again."],
  "d.buy": ["შეძენა ან შეკითხვა", "Buy or ask a question"],
  "d.ask": ["ამ ნამუშევარზე შეკითხვა", "Ask about this piece"],
  "wa.work": ["გამარჯობა! მაინტერესებს ნამუშევარი „{}“.", "Hello! I’m interested in “{}”."],
  "wa.comm": ["გამარჯობა! მინდა ნამუშევრის შეკვეთა.", "Hello! I’d like to commission a piece."]
};
const ART=D.works;
const CC=[["AF","93","ავღანეთი","Afghanistan"],["AL","355","ალბანეთი","Albania"],["DZ","213","ალჟირი","Algeria"],["AD","376","ანდორა","Andorra"],["AO","244","ანგოლა","Angola"],["AG","1268","ანტიგუა და ბარბუდა","Antigua & Barbuda"],["AR","54","არგენტინა","Argentina"],["AM","374","სომხეთი","Armenia"],["AW","297","არუბა","Aruba"],["AU","61","ავსტრალია","Australia"],["AT","43","ავსტრია","Austria"],["AZ","994","აზერბაიჯანი","Azerbaijan"],["BS","1242","ბაჰამის კუნძულები","Bahamas"],["BH","973","ბაჰრეინი","Bahrain"],["BD","880","ბანგლადეში","Bangladesh"],["BB","1246","ბარბადოსი","Barbados"],["BY","375","ბელარუსი","Belarus"],["BE","32","ბელგია","Belgium"],["BZ","501","ბელიზი","Belize"],["BJ","229","ბენინი","Benin"],["BM","1441","ბერმუდა","Bermuda"],["BT","975","ბუტანი","Bhutan"],["BO","591","ბოლივია","Bolivia"],["BA","387","ბოსნია და ჰერცეგოვინა","Bosnia & Herzegovina"],["BW","267","ბოტსვანა","Botswana"],["BR","55","ბრაზილია","Brazil"],["BN","673","ბრუნეი","Brunei"],["BG","359","ბულგარეთი","Bulgaria"],["BF","226","ბურკინა-ფასო","Burkina Faso"],["BI","257","ბურუნდი","Burundi"],["KH","855","კამბოჯა","Cambodia"],["CM","237","კამერუნი","Cameroon"],["CA","1","კანადა","Canada"],["CV","238","კაბო-ვერდე","Cape Verde"],["KY","1345","კაიმანის კუნძულები","Cayman Islands"],["CF","236","ცენტრალური აფრიკის რესპუბლიკა","Central African Republic"],["TD","235","ჩადი","Chad"],["CL","56","ჩილე","Chile"],["CN","86","ჩინეთი","China"],["CO","57","კოლუმბია","Colombia"],["KM","269","კომორის კუნძულები","Comoros"],["CG","242","კონგო - ბრაზავილი","Congo - Brazzaville"],["CD","243","კონგო - კინშასა","Congo - Kinshasa"],["CR","506","კოსტა-რიკა","Costa Rica"],["CI","225","კოტ-დივუარი","Côte d’Ivoire"],["HR","385","ხორვატია","Croatia"],["CU","53","კუბა","Cuba"],["CW","599","კიურასაო","Curaçao"],["CY","357","კვიპროსი","Cyprus"],["CZ","420","ჩეხეთი","Czechia"],["DK","45","დანია","Denmark"],["DJ","253","ჯიბუტი","Djibouti"],["DM","1767","დომინიკა","Dominica"],["DO","1809","დომინიკელთა რესპუბლიკა","Dominican Republic"],["EC","593","ეკვადორი","Ecuador"],["EG","20","ეგვიპტე","Egypt"],["SV","503","სალვადორი","El Salvador"],["GQ","240","ეკვატორული გვინეა","Equatorial Guinea"],["ER","291","ერიტრეა","Eritrea"],["EE","372","ესტონეთი","Estonia"],["SZ","268","სვაზილენდი","Eswatini"],["ET","251","ეთიოპია","Ethiopia"],["FO","298","ფარერის კუნძულები","Faroe Islands"],["FJ","679","ფიჯი","Fiji"],["FI","358","ფინეთი","Finland"],["FR","33","საფრანგეთი","France"],["GF","594","საფრანგეთის გვიანა","French Guiana"],["PF","689","საფრანგეთის პოლინეზია","French Polynesia"],["GA","241","გაბონი","Gabon"],["GM","220","გამბია","Gambia"],["GE","995","საქართველო","Georgia"],["DE","49","გერმანია","Germany"],["GH","233","განა","Ghana"],["GI","350","გიბრალტარი","Gibraltar"],["GR","30","საბერძნეთი","Greece"],["GL","299","გრენლანდია","Greenland"],["GD","1473","გრენადა","Grenada"],["GP","590","გვადელუპა","Guadeloupe"],["GT","502","გვატემალა","Guatemala"],["GN","224","გვინეა","Guinea"],["GW","245","გვინეა-ბისაუ","Guinea-Bissau"],["GY","592","გაიანა","Guyana"],["HT","509","ჰაიტი","Haiti"],["HN","504","ჰონდურასი","Honduras"],["HK","852","ჰონკონგის სპეციალური ადმინისტრაციული რეგიონი, ჩინეთი","Hong Kong SAR China"],["HU","36","უნგრეთი","Hungary"],["IS","354","ისლანდია","Iceland"],["IN","91","ინდოეთი","India"],["ID","62","ინდონეზია","Indonesia"],["IR","98","ირანი","Iran"],["IQ","964","ერაყი","Iraq"],["IE","353","ირლანდია","Ireland"],["IL","972","ისრაელი","Israel"],["IT","39","იტალია","Italy"],["JM","1876","იამაიკა","Jamaica"],["JP","81","იაპონია","Japan"],["JO","962","იორდანია","Jordan"],["KZ","7","ყაზახეთი","Kazakhstan"],["KE","254","კენია","Kenya"],["KI","686","კირიბატი","Kiribati"],["XK","383","კოსოვო","Kosovo"],["KW","965","ქუვეითი","Kuwait"],["KG","996","ყირგიზეთი","Kyrgyzstan"],["LA","856","ლაოსი","Laos"],["LV","371","ლატვია","Latvia"],["LB","961","ლიბანი","Lebanon"],["LS","266","ლესოთო","Lesotho"],["LR","231","ლიბერია","Liberia"],["LY","218","ლიბია","Libya"],["LI","423","ლიხტენშტაინი","Liechtenstein"],["LT","370","ლიეტუვა","Lithuania"],["LU","352","ლუქსემბურგი","Luxembourg"],["MO","853","მაკაოს სპეციალური ადმინისტრაციული რეგიონი, ჩინეთი","Macao SAR China"],["MG","261","მადაგასკარი","Madagascar"],["MW","265","მალავი","Malawi"],["MY","60","მალაიზია","Malaysia"],["MV","960","მალდივები","Maldives"],["ML","223","მალი","Mali"],["MT","356","მალტა","Malta"],["MH","692","მარშალის კუნძულები","Marshall Islands"],["MQ","596","მარტინიკა","Martinique"],["MR","222","მავრიტანია","Mauritania"],["MU","230","მავრიკი","Mauritius"],["MX","52","მექსიკა","Mexico"],["FM","691","მიკრონეზია","Micronesia"],["MD","373","მოლდოვა","Moldova"],["MC","377","მონაკო","Monaco"],["MN","976","მონღოლეთი","Mongolia"],["ME","382","მონტენეგრო","Montenegro"],["MA","212","მაროკო","Morocco"],["MZ","258","მოზამბიკი","Mozambique"],["MM","95","მიანმარი (ბირმა)","Myanmar (Burma)"],["NA","264","ნამიბია","Namibia"],["NR","674","ნაურუ","Nauru"],["NP","977","ნეპალი","Nepal"],["NL","31","ნიდერლანდები","Netherlands"],["NC","687","ახალი კალედონია","New Caledonia"],["NZ","64","ახალი ზელანდია","New Zealand"],["NI","505","ნიკარაგუა","Nicaragua"],["NE","227","ნიგერი","Niger"],["NG","234","ნიგერია","Nigeria"],["KP","850","ჩრდილოეთ კორეა","North Korea"],["MK","389","ჩრდილოეთ მაკედონია","North Macedonia"],["NO","47","ნორვეგია","Norway"],["OM","968","ომანი","Oman"],["PK","92","პაკისტანი","Pakistan"],["PW","680","პალაუ","Palau"],["PS","970","პალესტინის ტერიტორიები","Palestinian Territories"],["PA","507","პანამა","Panama"],["PG","675","პაპუა-ახალი გვინეა","Papua New Guinea"],["PY","595","პარაგვაი","Paraguay"],["PE","51","პერუ","Peru"],["PH","63","ფილიპინები","Philippines"],["PL","48","პოლონეთი","Poland"],["PT","351","პორტუგალია","Portugal"],["PR","1787","პუერტო-რიკო","Puerto Rico"],["QA","974","კატარი","Qatar"],["RE","262","რეუნიონი","Réunion"],["RO","40","რუმინეთი","Romania"],["RU","7","რუსეთი","Russia"],["RW","250","რუანდა","Rwanda"],["KN","1869","სენტ-კიტსი და ნევისი","St. Kitts & Nevis"],["LC","1758","სენტ-ლუსია","St. Lucia"],["VC","1784","სენტ-ვინსენტი და გრენადინები","St. Vincent & Grenadines"],["WS","685","სამოა","Samoa"],["SM","378","სან-მარინო","San Marino"],["ST","239","სან-ტომე და პრინსიპი","São Tomé & Príncipe"],["SA","966","საუდის არაბეთი","Saudi Arabia"],["SN","221","სენეგალი","Senegal"],["RS","381","სერბეთი","Serbia"],["SC","248","სეიშელის კუნძულები","Seychelles"],["SL","232","სიერა-ლეონე","Sierra Leone"],["SG","65","სინგაპური","Singapore"],["SK","421","სლოვაკეთი","Slovakia"],["SI","386","სლოვენია","Slovenia"],["SB","677","სოლომონის კუნძულები","Solomon Islands"],["SO","252","სომალი","Somalia"],["ZA","27","სამხრეთ აფრიკის რესპუბლიკა","South Africa"],["KR","82","სამხრეთ კორეა","South Korea"],["SS","211","სამხრეთ სუდანი","South Sudan"],["ES","34","ესპანეთი","Spain"],["LK","94","შრი-ლანკა","Sri Lanka"],["SD","249","სუდანი","Sudan"],["SR","597","სურინამი","Suriname"],["SE","46","შვედეთი","Sweden"],["CH","41","შვეიცარია","Switzerland"],["SY","963","სირია","Syria"],["TW","886","ტაივანი","Taiwan"],["TJ","992","ტაჯიკეთი","Tajikistan"],["TZ","255","ტანზანია","Tanzania"],["TH","66","ტაილანდი","Thailand"],["TL","670","ტიმორ-ლესტე","Timor-Leste"],["TG","228","ტოგო","Togo"],["TO","676","ტონგა","Tonga"],["TT","1868","ტრინიდადი და ტობაგო","Trinidad & Tobago"],["TN","216","ტუნისი","Tunisia"],["TR","90","თურქეთი","Türkiye"],["TM","993","თურქმენეთი","Turkmenistan"],["TV","688","ტუვალუ","Tuvalu"],["UG","256","უგანდა","Uganda"],["UA","380","უკრაინა","Ukraine"],["AE","971","არაბთა გაერთიანებული საამიროები","United Arab Emirates"],["GB","44","გაერთიანებული სამეფო","United Kingdom"],["US","1","ამერიკის შეერთებული შტატები","United States"],["UY","598","ურუგვაი","Uruguay"],["UZ","998","უზბეკეთი","Uzbekistan"],["VU","678","ვანუატუ","Vanuatu"],["VA","379","ქალაქი ვატიკანი","Vatican City"],["VE","58","ვენესუელა","Venezuela"],["VN","84","ვიეტნამი","Vietnam"],["YE","967","იემენი","Yemen"],["ZM","260","ზამბია","Zambia"],["ZW","263","ზიმბაბვე","Zimbabwe"]]; // country, dial code, name in Georgian and English
const $=id=>document.getElementById(id),all=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,ms));
const hero=$('hero'),dlg=$('dlg'),dimg=$('dimg'),nav=$('nav'),lang=$('lang');
const cards=all('.work'),order=cards.map(c=>c.dataset.w),art=n=>ART.find(a=>a.f===n),rbs=all('.rb'),front=D.front;
let L=document.documentElement.lang,on=-1,cur=null,heroSeen=true;
const t=k=>U[k][L==='ka'?0:1];
// Puts both languages into an element; the page's lang attribute decides which one shows.
const duo=(e,ka,en,flip)=>{const b=document.createElement('span');b.className='tt';
  for(const [l,x] of [['ka',ka],['en',en]]){const s=document.createElement('span');s.dataset.l=l;s.lang=flip?(l==='ka'?'en':'ka'):l;s.textContent=x;b.append(s)}
  e.replaceChildren(b)};
const say=(e,k)=>duo(e,...U[k]);

/* ---- opening ---- */
// The line at the bottom works like a museum label: it names the picture being pointed at. The words change softly, and only
// once the mouse rests, so the line doesn't flash up between one picture and the next.
const line=$('line');let telling=0;
function label(){
  rbs.forEach((r,i)=>r.classList.toggle('on',i===on));
  const tell=()=>{const a=on<0?null:art(front[on]);duo(line,...a?[a.ka[0],a.en[0]]:D.line);line.classList.remove('away')};
  if(calm)return tell();
  line.classList.add('told','away');clearTimeout(telling);telling=setTimeout(tell,170);
}
rbs.forEach((r,i)=>{
  // Until it has faded in nobody can point at it, press it or reach it with the keyboard.
  r.inert=true;r.addEventListener('transitionend',()=>{r.inert=false},{once:true});
  const set=v=>{if(v!==on){on=v;label()}};
  r.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&set(i));
  r.addEventListener('pointerleave',()=>set(-1));
  r.addEventListener('focus',()=>r.matches(':focus-visible')&&set(i));
  r.addEventListener('blur',()=>set(-1));
  r.addEventListener('click',()=>open(front[i],r.querySelector('.ph')));
});
// Every picture turns a little towards the mouse. Without one it follows the phone's own tilt where the phone tells it
// (Android), and otherwise sways slowly, each picture in its own time. Without a graphics chip that is too much work for a
// computer: there the pictures come to rest a little turned, and move only with the mouse.
const REST=[[-.45,.2],[.4,-.1],[-.3,.25]];
let wake=()=>{};
function tilt(){
  const start=performance.now(),soft=d=>d/Math.sqrt(1+d*d),hold=v=>Math.max(-1,Math.min(1,v));
  const pics=rbs.map((r,i)=>({r,card:r.firstElementChild,x:-1.7,y:.7,dx:0,dy:0,i}));
  let moved=-1e9,felt=-1e9,gx=0,gy=0,level=null,was=start,run=0,lag=16,weak=false;
  hero.addEventListener('pointermove',e=>{moved=performance.now();for(const p of pics){const b=p.r.getBoundingClientRect();p.dx=soft((e.clientX-b.left-b.width/2)/b.width*1.3);p.dy=soft((e.clientY-b.top-b.height/2)/b.height*1.3)}wake()});
  addEventListener('deviceorientation',e=>{
    if(e.gamma==null)return;
    const a=(screen.orientation||{}).angle||0,[u,v]=a===90?[e.beta,-e.gamma]:a===270?[-e.beta,e.gamma]:a===180?[-e.gamma,-e.beta]:[e.gamma,e.beta];
    level=level?[level[0]+(u-level[0])*.015,level[1]+(v-level[1])*.015]:[u,v]; // however the phone is usually held counts as straight
    gx=hold((u-level[0])/15);gy=hold((v-level[1])/15);if(Math.abs(gx)+Math.abs(gy)>.15){felt=performance.now();wake()}
  });
  function step(t){
    run=heroSeen&&!dlg.open?requestAnimationFrame(step):0; // nothing to move while it is out of view
    const ms=t-was,k=1-Math.exp(-Math.min(60,ms)/270);was=t;
    if(!weak&&t>start+5000){lag+=(Math.min(200,ms)-lag)*.03;weak=lag>38}
    const away=weak?0:Math.min(1,scrollY/innerHeight)*.9,led=t-moved<2500?'mouse':t-felt<4000?'phone':'';let still=weak&&!led;
    for(const p of pics){
      if(t<start+600+p.i*280)continue;
      const [x,y]=led==='mouse'?[p.dx,p.dy]:led?[gx,gy]:weak?REST[p.i]:[Math.sin(t/2300+p.i*.9)*.6,Math.cos(t/3100+p.i*1.3)*.45];
      p.x+=(x-p.x)*k;p.y+=(y-away-p.y)*k;if(Math.abs(x-p.x)+Math.abs(y-away-p.y)>.01)still=false;
      p.card.style.transform=`perspective(calc(var(--w)*1.42)) rotateX(${(-p.y*10).toFixed(2)}deg) rotateY(${(p.x*14).toFixed(2)}deg)`;
    }
    if(still){cancelAnimationFrame(run);run=0}
  }
  wake=()=>{if(!run&&heroSeen&&!dlg.open){was=performance.now();run=requestAnimationFrame(step)}};wake();
  dlg.addEventListener('close',()=>wake());
}

// The flower finishes first, then the logo moves aside and the pictures come in.
Promise.all([wait(calm?0:3000),Promise.race([wait(8000),Promise.all(all('.rb img').map(i=>i.decode().catch(()=>{})))])]).then(()=>{
  hero.classList.add('still');if(!front.length)return;hero.classList.add('open');if(!calm)tilt();
  setTimeout(()=>{hero.classList.add('ready');rbs.forEach(r=>{r.inert=false})},calm?0:2700);
});

// Both background flowers turn with the scroll, forwards and back.
const flowers=[document.querySelector('.sun'),document.querySelector('.comm .bg')];
let turning=0;
const turn=()=>{turning=0;const y=scrollY,h=innerHeight,c=$('commission');
  if(y<h*1.2)flowers[0].style.rotate=y*.08+'deg';
  const d=y-c.offsetTop;if(Math.abs(d)<h*1.6)flowers[1].style.rotate=d*.08+'deg'};
if(!calm){addEventListener('scroll',()=>{turning=turning||requestAnimationFrame(turn)},{passive:true});turn()}

/* ---- navigation ---- */
let here=null;
function dot(){
  const d=nav.querySelector('.dot'),a=here&&nav.querySelector(`a[href="#${here}"]`);
  all('a',nav).forEach(x=>x===a?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));
  d.style.opacity=a?1:0;if(a){d.style.width=a.offsetWidth+'px';d.style.transform=`translateX(${a.offsetLeft}px)`}
}
new IntersectionObserver(es=>{const e=es[es.length-1];heroSeen=e.isIntersecting;if(heroSeen)wake();document.body.classList.toggle('past',e.intersectionRatio<.35)},{threshold:[0,.35]}).observe(hero);
const spy=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting)here=e.target.id==='hero'?null:e.target.id}dot()},{rootMargin:'-45% 0px -54% 0px'});
['hero','works','commission','contact'].forEach(i=>spy.observe($(i)));
addEventListener('resize',dot);document.fonts&&document.fonts.addEventListener('loadingdone',dot);
const rise=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');rise.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
all('.rv,.work,.steps li,.comm .bg').forEach(e=>rise.observe(e));
all('.work img').forEach(i=>{const ok=()=>i.parentNode.classList.add('ok');if(i.complete&&i.naturalWidth)return ok();i.addEventListener('load',ok);i.addEventListener('error',ok)});

/* ---- the wall: rows of even height on any screen ---- */
const wallBox=document.querySelector('.wall');
// Every way of breaking the works into rows is weighed; the one whose rows come closest to the ideal height wins.
function rowsOf(ars,W,gap){
  const H=Math.max(188+.137*W,.285*W),max=W<480?2:W<760?3:4,tall=H*1.45,cost=[0],from=[0],rows=[];
  for(let j=1;j<=ars.length;j++){
    cost[j]=Infinity;
    for(let i=j-1,sum=0;i>=0&&j-i<=max;i--){
      sum+=ars[i];const c=cost[i]+Math.min(Math.log((W-(j-i-1)*gap)/sum/H)**2,1);
      if(c<cost[j]){cost[j]=c;from[j]=i}
    }
  }
  for(let j=ars.length;j>0;j=from[j])rows.unshift([from[j],j]);
  return{rows,tall};
}
function arrange(){
  const W=wallBox.clientWidth,gap=parseFloat(getComputedStyle(wallBox).columnGap)||0;
  for(const part of wallBox.children){
    const list=[...part.children],ars=list.map(c=>art(c.dataset.w).ar),{rows,tall}=rowsOf(ars,W,gap);
    for(const [i,j] of rows){
      // A row that would grow too tall (one upright picture left over) keeps a sensible height and ends early.
      const sum=ars.slice(i,j).reduce((x,y)=>x+y,0),gaps=j-i-1,h=(W-gaps*gap)/sum,fit=h<=tall*1.2;
      list.slice(i,j).forEach((c,k)=>{
        const ar=ars[i+k];
        c.style.width=fit?`calc((100% - ${gaps}*var(--gx))*${(ar/sum).toFixed(5)} - .1px)`:(ar*tall).toFixed(1)+'px';
        c.style.marginRight=!fit&&k===gaps?`calc(100% - ${gaps}*var(--gx) - ${(sum*tall+.5).toFixed(1)}px)`:'';
        c.style.setProperty('--k',k);c.querySelector('img').sizes=Math.ceil(ar*(fit?h:tall))+'px';
      });
    }
  }
}
let arranging=0;
addEventListener('resize',()=>{arranging=arranging||requestAnimationFrame(()=>{arranging=0;arrange()})});
arrange();
// Runs a change, then lets every picture that stays travel from its old place to the new one.
function glide(change){
  cards.forEach(c=>c.classList.contains('seen')&&c.classList.add('hung')); // hung once is enough
  const was=new Map(calm?[]:cards.filter(c=>c.offsetParent).map(c=>[c,c.getBoundingClientRect()]));change();
  if(calm)return;
  for(const c of cards){
    if(!c.offsetParent)continue;
    const a=was.get(c),b=c.getBoundingClientRect(),near=r=>r.bottom>-200&&r.top<innerHeight+200;
    if(!near(b)&&!(a&&near(a)))continue;
    c.classList.add('seen','hung');
    if(!a)c.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:480,delay:90,easing:'cubic-bezier(.32,.72,0,1)',fill:'backwards'});
    else if(Math.abs(a.left-b.left)+Math.abs(a.top-b.top)+Math.abs(a.width-b.width)>1){
      c.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:560,easing:'cubic-bezier(.32,.72,0,1)'});
      c.querySelector('.im').animate([{transformOrigin:'0 0',transform:`scale(${a.width/b.width})`},{transformOrigin:'0 0',transform:'none'}],{duration:560,easing:'cubic-bezier(.32,.72,0,1)'});
    }
  }
}

/* ---- filters ---- */
const fl=$('fl'),fb=$('fb'),fx=$('fx'),fp=$('fp'),more=$('more');
const sheet=matchMedia('(max-width:700px)'); // on phones the panel is a sheet over the page
let picked=order; // the works on show, in order
const panel=(o,focus)=>{fp.hidden=!o;fl.parentNode.classList.toggle('up',o);fb.setAttribute('aria-expanded',o);if(o&&!sheet.matches)fp.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});if(focus)fb.focus({preventScroll:true})};
function filter(f){
  const b=fp.querySelector(`[data-f="${f}"]`),any=f!=='all';
  all('.fo',fp).forEach(x=>x.setAttribute('aria-pressed',x===b));
  fl.classList.toggle('on',any);fx.hidden=!any;
  any?$('fbt').replaceChildren(b.querySelector('.tt').cloneNode(true)):duo($('fbt'),...U['f.name']);
  picked=order.filter(n=>{const a=art(n);return !any||(f==='sale'?!a.sold:a.g.includes(f))});
  glide(()=>{
    // The same parts as in render.ts: 12 works, then up to 9 more per press.
    const show=cards.filter(c=>picked.includes(c.dataset.w)),made=[];
    for(let at=0;at<show.length;){
      const left=show.length-at,limit=made.length?9:12,box=document.createElement('div');
      box.className=made.length?'part later':'part';box.append(...show.slice(at,at+=left<=limit+3?left:limit));made.push(box);
    }
    wallBox.replaceChildren(...made);if(more)more.hidden=made.length<2;arrange();
  });
}
if(more)more.addEventListener('click',e=>{
  const later=all('.part.later',wallBox),next=later[0];next.classList.remove('later');more.hidden=later.length<2;
  if(e.detail===0)next.querySelector('.work').focus(); // opened from the keyboard: go on from the first new work
});
if(fl){
  fb.addEventListener('click',()=>panel(fp.hidden));
  fx.addEventListener('click',()=>{filter('all');panel(false,true)});
  fp.addEventListener('click',e=>{const b=e.target.closest('.fo');if(b){filter(b.dataset.f);panel(false,true)}});
  fl.addEventListener('keydown',e=>{if(e.key==='Escape'&&!fp.hidden){e.preventDefault();panel(false,true)}});
  fl.addEventListener('focusout',e=>{if(e.relatedTarget&&!fl.contains(e.relatedTarget))panel(false)});
  // A tap beside the sheet only closes it; it must not also open the picture under the finger.
  let shutAt=-1e9;
  document.addEventListener('pointerdown',e=>{if(!fp.hidden&&!fl.contains(e.target)){panel(false);if(sheet.matches)shutAt=e.timeStamp}});
  document.addEventListener('click',e=>{if(e.timeStamp-shutAt<700){e.preventDefault();e.stopPropagation()}shutAt=-1e9},true);
}

/* ---- one work, close up: it grows out of the picture you pressed and returns to it ---- */
const spring={duration:460,easing:'cubic-bezier(.32,.72,0,1)'};
const pic=dimg.parentNode;
let from=null,leaving=false,shown=0,ring=order; // ring: the works that previous and next go through
// A slow computer may skip frames; never let the page wait on an animation longer than it should take.
const ended=(a,ms)=>Promise.race([a.finished.catch(()=>{}),wait(ms+120)]);
const fly=(a,b)=>`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`;
function fill(n){
  const a=art(n),id=++shown,small=cards[order.indexOf(n)].querySelector('img');cur=n;unzoom();
  // It starts from the copy the gallery already shows. The work before it must not stand in while a new file loads.
  dimg.style.setProperty('--ar',a.ar);dimg.removeAttribute('src');dimg.src=small.complete&&small.naturalWidth?small.currentSrc:a.th;dimg.alt=a[L][0];
  const big=new Image();big.src=a.im;big.decode().then(()=>{if(id===shown)dimg.src=big.src}).catch(()=>{});
  duo($('dt'),a.ka[0],a.en[0]);duo($('dd'),a.ka[1],a.en[1]);$('ds').parentNode.classList.toggle('nosize',!a.s);duo($('ds'),`${a.s} ${U.cm[0]}`,`${a.s} ${U.cm[1]}`);a.sold?say($('dp'),'sold'):$('dp').textContent=a.p;say($('dask'),a.sold?'d.ask':'d.buy');$('dn').textContent=`${ring.indexOf(n)+1} / ${ring.length}`;
}
// Name with description, and the details, each keep the height of the tallest work. Where that is too much for the screen,
// the panel itself keeps one height instead, and the words follow each other without gaps.
function room(){
  const said=$('said'),ds=$('ds'),dl=ds.parentNode,info=said.parentNode,box=document.createElement('div');
  box.className='tall';info.classList.remove('tight');
  for(const a of ART){const d=document.createElement('div'),h=document.createElement('h2'),p=document.createElement('p');h.textContent=a[L][0];p.textContent=a[L][1];d.append(h,p);box.append(d)}
  said.before(box);said.style.minHeight=Math.ceil(box.getBoundingClientRect().height)+'px';box.remove();
  const was=[...ds.childNodes],no=dl.classList.contains('nosize'),cm=U.cm[L==='ka'?0:1];
  dl.style.minHeight='';dl.classList.toggle('nosize',!ART.some(a=>a.s));
  ds.textContent=ART.map(a=>`${a.s} ${cm}`).sort((a,b)=>b.length-a.length)[0];
  dl.style.minHeight=Math.ceil(dl.getBoundingClientRect().height)+'px';
  dl.classList.toggle('nosize',no);ds.replaceChildren(...was);
  info.classList.toggle('tight',info.scrollHeight>info.clientHeight+1);
}
addEventListener('resize',()=>dlg.open&&room());
function open(n,el,push=true){
  if(dlg.open)return;
  from=el;ring=el&&el.matches('.im')?picked:order;fill(n);dlg.classList.remove('bye');dlg.showModal();room();document.documentElement.style.overflow='hidden';
  if(push)history.pushState({w:n},'','#'+n);
  if(el&&!calm)dimg.animate([{transform:fly(el.getBoundingClientRect(),dimg.getBoundingClientRect())},{transform:'none'}],spring);
}
function hide(){
  if(!dlg.open||leaving)return;leaving=true;
  const at=dimg.getBoundingClientRect();zoom=null;pic.classList.remove('zoom');dimg.getAnimations().forEach(a=>a.cancel());dimg.style.transform='';
  const home=dimg.getBoundingClientRect(),el=from&&(front.includes(cur)&&from.classList.contains('ph')&&from===rbs[front.indexOf(cur)].querySelector('.ph')?from:cards[order.indexOf(cur)].querySelector('.im')),b=el&&el.getBoundingClientRect();
  const near=b&&b.bottom>0&&b.top<innerHeight;dlg.classList.add('bye');
  const end=calm||!near?[{opacity:1,transform:fly(at,home)},{opacity:0,transform:fly(at,home)}]:[{transform:fly(at,home)},{transform:fly(b,home)}];
  const done=()=>{dlg.close();dimg.getAnimations().forEach(a=>a.cancel())};
  const ms=calm?150:near?380:220;ended(dimg.animate(end,{duration:ms,easing:spring.easing,fill:'forwards'}),ms).then(done);
}
// A second press must not go back twice: that would leave the site.
let gone=-1e9;
const shut=()=>{if(!(history.state&&history.state.w))return hide();if(performance.now()-gone>600){gone=performance.now();history.back()}};
addEventListener('popstate',()=>{gone=-1e9;const n=location.hash.slice(1);order.includes(n)?dlg.open?fill(n):open(n,null,false):hide()});
dlg.addEventListener('cancel',e=>{e.preventDefault();shut()});
// Also runs when the browser closes the card by itself (Android's Back before the first tap).
dlg.addEventListener('close',()=>{leaving=false;to=null;document.documentElement.style.overflow='';if(history.state&&history.state.w)history.replaceState(null,'',location.pathname)});
$('shut').addEventListener('click',shut);
cards.forEach(c=>c.addEventListener('click',()=>open(c.dataset.w,c.querySelector('.im'))));
let to=null; // the work on its way in: a quick second press moves on by one more
function go(d,x=0){
  const busy=to,w=innerWidth;to=ring[(ring.indexOf(to||cur)+d+ring.length)%ring.length];
  const swap=()=>{const n=to;if(!n)return;to=null;fill(n);history.replaceState({w:n},'','#'+n);dimg.style.transform='';if(!calm)dimg.animate([{transform:`translateX(${d*w*.35}px)`,opacity:0},{transform:'none',opacity:1}],{duration:340,easing:spring.easing})};
  if(calm)return swap();if(busy)return;
  ended(dimg.animate([{transform:`translateX(${x}px)`,opacity:1},{transform:`translateX(${-d*w*.45+x*.3}px)`,opacity:0}],{duration:150,easing:'ease-out',fill:'forwards'}),150).then(()=>{if(leaving||!dlg.open)return;dimg.getAnimations().forEach(a=>a.cancel());swap()});
}
$('prev').addEventListener('click',()=>go(-1));$('next').addEventListener('click',()=>go(1));
dlg.addEventListener('keydown',e=>{if(e.repeat&&to)return;if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});
// Swipe: the picture stays under the finger; how fast it is let go decides whether it changes.
let drag=null,mouse=false,moved=false;
dimg.addEventListener('pointerdown',e=>{moved=false;mouse=e.pointerType==='mouse';if(leaving||zoom||!e.isPrimary||e.button||pinched())return;dimg.getAnimations().forEach(a=>a.finish());dimg.setPointerCapture(e.pointerId);drag={x:e.clientX,p:[[e.clientX,e.timeStamp]]}});
dimg.addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;drag.p.push([e.clientX,e.timeStamp]);if(drag.p.length>5)drag.p.shift();dimg.style.transform=`translateX(${e.clientX-drag.x}px)`});
const drop=e=>{
  if(!drag||!e.isPrimary)return;const end=e.type==='pointerup'?e.clientX:drag.p[drag.p.length-1][0],x=end-drag.x,a=drag.p.find(p=>e.timeStamp-p[1]<120),v=a?(end-a[0])/Math.max(16,e.timeStamp-a[1])*1000:0;drag=null;moved=Math.abs(x)>4;
  const goal=x+v*.12;
  if(e.type==='pointerup'&&Math.abs(x)>14&&Math.abs(goal)>innerWidth*.18)return go(goal<0?1:-1,x);
  dimg.style.transform='';if(x)dimg.animate([{transform:`translateX(${x}px)`},{transform:'none'}],{duration:400,easing:spring.easing});
};
dimg.addEventListener('pointerup',drop);dimg.addEventListener('pointercancel',drop);
// Looking closer. With two fingers the browser enlarges the page itself, and one finger then moves it around.
const eye=window.visualViewport,pinched=()=>!!eye&&eye.scale>1.02;
if(eye)eye.addEventListener('resize',()=>{dimg.style.touchAction=pinched()?'auto':''});
// With a mouse, a click brings the picture nearer at that spot; it follows the mouse until the next click.
let zoom=null;
const aim=e=>{const {b,k}=zoom,at=(v,size)=>Math.max(0,Math.min(size,v))*(1-k);dimg.style.transform=`translate(${at(e.clientX-b.left,b.width)}px,${at(e.clientY-b.top,b.height)}px) scale(${k})`};
function unzoom(){
  if(!zoom)return;const was=getComputedStyle(dimg).transform;zoom=null;pic.classList.remove('zoom');dimg.style.transform='';
  if(!calm)dimg.animate([{transform:was},{transform:'none'}],spring);
}
pic.addEventListener('click',e=>{
  if(leaving)return;if(zoom)return unzoom();if(e.target!==dimg)return shut();if(!mouse||moved)return;
  const b=dimg.getBoundingClientRect();zoom={b,k:Math.max(2,Math.min(3,1800/Math.max(b.width,b.height)))};pic.classList.add('zoom');aim(e);
});
pic.addEventListener('pointermove',e=>zoom&&aim(e));pic.addEventListener('pointerleave',unzoom);addEventListener('resize',unzoom);

/* ---- contact ---- */
// The phone button opens a small menu: a normal call or WhatsApp. Without JavaScript it simply calls.
const callm=$('callm'),tel=$('tel'),pop=$('callpop'),items=all('a',pop);
const menu=(o,focus)=>{pop.hidden=!o;tel.setAttribute('aria-expanded',o);if(focus)(o?items[0]:tel).focus()};
tel.addEventListener('click',e=>{e.preventDefault();menu(pop.hidden,e.detail===0)});
tel.addEventListener('keydown',e=>{if(e.key===' '||e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();menu(true,true)}});
callm.addEventListener('keydown',e=>{
  if(pop.hidden)return;const i=items.indexOf(document.activeElement);
  if(e.key==='Escape'){e.preventDefault();menu(false,true)}
  else if(e.key==='Tab')menu(false);
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(i+1)%2].focus()}
});
items.forEach(a=>a.addEventListener('click',()=>menu(false)));
document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!callm.contains(e.target))menu(false)});
addEventListener('scroll',()=>{if(!pop.hidden)menu(false)},{passive:true});addEventListener('blur',()=>menu(false));

// The site's own dropdown, because the browser's can't be styled. The button keeps the choice as its value; the list is made when it
// opens, in the language of the moment. rows() gives [value, text, text on the right, more words to find it by]. Long lists get a search box.
const plain=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
function dropdown(btn,rows,changed){
  const field=btn.closest('.field');let box,list,find,data,shown,at,typed='',last=0;
  const make=(tag,name,text='')=>Object.assign(document.createElement(tag),{className:name,textContent:text});
  const row=e=>[...list.children].indexOf(e.target.closest('[role=option]'));
  // The row the arrow keys and the mouse are on.
  const mark=(i,scroll)=>{
    const key=find||btn,r=shown.length?list.children[i]:null;list.querySelector('.at')?.classList.remove('at');at=i;
    if(!r)return key.removeAttribute('aria-activedescendant');
    r.classList.add('at');key.setAttribute('aria-activedescendant',r.id);
    if(scroll)list.scrollTop=Math.min(r.offsetTop,Math.max(list.scrollTop,r.offsetTop+r.offsetHeight-list.clientHeight));
  };
  const draw=()=>{
    const q=find?plain(find.value.trim()):'',first=r=>[r[1],r[2],r[2].slice(1)].some(x=>plain(x).startsWith(q));
    shown=q?data.filter(r=>plain(r.slice(1).join(' ')).includes(q)).sort((a,b)=>first(b)-first(a)):data;
    list.replaceChildren(...shown.map((r,i)=>{
      const o=make('div','');o.id=btn.id+'-'+i;o.setAttribute('role','option');o.setAttribute('aria-selected',r[0]===btn.value);
      o.append(make('span','',r[1]));if(r[2])o.append(make('small','',r[2]));return o;
    }));
    if(!shown.length)list.append(make('p','',t('f.none')));
    mark(q?0:Math.max(0,shown.findIndex(r=>r[0]===btn.value)),true);
  };
  const close=back=>{
    if(!box)return;box.remove();box=find=null;btn.setAttribute('aria-expanded','false');btn.removeAttribute('aria-controls');btn.removeAttribute('aria-activedescendant');
    if(back)btn.focus({preventScroll:true});
  };
  const choose=i=>{const r=shown[i];if(r){btn.value=r[0];close(true);changed()}};
  const open=keys=>{
    data=rows();box=make('div','drop');list=make('div','rows');list.id=btn.id+'-rows';list.setAttribute('role','listbox');list.setAttribute('aria-label',btn.getAttribute('aria-label')||btn.labels[0].innerText);
    if(data.length>20){
      find=make('input','find');find.placeholder=t('f.find');
      for(const [k,v] of Object.entries({role:'combobox','aria-label':t('f.find'),'aria-expanded':'true','aria-controls':list.id,'aria-autocomplete':'list',autocomplete:'off',autocapitalize:'off',spellcheck:'false',enterkeyhint:'done'}))find.setAttribute(k,v);
      find.addEventListener('input',draw);
      // On a phone the keyboard takes half the screen, so the list goes to the top of what is left.
      find.addEventListener('focus',()=>{if(!matchMedia('(hover:hover)').matches)setTimeout(()=>box?.scrollIntoView({behavior:calm?'auto':'smooth'}),350)});
      box.append(find);
    }
    list.addEventListener('click',e=>choose(row(e)));
    list.addEventListener('pointermove',e=>{const i=row(e);if(e.pointerType!=='touch'&&i>=0&&i!==at)mark(i)});
    box.append(list);field.append(box);draw();
    const r=list.children[at];list.scrollTop=r.offsetTop-(list.clientHeight-r.offsetHeight)/2;
    btn.setAttribute('aria-expanded','true');btn.setAttribute('aria-controls',list.id);
    if(find&&(keys||matchMedia('(hover:hover)').matches))find.focus({preventScroll:true});
    box.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});
  };
  btn.addEventListener('click',e=>{if(box)return close(true);btn.focus({preventScroll:true});open(e.detail===0)});
  btn.addEventListener('keyup',e=>{if(e.key===' '&&typed===' '){e.preventDefault();typed=''}}); // Firefox would press the button once more
  field.addEventListener('keydown',e=>{
    const k=e.key;if(e.target!==btn&&e.target!==find||e.isComposing)return;
    if(!box){if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();open(true)}return}
    const to={ArrowDown:at+1,ArrowUp:at-1,PageDown:at+6,PageUp:at-6,Home:find?null:0,End:find?null:shown.length-1}[k];
    if(to!=null){e.preventDefault();mark(Math.max(0,Math.min(shown.length-1,to)),true)}
    else if(k==='Enter'||k===' '&&!find){e.preventDefault();if(!e.repeat){typed=k;choose(at)}}
    else if(k==='Escape'){e.preventDefault();close(true)}
    else if(k==='Tab')close(true); // from the button the browser goes on to the next field
    else if(!find&&k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      typed=(e.timeStamp-last<900?typed:'')+plain(k);last=e.timeStamp;const i=shown.findIndex(r=>plain(r[1]).startsWith(typed));if(i>=0)mark(i,true);
    }
  });
  field.addEventListener('focusout',e=>{const x=e.relatedTarget;if(box&&x&&x!==btn&&!box.contains(x))close()});
  document.addEventListener('pointerdown',e=>{if(box&&![box,btn,...btn.labels].some(x=>x.contains(e.target)))close()});
}

const country=$('country'),phone=$('phone');
// What people call some countries, beside the official name.
const ALSO={US:'აშშ ამერიკა USA America',GB:'ინგლისი ბრიტანეთი UK England Britain',AE:'ემირატები დუბაი UAE Dubai',NL:'ჰოლანდია Holland',TR:'Turkey',CZ:'Czech Republic',CI:'Ivory Coast'};
dropdown(country,()=>{
  const i=L==='ka'?2:3,sort=new Intl.Collator(L).compare;
  return [...CC].sort((a,b)=>(b[0]==='GE')-(a[0]==='GE')||sort(a[i],b[i])).map(c=>[c[0],c[i],'+'+c[1],c[5-i]+' '+(ALSO[c[0]]||'')]);
},code);
const dial=()=>CC.find(c=>c[0]===country.value)[1];
function code(){country.textContent='+'+dial();phone.placeholder=country.value==='GE'?'5XX XX XX XX':''}
// A number pasted or autofilled with its country code picks the country by itself.
phone.addEventListener('change',()=>{
  const v=phone.value.trim();if(!/^(\+|00)/.test(v))return;
  const n=v.replace(/^00/,'').replace(/\D/g,''),hit=CC.filter(c=>n.startsWith(c[1])).sort((a,b)=>b[1].length-a[1].length||(['US','RU'].includes(b[0])-['US','RU'].includes(a[0])))[0];
  if(hit){if(dial()!==hit[1])country.value=hit[0];code();phone.value=n.slice(hit[1].length)}
});

const topics=()=>[['comm',t('o.comm'),''],...order.map(n=>[n,art(n)[L][0],'',art(n)[L==='ka'?'en':'ka'][0]]),['other',t('o.other'),'']];
dropdown($('about'),topics,()=>about());
// The hint in the message box and the ready-made WhatsApp text follow the chosen topic.
const wa=$('wa'),waTo=wa.href;
function about(v=$('about').value){
  const a=art(v);$('about').value=v;$('about').firstChild.textContent=topics().find(r=>r[0]===v)[1];
  $('msg').placeholder=t(a?'f.buy':v==='comm'?'f.ph':'f.any');
  wa.href=waTo+(v==='other'?'':'?text='+encodeURIComponent(t(a?'wa.work':'wa.comm').replace('{}',a?a[L][0]:'')));
}
function write(v){about(v);$('form').scrollIntoView({behavior:calm?'auto':'smooth'});$('form').elements.nm.focus({preventScroll:true})}
$('ask').addEventListener('click',()=>write('comm'));
$('dask').addEventListener('click',()=>{if(leaving)return;const n=cur;history.replaceState(null,'',location.pathname);from=null;dlg.addEventListener('close',()=>write(n),{once:true});hide()});
// In these countries (Italy, San Marino, Ivory Coast, Benin, Congo) the first 0 is dialled from abroad too.
const zero=()=>/^(39|378|225|229|242)$/.test(dial());
// One object with everything the visitor wrote; it is sent to /api/message and shows up in the admin page.
function read(){
  const f=$('form').elements,v=k=>f[k].value.trim(),n=v('phone').replace(/\D/g,'').replace(zero()?'':/^0+/,'');
  return {name:v('nm'),phone:n&&'+'+dial()+n,country:country.value,email:v('mail'),social:v('soc').replace(/^@$/,''),about:f.about.value,message:v('msg'),lang:L,website:v('website'),elapsedMs:Math.round(performance.now()-born)};
}
function wrong(d){
  const n=d.phone.length-1-dial().length;
  if(!d.name)return['nm','n.name'];
  if(!d.phone&&!d.email&&!d.social)return['phone','n.one'];
  if(d.phone&&(d.country==='GE'?n!==9:n<4||n>12))return['phone','n.phone'];
  if(d.email&&!/^(?!\.)(?!.*\.\.)[\w'+\-.]*[\w+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i.test(d.email))return['mail','n.mail'];
  if(!d.message)return['msg','n.msg'];
}
$('form').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target.elements,bad=wrong(read());
  all('[aria-invalid]',e.target).forEach(x=>x.removeAttribute('aria-invalid'));
  // What to fix is written right under the field it is about.
  const x=bad&&f[bad[0]],note=$('note');note.className='';
  if(!bad)e.target.append(note);
  else{const two=x.closest('.two'),cell=x.closest('.field')||x.closest('label');(two&&cell.offsetWidth<two.offsetWidth*.7?two:cell).after(note);x.setAttribute('aria-invalid','true');say(note,bad[1]);return x.focus()}
  send(e.target);
});
let sending=false;const born=performance.now();
// What became of the message must not stay hidden below the screen or under the menu.
const reveal=()=>$('note').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});
async function send(form){
  if(sending)return;sending=true;say($('note'),'f.sending');reveal();
  await wait(3100-(performance.now()-born)); // the server takes anything quicker than 3 seconds for a robot
  let error='fail';
  const stop=new AbortController(),late=setTimeout(()=>stop.abort(),20000);
  try{
    const r=await fetch('/api/message',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(read()),signal:stop.signal}),b=await r.json();
    error=b.ok?'':b.error;
  }catch{}
  clearTimeout(late);sending=false;
  if(!error){form.reset();country.value='GE';code();about('comm')}
  say($('note'),!error?'f.ok':{unavailable:'n.off',limit:'n.limit',invalid:'n.bad'}[error]||'n.fail');
  if(!error)thank();reveal();
}
$('form').addEventListener('input',e=>{if(e.target.hasAttribute('aria-invalid')){e.target.removeAttribute('aria-invalid');$('note').textContent='';$('form').append($('note'))}});
// A small flower opens beside the thanks.
function thank(){
  const note=$('note'),box=document.createElement('span');note.className='sent';
  box.innerHTML='<svg class="bloom" viewBox="-252 -252 504 504" aria-hidden="true">'+[...Array(10)].map((_,i)=>`<g style="--n:${i}"><use href="#pt" transform="rotate(${i*36}) translate(0 -96) scale(.62) rotate(60.6) translate(-391 -331)"/></g>`).join('')+'<circle r="26"/></svg>';
  note.prepend(box.firstChild);
}

/* ---- language ---- */
function paint(){
  document.documentElement.lang=L;
  cards.forEach(c=>{c.querySelector('img').alt=art(c.dataset.w)[L][0]});if(cur)dimg.alt=art(cur)[L][0];
  rbs.forEach((r,i)=>r.setAttribute('aria-label',art(front[i])[L][0]));
  $('prev').setAttribute('aria-label',t('prev'));$('next').setAttribute('aria-label',t('next'));$('shut').setAttribute('aria-label',t('close'));
  if(fl){fp.setAttribute('aria-label',t('g.aria'));fx.setAttribute('aria-label',t('f.clear'))}tel.setAttribute('aria-label',t('c.aria'));pop.setAttribute('aria-label',t('c.aria'));country.setAttribute('aria-label',t('f.country'));
  about();
}
duo(lang,...U.other,true);
// The address follows the language (/ or /en), so a reload, a bookmark or a shared link keeps it.
lang.addEventListener('click',()=>{L=L==='ka'?'en':'ka';paint();history.replaceState(history.state,'',(L==='en'?'/en':'/')+location.search+location.hash)});
paint();
if(order.includes(location.hash.slice(1))){const n=location.hash.slice(1);history.replaceState(null,'',location.pathname);open(n,null)}
