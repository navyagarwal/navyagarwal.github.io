(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=t(i);fetch(i.href,r)}})();const ua={turn:["page-turn-1","page-turn-2","page-turn-3","page-turn-5","page-turn-6","page-turn-7","page-turn-8"],settle:["page-turn-4"],flick:["flick-1","flick-2","flick-3","flick-4","flick-5"],coverOpen:["cover-open-1","cover-open-2"],coverClose:["cover-close-1","cover-close-2"],place:["book-place-1","book-place-2","book-place-3"],pickup:["pickup-1"],pickupBoard:["pickup-2"],drag:["drag-loop"]},Ui=(s,e,t)=>s<e?e:s>t?t:s,yl="journal.sound",Ml=.2,du=.03;class fu{constructor(e){this.base=e;try{this._enabled=localStorage.getItem(yl)!=="off"}catch{}const t=window.requestIdleCallback,n=()=>{const i=window,r=i.OfflineAudioContext??i.webkitOfflineAudioContext;try{this.decoder=r?new r(1,1,44100):null}catch{this.decoder=null}for(const a of Object.values(ua).flat())this.decode(a)};t?t(n):setTimeout(n,300),document.addEventListener("visibilitychange",()=>{document.hidden||this.resume()})}ctx=null;master=null;data=new Map;buffers=new Map;recent=new Map;flicks=[];lastFlick=0;riffleCount=0;lastRiffleAt=0;dragNodes=null;dragLevel=0;_enabled=!0;resumeAsked=-1e9;decoder=null;get enabled(){return this._enabled}setEnabled(e){this._enabled=e;try{localStorage.setItem(yl,e?"on":"off")}catch{}this.master&&this.ctx&&this.master.gain.setTargetAtTime(e?.85:0,this.ctx.currentTime,.03),e&&this.unlock()}fetch(e){let t=this.data.get(e);return t||(t=fetch(`${this.base}audio/${e}.mp3`).then(n=>n.ok?n.arrayBuffer():null).catch(()=>null),this.data.set(e,t)),t}unlock(e){if(this._enabled&&!(e?.type==="pointerdown"&&e.pointerType!=="mouse")){if(!this.ctx){const t=window.AudioContext??window.webkitAudioContext;if(!t)return;const n=new t;this.ctx=n;const i=n.createGain();i.gain.value=.85;const r=n.createDynamicsCompressor();if(r.threshold.value=-10,r.knee.value=10,r.ratio.value=6,r.attack.value=.003,r.release.value=.12,i.connect(r).connect(n.destination),this.master=i,!this.decoder){this.decoder=n;for(const a of Object.values(ua).flat())this.decode(a)}}this.resume()}}resume(){const e=this.ctx;if(!(!e||!this._enabled)&&e.state!=="running"){this.resumeAsked=performance.now(),e.resume().catch(()=>{});try{const t=e.createBufferSource();t.buffer=e.createBuffer(1,1,22050),t.connect(e.destination),t.start(0)}catch{}}}async decode(e){const t=this.decoder;if(!t||this.buffers.has(e))return;const n=await this.fetch(e);if(n)try{const i=await t.decodeAudioData(n.slice(0)),r=i.getChannelData(0);let a=0;const o=Math.min(r.length,Math.floor(i.sampleRate*.06));for(;a<o&&Math.abs(r[a])<.002;)a++;this.buffers.set(e,{buffer:i,lead:a>=o?0:a/i.sampleRate})}catch{}}pick(e){const t=ua[e],n=this.recent.get(e)??[],i=t.filter(o=>!n.includes(o)),r=i.length?i:t,a=r[Math.floor(Math.random()*r.length)];for(n.push(a);n.length>Math.min(2,t.length-1);)n.shift();return this.recent.set(e,n),a}play(e,t={}){const n=this.ctx;if(!n||!this.master||!this._enabled||n.state!=="running"&&performance.now()-this.resumeAsked>500)return null;const i=this.buffers.get(this.pick(e));if(!i)return null;const r=n.createBufferSource();r.buffer=i.buffer;const a=t.rateJitter??0;r.playbackRate.value=(t.rate??1)*(1+(Math.random()*2-1)*a);const o=n.createBiquadFilter();o.type="lowpass",o.frequency.value=t.cutoff??2400,o.Q.value=.5;const l=n.createGain(),c=(Math.random()*2-1)*(t.gainJitterDb??0);if(r.connect(o).connect(l),n.createStereoPanner){const u=n.createStereoPanner();u.pan.value=Ui(t.pan??0,-1,1),l.connect(u).connect(this.master)}else l.connect(this.master);const h=n.currentTime+(t.delay??0);return l.gain.setValueAtTime(0,h),l.gain.linearRampToValueAtTime((t.gain??1)*Ml*Math.pow(10,c/20),h+(t.swell??du)),r.start(h,i.lead),{source:r,gain:l,end:h+i.buffer.duration/r.playbackRate.value}}grab(e){e?this.play("pickupBoard",{gain:.18,rateJitter:.05,cutoff:1600}):this.play("pickup",{gain:.13,rate:1,rateJitter:.08,cutoff:2200})}flight(e){const{rigid:t,cause:n,pan:i}=e,r=Math.abs(e.to-e.from);if(t){r>.3&&this.play("coverOpen",{gain:.5,rate:.95,rateJitter:.03,pan:i*.5,cutoff:1800,swell:.06});return}if(r<.08)return;if(n==="hold"||n==="jump"){const l=this.ctx;if(!l)return;const c=l.currentTime;if(c-this.lastRiffleAt>.6&&(this.riffleCount=0),this.lastRiffleAt=c,this.riffleCount++,c-this.lastFlick<.04)return;for(this.lastFlick=c;this.flicks.length&&this.flicks[0].end<c;)this.flicks.shift();if(this.flicks.length>=5){const d=this.flicks.shift();d.gain.gain.cancelScheduledValues(c),d.gain.gain.setTargetAtTime(0,c,.015),d.source.stop(c+.08)}const h=Math.min(1,this.riffleCount/14),u=this.play("flick",{gain:.2+.1*h,rate:.88+.17*h,rateJitter:.1,gainJitterDb:2.5,pan:i*.6,cutoff:2200+800*h,swell:.008});u&&this.flicks.push(u);return}const a=Ui(e.speed/2.2,0,1),o=n==="drag"?Math.pow(a,.6):.55;this.play("turn",{gain:(.5+.2*o)*Ui(r+.35,.4,1),rate:.88+.06*o,rateJitter:.04,gainJitterDb:1.5,pan:i*.5,cutoff:2e3+1e3*o})}land(e){const{rigid:t,cause:n,pan:i}=e;if(t){if(e.speed<.3)return;const a=.35+.65*Ui((e.speed-.3)/.5,0,1);e.closing?this.play("coverClose",{gain:.62*a,rate:.94,rateJitter:.03,pan:i*.3,cutoff:750,swell:.014}):this.play("place",{gain:.45*a,rate:.9,rateJitter:.04,pan:i,cutoff:900,swell:.014});return}if(n==="hold"||n==="jump"){e.last&&this.play("settle",{gain:.34,rate:.98,rateJitter:.04,pan:i,cutoff:2200});return}const r=Ui(e.speed/2.4,.15,1);this.play("place",{gain:.1+.12*r,rate:1.1,rateJitter:.08,pan:i,cutoff:1100})}drag(e,t){const n=this.ctx;if(!n||!this.master||n.state!=="running")return;const i=this._enabled&&!t?Ui(e,0,1):0;if(i<=.001&&this.dragLevel<=.001)return;if(!this.dragNodes){const a=this.buffers.get("drag-loop");if(!a)return;const o=n.createBufferSource();o.buffer=a.buffer,o.loop=!0,o.loopStart=a.lead+.3,o.loopEnd=a.lead+.84;const l=n.createBiquadFilter();l.type="lowpass",l.Q.value=.5,l.frequency.value=1200;const c=n.createGain();c.gain.value=0,o.connect(l).connect(c).connect(this.master),o.start(0,a.lead+.3),this.dragNodes={source:o,gain:c,filter:l}}this.dragLevel=i;const r=n.currentTime;this.dragNodes.gain.gain.setTargetAtTime(.24*Ml*Math.pow(i,.7),r,i>0?.05:.03),this.dragNodes.filter.frequency.setTargetAtTime(900+1e3*i,r,.06)}}const Kc=[{kind:"picture",section:"about",pressed:!1,name:"me",page:null,size:"large",file:"scraps/1-me-large-4217860c69.webp",w:720,h:850,title:"hi, I'm Navya.",detail:"Delhi, India",text:`I work in tech, though I don't think tech is really the point for me.
I just like good ideas, and software happens to be one of the few ways you can take something from your head and make it real, which is pretty cool.
I made this because I want to feel like a participant in life, not just an observer, and I figured having a place to put things might push me to do more interesting stuff worth sharing.`},{kind:"note",section:"journey",pressed:!1,name:"igdtuw",page:null,size:null,file:"",w:0,h:0,title:"joined as a CS engg undergrad",detail:"Jan 2022 @ IGDTUW, Delhi",text:"Computer science and engineering, with artificial intelligence as the specialisation."},{kind:"note",section:"journey",pressed:!1,name:"avery dennison",page:null,size:null,file:"",w:0,h:0,title:"InvEnt scholar",detail:"2022 @ Avery Dennison",text:"One of ten scholars in the 2022 cohort. A merit scholarship for innovation and excellence in STEM."},{kind:"note",section:"journey",pressed:!1,name:"first paper",page:null,size:null,file:"",w:0,h:0,title:"published my first research paper!",detail:"Dec 2022 @ IEEE Xplore",text:'"Classification of Chest Radiography Scans for COVID-19", in the AIST conference proceedings.'},{kind:"picture",section:"journey",pressed:!1,name:"outreachy",page:null,size:"large",file:"scraps/04-outreachy-large-fcde6e190a.webp",w:1500,h:1001,title:"Outreachy, working on open source",detail:"May 2023 @ NetworkX",text:`Funded by the Software Freedom Conservancy, as part of the Outreachy program. One of 63 interns out of 1,100+ applicants from all over the world.
I spent it inside NetworkX, the Python library for graphs: fixing issues in chordal graphs, node cut-sets, spanning trees, shortest paths and visualization, merging PRs for test coverage and documentation, and writing interactive notebooks for nx-guides that teach the algorithms.
This picture is from Outreachy's 1000 intern celebration.`},{kind:"note",section:"journey",pressed:!1,name:"pycon",page:null,size:null,file:"",w:0,h:0,title:"a talk and a devsprint",detail:"2023 @ PyCon India",text:`"Complex Network Analysis in Economics", and then I hosted a devsprint for NetworkX. All of it at the largest Python developers' conference in India.`},{kind:"note",section:"journey",pressed:!1,name:"corteva",page:null,size:null,file:"",w:0,h:0,title:"ML engineering intern",detail:"Jan 2024 @ Corteva Agriscience",text:"Moved the old AutoML services to a new cluster, worked on the Model Factory app, and built the screen people use to ask for a model to be deployed. Also training and inference: newer APIs, all kinds of data sources."},{kind:"note",section:"journey",pressed:!1,name:"motorq summer",page:null,size:null,file:"",w:0,h:0,title:"started as a summer intern",detail:"May 2024 @ Motorq, Bangalore",text:`Load tested the system, found what was slowing down a big new customer, and tried out a new way of storing entities that made critical queries 250% faster.
Also built a live map of the whole system in Neo4j, one that documents itself. It ended with a full-time offer.`},{kind:"note",section:"journey",pressed:!1,name:"georgia tech",page:null,size:null,file:"",w:0,h:0,title:"research assistant",detail:"May 2024 @ FSIL Lab, Georgia Tech",text:"Teaching language models to find economic entities in financial text, and checking how well the likes of Llama 3 and GPT-4 manage it."},{kind:"picture",section:"journey",pressed:!1,name:"pydelhi",page:null,size:null,file:"scraps/09-pydelhi-f965fff964.webp",w:1080,h:1080,title:"my first speaker poster",detail:"Aug 2024 @ PyDelhi",text:"[IWantOut] subreddit insights with NetworkX."},{kind:"note",section:"journey",pressed:!1,name:"motorq coop",page:null,size:null,file:"",w:0,h:0,title:"stayed on as a co-op",detail:"Aug 2024 @ Motorq",text:"Streaming data from a new car maker, load tested for 80,000+ cars. Made our SQL chatbot better at reasoning and at drawing charts. And ran the AI things: a weekly newsletter, workflow demos, and a drive to get more tests written with AI."},{kind:"note",section:"journey",pressed:!1,name:"adivaani",page:null,size:null,file:"",w:0,h:0,title:"AdiVaani",detail:"Jan 2025 @ MISN Lab, IIT Delhi",text:`Research assistant on India's first AI translator for tribal languages, a national project with the Ministry of Tribal Affairs.
Cleaned up Bhili data, helped build a 110,000-sentence Bhili, Hindi and English corpus, and fine-tuned and compared models for languages that don't have much data to learn from.`},{kind:"picture",section:"journey",pressed:!1,name:"degree",page:null,size:null,file:"scraps/12-degree-50821726bf.webp",w:900,h:1311,title:"my engg degree woohoo",detail:"May 2025",text:"Finished my B.Tech. major project and graduated from IGDTUW with a good-ish 9.23 GPA."},{kind:"picture",section:"journey",pressed:!1,name:"motorq",page:null,size:null,file:"scraps/13-motorq-0e1782f412.webp",w:1425,h:1900,title:"full time software engineer",detail:"May 2025 @ Motorq",text:`Built an autonomous agent that handles customer support tickets end to end. It helped cut the team's SLAs in half, and the tickets solved by hand by 20%.
Also APIs that let customers set up their own accounts, moving thousands of cars over to streaming, bug fixes in production, and my share of on-call.`},{kind:"note",section:"journey",pressed:!1,name:"devx",page:null,size:null,file:"",w:0,h:0,title:"AI engineer",detail:"Aug 2026 @ devx labs",text:"Building AI agents for clients. I also started devx Toastmasters, the company's public speaking club."},{kind:"note",section:"odds",pressed:!1,name:"eatwise",page:null,size:null,file:"",w:0,h:0,title:"EatWise AI",detail:"made this, 2024",text:"Reads the label on packaged food so you don't have to. Scrapers, OCR, tidied up nutrition and ingredient lists, and health insights at the end of it."},{kind:"note",section:"odds",pressed:!1,name:"10-ks",page:null,size:null,file:"",w:0,h:0,title:"what the 10-Ks said",detail:"made this, 2023",text:"US retailers before, during and after COVID, going by their SEC filings. Very large documents, language models to pull the insights out, and an interactive dashboard."},{kind:"note",section:"odds",pressed:!1,name:"financial agents",page:null,size:null,file:"",w:0,h:0,title:"Multimodal Financial Agents",detail:"wrote this, October 2025",text:'"Language Models as Knowledge Priors in Market Forecasting". Conference paper, ICAIN proceedings, Springer LNCS.'},{kind:"note",section:"odds",pressed:!1,name:"morgan stanley",page:null,size:null,file:"",w:0,h:0,title:"coding challenge for women",detail:"won, Morgan Stanley",text:"One of 26 winners from 800+ participants."},{kind:"note",section:"odds",pressed:!1,name:"dmrc",page:null,size:null,file:"",w:0,h:0,title:"an online forum for the Delhi Metro",detail:"hackathon, DMRC",text:"Built for a national hackathon. Podium finish among 180+ projects, from thousands of participants."},{kind:"note",section:"odds",pressed:!1,name:"nptel",page:null,size:null,file:"",w:0,h:0,title:"course topper, twice",detail:"NPTEL",text:`Reinforcement Learning, by Prof. Balaraman Ravindran, IIT Madras.
Social Network Analysis, by Prof. Tanmoy Chakraborty, IIT Delhi.`},{kind:"picture",section:"paintings",pressed:!1,name:"dreams",page:null,size:null,file:"scraps/1-dreams-aeb57da4d4.webp",w:1020,h:1280,title:"Dreams",detail:"acrylics on A3 canvas sheet",text:"The artistic inspiration behind this piece came from the floating lanterns of my all-time favourite comfort movie, Tangled. The core idea here is about dreams, and the strange contradiction they carry. Our own dreams feel deeply personal, almost world-defining. Yet every person on this planet carries dreams of their own, millions of them overlapping, colliding, and sometimes impossible to coexist with one another. Somehow, we continue to hold onto them anyway."},{kind:"picture",section:"paintings",pressed:!1,name:"beyond",page:null,size:null,file:"scraps/2-beyond-e33bd67e92.webp",w:1033,h:1280,title:"Beyond",detail:"mixed media on 300gsm A3, October 2021",text:`This painting was inspired by some goldfish painting I saw on Pinterest and got obsessed with. So the rest of the painting was essentially made to house those goldfish, LOL.
Over time, I started seeing the painting differently. The goldfish inside the glass bowl began to feel like the thoughts inside our own heads, swirling around in familiar circles. Outside of it sits an ocean, chaotic and alive, full of things far stranger and bigger than we can fully comprehend. Perhaps there is always more beyond the limits of our own thinking.`},{kind:"picture",section:"paintings",pressed:!1,name:"sunflower field",page:null,size:null,file:"scraps/3-sunflower-field-b42feb840c.webp",w:1500,h:1130,title:"Van Gogh inspired sunflower field",detail:"acrylics on canvas sheet, March 2026",text:`I like to think that I find beauty and meaning in every artist's work; and yet I am unexplainably biased towards the works of Van Gogh: maybe it's the colours, the swirling brush strokes or the knowledge that this work comes from a life lived in anonymity and a lot of pain.
It is said that Van Gogh could paint because his brother, Theo, made it possible. He stood by Vincent through years of obscurity, paid his bills, and made it possible for him to keep creating when the world gave him little reason to believe in himself. Makes me wonder how many dreams survive only because someone, somewhere, chooses to keep believing.`},{kind:"picture",section:"paintings",pressed:!1,name:"mother",page:null,size:null,file:"scraps/4-mother-85e2de411c.webp",w:1020,h:1280,title:"Mother",detail:"acrylics on A3 canvas sheet",text:`This is a painting inspired by Frida Kahlo's "The Love Embrace of the Universe". I have always found the colours and themes in Frida's paintings very grim: beautiful, but rooted in emotions and experiences I can empathize with, but not relate to. So here is my very cheerful (albeit much shallower in symbolism) adaptation of her work.`},{kind:"picture",section:"paintings",pressed:!1,name:"wildflowers",page:null,size:null,file:"scraps/5-wildflowers-7a8203c67d.webp",w:1198,h:1600,title:"Wildflowers in oils",detail:"oils on A3 canvas sheet, December 2024",text:`This painting was started when dandelions was still trending on social media, a huge part of it was painted with that song in the background. It was supposed to be an introduction to oils, a piece that I couldn't care less about. BUT it's taken 6 plus sittings over a span of 2 years to complete (I just lost patience to add more details), yikes.
In my defense each layer of oil paint does take almost a week to dry out completely, by which time I've already forgotten about the painting's existence till a random saturday months later. In conclusion, more respect to the old masters, 13-layers-of-acrylic-paint-in-one-hour navya could never.`},{kind:"picture",section:"paintings",pressed:!1,name:"anjuna",page:null,size:null,file:"scraps/6-anjuna-df06c0baf0.webp",w:1500,h:1707,title:"Sunset at Anjuna Beach",detail:"soft pastels on canvas board, February 2024",text:"This painting was created as a gift to a very good friend. It is an ode to a beautiful sunset we witnessed while parasailing over the swelling waves of the Arabian Sea at Anjuna beach, Goa; during which none of us had our phones on us and consequently no pictures were captured. So this is a keep-sake rendition of that evening which forms a core memory for us."},{kind:"picture",section:"paintings",pressed:!1,name:"beach sunset",page:null,size:null,file:"scraps/7-beach-sunset-3f9449b8e6.webp",w:1414,h:1101,title:"Beach sunset",detail:"soft pastels on a tiny canvas board, October 2025",text:"A generic beach sunset painted in an empty hour-long slot between two meetings."},{kind:"paper",section:null,pressed:!1,name:"black album",page:null,size:null,file:"scraps/black-album-c856c1365e.webp",w:1400,h:1872,title:"black album",detail:"",text:""},{kind:"paper",section:null,pressed:!1,name:"book cloth",page:null,size:null,file:"scraps/book-cloth-dad65cef15.webp",w:1024,h:1024,title:"book cloth",detail:"",text:""},{kind:"paper",section:null,pressed:!1,name:"kraft",page:null,size:null,file:"scraps/kraft-35944efdcc.webp",w:1400,h:1872,title:"kraft",detail:"",text:""},{kind:"paper",section:null,pressed:!1,name:"watercolour",page:null,size:null,file:"scraps/watercolour-4bcfed5b0b.webp",w:1400,h:1872,title:"watercolour",detail:"",text:""},{kind:"picture",section:"photobook",pressed:!1,name:"varkala",page:null,size:null,file:"scraps/1-varkala-22251f9bfb.webp",w:1500,h:1125,title:"surfing in Varkala",detail:"February 2026",text:"I had always maintained that I was not a solo travelling kinda person, that I just wouldn't be able to enjoy all by myself. And yet, I loved this five or so days long trip to Varkala: surfing, kayaking in the beautiful Kerala backwaters, and seaside raves with absolute strangers. Reminds me to keep challenging my own opinions every now and then!"},{kind:"picture",section:"photobook",pressed:!1,name:"cycling",page:null,size:null,file:"scraps/2-cycling-1e1448daaa.webp",w:1500,h:1125,title:"cycling around Delhi",detail:"",text:"It's sort of become a tradition to go cycling around every new city we visit."},{kind:"picture",section:"photobook",pressed:!1,name:"fasn",page:null,size:null,file:"scraps/3-fasn-5b6535b882.webp",w:1500,h:1297,title:"GenSec at the intl fest at FASN",detail:"November 2020",text:""},{kind:"tape",section:null,pressed:!1,name:"brown 1",page:null,size:null,file:"scraps/brown-1-97e8c8caf9.webp",w:476,h:195,title:"brown 1",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"brown 2",page:null,size:null,file:"scraps/brown-2-1ed2151930.webp",w:895,h:192,title:"brown 2",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"brown 3",page:null,size:null,file:"scraps/brown-3-65db969b0b.webp",w:466,h:222,title:"brown 3",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"brown 4",page:null,size:null,file:"scraps/brown-4-effeb388e4.webp",w:409,h:189,title:"brown 4",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"brown 5",page:null,size:null,file:"scraps/brown-5-c1e2c9bc3b.webp",w:565,h:195,title:"brown 5",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"masking 1",page:null,size:null,file:"scraps/masking-1-d974f3510b.webp",w:429,h:144,title:"masking 1",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"masking 2",page:null,size:null,file:"scraps/masking-2-28c0601dcd.webp",w:808,h:137,title:"masking 2",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"masking 3",page:null,size:null,file:"scraps/masking-3-2296cb420d.webp",w:597,h:143,title:"masking 3",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"masking 4",page:null,size:null,file:"scraps/masking-4-389e8b1d8e.webp",w:540,h:147,title:"masking 4",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"masking 5",page:null,size:null,file:"scraps/masking-5-cf3cd54908.webp",w:307,h:138,title:"masking 5",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"masking 6",page:null,size:null,file:"scraps/masking-6-2728f99c87.webp",w:290,h:136,title:"masking 6",detail:"",text:""},{kind:"tape",section:null,pressed:!1,name:"masking 7",page:null,size:null,file:"scraps/masking-7-2c2fe15c8e.webp",w:246,h:136,title:"masking 7",detail:"",text:""}],pu="fonts/homemade-apple.woff2?v=ab886c7d",mu=[{title:"Piano Man",artist:"Billy Joel",file:"songs/Billy%20Joel%20-%20Piano%20Man.mp3",cover:"songs/Billy%20Joel%20-%20Piano%20Man.jpg"},{title:"Vienna",artist:"Billy Joel",file:"songs/Billy%20Joel%20-%20Vienna.mp3",cover:"songs/Billy%20Joel%20-%20Vienna.jpg"},{title:"Tenerife Sea",artist:"Ed Sheeran",file:"songs/Ed%20Sheeran%20-%20Tenerife%20Sea.mp3",cover:"songs/Ed%20Sheeran%20-%20Tenerife%20Sea.jpg"},{title:"Brooklyn Baby",artist:"Lana Del Rey",file:"songs/Lana%20Del%20Rey%20-%20Brooklyn%20Baby.mp3",cover:"songs/Lana%20Del%20Rey%20-%20Brooklyn%20Baby.jpg"}],gu={vienna:.95,"piano man":.45,"brooklyn baby":.75},Qt=mu.map(s=>({...s,from:gu[s.title.toLowerCase()]}));Qt.sort((s,e)=>+(e.title==="Vienna")-+(s.title==="Vienna"));const vu="scrapbook:music";function _u(s){const e=Math.random().toString(36).slice(2);let t=0;const n=r=>{r.id!==e&&(r.at>t||r.at===t&&r.id>e)&&s()},i="BroadcastChannel"in window?new BroadcastChannel(vu):null;return i&&(i.onmessage=r=>n(r.data)),()=>{t=Date.now();const r={id:e,at:t};i?.postMessage(r)}}const xu=.28;class yu{constructor(e){if(this.base=e,!Qt.length)return;this.audio.preload="auto",this.cue();const t=()=>{!this.yielded||document.hidden||this.muted||(this.yielded=!1,this.playFile())};window.addEventListener("focus",t),window.addEventListener("pointerdown",t,{capture:!0,passive:!0});const n=()=>{!this.playing&&!this.audio.paused&&this.begins(),this.playing=!this.audio.paused,this.position=this.audio.currentTime,this.duration=this.audio.duration||0,this.onChange?.()};for(const i of["play","pause","timeupdate","loadedmetadata"])this.audio.addEventListener(i,n);Qt.forEach((i,r)=>void this.findCover(r)),this.audio.addEventListener("ended",()=>this.step(1,!0))}index=0;playing=!1;position=0;duration=0;onChange;audio=new Audio;muted=!1;claim=_u(()=>this.stop());get song(){return Qt.at(this.index)}covers=new Map;async findCover(e){const{cover:t}=Qt[e];if(t)try{const n=new Image;n.src=this.base+t,await n.decode(),this.covers.set(e,n),this.onChange?.()}catch{}}autoplay(){if(this.listening?.abort(),this.muted||!Qt.length)return Promise.resolve(!1);const e=this.listening=new AbortController,t=async()=>{if(document.hidden)return!1;if(this.muted||this.started||this.touched)return e.abort(),this.started;const i=await this.playFile();return i&&e.abort(),i},n=t();document.addEventListener("visibilitychange",t,{signal:e.signal}),window.addEventListener("focus",t,{signal:e.signal});for(const i of["pointerdown","mousedown","pointerup","touchend","click","keydown"])window.addEventListener(i,t,{signal:e.signal,capture:!0,passive:!0});return n}get waiting(){return Qt.length>0&&!this.muted&&!this.started&&!this.touched}listening;touched=!1;started=!1;yielded=!1;begins(){this.started=!0,this.yielded=!1,this.claim()}stop(){this.playing&&(this.yielded=!0),this.audio.pause()}toggle(){this.touched=!0,this.yielded=!1,this.audio.paused?this.playFile():this.audio.pause()}step(e,t=this.playing){Qt.length&&(this.touched=!0,this.audio.pause(),this.index=(this.index+e+Qt.length)%Qt.length,this.position=this.duration=0,this.playing=!1,t?this.playFile():this.cue(),this.onChange?.())}setMuted(e){this.muted=e,this.audio.muted=e}cue(){if(!this.song)return;const e=new URL(this.base+this.song.file,location.href).href;this.audio.src!==e&&(this.audio.src=e,this.song.from&&(this.audio.currentTime=this.song.from))}playFile(){return this.song?(this.cue(),this.audio.muted=this.muted,this.audio.volume=xu,this.audio.play().then(()=>!0,()=>!1)):Promise.resolve(!1)}}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const zo="174",Mu=0,Sl=1,Su=2,wu=0,Qc=1,bu=2,Cn=3,si=0,Bt=1,at=2,ti=0,ns=1,wl=2,bl=3,El=4,Eu=5,Mi=100,Tu=101,Au=102,Ru=103,Cu=104,Pu=200,Lu=201,Du=202,Iu=203,$a=204,ja=205,Uu=206,Nu=207,Fu=208,Ou=209,ku=210,Bu=211,zu=212,Hu=213,Gu=214,Ja=0,Ka=1,Qa=2,os=3,eo=4,to=5,no=6,io=7,eh=0,Vu=1,Wu=2,ni=0,Xu=1,qu=2,Yu=3,Zu=4,$u=5,ju=6,th=7,nh=300,ls=301,cs=302,Zr=303,so=304,ra=306,wi=1e3,Ln=1001,$r=1002,qt=1003,Ju=1004,rr=1005,Ot=1006,da=1007,jn=1008,kn=1009,ih=1010,sh=1011,Bs=1012,Ho=1013,Ei=1014,an=1015,Dn=1016,Go=1017,Vo=1018,hs=1020,rh=35902,ah=1021,oh=1022,gn=1023,lh=1024,ch=1025,is=1026,us=1027,hh=1028,Wo=1029,uh=1030,Xo=1031,qo=1033,Br=33776,zr=33777,Hr=33778,Gr=33779,ro=35840,ao=35841,oo=35842,lo=35843,co=36196,ho=37492,uo=37496,fo=37808,po=37809,mo=37810,go=37811,vo=37812,_o=37813,xo=37814,yo=37815,Mo=37816,So=37817,wo=37818,bo=37819,Eo=37820,To=37821,Vr=36492,Ao=36494,Ro=36495,dh=36283,Co=36284,Po=36285,Lo=36286,Ku=3200,js=3201,fh=0,Qu=1,Zn="",pt="srgb",Ti="srgb-linear",jr="linear",nt="srgb",Ni=7680,Tl=519,ed=512,td=513,nd=514,ph=515,id=516,sd=517,rd=518,ad=519,Al=35044,Rl="300 es",In=2e3,Jr=2001;class ms{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const i=n[e];if(i!==void 0){const r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,e);e.target=null}}}const Ct=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Cl=1234567;const Is=Math.PI/180,zs=180/Math.PI;function Ci(){const s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ct[s&255]+Ct[s>>8&255]+Ct[s>>16&255]+Ct[s>>24&255]+"-"+Ct[e&255]+Ct[e>>8&255]+"-"+Ct[e>>16&15|64]+Ct[e>>24&255]+"-"+Ct[t&63|128]+Ct[t>>8&255]+"-"+Ct[t>>16&255]+Ct[t>>24&255]+Ct[n&255]+Ct[n>>8&255]+Ct[n>>16&255]+Ct[n>>24&255]).toLowerCase()}function Ve(s,e,t){return Math.max(e,Math.min(t,s))}function Yo(s,e){return(s%e+e)%e}function od(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function ld(s,e,t){return s!==e?(t-s)/(e-s):0}function Us(s,e,t){return(1-t)*s+t*e}function cd(s,e,t,n){return Us(s,e,1-Math.exp(-t*n))}function hd(s,e=1){return e-Math.abs(Yo(s,e*2)-e)}function ud(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function dd(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function fd(s,e){return s+Math.floor(Math.random()*(e-s+1))}function pd(s,e){return s+Math.random()*(e-s)}function md(s){return s*(.5-Math.random())}function gd(s){s!==void 0&&(Cl=s);let e=Cl+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function vd(s){return s*Is}function _d(s){return s*zs}function xd(s){return(s&s-1)===0&&s!==0}function yd(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Md(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Sd(s,e,t,n,i){const r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),g=a((n-e)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*g,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*g,o*c);break;case"ZYZ":s.set(l*g,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Ki(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function Ut(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const ri={DEG2RAD:Is,RAD2DEG:zs,generateUUID:Ci,clamp:Ve,euclideanModulo:Yo,mapLinear:od,inverseLerp:ld,lerp:Us,damp:cd,pingpong:hd,smoothstep:ud,smootherstep:dd,randInt:fd,randFloat:pd,randFloatSpread:md,seededRandom:gd,degToRad:vd,radToDeg:_d,isPowerOfTwo:xd,ceilPowerOfTwo:yd,floorPowerOfTwo:Md,setQuaternionFromProperEuler:Sd,normalize:Ut,denormalize:Ki};class J{constructor(e=0,t=0){J.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ve(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*i+e.x,this.y=r*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ke{constructor(e,t,n,i,r,a,o,l,c){ke.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,l,c)}set(e,t,n,i,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],v=i[0],m=i[3],p=i[6],y=i[1],x=i[4],_=i[7],L=i[2],C=i[5],P=i[8];return r[0]=a*v+o*y+l*L,r[3]=a*m+o*x+l*C,r[6]=a*p+o*_+l*P,r[1]=c*v+h*y+u*L,r[4]=c*m+h*x+u*C,r[7]=c*p+h*_+u*P,r[2]=d*v+f*y+g*L,r[5]=d*m+f*x+g*C,r[8]=d*p+f*_+g*P,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,g=t*u+n*d+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=u*v,e[1]=(i*c-h*n)*v,e[2]=(o*n-i*a)*v,e[3]=d*v,e[4]=(h*t-i*l)*v,e[5]=(i*r-o*t)*v,e[6]=f*v,e[7]=(n*l-c*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-i*c,i*l,-i*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(fa.makeScale(e,t)),this}rotate(e){return this.premultiply(fa.makeRotation(-e)),this}translate(e,t){return this.premultiply(fa.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const fa=new ke;function mh(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Hs(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function wd(){const s=Hs("canvas");return s.style.display="block",s}const Pl={};function xi(s){s in Pl||(Pl[s]=!0,console.warn(s))}function bd(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function Ed(s){const e=s.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Td(s){const e=s.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Ll=new ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Dl=new ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ad(){const s={enabled:!0,workingColorSpace:Ti,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===nt&&(i.r=Fn(i.r),i.g=Fn(i.g),i.b=Fn(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===nt&&(i.r=ss(i.r),i.g=ss(i.g),i.b=ss(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Zn?jr:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Ti]:{primaries:e,whitePoint:n,transfer:jr,toXYZ:Ll,fromXYZ:Dl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:pt},outputColorSpaceConfig:{drawingBufferColorSpace:pt}},[pt]:{primaries:e,whitePoint:n,transfer:nt,toXYZ:Ll,fromXYZ:Dl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:pt}}}),s}const je=Ad();function Fn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ss(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Fi;class Rd{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Fi===void 0&&(Fi=Hs("canvas")),Fi.width=e.width,Fi.height=e.height;const n=Fi.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Fi}return t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Hs("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Fn(r[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Fn(t[n]/255)*255):t[n]=Fn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Cd=0;class Zo{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Cd++}),this.uuid=Ci(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(pa(i[a].image)):r.push(pa(i[a]))}else r=pa(i);n.url=r}return t||(e.images[this.uuid]=n),n}}function pa(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Rd.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Pd=0;class xt extends ms{constructor(e=xt.DEFAULT_IMAGE,t=xt.DEFAULT_MAPPING,n=Ln,i=Ln,r=Ot,a=jn,o=gn,l=kn,c=xt.DEFAULT_ANISOTROPY,h=Zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Pd++}),this.uuid=Ci(),this.name="",this.source=new Zo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new J(0,0),this.repeat=new J(1,1),this.center=new J(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ke,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==nh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case wi:e.x=e.x-Math.floor(e.x);break;case Ln:e.x=e.x<0?0:1;break;case $r:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case wi:e.y=e.y-Math.floor(e.y);break;case Ln:e.y=e.y<0?0:1;break;case $r:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}xt.DEFAULT_IMAGE=null;xt.DEFAULT_MAPPING=nh;xt.DEFAULT_ANISOTROPY=1;class lt{constructor(e=0,t=0,n=0,i=1){lt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r;const l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],g=l[9],v=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(c+1)/2,_=(f+1)/2,L=(p+1)/2,C=(h+d)/4,P=(u+v)/4,R=(g+m)/4;return x>_&&x>L?x<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(x),i=C/n,r=P/n):_>L?_<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(_),n=C/i,r=R/i):L<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(L),n=P/r,i=R/r),this.set(n,i,r,t),this}let y=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(u-v)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this.z=Ve(this.z,e.z,t.z),this.w=Ve(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this.z=Ve(this.z,e,t),this.w=Ve(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Ld extends ms{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new lt(0,0,e,t),this.scissorTest=!1,this.viewport=new lt(0,0,e,t);const i={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ot,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new xt(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const i=Object.assign({},e.textures[t].image);this.textures[t].source=new Zo(i)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ai extends Ld{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class gh extends xt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=qt,this.minFilter=qt,this.wrapR=Ln,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Dd extends xt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=qt,this.minFilter=qt,this.wrapR=Ln,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Pi{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3];const d=r[a+0],f=r[a+1],g=r[a+2],v=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=v;return}if(u!==v||l!==d||c!==f||h!==g){let m=1-o;const p=l*d+c*f+h*g+u*v,y=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const L=Math.sqrt(x),C=Math.atan2(L,p*y);m=Math.sin(m*C)/L,o=Math.sin(o*C)/L}const _=o*y;if(l=l*m+d*_,c=c*m+f*_,h=h*m+g*_,u=u*m+v*_,m===1-o){const L=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=L,c*=L,h*=L,u*=L}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],g=r[a+3];return e[t]=o*g+h*u+l*f-c*d,e[t+1]=l*g+h*d+c*u-o*f,e[t+2]=c*g+h*f+o*d-l*u,e[t+3]=h*g-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),g=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u+d*f*g;break;case"YZX":this._x=d*h*u+c*f*g,this._y=c*f*u+d*h*g,this._z=c*h*g-d*f*u,this._w=c*h*u-d*f*g;break;case"XZY":this._x=d*h*u-c*f*g,this._y=c*f*u-d*h*g,this._z=c*h*g+d*f*u,this._w=c*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ve(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*e._w+n*e._x+i*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*i+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(e=0,t=0,n=0){D.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Il.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Il.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*i-o*n),h=2*(o*t-r*i),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this.z=Ve(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this.z=Ve(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ma.copy(this).projectOnVector(e),this.sub(ma)}reflect(e){return this.sub(ma.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ve(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ma=new D,Il=new Pi;class Js{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(cn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(cn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=cn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,cn):cn.fromBufferAttribute(r,a),cn.applyMatrix4(e.matrixWorld),this.expandByPoint(cn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ar.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ar.copy(n.boundingBox)),ar.applyMatrix4(e.matrixWorld),this.union(ar)}const i=e.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,cn),cn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ys),or.subVectors(this.max,ys),Oi.subVectors(e.a,ys),ki.subVectors(e.b,ys),Bi.subVectors(e.c,ys),Bn.subVectors(ki,Oi),zn.subVectors(Bi,ki),hi.subVectors(Oi,Bi);let t=[0,-Bn.z,Bn.y,0,-zn.z,zn.y,0,-hi.z,hi.y,Bn.z,0,-Bn.x,zn.z,0,-zn.x,hi.z,0,-hi.x,-Bn.y,Bn.x,0,-zn.y,zn.x,0,-hi.y,hi.x,0];return!ga(t,Oi,ki,Bi,or)||(t=[1,0,0,0,1,0,0,0,1],!ga(t,Oi,ki,Bi,or))?!1:(lr.crossVectors(Bn,zn),t=[lr.x,lr.y,lr.z],ga(t,Oi,ki,Bi,or))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,cn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(cn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(wn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),wn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),wn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),wn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),wn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),wn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),wn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),wn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(wn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const wn=[new D,new D,new D,new D,new D,new D,new D,new D],cn=new D,ar=new Js,Oi=new D,ki=new D,Bi=new D,Bn=new D,zn=new D,hi=new D,ys=new D,or=new D,lr=new D,ui=new D;function ga(s,e,t,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){ui.fromArray(s,r);const o=i.x*Math.abs(ui.x)+i.y*Math.abs(ui.y)+i.z*Math.abs(ui.z),l=e.dot(ui),c=t.dot(ui),h=n.dot(ui);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Id=new Js,Ms=new D,va=new D;class $o{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Id.setFromPoints(e).getCenter(n);let i=0;for(let r=0,a=e.length;r<a;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ms.subVectors(e,this.center);const t=Ms.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Ms,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(va.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ms.copy(e.center).add(va)),this.expandByPoint(Ms.copy(e.center).sub(va))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const bn=new D,_a=new D,cr=new D,Hn=new D,xa=new D,hr=new D,ya=new D;class vh{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,bn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=bn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(bn.copy(this.origin).addScaledVector(this.direction,t),bn.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){_a.copy(e).add(t).multiplyScalar(.5),cr.copy(t).sub(e).normalize(),Hn.copy(this.origin).sub(_a);const r=e.distanceTo(t)*.5,a=-this.direction.dot(cr),o=Hn.dot(this.direction),l=-Hn.dot(cr),c=Hn.lengthSq(),h=Math.abs(1-a*a);let u,d,f,g;if(h>0)if(u=a*l-o,d=a*o-l,g=r*h,u>=0)if(d>=-g)if(d<=g){const v=1/h;u*=v,d*=v,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-g?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=g?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(_a).addScaledVector(cr,d),f}intersectSphere(e,t){bn.subVectors(e.center,this.origin);const n=bn.dot(this.direction),i=bn.dot(bn)-n*n,r=e.radius*e.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,i=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,i=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,bn)!==null}intersectTriangle(e,t,n,i,r){xa.subVectors(t,e),hr.subVectors(n,e),ya.crossVectors(xa,hr);let a=this.direction.dot(ya),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Hn.subVectors(this.origin,e);const l=o*this.direction.dot(hr.crossVectors(Hn,hr));if(l<0)return null;const c=o*this.direction.dot(xa.cross(Hn));if(c<0||l+c>a)return null;const h=-o*Hn.dot(ya);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ot{constructor(e,t,n,i,r,a,o,l,c,h,u,d,f,g,v,m){ot.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,o,l,c,h,u,d,f,g,v,m)}set(e,t,n,i,r,a,o,l,c,h,u,d,f,g,v,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ot().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/zi.setFromMatrixColumn(e,0).length(),r=1/zi.setFromMatrixColumn(e,1).length(),a=1/zi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){const d=a*h,f=a*u,g=o*h,v=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+g*c,t[5]=d-v*c,t[9]=-o*l,t[2]=v-d*c,t[6]=g+f*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*h,f=l*u,g=c*h,v=c*u;t[0]=d+v*o,t[4]=g*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-g,t[6]=v+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*h,f=l*u,g=c*h,v=c*u;t[0]=d-v*o,t[4]=-a*u,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*h,t[9]=v-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*h,f=a*u,g=o*h,v=o*u;t[0]=l*h,t[4]=g*c-f,t[8]=d*c+v,t[1]=l*u,t[5]=v*c+d,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,f=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=v-d*u,t[8]=g*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+g,t[10]=d-v*u}else if(e.order==="XZY"){const d=a*l,f=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+v,t[5]=a*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=o*h,t[10]=v*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ud,e,Nd)}lookAt(e,t,n){const i=this.elements;return Ht.subVectors(e,t),Ht.lengthSq()===0&&(Ht.z=1),Ht.normalize(),Gn.crossVectors(n,Ht),Gn.lengthSq()===0&&(Math.abs(n.z)===1?Ht.x+=1e-4:Ht.z+=1e-4,Ht.normalize(),Gn.crossVectors(n,Ht)),Gn.normalize(),ur.crossVectors(Ht,Gn),i[0]=Gn.x,i[4]=ur.x,i[8]=Ht.x,i[1]=Gn.y,i[5]=ur.y,i[9]=Ht.y,i[2]=Gn.z,i[6]=ur.z,i[10]=Ht.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],v=n[6],m=n[10],p=n[14],y=n[3],x=n[7],_=n[11],L=n[15],C=i[0],P=i[4],R=i[8],M=i[12],S=i[1],b=i[5],I=i[9],U=i[13],k=i[2],H=i[6],B=i[10],q=i[14],W=i[3],re=i[7],le=i[11],xe=i[15];return r[0]=a*C+o*S+l*k+c*W,r[4]=a*P+o*b+l*H+c*re,r[8]=a*R+o*I+l*B+c*le,r[12]=a*M+o*U+l*q+c*xe,r[1]=h*C+u*S+d*k+f*W,r[5]=h*P+u*b+d*H+f*re,r[9]=h*R+u*I+d*B+f*le,r[13]=h*M+u*U+d*q+f*xe,r[2]=g*C+v*S+m*k+p*W,r[6]=g*P+v*b+m*H+p*re,r[10]=g*R+v*I+m*B+p*le,r[14]=g*M+v*U+m*q+p*xe,r[3]=y*C+x*S+_*k+L*W,r[7]=y*P+x*b+_*H+L*re,r[11]=y*R+x*I+_*B+L*le,r[15]=y*M+x*U+_*q+L*xe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],v=e[7],m=e[11],p=e[15];return g*(+r*l*u-i*c*u-r*o*d+n*c*d+i*o*f-n*l*f)+v*(+t*l*f-t*c*d+r*a*d-i*a*f+i*c*h-r*l*h)+m*(+t*c*u-t*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+p*(-i*o*h-t*l*u+t*o*d+i*a*u-n*a*d+n*l*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],v=e[13],m=e[14],p=e[15],y=u*m*c-v*d*c+v*l*f-o*m*f-u*l*p+o*d*p,x=g*d*c-h*m*c-g*l*f+a*m*f+h*l*p-a*d*p,_=h*v*c-g*u*c+g*o*f-a*v*f-h*o*p+a*u*p,L=g*u*l-h*v*l-g*o*d+a*v*d+h*o*m-a*u*m,C=t*y+n*x+i*_+r*L;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const P=1/C;return e[0]=y*P,e[1]=(v*d*r-u*m*r-v*i*f+n*m*f+u*i*p-n*d*p)*P,e[2]=(o*m*r-v*l*r+v*i*c-n*m*c-o*i*p+n*l*p)*P,e[3]=(u*l*r-o*d*r-u*i*c+n*d*c+o*i*f-n*l*f)*P,e[4]=x*P,e[5]=(h*m*r-g*d*r+g*i*f-t*m*f-h*i*p+t*d*p)*P,e[6]=(g*l*r-a*m*r-g*i*c+t*m*c+a*i*p-t*l*p)*P,e[7]=(a*d*r-h*l*r+h*i*c-t*d*c-a*i*f+t*l*f)*P,e[8]=_*P,e[9]=(g*u*r-h*v*r-g*n*f+t*v*f+h*n*p-t*u*p)*P,e[10]=(a*v*r-g*o*r+g*n*c-t*v*c-a*n*p+t*o*p)*P,e[11]=(h*o*r-a*u*r-h*n*c+t*u*c+a*n*f-t*o*f)*P,e[12]=L*P,e[13]=(h*v*i-g*u*i+g*n*d-t*v*d-h*n*m+t*u*m)*P,e[14]=(g*o*i-a*v*i-g*n*l+t*v*l+a*n*m-t*o*m)*P,e[15]=(a*u*i-h*o*i+h*n*l-t*u*l-a*n*d+t*o*d)*P,this}scale(e){const t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,a){return this.set(1,n,r,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,g=r*u,v=a*h,m=a*u,p=o*u,y=l*c,x=l*h,_=l*u,L=n.x,C=n.y,P=n.z;return i[0]=(1-(v+p))*L,i[1]=(f+_)*L,i[2]=(g-x)*L,i[3]=0,i[4]=(f-_)*C,i[5]=(1-(d+p))*C,i[6]=(m+y)*C,i[7]=0,i[8]=(g+x)*P,i[9]=(m-y)*P,i[10]=(1-(d+v))*P,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let r=zi.set(i[0],i[1],i[2]).length();const a=zi.set(i[4],i[5],i[6]).length(),o=zi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),e.x=i[12],e.y=i[13],e.z=i[14],hn.copy(this);const c=1/r,h=1/a,u=1/o;return hn.elements[0]*=c,hn.elements[1]*=c,hn.elements[2]*=c,hn.elements[4]*=h,hn.elements[5]*=h,hn.elements[6]*=h,hn.elements[8]*=u,hn.elements[9]*=u,hn.elements[10]*=u,t.setFromRotationMatrix(hn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,i,r,a,o=In){const l=this.elements,c=2*r/(t-e),h=2*r/(n-i),u=(t+e)/(t-e),d=(n+i)/(n-i);let f,g;if(o===In)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Jr)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,r,a,o=In){const l=this.elements,c=1/(t-e),h=1/(n-i),u=1/(a-r),d=(t+e)*c,f=(n+i)*h;let g,v;if(o===In)g=(a+r)*u,v=-2*u;else if(o===Jr)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const zi=new D,hn=new ot,Ud=new D(0,0,0),Nd=new D(1,1,1),Gn=new D,ur=new D,Ht=new D,Ul=new ot,Nl=new Pi;class vn{constructor(e=0,t=0,n=0,i=vn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(Ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ve(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ve(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ve(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ul.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ul,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Nl.setFromEuler(this),this.setFromQuaternion(Nl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}vn.DEFAULT_ORDER="XYZ";class jo{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Fd=0;const Fl=new D,Hi=new Pi,En=new ot,dr=new D,Ss=new D,Od=new D,kd=new Pi,Ol=new D(1,0,0),kl=new D(0,1,0),Bl=new D(0,0,1),zl={type:"added"},Bd={type:"removed"},Gi={type:"childadded",child:null},Ma={type:"childremoved",child:null};class At extends ms{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Fd++}),this.uuid=Ci(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=At.DEFAULT_UP.clone();const e=new D,t=new vn,n=new Pi,i=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ot},normalMatrix:{value:new ke}}),this.matrix=new ot,this.matrixWorld=new ot,this.matrixAutoUpdate=At.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new jo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Hi.setFromAxisAngle(e,t),this.quaternion.multiply(Hi),this}rotateOnWorldAxis(e,t){return Hi.setFromAxisAngle(e,t),this.quaternion.premultiply(Hi),this}rotateX(e){return this.rotateOnAxis(Ol,e)}rotateY(e){return this.rotateOnAxis(kl,e)}rotateZ(e){return this.rotateOnAxis(Bl,e)}translateOnAxis(e,t){return Fl.copy(e).applyQuaternion(this.quaternion),this.position.add(Fl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ol,e)}translateY(e){return this.translateOnAxis(kl,e)}translateZ(e){return this.translateOnAxis(Bl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(En.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?dr.copy(e):dr.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Ss.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?En.lookAt(Ss,dr,this.up):En.lookAt(dr,Ss,this.up),this.quaternion.setFromRotationMatrix(En),i&&(En.extractRotation(i.matrixWorld),Hi.setFromRotationMatrix(En),this.quaternion.premultiply(Hi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(zl),Gi.child=e,this.dispatchEvent(Gi),Gi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Bd),Ma.child=e,this.dispatchEvent(Ma),Ma.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),En.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),En.multiply(e.parent.matrixWorld)),e.applyMatrix4(En),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(zl),Gi.child=e,this.dispatchEvent(Gi),Gi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,e,Od),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,kd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));i.material=o}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}At.DEFAULT_UP=new D(0,1,0);At.DEFAULT_MATRIX_AUTO_UPDATE=!0;At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const un=new D,Tn=new D,Sa=new D,An=new D,Vi=new D,Wi=new D,Hl=new D,wa=new D,ba=new D,Ea=new D,Ta=new lt,Aa=new lt,Ra=new lt;class mn{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),un.subVectors(e,t),i.cross(un);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){un.subVectors(i,t),Tn.subVectors(n,t),Sa.subVectors(e,t);const a=un.dot(un),o=un.dot(Tn),l=un.dot(Sa),c=Tn.dot(Tn),h=Tn.dot(Sa),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,g=(a*h-o*l)*d;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,An)===null?!1:An.x>=0&&An.y>=0&&An.x+An.y<=1}static getInterpolation(e,t,n,i,r,a,o,l){return this.getBarycoord(e,t,n,i,An)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,An.x),l.addScaledVector(a,An.y),l.addScaledVector(o,An.z),l)}static getInterpolatedAttribute(e,t,n,i,r,a){return Ta.setScalar(0),Aa.setScalar(0),Ra.setScalar(0),Ta.fromBufferAttribute(e,t),Aa.fromBufferAttribute(e,n),Ra.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(Ta,r.x),a.addScaledVector(Aa,r.y),a.addScaledVector(Ra,r.z),a}static isFrontFacing(e,t,n,i){return un.subVectors(n,t),Tn.subVectors(e,t),un.cross(Tn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return un.subVectors(this.c,this.b),Tn.subVectors(this.a,this.b),un.cross(Tn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return mn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return mn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return mn.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return mn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return mn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,r=this.c;let a,o;Vi.subVectors(i,n),Wi.subVectors(r,n),wa.subVectors(e,n);const l=Vi.dot(wa),c=Wi.dot(wa);if(l<=0&&c<=0)return t.copy(n);ba.subVectors(e,i);const h=Vi.dot(ba),u=Wi.dot(ba);if(h>=0&&u<=h)return t.copy(i);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(Vi,a);Ea.subVectors(e,r);const f=Vi.dot(Ea),g=Wi.dot(Ea);if(g>=0&&f<=g)return t.copy(r);const v=f*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Wi,o);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return Hl.subVectors(r,i),o=(u-h)/(u-h+(f-g)),t.copy(i).addScaledVector(Hl,o);const p=1/(m+v+d);return a=v*p,o=d*p,t.copy(n).addScaledVector(Vi,a).addScaledVector(Wi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const _h={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vn={h:0,s:0,l:0},fr={h:0,s:0,l:0};function Ca(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}class Xe{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=pt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,je.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=je.workingColorSpace){return this.r=e,this.g=t,this.b=n,je.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=je.workingColorSpace){if(e=Yo(e,1),t=Ve(t,0,1),n=Ve(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Ca(a,r,e+1/3),this.g=Ca(a,r,e),this.b=Ca(a,r,e-1/3)}return je.toWorkingColorSpace(this,i),this}setStyle(e,t=pt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=pt){const n=_h[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Fn(e.r),this.g=Fn(e.g),this.b=Fn(e.b),this}copyLinearToSRGB(e){return this.r=ss(e.r),this.g=ss(e.g),this.b=ss(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=pt){return je.fromWorkingColorSpace(Pt.copy(this),e),Math.round(Ve(Pt.r*255,0,255))*65536+Math.round(Ve(Pt.g*255,0,255))*256+Math.round(Ve(Pt.b*255,0,255))}getHexString(e=pt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=je.workingColorSpace){je.fromWorkingColorSpace(Pt.copy(this),t);const n=Pt.r,i=Pt.g,r=Pt.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=je.workingColorSpace){return je.fromWorkingColorSpace(Pt.copy(this),t),e.r=Pt.r,e.g=Pt.g,e.b=Pt.b,e}getStyle(e=pt){je.fromWorkingColorSpace(Pt.copy(this),e);const t=Pt.r,n=Pt.g,i=Pt.b;return e!==pt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Vn),this.setHSL(Vn.h+e,Vn.s+t,Vn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Vn),e.getHSL(fr);const n=Us(Vn.h,fr.h,t),i=Us(Vn.s,fr.s,t),r=Us(Vn.l,fr.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Pt=new Xe;Xe.NAMES=_h;let zd=0;class Ks extends ms{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:zd++}),this.uuid=Ci(),this.name="",this.type="Material",this.blending=ns,this.side=si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=$a,this.blendDst=ja,this.blendEquation=Mi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Xe(0,0,0),this.blendAlpha=0,this.depthFunc=os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Tl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ni,this.stencilZFail=Ni,this.stencilZPass=Ni,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ns&&(n.blending=this.blending),this.side!==si&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==$a&&(n.blendSrc=this.blendSrc),this.blendDst!==ja&&(n.blendDst=this.blendDst),this.blendEquation!==Mi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==os&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Tl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ni&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ni&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ni&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=i(e.textures),a=i(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class fn extends Ks{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vn,this.combine=eh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Pn=Hd();function Hd(){const s=new ArrayBuffer(4),e=new Float32Array(s),t=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){const c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}const r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:o}}function Gd(s){Math.abs(s)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),s=Ve(s,-65504,65504),Pn.floatView[0]=s;const e=Pn.uint32View[0],t=e>>23&511;return Pn.baseTable[t]+((e&8388607)>>Pn.shiftTable[t])}function Vd(s){const e=s>>10;return Pn.uint32View[0]=Pn.mantissaTable[Pn.offsetTable[e]+(s&1023)]+Pn.exponentTable[e],Pn.floatView[0]}class pr{static toHalfFloat(e){return Gd(e)}static fromHalfFloat(e){return Vd(e)}}const gt=new D,mr=new J;let Wd=0;class ft{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Wd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Al,this.updateRanges=[],this.gpuType=an,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)mr.fromBufferAttribute(this,t),mr.applyMatrix3(e),this.setXY(t,mr.x,mr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix3(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix4(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyNormalMatrix(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.transformDirection(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ki(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Ut(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ki(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ut(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ki(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ut(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ki(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ut(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ki(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ut(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Ut(t,this.array),n=Ut(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=Ut(t,this.array),n=Ut(n,this.array),i=Ut(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=Ut(t,this.array),n=Ut(n,this.array),i=Ut(i,this.array),r=Ut(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Al&&(e.usage=this.usage),e}}class xh extends ft{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class yh extends ft{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class et extends ft{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Xd=0;const $t=new ot,Pa=new At,Xi=new D,Gt=new Js,ws=new Js,St=new D;class Et extends ms{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Xd++}),this.uuid=Ci(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(mh(e)?yh:xh)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new ke().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return $t.makeRotationFromQuaternion(e),this.applyMatrix4($t),this}rotateX(e){return $t.makeRotationX(e),this.applyMatrix4($t),this}rotateY(e){return $t.makeRotationY(e),this.applyMatrix4($t),this}rotateZ(e){return $t.makeRotationZ(e),this.applyMatrix4($t),this}translate(e,t,n){return $t.makeTranslation(e,t,n),this.applyMatrix4($t),this}scale(e,t,n){return $t.makeScale(e,t,n),this.applyMatrix4($t),this}lookAt(e){return Pa.lookAt(e),Pa.updateMatrix(),this.applyMatrix4(Pa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xi).negate(),this.translate(Xi.x,Xi.y,Xi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let i=0,r=e.length;i<r;i++){const a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new et(n,3))}else{const n=Math.min(e.length,t.count);for(let i=0;i<n;i++){const r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Js);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const r=t[n];Gt.setFromBufferAttribute(r),this.morphTargetsRelative?(St.addVectors(this.boundingBox.min,Gt.min),this.boundingBox.expandByPoint(St),St.addVectors(this.boundingBox.max,Gt.max),this.boundingBox.expandByPoint(St)):(this.boundingBox.expandByPoint(Gt.min),this.boundingBox.expandByPoint(Gt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new $o);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){const n=this.boundingSphere.center;if(Gt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];ws.setFromBufferAttribute(o),this.morphTargetsRelative?(St.addVectors(Gt.min,ws.min),Gt.expandByPoint(St),St.addVectors(Gt.max,ws.max),Gt.expandByPoint(St)):(Gt.expandByPoint(ws.min),Gt.expandByPoint(ws.max))}Gt.getCenter(n);let i=0;for(let r=0,a=e.count;r<a;r++)St.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(St));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)St.fromBufferAttribute(o,c),l&&(Xi.fromBufferAttribute(e,c),St.add(Xi)),i=Math.max(i,n.distanceToSquared(St))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ft(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let R=0;R<n.count;R++)o[R]=new D,l[R]=new D;const c=new D,h=new D,u=new D,d=new J,f=new J,g=new J,v=new D,m=new D;function p(R,M,S){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,S),d.fromBufferAttribute(r,R),f.fromBufferAttribute(r,M),g.fromBufferAttribute(r,S),h.sub(c),u.sub(c),f.sub(d),g.sub(d);const b=1/(f.x*g.y-g.x*f.y);isFinite(b)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(b),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(b),o[R].add(v),o[M].add(v),o[S].add(v),l[R].add(m),l[M].add(m),l[S].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let R=0,M=y.length;R<M;++R){const S=y[R],b=S.start,I=S.count;for(let U=b,k=b+I;U<k;U+=3)p(e.getX(U+0),e.getX(U+1),e.getX(U+2))}const x=new D,_=new D,L=new D,C=new D;function P(R){L.fromBufferAttribute(i,R),C.copy(L);const M=o[R];x.copy(M),x.sub(L.multiplyScalar(L.dot(M))).normalize(),_.crossVectors(C,M);const b=_.dot(l[R])<0?-1:1;a.setXYZW(R,x.x,x.y,x.z,b)}for(let R=0,M=y.length;R<M;++R){const S=y[R],b=S.start,I=S.count;for(let U=b,k=b+I;U<k;U+=3)P(e.getX(U+0)),P(e.getX(U+1)),P(e.getX(U+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ft(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,u=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){const g=e.getX(d+0),v=e.getX(d+1),m=e.getX(d+2);i.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,m),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)St.fromBufferAttribute(e,t),St.normalize(),e.setXYZ(t,St.x,St.y,St.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,g=0;for(let v=0,m=l.length;v<m;v++){o.isInterleavedBufferAttribute?f=l[v]*o.data.stride+o.offset:f=l[v]*h;for(let p=0;p<h;p++)d[g++]=c[f++]}return new ft(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Et,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(i[l]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const i=e.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Gl=new ot,di=new vh,gr=new $o,Vl=new D,vr=new D,_r=new D,xr=new D,La=new D,yr=new D,Wl=new D,Mr=new D;class Be extends At{constructor(e=new Et,t=new fn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const o=this.morphTargetInfluences;if(r&&o){yr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(La.fromBufferAttribute(u,e),a?yr.addScaledVector(La,h):yr.addScaledVector(La.sub(t),h))}t.add(yr)}return t}raycast(e,t){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),gr.copy(n.boundingSphere),gr.applyMatrix4(r),di.copy(e.ray).recast(e.near),!(gr.containsPoint(di.origin)===!1&&(di.intersectSphere(gr,Vl)===null||di.origin.distanceToSquared(Vl)>(e.far-e.near)**2))&&(Gl.copy(r).invert(),di.copy(e.ray).applyMatrix4(Gl),!(n.boundingBox!==null&&di.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,di)))}_computeIntersections(e,t,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){const m=d[g],p=a[m.materialIndex],y=Math.max(m.start,f.start),x=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let _=y,L=x;_<L;_+=3){const C=o.getX(_),P=o.getX(_+1),R=o.getX(_+2);i=Sr(this,p,e,n,c,h,u,C,P,R),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const y=o.getX(m),x=o.getX(m+1),_=o.getX(m+2);i=Sr(this,a,e,n,c,h,u,y,x,_),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=d.length;g<v;g++){const m=d[g],p=a[m.materialIndex],y=Math.max(m.start,f.start),x=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let _=y,L=x;_<L;_+=3){const C=_,P=_+1,R=_+2;i=Sr(this,p,e,n,c,h,u,C,P,R),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(l.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const y=m,x=m+1,_=m+2;i=Sr(this,a,e,n,c,h,u,y,x,_),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}}function qd(s,e,t,n,i,r,a,o){let l;if(e.side===Bt?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,e.side===si,o),l===null)return null;Mr.copy(o),Mr.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(Mr);return c<t.near||c>t.far?null:{distance:c,point:Mr.clone(),object:s}}function Sr(s,e,t,n,i,r,a,o,l,c){s.getVertexPosition(o,vr),s.getVertexPosition(l,_r),s.getVertexPosition(c,xr);const h=qd(s,e,t,n,vr,_r,xr,Wl);if(h){const u=new D;mn.getBarycoord(Wl,vr,_r,xr,u),i&&(h.uv=mn.getInterpolatedAttribute(i,o,l,c,u,new J)),r&&(h.uv1=mn.getInterpolatedAttribute(r,o,l,c,u,new J)),a&&(h.normal=mn.getInterpolatedAttribute(a,o,l,c,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new D,materialIndex:0};mn.getNormal(vr,_r,xr,d.normal),h.face=d,h.barycoord=u}return h}class Li extends Et{constructor(e=1,t=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,i,a,2),g("x","z","y",1,-1,e,n,-t,i,a,3),g("x","y","z",1,-1,e,t,n,i,r,4),g("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new et(c,3)),this.setAttribute("normal",new et(h,3)),this.setAttribute("uv",new et(u,2));function g(v,m,p,y,x,_,L,C,P,R,M){const S=_/P,b=L/R,I=_/2,U=L/2,k=C/2,H=P+1,B=R+1;let q=0,W=0;const re=new D;for(let le=0;le<B;le++){const xe=le*b-U;for(let Re=0;Re<H;Re++){const ze=Re*S-I;re[v]=ze*y,re[m]=xe*x,re[p]=k,c.push(re.x,re.y,re.z),re[v]=0,re[m]=0,re[p]=C>0?1:-1,h.push(re.x,re.y,re.z),u.push(Re/P),u.push(1-le/R),q+=1}}for(let le=0;le<R;le++)for(let xe=0;xe<P;xe++){const Re=d+xe+H*le,ze=d+xe+H*(le+1),Y=d+(xe+1)+H*(le+1),ae=d+(xe+1)+H*le;l.push(Re,ze,ae),l.push(ze,Y,ae),W+=6}o.addGroup(f,W,M),f+=W,d+=q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Li(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function ds(s){const e={};for(const t in s){e[t]={};for(const n in s[t]){const i=s[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Nt(s){const e={};for(let t=0;t<s.length;t++){const n=ds(s[t]);for(const i in n)e[i]=n[i]}return e}function Yd(s){const e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Mh(s){const e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:je.workingColorSpace}const Zd={clone:ds,merge:Nt};var $d=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,jd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ai extends Ks{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=$d,this.fragmentShader=jd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ds(e.uniforms),this.uniformsGroups=Yd(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Sh extends At{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ot,this.projectionMatrix=new ot,this.projectionMatrixInverse=new ot,this.coordinateSystem=In}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Wn=new D,Xl=new J,ql=new J;class tn extends Sh{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=zs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Is*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return zs*2*Math.atan(Math.tan(Is*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Wn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Wn.x,Wn.y).multiplyScalar(-e/Wn.z),Wn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Wn.x,Wn.y).multiplyScalar(-e/Wn.z)}getViewSize(e,t){return this.getViewBounds(e,Xl,ql),t.subVectors(ql,Xl)}setViewOffset(e,t,n,i,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Is*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,t-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const qi=-90,Yi=1;class Jd extends At{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new tn(qi,Yi,e,t);i.layers=this.layers,this.add(i);const r=new tn(qi,Yi,e,t);r.layers=this.layers,this.add(r);const a=new tn(qi,Yi,e,t);a.layers=this.layers,this.add(a);const o=new tn(qi,Yi,e,t);o.layers=this.layers,this.add(o);const l=new tn(qi,Yi,e,t);l.layers=this.layers,this.add(l);const c=new tn(qi,Yi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===In)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Jr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,r),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,o),e.setRenderTarget(n,3,i),e.render(t,l),e.setRenderTarget(n,4,i),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class wh extends xt{constructor(e,t,n,i,r,a,o,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:ls,super(e,t,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Kd extends Ai{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new wh(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Ot}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Li(5,5,5),r=new ai({name:"CubemapFromEquirect",uniforms:ds(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Bt,blending:ti});r.uniforms.tEquirect.value=t;const a=new Be(i,r),o=t.minFilter;return t.minFilter===jn&&(t.minFilter=Ot),new Jd(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(r)}}class vt extends At{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Qd={type:"move"};class Da{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const m=t.getJointPose(v,n),p=this._getHandJoint(c,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;c.inputState.pinching&&d>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Qd)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new vt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class Jo{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Xe(e),this.near=t,this.far=n}clone(){return new Jo(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class ef extends At{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new vn,this.environmentIntensity=1,this.environmentRotation=new vn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class bh extends xt{constructor(e=null,t=1,n=1,i,r,a,o,l,c=qt,h=qt,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Ia=new D,tf=new D,nf=new ke;class Yn{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=Ia.subVectors(n,t).cross(tf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(Ia),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||nf.getNormalMatrix(e),i=this.coplanarPoint(Ia).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const fi=new $o,wr=new D;class Ko{constructor(e=new Yn,t=new Yn,n=new Yn,i=new Yn,r=new Yn,a=new Yn){this.planes=[e,t,n,i,r,a]}set(e,t,n,i,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=In){const n=this.planes,i=e.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],d=i[7],f=i[8],g=i[9],v=i[10],m=i[11],p=i[12],y=i[13],x=i[14],_=i[15];if(n[0].setComponents(l-r,d-c,m-f,_-p).normalize(),n[1].setComponents(l+r,d+c,m+f,_+p).normalize(),n[2].setComponents(l+a,d+h,m+g,_+y).normalize(),n[3].setComponents(l-a,d-h,m-g,_-y).normalize(),n[4].setComponents(l-o,d-u,m-v,_-x).normalize(),t===In)n[5].setComponents(l+o,d+u,m+v,_+x).normalize();else if(t===Jr)n[5].setComponents(o,u,v,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),fi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),fi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(fi)}intersectsSprite(e){return fi.center.set(0,0,0),fi.radius=.7071067811865476,fi.applyMatrix4(e.matrixWorld),this.intersectsSphere(fi)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(wr.x=i.normal.x>0?e.max.x:e.min.x,wr.y=i.normal.y>0?e.max.y:e.min.y,wr.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(wr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class bi extends xt{constructor(e,t,n,i,r,a,o,l,c){super(e,t,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Eh extends xt{constructor(e,t,n,i,r,a,o,l,c,h=is){if(h!==is&&h!==us)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===is&&(n=Ei),n===void 0&&h===us&&(n=hs),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:qt,this.minFilter=l!==void 0?l:qt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Zo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Mn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,i=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let i=0;const r=n.length;let a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=t||(a.isVector2?new J:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new D,i=[],r=[],a=[],o=new D,l=new ot;for(let f=0;f<=e;f++){const g=f/e;i[f]=this.getTangentAt(g,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(Ve(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(i[f],r[f])}if(t===!0){let f=Math.acos(Ve(r[0].dot(r[e]),-1,1));f/=e,i[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(i[g],f*g)),a[g].crossVectors(i[g],r[g])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Qo extends Mn{constructor(e=0,t=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new J){const n=t,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+e*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class sf extends Qo{constructor(e,t,n,i,r,a){super(e,t,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function el(){let s=0,e=0,t=0,n=0;function i(r,a,o,l){s=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return s+e*r+t*a+n*o}}}const br=new D,Ua=new el,Na=new el,Fa=new el;class tl extends Mn{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new D){const n=t,i=this.points,r=i.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(br.subVectors(i[0],i[1]).add(i[0]),c=br);const u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(br.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=br),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),Ua.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,g,v,m),Na.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,g,v,m),Fa.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(Ua.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Na.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Fa.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Ua.calc(l),Na.calc(l),Fa.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new D().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Yl(s,e,t,n,i){const r=(n-e)*.5,a=(i-t)*.5,o=s*s,l=s*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*s+t}function rf(s,e){const t=1-s;return t*t*e}function af(s,e){return 2*(1-s)*s*e}function of(s,e){return s*s*e}function Ns(s,e,t,n){return rf(s,e)+af(s,t)+of(s,n)}function lf(s,e){const t=1-s;return t*t*t*e}function cf(s,e){const t=1-s;return 3*t*t*s*e}function hf(s,e){return 3*(1-s)*s*s*e}function uf(s,e){return s*s*s*e}function Fs(s,e,t,n,i){return lf(s,e)+cf(s,t)+hf(s,n)+uf(s,i)}class Th extends Mn{constructor(e=new J,t=new J,n=new J,i=new J){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new J){const n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Fs(e,i.x,r.x,a.x,o.x),Fs(e,i.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class df extends Mn{constructor(e=new D,t=new D,n=new D,i=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new D){const n=t,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Fs(e,i.x,r.x,a.x,o.x),Fs(e,i.y,r.y,a.y,o.y),Fs(e,i.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Ah extends Mn{constructor(e=new J,t=new J){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new J){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new J){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class ff extends Mn{constructor(e=new D,t=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new D){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new D){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Rh extends Mn{constructor(e=new J,t=new J,n=new J){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new J){const n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(Ns(e,i.x,r.x,a.x),Ns(e,i.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Ch extends Mn{constructor(e=new D,t=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new D){const n=t,i=this.v0,r=this.v1,a=this.v2;return n.set(Ns(e,i.x,r.x,a.x),Ns(e,i.y,r.y,a.y),Ns(e,i.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Ph extends Mn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new J){const n=t,i=this.points,r=(i.length-1)*e,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(Yl(o,l.x,c.x,h.x,u.x),Yl(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new J().fromArray(i))}return this}}var Kr=Object.freeze({__proto__:null,ArcCurve:sf,CatmullRomCurve3:tl,CubicBezierCurve:Th,CubicBezierCurve3:df,EllipseCurve:Qo,LineCurve:Ah,LineCurve3:ff,QuadraticBezierCurve:Rh,QuadraticBezierCurve3:Ch,SplineCurve:Ph});class pf extends Mn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Kr[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const i=e.curves[t];this.curves.push(new Kr[i.type]().fromJSON(i))}return this}}class Gs extends pf{constructor(e){super(),this.type="Path",this.currentPoint=new J,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new Ah(this.currentPoint.clone(),new J(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){const r=new Rh(this.currentPoint.clone(),new J(e,t),new J(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,a){const o=new Th(this.currentPoint.clone(),new J(e,t),new J(n,i),new J(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new Ph(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,i,r,a),this}absarc(e,t,n,i,r,a){return this.absellipse(e,t,n,n,i,r,a),this}ellipse(e,t,n,i,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,i,r,a,o,l),this}absellipse(e,t,n,i,r,a,o,l){const c=new Qo(e,t,n,i,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class nl extends Et{constructor(e=[new J(0,-.5),new J(.5,0),new J(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=Ve(i,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/t,u=new D,d=new J,f=new D,g=new D,v=new D;let m=0,p=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:m=e[y+1].x-e[y].x,p=e[y+1].y-e[y].y,f.x=p*1,f.y=-m,f.z=p*0,v.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:l.push(v.x,v.y,v.z);break;default:m=e[y+1].x-e[y].x,p=e[y+1].y-e[y].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),l.push(f.x,f.y,f.z),v.copy(g)}for(let y=0;y<=t;y++){const x=n+y*h*i,_=Math.sin(x),L=Math.cos(x);for(let C=0;C<=e.length-1;C++){u.x=e[C].x*_,u.y=e[C].y,u.z=e[C].x*L,a.push(u.x,u.y,u.z),d.x=y/t,d.y=C/(e.length-1),o.push(d.x,d.y);const P=l[3*C+0]*_,R=l[3*C+1],M=l[3*C+0]*L;c.push(P,R,M)}}for(let y=0;y<t;y++)for(let x=0;x<e.length-1;x++){const _=x+y*e.length,L=_,C=_+e.length,P=_+e.length+1,R=_+1;r.push(L,C,R),r.push(P,R,C)}this.setIndex(r),this.setAttribute("position",new et(a,3)),this.setAttribute("uv",new et(o,2)),this.setAttribute("normal",new et(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new nl(e.points,e.segments,e.phiStart,e.phiLength)}}class Os extends nl{constructor(e=1,t=1,n=4,i=8){const r=new Gs;r.absarc(0,-t/2,e,Math.PI*1.5,0),r.absarc(0,t/2,e,0,Math.PI*.5),super(r.getPoints(n),i),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:n,radialSegments:i}}static fromJSON(e){return new Os(e.radius,e.length,e.capSegments,e.radialSegments)}}class rs extends Et{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);const r=[],a=[],o=[],l=[],c=new D,h=new J;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){const f=n+u/t*i;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new et(a,3)),this.setAttribute("normal",new et(o,3)),this.setAttribute("uv",new et(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new rs(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class il extends Et{constructor(e=1,t=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],d=[],f=[];let g=0;const v=[],m=n/2;let p=0;y(),a===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new et(u,3)),this.setAttribute("normal",new et(d,3)),this.setAttribute("uv",new et(f,2));function y(){const _=new D,L=new D;let C=0;const P=(t-e)/n;for(let R=0;R<=r;R++){const M=[],S=R/r,b=S*(t-e)+e;for(let I=0;I<=i;I++){const U=I/i,k=U*l+o,H=Math.sin(k),B=Math.cos(k);L.x=b*H,L.y=-S*n+m,L.z=b*B,u.push(L.x,L.y,L.z),_.set(H,P,B).normalize(),d.push(_.x,_.y,_.z),f.push(U,1-S),M.push(g++)}v.push(M)}for(let R=0;R<i;R++)for(let M=0;M<r;M++){const S=v[M][R],b=v[M+1][R],I=v[M+1][R+1],U=v[M][R+1];(e>0||M!==0)&&(h.push(S,b,U),C+=3),(t>0||M!==r-1)&&(h.push(b,I,U),C+=3)}c.addGroup(p,C,0),p+=C}function x(_){const L=g,C=new J,P=new D;let R=0;const M=_===!0?e:t,S=_===!0?1:-1;for(let I=1;I<=i;I++)u.push(0,m*S,0),d.push(0,S,0),f.push(.5,.5),g++;const b=g;for(let I=0;I<=i;I++){const k=I/i*l+o,H=Math.cos(k),B=Math.sin(k);P.x=M*B,P.y=m*S,P.z=M*H,u.push(P.x,P.y,P.z),d.push(0,S,0),C.x=H*.5+.5,C.y=B*.5*S+.5,f.push(C.x,C.y),g++}for(let I=0;I<i;I++){const U=L+I,k=b+I;_===!0?h.push(k,k+1,U):h.push(k+1,k,U),R+=3}c.addGroup(p,R,_===!0?1:2),p+=R}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new il(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class sl extends Gs{constructor(e){super(e),this.uuid=Ci(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const i=e.holes[t];this.holes.push(new Gs().fromJSON(i))}return this}}class mf{static triangulate(e,t,n=2){const i=t&&t.length,r=i?t[0]*n:e.length;let a=Lh(e,0,r,n,!0);const o=[];if(!a||a.next===a.prev)return o;let l,c,h,u,d,f,g;if(i&&(a=yf(e,t,a,n)),e.length>80*n){l=h=e[0],c=u=e[1];for(let v=n;v<r;v+=n)d=e[v],f=e[v+1],d<l&&(l=d),f<c&&(c=f),d>h&&(h=d),f>u&&(u=f);g=Math.max(h-l,u-c),g=g!==0?32767/g:0}return Vs(a,o,n,l,c,g,0),o}}function Lh(s,e,t,n,i){let r,a;if(i===Lf(s,e,t,n)>0)for(r=e;r<t;r+=n)a=Zl(r,s[r],s[r+1],a);else for(r=t-n;r>=e;r-=n)a=Zl(r,s[r],s[r+1],a);return a&&aa(a,a.next)&&(Xs(a),a=a.next),a}function Ri(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(aa(t,t.next)||ct(t.prev,t,t.next)===0)){if(Xs(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Vs(s,e,t,n,i,r,a){if(!s)return;!a&&r&&Ef(s,n,i,r);let o=s,l,c;for(;s.prev!==s.next;){if(l=s.prev,c=s.next,r?vf(s,n,i,r):gf(s)){e.push(l.i/t|0),e.push(s.i/t|0),e.push(c.i/t|0),Xs(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=_f(Ri(s),e,t),Vs(s,e,t,n,i,r,2)):a===2&&xf(s,e,t,n,i,r):Vs(Ri(s),e,t,n,i,r,1);break}}}function gf(s){const e=s.prev,t=s,n=s.next;if(ct(e,t,n)>=0)return!1;const i=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=i<r?i<a?i:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,d=i>r?i>a?i:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c;let g=n.next;for(;g!==e;){if(g.x>=h&&g.x<=d&&g.y>=u&&g.y<=f&&Qi(i,o,r,l,a,c,g.x,g.y)&&ct(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function vf(s,e,t,n){const i=s.prev,r=s,a=s.next;if(ct(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,g=h<u?h<d?h:d:u<d?u:d,v=o>l?o>c?o:c:l>c?l:c,m=h>u?h>d?h:d:u>d?u:d,p=Do(f,g,e,t,n),y=Do(v,m,e,t,n);let x=s.prevZ,_=s.nextZ;for(;x&&x.z>=p&&_&&_.z<=y;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=m&&x!==i&&x!==a&&Qi(o,h,l,u,c,d,x.x,x.y)&&ct(x.prev,x,x.next)>=0||(x=x.prevZ,_.x>=f&&_.x<=v&&_.y>=g&&_.y<=m&&_!==i&&_!==a&&Qi(o,h,l,u,c,d,_.x,_.y)&&ct(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;x&&x.z>=p;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=m&&x!==i&&x!==a&&Qi(o,h,l,u,c,d,x.x,x.y)&&ct(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;_&&_.z<=y;){if(_.x>=f&&_.x<=v&&_.y>=g&&_.y<=m&&_!==i&&_!==a&&Qi(o,h,l,u,c,d,_.x,_.y)&&ct(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function _f(s,e,t){let n=s;do{const i=n.prev,r=n.next.next;!aa(i,r)&&Dh(i,n,n.next,r)&&Ws(i,r)&&Ws(r,i)&&(e.push(i.i/t|0),e.push(n.i/t|0),e.push(r.i/t|0),Xs(n),Xs(n.next),n=s=r),n=n.next}while(n!==s);return Ri(n)}function xf(s,e,t,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Rf(a,o)){let l=Ih(a,o);a=Ri(a,a.next),l=Ri(l,l.next),Vs(a,e,t,n,i,r,0),Vs(l,e,t,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function yf(s,e,t,n){const i=[];let r,a,o,l,c;for(r=0,a=e.length;r<a;r++)o=e[r]*n,l=r<a-1?e[r+1]*n:s.length,c=Lh(s,o,l,n,!1),c===c.next&&(c.steiner=!0),i.push(Af(c));for(i.sort(Mf),r=0;r<i.length;r++)t=Sf(i[r],t);return t}function Mf(s,e){return s.x-e.x}function Sf(s,e){const t=wf(s,e);if(!t)return e;const n=Ih(t,s);return Ri(n,n.next),Ri(t,t.next)}function wf(s,e){let t=e,n=-1/0,i;const r=s.x,a=s.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){const d=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=r&&d>n&&(n=d,i=t.x<t.next.x?t:t.next,d===r))return i}t=t.next}while(t!==e);if(!i)return null;const o=i,l=i.x,c=i.y;let h=1/0,u;t=i;do r>=t.x&&t.x>=l&&r!==t.x&&Qi(a<c?r:n,a,l,c,a<c?n:r,a,t.x,t.y)&&(u=Math.abs(a-t.y)/(r-t.x),Ws(t,s)&&(u<h||u===h&&(t.x>i.x||t.x===i.x&&bf(i,t)))&&(i=t,h=u)),t=t.next;while(t!==o);return i}function bf(s,e){return ct(s.prev,s,e.prev)<0&&ct(e.next,s,s.next)<0}function Ef(s,e,t,n){let i=s;do i.z===0&&(i.z=Do(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Tf(i)}function Tf(s){let e,t,n,i,r,a,o,l,c=1;do{for(t=s,s=null,r=null,a=0;t;){for(a++,n=t,o=0,e=0;e<c&&(o++,n=n.nextZ,!!n);e++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||t.z<=n.z)?(i=t,t=t.nextZ,o--):(i=n,n=n.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;t=n}r.nextZ=null,c*=2}while(a>1);return s}function Do(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function Af(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function Qi(s,e,t,n,i,r,a,o){return(i-a)*(e-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(i-a)*(n-o)}function Rf(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!Cf(s,e)&&(Ws(s,e)&&Ws(e,s)&&Pf(s,e)&&(ct(s.prev,s,e.prev)||ct(s,e.prev,e))||aa(s,e)&&ct(s.prev,s,s.next)>0&&ct(e.prev,e,e.next)>0)}function ct(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function aa(s,e){return s.x===e.x&&s.y===e.y}function Dh(s,e,t,n){const i=Tr(ct(s,e,t)),r=Tr(ct(s,e,n)),a=Tr(ct(t,n,s)),o=Tr(ct(t,n,e));return!!(i!==r&&a!==o||i===0&&Er(s,t,e)||r===0&&Er(s,n,e)||a===0&&Er(t,s,n)||o===0&&Er(t,e,n))}function Er(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function Tr(s){return s>0?1:s<0?-1:0}function Cf(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&Dh(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function Ws(s,e){return ct(s.prev,s,s.next)<0?ct(s,e,s.next)>=0&&ct(s,s.prev,e)>=0:ct(s,e,s.prev)<0||ct(s,s.next,e)<0}function Pf(s,e){let t=s,n=!1;const i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function Ih(s,e){const t=new Io(s.i,s.x,s.y),n=new Io(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Zl(s,e,t,n){const i=new Io(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Xs(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Io(s,e,t){this.i=s,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Lf(s,e,t,n){let i=0;for(let r=e,a=t-n;r<t;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class ii{static area(e){const t=e.length;let n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return ii.area(e)<0}static triangulateShape(e,t){const n=[],i=[],r=[];$l(e),jl(n,e);let a=e.length;t.forEach($l);for(let l=0;l<t.length;l++)i.push(a),a+=t[l].length,jl(n,t[l]);const o=mf.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function $l(s){const e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function jl(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}class qs extends Et{constructor(e=new sl([new J(.5,.5),new J(-.5,.5),new J(-.5,-.5),new J(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,i=[],r=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];a(c)}this.setAttribute("position",new et(i,3)),this.setAttribute("uv",new et(r,2)),this.computeVertexNormals();function a(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const p=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:Df;let x,_=!1,L,C,P,R;p&&(x=p.getSpacedPoints(h),_=!0,d=!1,L=p.computeFrenetFrames(h,!1),C=new D,P=new D,R=new D),d||(m=0,f=0,g=0,v=0);const M=o.extractPoints(c);let S=M.shape;const b=M.holes;if(!ii.isClockWise(S)){S=S.reverse();for(let ee=0,Q=b.length;ee<Q;ee++){const A=b[ee];ii.isClockWise(A)&&(b[ee]=A.reverse())}}const U=ii.triangulateShape(S,b),k=S;for(let ee=0,Q=b.length;ee<Q;ee++){const A=b[ee];S=S.concat(A)}function H(ee,Q,A){return Q||console.error("THREE.ExtrudeGeometry: vec does not exist"),ee.clone().addScaledVector(Q,A)}const B=S.length,q=U.length;function W(ee,Q,A){let Ee,te,ve;const se=ee.x-Q.x,Le=ee.y-Q.y,fe=A.x-ee.x,T=A.y-ee.y,w=se*se+Le*Le,z=se*T-Le*fe;if(Math.abs(z)>Number.EPSILON){const Z=Math.sqrt(w),K=Math.sqrt(fe*fe+T*T),$=Q.x-Le/Z,be=Q.y+se/Z,he=A.x-T/K,ge=A.y+fe/K,We=((he-$)*T-(ge-be)*fe)/(se*T-Le*fe);Ee=$+se*We-ee.x,te=be+Le*We-ee.y;const ie=Ee*Ee+te*te;if(ie<=2)return new J(Ee,te);ve=Math.sqrt(ie/2)}else{let Z=!1;se>Number.EPSILON?fe>Number.EPSILON&&(Z=!0):se<-Number.EPSILON?fe<-Number.EPSILON&&(Z=!0):Math.sign(Le)===Math.sign(T)&&(Z=!0),Z?(Ee=-Le,te=se,ve=Math.sqrt(w)):(Ee=se,te=Le,ve=Math.sqrt(w/2))}return new J(Ee/ve,te/ve)}const re=[];for(let ee=0,Q=k.length,A=Q-1,Ee=ee+1;ee<Q;ee++,A++,Ee++)A===Q&&(A=0),Ee===Q&&(Ee=0),re[ee]=W(k[ee],k[A],k[Ee]);const le=[];let xe,Re=re.concat();for(let ee=0,Q=b.length;ee<Q;ee++){const A=b[ee];xe=[];for(let Ee=0,te=A.length,ve=te-1,se=Ee+1;Ee<te;Ee++,ve++,se++)ve===te&&(ve=0),se===te&&(se=0),xe[Ee]=W(A[Ee],A[ve],A[se]);le.push(xe),Re=Re.concat(xe)}for(let ee=0;ee<m;ee++){const Q=ee/m,A=f*Math.cos(Q*Math.PI/2),Ee=g*Math.sin(Q*Math.PI/2)+v;for(let te=0,ve=k.length;te<ve;te++){const se=H(k[te],re[te],Ee);oe(se.x,se.y,-A)}for(let te=0,ve=b.length;te<ve;te++){const se=b[te];xe=le[te];for(let Le=0,fe=se.length;Le<fe;Le++){const T=H(se[Le],xe[Le],Ee);oe(T.x,T.y,-A)}}}const ze=g+v;for(let ee=0;ee<B;ee++){const Q=d?H(S[ee],Re[ee],ze):S[ee];_?(P.copy(L.normals[0]).multiplyScalar(Q.x),C.copy(L.binormals[0]).multiplyScalar(Q.y),R.copy(x[0]).add(P).add(C),oe(R.x,R.y,R.z)):oe(Q.x,Q.y,0)}for(let ee=1;ee<=h;ee++)for(let Q=0;Q<B;Q++){const A=d?H(S[Q],Re[Q],ze):S[Q];_?(P.copy(L.normals[ee]).multiplyScalar(A.x),C.copy(L.binormals[ee]).multiplyScalar(A.y),R.copy(x[ee]).add(P).add(C),oe(R.x,R.y,R.z)):oe(A.x,A.y,u/h*ee)}for(let ee=m-1;ee>=0;ee--){const Q=ee/m,A=f*Math.cos(Q*Math.PI/2),Ee=g*Math.sin(Q*Math.PI/2)+v;for(let te=0,ve=k.length;te<ve;te++){const se=H(k[te],re[te],Ee);oe(se.x,se.y,u+A)}for(let te=0,ve=b.length;te<ve;te++){const se=b[te];xe=le[te];for(let Le=0,fe=se.length;Le<fe;Le++){const T=H(se[Le],xe[Le],Ee);_?oe(T.x,T.y+x[h-1].y,x[h-1].x+A):oe(T.x,T.y,u+A)}}}Y(),ae();function Y(){const ee=i.length/3;if(d){let Q=0,A=B*Q;for(let Ee=0;Ee<q;Ee++){const te=U[Ee];Ae(te[2]+A,te[1]+A,te[0]+A)}Q=h+m*2,A=B*Q;for(let Ee=0;Ee<q;Ee++){const te=U[Ee];Ae(te[0]+A,te[1]+A,te[2]+A)}}else{for(let Q=0;Q<q;Q++){const A=U[Q];Ae(A[2],A[1],A[0])}for(let Q=0;Q<q;Q++){const A=U[Q];Ae(A[0]+B*h,A[1]+B*h,A[2]+B*h)}}n.addGroup(ee,i.length/3-ee,0)}function ae(){const ee=i.length/3;let Q=0;we(k,Q),Q+=k.length;for(let A=0,Ee=b.length;A<Ee;A++){const te=b[A];we(te,Q),Q+=te.length}n.addGroup(ee,i.length/3-ee,1)}function we(ee,Q){let A=ee.length;for(;--A>=0;){const Ee=A;let te=A-1;te<0&&(te=ee.length-1);for(let ve=0,se=h+m*2;ve<se;ve++){const Le=B*ve,fe=B*(ve+1),T=Q+Ee+Le,w=Q+te+Le,z=Q+te+fe,Z=Q+Ee+fe;Ye(T,w,z,Z)}}}function oe(ee,Q,A){l.push(ee),l.push(Q),l.push(A)}function Ae(ee,Q,A){Te(ee),Te(Q),Te(A);const Ee=i.length/3,te=y.generateTopUV(n,i,Ee-3,Ee-2,Ee-1);Je(te[0]),Je(te[1]),Je(te[2])}function Ye(ee,Q,A,Ee){Te(ee),Te(Q),Te(Ee),Te(Q),Te(A),Te(Ee);const te=i.length/3,ve=y.generateSideWallUV(n,i,te-6,te-3,te-2,te-1);Je(ve[0]),Je(ve[1]),Je(ve[3]),Je(ve[1]),Je(ve[2]),Je(ve[3])}function Te(ee){i.push(l[ee*3+0]),i.push(l[ee*3+1]),i.push(l[ee*3+2])}function Je(ee){r.push(ee.x),r.push(ee.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return If(t,n,e)}static fromJSON(e,t){const n=[];for(let r=0,a=e.shapes.length;r<a;r++){const o=t[e.shapes[r]];n.push(o)}const i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new Kr[i.type]().fromJSON(i)),new qs(n,e.options)}}const Df={generateTopUV:function(s,e,t,n,i){const r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[i*3],h=e[i*3+1];return[new J(r,a),new J(o,l),new J(c,h)]},generateSideWallUV:function(s,e,t,n,i,r){const a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[i*3],f=e[i*3+1],g=e[i*3+2],v=e[r*3],m=e[r*3+1],p=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new J(a,1-l),new J(c,1-u),new J(d,1-g),new J(v,1-p)]:[new J(o,1-l),new J(h,1-u),new J(f,1-g),new J(m,1-p)]}};function If(s,e,t){if(t.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const r=s[n];t.shapes.push(r.uuid)}else t.shapes.push(s.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Dt extends Et{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=e/o,d=t/l,f=[],g=[],v=[],m=[];for(let p=0;p<h;p++){const y=p*d-a;for(let x=0;x<c;x++){const _=x*u-r;g.push(_,-y,0),v.push(0,0,1),m.push(x/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<o;y++){const x=y+c*p,_=y+c*(p+1),L=y+1+c*(p+1),C=y+1+c*p;f.push(x,_,C),f.push(_,L,C)}this.setIndex(f),this.setAttribute("position",new et(g,3)),this.setAttribute("normal",new et(v,3)),this.setAttribute("uv",new et(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Dt(e.width,e.height,e.widthSegments,e.heightSegments)}}class rl extends Et{constructor(e=.5,t=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const o=[],l=[],c=[],h=[];let u=e;const d=(t-e)/i,f=new D,g=new J;for(let v=0;v<=i;v++){for(let m=0;m<=n;m++){const p=r+m/n*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,h.push(g.x,g.y)}u+=d}for(let v=0;v<i;v++){const m=v*(n+1);for(let p=0;p<n;p++){const y=p+m,x=y,_=y+n+1,L=y+n+2,C=y+1;o.push(x,_,C),o.push(_,L,C)}}this.setIndex(o),this.setAttribute("position",new et(l,3)),this.setAttribute("normal",new et(c,3)),this.setAttribute("uv",new et(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new rl(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class al extends Et{constructor(e=new sl([new J(0,.5),new J(-.5,-.5),new J(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const n=[],i=[],r=[],a=[];let o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new et(i,3)),this.setAttribute("normal",new et(r,3)),this.setAttribute("uv",new et(a,2));function c(h){const u=i.length/3,d=h.extractPoints(t);let f=d.shape;const g=d.holes;ii.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,p=g.length;m<p;m++){const y=g[m];ii.isClockWise(y)===!0&&(g[m]=y.reverse())}const v=ii.triangulateShape(f,g);for(let m=0,p=g.length;m<p;m++){const y=g[m];f=f.concat(y)}for(let m=0,p=f.length;m<p;m++){const y=f[m];i.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let m=0,p=v.length;m<p;m++){const y=v[m],x=y[0]+u,_=y[1]+u,L=y[2]+u;n.push(x,_,L),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return Uf(t,e)}static fromJSON(e,t){const n=[];for(let i=0,r=e.shapes.length;i<r;i++){const a=t[e.shapes[i]];n.push(a)}return new al(n,e.curveSegments)}}function Uf(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,n=s.length;t<n;t++){const i=s[t];e.shapes.push(i.uuid)}else e.shapes.push(s.uuid);return e}class Qr extends Et{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new D,d=new D,f=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){const y=[],x=p/n;let _=0;p===0&&a===0?_=.5/t:p===n&&l===Math.PI&&(_=-.5/t);for(let L=0;L<=t;L++){const C=L/t;u.x=-e*Math.cos(i+C*r)*Math.sin(a+x*o),u.y=e*Math.cos(a+x*o),u.z=e*Math.sin(i+C*r)*Math.sin(a+x*o),g.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),m.push(C+_,1-x),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<t;y++){const x=h[p][y+1],_=h[p][y],L=h[p+1][y],C=h[p+1][y+1];(p!==0||a>0)&&f.push(x,_,C),(p!==n-1||l<Math.PI)&&f.push(_,L,C)}this.setIndex(f),this.setAttribute("position",new et(g,3)),this.setAttribute("normal",new et(v,3)),this.setAttribute("uv",new et(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Qr(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class ol extends Et{constructor(e=new Ch(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),t=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:r};const a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new D,l=new D,c=new J;let h=new D;const u=[],d=[],f=[],g=[];v(),this.setIndex(g),this.setAttribute("position",new et(u,3)),this.setAttribute("normal",new et(d,3)),this.setAttribute("uv",new et(f,2));function v(){for(let x=0;x<t;x++)m(x);m(r===!1?t:0),y(),p()}function m(x){h=e.getPointAt(x/t,h);const _=a.normals[x],L=a.binormals[x];for(let C=0;C<=i;C++){const P=C/i*Math.PI*2,R=Math.sin(P),M=-Math.cos(P);l.x=M*_.x+R*L.x,l.y=M*_.y+R*L.y,l.z=M*_.z+R*L.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let x=1;x<=t;x++)for(let _=1;_<=i;_++){const L=(i+1)*(x-1)+(_-1),C=(i+1)*x+(_-1),P=(i+1)*x+_,R=(i+1)*(x-1)+_;g.push(L,C,R),g.push(C,P,R)}}function y(){for(let x=0;x<=t;x++)for(let _=0;_<=i;_++)c.x=x/t,c.y=_/i,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new ol(new Kr[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class Ft extends Ks{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Xe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Xe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=fh,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Qs extends Ks{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ku,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Nf extends Ks{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const ea={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(this.files[s]=e)},get:function(s){if(this.enabled!==!1)return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};class Ff{constructor(e,t,n){const i=this;let r=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){const u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){const f=c[u],g=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null}}}const Of=new Ff;class er{constructor(e){this.manager=e!==void 0?e:Of,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}}er.DEFAULT_MATERIAL_NAME="__DEFAULT";const Rn={};class kf extends Error{constructor(e,t){super(e),this.response=t}}class Bf extends er{constructor(e){super(e)}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=ea.get(e);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Rn[e]!==void 0){Rn[e].push({onLoad:t,onProgress:n,onError:i});return}Rn[e]=[],Rn[e].push({onLoad:t,onProgress:n,onError:i});const a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const h=Rn[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,g=f!==0;let v=0;const m=new ReadableStream({start(p){y();function y(){u.read().then(({done:x,value:_})=>{if(x)p.close();else{v+=_.byteLength;const L=new ProgressEvent("progress",{lengthComputable:g,loaded:v,total:f});for(let C=0,P=h.length;C<P;C++){const R=h[C];R.onProgress&&R.onProgress(L)}p.enqueue(_),y()}},x=>{p.error(x)})}}});return new Response(m)}else throw new kf(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o===void 0)return c.text();{const u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(g=>f.decode(g))}}}).then(c=>{ea.add(e,c);const h=Rn[e];delete Rn[e];for(let u=0,d=h.length;u<d;u++){const f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{const h=Rn[e];if(h===void 0)throw this.manager.itemError(e),c;delete Rn[e];for(let u=0,d=h.length;u<d;u++){const f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}}class zf extends er{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=ea.get(e);if(a!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a;const o=Hs("img");function l(){h(),ea.add(e,this),t&&t(this),r.manager.itemEnd(e)}function c(u){h(),i&&i(u),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),r.manager.itemStart(e),o.src=e,o}}class Hf extends er{constructor(e){super(e)}load(e,t,n,i){const r=this,a=new bh,o=new Bf(this.manager);return o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(e,function(l){let c;try{c=r.parse(l)}catch(h){if(i!==void 0)i(h);else{console.error(h);return}}c.image!==void 0?a.image=c.image:c.data!==void 0&&(a.image.width=c.width,a.image.height=c.height,a.image.data=c.data),a.wrapS=c.wrapS!==void 0?c.wrapS:Ln,a.wrapT=c.wrapT!==void 0?c.wrapT:Ln,a.magFilter=c.magFilter!==void 0?c.magFilter:Ot,a.minFilter=c.minFilter!==void 0?c.minFilter:Ot,a.anisotropy=c.anisotropy!==void 0?c.anisotropy:1,c.colorSpace!==void 0&&(a.colorSpace=c.colorSpace),c.flipY!==void 0&&(a.flipY=c.flipY),c.format!==void 0&&(a.format=c.format),c.type!==void 0&&(a.type=c.type),c.mipmaps!==void 0&&(a.mipmaps=c.mipmaps,a.minFilter=jn),c.mipmapCount===1&&(a.minFilter=Ot),c.generateMipmaps!==void 0&&(a.generateMipmaps=c.generateMipmaps),a.needsUpdate=!0,t&&t(a,c)},n,i),a}}class Gf extends er{constructor(e){super(e)}load(e,t,n,i){const r=new xt,a=new zf(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}}class Uh extends At{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Xe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class Vf extends Uh{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Xe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Oa=new ot,Jl=new D,Kl=new D;class Wf{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new J(512,512),this.map=null,this.mapPass=null,this.matrix=new ot,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ko,this._frameExtents=new J(1,1),this._viewportCount=1,this._viewports=[new lt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Jl.setFromMatrixPosition(e.matrixWorld),t.position.copy(Jl),Kl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Kl),t.updateMatrixWorld(),Oa.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Oa),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Oa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class Nh extends Sh{constructor(e=-1,t=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=i+t,l=i-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Xf extends Wf{constructor(){super(new Nh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ql extends Uh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.shadow=new Xf}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class qf extends tn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}}const ec=new ot;class Yf{constructor(e,t,n=0,i=1/0){this.ray=new vh(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new jo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return ec.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ec),this}intersectObject(e,t=!0,n=[]){return Uo(e,this,n,t),n.sort(tc),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)Uo(e[i],this,n,t);return n.sort(tc),n}}function tc(s,e){return s.distance-e.distance}function Uo(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)Uo(r[a],e,t,!0)}}function nc(s,e,t,n){const i=Zf(n);switch(t){case ah:return s*e;case lh:return s*e;case ch:return s*e*2;case hh:return s*e/i.components*i.byteLength;case Wo:return s*e/i.components*i.byteLength;case uh:return s*e*2/i.components*i.byteLength;case Xo:return s*e*2/i.components*i.byteLength;case oh:return s*e*3/i.components*i.byteLength;case gn:return s*e*4/i.components*i.byteLength;case qo:return s*e*4/i.components*i.byteLength;case Br:case zr:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Hr:case Gr:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case ao:case lo:return Math.max(s,16)*Math.max(e,8)/4;case ro:case oo:return Math.max(s,8)*Math.max(e,8)/2;case co:case ho:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case uo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case fo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case po:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case mo:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case go:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case vo:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case _o:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case xo:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case yo:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Mo:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case So:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case wo:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case bo:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Eo:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case To:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Vr:case Ao:case Ro:return Math.ceil(s/4)*Math.ceil(e/4)*16;case dh:case Co:return Math.ceil(s/4)*Math.ceil(e/4)*8;case Po:case Lo:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Zf(s){switch(s){case kn:case ih:return{byteLength:1,components:1};case Bs:case sh:case Dn:return{byteLength:2,components:1};case Go:case Vo:return{byteLength:2,components:4};case Ei:case Ho:case an:return{byteLength:4,components:1};case rh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:zo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=zo);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Fh(){let s=null,e=!1,t=null,n=null;function i(r,a){t(r,a),n=s.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function $f(s){const e=new WeakMap;function t(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){const g=u[d],v=u[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++d,u[d]=v)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){const v=u[f];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(s.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var jf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Jf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Kf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Qf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ep=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,tp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,np=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,ip=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,sp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,rp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ap=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,op=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,cp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,hp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,up=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,dp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,fp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,pp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,mp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,gp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,vp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,_p=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,xp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,yp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Mp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Sp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,wp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,bp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ep=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Tp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ap=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Cp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Pp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Lp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Dp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ip=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Up=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Np=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Op=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,kp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Bp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,zp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Gp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Vp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Wp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Xp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Yp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Zp=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,$p=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,jp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Jp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Kp=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Qp=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,em=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,tm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,nm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,im=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,sm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,rm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,am=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,om=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,lm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,cm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,hm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,um=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,dm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,pm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,mm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,gm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,vm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,_m=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,xm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ym=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Mm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Sm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,wm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,bm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Em=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Tm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Am=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Rm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Cm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Pm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Lm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Dm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Im=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Um=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Nm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Fm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Om=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,km=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Bm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,zm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Hm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Gm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Vm=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Wm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Xm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,qm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ym=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Zm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const $m=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,jm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Km=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,tg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,ng=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ig=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,sg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,rg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ag=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,og=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,lg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,cg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,hg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ug=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,dg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,pg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,gg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,vg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_g=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,yg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,bg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Eg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ag=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Rg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Fe={alphahash_fragment:jf,alphahash_pars_fragment:Jf,alphamap_fragment:Kf,alphamap_pars_fragment:Qf,alphatest_fragment:ep,alphatest_pars_fragment:tp,aomap_fragment:np,aomap_pars_fragment:ip,batching_pars_vertex:sp,batching_vertex:rp,begin_vertex:ap,beginnormal_vertex:op,bsdfs:lp,iridescence_fragment:cp,bumpmap_pars_fragment:hp,clipping_planes_fragment:up,clipping_planes_pars_fragment:dp,clipping_planes_pars_vertex:fp,clipping_planes_vertex:pp,color_fragment:mp,color_pars_fragment:gp,color_pars_vertex:vp,color_vertex:_p,common:xp,cube_uv_reflection_fragment:yp,defaultnormal_vertex:Mp,displacementmap_pars_vertex:Sp,displacementmap_vertex:wp,emissivemap_fragment:bp,emissivemap_pars_fragment:Ep,colorspace_fragment:Tp,colorspace_pars_fragment:Ap,envmap_fragment:Rp,envmap_common_pars_fragment:Cp,envmap_pars_fragment:Pp,envmap_pars_vertex:Lp,envmap_physical_pars_fragment:Gp,envmap_vertex:Dp,fog_vertex:Ip,fog_pars_vertex:Up,fog_fragment:Np,fog_pars_fragment:Fp,gradientmap_pars_fragment:Op,lightmap_pars_fragment:kp,lights_lambert_fragment:Bp,lights_lambert_pars_fragment:zp,lights_pars_begin:Hp,lights_toon_fragment:Vp,lights_toon_pars_fragment:Wp,lights_phong_fragment:Xp,lights_phong_pars_fragment:qp,lights_physical_fragment:Yp,lights_physical_pars_fragment:Zp,lights_fragment_begin:$p,lights_fragment_maps:jp,lights_fragment_end:Jp,logdepthbuf_fragment:Kp,logdepthbuf_pars_fragment:Qp,logdepthbuf_pars_vertex:em,logdepthbuf_vertex:tm,map_fragment:nm,map_pars_fragment:im,map_particle_fragment:sm,map_particle_pars_fragment:rm,metalnessmap_fragment:am,metalnessmap_pars_fragment:om,morphinstance_vertex:lm,morphcolor_vertex:cm,morphnormal_vertex:hm,morphtarget_pars_vertex:um,morphtarget_vertex:dm,normal_fragment_begin:fm,normal_fragment_maps:pm,normal_pars_fragment:mm,normal_pars_vertex:gm,normal_vertex:vm,normalmap_pars_fragment:_m,clearcoat_normal_fragment_begin:xm,clearcoat_normal_fragment_maps:ym,clearcoat_pars_fragment:Mm,iridescence_pars_fragment:Sm,opaque_fragment:wm,packing:bm,premultiplied_alpha_fragment:Em,project_vertex:Tm,dithering_fragment:Am,dithering_pars_fragment:Rm,roughnessmap_fragment:Cm,roughnessmap_pars_fragment:Pm,shadowmap_pars_fragment:Lm,shadowmap_pars_vertex:Dm,shadowmap_vertex:Im,shadowmask_pars_fragment:Um,skinbase_vertex:Nm,skinning_pars_vertex:Fm,skinning_vertex:Om,skinnormal_vertex:km,specularmap_fragment:Bm,specularmap_pars_fragment:zm,tonemapping_fragment:Hm,tonemapping_pars_fragment:Gm,transmission_fragment:Vm,transmission_pars_fragment:Wm,uv_pars_fragment:Xm,uv_pars_vertex:qm,uv_vertex:Ym,worldpos_vertex:Zm,background_vert:$m,background_frag:jm,backgroundCube_vert:Jm,backgroundCube_frag:Km,cube_vert:Qm,cube_frag:eg,depth_vert:tg,depth_frag:ng,distanceRGBA_vert:ig,distanceRGBA_frag:sg,equirect_vert:rg,equirect_frag:ag,linedashed_vert:og,linedashed_frag:lg,meshbasic_vert:cg,meshbasic_frag:hg,meshlambert_vert:ug,meshlambert_frag:dg,meshmatcap_vert:fg,meshmatcap_frag:pg,meshnormal_vert:mg,meshnormal_frag:gg,meshphong_vert:vg,meshphong_frag:_g,meshphysical_vert:xg,meshphysical_frag:yg,meshtoon_vert:Mg,meshtoon_frag:Sg,points_vert:wg,points_frag:bg,shadow_vert:Eg,shadow_frag:Tg,sprite_vert:Ag,sprite_frag:Rg},ce={common:{diffuse:{value:new Xe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ke}},envmap:{envMap:{value:null},envMapRotation:{value:new ke},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ke},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Xe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Xe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0},uvTransform:{value:new ke}},sprite:{diffuse:{value:new Xe(16777215)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}}},xn={basic:{uniforms:Nt([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.fog]),vertexShader:Fe.meshbasic_vert,fragmentShader:Fe.meshbasic_frag},lambert:{uniforms:Nt([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,ce.lights,{emissive:{value:new Xe(0)}}]),vertexShader:Fe.meshlambert_vert,fragmentShader:Fe.meshlambert_frag},phong:{uniforms:Nt([ce.common,ce.specularmap,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,ce.lights,{emissive:{value:new Xe(0)},specular:{value:new Xe(1118481)},shininess:{value:30}}]),vertexShader:Fe.meshphong_vert,fragmentShader:Fe.meshphong_frag},standard:{uniforms:Nt([ce.common,ce.envmap,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.roughnessmap,ce.metalnessmap,ce.fog,ce.lights,{emissive:{value:new Xe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Fe.meshphysical_vert,fragmentShader:Fe.meshphysical_frag},toon:{uniforms:Nt([ce.common,ce.aomap,ce.lightmap,ce.emissivemap,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.gradientmap,ce.fog,ce.lights,{emissive:{value:new Xe(0)}}]),vertexShader:Fe.meshtoon_vert,fragmentShader:Fe.meshtoon_frag},matcap:{uniforms:Nt([ce.common,ce.bumpmap,ce.normalmap,ce.displacementmap,ce.fog,{matcap:{value:null}}]),vertexShader:Fe.meshmatcap_vert,fragmentShader:Fe.meshmatcap_frag},points:{uniforms:Nt([ce.points,ce.fog]),vertexShader:Fe.points_vert,fragmentShader:Fe.points_frag},dashed:{uniforms:Nt([ce.common,ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Fe.linedashed_vert,fragmentShader:Fe.linedashed_frag},depth:{uniforms:Nt([ce.common,ce.displacementmap]),vertexShader:Fe.depth_vert,fragmentShader:Fe.depth_frag},normal:{uniforms:Nt([ce.common,ce.bumpmap,ce.normalmap,ce.displacementmap,{opacity:{value:1}}]),vertexShader:Fe.meshnormal_vert,fragmentShader:Fe.meshnormal_frag},sprite:{uniforms:Nt([ce.sprite,ce.fog]),vertexShader:Fe.sprite_vert,fragmentShader:Fe.sprite_frag},background:{uniforms:{uvTransform:{value:new ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Fe.background_vert,fragmentShader:Fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ke}},vertexShader:Fe.backgroundCube_vert,fragmentShader:Fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Fe.cube_vert,fragmentShader:Fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Fe.equirect_vert,fragmentShader:Fe.equirect_frag},distanceRGBA:{uniforms:Nt([ce.common,ce.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Fe.distanceRGBA_vert,fragmentShader:Fe.distanceRGBA_frag},shadow:{uniforms:Nt([ce.lights,ce.fog,{color:{value:new Xe(0)},opacity:{value:1}}]),vertexShader:Fe.shadow_vert,fragmentShader:Fe.shadow_frag}};xn.physical={uniforms:Nt([xn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ke},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ke},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ke},sheen:{value:0},sheenColor:{value:new Xe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ke},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ke},attenuationDistance:{value:0},attenuationColor:{value:new Xe(0)},specularColor:{value:new Xe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ke},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ke}}]),vertexShader:Fe.meshphysical_vert,fragmentShader:Fe.meshphysical_frag};const Ar={r:0,b:0,g:0},pi=new vn,Cg=new ot;function Pg(s,e,t,n,i,r,a){const o=new Xe(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(x){let _=x.isScene===!0?x.background:null;return _&&_.isTexture&&(_=(x.backgroundBlurriness>0?t:e).get(_)),_}function v(x){let _=!1;const L=g(x);L===null?p(o,l):L&&L.isColor&&(p(L,1),_=!0);const C=s.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,a):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(x,_){const L=g(_);L&&(L.isCubeTexture||L.mapping===ra)?(h===void 0&&(h=new Be(new Li(1,1,1),new ai({name:"BackgroundCubeMaterial",uniforms:ds(xn.backgroundCube.uniforms),vertexShader:xn.backgroundCube.vertexShader,fragmentShader:xn.backgroundCube.fragmentShader,side:Bt,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,P,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),pi.copy(_.backgroundRotation),pi.x*=-1,pi.y*=-1,pi.z*=-1,L.isCubeTexture&&L.isRenderTargetTexture===!1&&(pi.y*=-1,pi.z*=-1),h.material.uniforms.envMap.value=L,h.material.uniforms.flipEnvMap.value=L.isCubeTexture&&L.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Cg.makeRotationFromEuler(pi)),h.material.toneMapped=je.getTransfer(L.colorSpace)!==nt,(u!==L||d!==L.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,u=L,d=L.version,f=s.toneMapping),h.layers.enableAll(),x.unshift(h,h.geometry,h.material,0,0,null)):L&&L.isTexture&&(c===void 0&&(c=new Be(new Dt(2,2),new ai({name:"BackgroundMaterial",uniforms:ds(xn.background.uniforms),vertexShader:xn.background.vertexShader,fragmentShader:xn.background.fragmentShader,side:si,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=L,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=je.getTransfer(L.colorSpace)!==nt,L.matrixAutoUpdate===!0&&L.updateMatrix(),c.material.uniforms.uvTransform.value.copy(L.matrix),(u!==L||d!==L.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,u=L,d=L.version,f=s.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function p(x,_){x.getRGB(Ar,Mh(s)),n.buffers.color.setClear(Ar.r,Ar.g,Ar.b,_,a)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,_=1){o.set(x),l=_,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,p(o,l)},render:v,addToRenderList:m,dispose:y}}function Lg(s,e){const t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null);let r=i,a=!1;function o(S,b,I,U,k){let H=!1;const B=u(U,I,b);r!==B&&(r=B,c(r.object)),H=f(S,U,I,k),H&&g(S,U,I,k),k!==null&&e.update(k,s.ELEMENT_ARRAY_BUFFER),(H||a)&&(a=!1,_(S,b,I,U),k!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function l(){return s.createVertexArray()}function c(S){return s.bindVertexArray(S)}function h(S){return s.deleteVertexArray(S)}function u(S,b,I){const U=I.wireframe===!0;let k=n[S.id];k===void 0&&(k={},n[S.id]=k);let H=k[b.id];H===void 0&&(H={},k[b.id]=H);let B=H[U];return B===void 0&&(B=d(l()),H[U]=B),B}function d(S){const b=[],I=[],U=[];for(let k=0;k<t;k++)b[k]=0,I[k]=0,U[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:I,attributeDivisors:U,object:S,attributes:{},index:null}}function f(S,b,I,U){const k=r.attributes,H=b.attributes;let B=0;const q=I.getAttributes();for(const W in q)if(q[W].location>=0){const le=k[W];let xe=H[W];if(xe===void 0&&(W==="instanceMatrix"&&S.instanceMatrix&&(xe=S.instanceMatrix),W==="instanceColor"&&S.instanceColor&&(xe=S.instanceColor)),le===void 0||le.attribute!==xe||xe&&le.data!==xe.data)return!0;B++}return r.attributesNum!==B||r.index!==U}function g(S,b,I,U){const k={},H=b.attributes;let B=0;const q=I.getAttributes();for(const W in q)if(q[W].location>=0){let le=H[W];le===void 0&&(W==="instanceMatrix"&&S.instanceMatrix&&(le=S.instanceMatrix),W==="instanceColor"&&S.instanceColor&&(le=S.instanceColor));const xe={};xe.attribute=le,le&&le.data&&(xe.data=le.data),k[W]=xe,B++}r.attributes=k,r.attributesNum=B,r.index=U}function v(){const S=r.newAttributes;for(let b=0,I=S.length;b<I;b++)S[b]=0}function m(S){p(S,0)}function p(S,b){const I=r.newAttributes,U=r.enabledAttributes,k=r.attributeDivisors;I[S]=1,U[S]===0&&(s.enableVertexAttribArray(S),U[S]=1),k[S]!==b&&(s.vertexAttribDivisor(S,b),k[S]=b)}function y(){const S=r.newAttributes,b=r.enabledAttributes;for(let I=0,U=b.length;I<U;I++)b[I]!==S[I]&&(s.disableVertexAttribArray(I),b[I]=0)}function x(S,b,I,U,k,H,B){B===!0?s.vertexAttribIPointer(S,b,I,k,H):s.vertexAttribPointer(S,b,I,U,k,H)}function _(S,b,I,U){v();const k=U.attributes,H=I.getAttributes(),B=b.defaultAttributeValues;for(const q in H){const W=H[q];if(W.location>=0){let re=k[q];if(re===void 0&&(q==="instanceMatrix"&&S.instanceMatrix&&(re=S.instanceMatrix),q==="instanceColor"&&S.instanceColor&&(re=S.instanceColor)),re!==void 0){const le=re.normalized,xe=re.itemSize,Re=e.get(re);if(Re===void 0)continue;const ze=Re.buffer,Y=Re.type,ae=Re.bytesPerElement,we=Y===s.INT||Y===s.UNSIGNED_INT||re.gpuType===Ho;if(re.isInterleavedBufferAttribute){const oe=re.data,Ae=oe.stride,Ye=re.offset;if(oe.isInstancedInterleavedBuffer){for(let Te=0;Te<W.locationSize;Te++)p(W.location+Te,oe.meshPerAttribute);S.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let Te=0;Te<W.locationSize;Te++)m(W.location+Te);s.bindBuffer(s.ARRAY_BUFFER,ze);for(let Te=0;Te<W.locationSize;Te++)x(W.location+Te,xe/W.locationSize,Y,le,Ae*ae,(Ye+xe/W.locationSize*Te)*ae,we)}else{if(re.isInstancedBufferAttribute){for(let oe=0;oe<W.locationSize;oe++)p(W.location+oe,re.meshPerAttribute);S.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let oe=0;oe<W.locationSize;oe++)m(W.location+oe);s.bindBuffer(s.ARRAY_BUFFER,ze);for(let oe=0;oe<W.locationSize;oe++)x(W.location+oe,xe/W.locationSize,Y,le,xe*ae,xe/W.locationSize*oe*ae,we)}}else if(B!==void 0){const le=B[q];if(le!==void 0)switch(le.length){case 2:s.vertexAttrib2fv(W.location,le);break;case 3:s.vertexAttrib3fv(W.location,le);break;case 4:s.vertexAttrib4fv(W.location,le);break;default:s.vertexAttrib1fv(W.location,le)}}}}y()}function L(){R();for(const S in n){const b=n[S];for(const I in b){const U=b[I];for(const k in U)h(U[k].object),delete U[k];delete b[I]}delete n[S]}}function C(S){if(n[S.id]===void 0)return;const b=n[S.id];for(const I in b){const U=b[I];for(const k in U)h(U[k].object),delete U[k];delete b[I]}delete n[S.id]}function P(S){for(const b in n){const I=n[b];if(I[S.id]===void 0)continue;const U=I[S.id];for(const k in U)h(U[k].object),delete U[k];delete I[S.id]}}function R(){M(),a=!0,r!==i&&(r=i,c(r.object))}function M(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:R,resetDefaultState:M,dispose:L,releaseStatesOfGeometry:C,releaseStatesOfProgram:P,initAttributes:v,enableAttribute:m,disableUnusedAttributes:y}}function Dg(s,e,t){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];t.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)a(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*d[v];t.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Ig(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const P=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(P){return!(P!==gn&&n.convert(P)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(P){const R=P===Dn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==kn&&n.convert(P)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==an&&!R)}function l(P){if(P==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),x=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),L=g>0,C=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:x,maxFragmentUniforms:_,vertexTextures:L,maxSamples:C}}function Ug(s){const e=this;let t=null,n=0,i=!1,r=!1;const a=new Yn,o=new ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,p=s.get(u);if(!i||g===null||g.length===0||r&&!m)r?h(null):c();else{const y=r?0:n,x=y*4;let _=p.clippingState||null;l.value=_,_=h(g,d,x,f);for(let L=0;L!==x;++L)_[L]=t[L];p.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,g){const v=u!==null?u.length:0;let m=null;if(v!==0){if(m=l.value,g!==!0||m===null){const p=f+v*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,_=f;x!==v;++x,_+=4)a.copy(u[x]).applyMatrix4(y,o),a.normal.toArray(m,_),m[_+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}function Ng(s){let e=new WeakMap;function t(a,o){return o===Zr?a.mapping=ls:o===so&&(a.mapping=cs),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===Zr||o===so)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Kd(l.height);return c.fromEquirectangularTexture(s,a),e.set(a,c),a.addEventListener("dispose",i),t(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const es=4,ic=[.125,.215,.35,.446,.526,.582],Si=20,ka=new Nh,sc=new Xe;let Ba=null,za=0,Ha=0,Ga=!1;const yi=(1+Math.sqrt(5))/2,Zi=1/yi,rc=[new D(-yi,Zi,0),new D(yi,Zi,0),new D(-Zi,0,yi),new D(Zi,0,yi),new D(0,yi,-Zi),new D(0,yi,Zi),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],Fg=new D;class No{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100,r={}){const{size:a=256,position:o=Fg}=r;Ba=this._renderer.getRenderTarget(),za=this._renderer.getActiveCubeFace(),Ha=this._renderer.getActiveMipmapLevel(),Ga=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,i,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=lc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=oc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ba,za,Ha),this._renderer.xr.enabled=Ga,e.scissorTest=!1,Rr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ls||e.mapping===cs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ba=this._renderer.getRenderTarget(),za=this._renderer.getActiveCubeFace(),Ha=this._renderer.getActiveMipmapLevel(),Ga=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Ot,minFilter:Ot,generateMipmaps:!1,type:Dn,format:gn,colorSpace:Ti,depthBuffer:!1},i=ac(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ac(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Og(r)),this._blurMaterial=kg(r,e,t)}return i}_compileMaterial(e){const t=new Be(this._lodPlanes[0],e);this._renderer.compile(t,ka)}_sceneToCubeUV(e,t,n,i,r){const l=new tn(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(sc),u.toneMapping=ni,u.autoClear=!1;const g=new fn({name:"PMREM.Background",side:Bt,depthWrite:!1,depthTest:!1}),v=new Be(new Li,g);let m=!1;const p=e.background;p?p.isColor&&(g.color.copy(p),e.background=null,m=!0):(g.color.copy(sc),m=!0);for(let y=0;y<6;y++){const x=y%3;x===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):x===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));const _=this._cubeSize;Rr(i,x*_,y>2?_:0,_,_),u.setRenderTarget(i),m&&u.render(v,l),u.render(e,l)}v.geometry.dispose(),v.material.dispose(),u.toneMapping=f,u.autoClear=d,e.background=p}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===ls||e.mapping===cs;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=lc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=oc());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new Be(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;Rr(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,ka)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=rc[(i-r-1)%rc.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",r),this._halfBlur(a,e,n,n,i,"longitudinal",r)}_halfBlur(e,t,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new Be(this._lodPlanes[i],c),d=c.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Si-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):Si;m>Si&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Si}`);const p=[];let y=0;for(let P=0;P<Si;++P){const R=P/v,M=Math.exp(-R*R/2);p.push(M),P===0?y+=M:P<m&&(y+=2*M)}for(let P=0;P<p.length;P++)p[P]=p[P]/y;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:x}=this;d.dTheta.value=g,d.mipInt.value=x-n;const _=this._sizeLods[i],L=3*_*(i>x-es?i-x+es:0),C=4*(this._cubeSize-_);Rr(t,L,C,3*_,2*_),l.setRenderTarget(t),l.render(u,ka)}}function Og(s){const e=[],t=[],n=[];let i=s;const r=s-es+1+ic.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);t.push(o);let l=1/o;a>s-es?l=ic[a-s+es-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,v=3,m=2,p=1,y=new Float32Array(v*g*f),x=new Float32Array(m*g*f),_=new Float32Array(p*g*f);for(let C=0;C<f;C++){const P=C%3*2/3-1,R=C>2?0:-1,M=[P,R,0,P+2/3,R,0,P+2/3,R+1,0,P,R,0,P+2/3,R+1,0,P,R+1,0];y.set(M,v*g*C),x.set(d,m*g*C);const S=[C,C,C,C,C,C];_.set(S,p*g*C)}const L=new Et;L.setAttribute("position",new ft(y,v)),L.setAttribute("uv",new ft(x,m)),L.setAttribute("faceIndex",new ft(_,p)),e.push(L),i>es&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function ac(s,e,t){const n=new Ai(s,e,t);return n.texture.mapping=ra,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Rr(s,e,t,n,i){s.viewport.set(e,t,n,i),s.scissor.set(e,t,n,i)}function kg(s,e,t){const n=new Float32Array(Si),i=new D(0,1,0);return new ai({name:"SphericalGaussianBlur",defines:{n:Si,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:ll(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ti,depthTest:!1,depthWrite:!1})}function oc(){return new ai({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ll(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ti,depthTest:!1,depthWrite:!1})}function lc(){return new ai({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ll(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ti,depthTest:!1,depthWrite:!1})}function ll(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Bg(s){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===Zr||l===so,h=l===ls||l===cs;if(c||h){let u=e.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new No(s)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&i(f)?(t===null&&(t=new No(s)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function zg(s){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&xi("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Hg(s,e,t,n){const i={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&e.remove(d.index);for(const g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",a),delete i[d.id];const f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return i[d.id]===!0||(d.addEventListener("dispose",a),i[d.id]=!0,t.memory.geometries++),d}function l(u){const d=u.attributes;for(const f in d)e.update(d[f],s.ARRAY_BUFFER)}function c(u){const d=[],f=u.index,g=u.attributes.position;let v=0;if(f!==null){const y=f.array;v=f.version;for(let x=0,_=y.length;x<_;x+=3){const L=y[x+0],C=y[x+1],P=y[x+2];d.push(L,C,C,P,P,L)}}else if(g!==void 0){const y=g.array;v=g.version;for(let x=0,_=y.length/3-1;x<_;x+=3){const L=x+0,C=x+1,P=x+2;d.push(L,C,C,P,P,L)}}else return;const m=new(mh(d)?yh:xh)(d,1);m.version=v;const p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Gg(s,e,t){let n;function i(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){s.drawElements(n,f,r,d*a),t.update(f,n,1)}function c(d,f,g){g!==0&&(s.drawElementsInstanced(n,f,r,d*a,g),t.update(f,n,g))}function h(d,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];t.update(m,n,1)}function u(d,f,g,v){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/a,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,v,0,g);let p=0;for(let y=0;y<g;y++)p+=f[y]*v[y];t.update(p,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Vg(s){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=o*(r/3);break;case s.LINES:t.lines+=o*(r/2);break;case s.LINE_STRIP:t.lines+=o*(r-1);break;case s.LINE_LOOP:t.lines+=o*r;break;case s.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Wg(s,e,t){const n=new WeakMap,i=new lt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let S=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",S)};var f=S;d!==void 0&&d.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],y=o.morphAttributes.normal||[],x=o.morphAttributes.color||[];let _=0;g===!0&&(_=1),v===!0&&(_=2),m===!0&&(_=3);let L=o.attributes.position.count*_,C=1;L>e.maxTextureSize&&(C=Math.ceil(L/e.maxTextureSize),L=e.maxTextureSize);const P=new Float32Array(L*C*4*u),R=new gh(P,L,C,u);R.type=an,R.needsUpdate=!0;const M=_*4;for(let b=0;b<u;b++){const I=p[b],U=y[b],k=x[b],H=L*C*4*b;for(let B=0;B<I.count;B++){const q=B*M;g===!0&&(i.fromBufferAttribute(I,B),P[H+q+0]=i.x,P[H+q+1]=i.y,P[H+q+2]=i.z,P[H+q+3]=0),v===!0&&(i.fromBufferAttribute(U,B),P[H+q+4]=i.x,P[H+q+5]=i.y,P[H+q+6]=i.z,P[H+q+7]=0),m===!0&&(i.fromBufferAttribute(k,B),P[H+q+8]=i.x,P[H+q+9]=i.y,P[H+q+10]=i.z,P[H+q+11]=k.itemSize===4?i.w:1)}}d={count:u,texture:R,size:new J(L,C)},n.set(o,d),o.addEventListener("dispose",S)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,t);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Xg(s,e,t,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=e.get(l,h);if(i.get(u)!==c&&(e.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(t.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}const Oh=new xt,cc=new Eh(1,1),kh=new gh,Bh=new Dd,zh=new wh,hc=[],uc=[],dc=new Float32Array(16),fc=new Float32Array(9),pc=new Float32Array(4);function gs(s,e,t){const n=s[0];if(n<=0||n>0)return s;const i=e*t;let r=hc[i];if(r===void 0&&(r=new Float32Array(i),hc[i]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,s[a].toArray(r,o)}return r}function yt(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function Mt(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function oa(s,e){let t=uc[e];t===void 0&&(t=new Int32Array(e),uc[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function qg(s,e){const t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function Yg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;s.uniform2fv(this.addr,e),Mt(t,e)}}function Zg(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(yt(t,e))return;s.uniform3fv(this.addr,e),Mt(t,e)}}function $g(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;s.uniform4fv(this.addr,e),Mt(t,e)}}function jg(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Mt(t,e)}else{if(yt(t,n))return;pc.set(n),s.uniformMatrix2fv(this.addr,!1,pc),Mt(t,n)}}function Jg(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Mt(t,e)}else{if(yt(t,n))return;fc.set(n),s.uniformMatrix3fv(this.addr,!1,fc),Mt(t,n)}}function Kg(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(yt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Mt(t,e)}else{if(yt(t,n))return;dc.set(n),s.uniformMatrix4fv(this.addr,!1,dc),Mt(t,n)}}function Qg(s,e){const t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function e0(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;s.uniform2iv(this.addr,e),Mt(t,e)}}function t0(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;s.uniform3iv(this.addr,e),Mt(t,e)}}function n0(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;s.uniform4iv(this.addr,e),Mt(t,e)}}function i0(s,e){const t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function s0(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yt(t,e))return;s.uniform2uiv(this.addr,e),Mt(t,e)}}function r0(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yt(t,e))return;s.uniform3uiv(this.addr,e),Mt(t,e)}}function a0(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yt(t,e))return;s.uniform4uiv(this.addr,e),Mt(t,e)}}function o0(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(cc.compareFunction=ph,r=cc):r=Oh,t.setTexture2D(e||r,i)}function l0(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Bh,i)}function c0(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||zh,i)}function h0(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||kh,i)}function u0(s){switch(s){case 5126:return qg;case 35664:return Yg;case 35665:return Zg;case 35666:return $g;case 35674:return jg;case 35675:return Jg;case 35676:return Kg;case 5124:case 35670:return Qg;case 35667:case 35671:return e0;case 35668:case 35672:return t0;case 35669:case 35673:return n0;case 5125:return i0;case 36294:return s0;case 36295:return r0;case 36296:return a0;case 35678:case 36198:case 36298:case 36306:case 35682:return o0;case 35679:case 36299:case 36307:return l0;case 35680:case 36300:case 36308:case 36293:return c0;case 36289:case 36303:case 36311:case 36292:return h0}}function d0(s,e){s.uniform1fv(this.addr,e)}function f0(s,e){const t=gs(e,this.size,2);s.uniform2fv(this.addr,t)}function p0(s,e){const t=gs(e,this.size,3);s.uniform3fv(this.addr,t)}function m0(s,e){const t=gs(e,this.size,4);s.uniform4fv(this.addr,t)}function g0(s,e){const t=gs(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function v0(s,e){const t=gs(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function _0(s,e){const t=gs(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function x0(s,e){s.uniform1iv(this.addr,e)}function y0(s,e){s.uniform2iv(this.addr,e)}function M0(s,e){s.uniform3iv(this.addr,e)}function S0(s,e){s.uniform4iv(this.addr,e)}function w0(s,e){s.uniform1uiv(this.addr,e)}function b0(s,e){s.uniform2uiv(this.addr,e)}function E0(s,e){s.uniform3uiv(this.addr,e)}function T0(s,e){s.uniform4uiv(this.addr,e)}function A0(s,e,t){const n=this.cache,i=e.length,r=oa(t,i);yt(n,r)||(s.uniform1iv(this.addr,r),Mt(n,r));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||Oh,r[a])}function R0(s,e,t){const n=this.cache,i=e.length,r=oa(t,i);yt(n,r)||(s.uniform1iv(this.addr,r),Mt(n,r));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||Bh,r[a])}function C0(s,e,t){const n=this.cache,i=e.length,r=oa(t,i);yt(n,r)||(s.uniform1iv(this.addr,r),Mt(n,r));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||zh,r[a])}function P0(s,e,t){const n=this.cache,i=e.length,r=oa(t,i);yt(n,r)||(s.uniform1iv(this.addr,r),Mt(n,r));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||kh,r[a])}function L0(s){switch(s){case 5126:return d0;case 35664:return f0;case 35665:return p0;case 35666:return m0;case 35674:return g0;case 35675:return v0;case 35676:return _0;case 5124:case 35670:return x0;case 35667:case 35671:return y0;case 35668:case 35672:return M0;case 35669:case 35673:return S0;case 5125:return w0;case 36294:return b0;case 36295:return E0;case 36296:return T0;case 35678:case 36198:case 36298:case 36306:case 35682:return A0;case 35679:case 36299:case 36307:return R0;case 35680:case 36300:case 36308:case 36293:return C0;case 36289:case 36303:case 36311:case 36292:return P0}}class D0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=u0(t.type)}}class I0{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=L0(t.type)}}class U0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(e,t[o.id],n)}}}const Va=/(\w+)(\])?(\[|\.)?/g;function mc(s,e){s.seq.push(e),s.map[e.id]=e}function N0(s,e,t){const n=s.name,i=n.length;for(Va.lastIndex=0;;){const r=Va.exec(n),a=Va.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){mc(t,c===void 0?new D0(o,s,e):new I0(o,s,e));break}else{let u=t.map[o];u===void 0&&(u=new U0(o),mc(t,u)),t=u}}}class Wr{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=e.getActiveUniform(t,i),a=e.getUniformLocation(t,r.name);N0(r,a,this)}}setValue(e,t,n,i){const r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,r=e.length;i!==r;++i){const a=e[i];a.id in t&&n.push(a)}return n}}function gc(s,e,t){const n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}const F0=37297;let O0=0;function k0(s,e){const t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const vc=new ke;function B0(s){je._getMatrix(vc,je.workingColorSpace,s);const e=`mat3( ${vc.elements.map(t=>t.toFixed(4))} )`;switch(je.getTransfer(s)){case jr:return[e,"LinearTransferOETF"];case nt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function _c(s,e,t){const n=s.getShaderParameter(e,s.COMPILE_STATUS),i=s.getShaderInfoLog(e).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+i+`

`+k0(s.getShaderSource(e),a)}else return i}function z0(s,e){const t=B0(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function H0(s,e){let t;switch(e){case Xu:t="Linear";break;case qu:t="Reinhard";break;case Yu:t="Cineon";break;case Zu:t="ACESFilmic";break;case ju:t="AgX";break;case th:t="Neutral";break;case $u:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Cr=new D;function G0(){je.getLuminanceCoefficients(Cr);const s=Cr.x.toFixed(4),e=Cr.y.toFixed(4),t=Cr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function V0(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ls).join(`
`)}function W0(s){const e=[];for(const t in s){const n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function X0(s,e){const t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(e,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:o}}return t}function Ls(s){return s!==""}function xc(s,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function yc(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const q0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fo(s){return s.replace(q0,Z0)}const Y0=new Map;function Z0(s,e){let t=Fe[e];if(t===void 0){const n=Y0.get(e);if(n!==void 0)t=Fe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Fo(t)}const $0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Mc(s){return s.replace($0,j0)}function j0(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Sc(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function J0(s){let e="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Qc?e="SHADOWMAP_TYPE_PCF":s.shadowMapType===bu?e="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Cn&&(e="SHADOWMAP_TYPE_VSM"),e}function K0(s){let e="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case ls:case cs:e="ENVMAP_TYPE_CUBE";break;case ra:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Q0(s){let e="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case cs:e="ENVMAP_MODE_REFRACTION";break}return e}function ev(s){let e="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case eh:e="ENVMAP_BLENDING_MULTIPLY";break;case Vu:e="ENVMAP_BLENDING_MIX";break;case Wu:e="ENVMAP_BLENDING_ADD";break}return e}function tv(s){const e=s.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function nv(s,e,t,n){const i=s.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=J0(t),c=K0(t),h=Q0(t),u=ev(t),d=tv(t),f=V0(t),g=W0(r),v=i.createProgram();let m,p,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ls).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ls).join(`
`),p.length>0&&(p+=`
`)):(m=[Sc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ls).join(`
`),p=[Sc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ni?"#define TONE_MAPPING":"",t.toneMapping!==ni?Fe.tonemapping_pars_fragment:"",t.toneMapping!==ni?H0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Fe.colorspace_pars_fragment,z0("linearToOutputTexel",t.outputColorSpace),G0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ls).join(`
`)),a=Fo(a),a=xc(a,t),a=yc(a,t),o=Fo(o),o=xc(o,t),o=yc(o,t),a=Mc(a),o=Mc(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===Rl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Rl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const x=y+m+a,_=y+p+o,L=gc(i,i.VERTEX_SHADER,x),C=gc(i,i.FRAGMENT_SHADER,_);i.attachShader(v,L),i.attachShader(v,C),t.index0AttributeName!==void 0?i.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function P(b){if(s.debug.checkShaderErrors){const I=i.getProgramInfoLog(v).trim(),U=i.getShaderInfoLog(L).trim(),k=i.getShaderInfoLog(C).trim();let H=!0,B=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(H=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,L,C);else{const q=_c(i,L,"vertex"),W=_c(i,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+b.name+`
Material Type: `+b.type+`

Program Info Log: `+I+`
`+q+`
`+W)}else I!==""?console.warn("THREE.WebGLProgram: Program Info Log:",I):(U===""||k==="")&&(B=!1);B&&(b.diagnostics={runnable:H,programLog:I,vertexShader:{log:U,prefix:m},fragmentShader:{log:k,prefix:p}})}i.deleteShader(L),i.deleteShader(C),R=new Wr(i,v),M=X0(i,v)}let R;this.getUniforms=function(){return R===void 0&&P(this),R};let M;this.getAttributes=function(){return M===void 0&&P(this),M};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=i.getProgramParameter(v,F0)),S},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=O0++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=L,this.fragmentShader=C,this}let iv=0;class sv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new rv(e),t.set(e,n)),n}}class rv{constructor(e){this.id=iv++,this.code=e,this.usedTimes=0}}function av(s,e,t,n,i,r,a){const o=new jo,l=new sv,c=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,S,b,I,U){const k=I.fog,H=U.geometry,B=M.isMeshStandardMaterial?I.environment:null,q=(M.isMeshStandardMaterial?t:e).get(M.envMap||B),W=q&&q.mapping===ra?q.image.height:null,re=g[M.type];M.precision!==null&&(f=i.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));const le=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,xe=le!==void 0?le.length:0;let Re=0;H.morphAttributes.position!==void 0&&(Re=1),H.morphAttributes.normal!==void 0&&(Re=2),H.morphAttributes.color!==void 0&&(Re=3);let ze,Y,ae,we;if(re){const tt=xn[re];ze=tt.vertexShader,Y=tt.fragmentShader}else ze=M.vertexShader,Y=M.fragmentShader,l.update(M),ae=l.getVertexShaderID(M),we=l.getFragmentShaderID(M);const oe=s.getRenderTarget(),Ae=s.state.buffers.depth.getReversed(),Ye=U.isInstancedMesh===!0,Te=U.isBatchedMesh===!0,Je=!!M.map,ee=!!M.matcap,Q=!!q,A=!!M.aoMap,Ee=!!M.lightMap,te=!!M.bumpMap,ve=!!M.normalMap,se=!!M.displacementMap,Le=!!M.emissiveMap,fe=!!M.metalnessMap,T=!!M.roughnessMap,w=M.anisotropy>0,z=M.clearcoat>0,Z=M.dispersion>0,K=M.iridescence>0,$=M.sheen>0,be=M.transmission>0,he=w&&!!M.anisotropyMap,ge=z&&!!M.clearcoatMap,We=z&&!!M.clearcoatNormalMap,ie=z&&!!M.clearcoatRoughnessMap,ye=K&&!!M.iridescenceMap,De=K&&!!M.iridescenceThicknessMap,Ie=$&&!!M.sheenColorMap,Me=$&&!!M.sheenRoughnessMap,qe=!!M.specularMap,He=!!M.specularColorMap,st=!!M.specularIntensityMap,N=be&&!!M.transmissionMap,ue=be&&!!M.thicknessMap,X=!!M.gradientMap,j=!!M.alphaMap,me=M.alphaTest>0,pe=!!M.alphaHash,Oe=!!M.extensions;let ut=ni;M.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(ut=s.toneMapping);const Rt={shaderID:re,shaderType:M.type,shaderName:M.name,vertexShader:ze,fragmentShader:Y,defines:M.defines,customVertexShaderID:ae,customFragmentShaderID:we,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:Te,batchingColor:Te&&U._colorsTexture!==null,instancing:Ye,instancingColor:Ye&&U.instanceColor!==null,instancingMorph:Ye&&U.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:oe===null?s.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:Ti,alphaToCoverage:!!M.alphaToCoverage,map:Je,matcap:ee,envMap:Q,envMapMode:Q&&q.mapping,envMapCubeUVHeight:W,aoMap:A,lightMap:Ee,bumpMap:te,normalMap:ve,displacementMap:d&&se,emissiveMap:Le,normalMapObjectSpace:ve&&M.normalMapType===Qu,normalMapTangentSpace:ve&&M.normalMapType===fh,metalnessMap:fe,roughnessMap:T,anisotropy:w,anisotropyMap:he,clearcoat:z,clearcoatMap:ge,clearcoatNormalMap:We,clearcoatRoughnessMap:ie,dispersion:Z,iridescence:K,iridescenceMap:ye,iridescenceThicknessMap:De,sheen:$,sheenColorMap:Ie,sheenRoughnessMap:Me,specularMap:qe,specularColorMap:He,specularIntensityMap:st,transmission:be,transmissionMap:N,thicknessMap:ue,gradientMap:X,opaque:M.transparent===!1&&M.blending===ns&&M.alphaToCoverage===!1,alphaMap:j,alphaTest:me,alphaHash:pe,combine:M.combine,mapUv:Je&&v(M.map.channel),aoMapUv:A&&v(M.aoMap.channel),lightMapUv:Ee&&v(M.lightMap.channel),bumpMapUv:te&&v(M.bumpMap.channel),normalMapUv:ve&&v(M.normalMap.channel),displacementMapUv:se&&v(M.displacementMap.channel),emissiveMapUv:Le&&v(M.emissiveMap.channel),metalnessMapUv:fe&&v(M.metalnessMap.channel),roughnessMapUv:T&&v(M.roughnessMap.channel),anisotropyMapUv:he&&v(M.anisotropyMap.channel),clearcoatMapUv:ge&&v(M.clearcoatMap.channel),clearcoatNormalMapUv:We&&v(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ie&&v(M.clearcoatRoughnessMap.channel),iridescenceMapUv:ye&&v(M.iridescenceMap.channel),iridescenceThicknessMapUv:De&&v(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ie&&v(M.sheenColorMap.channel),sheenRoughnessMapUv:Me&&v(M.sheenRoughnessMap.channel),specularMapUv:qe&&v(M.specularMap.channel),specularColorMapUv:He&&v(M.specularColorMap.channel),specularIntensityMapUv:st&&v(M.specularIntensityMap.channel),transmissionMapUv:N&&v(M.transmissionMap.channel),thicknessMapUv:ue&&v(M.thicknessMap.channel),alphaMapUv:j&&v(M.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(ve||w),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!H.attributes.uv&&(Je||j),fog:!!k,useFog:M.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Ae,skinning:U.isSkinnedMesh===!0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Re,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&b.length>0,shadowMapType:s.shadowMap.type,toneMapping:ut,decodeVideoTexture:Je&&M.map.isVideoTexture===!0&&je.getTransfer(M.map.colorSpace)===nt,decodeVideoTextureEmissive:Le&&M.emissiveMap.isVideoTexture===!0&&je.getTransfer(M.emissiveMap.colorSpace)===nt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===at,flipSided:M.side===Bt,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Oe&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Oe&&M.extensions.multiDraw===!0||Te)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Rt.vertexUv1s=c.has(1),Rt.vertexUv2s=c.has(2),Rt.vertexUv3s=c.has(3),c.clear(),Rt}function p(M){const S=[];if(M.shaderID?S.push(M.shaderID):(S.push(M.customVertexShaderID),S.push(M.customFragmentShaderID)),M.defines!==void 0)for(const b in M.defines)S.push(b),S.push(M.defines[b]);return M.isRawShaderMaterial===!1&&(y(S,M),x(S,M),S.push(s.outputColorSpace)),S.push(M.customProgramCacheKey),S.join()}function y(M,S){M.push(S.precision),M.push(S.outputColorSpace),M.push(S.envMapMode),M.push(S.envMapCubeUVHeight),M.push(S.mapUv),M.push(S.alphaMapUv),M.push(S.lightMapUv),M.push(S.aoMapUv),M.push(S.bumpMapUv),M.push(S.normalMapUv),M.push(S.displacementMapUv),M.push(S.emissiveMapUv),M.push(S.metalnessMapUv),M.push(S.roughnessMapUv),M.push(S.anisotropyMapUv),M.push(S.clearcoatMapUv),M.push(S.clearcoatNormalMapUv),M.push(S.clearcoatRoughnessMapUv),M.push(S.iridescenceMapUv),M.push(S.iridescenceThicknessMapUv),M.push(S.sheenColorMapUv),M.push(S.sheenRoughnessMapUv),M.push(S.specularMapUv),M.push(S.specularColorMapUv),M.push(S.specularIntensityMapUv),M.push(S.transmissionMapUv),M.push(S.thicknessMapUv),M.push(S.combine),M.push(S.fogExp2),M.push(S.sizeAttenuation),M.push(S.morphTargetsCount),M.push(S.morphAttributeCount),M.push(S.numDirLights),M.push(S.numPointLights),M.push(S.numSpotLights),M.push(S.numSpotLightMaps),M.push(S.numHemiLights),M.push(S.numRectAreaLights),M.push(S.numDirLightShadows),M.push(S.numPointLightShadows),M.push(S.numSpotLightShadows),M.push(S.numSpotLightShadowsWithMaps),M.push(S.numLightProbes),M.push(S.shadowMapType),M.push(S.toneMapping),M.push(S.numClippingPlanes),M.push(S.numClipIntersection),M.push(S.depthPacking)}function x(M,S){o.disableAll(),S.supportsVertexTextures&&o.enable(0),S.instancing&&o.enable(1),S.instancingColor&&o.enable(2),S.instancingMorph&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),S.dispersion&&o.enable(20),S.batchingColor&&o.enable(21),M.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reverseDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),M.push(o.mask)}function _(M){const S=g[M.type];let b;if(S){const I=xn[S];b=Zd.clone(I.uniforms)}else b=M.uniforms;return b}function L(M,S){let b;for(let I=0,U=h.length;I<U;I++){const k=h[I];if(k.cacheKey===S){b=k,++b.usedTimes;break}}return b===void 0&&(b=new nv(s,S,M,r),h.push(b)),b}function C(M){if(--M.usedTimes===0){const S=h.indexOf(M);h[S]=h[h.length-1],h.pop(),M.destroy()}}function P(M){l.remove(M)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:_,acquireProgram:L,releaseProgram:C,releaseShaderCache:P,programs:h,dispose:R}}function ov(){let s=new WeakMap;function e(a){return s.has(a)}function t(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function lv(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.z!==e.z?s.z-e.z:s.id-e.id}function wc(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function bc(){const s=[];let e=0;const t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function a(u,d,f,g,v,m){let p=s[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},s[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=v,p.group=m),e++,p}function o(u,d,f,g,v,m){const p=a(u,d,f,g,v,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):t.push(p)}function l(u,d,f,g,v,m){const p=a(u,d,f,g,v,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):t.unshift(p)}function c(u,d){t.length>1&&t.sort(u||lv),n.length>1&&n.sort(d||wc),i.length>1&&i.sort(d||wc)}function h(){for(let u=e,d=s.length;u<d;u++){const f=s[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function cv(){let s=new WeakMap;function e(n,i){const r=s.get(n);let a;return r===void 0?(a=new bc,s.set(n,[a])):i>=r.length?(a=new bc,r.push(a)):a=r[i],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function hv(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new Xe};break;case"SpotLight":t={position:new D,direction:new D,color:new Xe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Xe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Xe,groundColor:new Xe};break;case"RectAreaLight":t={color:new Xe,position:new D,halfWidth:new D,halfHeight:new D};break}return s[e.id]=t,t}}}function uv(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}let dv=0;function fv(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function pv(s){const e=new hv,t=uv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);const i=new D,r=new ot,a=new ot;function o(c){let h=0,u=0,d=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let f=0,g=0,v=0,m=0,p=0,y=0,x=0,_=0,L=0,C=0,P=0;c.sort(fv);for(let M=0,S=c.length;M<S;M++){const b=c[M],I=b.color,U=b.intensity,k=b.distance,H=b.shadow&&b.shadow.map?b.shadow.map.texture:null;if(b.isAmbientLight)h+=I.r*U,u+=I.g*U,d+=I.b*U;else if(b.isLightProbe){for(let B=0;B<9;B++)n.probe[B].addScaledVector(b.sh.coefficients[B],U);P++}else if(b.isDirectionalLight){const B=e.get(b);if(B.color.copy(b.color).multiplyScalar(b.intensity),b.castShadow){const q=b.shadow,W=t.get(b);W.shadowIntensity=q.intensity,W.shadowBias=q.bias,W.shadowNormalBias=q.normalBias,W.shadowRadius=q.radius,W.shadowMapSize=q.mapSize,n.directionalShadow[f]=W,n.directionalShadowMap[f]=H,n.directionalShadowMatrix[f]=b.shadow.matrix,y++}n.directional[f]=B,f++}else if(b.isSpotLight){const B=e.get(b);B.position.setFromMatrixPosition(b.matrixWorld),B.color.copy(I).multiplyScalar(U),B.distance=k,B.coneCos=Math.cos(b.angle),B.penumbraCos=Math.cos(b.angle*(1-b.penumbra)),B.decay=b.decay,n.spot[v]=B;const q=b.shadow;if(b.map&&(n.spotLightMap[L]=b.map,L++,q.updateMatrices(b),b.castShadow&&C++),n.spotLightMatrix[v]=q.matrix,b.castShadow){const W=t.get(b);W.shadowIntensity=q.intensity,W.shadowBias=q.bias,W.shadowNormalBias=q.normalBias,W.shadowRadius=q.radius,W.shadowMapSize=q.mapSize,n.spotShadow[v]=W,n.spotShadowMap[v]=H,_++}v++}else if(b.isRectAreaLight){const B=e.get(b);B.color.copy(I).multiplyScalar(U),B.halfWidth.set(b.width*.5,0,0),B.halfHeight.set(0,b.height*.5,0),n.rectArea[m]=B,m++}else if(b.isPointLight){const B=e.get(b);if(B.color.copy(b.color).multiplyScalar(b.intensity),B.distance=b.distance,B.decay=b.decay,b.castShadow){const q=b.shadow,W=t.get(b);W.shadowIntensity=q.intensity,W.shadowBias=q.bias,W.shadowNormalBias=q.normalBias,W.shadowRadius=q.radius,W.shadowMapSize=q.mapSize,W.shadowCameraNear=q.camera.near,W.shadowCameraFar=q.camera.far,n.pointShadow[g]=W,n.pointShadowMap[g]=H,n.pointShadowMatrix[g]=b.shadow.matrix,x++}n.point[g]=B,g++}else if(b.isHemisphereLight){const B=e.get(b);B.skyColor.copy(b.color).multiplyScalar(U),B.groundColor.copy(b.groundColor).multiplyScalar(U),n.hemi[p]=B,p++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ce.LTC_FLOAT_1,n.rectAreaLTC2=ce.LTC_FLOAT_2):(n.rectAreaLTC1=ce.LTC_HALF_1,n.rectAreaLTC2=ce.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const R=n.hash;(R.directionalLength!==f||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==y||R.numPointShadows!==x||R.numSpotShadows!==_||R.numSpotMaps!==L||R.numLightProbes!==P)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=_+L-C,n.spotLightMap.length=L,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=P,R.directionalLength=f,R.pointLength=g,R.spotLength=v,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=y,R.numPointShadows=x,R.numSpotShadows=_,R.numSpotMaps=L,R.numLightProbes=P,n.version=dv++)}function l(c,h){let u=0,d=0,f=0,g=0,v=0;const m=h.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){const x=c[p];if(x.isDirectionalLight){const _=n.directional[u];_.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(m),u++}else if(x.isSpotLight){const _=n.spot[f];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(m),f++}else if(x.isRectAreaLight){const _=n.rectArea[g];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),_.halfWidth.set(x.width*.5,0,0),_.halfHeight.set(0,x.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),g++}else if(x.isPointLight){const _=n.point[d];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(m),d++}else if(x.isHemisphereLight){const _=n.hemi[v];_.direction.setFromMatrixPosition(x.matrixWorld),_.direction.transformDirection(m),v++}}}return{setup:o,setupView:l,state:n}}function Ec(s){const e=new pv(s),t=[],n=[];function i(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function mv(s){let e=new WeakMap;function t(i,r=0){const a=e.get(i);let o;return a===void 0?(o=new Ec(s),e.set(i,[o])):r>=a.length?(o=new Ec(s),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const gv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function _v(s,e,t){let n=new Ko;const i=new J,r=new J,a=new lt,o=new Qs({depthPacking:js}),l=new Nf,c={},h=t.maxTextureSize,u={[si]:Bt,[Bt]:si,[at]:at},d=new ai({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new J},radius:{value:4}},vertexShader:gv,fragmentShader:vv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new Et;g.setAttribute("position",new ft(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Be(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Qc;let p=this.type;this.render=function(C,P,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;const M=s.getRenderTarget(),S=s.getActiveCubeFace(),b=s.getActiveMipmapLevel(),I=s.state;I.setBlending(ti),I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);const U=p!==Cn&&this.type===Cn,k=p===Cn&&this.type!==Cn;for(let H=0,B=C.length;H<B;H++){const q=C[H],W=q.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);const re=W.getFrameExtents();if(i.multiply(re),r.copy(W.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/re.x),i.x=r.x*re.x,W.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/re.y),i.y=r.y*re.y,W.mapSize.y=r.y)),W.map===null||U===!0||k===!0){const xe=this.type!==Cn?{minFilter:qt,magFilter:qt}:{};W.map!==null&&W.map.dispose(),W.map=new Ai(i.x,i.y,xe),W.map.texture.name=q.name+".shadowMap",W.camera.updateProjectionMatrix()}s.setRenderTarget(W.map),s.clear();const le=W.getViewportCount();for(let xe=0;xe<le;xe++){const Re=W.getViewport(xe);a.set(r.x*Re.x,r.y*Re.y,r.x*Re.z,r.y*Re.w),I.viewport(a),W.updateMatrices(q,xe),n=W.getFrustum(),_(P,R,W.camera,q,this.type)}W.isPointLightShadow!==!0&&this.type===Cn&&y(W,R),W.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(M,S,b)};function y(C,P){const R=e.update(v);d.defines.VSM_SAMPLES!==C.blurSamples&&(d.defines.VSM_SAMPLES=C.blurSamples,f.defines.VSM_SAMPLES=C.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new Ai(i.x,i.y)),d.uniforms.shadow_pass.value=C.map.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,s.setRenderTarget(C.mapPass),s.clear(),s.renderBufferDirect(P,null,R,d,v,null),f.uniforms.shadow_pass.value=C.mapPass.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,s.setRenderTarget(C.map),s.clear(),s.renderBufferDirect(P,null,R,f,v,null)}function x(C,P,R,M){let S=null;const b=R.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(b!==void 0)S=b;else if(S=R.isPointLight===!0?l:o,s.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){const I=S.uuid,U=P.uuid;let k=c[I];k===void 0&&(k={},c[I]=k);let H=k[U];H===void 0&&(H=S.clone(),k[U]=H,P.addEventListener("dispose",L)),S=H}if(S.visible=P.visible,S.wireframe=P.wireframe,M===Cn?S.side=P.shadowSide!==null?P.shadowSide:P.side:S.side=P.shadowSide!==null?P.shadowSide:u[P.side],S.alphaMap=P.alphaMap,S.alphaTest=P.alphaTest,S.map=P.map,S.clipShadows=P.clipShadows,S.clippingPlanes=P.clippingPlanes,S.clipIntersection=P.clipIntersection,S.displacementMap=P.displacementMap,S.displacementScale=P.displacementScale,S.displacementBias=P.displacementBias,S.wireframeLinewidth=P.wireframeLinewidth,S.linewidth=P.linewidth,R.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const I=s.properties.get(S);I.light=R}return S}function _(C,P,R,M,S){if(C.visible===!1)return;if(C.layers.test(P.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&S===Cn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,C.matrixWorld);const U=e.update(C),k=C.material;if(Array.isArray(k)){const H=U.groups;for(let B=0,q=H.length;B<q;B++){const W=H[B],re=k[W.materialIndex];if(re&&re.visible){const le=x(C,re,M,S);C.onBeforeShadow(s,C,P,R,U,le,W),s.renderBufferDirect(R,null,U,le,C,W),C.onAfterShadow(s,C,P,R,U,le,W)}}}else if(k.visible){const H=x(C,k,M,S);C.onBeforeShadow(s,C,P,R,U,H,null),s.renderBufferDirect(R,null,U,H,C,null),C.onAfterShadow(s,C,P,R,U,H,null)}}const I=C.children;for(let U=0,k=I.length;U<k;U++)_(I[U],P,R,M,S)}function L(C){C.target.removeEventListener("dispose",L);for(const R in c){const M=c[R],S=C.target.uuid;S in M&&(M[S].dispose(),delete M[S])}}}const xv={[Ja]:Ka,[Qa]:no,[eo]:io,[os]:to,[Ka]:Ja,[no]:Qa,[io]:eo,[to]:os};function yv(s,e){function t(){let N=!1;const ue=new lt;let X=null;const j=new lt(0,0,0,0);return{setMask:function(me){X!==me&&!N&&(s.colorMask(me,me,me,me),X=me)},setLocked:function(me){N=me},setClear:function(me,pe,Oe,ut,Rt){Rt===!0&&(me*=ut,pe*=ut,Oe*=ut),ue.set(me,pe,Oe,ut),j.equals(ue)===!1&&(s.clearColor(me,pe,Oe,ut),j.copy(ue))},reset:function(){N=!1,X=null,j.set(-1,0,0,0)}}}function n(){let N=!1,ue=!1,X=null,j=null,me=null;return{setReversed:function(pe){if(ue!==pe){const Oe=e.get("EXT_clip_control");ue?Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.ZERO_TO_ONE_EXT):Oe.clipControlEXT(Oe.LOWER_LEFT_EXT,Oe.NEGATIVE_ONE_TO_ONE_EXT);const ut=me;me=null,this.setClear(ut)}ue=pe},getReversed:function(){return ue},setTest:function(pe){pe?oe(s.DEPTH_TEST):Ae(s.DEPTH_TEST)},setMask:function(pe){X!==pe&&!N&&(s.depthMask(pe),X=pe)},setFunc:function(pe){if(ue&&(pe=xv[pe]),j!==pe){switch(pe){case Ja:s.depthFunc(s.NEVER);break;case Ka:s.depthFunc(s.ALWAYS);break;case Qa:s.depthFunc(s.LESS);break;case os:s.depthFunc(s.LEQUAL);break;case eo:s.depthFunc(s.EQUAL);break;case to:s.depthFunc(s.GEQUAL);break;case no:s.depthFunc(s.GREATER);break;case io:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}j=pe}},setLocked:function(pe){N=pe},setClear:function(pe){me!==pe&&(ue&&(pe=1-pe),s.clearDepth(pe),me=pe)},reset:function(){N=!1,X=null,j=null,me=null,ue=!1}}}function i(){let N=!1,ue=null,X=null,j=null,me=null,pe=null,Oe=null,ut=null,Rt=null;return{setTest:function(tt){N||(tt?oe(s.STENCIL_TEST):Ae(s.STENCIL_TEST))},setMask:function(tt){ue!==tt&&!N&&(s.stencilMask(tt),ue=tt)},setFunc:function(tt,on,Sn){(X!==tt||j!==on||me!==Sn)&&(s.stencilFunc(tt,on,Sn),X=tt,j=on,me=Sn)},setOp:function(tt,on,Sn){(pe!==tt||Oe!==on||ut!==Sn)&&(s.stencilOp(tt,on,Sn),pe=tt,Oe=on,ut=Sn)},setLocked:function(tt){N=tt},setClear:function(tt){Rt!==tt&&(s.clearStencil(tt),Rt=tt)},reset:function(){N=!1,ue=null,X=null,j=null,me=null,pe=null,Oe=null,ut=null,Rt=null}}}const r=new t,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],g=null,v=!1,m=null,p=null,y=null,x=null,_=null,L=null,C=null,P=new Xe(0,0,0),R=0,M=!1,S=null,b=null,I=null,U=null,k=null;const H=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,q=0;const W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(W)[1]),B=q>=1):W.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),B=q>=2);let re=null,le={};const xe=s.getParameter(s.SCISSOR_BOX),Re=s.getParameter(s.VIEWPORT),ze=new lt().fromArray(xe),Y=new lt().fromArray(Re);function ae(N,ue,X,j){const me=new Uint8Array(4),pe=s.createTexture();s.bindTexture(N,pe),s.texParameteri(N,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(N,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Oe=0;Oe<X;Oe++)N===s.TEXTURE_3D||N===s.TEXTURE_2D_ARRAY?s.texImage3D(ue,0,s.RGBA,1,1,j,0,s.RGBA,s.UNSIGNED_BYTE,me):s.texImage2D(ue+Oe,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,me);return pe}const we={};we[s.TEXTURE_2D]=ae(s.TEXTURE_2D,s.TEXTURE_2D,1),we[s.TEXTURE_CUBE_MAP]=ae(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),we[s.TEXTURE_2D_ARRAY]=ae(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),we[s.TEXTURE_3D]=ae(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),oe(s.DEPTH_TEST),a.setFunc(os),te(!1),ve(Sl),oe(s.CULL_FACE),A(ti);function oe(N){h[N]!==!0&&(s.enable(N),h[N]=!0)}function Ae(N){h[N]!==!1&&(s.disable(N),h[N]=!1)}function Ye(N,ue){return u[N]!==ue?(s.bindFramebuffer(N,ue),u[N]=ue,N===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ue),N===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ue),!0):!1}function Te(N,ue){let X=f,j=!1;if(N){X=d.get(ue),X===void 0&&(X=[],d.set(ue,X));const me=N.textures;if(X.length!==me.length||X[0]!==s.COLOR_ATTACHMENT0){for(let pe=0,Oe=me.length;pe<Oe;pe++)X[pe]=s.COLOR_ATTACHMENT0+pe;X.length=me.length,j=!0}}else X[0]!==s.BACK&&(X[0]=s.BACK,j=!0);j&&s.drawBuffers(X)}function Je(N){return g!==N?(s.useProgram(N),g=N,!0):!1}const ee={[Mi]:s.FUNC_ADD,[Tu]:s.FUNC_SUBTRACT,[Au]:s.FUNC_REVERSE_SUBTRACT};ee[Ru]=s.MIN,ee[Cu]=s.MAX;const Q={[Pu]:s.ZERO,[Lu]:s.ONE,[Du]:s.SRC_COLOR,[$a]:s.SRC_ALPHA,[ku]:s.SRC_ALPHA_SATURATE,[Fu]:s.DST_COLOR,[Uu]:s.DST_ALPHA,[Iu]:s.ONE_MINUS_SRC_COLOR,[ja]:s.ONE_MINUS_SRC_ALPHA,[Ou]:s.ONE_MINUS_DST_COLOR,[Nu]:s.ONE_MINUS_DST_ALPHA,[Bu]:s.CONSTANT_COLOR,[zu]:s.ONE_MINUS_CONSTANT_COLOR,[Hu]:s.CONSTANT_ALPHA,[Gu]:s.ONE_MINUS_CONSTANT_ALPHA};function A(N,ue,X,j,me,pe,Oe,ut,Rt,tt){if(N===ti){v===!0&&(Ae(s.BLEND),v=!1);return}if(v===!1&&(oe(s.BLEND),v=!0),N!==Eu){if(N!==m||tt!==M){if((p!==Mi||_!==Mi)&&(s.blendEquation(s.FUNC_ADD),p=Mi,_=Mi),tt)switch(N){case ns:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case wl:s.blendFunc(s.ONE,s.ONE);break;case bl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case El:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case ns:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case wl:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case bl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case El:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}y=null,x=null,L=null,C=null,P.set(0,0,0),R=0,m=N,M=tt}return}me=me||ue,pe=pe||X,Oe=Oe||j,(ue!==p||me!==_)&&(s.blendEquationSeparate(ee[ue],ee[me]),p=ue,_=me),(X!==y||j!==x||pe!==L||Oe!==C)&&(s.blendFuncSeparate(Q[X],Q[j],Q[pe],Q[Oe]),y=X,x=j,L=pe,C=Oe),(ut.equals(P)===!1||Rt!==R)&&(s.blendColor(ut.r,ut.g,ut.b,Rt),P.copy(ut),R=Rt),m=N,M=!1}function Ee(N,ue){N.side===at?Ae(s.CULL_FACE):oe(s.CULL_FACE);let X=N.side===Bt;ue&&(X=!X),te(X),N.blending===ns&&N.transparent===!1?A(ti):A(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);const j=N.stencilWrite;o.setTest(j),j&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Le(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?oe(s.SAMPLE_ALPHA_TO_COVERAGE):Ae(s.SAMPLE_ALPHA_TO_COVERAGE)}function te(N){S!==N&&(N?s.frontFace(s.CW):s.frontFace(s.CCW),S=N)}function ve(N){N!==Mu?(oe(s.CULL_FACE),N!==b&&(N===Sl?s.cullFace(s.BACK):N===Su?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ae(s.CULL_FACE),b=N}function se(N){N!==I&&(B&&s.lineWidth(N),I=N)}function Le(N,ue,X){N?(oe(s.POLYGON_OFFSET_FILL),(U!==ue||k!==X)&&(s.polygonOffset(ue,X),U=ue,k=X)):Ae(s.POLYGON_OFFSET_FILL)}function fe(N){N?oe(s.SCISSOR_TEST):Ae(s.SCISSOR_TEST)}function T(N){N===void 0&&(N=s.TEXTURE0+H-1),re!==N&&(s.activeTexture(N),re=N)}function w(N,ue,X){X===void 0&&(re===null?X=s.TEXTURE0+H-1:X=re);let j=le[X];j===void 0&&(j={type:void 0,texture:void 0},le[X]=j),(j.type!==N||j.texture!==ue)&&(re!==X&&(s.activeTexture(X),re=X),s.bindTexture(N,ue||we[N]),j.type=N,j.texture=ue)}function z(){const N=le[re];N!==void 0&&N.type!==void 0&&(s.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function Z(){try{s.compressedTexImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function K(){try{s.compressedTexImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function $(){try{s.texSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function be(){try{s.texSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function he(){try{s.compressedTexSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ge(){try{s.compressedTexSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function We(){try{s.texStorage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ie(){try{s.texStorage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ye(){try{s.texImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function De(){try{s.texImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ie(N){ze.equals(N)===!1&&(s.scissor(N.x,N.y,N.z,N.w),ze.copy(N))}function Me(N){Y.equals(N)===!1&&(s.viewport(N.x,N.y,N.z,N.w),Y.copy(N))}function qe(N,ue){let X=c.get(ue);X===void 0&&(X=new WeakMap,c.set(ue,X));let j=X.get(N);j===void 0&&(j=s.getUniformBlockIndex(ue,N.name),X.set(N,j))}function He(N,ue){const j=c.get(ue).get(N);l.get(ue)!==j&&(s.uniformBlockBinding(ue,j,N.__bindingPointIndex),l.set(ue,j))}function st(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},re=null,le={},u={},d=new WeakMap,f=[],g=null,v=!1,m=null,p=null,y=null,x=null,_=null,L=null,C=null,P=new Xe(0,0,0),R=0,M=!1,S=null,b=null,I=null,U=null,k=null,ze.set(0,0,s.canvas.width,s.canvas.height),Y.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:oe,disable:Ae,bindFramebuffer:Ye,drawBuffers:Te,useProgram:Je,setBlending:A,setMaterial:Ee,setFlipSided:te,setCullFace:ve,setLineWidth:se,setPolygonOffset:Le,setScissorTest:fe,activeTexture:T,bindTexture:w,unbindTexture:z,compressedTexImage2D:Z,compressedTexImage3D:K,texImage2D:ye,texImage3D:De,updateUBOMapping:qe,uniformBlockBinding:He,texStorage2D:We,texStorage3D:ie,texSubImage2D:$,texSubImage3D:be,compressedTexSubImage2D:he,compressedTexSubImage3D:ge,scissor:Ie,viewport:Me,reset:st}}function Mv(s,e,t,n,i,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new J,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(T,w){return f?new OffscreenCanvas(T,w):Hs("canvas")}function v(T,w,z){let Z=1;const K=fe(T);if((K.width>z||K.height>z)&&(Z=z/Math.max(K.width,K.height)),Z<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const $=Math.floor(Z*K.width),be=Math.floor(Z*K.height);u===void 0&&(u=g($,be));const he=w?g($,be):u;return he.width=$,he.height=be,he.getContext("2d").drawImage(T,0,0,$,be),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+$+"x"+be+")."),he}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),T;return T}function m(T){return T.generateMipmaps}function p(T){s.generateMipmap(T)}function y(T){return T.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?s.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function x(T,w,z,Z,K=!1){if(T!==null){if(s[T]!==void 0)return s[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let $=w;if(w===s.RED&&(z===s.FLOAT&&($=s.R32F),z===s.HALF_FLOAT&&($=s.R16F),z===s.UNSIGNED_BYTE&&($=s.R8)),w===s.RED_INTEGER&&(z===s.UNSIGNED_BYTE&&($=s.R8UI),z===s.UNSIGNED_SHORT&&($=s.R16UI),z===s.UNSIGNED_INT&&($=s.R32UI),z===s.BYTE&&($=s.R8I),z===s.SHORT&&($=s.R16I),z===s.INT&&($=s.R32I)),w===s.RG&&(z===s.FLOAT&&($=s.RG32F),z===s.HALF_FLOAT&&($=s.RG16F),z===s.UNSIGNED_BYTE&&($=s.RG8)),w===s.RG_INTEGER&&(z===s.UNSIGNED_BYTE&&($=s.RG8UI),z===s.UNSIGNED_SHORT&&($=s.RG16UI),z===s.UNSIGNED_INT&&($=s.RG32UI),z===s.BYTE&&($=s.RG8I),z===s.SHORT&&($=s.RG16I),z===s.INT&&($=s.RG32I)),w===s.RGB_INTEGER&&(z===s.UNSIGNED_BYTE&&($=s.RGB8UI),z===s.UNSIGNED_SHORT&&($=s.RGB16UI),z===s.UNSIGNED_INT&&($=s.RGB32UI),z===s.BYTE&&($=s.RGB8I),z===s.SHORT&&($=s.RGB16I),z===s.INT&&($=s.RGB32I)),w===s.RGBA_INTEGER&&(z===s.UNSIGNED_BYTE&&($=s.RGBA8UI),z===s.UNSIGNED_SHORT&&($=s.RGBA16UI),z===s.UNSIGNED_INT&&($=s.RGBA32UI),z===s.BYTE&&($=s.RGBA8I),z===s.SHORT&&($=s.RGBA16I),z===s.INT&&($=s.RGBA32I)),w===s.RGB&&z===s.UNSIGNED_INT_5_9_9_9_REV&&($=s.RGB9_E5),w===s.RGBA){const be=K?jr:je.getTransfer(Z);z===s.FLOAT&&($=s.RGBA32F),z===s.HALF_FLOAT&&($=s.RGBA16F),z===s.UNSIGNED_BYTE&&($=be===nt?s.SRGB8_ALPHA8:s.RGBA8),z===s.UNSIGNED_SHORT_4_4_4_4&&($=s.RGBA4),z===s.UNSIGNED_SHORT_5_5_5_1&&($=s.RGB5_A1)}return($===s.R16F||$===s.R32F||$===s.RG16F||$===s.RG32F||$===s.RGBA16F||$===s.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function _(T,w){let z;return T?w===null||w===Ei||w===hs?z=s.DEPTH24_STENCIL8:w===an?z=s.DEPTH32F_STENCIL8:w===Bs&&(z=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Ei||w===hs?z=s.DEPTH_COMPONENT24:w===an?z=s.DEPTH_COMPONENT32F:w===Bs&&(z=s.DEPTH_COMPONENT16),z}function L(T,w){return m(T)===!0||T.isFramebufferTexture&&T.minFilter!==qt&&T.minFilter!==Ot?Math.log2(Math.max(w.width,w.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?w.mipmaps.length:1}function C(T){const w=T.target;w.removeEventListener("dispose",C),R(w),w.isVideoTexture&&h.delete(w)}function P(T){const w=T.target;w.removeEventListener("dispose",P),S(w)}function R(T){const w=n.get(T);if(w.__webglInit===void 0)return;const z=T.source,Z=d.get(z);if(Z){const K=Z[w.__cacheKey];K.usedTimes--,K.usedTimes===0&&M(T),Object.keys(Z).length===0&&d.delete(z)}n.remove(T)}function M(T){const w=n.get(T);s.deleteTexture(w.__webglTexture);const z=T.source,Z=d.get(z);delete Z[w.__cacheKey],a.memory.textures--}function S(T){const w=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(w.__webglFramebuffer[Z]))for(let K=0;K<w.__webglFramebuffer[Z].length;K++)s.deleteFramebuffer(w.__webglFramebuffer[Z][K]);else s.deleteFramebuffer(w.__webglFramebuffer[Z]);w.__webglDepthbuffer&&s.deleteRenderbuffer(w.__webglDepthbuffer[Z])}else{if(Array.isArray(w.__webglFramebuffer))for(let Z=0;Z<w.__webglFramebuffer.length;Z++)s.deleteFramebuffer(w.__webglFramebuffer[Z]);else s.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&s.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&s.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let Z=0;Z<w.__webglColorRenderbuffer.length;Z++)w.__webglColorRenderbuffer[Z]&&s.deleteRenderbuffer(w.__webglColorRenderbuffer[Z]);w.__webglDepthRenderbuffer&&s.deleteRenderbuffer(w.__webglDepthRenderbuffer)}const z=T.textures;for(let Z=0,K=z.length;Z<K;Z++){const $=n.get(z[Z]);$.__webglTexture&&(s.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(z[Z])}n.remove(T)}let b=0;function I(){b=0}function U(){const T=b;return T>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+i.maxTextures),b+=1,T}function k(T){const w=[];return w.push(T.wrapS),w.push(T.wrapT),w.push(T.wrapR||0),w.push(T.magFilter),w.push(T.minFilter),w.push(T.anisotropy),w.push(T.internalFormat),w.push(T.format),w.push(T.type),w.push(T.generateMipmaps),w.push(T.premultiplyAlpha),w.push(T.flipY),w.push(T.unpackAlignment),w.push(T.colorSpace),w.join()}function H(T,w){const z=n.get(T);if(T.isVideoTexture&&se(T),T.isRenderTargetTexture===!1&&T.version>0&&z.__version!==T.version){const Z=T.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(z,T,w);return}}t.bindTexture(s.TEXTURE_2D,z.__webglTexture,s.TEXTURE0+w)}function B(T,w){const z=n.get(T);if(T.version>0&&z.__version!==T.version){Y(z,T,w);return}t.bindTexture(s.TEXTURE_2D_ARRAY,z.__webglTexture,s.TEXTURE0+w)}function q(T,w){const z=n.get(T);if(T.version>0&&z.__version!==T.version){Y(z,T,w);return}t.bindTexture(s.TEXTURE_3D,z.__webglTexture,s.TEXTURE0+w)}function W(T,w){const z=n.get(T);if(T.version>0&&z.__version!==T.version){ae(z,T,w);return}t.bindTexture(s.TEXTURE_CUBE_MAP,z.__webglTexture,s.TEXTURE0+w)}const re={[wi]:s.REPEAT,[Ln]:s.CLAMP_TO_EDGE,[$r]:s.MIRRORED_REPEAT},le={[qt]:s.NEAREST,[Ju]:s.NEAREST_MIPMAP_NEAREST,[rr]:s.NEAREST_MIPMAP_LINEAR,[Ot]:s.LINEAR,[da]:s.LINEAR_MIPMAP_NEAREST,[jn]:s.LINEAR_MIPMAP_LINEAR},xe={[ed]:s.NEVER,[ad]:s.ALWAYS,[td]:s.LESS,[ph]:s.LEQUAL,[nd]:s.EQUAL,[rd]:s.GEQUAL,[id]:s.GREATER,[sd]:s.NOTEQUAL};function Re(T,w){if(w.type===an&&e.has("OES_texture_float_linear")===!1&&(w.magFilter===Ot||w.magFilter===da||w.magFilter===rr||w.magFilter===jn||w.minFilter===Ot||w.minFilter===da||w.minFilter===rr||w.minFilter===jn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(T,s.TEXTURE_WRAP_S,re[w.wrapS]),s.texParameteri(T,s.TEXTURE_WRAP_T,re[w.wrapT]),(T===s.TEXTURE_3D||T===s.TEXTURE_2D_ARRAY)&&s.texParameteri(T,s.TEXTURE_WRAP_R,re[w.wrapR]),s.texParameteri(T,s.TEXTURE_MAG_FILTER,le[w.magFilter]),s.texParameteri(T,s.TEXTURE_MIN_FILTER,le[w.minFilter]),w.compareFunction&&(s.texParameteri(T,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(T,s.TEXTURE_COMPARE_FUNC,xe[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===qt||w.minFilter!==rr&&w.minFilter!==jn||w.type===an&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){const z=e.get("EXT_texture_filter_anisotropic");s.texParameterf(T,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,i.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function ze(T,w){let z=!1;T.__webglInit===void 0&&(T.__webglInit=!0,w.addEventListener("dispose",C));const Z=w.source;let K=d.get(Z);K===void 0&&(K={},d.set(Z,K));const $=k(w);if($!==T.__cacheKey){K[$]===void 0&&(K[$]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,z=!0),K[$].usedTimes++;const be=K[T.__cacheKey];be!==void 0&&(K[T.__cacheKey].usedTimes--,be.usedTimes===0&&M(w)),T.__cacheKey=$,T.__webglTexture=K[$].texture}return z}function Y(T,w,z){let Z=s.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(Z=s.TEXTURE_2D_ARRAY),w.isData3DTexture&&(Z=s.TEXTURE_3D);const K=ze(T,w),$=w.source;t.bindTexture(Z,T.__webglTexture,s.TEXTURE0+z);const be=n.get($);if($.version!==be.__version||K===!0){t.activeTexture(s.TEXTURE0+z);const he=je.getPrimaries(je.workingColorSpace),ge=w.colorSpace===Zn?null:je.getPrimaries(w.colorSpace),We=w.colorSpace===Zn||he===ge?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,w.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,w.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,We);let ie=v(w.image,!1,i.maxTextureSize);ie=Le(w,ie);const ye=r.convert(w.format,w.colorSpace),De=r.convert(w.type);let Ie=x(w.internalFormat,ye,De,w.colorSpace,w.isVideoTexture);Re(Z,w);let Me;const qe=w.mipmaps,He=w.isVideoTexture!==!0,st=be.__version===void 0||K===!0,N=$.dataReady,ue=L(w,ie);if(w.isDepthTexture)Ie=_(w.format===us,w.type),st&&(He?t.texStorage2D(s.TEXTURE_2D,1,Ie,ie.width,ie.height):t.texImage2D(s.TEXTURE_2D,0,Ie,ie.width,ie.height,0,ye,De,null));else if(w.isDataTexture)if(qe.length>0){He&&st&&t.texStorage2D(s.TEXTURE_2D,ue,Ie,qe[0].width,qe[0].height);for(let X=0,j=qe.length;X<j;X++)Me=qe[X],He?N&&t.texSubImage2D(s.TEXTURE_2D,X,0,0,Me.width,Me.height,ye,De,Me.data):t.texImage2D(s.TEXTURE_2D,X,Ie,Me.width,Me.height,0,ye,De,Me.data);w.generateMipmaps=!1}else He?(st&&t.texStorage2D(s.TEXTURE_2D,ue,Ie,ie.width,ie.height),N&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,ie.width,ie.height,ye,De,ie.data)):t.texImage2D(s.TEXTURE_2D,0,Ie,ie.width,ie.height,0,ye,De,ie.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){He&&st&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ue,Ie,qe[0].width,qe[0].height,ie.depth);for(let X=0,j=qe.length;X<j;X++)if(Me=qe[X],w.format!==gn)if(ye!==null)if(He){if(N)if(w.layerUpdates.size>0){const me=nc(Me.width,Me.height,w.format,w.type);for(const pe of w.layerUpdates){const Oe=Me.data.subarray(pe*me/Me.data.BYTES_PER_ELEMENT,(pe+1)*me/Me.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,pe,Me.width,Me.height,1,ye,Oe)}w.clearLayerUpdates()}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,Me.width,Me.height,ie.depth,ye,Me.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,X,Ie,Me.width,Me.height,ie.depth,0,Me.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else He?N&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,Me.width,Me.height,ie.depth,ye,De,Me.data):t.texImage3D(s.TEXTURE_2D_ARRAY,X,Ie,Me.width,Me.height,ie.depth,0,ye,De,Me.data)}else{He&&st&&t.texStorage2D(s.TEXTURE_2D,ue,Ie,qe[0].width,qe[0].height);for(let X=0,j=qe.length;X<j;X++)Me=qe[X],w.format!==gn?ye!==null?He?N&&t.compressedTexSubImage2D(s.TEXTURE_2D,X,0,0,Me.width,Me.height,ye,Me.data):t.compressedTexImage2D(s.TEXTURE_2D,X,Ie,Me.width,Me.height,0,Me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):He?N&&t.texSubImage2D(s.TEXTURE_2D,X,0,0,Me.width,Me.height,ye,De,Me.data):t.texImage2D(s.TEXTURE_2D,X,Ie,Me.width,Me.height,0,ye,De,Me.data)}else if(w.isDataArrayTexture)if(He){if(st&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ue,Ie,ie.width,ie.height,ie.depth),N)if(w.layerUpdates.size>0){const X=nc(ie.width,ie.height,w.format,w.type);for(const j of w.layerUpdates){const me=ie.data.subarray(j*X/ie.data.BYTES_PER_ELEMENT,(j+1)*X/ie.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,j,ie.width,ie.height,1,ye,De,me)}w.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ie.width,ie.height,ie.depth,ye,De,ie.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,Ie,ie.width,ie.height,ie.depth,0,ye,De,ie.data);else if(w.isData3DTexture)He?(st&&t.texStorage3D(s.TEXTURE_3D,ue,Ie,ie.width,ie.height,ie.depth),N&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ie.width,ie.height,ie.depth,ye,De,ie.data)):t.texImage3D(s.TEXTURE_3D,0,Ie,ie.width,ie.height,ie.depth,0,ye,De,ie.data);else if(w.isFramebufferTexture){if(st)if(He)t.texStorage2D(s.TEXTURE_2D,ue,Ie,ie.width,ie.height);else{let X=ie.width,j=ie.height;for(let me=0;me<ue;me++)t.texImage2D(s.TEXTURE_2D,me,Ie,X,j,0,ye,De,null),X>>=1,j>>=1}}else if(qe.length>0){if(He&&st){const X=fe(qe[0]);t.texStorage2D(s.TEXTURE_2D,ue,Ie,X.width,X.height)}for(let X=0,j=qe.length;X<j;X++)Me=qe[X],He?N&&t.texSubImage2D(s.TEXTURE_2D,X,0,0,ye,De,Me):t.texImage2D(s.TEXTURE_2D,X,Ie,ye,De,Me);w.generateMipmaps=!1}else if(He){if(st){const X=fe(ie);t.texStorage2D(s.TEXTURE_2D,ue,Ie,X.width,X.height)}N&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,ye,De,ie)}else t.texImage2D(s.TEXTURE_2D,0,Ie,ye,De,ie);m(w)&&p(Z),be.__version=$.version,w.onUpdate&&w.onUpdate(w)}T.__version=w.version}function ae(T,w,z){if(w.image.length!==6)return;const Z=ze(T,w),K=w.source;t.bindTexture(s.TEXTURE_CUBE_MAP,T.__webglTexture,s.TEXTURE0+z);const $=n.get(K);if(K.version!==$.__version||Z===!0){t.activeTexture(s.TEXTURE0+z);const be=je.getPrimaries(je.workingColorSpace),he=w.colorSpace===Zn?null:je.getPrimaries(w.colorSpace),ge=w.colorSpace===Zn||be===he?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,w.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,w.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ge);const We=w.isCompressedTexture||w.image[0].isCompressedTexture,ie=w.image[0]&&w.image[0].isDataTexture,ye=[];for(let j=0;j<6;j++)!We&&!ie?ye[j]=v(w.image[j],!0,i.maxCubemapSize):ye[j]=ie?w.image[j].image:w.image[j],ye[j]=Le(w,ye[j]);const De=ye[0],Ie=r.convert(w.format,w.colorSpace),Me=r.convert(w.type),qe=x(w.internalFormat,Ie,Me,w.colorSpace),He=w.isVideoTexture!==!0,st=$.__version===void 0||Z===!0,N=K.dataReady;let ue=L(w,De);Re(s.TEXTURE_CUBE_MAP,w);let X;if(We){He&&st&&t.texStorage2D(s.TEXTURE_CUBE_MAP,ue,qe,De.width,De.height);for(let j=0;j<6;j++){X=ye[j].mipmaps;for(let me=0;me<X.length;me++){const pe=X[me];w.format!==gn?Ie!==null?He?N&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,me,0,0,pe.width,pe.height,Ie,pe.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,me,qe,pe.width,pe.height,0,pe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):He?N&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,me,0,0,pe.width,pe.height,Ie,Me,pe.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,me,qe,pe.width,pe.height,0,Ie,Me,pe.data)}}}else{if(X=w.mipmaps,He&&st){X.length>0&&ue++;const j=fe(ye[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,ue,qe,j.width,j.height)}for(let j=0;j<6;j++)if(ie){He?N&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,ye[j].width,ye[j].height,Ie,Me,ye[j].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,qe,ye[j].width,ye[j].height,0,Ie,Me,ye[j].data);for(let me=0;me<X.length;me++){const Oe=X[me].image[j].image;He?N&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,me+1,0,0,Oe.width,Oe.height,Ie,Me,Oe.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,me+1,qe,Oe.width,Oe.height,0,Ie,Me,Oe.data)}}else{He?N&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Ie,Me,ye[j]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,qe,Ie,Me,ye[j]);for(let me=0;me<X.length;me++){const pe=X[me];He?N&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,me+1,0,0,Ie,Me,pe.image[j]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,me+1,qe,Ie,Me,pe.image[j])}}}m(w)&&p(s.TEXTURE_CUBE_MAP),$.__version=K.version,w.onUpdate&&w.onUpdate(w)}T.__version=w.version}function we(T,w,z,Z,K,$){const be=r.convert(z.format,z.colorSpace),he=r.convert(z.type),ge=x(z.internalFormat,be,he,z.colorSpace),We=n.get(w),ie=n.get(z);if(ie.__renderTarget=w,!We.__hasExternalTextures){const ye=Math.max(1,w.width>>$),De=Math.max(1,w.height>>$);K===s.TEXTURE_3D||K===s.TEXTURE_2D_ARRAY?t.texImage3D(K,$,ge,ye,De,w.depth,0,be,he,null):t.texImage2D(K,$,ge,ye,De,0,be,he,null)}t.bindFramebuffer(s.FRAMEBUFFER,T),ve(w)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Z,K,ie.__webglTexture,0,te(w)):(K===s.TEXTURE_2D||K>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Z,K,ie.__webglTexture,$),t.bindFramebuffer(s.FRAMEBUFFER,null)}function oe(T,w,z){if(s.bindRenderbuffer(s.RENDERBUFFER,T),w.depthBuffer){const Z=w.depthTexture,K=Z&&Z.isDepthTexture?Z.type:null,$=_(w.stencilBuffer,K),be=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,he=te(w);ve(w)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,he,$,w.width,w.height):z?s.renderbufferStorageMultisample(s.RENDERBUFFER,he,$,w.width,w.height):s.renderbufferStorage(s.RENDERBUFFER,$,w.width,w.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,be,s.RENDERBUFFER,T)}else{const Z=w.textures;for(let K=0;K<Z.length;K++){const $=Z[K],be=r.convert($.format,$.colorSpace),he=r.convert($.type),ge=x($.internalFormat,be,he,$.colorSpace),We=te(w);z&&ve(w)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,We,ge,w.width,w.height):ve(w)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,We,ge,w.width,w.height):s.renderbufferStorage(s.RENDERBUFFER,ge,w.width,w.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ae(T,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(s.FRAMEBUFFER,T),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=n.get(w.depthTexture);Z.__renderTarget=w,(!Z.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),H(w.depthTexture,0);const K=Z.__webglTexture,$=te(w);if(w.depthTexture.format===is)ve(w)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,K,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,K,0);else if(w.depthTexture.format===us)ve(w)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,K,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function Ye(T){const w=n.get(T),z=T.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==T.depthTexture){const Z=T.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),Z){const K=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,Z.removeEventListener("dispose",K)};Z.addEventListener("dispose",K),w.__depthDisposeCallback=K}w.__boundDepthTexture=Z}if(T.depthTexture&&!w.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");Ae(w.__webglFramebuffer,T)}else if(z){w.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(s.FRAMEBUFFER,w.__webglFramebuffer[Z]),w.__webglDepthbuffer[Z]===void 0)w.__webglDepthbuffer[Z]=s.createRenderbuffer(),oe(w.__webglDepthbuffer[Z],T,!1);else{const K=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,$=w.__webglDepthbuffer[Z];s.bindRenderbuffer(s.RENDERBUFFER,$),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,$)}}else if(t.bindFramebuffer(s.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=s.createRenderbuffer(),oe(w.__webglDepthbuffer,T,!1);else{const Z=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,K=w.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,K),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,K)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function Te(T,w,z){const Z=n.get(T);w!==void 0&&we(Z.__webglFramebuffer,T,T.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),z!==void 0&&Ye(T)}function Je(T){const w=T.texture,z=n.get(T),Z=n.get(w);T.addEventListener("dispose",P);const K=T.textures,$=T.isWebGLCubeRenderTarget===!0,be=K.length>1;if(be||(Z.__webglTexture===void 0&&(Z.__webglTexture=s.createTexture()),Z.__version=w.version,a.memory.textures++),$){z.__webglFramebuffer=[];for(let he=0;he<6;he++)if(w.mipmaps&&w.mipmaps.length>0){z.__webglFramebuffer[he]=[];for(let ge=0;ge<w.mipmaps.length;ge++)z.__webglFramebuffer[he][ge]=s.createFramebuffer()}else z.__webglFramebuffer[he]=s.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){z.__webglFramebuffer=[];for(let he=0;he<w.mipmaps.length;he++)z.__webglFramebuffer[he]=s.createFramebuffer()}else z.__webglFramebuffer=s.createFramebuffer();if(be)for(let he=0,ge=K.length;he<ge;he++){const We=n.get(K[he]);We.__webglTexture===void 0&&(We.__webglTexture=s.createTexture(),a.memory.textures++)}if(T.samples>0&&ve(T)===!1){z.__webglMultisampledFramebuffer=s.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let he=0;he<K.length;he++){const ge=K[he];z.__webglColorRenderbuffer[he]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,z.__webglColorRenderbuffer[he]);const We=r.convert(ge.format,ge.colorSpace),ie=r.convert(ge.type),ye=x(ge.internalFormat,We,ie,ge.colorSpace,T.isXRRenderTarget===!0),De=te(T);s.renderbufferStorageMultisample(s.RENDERBUFFER,De,ye,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+he,s.RENDERBUFFER,z.__webglColorRenderbuffer[he])}s.bindRenderbuffer(s.RENDERBUFFER,null),T.depthBuffer&&(z.__webglDepthRenderbuffer=s.createRenderbuffer(),oe(z.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if($){t.bindTexture(s.TEXTURE_CUBE_MAP,Z.__webglTexture),Re(s.TEXTURE_CUBE_MAP,w);for(let he=0;he<6;he++)if(w.mipmaps&&w.mipmaps.length>0)for(let ge=0;ge<w.mipmaps.length;ge++)we(z.__webglFramebuffer[he][ge],T,w,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+he,ge);else we(z.__webglFramebuffer[he],T,w,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+he,0);m(w)&&p(s.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(be){for(let he=0,ge=K.length;he<ge;he++){const We=K[he],ie=n.get(We);t.bindTexture(s.TEXTURE_2D,ie.__webglTexture),Re(s.TEXTURE_2D,We),we(z.__webglFramebuffer,T,We,s.COLOR_ATTACHMENT0+he,s.TEXTURE_2D,0),m(We)&&p(s.TEXTURE_2D)}t.unbindTexture()}else{let he=s.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(he=T.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(he,Z.__webglTexture),Re(he,w),w.mipmaps&&w.mipmaps.length>0)for(let ge=0;ge<w.mipmaps.length;ge++)we(z.__webglFramebuffer[ge],T,w,s.COLOR_ATTACHMENT0,he,ge);else we(z.__webglFramebuffer,T,w,s.COLOR_ATTACHMENT0,he,0);m(w)&&p(he),t.unbindTexture()}T.depthBuffer&&Ye(T)}function ee(T){const w=T.textures;for(let z=0,Z=w.length;z<Z;z++){const K=w[z];if(m(K)){const $=y(T),be=n.get(K).__webglTexture;t.bindTexture($,be),p($),t.unbindTexture()}}}const Q=[],A=[];function Ee(T){if(T.samples>0){if(ve(T)===!1){const w=T.textures,z=T.width,Z=T.height;let K=s.COLOR_BUFFER_BIT;const $=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,be=n.get(T),he=w.length>1;if(he)for(let ge=0;ge<w.length;ge++)t.bindFramebuffer(s.FRAMEBUFFER,be.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ge,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,be.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ge,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,be.__webglMultisampledFramebuffer),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,be.__webglFramebuffer);for(let ge=0;ge<w.length;ge++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(K|=s.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(K|=s.STENCIL_BUFFER_BIT)),he){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,be.__webglColorRenderbuffer[ge]);const We=n.get(w[ge]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,We,0)}s.blitFramebuffer(0,0,z,Z,0,0,z,Z,K,s.NEAREST),l===!0&&(Q.length=0,A.length=0,Q.push(s.COLOR_ATTACHMENT0+ge),T.depthBuffer&&T.resolveDepthBuffer===!1&&(Q.push($),A.push($),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,A)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Q))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),he)for(let ge=0;ge<w.length;ge++){t.bindFramebuffer(s.FRAMEBUFFER,be.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ge,s.RENDERBUFFER,be.__webglColorRenderbuffer[ge]);const We=n.get(w[ge]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,be.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ge,s.TEXTURE_2D,We,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,be.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const w=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[w])}}}function te(T){return Math.min(i.maxSamples,T.samples)}function ve(T){const w=n.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function se(T){const w=a.render.frame;h.get(T)!==w&&(h.set(T,w),T.update())}function Le(T,w){const z=T.colorSpace,Z=T.format,K=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||z!==Ti&&z!==Zn&&(je.getTransfer(z)===nt?(Z!==gn||K!==kn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),w}function fe(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=I,this.setTexture2D=H,this.setTexture2DArray=B,this.setTexture3D=q,this.setTextureCube=W,this.rebindTextures=Te,this.setupRenderTarget=Je,this.updateRenderTargetMipmap=ee,this.updateMultisampleRenderTarget=Ee,this.setupDepthRenderbuffer=Ye,this.setupFrameBufferTexture=we,this.useMultisampledRTT=ve}function Sv(s,e){function t(n,i=Zn){let r;const a=je.getTransfer(i);if(n===kn)return s.UNSIGNED_BYTE;if(n===Go)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Vo)return s.UNSIGNED_SHORT_5_5_5_1;if(n===rh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===ih)return s.BYTE;if(n===sh)return s.SHORT;if(n===Bs)return s.UNSIGNED_SHORT;if(n===Ho)return s.INT;if(n===Ei)return s.UNSIGNED_INT;if(n===an)return s.FLOAT;if(n===Dn)return s.HALF_FLOAT;if(n===ah)return s.ALPHA;if(n===oh)return s.RGB;if(n===gn)return s.RGBA;if(n===lh)return s.LUMINANCE;if(n===ch)return s.LUMINANCE_ALPHA;if(n===is)return s.DEPTH_COMPONENT;if(n===us)return s.DEPTH_STENCIL;if(n===hh)return s.RED;if(n===Wo)return s.RED_INTEGER;if(n===uh)return s.RG;if(n===Xo)return s.RG_INTEGER;if(n===qo)return s.RGBA_INTEGER;if(n===Br||n===zr||n===Hr||n===Gr)if(a===nt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Br)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===zr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Br)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===zr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Hr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Gr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ro||n===ao||n===oo||n===lo)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ro)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ao)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===oo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===lo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===co||n===ho||n===uo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===co||n===ho)return a===nt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===uo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===fo||n===po||n===mo||n===go||n===vo||n===_o||n===xo||n===yo||n===Mo||n===So||n===wo||n===bo||n===Eo||n===To)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===fo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===po)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===mo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===go)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===vo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===_o)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===xo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===yo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Mo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===So)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===wo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===bo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Eo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===To)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Vr||n===Ao||n===Ro)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Vr)return a===nt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ao)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ro)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===dh||n===Co||n===Po||n===Lo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Vr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Co)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Po)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Lo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===hs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}const wv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,bv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Ev{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const i=new xt,r=e.properties.get(i);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new ai({vertexShader:wv,fragmentShader:bv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Be(new Dt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Tv extends ms{constructor(e,t){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,g=null;const v=new Ev,m=t.getContextAttributes();let p=null,y=null;const x=[],_=[],L=new J;let C=null;const P=new tn;P.viewport=new lt;const R=new tn;R.viewport=new lt;const M=[P,R],S=new qf;let b=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let ae=x[Y];return ae===void 0&&(ae=new Da,x[Y]=ae),ae.getTargetRaySpace()},this.getControllerGrip=function(Y){let ae=x[Y];return ae===void 0&&(ae=new Da,x[Y]=ae),ae.getGripSpace()},this.getHand=function(Y){let ae=x[Y];return ae===void 0&&(ae=new Da,x[Y]=ae),ae.getHandSpace()};function U(Y){const ae=_.indexOf(Y.inputSource);if(ae===-1)return;const we=x[ae];we!==void 0&&(we.update(Y.inputSource,Y.frame,c||a),we.dispatchEvent({type:Y.type,data:Y.inputSource}))}function k(){i.removeEventListener("select",U),i.removeEventListener("selectstart",U),i.removeEventListener("selectend",U),i.removeEventListener("squeeze",U),i.removeEventListener("squeezestart",U),i.removeEventListener("squeezeend",U),i.removeEventListener("end",k),i.removeEventListener("inputsourceschange",H);for(let Y=0;Y<x.length;Y++){const ae=_[Y];ae!==null&&(_[Y]=null,x[Y].disconnect(ae))}b=null,I=null,v.reset(),e.setRenderTarget(p),f=null,d=null,u=null,i=null,y=null,ze.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(L.width,L.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(p=e.getRenderTarget(),i.addEventListener("select",U),i.addEventListener("selectstart",U),i.addEventListener("selectend",U),i.addEventListener("squeeze",U),i.addEventListener("squeezestart",U),i.addEventListener("squeezeend",U),i.addEventListener("end",k),i.addEventListener("inputsourceschange",H),m.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(L),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let we=null,oe=null,Ae=null;m.depth&&(Ae=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,we=m.stencil?us:is,oe=m.stencil?hs:Ei);const Ye={colorFormat:t.RGBA8,depthFormat:Ae,scaleFactor:r};u=new XRWebGLBinding(i,t),d=u.createProjectionLayer(Ye),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Ai(d.textureWidth,d.textureHeight,{format:gn,type:kn,depthTexture:new Eh(d.textureWidth,d.textureHeight,oe,void 0,void 0,void 0,void 0,void 0,void 0,we),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const we={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,t,we),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Ai(f.framebufferWidth,f.framebufferHeight,{format:gn,type:kn,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),ze.setContext(i),ze.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function H(Y){for(let ae=0;ae<Y.removed.length;ae++){const we=Y.removed[ae],oe=_.indexOf(we);oe>=0&&(_[oe]=null,x[oe].disconnect(we))}for(let ae=0;ae<Y.added.length;ae++){const we=Y.added[ae];let oe=_.indexOf(we);if(oe===-1){for(let Ye=0;Ye<x.length;Ye++)if(Ye>=_.length){_.push(we),oe=Ye;break}else if(_[Ye]===null){_[Ye]=we,oe=Ye;break}if(oe===-1)break}const Ae=x[oe];Ae&&Ae.connect(we)}}const B=new D,q=new D;function W(Y,ae,we){B.setFromMatrixPosition(ae.matrixWorld),q.setFromMatrixPosition(we.matrixWorld);const oe=B.distanceTo(q),Ae=ae.projectionMatrix.elements,Ye=we.projectionMatrix.elements,Te=Ae[14]/(Ae[10]-1),Je=Ae[14]/(Ae[10]+1),ee=(Ae[9]+1)/Ae[5],Q=(Ae[9]-1)/Ae[5],A=(Ae[8]-1)/Ae[0],Ee=(Ye[8]+1)/Ye[0],te=Te*A,ve=Te*Ee,se=oe/(-A+Ee),Le=se*-A;if(ae.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Le),Y.translateZ(se),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),Ae[10]===-1)Y.projectionMatrix.copy(ae.projectionMatrix),Y.projectionMatrixInverse.copy(ae.projectionMatrixInverse);else{const fe=Te+se,T=Je+se,w=te-Le,z=ve+(oe-Le),Z=ee*Je/T*fe,K=Q*Je/T*fe;Y.projectionMatrix.makePerspective(w,z,Z,K,fe,T),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function re(Y,ae){ae===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(ae.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;let ae=Y.near,we=Y.far;v.texture!==null&&(v.depthNear>0&&(ae=v.depthNear),v.depthFar>0&&(we=v.depthFar)),S.near=R.near=P.near=ae,S.far=R.far=P.far=we,(b!==S.near||I!==S.far)&&(i.updateRenderState({depthNear:S.near,depthFar:S.far}),b=S.near,I=S.far),P.layers.mask=Y.layers.mask|2,R.layers.mask=Y.layers.mask|4,S.layers.mask=P.layers.mask|R.layers.mask;const oe=Y.parent,Ae=S.cameras;re(S,oe);for(let Ye=0;Ye<Ae.length;Ye++)re(Ae[Ye],oe);Ae.length===2?W(S,P,R):S.projectionMatrix.copy(P.projectionMatrix),le(Y,S,oe)};function le(Y,ae,we){we===null?Y.matrix.copy(ae.matrixWorld):(Y.matrix.copy(we.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(ae.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(ae.projectionMatrix),Y.projectionMatrixInverse.copy(ae.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=zs*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(S)};let xe=null;function Re(Y,ae){if(h=ae.getViewerPose(c||a),g=ae,h!==null){const we=h.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let oe=!1;we.length!==S.cameras.length&&(S.cameras.length=0,oe=!0);for(let Te=0;Te<we.length;Te++){const Je=we[Te];let ee=null;if(f!==null)ee=f.getViewport(Je);else{const A=u.getViewSubImage(d,Je);ee=A.viewport,Te===0&&(e.setRenderTargetTextures(y,A.colorTexture,d.ignoreDepthValues?void 0:A.depthStencilTexture),e.setRenderTarget(y))}let Q=M[Te];Q===void 0&&(Q=new tn,Q.layers.enable(Te),Q.viewport=new lt,M[Te]=Q),Q.matrix.fromArray(Je.transform.matrix),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.projectionMatrix.fromArray(Je.projectionMatrix),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert(),Q.viewport.set(ee.x,ee.y,ee.width,ee.height),Te===0&&(S.matrix.copy(Q.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),oe===!0&&S.cameras.push(Q)}const Ae=i.enabledFeatures;if(Ae&&Ae.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&u){const Te=u.getDepthInformation(we[0]);Te&&Te.isValid&&Te.texture&&v.init(e,Te,i.renderState)}}for(let we=0;we<x.length;we++){const oe=_[we],Ae=x[we];oe!==null&&Ae!==void 0&&Ae.update(oe,ae,c||a)}xe&&xe(Y,ae),ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ae}),g=null}const ze=new Fh;ze.setAnimationLoop(Re),this.setAnimationLoop=function(Y){xe=Y},this.dispose=function(){}}}const mi=new vn,Av=new ot;function Rv(s,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Mh(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,y,x,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,_)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),v(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,y,x):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Bt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Bt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=e.get(p),x=y.envMap,_=y.envMapRotation;x&&(m.envMap.value=x,mi.copy(_),mi.x*=-1,mi.y*=-1,mi.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(mi.y*=-1,mi.z*=-1),m.envMapRotation.value.setFromMatrix4(Av.makeRotationFromEuler(mi)),m.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=x*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Bt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const y=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Cv(s,e,t,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,x){const _=x.program;n.uniformBlockBinding(y,_)}function c(y,x){let _=i[y.id];_===void 0&&(g(y),_=h(y),i[y.id]=_,y.addEventListener("dispose",m));const L=x.program;n.updateUBOMapping(y,L);const C=e.render.frame;r[y.id]!==C&&(d(y),r[y.id]=C)}function h(y){const x=u();y.__bindingPointIndex=x;const _=s.createBuffer(),L=y.__size,C=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,_),s.bufferData(s.UNIFORM_BUFFER,L,C),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,x,_),_}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const x=i[y.id],_=y.uniforms,L=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,x);for(let C=0,P=_.length;C<P;C++){const R=Array.isArray(_[C])?_[C]:[_[C]];for(let M=0,S=R.length;M<S;M++){const b=R[M];if(f(b,C,M,L)===!0){const I=b.__offset,U=Array.isArray(b.value)?b.value:[b.value];let k=0;for(let H=0;H<U.length;H++){const B=U[H],q=v(B);typeof B=="number"||typeof B=="boolean"?(b.__data[0]=B,s.bufferSubData(s.UNIFORM_BUFFER,I+k,b.__data)):B.isMatrix3?(b.__data[0]=B.elements[0],b.__data[1]=B.elements[1],b.__data[2]=B.elements[2],b.__data[3]=0,b.__data[4]=B.elements[3],b.__data[5]=B.elements[4],b.__data[6]=B.elements[5],b.__data[7]=0,b.__data[8]=B.elements[6],b.__data[9]=B.elements[7],b.__data[10]=B.elements[8],b.__data[11]=0):(B.toArray(b.__data,k),k+=q.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,I,b.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(y,x,_,L){const C=y.value,P=x+"_"+_;if(L[P]===void 0)return typeof C=="number"||typeof C=="boolean"?L[P]=C:L[P]=C.clone(),!0;{const R=L[P];if(typeof C=="number"||typeof C=="boolean"){if(R!==C)return L[P]=C,!0}else if(R.equals(C)===!1)return R.copy(C),!0}return!1}function g(y){const x=y.uniforms;let _=0;const L=16;for(let P=0,R=x.length;P<R;P++){const M=Array.isArray(x[P])?x[P]:[x[P]];for(let S=0,b=M.length;S<b;S++){const I=M[S],U=Array.isArray(I.value)?I.value:[I.value];for(let k=0,H=U.length;k<H;k++){const B=U[k],q=v(B),W=_%L,re=W%q.boundary,le=W+re;_+=re,le!==0&&L-le<q.storage&&(_+=L-le),I.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=_,_+=q.storage}}}const C=_%L;return C>0&&(_+=L-C),y.__size=_,y.__cache={},this}function v(y){const x={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(x.boundary=4,x.storage=4):y.isVector2?(x.boundary=8,x.storage=8):y.isVector3||y.isColor?(x.boundary=16,x.storage=12):y.isVector4?(x.boundary=16,x.storage=16):y.isMatrix3?(x.boundary=48,x.storage=48):y.isMatrix4?(x.boundary=64,x.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),x}function m(y){const x=y.target;x.removeEventListener("dispose",m);const _=a.indexOf(x.__bindingPointIndex);a.splice(_,1),s.deleteBuffer(i[x.id]),delete i[x.id],delete r[x.id]}function p(){for(const y in i)s.deleteBuffer(i[y]);a=[],i={},r={}}return{bind:l,update:c,dispose:p}}class Pv{constructor(e={}){const{canvas:t=wd(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const y=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=pt,this.toneMapping=ni,this.toneMappingExposure=1;const _=this;let L=!1,C=0,P=0,R=null,M=-1,S=null;const b=new lt,I=new lt;let U=null;const k=new Xe(0);let H=0,B=t.width,q=t.height,W=1,re=null,le=null;const xe=new lt(0,0,B,q),Re=new lt(0,0,B,q);let ze=!1;const Y=new Ko;let ae=!1,we=!1;this.transmissionResolutionScale=1;const oe=new ot,Ae=new ot,Ye=new D,Te=new lt,Je={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let ee=!1;function Q(){return R===null?W:1}let A=n;function Ee(E,F){return t.getContext(E,F)}try{const E={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${zo}`),t.addEventListener("webglcontextlost",j,!1),t.addEventListener("webglcontextrestored",me,!1),t.addEventListener("webglcontextcreationerror",pe,!1),A===null){const F="webgl2";if(A=Ee(F,E),A===null)throw Ee(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let te,ve,se,Le,fe,T,w,z,Z,K,$,be,he,ge,We,ie,ye,De,Ie,Me,qe,He,st,N;function ue(){te=new zg(A),te.init(),He=new Sv(A,te),ve=new Ig(A,te,e,He),se=new yv(A,te),ve.reverseDepthBuffer&&d&&se.buffers.depth.setReversed(!0),Le=new Vg(A),fe=new ov,T=new Mv(A,te,se,fe,ve,He,Le),w=new Ng(_),z=new Bg(_),Z=new $f(A),st=new Lg(A,Z),K=new Hg(A,Z,Le,st),$=new Xg(A,K,Z,Le),Ie=new Wg(A,ve,T),ie=new Ug(fe),be=new av(_,w,z,te,ve,st,ie),he=new Rv(_,fe),ge=new cv,We=new mv(te),De=new Pg(_,w,z,se,$,f,l),ye=new _v(_,$,ve),N=new Cv(A,Le,ve,se),Me=new Dg(A,te,Le),qe=new Gg(A,te,Le),Le.programs=be.programs,_.capabilities=ve,_.extensions=te,_.properties=fe,_.renderLists=ge,_.shadowMap=ye,_.state=se,_.info=Le}ue();const X=new Tv(_,A);this.xr=X,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){const E=te.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=te.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(E){E!==void 0&&(W=E,this.setSize(B,q,!1))},this.getSize=function(E){return E.set(B,q)},this.setSize=function(E,F,G=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=E,q=F,t.width=Math.floor(E*W),t.height=Math.floor(F*W),G===!0&&(t.style.width=E+"px",t.style.height=F+"px"),this.setViewport(0,0,E,F)},this.getDrawingBufferSize=function(E){return E.set(B*W,q*W).floor()},this.setDrawingBufferSize=function(E,F,G){B=E,q=F,W=G,t.width=Math.floor(E*G),t.height=Math.floor(F*G),this.setViewport(0,0,E,F)},this.getCurrentViewport=function(E){return E.copy(b)},this.getViewport=function(E){return E.copy(xe)},this.setViewport=function(E,F,G,V){E.isVector4?xe.set(E.x,E.y,E.z,E.w):xe.set(E,F,G,V),se.viewport(b.copy(xe).multiplyScalar(W).round())},this.getScissor=function(E){return E.copy(Re)},this.setScissor=function(E,F,G,V){E.isVector4?Re.set(E.x,E.y,E.z,E.w):Re.set(E,F,G,V),se.scissor(I.copy(Re).multiplyScalar(W).round())},this.getScissorTest=function(){return ze},this.setScissorTest=function(E){se.setScissorTest(ze=E)},this.setOpaqueSort=function(E){re=E},this.setTransparentSort=function(E){le=E},this.getClearColor=function(E){return E.copy(De.getClearColor())},this.setClearColor=function(){De.setClearColor(...arguments)},this.getClearAlpha=function(){return De.getClearAlpha()},this.setClearAlpha=function(){De.setClearAlpha(...arguments)},this.clear=function(E=!0,F=!0,G=!0){let V=0;if(E){let O=!1;if(R!==null){const ne=R.texture.format;O=ne===qo||ne===Xo||ne===Wo}if(O){const ne=R.texture.type,de=ne===kn||ne===Ei||ne===Bs||ne===hs||ne===Go||ne===Vo,_e=De.getClearColor(),Se=De.getClearAlpha(),Ue=_e.r,Ne=_e.g,Ce=_e.b;de?(g[0]=Ue,g[1]=Ne,g[2]=Ce,g[3]=Se,A.clearBufferuiv(A.COLOR,0,g)):(v[0]=Ue,v[1]=Ne,v[2]=Ce,v[3]=Se,A.clearBufferiv(A.COLOR,0,v))}else V|=A.COLOR_BUFFER_BIT}F&&(V|=A.DEPTH_BUFFER_BIT),G&&(V|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),A.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",j,!1),t.removeEventListener("webglcontextrestored",me,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),De.dispose(),ge.dispose(),We.dispose(),fe.dispose(),w.dispose(),z.dispose(),$.dispose(),st.dispose(),N.dispose(),be.dispose(),X.dispose(),X.removeEventListener("sessionstart",fl),X.removeEventListener("sessionend",pl),li.stop()};function j(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),L=!0}function me(){console.log("THREE.WebGLRenderer: Context Restored."),L=!1;const E=Le.autoReset,F=ye.enabled,G=ye.autoUpdate,V=ye.needsUpdate,O=ye.type;ue(),Le.autoReset=E,ye.enabled=F,ye.autoUpdate=G,ye.needsUpdate=V,ye.type=O}function pe(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Oe(E){const F=E.target;F.removeEventListener("dispose",Oe),ut(F)}function ut(E){Rt(E),fe.remove(E)}function Rt(E){const F=fe.get(E).programs;F!==void 0&&(F.forEach(function(G){be.releaseProgram(G)}),E.isShaderMaterial&&be.releaseShaderCache(E))}this.renderBufferDirect=function(E,F,G,V,O,ne){F===null&&(F=Je);const de=O.isMesh&&O.matrixWorld.determinant()<0,_e=au(E,F,G,V,O);se.setMaterial(V,de);let Se=G.index,Ue=1;if(V.wireframe===!0){if(Se=K.getWireframeAttribute(G),Se===void 0)return;Ue=2}const Ne=G.drawRange,Ce=G.attributes.position;let Ze=Ne.start*Ue,Ke=(Ne.start+Ne.count)*Ue;ne!==null&&(Ze=Math.max(Ze,ne.start*Ue),Ke=Math.min(Ke,(ne.start+ne.count)*Ue)),Se!==null?(Ze=Math.max(Ze,0),Ke=Math.min(Ke,Se.count)):Ce!=null&&(Ze=Math.max(Ze,0),Ke=Math.min(Ke,Ce.count));const mt=Ke-Ze;if(mt<0||mt===1/0)return;st.setup(O,V,_e,G,Se);let dt,$e=Me;if(Se!==null&&(dt=Z.get(Se),$e=qe,$e.setIndex(dt)),O.isMesh)V.wireframe===!0?(se.setLineWidth(V.wireframeLinewidth*Q()),$e.setMode(A.LINES)):$e.setMode(A.TRIANGLES);else if(O.isLine){let Pe=V.linewidth;Pe===void 0&&(Pe=1),se.setLineWidth(Pe*Q()),O.isLineSegments?$e.setMode(A.LINES):O.isLineLoop?$e.setMode(A.LINE_LOOP):$e.setMode(A.LINE_STRIP)}else O.isPoints?$e.setMode(A.POINTS):O.isSprite&&$e.setMode(A.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)xi("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),$e.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(te.get("WEBGL_multi_draw"))$e.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const Pe=O._multiDrawStarts,Tt=O._multiDrawCounts,Qe=O._multiDrawCount,ln=Se?Z.get(Se).bytesPerElement:1,Ii=fe.get(V).currentProgram.getUniforms();for(let zt=0;zt<Qe;zt++)Ii.setValue(A,"_gl_DrawID",zt),$e.render(Pe[zt]/ln,Tt[zt])}else if(O.isInstancedMesh)$e.renderInstances(Ze,mt,O.count);else if(G.isInstancedBufferGeometry){const Pe=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Tt=Math.min(G.instanceCount,Pe);$e.renderInstances(Ze,mt,Tt)}else $e.render(Ze,mt)};function tt(E,F,G){E.transparent===!0&&E.side===at&&E.forceSinglePass===!1?(E.side=Bt,E.needsUpdate=!0,sr(E,F,G),E.side=si,E.needsUpdate=!0,sr(E,F,G),E.side=at):sr(E,F,G)}this.compile=function(E,F,G=null){G===null&&(G=E),p=We.get(G),p.init(F),x.push(p),G.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),E!==G&&E.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();const V=new Set;return E.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const ne=O.material;if(ne)if(Array.isArray(ne))for(let de=0;de<ne.length;de++){const _e=ne[de];tt(_e,G,O),V.add(_e)}else tt(ne,G,O),V.add(ne)}),p=x.pop(),V},this.compileAsync=function(E,F,G=null){const V=this.compile(E,F,G);return new Promise(O=>{function ne(){if(V.forEach(function(de){fe.get(de).currentProgram.isReady()&&V.delete(de)}),V.size===0){O(E);return}setTimeout(ne,10)}te.get("KHR_parallel_shader_compile")!==null?ne():setTimeout(ne,10)})};let on=null;function Sn(E){on&&on(E)}function fl(){li.stop()}function pl(){li.start()}const li=new Fh;li.setAnimationLoop(Sn),typeof self<"u"&&li.setContext(self),this.setAnimationLoop=function(E){on=E,X.setAnimationLoop(E),E===null?li.stop():li.start()},X.addEventListener("sessionstart",fl),X.addEventListener("sessionend",pl),this.render=function(E,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(F),F=X.getCamera()),E.isScene===!0&&E.onBeforeRender(_,E,F,R),p=We.get(E,x.length),p.init(F),x.push(p),Ae.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Y.setFromProjectionMatrix(Ae),we=this.localClippingEnabled,ae=ie.init(this.clippingPlanes,we),m=ge.get(E,y.length),m.init(),y.push(m),X.enabled===!0&&X.isPresenting===!0){const ne=_.xr.getDepthSensingMesh();ne!==null&&ca(ne,F,-1/0,_.sortObjects)}ca(E,F,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(re,le),ee=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,ee&&De.addToRenderList(m,E),this.info.render.frame++,ae===!0&&ie.beginShadows();const G=p.state.shadowsArray;ye.render(G,E,F),ae===!0&&ie.endShadows(),this.info.autoReset===!0&&this.info.reset();const V=m.opaque,O=m.transmissive;if(p.setupLights(),F.isArrayCamera){const ne=F.cameras;if(O.length>0)for(let de=0,_e=ne.length;de<_e;de++){const Se=ne[de];gl(V,O,E,Se)}ee&&De.render(E);for(let de=0,_e=ne.length;de<_e;de++){const Se=ne[de];ml(m,E,Se,Se.viewport)}}else O.length>0&&gl(V,O,E,F),ee&&De.render(E),ml(m,E,F);R!==null&&P===0&&(T.updateMultisampleRenderTarget(R),T.updateRenderTargetMipmap(R)),E.isScene===!0&&E.onAfterRender(_,E,F),st.resetDefaultState(),M=-1,S=null,x.pop(),x.length>0?(p=x[x.length-1],ae===!0&&ie.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function ca(E,F,G,V){if(E.visible===!1)return;if(E.layers.test(F.layers)){if(E.isGroup)G=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(F);else if(E.isLight)p.pushLight(E),E.castShadow&&p.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||Y.intersectsSprite(E)){V&&Te.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ae);const de=$.update(E),_e=E.material;_e.visible&&m.push(E,de,_e,G,Te.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||Y.intersectsObject(E))){const de=$.update(E),_e=E.material;if(V&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Te.copy(E.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),Te.copy(de.boundingSphere.center)),Te.applyMatrix4(E.matrixWorld).applyMatrix4(Ae)),Array.isArray(_e)){const Se=de.groups;for(let Ue=0,Ne=Se.length;Ue<Ne;Ue++){const Ce=Se[Ue],Ze=_e[Ce.materialIndex];Ze&&Ze.visible&&m.push(E,de,Ze,G,Te.z,Ce)}}else _e.visible&&m.push(E,de,_e,G,Te.z,null)}}const ne=E.children;for(let de=0,_e=ne.length;de<_e;de++)ca(ne[de],F,G,V)}function ml(E,F,G,V){const O=E.opaque,ne=E.transmissive,de=E.transparent;p.setupLightsView(G),ae===!0&&ie.setGlobalState(_.clippingPlanes,G),V&&se.viewport(b.copy(V)),O.length>0&&ir(O,F,G),ne.length>0&&ir(ne,F,G),de.length>0&&ir(de,F,G),se.buffers.depth.setTest(!0),se.buffers.depth.setMask(!0),se.buffers.color.setMask(!0),se.setPolygonOffset(!1)}function gl(E,F,G,V){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[V.id]===void 0&&(p.state.transmissionRenderTarget[V.id]=new Ai(1,1,{generateMipmaps:!0,type:te.has("EXT_color_buffer_half_float")||te.has("EXT_color_buffer_float")?Dn:kn,minFilter:jn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:je.workingColorSpace}));const ne=p.state.transmissionRenderTarget[V.id],de=V.viewport||b;ne.setSize(de.z*_.transmissionResolutionScale,de.w*_.transmissionResolutionScale);const _e=_.getRenderTarget();_.setRenderTarget(ne),_.getClearColor(k),H=_.getClearAlpha(),H<1&&_.setClearColor(16777215,.5),_.clear(),ee&&De.render(G);const Se=_.toneMapping;_.toneMapping=ni;const Ue=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),p.setupLightsView(V),ae===!0&&ie.setGlobalState(_.clippingPlanes,V),ir(E,G,V),T.updateMultisampleRenderTarget(ne),T.updateRenderTargetMipmap(ne),te.has("WEBGL_multisampled_render_to_texture")===!1){let Ne=!1;for(let Ce=0,Ze=F.length;Ce<Ze;Ce++){const Ke=F[Ce],mt=Ke.object,dt=Ke.geometry,$e=Ke.material,Pe=Ke.group;if($e.side===at&&mt.layers.test(V.layers)){const Tt=$e.side;$e.side=Bt,$e.needsUpdate=!0,vl(mt,G,V,dt,$e,Pe),$e.side=Tt,$e.needsUpdate=!0,Ne=!0}}Ne===!0&&(T.updateMultisampleRenderTarget(ne),T.updateRenderTargetMipmap(ne))}_.setRenderTarget(_e),_.setClearColor(k,H),Ue!==void 0&&(V.viewport=Ue),_.toneMapping=Se}function ir(E,F,G){const V=F.isScene===!0?F.overrideMaterial:null;for(let O=0,ne=E.length;O<ne;O++){const de=E[O],_e=de.object,Se=de.geometry,Ue=V===null?de.material:V,Ne=de.group;_e.layers.test(G.layers)&&vl(_e,F,G,Se,Ue,Ne)}}function vl(E,F,G,V,O,ne){E.onBeforeRender(_,F,G,V,O,ne),E.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),O.onBeforeRender(_,F,G,V,E,ne),O.transparent===!0&&O.side===at&&O.forceSinglePass===!1?(O.side=Bt,O.needsUpdate=!0,_.renderBufferDirect(G,F,V,O,E,ne),O.side=si,O.needsUpdate=!0,_.renderBufferDirect(G,F,V,O,E,ne),O.side=at):_.renderBufferDirect(G,F,V,O,E,ne),E.onAfterRender(_,F,G,V,O,ne)}function sr(E,F,G){F.isScene!==!0&&(F=Je);const V=fe.get(E),O=p.state.lights,ne=p.state.shadowsArray,de=O.state.version,_e=be.getParameters(E,O.state,ne,F,G),Se=be.getProgramCacheKey(_e);let Ue=V.programs;V.environment=E.isMeshStandardMaterial?F.environment:null,V.fog=F.fog,V.envMap=(E.isMeshStandardMaterial?z:w).get(E.envMap||V.environment),V.envMapRotation=V.environment!==null&&E.envMap===null?F.environmentRotation:E.envMapRotation,Ue===void 0&&(E.addEventListener("dispose",Oe),Ue=new Map,V.programs=Ue);let Ne=Ue.get(Se);if(Ne!==void 0){if(V.currentProgram===Ne&&V.lightsStateVersion===de)return xl(E,_e),Ne}else _e.uniforms=be.getUniforms(E),E.onBeforeCompile(_e,_),Ne=be.acquireProgram(_e,Se),Ue.set(Se,Ne),V.uniforms=_e.uniforms;const Ce=V.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ce.clippingPlanes=ie.uniform),xl(E,_e),V.needsLights=lu(E),V.lightsStateVersion=de,V.needsLights&&(Ce.ambientLightColor.value=O.state.ambient,Ce.lightProbe.value=O.state.probe,Ce.directionalLights.value=O.state.directional,Ce.directionalLightShadows.value=O.state.directionalShadow,Ce.spotLights.value=O.state.spot,Ce.spotLightShadows.value=O.state.spotShadow,Ce.rectAreaLights.value=O.state.rectArea,Ce.ltc_1.value=O.state.rectAreaLTC1,Ce.ltc_2.value=O.state.rectAreaLTC2,Ce.pointLights.value=O.state.point,Ce.pointLightShadows.value=O.state.pointShadow,Ce.hemisphereLights.value=O.state.hemi,Ce.directionalShadowMap.value=O.state.directionalShadowMap,Ce.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Ce.spotShadowMap.value=O.state.spotShadowMap,Ce.spotLightMatrix.value=O.state.spotLightMatrix,Ce.spotLightMap.value=O.state.spotLightMap,Ce.pointShadowMap.value=O.state.pointShadowMap,Ce.pointShadowMatrix.value=O.state.pointShadowMatrix),V.currentProgram=Ne,V.uniformsList=null,Ne}function _l(E){if(E.uniformsList===null){const F=E.currentProgram.getUniforms();E.uniformsList=Wr.seqWithValue(F.seq,E.uniforms)}return E.uniformsList}function xl(E,F){const G=fe.get(E);G.outputColorSpace=F.outputColorSpace,G.batching=F.batching,G.batchingColor=F.batchingColor,G.instancing=F.instancing,G.instancingColor=F.instancingColor,G.instancingMorph=F.instancingMorph,G.skinning=F.skinning,G.morphTargets=F.morphTargets,G.morphNormals=F.morphNormals,G.morphColors=F.morphColors,G.morphTargetsCount=F.morphTargetsCount,G.numClippingPlanes=F.numClippingPlanes,G.numIntersection=F.numClipIntersection,G.vertexAlphas=F.vertexAlphas,G.vertexTangents=F.vertexTangents,G.toneMapping=F.toneMapping}function au(E,F,G,V,O){F.isScene!==!0&&(F=Je),T.resetTextureUnits();const ne=F.fog,de=V.isMeshStandardMaterial?F.environment:null,_e=R===null?_.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:Ti,Se=(V.isMeshStandardMaterial?z:w).get(V.envMap||de),Ue=V.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ne=!!G.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Ce=!!G.morphAttributes.position,Ze=!!G.morphAttributes.normal,Ke=!!G.morphAttributes.color;let mt=ni;V.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(mt=_.toneMapping);const dt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,$e=dt!==void 0?dt.length:0,Pe=fe.get(V),Tt=p.state.lights;if(ae===!0&&(we===!0||E!==S)){const It=E===S&&V.id===M;ie.setState(V,E,It)}let Qe=!1;V.version===Pe.__version?(Pe.needsLights&&Pe.lightsStateVersion!==Tt.state.version||Pe.outputColorSpace!==_e||O.isBatchedMesh&&Pe.batching===!1||!O.isBatchedMesh&&Pe.batching===!0||O.isBatchedMesh&&Pe.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Pe.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Pe.instancing===!1||!O.isInstancedMesh&&Pe.instancing===!0||O.isSkinnedMesh&&Pe.skinning===!1||!O.isSkinnedMesh&&Pe.skinning===!0||O.isInstancedMesh&&Pe.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Pe.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Pe.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Pe.instancingMorph===!1&&O.morphTexture!==null||Pe.envMap!==Se||V.fog===!0&&Pe.fog!==ne||Pe.numClippingPlanes!==void 0&&(Pe.numClippingPlanes!==ie.numPlanes||Pe.numIntersection!==ie.numIntersection)||Pe.vertexAlphas!==Ue||Pe.vertexTangents!==Ne||Pe.morphTargets!==Ce||Pe.morphNormals!==Ze||Pe.morphColors!==Ke||Pe.toneMapping!==mt||Pe.morphTargetsCount!==$e)&&(Qe=!0):(Qe=!0,Pe.__version=V.version);let ln=Pe.currentProgram;Qe===!0&&(ln=sr(V,F,O));let Ii=!1,zt=!1,xs=!1;const rt=ln.getUniforms(),Yt=Pe.uniforms;if(se.useProgram(ln.program)&&(Ii=!0,zt=!0,xs=!0),V.id!==M&&(M=V.id,zt=!0),Ii||S!==E){se.buffers.depth.getReversed()?(oe.copy(E.projectionMatrix),Ed(oe),Td(oe),rt.setValue(A,"projectionMatrix",oe)):rt.setValue(A,"projectionMatrix",E.projectionMatrix),rt.setValue(A,"viewMatrix",E.matrixWorldInverse);const kt=rt.map.cameraPosition;kt!==void 0&&kt.setValue(A,Ye.setFromMatrixPosition(E.matrixWorld)),ve.logarithmicDepthBuffer&&rt.setValue(A,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&rt.setValue(A,"isOrthographic",E.isOrthographicCamera===!0),S!==E&&(S=E,zt=!0,xs=!0)}if(O.isSkinnedMesh){rt.setOptional(A,O,"bindMatrix"),rt.setOptional(A,O,"bindMatrixInverse");const It=O.skeleton;It&&(It.boneTexture===null&&It.computeBoneTexture(),rt.setValue(A,"boneTexture",It.boneTexture,T))}O.isBatchedMesh&&(rt.setOptional(A,O,"batchingTexture"),rt.setValue(A,"batchingTexture",O._matricesTexture,T),rt.setOptional(A,O,"batchingIdTexture"),rt.setValue(A,"batchingIdTexture",O._indirectTexture,T),rt.setOptional(A,O,"batchingColorTexture"),O._colorsTexture!==null&&rt.setValue(A,"batchingColorTexture",O._colorsTexture,T));const Zt=G.morphAttributes;if((Zt.position!==void 0||Zt.normal!==void 0||Zt.color!==void 0)&&Ie.update(O,G,ln),(zt||Pe.receiveShadow!==O.receiveShadow)&&(Pe.receiveShadow=O.receiveShadow,rt.setValue(A,"receiveShadow",O.receiveShadow)),V.isMeshGouraudMaterial&&V.envMap!==null&&(Yt.envMap.value=Se,Yt.flipEnvMap.value=Se.isCubeTexture&&Se.isRenderTargetTexture===!1?-1:1),V.isMeshStandardMaterial&&V.envMap===null&&F.environment!==null&&(Yt.envMapIntensity.value=F.environmentIntensity),zt&&(rt.setValue(A,"toneMappingExposure",_.toneMappingExposure),Pe.needsLights&&ou(Yt,xs),ne&&V.fog===!0&&he.refreshFogUniforms(Yt,ne),he.refreshMaterialUniforms(Yt,V,W,q,p.state.transmissionRenderTarget[E.id]),Wr.upload(A,_l(Pe),Yt,T)),V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Wr.upload(A,_l(Pe),Yt,T),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&rt.setValue(A,"center",O.center),rt.setValue(A,"modelViewMatrix",O.modelViewMatrix),rt.setValue(A,"normalMatrix",O.normalMatrix),rt.setValue(A,"modelMatrix",O.matrixWorld),V.isShaderMaterial||V.isRawShaderMaterial){const It=V.uniformsGroups;for(let kt=0,ha=It.length;kt<ha;kt++){const ci=It[kt];N.update(ci,ln),N.bind(ci,ln)}}return ln}function ou(E,F){E.ambientLightColor.needsUpdate=F,E.lightProbe.needsUpdate=F,E.directionalLights.needsUpdate=F,E.directionalLightShadows.needsUpdate=F,E.pointLights.needsUpdate=F,E.pointLightShadows.needsUpdate=F,E.spotLights.needsUpdate=F,E.spotLightShadows.needsUpdate=F,E.rectAreaLights.needsUpdate=F,E.hemisphereLights.needsUpdate=F}function lu(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(E,F,G){fe.get(E.texture).__webglTexture=F,fe.get(E.depthTexture).__webglTexture=G;const V=fe.get(E);V.__hasExternalTextures=!0,V.__autoAllocateDepthBuffer=G===void 0,V.__autoAllocateDepthBuffer||te.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),V.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,F){const G=fe.get(E);G.__webglFramebuffer=F,G.__useDefaultFramebuffer=F===void 0};const cu=A.createFramebuffer();this.setRenderTarget=function(E,F=0,G=0){R=E,C=F,P=G;let V=!0,O=null,ne=!1,de=!1;if(E){const Se=fe.get(E);if(Se.__useDefaultFramebuffer!==void 0)se.bindFramebuffer(A.FRAMEBUFFER,null),V=!1;else if(Se.__webglFramebuffer===void 0)T.setupRenderTarget(E);else if(Se.__hasExternalTextures)T.rebindTextures(E,fe.get(E.texture).__webglTexture,fe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Ce=E.depthTexture;if(Se.__boundDepthTexture!==Ce){if(Ce!==null&&fe.has(Ce)&&(E.width!==Ce.image.width||E.height!==Ce.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(E)}}const Ue=E.texture;(Ue.isData3DTexture||Ue.isDataArrayTexture||Ue.isCompressedArrayTexture)&&(de=!0);const Ne=fe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Ne[F])?O=Ne[F][G]:O=Ne[F],ne=!0):E.samples>0&&T.useMultisampledRTT(E)===!1?O=fe.get(E).__webglMultisampledFramebuffer:Array.isArray(Ne)?O=Ne[G]:O=Ne,b.copy(E.viewport),I.copy(E.scissor),U=E.scissorTest}else b.copy(xe).multiplyScalar(W).floor(),I.copy(Re).multiplyScalar(W).floor(),U=ze;if(G!==0&&(O=cu),se.bindFramebuffer(A.FRAMEBUFFER,O)&&V&&se.drawBuffers(E,O),se.viewport(b),se.scissor(I),se.setScissorTest(U),ne){const Se=fe.get(E.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+F,Se.__webglTexture,G)}else if(de){const Se=fe.get(E.texture),Ue=F;A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,Se.__webglTexture,G,Ue)}else if(E!==null&&G!==0){const Se=fe.get(E.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Se.__webglTexture,G)}M=-1},this.readRenderTargetPixels=function(E,F,G,V,O,ne,de){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=fe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&de!==void 0&&(_e=_e[de]),_e){se.bindFramebuffer(A.FRAMEBUFFER,_e);try{const Se=E.texture,Ue=Se.format,Ne=Se.type;if(!ve.textureFormatReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ve.textureTypeReadable(Ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=E.width-V&&G>=0&&G<=E.height-O&&A.readPixels(F,G,V,O,He.convert(Ue),He.convert(Ne),ne)}finally{const Se=R!==null?fe.get(R).__webglFramebuffer:null;se.bindFramebuffer(A.FRAMEBUFFER,Se)}}},this.readRenderTargetPixelsAsync=async function(E,F,G,V,O,ne,de){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=fe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&de!==void 0&&(_e=_e[de]),_e){const Se=E.texture,Ue=Se.format,Ne=Se.type;if(!ve.textureFormatReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ve.textureTypeReadable(Ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=E.width-V&&G>=0&&G<=E.height-O){se.bindFramebuffer(A.FRAMEBUFFER,_e);const Ce=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,Ce),A.bufferData(A.PIXEL_PACK_BUFFER,ne.byteLength,A.STREAM_READ),A.readPixels(F,G,V,O,He.convert(Ue),He.convert(Ne),0);const Ze=R!==null?fe.get(R).__webglFramebuffer:null;se.bindFramebuffer(A.FRAMEBUFFER,Ze);const Ke=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await bd(A,Ke,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,Ce),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,ne),A.deleteBuffer(Ce),A.deleteSync(Ke),ne}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,F=null,G=0){E.isTexture!==!0&&(xi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,E=arguments[1]);const V=Math.pow(2,-G),O=Math.floor(E.image.width*V),ne=Math.floor(E.image.height*V),de=F!==null?F.x:0,_e=F!==null?F.y:0;T.setTexture2D(E,0),A.copyTexSubImage2D(A.TEXTURE_2D,G,0,0,de,_e,O,ne),se.unbindTexture()};const hu=A.createFramebuffer(),uu=A.createFramebuffer();this.copyTextureToTexture=function(E,F,G=null,V=null,O=0,ne=null){E.isTexture!==!0&&(xi("WebGLRenderer: copyTextureToTexture function signature has changed."),V=arguments[0]||null,E=arguments[1],F=arguments[2],ne=arguments[3]||0,G=null),ne===null&&(O!==0?(xi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ne=O,O=0):ne=0);let de,_e,Se,Ue,Ne,Ce,Ze,Ke,mt;const dt=E.isCompressedTexture?E.mipmaps[ne]:E.image;if(G!==null)de=G.max.x-G.min.x,_e=G.max.y-G.min.y,Se=G.isBox3?G.max.z-G.min.z:1,Ue=G.min.x,Ne=G.min.y,Ce=G.isBox3?G.min.z:0;else{const Zt=Math.pow(2,-O);de=Math.floor(dt.width*Zt),_e=Math.floor(dt.height*Zt),E.isDataArrayTexture?Se=dt.depth:E.isData3DTexture?Se=Math.floor(dt.depth*Zt):Se=1,Ue=0,Ne=0,Ce=0}V!==null?(Ze=V.x,Ke=V.y,mt=V.z):(Ze=0,Ke=0,mt=0);const $e=He.convert(F.format),Pe=He.convert(F.type);let Tt;F.isData3DTexture?(T.setTexture3D(F,0),Tt=A.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(T.setTexture2DArray(F,0),Tt=A.TEXTURE_2D_ARRAY):(T.setTexture2D(F,0),Tt=A.TEXTURE_2D),A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,F.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,F.unpackAlignment);const Qe=A.getParameter(A.UNPACK_ROW_LENGTH),ln=A.getParameter(A.UNPACK_IMAGE_HEIGHT),Ii=A.getParameter(A.UNPACK_SKIP_PIXELS),zt=A.getParameter(A.UNPACK_SKIP_ROWS),xs=A.getParameter(A.UNPACK_SKIP_IMAGES);A.pixelStorei(A.UNPACK_ROW_LENGTH,dt.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,dt.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Ue),A.pixelStorei(A.UNPACK_SKIP_ROWS,Ne),A.pixelStorei(A.UNPACK_SKIP_IMAGES,Ce);const rt=E.isDataArrayTexture||E.isData3DTexture,Yt=F.isDataArrayTexture||F.isData3DTexture;if(E.isDepthTexture){const Zt=fe.get(E),It=fe.get(F),kt=fe.get(Zt.__renderTarget),ha=fe.get(It.__renderTarget);se.bindFramebuffer(A.READ_FRAMEBUFFER,kt.__webglFramebuffer),se.bindFramebuffer(A.DRAW_FRAMEBUFFER,ha.__webglFramebuffer);for(let ci=0;ci<Se;ci++)rt&&(A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,fe.get(E).__webglTexture,O,Ce+ci),A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,fe.get(F).__webglTexture,ne,mt+ci)),A.blitFramebuffer(Ue,Ne,de,_e,Ze,Ke,de,_e,A.DEPTH_BUFFER_BIT,A.NEAREST);se.bindFramebuffer(A.READ_FRAMEBUFFER,null),se.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(O!==0||E.isRenderTargetTexture||fe.has(E)){const Zt=fe.get(E),It=fe.get(F);se.bindFramebuffer(A.READ_FRAMEBUFFER,hu),se.bindFramebuffer(A.DRAW_FRAMEBUFFER,uu);for(let kt=0;kt<Se;kt++)rt?A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Zt.__webglTexture,O,Ce+kt):A.framebufferTexture2D(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Zt.__webglTexture,O),Yt?A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,It.__webglTexture,ne,mt+kt):A.framebufferTexture2D(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,It.__webglTexture,ne),O!==0?A.blitFramebuffer(Ue,Ne,de,_e,Ze,Ke,de,_e,A.COLOR_BUFFER_BIT,A.NEAREST):Yt?A.copyTexSubImage3D(Tt,ne,Ze,Ke,mt+kt,Ue,Ne,de,_e):A.copyTexSubImage2D(Tt,ne,Ze,Ke,Ue,Ne,de,_e);se.bindFramebuffer(A.READ_FRAMEBUFFER,null),se.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else Yt?E.isDataTexture||E.isData3DTexture?A.texSubImage3D(Tt,ne,Ze,Ke,mt,de,_e,Se,$e,Pe,dt.data):F.isCompressedArrayTexture?A.compressedTexSubImage3D(Tt,ne,Ze,Ke,mt,de,_e,Se,$e,dt.data):A.texSubImage3D(Tt,ne,Ze,Ke,mt,de,_e,Se,$e,Pe,dt):E.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,ne,Ze,Ke,de,_e,$e,Pe,dt.data):E.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,ne,Ze,Ke,dt.width,dt.height,$e,dt.data):A.texSubImage2D(A.TEXTURE_2D,ne,Ze,Ke,de,_e,$e,Pe,dt);A.pixelStorei(A.UNPACK_ROW_LENGTH,Qe),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,ln),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Ii),A.pixelStorei(A.UNPACK_SKIP_ROWS,zt),A.pixelStorei(A.UNPACK_SKIP_IMAGES,xs),ne===0&&F.generateMipmaps&&A.generateMipmap(Tt),se.unbindTexture()},this.copyTextureToTexture3D=function(E,F,G=null,V=null,O=0){return E.isTexture!==!0&&(xi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,V=arguments[1]||null,E=arguments[2],F=arguments[3],O=arguments[4]||0),xi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,F,G,V,O)},this.initRenderTarget=function(E){fe.get(E).__webglFramebuffer===void 0&&T.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?T.setTextureCube(E,0):E.isData3DTexture?T.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?T.setTexture2DArray(E,0):T.setTexture2D(E,0),se.unbindTexture()},this.resetState=function(){C=0,P=0,R=null,se.reset(),st.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return In}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=je._getDrawingBufferColorSpace(e),t.unpackColorSpace=je._getUnpackColorSpace()}}const Lv=(s,e,t,n)=>`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0 && defined( STANDARD ) && ! defined( FLAT_SHADED )
  vec2 sunDisk(float i, float n, float turn) {
    float a = i * 2.39996323 + turn;
    return sqrt((i + 0.5) / n) * vec2(cos(a), sin(a));
  }
  // 1 where the sun reaches this point of the map, 0 where something nearer stops it
  float sunReaches(sampler2D map, vec2 uv, float limit) {
${t?`    // blended between the four nearest squares of the map, or the edge of a shadow shows their corners
    vec2 size = vec2(textureSize(map, 0));
    vec2 at = uv * size - 0.5;
    vec2 f = fract(at);
    vec2 corner = (floor(at) + 0.5) / size;
    vec2 next = 1.0 / size;
    vec4 d = SUN_BOX.z * vec4(
      unpackRGBAToDepth(texture2D(map, corner)),
      unpackRGBAToDepth(texture2D(map, corner + vec2(next.x, 0.0))),
      unpackRGBAToDepth(texture2D(map, corner + vec2(0.0, next.y))),
      unpackRGBAToDepth(texture2D(map, corner + next)));
    vec4 lit = step(vec4(limit), d);
    return mix(mix(lit.x, lit.y, f.x), mix(lit.z, lit.w, f.x), f.y);`:"    return step(limit, unpackRGBAToDepth(texture2D(map, uv)) * SUN_BOX.z);"}
  }
  float sunShadowHere(sampler2D map, float strength, float bias, vec4 coord, vec3 toSun) {
    vec3 p = coord.xyz / coord.w;
    if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0 || p.z >= 1.0) return 1.0;
    vec3 right = normalize(cross((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, toSun));
    vec3 up = cross(toSun, right);
    vec3 n = normalize(vNormal);
    float facing = dot(n, toSun);
    float graze = max(abs(facing), 0.1);
    facing = (facing < 0.0 ? -1.0 : 1.0) * graze;
    // where the sun only skims a bent page, the page curves away from its own slope: that is not a
    // shadow. Allow for it, and let shadows fade out there, as the sunlight itself does.
    float curve = 2.0 * max(0.0, 1.0 / graze - 1.5);
    strength *= smoothstep(0.06, 0.34, graze);
    vec2 slope = vec2(dot(n, right), dot(n, up)) / facing;
    float turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec2 toUv = 1.0 / SUN_BOX.xy;
    float here = p.z * SUN_BOX.z;
    float found = 0.0, sum = 0.0;
    for (int i = 0; i < ${s}; i++) {
      vec2 o = sunDisk(float(i), ${s}.0, turn) * 0.045;
      float d = unpackRGBAToDepth(texture2D(map, p.xy + o * toUv)) * SUN_BOX.z;
      float gap = here + dot(o, slope) - d;
      if (gap > bias + 0.04 * length(o) + curve * dot(o, o)) { found += 1.0; sum += gap; }
    }
    if (found < 0.5) return 1.0;
    if (found > ${s}.0 - 0.5) return 1.0 - strength; // deep in shadow: no edge to soften
    float blur = clamp(sum / found * 0.055, ${n}, 0.045);
    float lit = 0.0;
    for (int i = 0; i < ${e}; i++) {
      vec2 o = sunDisk(float(i), ${e}.0, turn) * blur;
      lit += sunReaches(map, p.xy + o * toUv, here + dot(o, slope) - bias - 0.04 * length(o) - curve * dot(o, o));
    }
    lit /= ${e}.0;
    return mix(1.0, lit, strength);
  }
  float sunShadow(sampler2D map, float strength, float bias, vec4 coord, vec3 toSun) {
    float lit = sunShadowHere(map, strength, bias, coord, toSun);
${t?`    // each pixel looked in its own directions: shared among four neighbours, the grain evens out
    vec2 side = mod(floor(gl_FragCoord.xy), 2.0) - 0.5;
    lit -= dFdx(lit) * side.x;
    lit -= dFdy(lit) * side.y;
    lit = clamp(lit, 0.0, 1.0);
`:""}    return lit;
  }
#endif
`,nn={w:6,h:5.2,near:1,far:12};let Tc=!1;function Dv(s){if(Tc)return;Tc=!0,s&&(nn.w=nn.h=4.6);const e=Fe,t=`
#define SUN_BOX vec3(${nn.w.toFixed(2)}, ${nn.h.toFixed(2)}, ${(nn.far-nn.near).toFixed(2)})
`;e.shadowmap_pars_fragment+=t+Lv(s?12:16,s?20:36,s,s?.009:.006);const n="getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )";if(!e.lights_fragment_begin.includes(n))return console.warn("three has changed: shadows fall back to its own");e.lights_fragment_begin=e.lights_fragment_begin.replace(n,"sunShadow( directionalShadowMap[ i ], directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, vDirectionalShadowCoord[ i ], directLight.direction )")}let wt=25,it=wt+2;const ht=1.3366,Iv=1,Uv=ht,sn=.1025;let Jn=sn/wt;function Nv(s){wt=s,it=s+2,Jn=sn/s}const _t=.024,ks=.036,Xr=.034,Xn=Iv+ks-Xr,Kn=Uv+ks*2,Fv=.0085,qr=sn+_t*2,Ov=720,kv=512,Ge={arc:.62,arcJitter:.22,angleJitter:.3,tiltJitterDeg:5,maxTiltDeg:34,cornerRollMax:2.1,curveSmoothTime:.42,directionSmoothTime:.4,hoverSmoothTime:1.1,hoverLift:.034,dragSmoothTime:.15,commitPull:.04,commitPullBoard:.07,clickSlopPx:6,fallTime:.95,fallTimeExponent:.5,landingSpeed:.55,clickFlipTime:.9,coverFlipTime:1.25,coverDragSmoothTime:.5,holdStart:.42,holdFirstFlip:1,holdFastestFlip:.56,holdSpeedUpSheets:12,holdFirstGap:.2,holdFastestGap:.14,holdMoveSlopPx:18,jumpFlipTime:.62,jumpGap:.085},Xt=1e3,yn=1337,Un=1e3,Qn=1402,Hh=96,Gh=415,bs=new D;function jt(s,e,t,n,i,r){const a=2*Math.PI*i/4,o=Math.max(r-2*i,0),l=Math.PI/4;bs.copy(e),bs[n]=0,bs.normalize();const c=.5*a/(a+o),h=1-bs.angleTo(s)/l;return Math.sign(bs[t])===1?h*c:o/(a+o)+c+c*(1-h)}class Bv extends Li{constructor(e=1,t=1,n=1,i=2,r=.1){if(i=i*2+1,r=Math.min(e/2,t/2,n/2,r),super(1,1,1,i,i,i),i===1)return;const a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;const o=new D,l=new D,c=new D(e,t,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,u=this.attributes.normal.array,d=this.attributes.uv.array,f=h.length/6,g=new D,v=.5/i;for(let m=0,p=0;m<h.length;m+=3,p+=2)switch(o.fromArray(h,m),l.copy(o),l.x-=Math.sign(l.x)*v,l.y-=Math.sign(l.y)*v,l.z-=Math.sign(l.z)*v,l.normalize(),h[m+0]=c.x*Math.sign(o.x)+l.x*r,h[m+1]=c.y*Math.sign(o.y)+l.y*r,h[m+2]=c.z*Math.sign(o.z)+l.z*r,u[m+0]=l.x,u[m+1]=l.y,u[m+2]=l.z,Math.floor(m/f)){case 0:g.set(1,0,0),d[p+0]=jt(g,l,"z","y",r,n),d[p+1]=1-jt(g,l,"y","z",r,t);break;case 1:g.set(-1,0,0),d[p+0]=1-jt(g,l,"z","y",r,n),d[p+1]=1-jt(g,l,"y","z",r,t);break;case 2:g.set(0,1,0),d[p+0]=1-jt(g,l,"x","z",r,e),d[p+1]=jt(g,l,"z","x",r,n);break;case 3:g.set(0,-1,0),d[p+0]=1-jt(g,l,"x","z",r,e),d[p+1]=1-jt(g,l,"z","x",r,n);break;case 4:g.set(0,0,1),d[p+0]=1-jt(g,l,"x","y",r,e),d[p+1]=1-jt(g,l,"y","x",r,t);break;case 5:g.set(0,0,-1),d[p+0]=jt(g,l,"x","y",r,e),d[p+1]=1-jt(g,l,"y","x",r,t);break}}}const en=s=>Number.isInteger(s)?`${s}.0`:`${s}`,Wt={maxX:.13,maxZ:.03,edgeZ:.004,waveZ:.004},ta=.03,Ac=.9,Vh=.012;function Wh(s){if(s<=Wt.maxX)return Wt.maxZ*Math.sin(s/Wt.maxX*Math.PI*.5);const e=(s-Wt.maxX)/(1-Wt.maxX),t=e*e*(3-2*e);return Wt.maxZ+(Wt.edgeZ-Wt.maxZ)*t+Wt.waveZ*Math.sin(e*Math.PI*2)*(1-e)}const Ys=`
  const float SHEET_ASPECT = ${en(ht)};
  const float NORMAL_EPSILON = ${en(ta)};
  const float LIFT_MAX_X = ${en(Wt.maxX)};
  const float LIFT_MAX_Z = ${en(Wt.maxZ)};
  const float LIFT_EDGE_Z = ${en(Wt.edgeZ)};
  const float LIFT_WAVE_Z = ${en(Wt.waveZ)};
  const float WRINKLE = ${en(Vh)};
`,Zs=`
  uniform float uFlipProgress;
  uniform float uWrinkleSide;
  uniform float uBendAngle;
  uniform vec2 uFold;
  uniform vec2 uCurl;
  uniform vec2 uFlipRotation;
  uniform float uBow;
  uniform float uStackLift;
  uniform float uHingeZ;
  uniform vec2 uSlope;

  attribute vec3 aNoise;

  float sheetRestingLift(float x) {
    if (x <= LIFT_MAX_X) return LIFT_MAX_Z * sin(x / LIFT_MAX_X * 1.57079633);
    float t = (x - LIFT_MAX_X) / (1.0 - LIFT_MAX_X);
    float s = t * t * (3.0 - 2.0 * t);
    return LIFT_MAX_Z + (LIFT_EDGE_Z - LIFT_MAX_Z) * s + LIFT_WAVE_Z * sin(t * 6.2831853) * (1.0 - t);
  }

  vec3 sheetPosition(vec2 uv, float noise) {
    float x = uv.x;
    float y = (uv.y - 0.5) * SHEET_ASPECT;

    // every sheet shares the same cockle and bulge, scaled by its height in the pile, so
    // stacked sheets nest instead of crossing
    float wrinkle = uWrinkleSide * (mix(noise, 1.0 - noise, uFlipProgress) - 0.5) * smoothstep(0.0, 0.3, x) * WRINKLE * uStackLift;
    float lift = sheetRestingLift(min(x, 1.0)) * uStackLift;

    // bend with constant curvature past the fold line, to the side uBow says
    float u = x * uFold.x + y * uFold.y;
    float v = -x * uFold.y + y * uFold.x;
    float beyond = max(0.0, u - uCurl.x);
    float angle = beyond / uCurl.y * uBendAngle;
    float sinc = abs(angle) < 1e-4 ? 1.0 : sin(angle) / angle;
    float versine = abs(angle) < 1e-4 ? 0.0 : (1.0 - cos(angle)) / angle;
    float bentU = u - beyond + beyond * sinc;
    float bentZ = -uBow * beyond * versine;

    vec3 p = vec3(bentU * uFold.x - v * uFold.y, bentU * uFold.y + v * uFold.x, bentZ);

    // turn about the spine
    p = vec3(p.x * uFlipRotation.x - p.z * uFlipRotation.y, p.y, p.x * uFlipRotation.y + p.z * uFlipRotation.x);

    // ride on the pile, and down the sloping board under it
    p.z += lift + wrinkle + uHingeZ - (p.x < 0.0 ? uSlope.x * -p.x : uSlope.y * p.x);
    return p;
  }
`;function $i(s,e){const t=Math.sin(s*127.1+e*311.7)*43758.5453;return t-Math.floor(t)}function zv(s,e){const t=Math.floor(s),n=Math.floor(e),i=s-t,r=e-n,a=i*i*(3-2*i),o=r*r*(3-2*r),l=$i(t,n)+($i(t+1,n)-$i(t,n))*a,c=$i(t,n+1)+($i(t+1,n+1)-$i(t,n+1))*a;return l+(c-l)*o}function as(s,e){let t=s/Ac+613.2,n=(e-.5)*ht/Ac+357.4,i=0,r=.5;for(let a=0;a<3;a++)i+=r*zv(t,n),r*=.5,t*=2,n*=2;return i}const ts={w:.074,out:.235,on:.085},Rc=.0016;function Hv(s=44){return cl(new Dt(1,ht,s,Math.round(s*ht*.8)))}function Gv(s){const e=new Dt(1,1,3,10),t=e.attributes.uv,n=new Float32Array(t.count*2);for(let i=0;i<t.count;i++)n.set([t.getX(i),t.getY(i)],i*2),t.setXY(i,s+(t.getX(i)-.5)*ts.w,1+(t.getY(i)*(ts.out+ts.on)-ts.on)/ht);return e.setAttribute("aFlagUv",new ft(n,2)),cl(e)}function cl(s){const e=s.attributes.uv,t=new Float32Array(e.count*3);for(let n=0;n<e.count;n++){const i=e.getX(n),r=e.getY(n);t[n*3]=as(i,r),t[n*3+1]=as(i+ta,r),t[n*3+2]=as(i,r+ta/ht)}return s.setAttribute("aNoise",new ft(t,3)),s}const Cc="journal-sheet-v4";function Vv(s,e,t,n,i){const r={uFlipProgress:{value:0},uWrinkleSide:{value:-1},uBendAngle:{value:0},uFold:{value:new J(1,0)},uCurl:{value:new J(0,1)},uFlipRotation:{value:new J(1,0)},uBow:{value:1},uStackLift:{value:1},uHingeZ:{value:0},uFront:{value:e},uBack:{value:t},uSeed:{value:i},uSlope:n.uSlope,uGrain:n.uGrain},a=new Ft({side:at,roughness:.94,metalness:0});a.onBeforeCompile=c=>{Object.assign(c.uniforms,r),c.vertexShader=Ys+Zs+`varying vec2 vSheetUv;
varying float vSheetFlat;
`+c.vertexShader,c.vertexShader=c.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        vec2 sheetStep = vec2(NORMAL_EPSILON, NORMAL_EPSILON / SHEET_ASPECT);
        vec3 sheetP = sheetPosition(uv, aNoise.x);
        vec3 sheetPx = sheetPosition(uv + vec2(sheetStep.x, 0.0), aNoise.y);
        vec3 sheetPy = sheetPosition(uv + vec2(0.0, sheetStep.y), aNoise.z);
        objectNormal = normalize(cross(sheetPx - sheetP, sheetPy - sheetP));`).replace("#include <begin_vertex>",`vec3 transformed = sheetP;
        vSheetUv = uv;
        vSheetFlat = abs(uFlipRotation.x);`).replace("#include <shadowmap_vertex>",`vec3 sheetNormalKeep = transformedNormal;
        if (inverseTransformDirection(transformedNormal, viewMatrix).z < 0.0) transformedNormal = -transformedNormal;
        #include <shadowmap_vertex>
        transformedNormal = sheetNormalKeep;`),c.fragmentShader=`
      uniform sampler2D uFront;
      uniform sampler2D uBack;
      uniform sampler2D uGrain;
      uniform float uSeed;
      varying vec2 vSheetUv;
      varying float vSheetFlat;

      `+c.fragmentShader,c.fragmentShader=c.fragmentShader.replace("#include <map_fragment>",`
        vec4 frontColor = texture2D(uFront, vSheetUv);
        vec4 backColor = texture2D(uBack, vec2(1.0 - vSheetUv.x, vSheetUv.y));
        vec4 faceColor = gl_FrontFacing ? frontColor : backColor;
        vec4 otherColor = gl_FrontFacing ? backColor : frontColor;
        vec3 sheetColor = faceColor.rgb * mix(vec3(1.0), otherColor.rgb, 0.025);

        // the gutter swallows light where a resting page dives into the binding
        float gutter = exp(-vSheetUv.x / 0.05);
        sheetColor *= 1.0 - 0.34 * gutter * vSheetFlat;
        sheetColor *= 1.0 - 0.05 * smoothstep(0.92, 1.0, vSheetUv.x) * vSheetFlat;

        diffuseColor.rgb *= sheetColor;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        float grain = texture2D(uGrain, vSheetUv * vec2(2.0, 2.0 * ${en(ht)})).r;
        roughnessFactor = clamp(roughnessFactor + (grain - 0.5) * 0.12, 0.0, 1.0);`).replace("#include <opaque_fragment>",`#include <opaque_fragment>
        gl_FragColor.rgb *= 1.0 - 0.07 * (1.0 - grain) * (1.0 - grain);`)},a.customProgramCacheKey=()=>Cc;const o=new Qs({depthPacking:js,side:at});o.onBeforeCompile=c=>{Object.assign(c.uniforms,r),c.vertexShader=Ys+Zs+c.vertexShader,c.vertexShader=c.vertexShader.replace("#include <begin_vertex>","vec3 transformed = sheetPosition(uv, aNoise.x);")},o.customProgramCacheKey=()=>Cc+"-depth";const l=new Be(s,a);return l.customDepthMaterial=o,l.castShadow=!0,l.receiveShadow=!0,l.frustumCulled=!1,{mesh:l,uniforms:r}}function Wv(s,e,t){const n=new Ft({side:at,roughness:.34,transparent:!0,depthWrite:!1});n.onBeforeCompile=a=>{Object.assign(a.uniforms,s,{uFace:{value:t}}),a.vertexShader=Ys+Zs+`attribute vec2 aFlagUv;
varying vec2 vFlagUv;
`+a.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        vec3 sheetP = sheetPosition(uv, aNoise.x);
        vec3 sheetPx = sheetPosition(uv + vec2(NORMAL_EPSILON, 0.0), aNoise.y);
        vec3 sheetPy = sheetPosition(uv + vec2(0.0, NORMAL_EPSILON / SHEET_ASPECT), aNoise.z);
        objectNormal = normalize(cross(sheetPx - sheetP, sheetPy - sheetP));`).replace("#include <begin_vertex>",`vec3 transformed = sheetP + objectNormal * ${en(Rc)};
 vFlagUv = aFlagUv;`),a.fragmentShader=`uniform sampler2D uFace;
varying vec2 vFlagUv;
`+a.fragmentShader.replace("#include <map_fragment>","diffuseColor *= texture2D(uFace, vec2(gl_FrontFacing ? vFlagUv.x : 1.0 - vFlagUv.x, vFlagUv.y));")},n.customProgramCacheKey=()=>"journal-flag-v1",n.forceSinglePass=!0;const i=new Be(Gv(e),n);i.frustumCulled=!1;const r=new Qs({depthPacking:js,side:at});return r.onBeforeCompile=a=>{Object.assign(a.uniforms,s),a.vertexShader=Ys+Zs+a.vertexShader.replace("#include <begin_vertex>",`vec3 flagP = sheetPosition(uv, aNoise.x);
      vec3 flagX = sheetPosition(uv + vec2(NORMAL_EPSILON, 0.0), aNoise.y) - flagP;
      vec3 flagY = sheetPosition(uv + vec2(0.0, NORMAL_EPSILON / SHEET_ASPECT), aNoise.z) - flagP;
      vec3 transformed = flagP + normalize(cross(flagX, flagY)) * ${en(Rc)};`)},r.customProgramCacheKey=()=>"journal-flag-depth-v1",i.customDepthMaterial=r,i.castShadow=!0,i.receiveShadow=!0,i.renderOrder=2,i}function Xh(s){s.material.dispose(),s.customDepthMaterial?.dispose()}function Wa(s,e,t,n,i){const r=(t-.5)*ht,a=Xv(e/.3),o=s.uFlipProgress.value,l=s.uWrinkleSide.value*(n+(1-2*n)*o-.5)*a*a*(3-2*a)*Vh*s.uStackLift.value,c=s.uFold.value,h=s.uCurl.value,u=e*c.x+r*c.y,d=-e*c.y+r*c.x,f=Math.max(0,u-h.x),g=f/h.y*s.uBendAngle.value,v=Math.abs(g)<1e-4,m=u-f+f*(v?1:Math.sin(g)/g),p=-s.uBow.value*f*(v?0:(1-Math.cos(g))/g),y=m*c.x-d*c.y,x=s.uFlipRotation.value;return i.set(y*x.x-p*x.y,m*c.y+d*c.x,y*x.y+p*x.x),i.z+=Wh(Math.min(e,1))*s.uStackLift.value+l+s.uHingeZ.value-(i.x<0?s.uSlope.value.x*-i.x:s.uSlope.value.y*i.x),i}const Xv=s=>Math.min(1,Math.max(0,s)),[Pc,Lc,Dc]=[new D,new D,new D];function qv(s,e,t,n,i,r,a){const o=t.deg*Math.PI/180,[l,c]=[(i-.5)*t.w,(r-.5)*t.h],h=(t.x+l*Math.cos(o)-c*Math.sin(o))/1e3,u=n?1-h:h,d=1-(t.y+l*Math.sin(o)+c*Math.cos(o))/1337,f=ta;Wa(s,u,d,as(u,d),a),Wa(s,u+f,d,as(u+f,d),Pc).sub(a),Wa(s,u,d+f/ht,as(u,d+f/ht),Lc).sub(a),Dc.crossVectors(Pc,Lc).normalize().multiplyScalar(n?-1:1);const g=e.uCorners.value,v=p=>p*p*p,m=v((1-i)*(1-r))*g.x+v(i*(1-r))*g.y+v((1-i)*r)*g.z+v(i*r)*g.w+e.uFoot.value*r*r*(.45+.55*r);return a.addScaledVector(Dc,Oo+m)}function Ic(s,e){const t=new Ft({map:s,side:at,roughness:.86,metalness:0,transparent:!0});return t.onBeforeCompile=n=>{n.uniforms.uShade=e,n.vertexShader=`attribute float aSpine;
varying float vSpine;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vSpine = aSpine;`),n.fragmentShader=`uniform float uShade;
varying float vSpine;
`+n.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
 diffuseColor.rgb *= 1.0 - 0.34 * exp(-vSpine / 0.05) * uShade;`).replace("#include <lights_fragment_begin>",Fe.lights_fragment_begin.replaceAll("directionalLightShadow.shadowIntensity","directionalLightShadow.shadowIntensity * uShade"))},t.customProgramCacheKey=()=>"journal-held-v1",t}const Oo=.0022;function Uc(s,e,t=0){const n=new Dt(1,1,30,30),i=n.attributes.uv,r=new Float32Array(i.count*2),[a,o]=[Math.cos(s.deg*Math.PI/180),Math.sin(s.deg*Math.PI/180)];for(let l=0;l<i.count;l++){const c=(i.getX(l)-.5)*(s.w+t*2),h=(.5-i.getY(l))*(s.h+t*2);r.set([c/s.w+.5,h/s.h+.5],l*2);const u=(s.x+c*a-h*o)/1e3;i.setXY(l,e?1-u:u,1-(s.y+c*o+h*a)/1337)}return n.setAttribute("aOwn",new ft(r,2)),cl(n)}function Yv(s,e,t,n){const i={uCorners:{value:new lt},uFoot:{value:0}},r=e.deg*Math.PI/180,a={uSide:{value:t?-1:1},uSize:{value:new J(e.w/1e3,e.h/1e3)},uTurn:{value:new J(Math.cos(r),Math.sin(r))}},o=Ys+Zs+`
    uniform vec4 uCorners;
    uniform float uFoot;
    uniform float uSide;
    uniform vec2 uSize;
    uniform vec2 uTurn;
    attribute vec2 aOwn;
    varying vec2 vOwn;
    varying float vSpine;
    float paperLift(vec2 q) {
      vec2 a = clamp(1.0 - q, 0.0, 1.0);
      vec2 b = clamp(q, 0.0, 1.0);
      vec4 w = vec4(a.x * a.y, b.x * a.y, a.x * b.y, b.x * b.y);
      return dot(w * w * w, uCorners) + uFoot * b.y * b.y * (0.45 + 0.55 * b.y);
    }
    vec3 paperNormal(vec3 p, vec3 px, vec3 py) { return normalize(cross(px - p, py - p)) * uSide; }
  `,l=v=>`
    vec3 pageP = sheetPosition(uv, aNoise.x);
    vec3 pageX = sheetPosition(uv + vec2(NORMAL_EPSILON, 0.0), aNoise.y);
    vec3 pageY = sheetPosition(uv + vec2(0.0, NORMAL_EPSILON / SHEET_ASPECT), aNoise.z);
    vec3 pageN = paperNormal(pageP, pageX, pageY);
    float lifted = ${v};
    vOwn = aOwn;
    vSpine = uv.x;
  `,c=new Ft({side:at,roughness:.86,metalness:0});c.onBeforeCompile=v=>{Object.assign(v.uniforms,s,i,a,{uFace:{value:n}}),v.vertexShader=o+v.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        ${l("paperLift(aOwn)")}
        // the slope of the lift, turned from the paper's own directions to the page's
        float slopeX = (paperLift(aOwn + vec2(0.02, 0.0)) - paperLift(aOwn - vec2(0.02, 0.0))) / (0.04 * uSize.x);
        float slopeY = (paperLift(aOwn - vec2(0.0, 0.02)) - paperLift(aOwn + vec2(0.0, 0.02))) / (0.04 * uSize.y);
        vec2 slope = vec2(slopeX * uTurn.x + slopeY * uTurn.y, slopeY * uTurn.x - slopeX * uTurn.y);
        objectNormal = normalize(pageN - normalize(pageX - pageP) * slope.x * uSide - normalize(pageY - pageP) * slope.y);`).replace("#include <begin_vertex>",`vec3 transformed = pageP + pageN * (${en(Oo)} + lifted);`).replace("#include <shadowmap_vertex>",`vec3 paperNormalKeep = transformedNormal;
        if (inverseTransformDirection(transformedNormal, viewMatrix).z < 0.0) transformedNormal = -transformedNormal;
        #include <shadowmap_vertex>
        transformedNormal = paperNormalKeep;`),v.fragmentShader=`uniform sampler2D uFace;
uniform vec2 uFlipRotation;
varying vec2 vOwn;
varying float vSpine;
`+v.fragmentShader.replace("#include <map_fragment>",`
        vec3 paperColor = gl_FrontFacing ? texture2D(uFace, vec2(vOwn.x, 1.0 - vOwn.y)).rgb : vec3(0.86, 0.82, 0.74);
        // near the spine it lies in the same shade as its page
        diffuseColor.rgb *= paperColor * (1.0 - 0.34 * exp(-vSpine / 0.05) * abs(uFlipRotation.x));`)},c.customProgramCacheKey=()=>"journal-paper-v3";const h=new Qs({depthPacking:js,side:at});h.onBeforeCompile=v=>{Object.assign(v.uniforms,s,i,a),v.vertexShader=o+v.vertexShader.replace("#include <begin_vertex>",`${l("paperLift(aOwn)")} vec3 transformed = pageP + pageN * (${en(Oo)} + lifted);`)},h.customProgramCacheKey=()=>"journal-paper-depth-v3";const u=new Be(Uc(e,t),c);u.customDepthMaterial=h,u.castShadow=u.receiveShadow=!0,u.frustumCulled=!1;const d=new fn({color:2956304,transparent:!0,depthWrite:!1,side:at}),f=16;d.onBeforeCompile=v=>{Object.assign(v.uniforms,s,i,a),v.vertexShader=o+v.vertexShader.replace("#include <begin_vertex>",`${l("0.0")} vec3 transformed = pageP + pageN * 0.0011;`),v.fragmentShader=`uniform vec2 uSize;
varying vec2 vOwn;
`+v.fragmentShader.replace("#include <map_fragment>",`
        vec2 out2 = max(abs(vOwn - vec2(0.5) - vec2(2.0, 4.0) / (1000.0 * uSize)) - 0.5, 0.0) * 1000.0 * uSize;
        float near2 = 1.0 - clamp(length(out2) / 11.0, 0.0, 1.0);
        diffuseColor.a *= 0.34 * near2 * near2;`)},d.customProgramCacheKey=()=>"journal-contact-v2";const g=new Be(Uc(e,t,f),d);return g.frustumCulled=!1,{mesh:u,shade:g,uniforms:i}}const Pr=.0045,Zv=.0028,ji=34,Lr=26,Dr=16,Nc=.013,Fc=.011;class $v{group=new vt;frontPivot=new vt;backPivot=new vt;frontBoard;backBoard;spine;spineGeo;walls;ribbon;materials=[];path=[];eyes=[];lastPhi=0;constructor(e,t=[]){const n=new Ft({map:e.cloth,bumpMap:e.clothBump,bumpScale:.6,roughness:.93,metalness:0}),i=(p,y)=>new Ft({map:p,bumpMap:y?e.clothBump:null,bumpScale:.6,roughness:y?.9:.95,metalness:0}),r=i(e.frontOuter,!0),a=i(e.frontInner,!1),o=i(e.backOuter,!0),l=i(e.backInner,!1);this.materials.push(n,r,a,o,l);const c=new Bv(Xn,Kn,_t,3,Fv);this.frontBoard=new Be(c,[n,n,n,n,r,a]),this.frontBoard.position.set(Xr+Xn/2,0,_t/2),this.frontBoard.castShadow=!0,this.frontBoard.receiveShadow=!0,this.frontPivot.add(this.frontBoard),this.backBoard=new Be(c,[n,n,n,n,l,o]),this.backBoard.position.set(Xr+Xn/2,0,-_t/2),this.backBoard.castShadow=!0,this.backBoard.receiveShadow=!0,this.backPivot.add(this.backBoard),this.spineGeo=new Et;const h=ji;this.spineGeo.setAttribute("position",new ft(new Float32Array(h*4*3),3)),this.spineGeo.setAttribute("normal",new ft(new Float32Array(h*4*3),3));const u=new Float32Array(h*4*2),d=[];for(let p=0;p<h;p++){const y=p/(h-1);if(u.set([y,1,y,0,y,1,y,0],p*8),p===h-1)break;const x=p*4,_=x+4;d.push(x,x+1,_,_,x+1,_+1),d.push(x+2,_+2,x+3,x+3,_+2,_+3),d.push(x,_,x+2,x+2,_,_+2),d.push(x+1,x+3,_+1,_+1,x+3,_+3)}const f=(h-1)*4;d.push(0,2,1,1,2,3,f,f+1,f+2,f+2,f+1,f+3),this.spineGeo.setAttribute("uv",new ft(u,2)),this.spineGeo.setIndex(d);const g=new Ft({map:e.spine,bumpMap:e.clothBump,bumpScale:.6,roughness:.93,side:at});this.materials.push(g),this.spine=new Be(this.spineGeo,g),this.spine.castShadow=!0,this.spine.receiveShadow=!0,this.spine.frustumCulled=!1;const v=new Ft({map:e.edge,roughness:.97,metalness:0});this.materials.push(v),this.walls={right:this.makeWall(v),left:this.makeWall(v)};const m=new Ft({color:e.ribbonColor,roughness:.62,side:at});this.materials.push(m),this.ribbon=new Be(this.makeRibbon(),m),this.ribbon.castShadow=!0,this.ribbon.receiveShadow=!0,this.makeEyes(t),this.group.add(this.backPivot,this.frontPivot,this.spine,this.walls.right,this.walls.left,this.ribbon);for(let p=0;p<ji;p++)this.path.push(new J)}makeEyes(e){if(!e.length)return;const t=new Ft({color:16513264,roughness:.28}),n=new Ft({color:1907481,roughness:.6}),i=new Ft({color:1184016,roughness:.25}),r=new fn({color:16777215});this.materials.push(t,n,i,r);const a=new rs(1,40),o=_t/2;for(const l of e){const c=l.r/Un*Xn,h=(l.x/Un-.5)*Xn,u=(.5-l.y/Qn)*Kn,d=new vt;d.position.set(h,u,o);const f=new Be(a,n);f.scale.setScalar(c*1.07),f.position.z=8e-4;const g=new Be(a,t);g.scale.setScalar(c),g.position.z=.0016;const v=new vt,m=new Be(a,i);m.scale.setScalar(c*.52),m.position.z=.0024;const p=new Be(a,r);p.scale.setScalar(c*.11),p.position.set(-c*.17,c*.2,.0032),v.add(m,p),d.add(f,g,v);for(const y of[f,g,m])y.receiveShadow=!0;this.frontBoard.add(d),this.eyes.push({x:h,y:u,r:c,pupil:v,px:0,py:-c*.2,vx:0,vy:0})}}updateEyes(e,t,n,i,r){if(!this.eyes.length)return!1;const a=(e-this.lastPhi)/Math.max(n,.001);this.lastPhi=e;const o=Math.sin(Math.min(e,Math.PI)),l=Math.cos(e)>0?1:0;let c=!1;for(const h of this.eyes){const u=h.r*.42;let d=0,f=-u*.35;if(i&&l){const m=i.x-(t+Xn/2+h.x),p=i.y-h.y,y=Math.hypot(m,p)||1,x=Math.min(1,y/.5)*u;d=m/y*x,f=p/y*x}d=d*(1-o)-u*o,f=f*(1-o);const g=Math.max(1,Math.ceil(n/.008)),v=n/g;for(let m=0;m<g;m++){const p=(d-h.px)*210-h.vx*9.5-a*h.r*9+r*(Math.sin(h.x*91.7)*2.2),y=(f-h.py)*210-h.vy*9.5+r*(Math.cos(h.x*53.1)*2.2);h.vx+=p*v,h.vy+=y*v,h.px+=h.vx*v,h.py+=h.vy*v;const x=Math.hypot(h.px,h.py);if(x>u){const _=h.px/x,L=h.py/x;h.px=_*u,h.py=L*u;const C=h.vx*_+h.vy*L;C>0&&(h.vx-=1.6*C*_,h.vy-=1.6*C*L)}}h.pupil.position.set(h.px,h.py,0),(Math.hypot(h.vx,h.vy)>.002||Math.hypot(d-h.px,f-h.py)>6e-4)&&(c=!0)}return c}makeWall(e){const t=Dr+1,n=t*2*2+4,i=new Et;i.setAttribute("position",new ft(new Float32Array(n*3),3)),i.setAttribute("normal",new ft(new Float32Array(n*3),3)),i.setAttribute("uv",new ft(new Float32Array(n*2),2));const r=[];for(let l=0;l<2;l++){const c=l*t*2;for(let h=0;h<Dr;h++){const u=c+h*2;r.push(u,u+1,u+2,u+2,u+1,u+3)}}const a=t*4;r.push(a,a+1,a+2,a+2,a+1,a+3),i.setIndex(r);const o=new Be(i,e);return o.material=e,o.material.side=at,o.castShadow=!0,o.receiveShadow=!0,o.frustumCulled=!1,o}makeRibbon(){const e=Lr,t=new Et;t.setAttribute("position",new ft(new Float32Array(e*3*3),3));const n=[];for(let i=0;i<e-1;i++){const r=i*3,a=r+3;n.push(r,r+1,a,a,r+1,a+1,r+1,r+2,a+1,a+1,r+2,a+2)}return t.setIndex(n),t}update(e,t,n,i=1/60,r=null){const a=e[0],o=e[it-1],l=Xr+t.slide,c=Math.atan(t.slopeLeft),h=Math.atan(t.slopeRight),u=m=>{const p=(n-m.landedAt)/1e3;return p<0||p>.7?0:Math.min(.05,m.landSpeed*.022)*Math.exp(-p*7.5)*Math.abs(Math.sin(p*19))};let d=a.progress*(Math.PI+c);d+=(a.progress>.5?-1:1)*u(a),this.frontPivot.position.set(0,0,a.hingeZ),this.frontPivot.rotation.y=-d,this.frontBoard.position.x=l+Xn/2;let f=-h+o.progress*(Math.PI+h);f+=(o.progress>.5?-1:1)*u(o),this.backPivot.position.set(0,0,o.hingeZ),this.backPivot.rotation.y=-f,this.backBoard.position.x=l+Xn/2,this.updateSpine(l,d,a.hingeZ,f,o.hingeZ,t),this.updateWall(this.walls.right,1,t.rightCount,_t+Math.max(-t.balance,0),t.slopeRight,t.openRight),this.updateWall(this.walls.left,-1,t.leftCount,_t+Math.max(t.balance,0),t.slopeLeft,t.openLeft),this.updateRibbon(t);const g=(n-a.landedAt)/1e3,v=g>=0&&g<.05?a.landSpeed*4:0;return this.updateEyes(d,l,i,r,v)}updateSpine(e,t,n,i,r,a){const o=(M,S,b,I,U)=>{const k=e+U;I.set(k*Math.cos(M)-b*Math.sin(M),k*Math.sin(M)+b*Math.cos(M)+S)},l=ri.clamp(a.balance/sn,-1,1),c=1-Math.abs(l),h=qr/2*c,u=new J,d=new J,f=new J,g=new J,v=_t+Zv;o(i,r,-v,u,0),o(i,r,-v,d,.02),o(t,n,v,f,0),o(t,n,v,g,.02);const m=new J(h-Fc*l,Math.min(Math.max(0,-l)*qr,u.y+.008)),p=new J(-h-Fc*l,Math.min(Math.max(0,l)*qr,f.y+.008));m.y=Math.max(m.y,0),p.y=Math.max(p.y,0);let y=[d,u,m,p,f,g];for(let M=0;M<3;M++){const S=[y[0]];for(let b=0;b<y.length-1;b++){const I=y[b],U=y[b+1];b>0&&S.push(new J(I.x*.75+U.x*.25,I.y*.75+U.y*.25)),b<y.length-2&&S.push(new J(I.x*.25+U.x*.75,I.y*.25+U.y*.75))}S.push(y[y.length-1]),y=S}let x=0;const _=[0];for(let M=1;M<y.length;M++)x+=y[M].distanceTo(y[M-1]),_.push(x);let L=1;for(let M=0;M<ji;M++){const S=M/(ji-1)*x;for(;L<y.length-1&&_[L]<S;)L++;const b=_[L]-_[L-1]||1;this.path[M].lerpVectors(y[L-1],y[L],(S-_[L-1])/b),this.path[M].y=Math.max(this.path[M].y,6e-4)}const C=this.spineGeo.attributes.position,P=this.spineGeo.attributes.normal,R=Kn/2-.0015;for(let M=0;M<ji;M++){const S=this.path[Math.max(0,M-1)],b=this.path[Math.min(ji-1,M+1)];let I=b.x-S.x,U=b.y-S.y;const k=Math.hypot(I,U)||1;I/=k,U/=k;const H=-U,B=I,q=this.path[M],W=M*4;C.setXYZ(W,q.x,R,q.y),C.setXYZ(W+1,q.x,-R,q.y),C.setXYZ(W+2,q.x-H*Pr,R,Math.max(3e-4,q.y-B*Pr)),C.setXYZ(W+3,q.x-H*Pr,-R,Math.max(3e-4,q.y-B*Pr)),P.setXYZ(W,H,0,B),P.setXYZ(W+1,H,0,B),P.setXYZ(W+2,-H,0,-B),P.setXYZ(W+3,-H,0,-B)}C.needsUpdate=!0,P.needsUpdate=!0}updateWall(e,t,n,i,r,a){if(e.visible=n>.6,!e.visible)return;const o=e.geometry,l=o.attributes.position,c=o.attributes.normal,h=o.attributes.uv,u=Dr+1,d=Math.max(0,n-1.3)*Jn,f=(.2+.8*Math.min(1,Math.max(0,n-1)/(wt-1)))*a,g=ht/2-Nc,v=1-Nc,m=n/8,p=_=>i-r*_+d+Wh(_)*f-.0012,y=_=>i-r*_-.002;for(let _=0;_<2;_++){const L=_===0?g:-g,C=_===0?1:-1;for(let P=0;P<u;P++){const R=P/Dr*v,M=(_*u+P)*2;l.setXYZ(M,t*R,L,p(R)),l.setXYZ(M+1,t*R,L,y(R)),c.setXYZ(M,0,C,.25),c.setXYZ(M+1,0,C,.25),h.setXY(M,R*1.7+_*.37,m),h.setXY(M+1,R*1.7+_*.37,0)}}const x=u*4;l.setXYZ(x,t*v,g,p(v)),l.setXYZ(x+1,t*v,g,y(v)),l.setXYZ(x+2,t*v,-g,p(v)),l.setXYZ(x+3,t*v,-g,y(v));for(let _=0;_<4;_++)c.setXYZ(x+_,t,0,.25);h.setXY(x,.11,m),h.setXY(x+1,.11,0),h.setXY(x+2,.11+ht*1.7,m),h.setXY(x+3,.11+ht*1.7,0),l.needsUpdate=!0,c.needsUpdate=!0,h.needsUpdate=!0}ribbonCurve=new tl([new D,new D,new D,new D,new D,new D]);ribbonPoint=new D;updateRibbon(e){const t=e.rightCount>=e.leftCount,n=t?1:-1,i=t?e.rightCount:e.leftCount,r=Math.max(t?-e.balance:e.balance,0),a=_t+r+Math.max(.4,i*.5)*Jn,o=-ht/2,l=-Kn/2,c=n*.03,h=this.ribbonCurve.points;h[0].set(c,o+.05,a),h[1].set(c,o-.004,a-.001),h[2].set(c+n*.004,l+.008,_t+r+.004),h[3].set(c+n*.012,l-.02,.012),h[4].set(c+n*.035,l-.09,.003),h[5].set(c+n*.05,l-.17,.003);const u=this.ribbon.geometry.attributes.position,d=.0125;for(let f=0;f<Lr;f++){const g=f/(Lr-1),v=this.ribbonCurve.getPoint(g,this.ribbonPoint),m=f===Lr-1?.022:0,p=f*3;u.setXYZ(p,v.x-d,v.y,v.z),u.setXYZ(p+1,v.x,v.y+m,v.z+4e-4),u.setXYZ(p+2,v.x+d,v.y,v.z)}u.needsUpdate=!0,this.ribbon.geometry.computeVertexNormals()}dispose(){for(const e of this.materials)e.dispose();this.spineGeo.dispose(),this.walls.left.geometry.dispose(),this.walls.right.geometry.dispose(),this.ribbon.geometry.dispose(),this.frontBoard.geometry.dispose()}}class jv{constructor(e,t,n,i,r,a,o,l,c,h){this.art=e,this.pageCount=t,this.hiPx=i,this.capacity=r,this.anisotropy=a,this.upload=l,this.onChange=c,this.prepare=h,this.easel.width=n,this.easel.height=Math.round(n*yn/Xt);const u=new Xe(o).convertLinearToSRGB(),d=new Uint8Array([Math.round(u.r*255),Math.round(u.g*255),Math.round(u.b*255),255]);this.blank=new bh(d,1,1),this.blank.colorSpace=pt,this.blank.needsUpdate=!0;for(let f=1;f<=t;f++)this.ready.push(null),this.readyQueue.push(f)}ready=[];slots=[];byPage=new Map;wanted=[];readyQueue=[];tick=0;easel=document.createElement("canvas");blank;get(e){return this.byPage.get(e)?.texture??this.ready[e-1]??this.blank}want(e){this.wanted=e.filter(t=>t>=1&&t<=this.pageCount).slice(0,this.capacity),this.readyQueue.sort((t,n)=>this.rank(t)-this.rank(n))}rank(e){const t=this.wanted.indexOf(e);return t===-1?1e3+e:t}invalidate(){this.readyQueue=this.ready.map((e,t)=>t+1);for(const e of this.slots)e.stale=!0}draw(e,t,n=!1){const i=e.getContext("2d");i.setTransform(e.width/Xt,0,0,e.height/yn,0,0),i.clearRect(0,0,Xt,yn),i.save();try{n?this.art.drawBare(i,t):this.art.drawPage(i,t)}catch(r){console.error(`page ${t} failed to draw`,r)}i.restore()}makeTexture(e){const t=new bi(e);return t.colorSpace=pt,t.anisotropy=this.anisotropy,t}step(e){this.tick++;for(let t=0;t<(e?3:2)&&this.readyQueue.length;t++){const n=this.readyQueue.shift();this.draw(this.easel,n);const i=this.ready[n-1]??=this.makeTexture(this.easel);i.needsUpdate=!0,this.upload(i),this.byPage.has(n)||this.onChange(n,i,!1)}if(e)for(const t of this.wanted){const n=this.byPage.get(t);if(n){if(n.used=this.tick,n.stale)return this.prepare(t)||(n.stale=!1,this.draw(n.canvas,t,!0),n.texture.needsUpdate=!0,this.onChange(t,n.texture,!0)),!0;continue}return this.prepare(t)||this.load(t),!0}return this.readyQueue.length>0}load(e){let t;if(this.slots.length<this.capacity){const n=document.createElement("canvas");n.width=this.hiPx,n.height=Math.round(this.hiPx*yn/Xt),t={page:e,canvas:n,texture:this.makeTexture(n),stale:!1,used:this.tick},this.slots.push(t)}else{if(t=this.slots.reduce((i,r)=>this.wanted.includes(i.page)?r:this.wanted.includes(r.page)||i.used<=r.used?i:r),this.wanted.includes(t.page))return;const n=t.page;this.byPage.delete(n),this.onChange(n,this.ready[n-1]??this.blank,!1),t.page=e,t.used=this.tick}t.stale=!1,this.draw(t.canvas,e,!0),t.texture.needsUpdate=!0,this.byPage.set(e,t),this.onChange(e,t.texture,!0)}dispose(){for(const e of this.ready)e?.dispose();for(const e of this.slots)e.texture.dispose();this.blank.dispose()}}const Ir=s=>s*s*(3-2*s),gi=ri.clamp,Jv=.045,Oc=22;function Kv(s,e,t){const n=s.deg*Math.PI/180,[i,r]=[e-s.x,t-s.y];return{s:(i*Math.cos(n)+r*Math.sin(n))/s.w+.5,t:(r*Math.cos(n)-i*Math.sin(n))/s.h+.5}}class Qv{constructor(e,t,n,i){this.pxPerUnit=e,this.anisotropy=t,this.wake=n,this.upload=i,this.veil=new Be(new Dt(20,20),new fn({color:1314057,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,fog:!1})),this.veil.visible=!1,this.veil.renderOrder=20,this.group.add(this.veil)}group=new vt;pages=new Map;hover=null;veil;hands=[];drawn=new Map;close=null;spare=[];warm(e,t,n){const i=document.createElement("canvas");i.width=i.height=2;const r=new bi(i);r.colorSpace=pt;const a=new Dt(.001,.001);a.setAttribute("aSpine",new ft(new Float32Array(4),1));const o=new Be(a,Ic(r,{value:1}));o.castShadow=o.receiveShadow=!0,this.spare.push(o);for(const l of[o,this.veil])e.compileAsync(l,n,t)}get held(){return this.hands.some(e=>e.up)}draw(e,t){const n=document.createElement("canvas");n.width=Math.max(2,Math.round(e.w*t)),n.height=Math.max(2,Math.round(e.h*t));const i=n.getContext("2d");i.imageSmoothingQuality="high",i.setTransform(n.width/e.w,0,0,n.height/e.h,n.width/2,n.height/2),e.draw(i);const r=new bi(n);return r.colorSpace=pt,r.anisotropy=this.anisotropy,r}prepare(e,t){const n=this.drawn.get(e)??[];this.drawn.set(e,n);const i=t()[n.length];if(!i)return!1;const r=this.draw(i,this.pxPerUnit/Xt);return this.upload(r),n.push(r),!0}lay(e,t,n,i,r){this.clear(e);const a=this.drawn.get(e)??[];if(this.drawn.delete(e),a.length!==t.length)for(const o of a.splice(0))o.dispose();t.length&&this.pages.set(e,t.map((o,l)=>{const c=a[l]??this.draw(o,this.pxPerUnit/Xt),h=Yv(n,o,r,c);h.mesh.renderOrder=h.shade.renderOrder=l,this.group.add(h.shade,h.mesh);const u=Math.abs(Math.sin(o.x*12.9+o.y*78.2+e))*1e3,d=v=>Math.abs(Math.sin(u*(v+1.37)))*97.3%1,f=o.h/1e3,g=[0,0,.004+.014*d(1),.004+.014*d(2),(o.kind==="note"?.032:.02+.014*d(3))*(.4+.6*f)];return o.kind==="picture"&&d(4)<.25&&(g[d(5)<.5?0:1]=.016),{item:o,page:e,...h,face:c,sheet:n,leaf:i,back:r,at:[0,0,0,0,0],speed:[0,0,0,0,0],rest:g,seed:u,was:0}}))}clear(e){for(const t of this.pages.get(e)??[]){for(const n of this.hands.filter(i=>i.paper===t))this.drop(n);this.close?.paper===t&&this.forget(),this.hover?.paper===t&&(this.hover=null),this.group.remove(t.mesh,t.shade),Xh(t.mesh),t.shade.geometry.dispose(),t.shade.material.dispose(),t.face.dispose()}this.pages.delete(e)}find(e,t,n){for(const i of(this.pages.get(e)??[]).slice().reverse()){const{s:r,t:a}=Kv(i.item,t,n);if(r>=0&&r<=1&&a>=0&&a<=1)return{paper:i,s:r,t:a}}return null}point(e,t=0,n=0){return this.hover=e===null?null:this.find(e,t,n),this.hover&&this.ready(this.hover.paper),this.hover!==null}ready(e){if(this.close?.paper===e)return this.close.map;this.forget();const t=this.draw(e.item,Math.min(3,2e3/Math.max(e.item.w,e.item.h)));return this.upload(t),this.close={paper:e,map:t},t}forget(){this.close?.map.dispose(),this.close=null}pickUp(e,t,n){const i=this.find(e,t,n);if(!i)return!1;const{paper:r}=i;this.hover=null,this.wake();const a=this.hands.find(g=>g.paper===r);if(a)return a.up=!0,!0;const{item:o,back:l}=r,c=this.ready(r);this.close=null;const h=new Dt(o.w/Xt,o.h/yn*ht,Oc,Oc),u=new Float32Array(h.attributes.uv.count);for(let g=0;g<u.length;g++){const v=(o.x+(h.attributes.uv.getX(g)-.5)*o.w)/Xt;u[g]=l?1-v:v}h.setAttribute("aSpine",new ft(u,1));const d={value:1},f=new Be(h,Ic(c,d));return f.renderOrder=21,f.frustumCulled=!1,f.castShadow=f.receiveShadow=!0,this.group.add(f),this.hands.push({paper:r,mesh:f,shade:d,lift:0,up:!0,tilt:new J}),!0}putDown(){for(const e of this.hands)e.up=!1;this.wake()}drop(e){const{mesh:t,paper:n}=e;this.group.remove(t),t.geometry.dispose(),t.material.map?.dispose(),t.material.dispose(),this.hands=this.hands.filter(i=>i!==e),n.mesh.visible=!0,n.shade.material.opacity=1}through(e){const t=this.hands.find(c=>c.up);if(!t)return null;t.mesh.geometry.computeBoundingSphere();const n=e.intersectObject(t.mesh,!1)[0]?.uv;if(!n)return null;const{item:i,page:r}=t.paper,a=i.deg*Math.PI/180,[o,l]=[(n.x-.5)*i.w,(.5-n.y)*i.h];return{page:r,x:i.x+o*Math.cos(a)-l*Math.sin(a),y:i.y+o*Math.sin(a)+l*Math.cos(a)}}update(e,t,n,i,r,a){let o=!1;for(const c of this.pages.values())for(const h of c)this.stir(h,e,t,n,a)&&(o=!0);let l=0;for(const c of this.hands.slice())this.carry(c,e,t,i,r,a),l=Math.max(l,Ir(c.lift)),o=!0;return this.veil.visible=l>0,this.veil.material.opacity=.62*l,l>0&&(i.getWorldDirection(this.toward),this.veil.position.copy(i.position).addScaledVector(this.toward,.4),this.veil.quaternion.copy(i.quaternion)),o}stir(e,t,n,i,r){const a=i[e.leaf],o=i[gi(e.back?e.leaf+1:e.leaf-1,0,it-1)],l=Math.abs(a.progress-o.progress),c=Ir(gi((l-.05)/.3,0,1)),h=this.hands.find(m=>m.paper===e);e.mesh.visible=l>.002&&!h,e.shade.material.opacity=h?gi(1-h.lift/.12,0,1):1,e.shade.visible=l>.002&&e.shade.material.opacity>0;const u=gi(Math.abs(a.progress-e.was)/t,0,3);if(e.was=a.progress,l<=.002)return!1;const d=this.hover?.paper===e?this.hover:null;let f=!1;const g=Math.max(1,Math.ceil(t/.012)),v=t/g;for(let m=0;m<5;m++){let p=e.rest[m];if(m>1||e.rest[m]>0){if(d){const y=m===4?.45+.35*d.t:gi(1.1-Math.hypot(d.s-m%2,d.t-(m>1?1:0)),0,1)*.7;p+=Jv*y}!r&&u>.05&&(p+=u*.012*(1+.7*Math.sin(n*.021+m*1.9+e.seed))),r||(p+=e.rest[m]*.18*Math.sin(n*.0011+m*1.3+e.seed))}if(r){e.at[m]=p;continue}for(let y=0;y<g;y++)e.speed[m]+=((p-e.at[m])*130-e.speed[m]*8.5)*v,e.at[m]=Math.max(0,e.at[m]+e.speed[m]*v);(Math.abs(e.speed[m])>.016||Math.abs(p-e.at[m])>.003)&&(f=!0)}return e.uniforms.uCorners.value.set(e.at[0],e.at[1],e.at[2],e.at[3]).multiplyScalar(c),e.uniforms.uFoot.value=e.at[4]*c,f}goal=new D;toward=new D;lean=new Pi;euler=new vn;home=new D;held_=new D;carry(e,t,n,i,r,a){const{mesh:o,paper:l,tilt:c}=e,h=e.up?1:0;if(e.lift=a?h:gi(e.lift+Math.sign(h-e.lift)*Math.min(t,.05)/.7,0,1),!e.up&&e.lift===0)return this.drop(e);i.getWorldDirection(this.toward);const{width:u,height:d}=o.geometry.parameters,f=Math.tan(ri.degToRad(i.fov/2)),g=Math.max(.42,d/(2*f*.86),u/(2*f*i.aspect*.9));this.goal.copy(i.position).addScaledVector(this.toward,g);const v=1-Math.pow(.01,t/.5);c.x+=((a?0:r.x)-c.x)*v,c.y+=((a?0:r.y)-c.y)*v,this.lean.setFromEuler(this.euler.set(c.y*.1,c.x*.14,a?0:Math.sin(n*9e-4)*.012)),this.lean.premultiply(i.quaternion);const m=(.05+(a?0:.012*Math.sin(n*.0013)))*Math.max(u,d),p=Math.min(.14,d*.15),y=o.geometry.attributes.position,x=o.geometry.attributes.uv;for(let _=0;_<y.count;_++){const L=x.getX(_),C=1-x.getY(_),P=Ir(gi(e.lift*(1+p)-p*(1-C),0,1)),[R,M]=[L-.5,.5-C];this.held_.set(R*u,M*d,m*(R*R*2.2+(R*.6-M*.4)**2-.3)).applyQuaternion(this.lean).add(this.goal),qv(l.sheet,l.uniforms,l.item,l.back,L,C,this.home).lerp(this.held_,P),y.setXYZ(_,this.home.x,this.home.y,this.home.z)}y.needsUpdate=!0,o.geometry.computeVertexNormals(),e.shade.value=1-Ir(e.lift)}dispose(){for(const e of this.hands.slice())this.drop(e);this.forget();for(const e of this.drawn.values())for(const t of e)t.dispose();for(const e of[...this.pages.keys()])this.clear(e);for(const e of this.spare){e.geometry.dispose();const t=e.material;t.map?.dispose(),t.dispose()}this.veil.geometry.dispose(),this.veil.material.dispose()}}class e_ extends Hf{constructor(e){super(e),this.type=Dn}parse(e){const a=function(R,M){switch(R){case 1:throw new Error("THREE.RGBELoader: Read Error: "+(M||""));case 2:throw new Error("THREE.RGBELoader: Write Error: "+(M||""));case 3:throw new Error("THREE.RGBELoader: Bad File Format: "+(M||""));default:case 4:throw new Error("THREE.RGBELoader: Memory Error: "+(M||""))}},u=function(R,M,S){M=M||1024;let I=R.pos,U=-1,k=0,H="",B=String.fromCharCode.apply(null,new Uint16Array(R.subarray(I,I+128)));for(;0>(U=B.indexOf(`
`))&&k<M&&I<R.byteLength;)H+=B,k+=B.length,I+=128,B+=String.fromCharCode.apply(null,new Uint16Array(R.subarray(I,I+128)));return-1<U?(R.pos+=k+U+1,H+B.slice(0,U)):!1},d=function(R){const M=/^#\?(\S+)/,S=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,b=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,I=/^\s*FORMAT=(\S+)\s*$/,U=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,k={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0};let H,B;for((R.pos>=R.byteLength||!(H=u(R)))&&a(1,"no header found"),(B=H.match(M))||a(3,"bad initial token"),k.valid|=1,k.programtype=B[1],k.string+=H+`
`;H=u(R),H!==!1;){if(k.string+=H+`
`,H.charAt(0)==="#"){k.comments+=H+`
`;continue}if((B=H.match(S))&&(k.gamma=parseFloat(B[1])),(B=H.match(b))&&(k.exposure=parseFloat(B[1])),(B=H.match(I))&&(k.valid|=2,k.format=B[1]),(B=H.match(U))&&(k.valid|=4,k.height=parseInt(B[1],10),k.width=parseInt(B[2],10)),k.valid&2&&k.valid&4)break}return k.valid&2||a(3,"missing format specifier"),k.valid&4||a(3,"missing image size specifier"),k},f=function(R,M,S){const b=M;if(b<8||b>32767||R[0]!==2||R[1]!==2||R[2]&128)return new Uint8Array(R);b!==(R[2]<<8|R[3])&&a(3,"wrong scanline width");const I=new Uint8Array(4*M*S);I.length||a(4,"unable to allocate buffer space");let U=0,k=0;const H=4*b,B=new Uint8Array(4),q=new Uint8Array(H);let W=S;for(;W>0&&k<R.byteLength;){k+4>R.byteLength&&a(1),B[0]=R[k++],B[1]=R[k++],B[2]=R[k++],B[3]=R[k++],(B[0]!=2||B[1]!=2||(B[2]<<8|B[3])!=b)&&a(3,"bad rgbe scanline format");let re=0,le;for(;re<H&&k<R.byteLength;){le=R[k++];const Re=le>128;if(Re&&(le-=128),(le===0||re+le>H)&&a(3,"bad scanline data"),Re){const ze=R[k++];for(let Y=0;Y<le;Y++)q[re++]=ze}else q.set(R.subarray(k,k+le),re),re+=le,k+=le}const xe=b;for(let Re=0;Re<xe;Re++){let ze=0;I[U]=q[Re+ze],ze+=b,I[U+1]=q[Re+ze],ze+=b,I[U+2]=q[Re+ze],ze+=b,I[U+3]=q[Re+ze],U+=4}W--}return I},g=function(R,M,S,b){const I=R[M+3],U=Math.pow(2,I-128)/255;S[b+0]=R[M+0]*U,S[b+1]=R[M+1]*U,S[b+2]=R[M+2]*U,S[b+3]=1},v=function(R,M,S,b){const I=R[M+3],U=Math.pow(2,I-128)/255;S[b+0]=pr.toHalfFloat(Math.min(R[M+0]*U,65504)),S[b+1]=pr.toHalfFloat(Math.min(R[M+1]*U,65504)),S[b+2]=pr.toHalfFloat(Math.min(R[M+2]*U,65504)),S[b+3]=pr.toHalfFloat(1)},m=new Uint8Array(e);m.pos=0;const p=d(m),y=p.width,x=p.height,_=f(m.subarray(m.pos),y,x);let L,C,P;switch(this.type){case an:P=_.length/4;const R=new Float32Array(P*4);for(let S=0;S<P;S++)g(_,S*4,R,S*4);L=R,C=an;break;case Dn:P=_.length/4;const M=new Uint16Array(P*4);for(let S=0;S<P;S++)v(_,S*4,M,S*4);L=M,C=Dn;break;default:throw new Error("THREE.RGBELoader: Unsupported type: "+this.type)}return{width:y,height:x,data:L,header:p.string,gamma:p.gamma,exposure:p.exposure,type:C}}setDataType(e){return this.type=e,this}load(e,t,n,i){function r(a,o){switch(a.type){case an:case Dn:a.colorSpace=Ti,a.minFilter=Ot,a.magFilter=Ot,a.generateMipmaps=!1,a.flipY=!0;break}t&&t(a,o)}return super.load(e,r,n,i)}}const vi=.309,qn=.5175,dn=.054,kc=1.7,Ji={w:.25,h:.19,y:.128},Jt={r:.099,hub:.036,y:-.122},Ur=3,Es=300,Xa=228,Nr=28,t_=s=>s*s*(3-2*s);function Ds(s,e,t){const n=new sl,i=-s/2,r=-e/2;return n.moveTo(i+t,r),n.lineTo(i+s-t,r),n.absarc(i+s-t,r+t,t,-Math.PI/2,0,!1),n.lineTo(i+s,r+e-t),n.absarc(i+s-t,r+e-t,t,0,Math.PI/2,!1),n.lineTo(i+t,r+e),n.absarc(i+t,r+e-t,t,Math.PI/2,Math.PI,!1),n.lineTo(i,r+t),n.absarc(i+t,r+t,t,Math.PI,Math.PI*1.5,!1),n}function Bc(s,e,t,n,i){const r=new qs(Ds(s-i*2,e-i*2,t-i),{depth:n-i*2,bevelEnabled:!0,bevelSize:i,bevelThickness:i,bevelSegments:5,curveSegments:12});return r.translate(0,0,i),r}class n_{constructor(e,t,n,i,r,a){this.renderer=e,this.player=t,this.sleeve=n,this.base=i,this.small=r,this.wake=a,this.wood=new Ft({color:4862498,roughness:.75});const o=new Be(new Dt(26,26),this.wood);o.receiveShadow=!0,this.group.add(o),this.screenCanvas.width=Es*Ur,this.screenCanvas.height=Xa*Ur,this.screenTexture=new bi(this.screenCanvas),this.screenTexture.colorSpace=pt,this.screenTexture.anisotropy=8,this.buildPod(),this.cord=this.buildEarphones(),this.group.add(this.pod,this.cord,this.window),this.podHitbox=new Be(new Li(vi,qn,dn),new fn),this.podHitbox.position.z=dn/2,this.podHitbox.visible=!1,this.pod.add(this.podHitbox),this.veil=new Be(new Dt(20,20),new fn({color:1314057,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,fog:!1})),this.veil.visible=!1,this.veil.renderOrder=20,this.group.add(this.veil),t.onChange=()=>{this.drawScreen(),this.wake()},this.drawScreen()}group=new vt;pod=new vt;held=!1;lift=0;rest=new D;restTurn=new Pi;screenCanvas=document.createElement("canvas");screenTexture;veil;shiny=[];wood;props=new Map;podHitbox;cord;podParts=[];plastic(e,t,n=0){const i=new Ft({color:e,roughness:t,metalness:n});return this.shiny.push(i),i}buildPod(){const e=(m,p,y,x=0)=>{const _=new Be(m,p);_.position.set(0,x,y),_.castShadow=!0;const L=p.transparent;return p.transparent=!0,this.podParts.push({mesh:_,order:L?1:0}),this.pod.add(_),_};e(Bc(vi,qn,.034,.04,.014),this.plastic(13948118,.16,1),0),e(Bc(vi-.002,qn-.002,.033,.02,.006),this.plastic(12830410,.46,.55),dn-.02);const t=Ds(vi+.008,qn+.008,.038),n=new Gs;n.absarc(0,Jt.y,Jt.r+.007,0,Math.PI*2,!0),t.holes.push(n);const i=this.plastic(16777215,.12);Object.assign(i,{transparent:!0,opacity:.05,depthWrite:!1});const r=new qs(t,{depth:.002,bevelEnabled:!0,bevelSize:.003,bevelThickness:.003,bevelSegments:4,curveSegments:48});e(r,i,dn+.003).castShadow=!1;const a=Ds(vi+.014,qn+.014,.041);a.holes.push(new Gs(Ds(vi+.002,qn+.002,.035).getPoints(12)));const o=this.plastic(16777215,.1);Object.assign(o,{transparent:!0,opacity:.2,depthWrite:!1}),e(new qs(a,{depth:dn+.004,bevelEnabled:!1,curveSegments:12}),o,0);const l=e(new al(Ds(Ji.w+.012,Ji.h+.012,.008)),this.plastic(1513498,.25),dn+6e-4,Ji.y);l.castShadow=!1;const c=e(new Dt(Ji.w,Ji.h),new fn({map:this.screenTexture,toneMapped:!1}),dn+.0014,Ji.y);c.castShadow=!1;const h=512,u=document.createElement("canvas");u.width=u.height=h;const d=u.getContext("2d");d.fillStyle="#f4f3f0",d.fillRect(0,0,h,h),d.fillStyle="#77787b",d.font='600 44px "Helvetica Neue", Helvetica, Arial, sans-serif',d.textAlign="center",d.textBaseline="middle",d.fillText("MENU",h/2,74);const f=(m,p,y,x=15)=>{d.beginPath(),d.moveTo(m,p-x),d.lineTo(m+y*x*1.5,p),d.lineTo(m,p+x),d.fill()};for(const m of[-1,1]){const p=h/2+m*178;f(p-m*22,h/2,m),f(p,h/2,m),d.fillRect(p+m*22-3,h/2-15,6,30)}f(h/2-26,h-74,1),d.fillRect(h/2+8,h-89,7,30),d.fillRect(h/2+21,h-89,7,30);const g=new bi(u);g.colorSpace=pt,g.anisotropy=8;const v=this.plastic(16777215,.4);v.map=g,e(new rs(Jt.r,72),v,dn+8e-4,Jt.y).castShadow=!1,e(new rl(Jt.hub,Jt.hub+.0016,48),this.plastic(12171445,.5),dn+.0014,Jt.y).castShadow=!1,e(new rs(Jt.hub,48),this.plastic(11843515,.45,.5),dn+.0012,Jt.y).castShadow=!1}buildEarphones(){const e=new vt,t=this.plastic(15855593,.42),n=this.plastic(4868684,.8),i=(c,h)=>{const u=new tl(c.map(f=>new D(...f)),!1,"centripetal"),d=new Be(new ol(u,c.length*14,h,8),t);d.castShadow=!0,e.add(d)},r=.0085;i([[0,-.012,.027],[0,.05,.026],[.012,.11,.014],[.06,.17,r],[.15,.17,r],[.2,.08,r],[.17,-.06,r],[.215,-.2,r],[.31,-.2,r],[.345,-.06,r],[.29,.08,.024],[.2,.17,r],[.13,.27,r],[.15,.38,r],[.24,.43,r]],.0058),i([[.24,.43,r],[.33,.44,r],[.4,.37,r],[.38,.27,r],[.3,.255,r]],.0042),i([[.24,.43,r],[.3,.5,r],[.24,.57,r],[.14,.555,r],[.08,.5,r]],.0042);const o=new Be(new Os(.0115,.046,6,16),t);o.position.set(0,.02,.027);const l=new Be(new Os(.0125,.075,6,16),t);l.position.set(.365,.415,.013),l.rotation.z=.86,e.add(o,l);for(const[c,h,u]of[[.3,.255,1.72],[.08,.5,2.6]]){const d=new vt,f=new Be(new il(.0125,.0075,.072,20),t);f.position.y=.03;const g=new Be(new Qr(.031,36,24),t);g.scale.set(1.08,.94,.82),g.position.set(.008,.084,.006);const v=new Be(new Os(.0042,.012,4,10),n);v.position.set(.016,.086,.0305),v.rotation.z=.5;const m=new Be(new Qr(.0165,24,14),n);m.scale.set(.5,1,.8),m.position.set(.0355,.08,.01),d.add(f,g,v,m),d.position.set(c,h,.021),d.rotation.z=u,e.add(d)}return e.traverse(c=>c.castShadow=!0),e}cutout(e,t,n,i=16777215){const r=new Be(new Dt(t,t),new Ft({map:e,color:i,roughness:1,transparent:!0,alphaTest:.02,shadowSide:at}));return r.customDepthMaterial=new Qs({depthPacking:js,map:e,alphaTest:.5,side:at}),r.position.z=n,r.castShadow=r.receiveShadow=!0,r}window=new vt;followSun(e,t){const n=kc*.72;this.window.position.set(n*(e.x/e.z-3.3/4.5),n*(e.y/e.z-2.9/4.5),0),this.window.rotation.z=.011*Math.sin(t*.77)+.006*Math.sin(t*1.9+1);for(const{o:i,y:r,h:a}of this.leaning)i.position.x=-e.x/e.z*a,i.position.y=r-e.y/e.z*a}leaning=[];buildWindow(){this.window.clear();const e=new fn({colorWrite:!1,depthWrite:!1,side:at}),t=kc,n=Math.PI-(this.narrow?.34:.98),i=(r,a,o,l)=>{const c=new Be(new Dt(l,o),e);c.position.set(-Math.sin(n)*r+Math.cos(n)*a+t*(3.3/4.5),Math.cos(n)*r+Math.sin(n)*a+t*(2.9/4.5),t),c.rotation.z=n,c.castShadow=!0,this.window.add(c)};for(const r of[1,-1]){i(r*1.47,0,.17,7),i(r*1.99,0,.1,7),i(r*3.35,0,1.7,7);for(const a of[-1.5,.1,1.7])i(r*1.97,a,1,.1)}}async load(){const e=d=>`${this.base}table/${d}`,t=new Gf,n=async(d,f=!0)=>{const g=await t.loadAsync(e(d));return f&&(g.colorSpace=pt),g.anisotropy=this.renderer.capabilities.getMaxAnisotropy(),g},i=async()=>{const[d,f,g]=await Promise.all([n(this.small?"wood-small.webp":"wood.webp"),n("wood-rough.webp",!1),n("wood-normal.webp",!1)]);for(const v of[d,f,g])v.wrapS=v.wrapT=$r,v.repeat.set(26/4.2,26/4.2),v.offset.set(.37,.21);Object.assign(this.wood,{map:d,roughnessMap:f,normalMap:g,roughness:1}),this.wood.color.setRGB(1.75,1.66,1.6),this.wood.normalScale.set(.7,.7),this.wood.needsUpdate=!0,this.wake()},r=async()=>{const d=await new e_().loadAsync(e("cafe.hdr")),f=new No(this.renderer);d.mapping=Zr;const g=f.fromEquirectangular(d).texture;d.dispose(),f.dispose();for(const v of this.shiny)v.envMap=g,v.envMapRotation.set(-Math.PI/2,0,0),v.envMapIntensity=v.metalness>.5?1:.55,v.needsUpdate=!0;this.wood.envMap=g,this.wood.envMapRotation.set(-Math.PI/2,0,0),this.wood.envMapIntensity=.3,this.wood.needsUpdate=!0,this.wake()},a=(d,f)=>{this.props.set(d,f),this.group.add(f),this.arrange(this.narrow)},o=(d,f,g)=>{const v=document.createElement("canvas");v.width=v.height=320;const m=v.getContext("2d");m.shadowColor="#000",m.shadowBlur=20,m.shadowOffsetX=1e3,m.drawImage(d.image,-968,32,256,256);const p=new Be(new Dt(f*1.25,f*1.25),new fn({color:1313284,transparent:!0,opacity:g,depthWrite:!1}));return p.material.map=new bi(v),p.position.set(-.008,-.01,.02),p},l=(d,f)=>{const g=new vt;for(let v=0;v<=5;v++){const m=this.cutout(d,f*(1-v*.012),.03+v*.008);m.material.colorWrite=m.material.depthWrite=!1,m.receiveShadow=!1,m.position.x=-3.3/4.5*.027*v,m.position.y=-2.9/4.5*.027*v,this.leaning.push({o:m,y:0,h:.027*v}),g.add(m)}return g},c=(d,f)=>{const g=new fn({colorWrite:!1,depthWrite:!1,side:at}),v=new vt;for(let m=0;m<=8;m++){const p=new Be(new rs(d*(1+m*.012),48),g);p.position.set(-3.3/4.5*.024*m,f-2.9/4.5*.024*m,.03+m*.009),this.leaning.push({o:p,y:f,h:.024*m}),p.castShadow=!0,v.add(p)}return v},h=async()=>{const[d,f,g,v]=await Promise.all(["paper-front","paper-back","croissant","latte"].map(x=>n(`${x}.webp`)));for(const[x,_,L,C,P]of[["paper back",f,.004,1,1.36],["paper front",d,.013,1.1,1.55]]){const R=this.cutout(_,1,L);R.scale.set(C,P,1),a(x,new vt().add(R))}const m=.637,p=this.cutout(g,m,.08);p.castShadow=!1,a("croissant",new vt().add(l(g,m),o(g,m,.6),p));const y=this.cutout(v,.625,.12);y.castShadow=!1,a("coffee",new vt().add(o(v,.6,.5),y,c(.2,-.07)))},u=d=>f=>console.warn(`the ${d} did not arrive`,f);await i().catch(u("wood")),await h().catch(u("coffee")),await r().catch(u("light in the room"))}narrow=!1;screenCorner=new J(-2.27,-1.15);arrange(e,t=this.screenCorner){this.narrow=e,this.screenCorner=t;const n=(i,r,a,o=0)=>{const l=this.props.get(i);l&&(l.position.set(r,a,0),l.rotation.z=o)};if(e)this.rest.set(.62,-1.06,0),this.restTurn.setFromAxisAngle(new D(0,0,1),1.42),n("paper back",.86,1.72,-.5),n("paper front",.3,1.86,.22),n("croissant",.33,1.35),n("coffee",.82,1.33);else{this.rest.set(1.36,-.4,0),this.restTurn.setFromAxisAngle(new D(0,0,1),-.13);const i=Math.min(t.x,-2.27)+Math.min(.2,Math.max(0,-2.27-t.x)*.5),r=t.y;n("paper back",i+.36,r+1.1,.8),n("paper front",i+.62,r+.05,.48),n("croissant",i+.54,r+.965),n("coffee",i+.88,r+.6)}this.buildWindow(),this.cord.scale.x=e?-1:1,this.cord.quaternion.copy(this.restTurn),this.cord.position.set(0,qn/2,0).applyQuaternion(this.restTurn).add(this.rest),this.wake()}local=new D;hit(e){this.podHitbox.visible=!0;const t=e.intersectObject(this.podHitbox,!1)[0];if(this.podHitbox.visible=!1,!t)return null;const n=this.pod.worldToLocal(this.local.copy(t.point)),i=n.x,r=n.y-Jt.y,a=Math.hypot(i,r);return a<Jt.hub?"play":a>Jt.r+.008?"body":Math.abs(i)>Math.abs(r)?i<0?"previous":"next":r>0?"menu":"play"}pickUp(){this.held||(this.held=!0,this.wake())}putDown(){this.held&&(this.held=!1,this.wake())}goal=new D;toward=new D;update(e,t,n){const i=this.held?1:0,r=this.lift!==i;r&&(this.lift=n?i:ri.clamp(this.lift+Math.sign(i-this.lift)*Math.min(e,.05)/.55,0,1));const a=t_(this.lift);t.getWorldDirection(this.toward);const o=Math.tan(ri.degToRad(t.fov/2)),l=Math.max(qn/(2*o*.8),vi/(2*o*t.aspect*.84));this.goal.copy(t.position).addScaledVector(this.toward,l+dn),this.pod.position.lerpVectors(this.rest,this.goal,a),this.pod.quaternion.slerpQuaternions(this.restTurn,t.quaternion,a),this.cord.visible=!0,this.veil.visible=a>0,this.veil.material.opacity=.56*a,this.veil.position.copy(t.position).addScaledVector(this.toward,.3);for(const{mesh:c,order:h}of this.podParts)c.renderOrder=(a>0?21:0)+h;return this.veil.quaternion.copy(t.quaternion),this.pod.updateMatrixWorld(),r}drawScreen(){const e=this.screenCanvas.getContext("2d"),{song:t,index:n,playing:i,position:r,duration:a}=this.player,o='"Helvetica Neue", Helvetica, Arial, sans-serif';e.setTransform(Ur,0,0,Ur,0,0),e.fillStyle="#fbfaf7",e.fillRect(0,0,Es,Xa);const l=e.createLinearGradient(0,0,0,Nr);l.addColorStop(0,"#f1efeb"),l.addColorStop(1,"#cfccc6"),e.fillStyle=l,e.fillRect(0,0,Es,Nr),e.fillStyle="#a9a69f",e.fillRect(0,Nr-1,Es,1),e.fillStyle="#2b2724",e.textBaseline="middle",e.textAlign="left",e.font=`600 14px ${o}`,e.fillText(t?"Now Playing":"iPod",10,Nr/2),i?(e.beginPath(),e.moveTo(242,8),e.lineTo(252,14),e.lineTo(242,20),e.fill()):(e.fillRect(242,9,3,10),e.fillRect(248,9,3,10)),e.textAlign="center",e.strokeStyle="#6d6a64",e.strokeRect(266.5,9.5,20,9),e.fillStyle="#7f8b62",e.fillRect(268,11,14,6),e.fillStyle="#6d6a64",e.fillRect(287.5,12,2,4);const c=(h,u,d,f,g,v,m)=>{e.fillStyle=m;let p=g;do e.font=`${v} ${p}px ${o}`;while(e.measureText(h).width>f&&--p>9);e.fillText(h,u,d)};if(!t)c("No Music",Es/2,118,260,20,600,"#55504a");else{const h=this.player.covers.get(n),u=()=>{e.beginPath(),e.rect(0,0,112,112),e.clip(),h?e.drawImage(h,0,0,112,112):(e.fillStyle="#7a2f3a",e.fillRect(0,0,112,112),this.sleeve?.(e,112,n))};e.save(),e.translate(16,266),e.scale(1,-1),u(),e.restore();const d=e.createLinearGradient(0,154,0,186);d.addColorStop(0,"rgba(251,250,247,0.66)"),d.addColorStop(1,"#fbfaf7"),e.fillStyle=d,e.fillRect(0,154,140,Xa-154),e.save(),e.translate(16,42),u(),e.restore(),e.textAlign="left",c(t.title,144,72,146,18,600,"#2b2724"),c(t.artist,144,96,146,14,400,"#55504a"),c(`${n+1} of ${Qt.length}`,144,130,146,12,400,"#79746c");const f=v=>`${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,"0")}`;c(f(r),14,205,40,12,600,"#2b2724"),e.fillStyle="#dedad3",e.fillRect(50,200,194,10);const g=e.createLinearGradient(0,200,0,210);g.addColorStop(0,"#b3707a"),g.addColorStop(1,"#7a2f3a"),e.fillStyle=g,e.fillRect(50,200,a?194*r/a:0,10),e.textAlign="right",c(`-${f(Math.max(0,a-r))}`,288,205,42,12,600,"#2b2724")}this.screenTexture.needsUpdate=!0}redraw(){this.drawScreen()}dispose(){this.group.traverse(e=>{if(!(e instanceof Be))return;e.geometry.dispose();const t=e.material;for(const n of[t.map,t.normalMap,t.roughnessMap,t.envMap])n?.dispose();t.dispose()})}}const Kt=ri.clamp,Ts=(s,e)=>1-Math.pow(.01,e/s),As=s=>{const e=Kt(s,0,1);return e*e*(3-2*e)};class i_{constructor(e,t){this.input=e,this.requestFrame=t;for(let n=0;n<it;n++)this.leaves.push({index:n,rigid:n===0||n===it-1,progress:0,direction:1,bow:-1,curve:{arc:0,angleDeg:0},curveTarget:{arc:0,angleDeg:0},wobble:{arc:.5,angle:.5,tilt:0},side:0,hingeZ:0,stackLift:0,bend:0,fold:new J(1,0),curl:new J(0,1),rotation:0,moving:!1,depth:n,landedAt:-1e9,landSpeed:0});this.bindInput()}leaves=[];pose={balance:sn,slopeLeft:0,slopeRight:0,rightCount:wt,leftCount:0,slide:0,openRight:0,openLeft:1};events={};reducedMotion=!1;current=0;flights=[];drag=null;press=null;hold=null;jump=null;hover={active:!1,x:0,y:0};hovered=-1;leader=-1;dirty=!0;last=0;hit=new D;abort=new AbortController;get position(){return this.current}get turning(){return this.flights.length>0||this.drag!==null}get busy(){return this.turning||this.hold!==null||this.jump!==null}get dragSpeed(){return this.drag?this.drag.speed:0}get draggedLeaf(){return this.drag?this.leaves[this.drag.index]:null}dispose(){this.cancelHold(),this.cancelJump(),this.abort.abort()}wake(){this.dirty=!0,this.requestFrame()}flipSeconds(e){return this.reducedMotion?Math.min(e,.28):e}randomWobble(){return this.reducedMotion?{arc:.5,angle:.5,tilt:0}:{arc:Math.random(),angle:Math.random(),tilt:2*Math.random()-1}}pointAt(e,t){return this.input.point(e,t,this.hit)}arcLimit(e){const t=Math.abs(e)*Math.PI/180,n=Math.cos(t)/(1-ht/2*Math.sin(t));return Ge.cornerRollMax/(Math.PI*n)}restingArc(e,t){return e.rigid?0:Math.min(Ge.arc*(1-e.wobble.arc*Ge.arcJitter),this.arcLimit(t))}inFlight(e){return this.flights.some(t=>t.index===e)}leafAt(e,t){const n=this.pointAt(e,t);if(!n)return null;const i=ht/2+ks+.04,r=1+ks+this.pose.slide+.05;if(Math.abs(n.y)>i||Math.abs(n.x)>r)return null;const a=this.current===0&&!this.busy,o=this.current===it&&!this.busy;if(a&&n.x<-.04||o&&n.x>.04)return null;const l=a?!0:o?!1:n.x>=0;return(l?this.current>=it:this.current<=0)?null:{index:l?this.current:this.current-1,forward:l,point:n}}grabbedX(e,t,n){const i=this.shapeOf(e,t),r=n.grabR*i.cos+n.grabY*i.sin,a=-n.grabR*i.sin+n.grabY*i.cos,o=Math.max(0,r-i.curlStart),l=o/i.curlLength*i.bend,c=Math.abs(l)<1e-4,h=r-o+o*(c?1:Math.sin(l)/l),u=-e.bow*o*(c?0:(1-Math.cos(l))/l),d=h*i.cos-a*i.sin,f=t*Math.PI+.5*e.bow*i.tipLift,g=d*Math.cos(f)-u*Math.sin(f),v=Math.max(0,d*Math.sin(f)+u*Math.cos(f)),m=this.input.eye();return m.x+(g-m.x)*m.height/Math.max(.2,m.height-v)}progressUnderHand(e){const t=this.leaves[e.index],n=e.handX+e.offset*(1-Math.min(1,Math.abs(e.handX-e.x0)/.5));let i=0,r=1;for(let a=0;a<14;a++){const o=(i+r)/2;this.grabbedX(t,o,e)>n?i=o:r=o}return(i+r)/2}shapeOf(e,t){const n=e.rigid?0:Math.sin(t*Math.PI)*Math.PI*e.curve.arc,i=e.curve.angleDeg*Math.PI/180,r=Math.cos(i),a=Math.sin(i),o=ht/2,l=1-o*Math.sin(Math.abs(i)),c=1-l,h=Math.max(0,r+a*o*Math.sign(a)-c),u=h/l*n,d=h*(Math.abs(u)<1e-4?0:(1-Math.cos(u))/u);return{bend:n,cos:r,sin:a,curlStart:c,curlLength:l,tipLift:d}}curveFor(e,t,n){const i=this.leaves[n];if(i.rigid)return{arc:0,angleDeg:0};const r=i.wobble,a=Ge.maxTiltDeg,o=this.pointAt(e,t);let l=0;if(o){let f=Math.atan2(o.y,o.x)*180/Math.PI;f>90&&(f=180-f),f<-90&&(f=-180-f);const g=1-r.angle*Ge.angleJitter;l=Kt(f/90*a*Math.min(1.3,Math.hypot(o.x,o.y))*g+r.tilt*Ge.tiltJitterDeg,-a,a)}const c=this.leaves[this.leader];if(!(c&&!c.rigid&&this.leader!==n&&this.inFlight(this.leader)&&!(c.direction>0?c.progress>.5:c.progress<.5)))return{arc:this.restingArc(i,l),angleDeg:l};const u=c.curveTarget;l=Kt(l,Math.min(0,u.angleDeg),Math.max(0,u.angleDeg));const d=1-.08*r.arc;return{arc:Math.min(u.arc*d,this.arcLimit(l)),angleDeg:l}}setCurve(e,t,n){e.curveTarget.arc=t.arc,e.curveTarget.angleDeg=t.angleDeg,n&&(e.curve.arc=t.arc,e.curve.angleDeg=t.angleDeg)}turnToward(e,t){e.direction=t?1:-1,(e.progress<.05||e.progress>.95)&&(e.bow=-e.direction)}commit(e,t){this.leader=e,this.leaves[e].wobble=this.randomWobble();const n=t===1?e+1:e;n!==this.current&&(this.current=n,this.events.change?.(n)),this.wake()}fly(e,t,n,i,r){this.commit(e,n);const a=this.leaves[e],o=a.progress;this.flights=this.flights.filter(c=>c.index!==e);const l=this.flipSeconds(i)*Math.max(.25,Math.abs(n-o));this.flights.push({index:e,from:o,to:n,direction:t?1:-1,start:performance.now(),duration:1e3*l,cause:r}),this.events.flight?.(a,{from:o,to:n,duration:l,cause:r,speed:0})}flip(e,t="key",n){if(e?this.current>=it:this.current<=0)return!1;const i=e?this.current:this.current-1;if(this.drag?.index===i)return!1;const r=this.leaves[i];if(!this.inFlight(i)){r.wobble=this.randomWobble();const a=r.rigid?0:r.wobble.tilt*Ge.tiltJitterDeg;this.setCurve(r,{arc:this.restingArc(r,a),angleDeg:a},!0)}return this.turnToward(r,e),this.fly(i,e,e?1:0,n??(r.rigid?Ge.coverFlipTime:Ge.clickFlipTime),t),!0}goTo(e){const t=Kt(Math.round(e),0,it);this.cancelHold(),this.cancelJump(),t!==this.current&&(this.drag=null,this.jump={target:t,timer:setTimeout(()=>this.jumpTick(),0)})}jumpTo(e){this.cancelHold(),this.cancelJump(),this.drag=null,this.flights=[];const t=Kt(Math.round(e),0,it);for(const n of this.leaves)n.progress=n.index<t?1:0,n.direction=1,n.bow=-1;t!==this.current&&(this.current=t,this.events.change?.(t)),this.wake()}jumpTick(){const e=this.jump;if(!e)return;if(e.target===this.current)return this.cancelJump();const t=e.target>this.current,n=t?this.current:this.current-1,i=this.leaves[n],r=Math.abs(e.target-this.current),a=i.rigid?Ge.coverFlipTime:r<=1?Ge.clickFlipTime:Ge.jumpFlipTime;this.flip(t,"jump",a);const o=i.rigid?a*.55:Ge.jumpGap;e.timer=setTimeout(()=>this.jumpTick(),1e3*this.flipSeconds(o))}cancelJump(){this.jump&&clearTimeout(this.jump.timer),this.jump=null}bindInput(){const e=this.input.element,t=this.abort.signal;e.addEventListener("pointermove",n=>{if(!(this.press&&n.pointerId!==this.press.id)){if(this.press&&n.pointerType==="mouse"&&!(n.buttons&1)&&this.release(n),this.press&&this.moved(n,this.press.slop)&&(this.press.moved=!0),this.hold&&this.moved(n,this.hold.fired?Ge.holdMoveSlopPx:void 0)&&this.cancelHold(),this.drag&&this.press){const i=this.drag,r=this.pointAt(n.clientX,n.clientY);if(r){if(this.input.oneSided&&i.forward&&r.x-i.x0>.03&&this.current>0&&this.current<it){this.fetchBack(i,r.x),this.wake();return}this.trackHand(i,r.x),i.progress=this.progressUnderHand(i);const a=i.forward?r.x-i.x0:i.x0-r.x,o=i.forward?i.progress-i.base:i.base-i.progress;if(a>.22&&this.input.focus()!=="both"&&o<.01){this.input.pan(i.forward?"left":"right"),this.cancelHold(),this.drag=null,this.wake();return}}i.targetCurve=this.curveFor(n.clientX,n.clientY,i.index)}else n.pointerType==="mouse"&&(this.hover={active:!0,x:n.clientX,y:n.clientY});this.wake()}},{signal:t}),e.addEventListener("pointerleave",()=>{this.hover.active=!1,this.wake()},{signal:t}),e.addEventListener("pointerdown",n=>{if(this.press&&!n.isPrimary||n.button!==0)return;const i=this.leafAt(n.clientX,n.clientY),r=n.pointerType==="mouse"?Ge.clickSlopPx:Ge.clickSlopPx*2,a=i!==null&&this.input.interactive(i.point.clone());if(this.cancelJump(),!i){const d=this.pointAt(n.clientX,n.clientY);this.press={id:n.pointerId,x:n.clientX,y:n.clientY,point:d?d.clone():null,moved:!1,slop:r};return}const o=this.leaves[i.index];this.inFlight(i.index)||this.setCurve(o,this.curveFor(n.clientX,n.clientY,i.index),!0),this.flights=this.flights.filter(d=>d.index!==i.index),this.press={id:n.pointerId,x:n.clientX,y:n.clientY,point:i.point.clone(),moved:!1,slop:r};const l=Kt(Math.abs(i.point.x),.3,1);this.drag={index:i.index,forward:i.forward,base:o.progress,progress:o.progress,grabR:l,grabY:Kt(i.point.y,-ht/2,ht/2),x0:i.point.x,handX:i.point.x,offset:0,furthest:0,trail:[{t:performance.now(),x:i.point.x}],targetCurve:{...o.curveTarget},speed:0},this.turnToward(o,i.forward),this.drag.offset=this.grabbedX(o,o.progress,this.drag)-i.point.x,this.cancelHold();const c=o.rigid&&this.current!==0&&this.current!==it,h=this.nearSpine(i.point.x),u=h&&this.leaves[this.current-1].rigid;!a&&!u&&(h||!c)&&(this.hold={forward:i.forward&&!h,x:n.clientX,y:n.clientY,count:0,fired:!1,timer:setTimeout(()=>this.holdTick(),1e3*Ge.holdStart)});try{e.setPointerCapture(n.pointerId)}catch{}this.events.grab?.(o),this.wake()},{signal:t}),e.addEventListener("pointerup",n=>this.release(n),{signal:t}),e.addEventListener("pointercancel",n=>this.release(n),{signal:t}),e.addEventListener("lostpointercapture",n=>{if(this.press&&n.pointerId===this.press.id&&n.pointerType==="mouse"&&n.buttons&1)try{e.setPointerCapture(n.pointerId);return}catch{}this.release(n)},{signal:t}),window.addEventListener("pointerup",n=>this.release(n),{signal:t}),window.addEventListener("blur",()=>this.letGo(),{signal:t})}nearSpine(e){return this.input.oneSided&&e<.3&&this.current>0&&this.current<it}fetchBack(e,t){const n=this.current-1,i=this.leaves[n];this.cancelHold(),this.inFlight(n)||(i.wobble=this.randomWobble()),this.flights=this.flights.filter(a=>a.index!==n);const r=-.4;this.drag={...e,index:n,forward:!1,base:i.progress,progress:i.progress,grabR:.95,x0:r,handX:r,offset:0,furthest:0,trail:[{t:performance.now(),x:r}],targetCurve:{arc:this.restingArc(i,0),angleDeg:0},speed:0,fetch:{from:t,gain:Kt((.95-r)/Math.max(.2,.95-t),1.5,3)}},this.setCurve(i,this.drag.targetCurve,i.progress>.95),this.turnToward(i,!1),this.events.grab?.(i)}moved(e,t=Ge.clickSlopPx){return this.press!==null&&(e.clientX-this.press.x)**2+(e.clientY-this.press.y)**2>t*t}cancelHold(){this.hold&&clearTimeout(this.hold.timer),this.hold=null}holdTick(){const e=this.hold;if(!e)return;if(e.forward?this.current>=it:this.current<=0)return this.cancelHold();if(this.leaves[e.forward?this.current:this.current-1].rigid&&e.count>0)return this.cancelHold();e.fired||(e.fired=!0,this.drag=null);const t=(o,l)=>o+(l-o)*Math.min(e.count/Ge.holdSpeedUpSheets,1),n=e.forward?this.current:this.current-1,i=this.leaves[n];this.setCurve(i,e.count===0?i.curveTarget:this.curveFor(e.x,e.y,n),!0),this.turnToward(i,e.forward);const r=i.rigid?Ge.coverFlipTime:t(Ge.holdFirstFlip,Ge.holdFastestFlip);this.fly(n,e.forward,e.forward?1:0,r,"hold"),e.count++;const a=i.rigid?.5:t(Ge.holdFirstGap,Ge.holdFastestGap);e.timer=setTimeout(()=>this.holdTick(),this.reducedMotion?300:1e3*r*a)}trackHand(e,t){const n=performance.now();for(e.fetch&&(t=e.x0+(t-e.fetch.from)*e.fetch.gain),e.handX=t,e.furthest=Math.max(e.furthest,e.forward?e.x0-t:t-e.x0),e.trail.push({t:n,x:t});e.trail.length>2&&n-e.trail[0].t>100;)e.trail.shift()}wantsTurn(e,t){const n=e.forward?-1:1,i=(e.handX-e.x0)*n;if(i<(t?Ge.commitPullBoard:Ge.commitPull))return!1;const r=e.furthest-i;if(r>e.furthest/2)return!1;const a=performance.now(),o=e.trail.find(c=>a-c.t<=100),l=o?(e.handX-o.x)*n*1e3/Math.max(a-o.t,16):0;return!(r>.05&&l<-.35)}release(e){!this.press||e.pointerId!==this.press.id||this.letGo(e)}letGo(e){if(!this.press)return;const t=e?.type==="pointerup"?e:null,n=this.press.moved||t!==null&&this.moved(t,this.press.slop),i=this.hold?.fired??!1;this.cancelHold();const r=this.drag,a=this.press;this.drag=null,this.press=null;try{this.input.element.releasePointerCapture(a.id)}catch{}if(this.wake(),!r){t&&!n&&!i&&a.point&&this.events.tap?.(a.point,t.clientX,t.clientY);return}const o=this.leaves[r.index];if(!n){if(!t)return this.settle(r,o);const v=a.point?this.events.tap?.(a.point,t.clientX,t.clientY):!1,m=a.point?Math.abs(a.point.x)>.62:!1,p=this.current===0||this.current===it;!v&&a.point&&this.nearSpine(a.point.x)?(this.settle(r,o),this.flip(!1,"click")):!v&&(m||o.rigid&&p)?this.fly(r.index,r.forward,r.forward?1:0,o.rigid?Ge.coverFlipTime:Ge.clickFlipTime,"click"):this.settle(r,o);return}const l=t?this.pointAt(t.clientX,t.clientY):null;l&&this.trackHand(r,l.x);const c=this.wantsTurn(r,o.rigid),h=r.forward===c?1:0;this.commit(r.index,h);const u=h===1?r.speed:-r.speed,d=Math.max(Math.abs(h-o.progress),.001),f=o.rigid?Ge.coverFlipTime*.9:Ge.fallTime;let g=this.flipSeconds(f)*Math.pow(d,Ge.fallTimeExponent);u>0&&(g=Math.max(.1,Math.min(g,2*d/u))),this.flights=this.flights.filter(v=>v.index!==r.index),this.flights.push({index:r.index,from:o.progress,to:h,direction:r.forward?1:-1,start:performance.now(),duration:1e3*g,launch:Kt(u*g/d,0,2),cause:"drag"}),this.events.flight?.(o,{from:o.progress,to:h,duration:g,cause:"drag",speed:Math.abs(r.speed)})}settle(e,t){const n=e.index>=this.current?0:1;Math.abs(t.progress-n)<.02||this.flights.push({index:e.index,from:t.progress,to:n,direction:e.forward?1:-1,start:performance.now(),duration:1e3*this.flipSeconds(Ge.fallTime)*Math.sqrt(Math.abs(n-t.progress)),launch:0,cause:"drag"})}update(e){for(let g=this.flights.length-1;g>=0;g--){const v=this.flights[g],m=this.leaves[v.index],p=Kt((e-v.start)/v.duration,0,1);let y;if(v.launch===void 0&&m.rigid){const x=p*p,_=x*p;y=(_-2*x+p)*.35+(3*x-2*_)+(_-x)*1.55}else if(v.launch===void 0)y=.5*(1-Math.cos(p*Math.PI));else{const x=p*p,_=x*p;y=(_-2*x+p)*v.launch+(3*x-2*_)+(_-x)*(m.rigid?1.4:Ge.landingSpeed)}if(m.progress=Kt(v.from+(v.to-v.from)*y,0,1),m.direction=v.direction,e>=v.start+v.duration){m.progress=v.to,this.flights.splice(g,1),this.dirty=!0;const x=Math.abs(v.to-v.from)/Math.max(v.duration/1e3,.05)*1.2;m.landedAt=e,m.landSpeed=x,this.events.land?.(m,{to:v.to,cause:v.cause,speed:x})}}const t=this.last?Kt((e-this.last)/1e3,0,.1):1/60;this.last=e;let n=this.flights.length>0||this.drag!==null;if(this.drag){const g=this.leaves[this.drag.index];this.press?.moved&&(this.drag.progress=this.progressUnderHand(this.drag));const v=g.rigid?Ge.coverDragSmoothTime:Ge.dragSmoothTime,m=(this.drag.progress-g.progress)*Ts(this.reducedMotion?.08:v,t);g.progress+=m;const p=t>0?m/t:0;this.drag.speed+=(p-this.drag.speed)*Math.min(1,t*14),this.setCurve(g,this.drag.targetCurve,!1)}const i=this.hovered,a=!this.reducedMotion&&this.hover.active&&!this.drag&&!this.hold&&!this.jump?this.leafAt(this.hover.x,this.hover.y):null,o=this.current===0||this.current===it;this.hovered=a&&!this.inFlight(a.index)&&(!this.leaves[a.index].rigid||o)?a.index:-1,this.hovered!==-1&&this.setCurve(this.leaves[this.hovered],this.curveFor(this.hover.x,this.hover.y,this.hovered),this.hovered!==i);const l=Ts(Ge.hoverSmoothTime,t),c=Ts(.5,t),h=Ts(Ge.directionSmoothTime,t),u=Ts(Ge.curveSmoothTime,t),d=1e-4;for(const g of this.leaves){const v=g.index,m=this.inFlight(v)||this.drag?.index===v;if(g.moving=m,!m){const p=v>=this.current?0:1,y=g.rigid?Ge.hoverLift*.45:Ge.hoverLift,x=v===this.hovered?Math.abs(p-y):p,_=x-g.progress;Math.abs(_)<(x===p?.002:d)?g.progress!==x&&(g.progress=x,this.dirty=!0):(g.progress+=_*(Math.abs(_)>.12?c:l),n=!0,g.moving=Math.abs(_)>.002),this.turnToward(g,p===0||g.progress===p)}}const f=g=>.1*g*(1-g)+.001;for(let g=1;g<it;g++){const v=this.leaves[g];if(v.moving&&v.direction<0)continue;const p=this.leaves[g-1].progress,y=p>=1?1:Math.max(0,p-f(p));v.progress>y&&(v.progress=y,n=!0)}for(let g=it-2;g>=0;g--){const v=this.leaves[g];if(!(v.moving&&v.direction<0))continue;const p=this.leaves[g+1].progress,y=p<=0?0:Math.min(1,p+f(p));v.progress<y&&(v.progress=y,n=!0)}for(const g of this.leaves){const v=-g.direction-g.bow;Math.abs(v)<d?g.bow=-g.direction:(g.bow+=v*h,n=!0);for(const m of["arc","angleDeg"]){const p=g.curveTarget[m]-g.curve[m];Math.abs(p)<d?g.curve[m]=g.curveTarget[m]:(g.curve[m]+=p*u,n=!0)}}return this.derive(),!n&&!this.dirty?!1:(this.dirty=!1,!0)}derive(){const e=this.leaves,t=wt;let n=0;for(let d=1;d<=t;d++){const f=e[d];f.side=As((f.progress-.25)/.5),n+=f.side}e[0].side=As((e[0].progress-.25)/.5),e[it-1].side=As((e[it-1].progress-.25)/.5);const i=t-n,r=this.pose,a=(i-n)*Jn,o=Math.max(a,0),l=Math.max(-a,0);r.balance=a,r.rightCount=i,r.leftCount=n,r.slide=qr/2*(1-Math.min(1,Math.abs(a)/sn));const c=1+ks+r.slide;r.slopeLeft=o/c,r.slopeRight=l/c,r.openRight=As((e[0].progress-.02)/.4),r.openLeft=1-As((e[it-1].progress-.58)/.4);let h=0;for(let d=0;d<it;d++){const f=e[d],g=d>=1&&d<=t,v=i-(g?1-f.side:0)-(d>0?this.rightBefore(d):0),m=_t+l+Math.max(0,v)*Jn,p=_t+o+h*Jn;f.hingeZ=m+(p-m)*f.side+(g?Jn*.4:0);const y=Math.max(0,v)+(h-Math.max(0,v))*f.side,x=r.openRight+(r.openLeft-r.openRight)*f.side;f.stackLift=f.rigid?0:(.2+.8*Math.min(1,y/(t-1)))*x,g&&(h+=f.side);const _=f.progress*Math.PI,{bend:L,cos:C,sin:P,curlStart:R,curlLength:M,tipLift:S}=this.shapeOf(f,f.progress);f.bend=L,f.fold.set(C,P),f.curl.set(R,M),f.rotation=_+.5*f.bow*S}let u=0;for(let d=0;d<it;d++){const f=e[d];f.progress<=5e-4&&!f.moving?f.depth=u++:f.depth=-1}u=0;for(let d=it-1;d>=0;d--){const f=e[d];f.progress>=.9995&&!f.moving&&(f.depth=u++)}}rightBefore(e){let t=0;for(let n=1;n<e&&n<=wt;n++)t+=1-this.leaves[n].side;return t}}const Yr=ri.clamp,zc=s=>{const e=Yr(s,0,1);return e*e*(3-2*e)};function _i(s,e,t,n,i=!0){const r=document.createElement("canvas");r.width=s,r.height=e;const a=r.getContext("2d"),o=()=>{a.setTransform(1,0,0,1,0,0),a.clearRect(0,0,s,e),t(a)};o();const l=new bi(r);return i&&(l.colorSpace=pt),l.anisotropy=n,l.userData.redraw=o,l}class qh{constructor(e,t,n,i,r=null){this.canvas=e,this.art=t,this.sounds=n,this.player=i,this.singles=r,Nv(r?r.length:t.pageCount/2);const a=matchMedia("(pointer: coarse)").matches,o=Math.min(screen.width,screen.height)<700;this.renderer=new Pv({canvas:e,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.outputColorSpace=pt,this.renderer.toneMapping=th,this.renderer.toneMappingExposure=1,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=wu,Dv(o);const l=Math.min(8,this.renderer.capabilities.getMaxAnisotropy()),c=new Xe(t.palette.desk);this.scene.background=c,this.scene.fog=new Jo(c,12,24),this.scene.add(new Vf(15657458,9407122,.92)),this.keyLight=new Ql(16772824,4.1),this.keyLight.position.set(3.3,2.9,4.5),this.keyLight.castShadow=!0;const h=this.keyLight.shadow;h.mapSize.set(o?2048:3072,o?2048:3072),h.camera.near=nn.near,h.camera.far=nn.far,h.camera.left=-nn.w/2,h.camera.right=nn.w/2,h.camera.top=nn.h/2,h.camera.bottom=-nn.h/2,h.bias=.004,h.normalBias=.002,h.intensity=.92,this.scene.add(this.keyLight,this.keyLight.target);const u=new Ql(14674175,.35);u.position.set(3.5,-2.5,2.5),this.scene.add(u),this.table=new n_(this.renderer,i,t.drawSleeve?.bind(t),"./",o,()=>this.requestFrame()),this.scene.add(this.table.group);const d=o?1024:1536,f=Math.round(d*Qn/Un),g=b=>_i(d,f,I=>{I.scale(d/Un,f/Qn),t.drawSurface(I,b)},l),v=_i(512,512,b=>t.drawCloth(b,512),l);v.wrapS=v.wrapT=wi;const m=v.clone();m.repeat.set(.25,2),m.needsUpdate=!0;let p=null;t.drawClothBump&&(p=_i(512,512,b=>t.drawClothBump(b,512),l,!1),p.wrapS=p.wrapT=wi);const y=_i(256,128,b=>s_(b,256,128,t.palette.pageEdge),l);y.wrapS=y.wrapT=wi;const x={frontOuter:g("front-cover"),frontInner:g("front-pastedown"),backOuter:g("back-cover"),backInner:g("back-pastedown"),cloth:v,clothBump:p,spine:m,edge:y,ribbonColor:new Xe(t.palette.ribbon).getHex()};this.bookCase=new $v(x,t.eyes??[]),this.scene.add(this.bookCase.group),this.disposables.push(...Object.values(x).filter(b=>b instanceof xt));const _=_i(256,256,b=>r_(b,256),1,!1);_.wrapS=_.wrapT=wi,this.shared={uSlope:{value:new J},uGrain:{value:_}},this.disposables.push(_),this.sheetGeometry=Hv(a?36:48),this.papers=new Qv(o?1024:1400,l,()=>this.requestFrame(),b=>this.renderer.initTexture(b)),this.scene.add(this.papers.group),this.textures=new jv(r?{drawPage:(b,I)=>t.drawPage(b,r[I-1]),drawBare:(b,I)=>t.drawBare(b,r[I-1])}:t,r?r.length:wt*2,o?kv:Ov,o?1024:1400,o?8:10,l,t.palette.pageEdge,b=>this.renderer.initTexture(b),(b,I,U)=>{const k=r?b-1:b-1>>1,H=this.sheets[k];if(!H)return;const B=r?r[b-1]:b;U?this.papers.lay(B,t.papers(B),H.uniforms,k+1,!r&&b%2===0):this.papers.clear(B),r||b%2===1?H.uniforms.uFront.value=I:H.uniforms.uBack.value=I,this.requestFrame()},b=>{const I=r?r[b-1]:b;return this.papers.prepare(I,()=>t.papers(I))});let L=this.textures.blank;r&&(L=_i(512,684,b=>{b.scale(512/Xt,684/yn),t.drawPage(b,0)},l),this.disposables.push(L));for(let b=0;b<wt;b++){const I=Vv(this.sheetGeometry,this.textures.blank,L,this.shared,17.3+b*7.31);this.sheets.push(I),this.scene.add(I.mesh)}const C=t.tabs.filter(b=>b.page>=1&&b.page<=t.pageCount);C.forEach((b,I)=>{const U=r?wt-1:b.page-1>>1,k=.9-I*.76/Math.max(1,C.length-1),H=_i(Hh*2,Gh*2,q=>{q.scale(2,2),t.drawTab(q,b,I)},l),B=Wv(this.sheets[U].uniforms,k,H);this.scene.add(B),this.disposables.push(H,B.geometry,B.material),this.tabs.push({tab:b,sheetIndex:U,centre:k,mesh:B})}),this.engine=new i_({element:e,point:(b,I,U)=>this.pointAt(b,I,U),eye:()=>({x:this.camera.position.x,height:this.camera.position.z-this.pickZ}),interactive:b=>this.tabAt(b)!==null||this.linkAt(b)!==null,focus:()=>this.narrow&&!r?this.focusSide:"both",oneSided:r!==null,pan:b=>this.setFocus(b)},()=>this.requestFrame());const P=matchMedia("(prefers-reduced-motion: reduce)");this.engine.reducedMotion=P.matches,P.addEventListener("change",()=>this.engine.reducedMotion=P.matches,{signal:this.abort.signal});const R=b=>Yr(Math.cos(b.progress*Math.PI)*.5,-.5,.5);this.engine.events={grab:b=>this.sounds.grab(b.rigid),flight:(b,I)=>{if(this.sounds.flight({rigid:b.rigid,...I,pan:R(b)}),this.narrow&&I.cause!=="hold"&&I.cause!=="jump"){const U=b.rigid?b.index===0?"right":"left":I.to===1?"left":"right";this.setFocus(U)}},land:(b,I)=>{const U=b.rigid&&(b.index===0&&I.to===0||b.index===it-1&&I.to===1);this.sounds.land({rigid:b.rigid,...I,closing:U,pan:I.to===1?-.4:.4,last:!this.engine.busy}),this.narrow&&I.cause==="jump"&&!this.engine.busy&&this.focusForPosition()},change:()=>{this.requestFrame(),this.onChange?.(this.page,this.engine.position)},tap:b=>this.tap(b)};const M=this.abort.signal,S=b=>this.sounds.unlock(b);for(const b of["pointerdown","pointerup","mousedown","touchend","click","keydown"])window.addEventListener(b,S,{signal:M,capture:!0,passive:!0});window.addEventListener("keydown",b=>this.key(b),{signal:M}),this.bindPod(M),e.addEventListener("click",()=>{const b=this.tapped;this.tapped=null,b&&window.open(b.href,"_blank","noopener")},{signal:M}),e.addEventListener("pointermove",b=>this.pointerMove(b),{signal:M}),e.addEventListener("pointerleave",()=>{this.parallaxTarget.set(0,0),this.papers.point(null),this.requestFrame()},{signal:M}),e.addEventListener("contextmenu",b=>{b.pointerType==="touch"&&b.preventDefault()},{signal:M}),e.addEventListener("webglcontextrestored",()=>this.redraw(),{signal:M}),document.addEventListener("visibilitychange",()=>this.requestFrame(),{signal:M}),this.resizeObserver=new ResizeObserver(()=>this.resize()),this.resizeObserver.observe(e),this.resize(),this.requestFrame(),this.table.load()}engine;renderer;scene=new ef;camera=new tn(30,1,.3,40);bookCase;sheets=[];sheetGeometry;shared;textures;keyLight;raycaster=new Yf;ndc=new J;plane=new Yn(new D(0,0,1),0);resizeObserver;abort=new AbortController;disposables=[];narrow=!1;focusSide="right";focusX=.5;view={x:.5,y:0,z:.1,halfW:1,halfH:1,tilt:.5};viewReady=!1;distance=6;parallax=new J;parallaxTarget=new J;pickZ=.15;frameRequested=!1;disposed=!1;tabs=[];table;papers;lastWant="";onChange;goToPage(e){if(e<=0)return this.engine.goTo(0);this.engine.goTo(this.positionOf(e)),this.narrow&&this.setFocus(e%2===0?"left":"right")}jumpToPage(e){this.engine.jumpTo(e<=0?0:this.positionOf(e)),e>0&&!this.singles&&(this.focusSide=e%2===0?"left":"right"),this.viewReady=!1,this.requestFrame()}positionOf(e){if(!this.singles)return Math.min(wt+1,Math.floor(e/2)+1);const t=this.singles.findIndex(n=>n>=e);return t<0?this.singles.length:t+1}get page(){const e=this.engine.position;return e<1||e>wt+1?0:this.singles?this.singles[Math.min(e,wt)-1]:Math.min(wt*2,2*e-1)}redraw(){for(const e of this.disposables)!(e instanceof xt)||typeof e.userData.redraw!="function"||(e.userData.redraw(),e.needsUpdate=!0);this.textures.invalidate(),this.table.redraw(),this.requestFrame()}dispose(){this.disposed=!0,this.abort.abort(),this.resizeObserver.disconnect(),this.engine.dispose(),this.textures.dispose(),this.papers.dispose();for(const e of this.sheets)Xh(e.mesh);this.sheetGeometry.dispose(),this.bookCase.dispose(),this.table.dispose();for(const e of this.disposables)e.dispose();this.renderer.dispose()}pointAt(e,t,n){const i=this.canvas.getBoundingClientRect();return!i.width||!i.height?null:(this.ndc.set((e-i.left)/i.width*2-1,-((t-i.top)/i.height)*2+1),this.raycaster.setFromCamera(this.ndc,this.camera),this.plane.constant=-this.pickZ,this.raycaster.ray.intersectPlane(this.plane,n))}podAt(e){const t=this.canvas.getBoundingClientRect();return this.ndc.set((e.clientX-t.left)/t.width*2-1,-((e.clientY-t.top)/t.height)*2+1),this.raycaster.setFromCamera(this.ndc,this.camera),this.table.hit(this.raycaster)}bindPod(e){let t=!1;window.addEventListener("pointerdown",n=>{t=!1,!(n.target!==this.canvas||n.button!==0||this.engine.draggedLeaf)&&(!this.table.held&&!this.papers.held&&!this.podAt(n)||(t=!0,n.stopPropagation()))},{signal:e,capture:!0}),this.canvas.addEventListener("click",n=>{if(!t)return;if(t=!1,this.papers.held){const r=this.linkInHand(n);r?window.open(r.href,"_blank","noopener"):this.papers.putDown();return}const i=this.podAt(n);this.table.held?!i||i==="menu"?this.table.putDown():i==="play"?this.player.toggle():i!=="body"&&this.player.step(i==="next"?1:-1):i&&this.table.pickUp()},{signal:e})}key(e){if(e.metaKey||e.ctrlKey||e.altKey)return;if(this.table.held){const r=e.target instanceof Element&&e.target.closest("button, a")!==null;if(e.key==="Escape")this.table.putDown();else if(e.key==="ArrowRight")this.player.step(1);else if(e.key==="ArrowLeft")this.player.step(-1);else if(e.key===" "&&!r)this.player.toggle();else return;e.preventDefault();return}if(this.papers.held&&(this.papers.putDown(),e.key==="Escape"))return;const t=e.target instanceof Element&&e.target.closest("button, a")!==null,n=e.key==="ArrowRight"||e.key==="PageDown"||e.key===" "&&!t,i=e.key==="ArrowLeft"||e.key==="PageUp";if(n||i){if(e.preventDefault(),e.repeat&&this.engine.turning)return;this.engine.flip(n,"key")}else e.key==="Home"?(e.preventDefault(),this.engine.goTo(this.engine.position>1?1:0)):e.key==="End"?(e.preventDefault(),this.engine.goTo(this.singles?wt:wt+1)):e.key==="Escape"&&this.engine.goTo(0)}tabAt(e){const t=e.y-ht/2;if(t<.004||t>ts.out+.02)return null;for(const{tab:n,sheetIndex:i,centre:r}of this.tabs)if(this.engine.leaves[i+1].progress>.5==e.x<0&&Math.abs(Math.abs(e.x)-r)<=ts.w/2+.008)return n;return null}linkAt(e){const t=this.engine.turning?null:this.onPage(e);return t&&this.linkOn(t)}linkOn({page:e,x:t,y:n}){return this.art.links(e).find(i=>t>=i.x&&t<=i.x+i.w&&n>=i.y&&n<=i.y+i.h)??null}linkInHand(e){this.pointAt(e.clientX,e.clientY,this.hoverPoint);const t=this.papers.through(this.raycaster);return t&&this.linkOn(t)}onPage(e){if(this.table.held||this.papers.held)return null;const t=e.x<0,n=this.engine.position;return(t?this.singles||n<2:n<1||n>wt)?null:{page:this.singles?this.singles[n-1]:t?2*(n-1):2*n-1,x:(t?1+e.x:e.x)*Xt,y:(.5-e.y/ht)*yn}}tapped=null;tap(e){if(this.tapped=this.linkAt(e),this.tapped)return!0;const t=this.tabAt(e);if(t)return this.goToPage(t.page),!0;const n=this.onPage(e);return n!==null&&this.papers.pickUp(n.page,n.x,n.y)}hoverPoint=new D;look=new D;lookActive=!1;pointerMove(e){if(this.lookActive=this.pointAt(e.clientX,e.clientY,this.look)!==null,e.pointerType!=="mouse"){this.requestFrame();return}const t=this.canvas.getBoundingClientRect();if(this.parallaxTarget.set(((e.clientX-t.left)/t.width-.5)*2,((e.clientY-t.top)/t.height-.5)*2),e.buttons){this.canvas.style.cursor=this.engine.draggedLeaf?"grabbing":"",this.engine.draggedLeaf&&this.papers.point(null);return}if(this.papers.held){this.canvas.style.cursor=this.linkInHand(e)?"pointer":"zoom-out",this.requestFrame();return}const n=this.pointAt(e.clientX,e.clientY,this.hoverPoint),i=n&&!this.engine.turning?this.onPage(n):null,r=i?this.papers.point(i.page,i.x,i.y):this.papers.point(null),a=n?this.tabAt(n)??this.linkAt(n):null;this.canvas.style.cursor=this.podAt(e)||a?"pointer":r?"zoom-in":this.table.held?"":this.engine.leafAt(e.clientX,e.clientY)?"grab":"",this.requestFrame()}setFocus(e){this.singles||this.focusSide===e||(this.focusSide=e,this.requestFrame())}focusForPosition(){this.requestFrame()}resize(){const e=this.canvas.clientWidth,t=this.canvas.clientHeight;!e||!t||(this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,this.sharpest)),this.renderer.setSize(e,t,!1),this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.narrow=e/t<1.02,this.table.arrange(this.narrow,this.closedCorner()),this.viewReady=!1,this.lastFrame?this.frame(performance.now()):this.requestFrame())}closedFraming(e){return this.narrow?{x:.52*e,y:.05,z:sn/2+_t,halfW:.72,halfH:1.36,tilt:.1}:{x:-.37,y:.06,z:sn/2+_t,halfW:1.93,halfH:Kn/2+.33,tilt:.1}}distanceFor(e){const t=Math.tan(ri.degToRad(this.camera.fov/2));return Math.max(e.halfW/(t*this.camera.aspect),e.halfH*Math.cos(e.tilt)/t+e.halfH*Math.sin(e.tilt))}closedCorner(){const e=this.closedFraming(1),t=this.distanceFor(e),n=this.camera.clone();n.position.set(e.x,e.y-Math.sin(e.tilt)*t,e.z+Math.cos(e.tilt)*t),n.up.set(0,1,0),n.lookAt(e.x,e.y,e.z),n.updateMatrixWorld();const i=new D(-1,-1,.5).unproject(n).sub(n.position),r=-n.position.z/i.z;return new J(n.position.x+i.x*r,n.position.y+i.y*r)}framing(){const e=this.engine.leaves,t=zc(e[0].progress),n=zc(e[it-1].progress),i=t*(1-n),r=n>.5?-1:1,a=this.closedFraming(r),o=this.singles&&this.narrow?{x:.445,y:.05,z:_t+sn/2,halfW:.635,halfH:Kn/2+.14,tilt:.03}:this.narrow?{x:this.focusX*1.05,y:.05,z:_t+sn/2,halfW:.565,halfH:Kn/2+.14,tilt:.03}:{x:0,y:.085,z:_t+sn/2,halfW:1.2,halfH:Kn/2+.135,tilt:.04},l=(c,h)=>c+(h-c)*i;return{x:l(a.x,o.x),y:l(a.y,o.y),z:l(a.z,o.z),halfW:l(a.halfW,o.halfW),halfH:l(a.halfH,o.halfH),tilt:l(a.tilt,o.tilt)}}updateCamera(e){const t=this.focusSide==="right"?.5:-.5,n=1-Math.pow(.01,e/.75),i=Math.abs(t-this.focusX)>5e-4&&this.engine.draggedLeaf===null;i?this.focusX+=(t-this.focusX)*n:this.engine.draggedLeaf===null&&(this.focusX=t);const r=this.engine.draggedLeaf!==null&&this.viewReady,a=r?this.view:this.framing();let o=i;if(!this.viewReady)this.view=a,this.viewReady=!0;else{const f=1-Math.pow(.01,e/.9);for(const g of Object.keys(a)){const v=a[g]-this.view[g];Math.abs(v)>4e-4?(this.view[g]+=v*f,o=!0):this.view[g]=a[g]}}const l=this.view;this.distance=this.distanceFor(l);const c=1-Math.pow(.01,e/1.4),h=this.parallaxTarget.clone().sub(this.parallax);h.lengthSq()>1e-6&&!this.narrow&&!this.engine.reducedMotion&&!r&&(this.parallax.addScaledVector(h,c),o=!0);const u=this.narrow?0:this.parallax.x*.06,d=this.narrow?0:this.parallax.y*.04;return this.camera.position.set(l.x+u,l.y-Math.sin(l.tilt)*this.distance-d,l.z+Math.cos(l.tilt)*this.distance),this.camera.up.set(0,1,0),this.camera.lookAt(l.x,l.y,l.z),this.camera.updateMatrixWorld(),o}requestFrame(){this.frameRequested||this.disposed||(this.frameRequested=!0,requestAnimationFrame(e=>this.frame(e)))}idle;driftSun(e){this.stillSun&&(e=0),this.keyLight.position.set(3.3+.62*Math.sin(e*.42)+.16*Math.sin(e*1.07+1),2.9+.5*Math.sin(e*.33+2)+.14*Math.sin(e*.91),4.5),this.table.followSun(this.keyLight.position,e),this.keyLight.intensity=4.1*(.96+.045*Math.sin(e*.29)*Math.sin(e*.61+1))}lastFrame=0;warmed=!1;sharpest=Math.min(screen.width,screen.height)<700?3:2;wasMoving=!1;pace=1/60;keepPace(e){!this.wasMoving||!this.engine.turning||e>.08||this.sharpest<=2||(this.pace+=(e-this.pace)*.06,!(this.pace<1/42)&&(this.sharpest-=.5,this.pace=1/60,this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,this.sharpest))))}stillSun=Math.min(screen.width,screen.height)<700;frame(e){if(this.frameRequested=!1,this.disposed)return;const t=this.lastFrame?Yr((e-this.lastFrame)/1e3,.001,.1):1/60;this.lastFrame=e;let n=this.engine.update(e);const i=this.engine.pose,r=this.engine.leaves;for(const f of[0,it-1])e-r[f].landedAt<750&&(n=!0);this.shared.uSlope.value.set(i.slopeLeft,i.slopeRight);for(let f=0;f<wt;f++){const g=r[f+1],{mesh:v,uniforms:m}=this.sheets[f],p=g.depth===-1||g.depth<3||this.tabs.some(y=>y.sheetIndex===f);v.visible=p,p&&(m.uFlipProgress.value=g.progress,m.uWrinkleSide.value=-Math.cos(g.progress*Math.PI),m.uBow.value=g.bow,m.uStackLift.value=g.stackLift,m.uHingeZ.value=g.hingeZ,m.uBendAngle.value=g.bend,m.uFold.value.copy(g.fold),m.uCurl.value.copy(g.curl),m.uFlipRotation.value.set(Math.cos(g.rotation),Math.sin(g.rotation)),v.castShadow=g.depth===-1||g.depth===0)}this.bookCase.update(r,i,e,t,this.lookActive?this.look:null)&&(n=!0);const a=sn+_t*2,o=_t+Math.max(i.rightCount,i.leftCount)*Jn+.012,l=i.openRight*i.openLeft;this.pickZ=a+(o-a)*l,this.updateCamera(t)&&(n=!0),this.table.update(t,this.camera,this.engine.reducedMotion)&&(n=!0);const c=this.engine.draggedLeaf;this.sounds.drag(c?Yr(Math.abs(this.engine.dragSpeed)/1.6,0,1):0,c?.rigid??!1);const h=this.engine.position,u=this.singles?[h,h+1,h-1,h+2,h-2]:[2*h-1,2*(h-1),2*h,2*h+1,2*(h-1)-1,2*(h-2),2*h+2,2*h+3],d=u.join();d!==this.lastWant&&(this.lastWant=d,this.textures.want(u)),this.textures.step(!this.engine.turning)&&(n=!0),this.papers.update(t,e,r,this.camera,this.parallaxTarget,this.engine.reducedMotion)&&(n=!0),this.engine.reducedMotion||this.driftSun(e/1e3),this.keepPace(t),this.wasMoving=n,this.renderer.render(this.scene,this.camera),this.warmed||(this.warmed=!0,this.papers.warm(this.renderer,this.scene,this.camera)),n?this.requestFrame():!this.engine.reducedMotion&&!this.idle&&(this.idle=setTimeout(()=>{this.idle=void 0,this.requestFrame()},24))}}function s_(s,e,t,n){s.fillStyle=n,s.fillRect(0,0,e,t);const i=8,r=t/i;let a=7;const o=()=>(a=a*16807%2147483647)/2147483647;for(let l=0;l<i;l++){const c=l*r;s.fillStyle=`rgba(255,250,235,${.25+o()*.3})`,s.fillRect(0,c+r*.2,e,r*.45),s.fillStyle=`rgba(70,52,30,${.3+o()*.22})`,s.fillRect(0,c,e,Math.max(1,r*.17));for(let h=0;h<46;h++){const u=o()*e;s.fillStyle=o()>.5?`rgba(60,45,25,${o()*.16})`:`rgba(255,252,240,${o()*.25})`,s.fillRect(u,c+o()*r,2+o()*18,1+o()*(r*.5))}}}function r_(s,e){const t=s.createImageData(e,e);let n=99;const i=()=>(n=n*16807%2147483647)/2147483647,r=new Float32Array(1024).map(()=>i());for(let a=0;a<e;a++)for(let o=0;o<e;o++){const l=o/e*32,c=a/e*32,h=Math.floor(l)%32,u=Math.floor(c)%32,d=(h+1)%32,f=(u+1)%32,g=l-Math.floor(l),v=c-Math.floor(c),m=r[u*32+h]*(1-g)+r[u*32+d]*g,p=r[f*32+h]*(1-g)+r[f*32+d]*g,y=.5+((m*(1-v)+p*v-.5)*.6+(i()-.5)*.5),x=Math.max(0,Math.min(255,Math.round(y*255))),_=(a*e+o)*4;t.data[_]=t.data[_+1]=t.data[_+2]=x,t.data[_+3]=255}s.putImageData(t,0,0)}class a_{constructor(e,t,n=null){this.canvas=e,this.art=t,this.singles=n,this.ctx=e.getContext("2d"),this.last=n?n.length+1:t.pageCount/2+2,e.addEventListener("click",i=>this.click(i)),window.addEventListener("keydown",i=>{i.key==="ArrowRight"||i.key==="PageDown"||i.key===" "?this.step(1):i.key==="ArrowLeft"||i.key==="PageUp"?this.step(-1):(i.key==="Escape"||i.key==="Home")&&this.go(0)}),new ResizeObserver(()=>this.draw()).observe(e),this.draw()}position=0;last;ctx;look=null;layout={x:0,y:0,pageW:0,pageH:0,narrow:!1};side="right";onChange;get page(){return this.singles?this.singles[this.position-1]??0:this.position<1||this.position>=this.last?0:Math.min(this.art.pageCount,2*this.position-1)}get engine(){return{flip:e=>this.step(e?1:-1),position:this.position}}goToPage(e){if(this.singles){const t=this.singles.findIndex(n=>n>=e);return this.go(e<=0?0:t<0?this.singles.length:t+1)}this.go(e<=0?0:Math.floor(e/2)+1),this.side=e%2===0?"left":"right",this.draw()}jumpToPage(e){this.goToPage(e)}go(e){const t=Math.max(0,Math.min(this.last,e));t!==this.position&&(this.position=t,this.look=null,this.draw(),this.onChange?.(this.page,this.position))}step(e){if(!this.singles&&this.layout.narrow&&this.position>=1&&this.position<this.last){if(e>0&&this.side==="left")return this.show("right");if(e<0&&this.side==="right")return this.show("left");this.side=e>0?"left":"right"}this.go(this.position+e)}show(e){this.side=e,this.draw()}pages(){const e=this.position;if(e===0)return{left:null,right:null};if(e>=this.last)return{left:null,right:null};if(this.singles)return{left:null,right:this.singles[e-1]};const t=e===1?"front":2*(e-1),n=2*e-1>this.art.pageCount?"back":2*e-1;return{left:t,right:n}}click(e){const t=this.canvas.getBoundingClientRect(),n=e.clientX-t.left,{x:i,pageW:r,narrow:a}=this.layout;if(this.look)return this.look=null,this.draw();if(this.position===0)return this.go(1);if(this.position>=this.last)return this.go(this.last-1);const{left:o,right:l}=this.pages(),c=a?!this.singles&&this.side==="left"?o:l:n<i+r?o:l;if(typeof c=="number"){const u=(n-i-(!a&&n>=i+r?r:0))/r*Xt,d=(e.clientY-t.top-this.layout.y)/this.layout.pageH*yn,f=this.art.links(c).find(v=>u>=v.x&&u<=v.x+v.w&&d>=v.y&&d<=v.y+v.h);if(f)return void window.open(f.href,"_blank","noopener");const g=this.art.papers(c).reverse().find(v=>Math.abs(u-v.x)<v.w/2&&Math.abs(d-v.y)<v.h/2);if(g)return this.look=g,this.draw()}const h=a?this.side==="left":n<i+r;this.step(a?n>t.width/2?1:-1:h?-1:1)}draw(){const e=this.canvas,t=Math.min(window.devicePixelRatio||1,2),n=e.clientWidth,i=e.clientHeight;if(!n||!i)return;e.width=Math.round(n*t),e.height=Math.round(i*t);const r=this.ctx;r.setTransform(t,0,0,t,0,0),r.fillStyle=this.art.palette.desk,r.fillRect(0,0,n,i);const a=this.position===0||this.position>=this.last,o=this.singles!==null||n/i<1.02,l=a||o?1:2,c=a?Qn/Un:yn/Xt,h=Math.min(n*.92/l,i*.9/c),u=h*c,d=(n-h*l)/2,f=(i-u)/2;this.layout={x:d,y:f,pageW:h,pageH:u,narrow:o};const g=(y,x,_,L)=>{r.save(),r.translate(y,f),r.scale(h/x,u/_),r.beginPath(),r.rect(0,0,x,_),r.clip();try{L()}catch(C){console.error(C)}r.restore()};if(r.shadowColor="rgba(0,0,0,0.35)",r.shadowBlur=28,r.shadowOffsetY=10,r.fillStyle=this.art.palette.pageEdge,r.fillRect(d,f,h*l,u),r.shadowColor="transparent",a){g(d,Un,Qn,()=>this.art.drawSurface(r,this.position===0?"front-cover":"back-cover"));return}const{left:v,right:m}=this.pages(),p=(y,x)=>{y==="front"?g(x,Un,Qn,()=>this.art.drawSurface(r,"front-pastedown")):y==="back"?g(x,Un,Qn,()=>this.art.drawSurface(r,"back-pastedown")):typeof y=="number"&&g(x,Xt,yn,()=>this.art.drawPage(r,y))};if(o?p(!this.singles&&this.side==="left"?v:m,d):(p(v,d),p(m,d+h)),this.look){const y=Math.min(n*.9/this.look.w,i*.88/this.look.h);r.fillStyle="rgba(20,13,9,0.72)",r.fillRect(0,0,n,i),r.save(),r.translate(n/2,i/2),r.scale(y,y),this.look.draw(r),r.restore()}}}const Rs=(s,e,t)=>({id:s,title:e,tab:t,firstPage:1,lastPage:1}),ei=[Rs("about","about me","me"),Rs("journey","the journey","journey"),Rs("photobook","photobook","photos"),Rs("paintings","paintings","paint"),Rs("odds","odds & ends","odds")],qa={name:"Navya Agarwal",bookTitle:"Journal"},fs={title:"before you flip through",text:["This isn’t a strictly professional portfolio. It’s my home on the internet, the place where I choose to document my life, and it’s slow on purpose.","There’s no quick view here to scan for my entire worth. You’ll have to turn the pages, look at the pictures and get to know me as a person.","If a professional summary is all you need, here you go:"],links:[{label:"resume",href:"./navya-agarwal-resume.pdf"},{label:"linkedin",href:"https://www.linkedin.com/in/navya-agarwal-/"},{label:"github",href:"https://github.com/navyagarwal"}]};function Hc(s){return ei.find(e=>s>=e.firstPage&&s<=e.lastPage)??null}function o_(s,e,t,n=!1){const i=document.createElement("nav");i.className="sr-only",i.setAttribute("aria-label",`${qa.name}'s journal`);const r=(u,d)=>{const f=document.createElement("button");f.type="button",f.textContent=u,f.addEventListener("click",d),i.append(f)};r("Open the book",()=>s.goToPage(1)),r("Previous pages",()=>s.engine.flip(!1)),r("Next pages",()=>s.engine.flip(!0));for(const u of ei)r(`Go to ${u.title}`,()=>s.goToPage(u.firstPage));r("Close the book",()=>s.goToPage(0)),r("Play or pause the music",()=>{t.toggle()}),r("Previous song",()=>t.step(-1)),r("Next song",()=>t.step(1));const a=document.createElement("p");a.textContent=fs.text.join(" "),i.append(a);for(const u of fs.links){const d=document.createElement("a");d.href=u.href,d.target="_blank",d.rel="noopener",d.textContent=u.label,i.append(d)}const o=document.createElement("p");o.className="sr-only",o.setAttribute("aria-live","polite");const l=(u,d)=>{if(d===0)return`${qa.bookTitle}, by ${qa.name}. The book is closed.`;if(u===0)return"The book is closed, back cover up.";const f=u-1,g=Hc(u)?.title??Hc(f)?.title,v=!n&&f>=1&&u<=e?`Pages ${f} and ${u}`:`Page ${Math.min(Math.max(u,1),e)}`;return g?`${v}: ${g}.`:`${v}.`};let c=0;const h=(u,d)=>{clearTimeout(c),c=window.setTimeout(()=>o.textContent=l(u,d),500)};return document.body.append(i,o),h}function Gc(s){const e=s.replace(/^#/,"").toLowerCase();if(!e)return null;const t=/^p(\d{1,2})$/.exec(e);return t?Number(t[1]):ei.find(n=>n.id===e)?.firstPage??null}const Vc=[{id:"vienna",cover:"#7a2f3a",spine:"#5a222b",ribbon:"#a8786f",ink:"#2d2325",pen:"#6b2f3a",accent:"#96504a",gel:"#f4e9da",gelAccent:"#d9a79a",papers:{deep:"#6f2c36",soft:"#cfa79b",earth:"#a3897a"},sticky:"#f0d9a0",flags:["#b9727a","#c79a78","#a3a07c","#d9aaa3","#c2a35f","#8d5f6e","#93494f"]},{id:"cafe",cover:"#6f7d62",spine:"#46352b",ribbon:"#c9a86a",ink:"#33281f",pen:"#566047",accent:"#96693f",gel:"#f6eed9",gelAccent:"#dcc48a",papers:{deep:"#5f6d54",soft:"#c3c6a4",earth:"#b08d66"},sticky:"#f2dfa0",flags:["#98a684","#dcc27e","#b08a66","#c4c79f","#d6a684","#a58a92","#6f7f63"]},{id:"filmstill",cover:"#56415a",spine:"#3b2f42",ribbon:"#bfa88a",ink:"#28262e",pen:"#574a68",accent:"#80566a",gel:"#f1ebe4",gelAccent:"#ccb4c0",papers:{deep:"#503d56",soft:"#b7a9ba",earth:"#b5a58c"},sticky:"#ecdcb0",flags:["#93809f","#a4b0bb","#d3bc98","#b98a9a","#c9b1bd","#76808f","#6d5674"]},{id:"matcha",cover:"#7f8a58",spine:"#5b2430",ribbon:"#7d3040",ink:"#2b2a22",pen:"#5c6539",accent:"#8a3d4b",gel:"#f6f0e2",gelAccent:"#dcb3ac",papers:{deep:"#5b2430",soft:"#b3ba89",earth:"#c4a88a"},sticky:"#f0dea6",flags:["#a9b57f","#dcaea6","#8a4754","#cfcf9f","#87935f","#bd8580","#d8c08e"]}],l_=new URLSearchParams(location.search).get("palette"),bt=Vc.find(s=>s.id===l_)??Vc[0],Yh="Homemade Apple Book",Zh=`"${Yh}", cursive`,c_=.84,vs=(s,e=400)=>`${e} ${s*c_}px ${Zh}`;async function h_(s){try{document.fonts.add(await new FontFace(Yh,`url(${s}${pu})`).load())}catch(e){console.warn("the handwriting did not load",e)}}const $n=bt.ink,Ya=bt.pen,Wc=bt.gel,Nn=bt.accent;function $h(s){let e=s*2654435761>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}const ps=[];async function u_(s){await Promise.all(Kc.filter(e=>e.kind!=="note"&&e.kind!=="tape").map(async e=>{const t=new Image;t.decoding="async",t.src=s+e.file;const n={...e,img:t,shade:null};ps.push(n);try{await t.decode(),e.kind==="sticker"&&(n.shade=g_(n))}catch{console.warn(`scrap failed to load: ${e.file}`)}}));for(const[e,[t,n]]of Object.entries(p_)){const i=oi("paper",t);tr(i??void 0)&&!oi("paper",e)&&ps.push({...i,name:e,toned:m_(i.img,n)})}}const d_=s=>Kc.filter(e=>e.section===s&&e.page===null&&(e.kind==="picture"||e.kind==="note")).map(e=>ps.find(t=>t.file===e.file&&e.file)??e),f_=s=>ps.filter(e=>e.kind==="sticker"&&e.page===null&&(!e.section||e.section===s)).map(e=>e.name),p_={cream:["watercolour","#fcf5ea"],oat:["watercolour","#efe3d1"],soft:["watercolour",bt.papers.soft],deep:["watercolour",bt.papers.deep],earth:["watercolour",bt.papers.earth]};function m_(s,e){const t=document.createElement("canvas");t.width=s.naturalWidth,t.height=s.naturalHeight;const n=t.getContext("2d");n.drawImage(s,0,0);for(const[i,r]of[["color","#808080"],["multiply",e]])n.globalCompositeOperation=i,n.fillStyle=r,n.fillRect(0,0,t.width,t.height);return t}const hl=s=>s.toned??s.img;function g_(s){const e=260/Math.max(s.w,s.h),t=Math.ceil(s.w*e),n=Math.ceil(s.h*e),i=document.createElement("canvas");i.width=t+40,i.height=n+40;const r=i.getContext("2d");return r.shadowColor="rgba(40,24,16,1)",r.shadowBlur=9,r.shadowOffsetX=2e3,r.drawImage(s.img,-1980,20,t,n),i}const tr=s=>!!s&&s.img.complete&&s.img.naturalWidth>0;function oi(s,e,t){return ps.find(i=>i.kind===s&&i.name===e&&!0)??null}const ul=s=>ps.filter(e=>e.page===s);function Di(s,e,t,n,i){s.save(),s.translate(e,t),s.rotate(n*Math.PI/180),i(),s.restore()}function _s(s,e,t,n,i,r,a=.5,o=.5,l=1){const c=Math.max(i/e.width,r/e.height)*l,h=i/c,u=r/c;s.drawImage(e,(e.width-h)*a,(e.height-u)*o,h,u,t,n,i,r)}function jh(s,e,t,n=1){for(let i=5;i>=1;i--){s.fillStyle="rgba(45,28,16,0.075)";const r=i*2.6*n;s.fillRect(-e/2-r*.4,-t/2+r*.5,e+r*1.1,t+r*.9)}}function nr(s,e){const t=oi("paper",e);s.fillStyle="#efe6d2",s.fillRect(0,0,1e3,1337),tr(t??void 0)&&_s(s,hl(t),0,0,1e3,1337)}let na=null,ko=[];function Jh(s,e){na=s,ko=[];try{e()}finally{na=null}return ko}function Kh(s,e){na==="collect"&&ko.push(e),!na&&Di(s,e.x,e.y,e.deg,()=>{jh(s,e.w,e.h),e.draw(s)})}function Qh(s,e,t,n,i,r,a={}){if(!e||!tr(e))return 0;const o=a.edge??"photo",l=o==="none"?0:o==="polaroid"?i*.055:Math.max(12,i*.028),c=i-l*2,h=a.h?a.h-l*2:c*e.h/e.w,u=o==="polaroid"?i*.17:l,d=h+l+u;return Kh(s,{kind:"picture",x:t,y:n,w:i,h:d,deg:r,draw:f=>{l&&(f.fillStyle="#f8f4ea",f.fillRect(-i/2,-d/2,i,d)),_s(f,e.img,-i/2+l,-d/2+l,c,h,a.fx,a.fy,a.zoom),a.caption&&On(f,a.caption,0,d/2-u*.28,Math.min(62,i*.12),{align:"center"})}}),d}function eu(s,e,t,n,i,r=0,a=!1){if(!e||!tr(e))return;const o=i/Math.max(e.w,e.h),l=e.w*o,c=e.h*o;Di(s,t,n,r,()=>{if(a&&s.scale(-1,1),e.shade){const h=i/260;s.globalAlpha=.42,s.drawImage(e.shade,-l/2-20*h+3,-c/2-20*h+i*.012+3,e.shade.width*h,e.shade.height*h),s.globalAlpha=1}s.drawImage(e.img,-l/2,-c/2,l,c)})}function $s(s,e,t,n,i,r,a){const o=oi("paper",e);Di(s,t,n,a,()=>{jh(s,i,r,.7),s.fillStyle="#faf6ec",s.fillRect(-i/2,-r/2,i,r),tr(o??void 0)&&_s(s,hl(o),-i/2,-r/2,i,r)})}function v_(s,e,t,n,i,r,a){Kh(s,{kind:"note",x:e,y:t,w:n,h:i,deg:r,draw:o=>{o.fillStyle=bt.sticky,o.fillRect(-n/2,-i/2,n,i);const l=o.createLinearGradient(0,-i/2,0,i/2);l.addColorStop(0,"rgba(90,55,20,0.1)"),l.addColorStop(.1,"rgba(90,55,20,0.02)"),l.addColorStop(1,"rgba(255,255,255,0.08)"),o.fillStyle=l,o.fillRect(-n/2,-i/2,n,i),o.save(),o.translate(-e,-t),a(o),o.restore()}})}function __(s,e,t){s.save(),s.font=vs(t);const n=s.measureText(e).width;return s.restore(),n}function x_(s,e,t){const n=[];for(const i of e.split(`
`)){let r="";for(const a of i.split(" ")){const o=r?`${r} ${a}`:a;r&&s.measureText(o).width>t?(n.push(r),r=a):r=o}n.push(r)}return n}function On(s,e,t,n,i,r={}){s.save(),s.font=vs(i,r.weight),s.fillStyle=r.color??$n,s.textAlign=r.align??"left",s.textBaseline="alphabetic";let a=r.width?x_(s,e,r.width):e.split(`
`);r.maxLines&&a.length>r.maxLines&&(a=a.slice(0,r.maxLines),a[a.length-1]=a[a.length-1].replace(/[\s.,;:]+\S*$/,"")+"…");const o=i*(r.leading??.86);return a.forEach((l,c)=>tu(s,l,t,n+c*o,e.length*31+Math.round(n)+c)),s.restore(),n+o*a.length}function tu(s,e,t,n,i){const r=$h(i);s.save(),s.translate(t+(r()-.5)*7,n),s.rotate((r()-.62)*.012),s.fillText(e,0,0),s.restore()}function Fr(s,e,t,n,i,r,a="left"){s.save(),s.font=vs(i),s.fillStyle=r,s.textAlign=a,tu(s,e,t,n,e.length*31+Math.round(n)),s.restore()}function y_(s,e,t=Nn,n=5){s.save(),s.strokeStyle=t,s.lineWidth=n,s.lineCap=s.lineJoin="round",s.beginPath(),s.moveTo(...e[0]);for(let i=1;i<e.length-1;i++){const[r,a]=e[i],[o,l]=e[i+1];s.quadraticCurveTo(r,a,(r+o)/2,(a+l)/2)}s.lineTo(...e[e.length-1]),s.stroke(),s.restore()}const M_=s=>"img"in s,Xc=44,Cs=56,Or=41,Za=50,qc=14,kr=s=>s?[80,90]:[66,76],Yc=document.createElement("canvas").getContext("2d"),_n=(s,e)=>(Yc.font=vs(e),Yc.measureText(s).width),ia=new Map,S_=s=>ia.set(s,(ia.get(s)??0)+1);class w_{constructor(e,t,n,i=1){this.section=e,this.looks=t,this.squeeze=i,this.random=$h(n)}leaves=[];y=0;leaf;side=1;random;turn(){const e=this.looks[this.leaves.length%this.looks.length],t=e.inset?{x0:128,y0:128,x1:872,y1:1172}:{x0:82,y0:84,x1:922,y1:1200};this.leaf={look:e,area:t,taken:[],solid:[],ops:[]},this.leaves.push(this.leaf),this.y=t.y0}block(e){this.leaf.taken.push(e),this.leaf.solid.push(e)}get room(){return this.leaf?this.leaf.area.y1-this.y:0}between(e,t){return e+(t-e)*this.random()}get colours(){return this.leaf.look.dark?{ink:Wc,title:Wc,small:bt.gelAccent}:{ink:$n,title:$n,small:this.leaf.look.paper==="kraft"?"#4a1d27":Nn}}gap(e,t){const{area:n,solid:i}=this.leaf;let r=[[n.x0,n.x1]];for(const a of i)a.y1<e||a.y0>e+t*.85||(r=r.flatMap(([o,l])=>a.x1<=o||a.x0>=l?[[o,l]]:[[o,a.x0],[a.x1,l]]));return r.reduce((a,o)=>o[1]-o[0]>a[1]-a[0]?o:a,[0,0])}write(e,t,n,i){const r=e.split(`
`);for(const[a,o]of r.entries()){const l=o.split(" ").filter(Boolean);for(;l.length;){if(this.y+t>this.leaf.area.y1){const[y,x]=this.gap(this.y,t);(!(a===r.length-1&&t===Xc&&_n(l.join(" "),t)<=x-y)||this.y+t>this.leaf.area.y1+i)&&this.turn()}const[c,h]=this.gap(this.y,t),u=t>60?Math.max(...l.map(y=>_n(y,t))):Math.min(230,_n(l[0],t));if(h-c<Math.min(u+20,this.leaf.area.x1-this.leaf.area.x0)||h-c<170){this.y+=14;continue}let d=l.shift();for(;l.length&&_n(`${d} ${l[0]}`,t)<=h-c;)d+=` ${l.shift()}`;const f=this.y+t*.76,g=Math.min(1,(h-c)/_n(d,t)),v=c+_n(d,t)*g,m=this.leaf.look.paper==="kraft"||this.leaf.look.dark,p=n===Nn?this.colours.small:n===Ya&&!m?Ya:this.colours.ink;this.leaf.ops.push(y=>Fr(y,d,c,f,t*g,p)),this.leaf.taken.push({x0:c,y0:this.y,x1:v,y1:this.y+i}),this.y+=i}}}place(e,t,n,i,r,a=!1){const o=this.between(-.9,.9),l=i>520;this.leaf.ops.push(c=>Qh(c,e,t+i/2,n+r/2,i,l?o*.4:o,{h:r,edge:a?"none":"photo"})),this.block({x0:t-42,y0:n-14,x1:t+i+42,y1:n+r+30})}fit(e,t,n){const i=Math.min(t/e.w,n/e.h)*this.squeeze;return{w:e.w*i,h:e.h*i}}title(e,t=!1){this.room<this.titleHeight(e,t)+(e.text&&!t?Cs:0)&&this.turn(),e.title&&this.write(e.title,kr(t)[0],$n,kr(t)[1]),e.title&&e.detail&&(this.y+=qc),e.detail&&this.write(e.detail,Or,Nn,Za),this.y+=6}titleHeight(e,t){const n=this.leaf.area.x1-this.leaf.area.x0,[i,r]=kr(t);return this.lines(e.title,i,n).length*r+this.lines(e.detail,Or,n).length*Za+(e.title&&e.detail?qc:0)}body(e,t){e.text&&this.write(e.text,Xc,t?Ya:$n,Cs)}full(e){this.turn(),this.leaf.look={paper:"black album",dark:!0},this.leaf.taken.push({x0:0,y0:0,x1:1e3,y1:1337}),this.leaf.ops.push(t=>{if(_s(t,e.img,0,0,1e3,1337),!e.title)return;const n=Math.min(820,Math.max(_n(e.title,66),_n(e.detail,Or))+130);$s(t,"cream",500,1150,n,e.detail?180:130,0),Di(t,500,1150,0,()=>{Fr(t,e.title,0,e.detail?-4:22,66,$n,"center"),Fr(t,e.detail,0,54,Or,Nn,"center")})}),this.y=this.leaf.area.y1,e.text&&(this.turn(),this.body(e,!1))}large(e,t){this.leaf||this.turn();const n=this.leaf.area.x1-this.leaf.area.x0;let{w:i,h:r}=this.fit(e,n,880);const a=()=>e.title||e.detail?this.titleHeight(e,t)+50:20,o=a();if(r+o>this.room){const g=this.room-o;g>r*.72?(i*=g/r,r=g):(this.turn(),{w:i,h:r}=this.fit(e,this.leaf.area.x1-this.leaf.area.x0,Math.min(880,this.room-a())))}const{x0:l,x1:c}=this.leaf.area,h=c-l-i,u=h>270?this.side>0?l:c-i:l+h/2,d=this.y+6;this.place(e,u,d,i,r,t),this.side=-this.side,h<=270&&(this.y=d+r+30),this.title(e,t),e.text&&!t&&this.room<Cs*2&&this.turn(),this.body(e,!1);const f=this.leaf.solid.filter(g=>g.y0<this.y).reduce((g,v)=>Math.max(g,v.y1),0);this.y=Math.max(this.y,f)}beside(e,t,n){this.leaf||this.turn();let{w:i,h:r}=this.fit(e,t?310:450,t?350:500);if(r+40>this.room){const u=(this.room-40)/r;u>.75?(i*=u,r*=u):this.turn()}if(e.title){const[u,d]=kr(!1),f=this.leaf.area.x1-this.leaf.area.x0-i-50;(Math.max(...e.title.split(" ").map(m=>_n(m,u)))+20<=f?this.lines(e.title,u,f).length*d+Za*2+Cs:r+60+this.titleHeight(e,!1)+Cs)>this.room&&this.y>this.leaf.area.y0&&(this.turn(),{w:i,h:r}=this.fit(e,t?310:450,t?350:500))}const{x0:a,x1:o}=this.leaf.area,l=this.side>0?a+this.between(-6,8):o-i+this.between(-8,6),c=this.y+10,h=this.leaf;this.place(e,l,c,i,r),this.side=-this.side,this.y+=14,this.title(e),this.body(e,n),this.leaf===h&&(this.y=Math.max(this.y,c+r+16))}row(e){this.leaf||this.turn();const t=this.leaf.area.x1-this.leaf.area.x0,n=e.map(({p:i,small:r})=>({p:i,...this.fit(i,r?270:410,r?330:470)}));for(;n.length;){const i=[];let r=0;for(;n.length&&(i.length===0||r+n[0].w+24<=t);)r+=n[0].w+24,i.push(n.shift());const a=Math.max(...i.map(u=>u.h)),o=i.some(u=>u.p.title||u.p.detail)?150:0;a+o>this.room&&this.turn();const l=(t-r+24)/(i.length+1);let c=this.leaf.area.x0+(i.length>1?l*.5:l),h=this.y;i.forEach(({p:u,w:d,h:f},g)=>{const v=this.y+12+(i.length>1&&g%2?26:0);this.place(u,c,v,d,f);let m=v+f+50;const p=this.colours,y=c+d/2;for(const[x,_,L]of[[u.title,43,p.ink],[u.detail,39,p.small]])for(const C of this.lines(x,_,d+30)){const P=m;this.leaf.ops.push(R=>Fr(R,C,y,P,_,L,"center")),m+=_*1.15}this.block({x0:c-16,y0:v+f,x1:c+d+16,y1:m-30}),h=Math.max(h,m-34),c+=d+24+l*.8}),this.y=h+22}}lines(e,t,n){const i=[];let r="";for(const a of e.split(" ").filter(Boolean))r&&_n(`${r} ${a}`,t)>n?(i.push(r),r=a):r=r?`${r} ${a}`:a;return r&&i.push(r),i}add(e,t=!1){let n=[];const i=()=>{n.length&&this.row(n),n.length&&(this.y+=20),n=[]};return e.forEach((r,a)=>{if(M_(r)){const o=r.size??(t?"large":r.text?"medium":"small");if(!r.text&&o!=="large"&&o!=="full")return void n.push({p:r,small:o==="small"});i(),o==="full"?this.full(r):o==="large"?this.large(r,t):this.beside(r,o==="small",a%3===1)}else i(),this.room<230&&this.turn(),this.title(r),this.body(r,a%3===1);if(this.room>330&&this.random()<.4&&!t){const{x0:o}=this.leaf.area,l=this.y+22,c=this.between(180,420),h=[0,1,2,3].map(()=>this.between(-5,5)),u=this.colours.small;this.leaf.ops.push(d=>y_(d,[[o+4,l+h[0]],[o+c*.3,l+h[1]],[o+c*.7,l+h[2]],[o+c,l+h[3]]],u,4)),this.y+=52}else this.y+=t?60:38}),i(),this}decorate(e,t=2){const n=f_(this.section).slice(),i=new Set;for(let r=0;r<t;r++){const a=b_(e,40);if(!a)break;const o=a.x1-a.x0,l=a.y1-a.y0;if(Math.min(o,l)<165)break;let c=null,h=-1/0;for(const _ of n){const L=oi("sticker",_);if(!L||i.has(_)||(ia.get(_)??0)>3)continue;const C=Math.min(o/L.w,l/L.h),P=L.w*C*L.h*C/(o*l)*.7-(ia.get(_)??0)*.4+this.random()*.25;P>h&&([c,h]=[L,P])}const u=this.between(-10,10);let d,f;const g=this.between(.3,.7),v=this.random();if(!c)break;const m=c;i.add(m.name),S_(m.name);const p=Math.min(o/m.w,l/m.h,440/Math.max(m.w,m.h))*this.between(.86,.98);d=m.w*p,f=m.h*p;const[y,x]=[a.x0+d/2+(o-d)*v,a.y0+f/2+(l-f)*g];e.ops.push(_=>eu(_,m,y,x,Math.max(d,f),u)),e.taken.push({x0:y-d/2-10,y0:x-f/2-10,x1:y+d/2+10,y1:x+f/2+10})}}pages(){return this.leaves.map(e=>(this.decorate(e),t=>{nr(t,e.look.paper),e.look.inset&&$s(t,e.look.inset,500,668,872,1206,0);for(const n of e.ops)n(t)}))}}function b_(s,e){const t={x0:40,y0:s.look.inset?100:50,x1:960,y1:1240},n=Math.floor((t.x1-t.x0)/e),i=Math.floor((t.y1-t.y0)/e),r=new Array(n).fill(0);let a=null,o=0;for(let l=0;l<i;l++){for(let c=0;c<n;c++){const h=t.x0+c*e,u=t.y0+l*e,d=s.taken.some(f=>f.x0<h+e&&f.x1>h&&f.y0<u+e&&f.y1>u);r[c]=d?0:r[c]+1}for(let c=0;c<n;c++){let h=1/0;for(let u=c;u<n&&r[u];u++){h=Math.min(h,r[u]);const d=u-c+1,f=Math.min(d,h*2.2)*Math.min(h,d*2.2);f>o&&(o=f,a={x0:t.x0+c*e,y0:t.y0+(l-h+1)*e,x1:t.x0+(u+1)*e,y1:t.y0+(l+1)*e})}}}return a}const Ps=50,E_=()=>Lt.length,T_=(s,e,t,n,i,r=$n,a="left")=>{s.font=vs(i);const o=Math.min(1,640/Math.max(...e.split(`
`).map(l=>s.measureText(l).width)));return On(s,e,t,n,i*o,{color:r,align:a,leading:1})},la=(s,e,t,n,i,r=160)=>a=>{nr(a,e),t.forEach(([c,h,u,d,f])=>$s(a,c,h,u,d,f,0));const o=s.split(`
`).length,l=150+o*130;$s(a,"cream",505,n,800,l,i),Di(a,505,n,i,()=>T_(a,s,0,48-(o-1)*66,r,$n,"center"))},Vt={x:505,y:660,w:850,h:1010,deg:-.8},nu=56,iu=s=>{const t=fs.links.map(i=>__(s,i.label,nu));let n=Vt.x-(t.reduce((i,r)=>i+r,0)+62*(t.length-1))/2;return fs.links.map((i,r)=>{const a={...i,x:n,y:Vt.y+Vt.h/2-70,w:t[r]};return n+=t[r]+62,a})},A_=s=>{nr(s,"oat"),v_(s,Vt.x,Vt.y,Vt.w,Vt.h,Vt.deg,e=>{const t=Vt.x-Vt.w/2+58,n=Vt.w-116;let i=On(e,fs.title,t,Vt.y-Vt.h/2+98,64,{color:Nn})+30;for(const r of fs.text)i=On(e,r,t,i,46,{width:n,leading:1.2})+20;for(const r of iu(e))On(e,r.label,r.x,r.y,nu,{color:Nn}),e.fillStyle=Nn,e.fillRect(r.x,r.y+15,r.w,3)})},R_=la(`the journey
so far`,"deep",[["oat",420,420,760,720,-3],["earth",740,1010,460,520,4]],690,-3),C_=la("photobook","soft",[["black album",560,480,760,700,3],["kraft",330,980,520,460,-4]],830,-2,154),P_=la("paintings","black album",[["kraft",360,420,600,660,-4],["soft",690,520,520,700,4]],930,2),L_=la("odds & ends","kraft",[["cream",420,420,660,600,-5],["earth",660,560,560,520,4],["deep",260,1060,420,400,-3]],780,-2,150),D_={about:[{paper:"soft"},{paper:"cream"}],journey:[{paper:"cream"},{paper:"deep",inset:"cream"},{paper:"kraft"},{paper:"oat"},{paper:"earth",inset:"cream"},{paper:"cream"},{paper:"soft",inset:"oat"}],photobook:[{paper:"cream"},{paper:"kraft"},{paper:"soft",inset:"cream"},{paper:"black album",dark:!0}],paintings:[{paper:"black album",dark:!0},{paper:"cream"},{paper:"oat"},{paper:"black album",dark:!0},{paper:"kraft"},{paper:"cream"}],odds:[{paper:"cream"},{paper:"earth",inset:"cream"},{paper:"kraft"}]},I_=[["journey","before",R_],["paintings","before",P_],["photobook","before",C_],["odds","before",L_]];let Lt=[],Bo=new Set;function U_(){const s=(a,o)=>new w_(a.id,D_[a.id],a.title.length*7+3,o).add(d_(a.id),a.id==="paintings"),e=Ps-1;let t=ei.map(a=>s(a,1));const n=()=>t.reduce((a,o)=>a+o.leaves.length,0);for(const a of[.85,.7,.55])n()>e&&(t=ei.map(o=>s(o,a)));n()>e&&console.warn(`[scrapbook] there is more than 50 pages can hold: ${n()-e} pages did not fit.`);const i=I_.slice(0,Math.max(0,e-n()));Lt=[A_],Bo=new Set,ei.forEach((a,o)=>{a.firstPage=Lt.length+1,Lt.push(...i.filter(([l,c])=>l===a.id&&c==="before").map(l=>l[2])),Lt.push(...t[o].pages()),Lt.push(...i.filter(([l,c])=>l===a.id&&c==="after").map(l=>l[2])),a.lastPage=Lt.length}),Lt.length=Math.min(Lt.length,Ps);let r=Ps;for(;r>Lt.length&&!ul(r).length;)r--;for(;Lt.length<r||Lt.length%2;){const a=o=>nr(o,"cream");Bo.add(a),Lt.push(a)}for(const a of ei)a.firstPage=Math.min(a.firstPage,Ps),a.lastPage=Math.min(a.lastPage,Ps)}let sa=null;function N_(s){return s!==1?[]:(sa??=document.createElement("canvas").getContext("2d"),iu(sa).map(e=>({label:e.label,href:e.href,x:e.x-24,y:e.y-66,w:e.w+48,h:112})))}const F_=()=>Lt.map((s,e)=>e+1).filter(s=>!Bo.has(Lt[s-1])||ul(s).length>0);function O_(s){sa??=document.createElement("canvas").getContext("2d");const e=sa;return Jh("collect",()=>dl(e,s))}const k_=(s,e)=>void Jh("leave out",()=>dl(s,e));function dl(s,e){if(e===0)return nr(s,"cream");Lt[e-1]?.(s),ul(e).forEach((t,n)=>{const i=300+n*330;t.kind==="sticker"?eu(s,t,e%2?850:150,i,280,n%2?7:-7):Qh(s,t,e%2?700:300,i,380,n%2?4:-4)})}const rn=Un,pn=Qn;function su(s,e,t=0,n=0,i=rn,r=pn,a=1,o=.5,l=.5){const c=oi("paper",e);c&&c.img.naturalWidth&&_s(s,hl(c),t,n,i,r,o,l,a)}function Zc(s,e){ru(s,bt.cover);const t=e==="left"?0:rn,n=e==="left"?1:-1,i=s.createLinearGradient(t,0,t+n*90,0);i.addColorStop(0,"rgba(30,10,10,0)"),i.addColorStop(.45,"rgba(30,10,10,0.38)"),i.addColorStop(.62,"rgba(255,235,220,0.16)"),i.addColorStop(1,"rgba(30,10,10,0)"),s.fillStyle=i,s.fillRect(0,0,rn,pn)}function ru(s,e){const t=oi("paper","book cloth");if(t&&t.img.naturalWidth)for(let n=0;n<pn;n+=500)for(let i=0;i<rn;i+=500)s.drawImage(t.img,i,n,500,500);else s.fillStyle="#fff",s.fillRect(0,0,rn,pn);s.save(),s.globalCompositeOperation="color",s.fillStyle="#808080",s.fillRect(0,0,rn,pn),s.globalCompositeOperation="multiply",s.fillStyle=e,s.fillRect(0,0,rn,pn),s.globalCompositeOperation="source-over",s.globalAlpha=.62,s.fillRect(0,0,rn,pn),s.globalAlpha=.2,s.fillStyle="#e3c4b8",s.fillRect(0,0,rn,pn),s.restore()}function $c(s,e){ru(s,bt.cover);const t=46,n=e==="left"?0:t;s.fillStyle="rgba(40,24,16,0.3)",s.fillRect(n-2,t,rn-t+4,pn-t*2+5),s.save(),s.beginPath(),s.rect(n,t,rn-t,pn-t*2),s.clip(),su(s,"soft",n,t,rn-t,pn-t*2),s.restore()}function B_(s,e){e==="front-cover"?(Zc(s,"left"),$s(s,"cream",545,520,660,400,0),Di(s,545,520,0,()=>{On(s,"navya’s",0,-48,118,{align:"center",color:Nn}),On(s,"journal",0,76,136,{align:"center"})})):e==="back-cover"?Zc(s,"right"):e==="front-pastedown"?$c(s,"right"):$c(s,"left")}const jc=s=>new Promise(e=>setTimeout(e,s));function z_(s,e,t,n,i){const r=oi("paper",e);if(r&&r.img.naturalWidth){const a=t/n;for(let o=0;o<n;o++)for(let l=0;l<n;l++)s.save(),s.translate(o*a+(o%2?a:0),l*a+(l%2?a:0)),s.scale(o%2?-1:1,l%2?-1:1),_s(s,r.img,0,0,a,a),s.restore()}i&&(s.globalCompositeOperation="multiply",s.fillStyle=i,s.fillRect(0,0,t,t),s.globalCompositeOperation="source-over")}function H_(){let e=null,t=null;const n=()=>e??=Promise.race([h_("./"),jc(15e3)]).then(U_),i=()=>t??=Promise.all([n(),u_("./")]).then(()=>{});return{get pageCount(){return E_()},get written(){return F_()},ready:()=>{const r=i();return n().then(()=>Promise.race([r,jc(6e3)]))},settled:()=>i(),drawPage(r,a){r.imageSmoothingQuality="high",dl(r,a)},links:N_,papers:O_,drawBare(r,a){r.imageSmoothingQuality="high",k_(r,a)},drawSurface:B_,drawCloth:(r,a)=>z_(r,"book cloth",a,1,bt.spine),get tabs(){return ei.map((r,a)=>({page:r.firstPage,label:r.tab,color:bt.flags[a%bt.flags.length],ink:bt.ink}))},drawTab(r,a){const[o,l]=[Hh,Gh];r.beginPath(),r.roundRect(1,1,o-2,l-1,[7,7,0,0]),r.clip();const c=r.createLinearGradient(0,0,0,l),h=g=>a.color+Math.round(g*255).toString(16).padStart(2,"0");c.addColorStop(0,h(.86)),c.addColorStop(.62,h(.8)),c.addColorStop(.76,h(.5)),c.addColorStop(1,h(.3)),r.fillStyle=c,r.fillRect(0,0,o,l);const u=r.createLinearGradient(0,0,o,0);u.addColorStop(0,"rgba(255,255,255,0.3)"),u.addColorStop(.12,"rgba(255,255,255,0.05)"),u.addColorStop(.88,"rgba(255,255,255,0)"),u.addColorStop(1,"rgba(40,20,10,0.16)"),r.fillStyle=u,r.fillRect(0,0,o,l);const d=178;r.font=vs(66);const f=66*Math.min(1,d/r.measureText(a.label).width);Di(r,o*.5,104,-90,()=>On(r,a.label,0,f*.26,f,{align:"center",color:a.ink}))},drawSleeve(r,a,o){su(r,["deep","soft","earth"][o%3],0,0,a,a);const l=Qt[o].title.toLowerCase().split(" ");l.forEach((c,h)=>On(r,c,a/2,a*(.58+(h-(l.length-1)/2)*.24),a*.23,{align:"center",color:o%3===1?bt.ink:bt.gel}))},palette:{desk:"#33211a",ribbon:bt.ribbon,pageEdge:"#efe6d2"}}}async function G_(){const s=H_();let e=!1;const t=s.settled?.().then(()=>void(e=!0))??null;return await s.ready(),{art:s,late:e?null:t}}async function V_(s,e){if(await Promise.race([e,new Promise(o=>setTimeout(o,1200))]),!s.waiting)return;const t=document.createElement("button");t.id="welcome",t.type="button",t.style.fontFamily=Zh;const n=document.createElement("span");n.textContent="come on in";const i=document.createElement("small");i.textContent="tap anywhere, there’s music",t.append(n,i);const r=()=>{clearInterval(a),window.removeEventListener("keydown",r),t.classList.add("is-open"),t.disabled=!0,setTimeout(()=>t.remove(),900)};t.addEventListener("click",r),window.addEventListener("keydown",r);const a=setInterval(()=>s.waiting||r(),300);document.body.append(t)}const Jc=()=>{const s=innerWidth/innerHeight<1.02,e=matchMedia("(pointer: coarse)").matches;return s&&innerWidth<600||e&&(s||Math.min(screen.width,screen.height)<700)};function W_(s,e,t,n,i,r){if(!i)try{return new qh(s,e,t,n,r)}catch(o){console.warn("No WebGL here; showing the plain book instead.",o)}const a=s.cloneNode(!1);return s.replaceWith(a),new a_(a,e,r)}async function X_(){const s=document.getElementById("book-canvas");if(!s)return;const e=new URLSearchParams(location.search),t=new fu("./"),n=new yu("./");n.setMuted(!t.enabled);const i=n.autoplay(),{art:r,late:a}=await G_();document.documentElement.style.setProperty("--desk",r.palette.desk);const o=Jc(),l=W_(s,r,t,n,e.has("plain"),o?r.written:null);let c=0;window.addEventListener("resize",()=>{clearTimeout(c),c=window.setTimeout(()=>{Jc()!==o&&(history.replaceState(null,"",location.pathname+location.search+(l.page?`#p${l.page}`:"")),location.reload())},400)});const h=document.getElementById("audio-toggle");h&&(h.setAttribute("aria-pressed",String(t.enabled)),h.addEventListener("click",v=>{v.stopPropagation(),t.setEnabled(!t.enabled),n.setMuted(!t.enabled),t.enabled&&n.autoplay(),h.setAttribute("aria-pressed",String(t.enabled))}));const u=Number(e.get("page")),d=Number.isFinite(u)&&u>0?u:Gc(location.hash);d&&l.jumpToPage(d),window.addEventListener("hashchange",()=>{const v=Gc(location.hash);v!==null&&v!==l.page&&l.goToPage(v)});const f=o_(l,r.pageCount,n,o);let g=0;l.onChange=(v,m)=>{f(v,m),clearTimeout(g),g=window.setTimeout(()=>{const p=m===0?"":`#p${v}`,y=new URLSearchParams(location.search);y.delete("page");const x=y.toString();history.replaceState(null,"",location.pathname+(x?`?${x}`:"")+p)},500)},V_(n,i),requestAnimationFrame(()=>document.getElementById("book-canvas")?.classList.add("is-ready")),a?.then(()=>{l instanceof qh&&l.redraw()})}X_();
