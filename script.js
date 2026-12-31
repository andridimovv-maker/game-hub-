const pages=[...document.querySelectorAll('.page')];
function showPage(id){pages.forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.page===id));window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));

const stage=document.getElementById('game-stage'), content=document.getElementById('game-content'), title=document.getElementById('game-title');
let cleanup=null;
function openGame(name){stage.classList.remove('hidden');stage.scrollIntoView({behavior:'smooth',block:'start'});if(cleanup){cleanup();cleanup=null;}content.innerHTML='';
if(name==='snake') startSnake();
if(name==='reaction') startReaction();
if(name==='memory') startMemory();
if(name==='nightshift') startNightShift();
}
document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>openGame(b.dataset.game)));
document.getElementById('close-game').onclick=()=>{if(cleanup)cleanup();cleanup=null;stage.classList.add('hidden');content.innerHTML='';};
function startSnake(){title.textContent='Neon Snake';content.innerHTML='<p class="game-controls">Use the arrow keys or WASD to move. Eat the dots and avoid crashing.</p><canvas id="snake-canvas" width="480" height="360"></canvas><p class="game-controls" id="snake-score">Score: 0 &nbsp; <button class="secondary" id="snake-start">Start / Restart</button></p>';const c=document.getElementById('snake-canvas'),ctx=c.getContext('2d'),scoreEl=document.getElementById('snake-score');let snake,dir,food,score,timer,alive=false;const size=20,cols=24,rows=18;function reset(){snake=[{x:8,y:9},{x:7,y:9},{x:6,y:9}];dir={x:1,y:0};score=0;food={x:15,y:9};alive=true;clearInterval(timer);draw();timer=setInterval(tick,115);}function draw(){ctx.fillStyle='#090e1c';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#54f4e7';snake.forEach((p,i)=>{ctx.shadowBlur=12;ctx.shadowColor='#54f4e7';ctx.fillRect(p.x*size+2,p.y*size+2,size-4,size-4);});ctx.shadowBlur=0;ctx.fillStyle='#ff70c8';ctx.beginPath();ctx.arc(food.x*size+10,food.y*size+10,7,0,Math.PI*2);ctx.fill();scoreEl.innerHTML=`Score: ${score} &nbsp; ${alive?'':'<b>Game over!</b> '}<button class="secondary" id="snake-start">Start / Restart</button>`;document.getElementById('snake-start').onclick=reset;}function tick(){const h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(h.x<0||h.y<0||h.x>=cols||h.y>=rows||snake.some(p=>p.x===h.x&&p.y===h.y)){alive=false;clearInterval(timer);draw();return;}snake.unshift(h);if(h.x===food.x&&h.y===food.y){score++;food={x:Math.floor(Math.random()*cols),y:Math.floor(Math.random()*rows)};}else snake.pop();draw();}function key(e){const k=e.key.toLowerCase(),map={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};if(map[k]){e.preventDefault();const [x,y]=map[k];if(x!==-dir.x||y!==-dir.y)dir={x,y};}}window.addEventListener('keydown',key);reset();cleanup=()=>{clearInterval(timer);window.removeEventListener('keydown',key);};}
function startReaction(){title.textContent='Reaction Rush';content.innerHTML='<p class="game-controls">Press start. Wait until the panel turns green, then click it as quickly as possible.</p><div id="reaction-box" class="reaction-box">Press start to begin</div><p class="game-controls"><button class="secondary" id="reaction-start">Start round</button> <span id="reaction-result"></span></p>';const box=document.getElementById('reaction-box'),start=document.getElementById('reaction-start'),result=document.getElementById('reaction-result');let timeout,goAt=0,state='idle';start.onclick=()=>{clearTimeout(timeout);state='wait';box.className='reaction-box waiting';box.textContent='Wait for green…';result.textContent='';timeout=setTimeout(()=>{state='go';goAt=performance.now();box.className='reaction-box go';box.textContent='CLICK NOW!';},1200+Math.random()*2600);};box.onclick=()=>{if(state==='go'){let ms=Math.round(performance.now()-goAt);box.className='reaction-box';box.textContent=`${ms} ms — nice reflexes!`;result.textContent=`Your reaction time: ${ms} ms`;state='done';}else if(state==='wait'){clearTimeout(timeout);state='done';box.className='reaction-box';box.textContent='Too early! Try again.';}};cleanup=()=>clearTimeout(timeout);}
function startMemory(){title.textContent='Memory Match';content.innerHTML='<p class="game-controls">Find all 8 matching pairs. Tap two cards to flip them.</p><div class="memory-board" id="memory-board"></div><p class="game-controls" id="memory-status">Moves: 0</p><p class="game-controls"><button class="secondary" id="memory-reset">New game</button></p>';const board=document.getElementById('memory-board'),status=document.getElementById('memory-status'),icons=['🚀','🎧','🎮','⭐','🍕','🛸','💎','🐸'];let first=null,lock=false,moves=0,matched=0,deck=[],hideTimer;function reset(){clearTimeout(hideTimer);first=null;lock=false;moves=0;matched=0;deck=[...icons,...icons].sort(()=>Math.random()-.5);board.innerHTML='';deck.forEach((v,i)=>{const b=document.createElement('button');b.className='memory-tile';b.textContent='?';b.dataset.value=v;b.dataset.index=i;b.onclick=()=>flip(b);board.appendChild(b);});status.textContent='Moves: 0 · Pairs: 0/8';}function flip(b){if(lock||b.classList.contains('open')||b.classList.contains('matched'))return;b.classList.add('open');b.textContent=b.dataset.value;if(!first){first=b;return;}moves++;if(first.dataset.value===b.dataset.value){first.classList.add('matched');b.classList.add('matched');first=null;matched++;status.textContent=`Moves: ${moves} · Pairs: ${matched}/8${matched===8?' — You won!':''}`;}else{lock=true;const prev=first;first=null;status.textContent=`Moves: ${moves} · Pairs: ${matched}/8`;hideTimer=setTimeout(()=>{prev.classList.remove('open');b.classList.remove('open');prev.textContent='?';b.textContent='?';lock=false;},750);}}document.getElementById('memory-reset').onclick=reset;reset();cleanup=()=>clearTimeout(hideTimer);}

const topic=document.getElementById('topic'),question=document.getElementById('question'),answer=document.getElementById('answer'),feedback=document.getElementById('feedback');let correct=0,attempts=0,streak=0,expected='',qNum=0;
function gcd(a,b){return b?gcd(b,a%b):Math.abs(a);}
function fraction(n,d){let g=gcd(n,d);n/=g;d/=g;return d===1?String(n):`${n}/${d}`;}
function makeQuestion(){let t=topic.value;if(t==='mixed')t=['fractions','decimals','integers','algebra','percent'][Math.floor(Math.random()*5)];let a,b,n,ans,display;
if(t==='fractions'){a=1+Math.floor(Math.random()*5);b=2+Math.floor(Math.random()*6);n=1+Math.floor(Math.random()*5);let d=2+Math.floor(Math.random()*6);ans=fraction(a*d+n*b,b*d);display=`${a}/${b} + ${n}/${d} = ?`;}
else if(t==='decimals'){a=+(Math.random()*9+1).toFixed(1);b=+(Math.random()*5+.1).toFixed(1);if(Math.random()<.5){ans=(a+b).toFixed(1);display=`${a} + ${b} = ?`;}else{if(b>a)[a,b]=[b,a];ans=(a-b).toFixed(1);display=`${a} − ${b} = ?`;}}
else if(t==='integers'){a=Math.floor(Math.random()*21)-10;b=Math.floor(Math.random()*21)-10;let op=Math.random()<.5?'+':'−';ans=String(op==='+'?a+b:a-b);display=`${a} ${op} (${b}) = ?`;}
else if(t==='algebra'){a=2+Math.floor(Math.random()*8);b=1+Math.floor(Math.random()*9);n=1+Math.floor(Math.random()*8);ans=String((b+n));display=`Simplify: ${b}x + ${n}x = ? (enter the coefficient)`;}
else{a=10+Math.floor(Math.random()*91);b=[10,20,25,50][Math.floor(Math.random()*4)];ans=String(a*b/100);display=`What is ${b}% of ${a}?`;}
expected=ans;question.textContent=display;answer.value='';feedback.className='feedback';feedback.textContent='Enter your answer to check your work.';qNum++;document.getElementById('question-number').textContent=`QUESTION ${qNum}`;answer.focus();}
function parseAnswer(s){s=s.trim().replace(/\s/g,'');if(s.includes('/')){let [n,d]=s.split('/').map(Number);return n/d;}return Number(s);}
document.getElementById('answer-form').addEventListener('submit',e=>{e.preventDefault();attempts++;const given=parseAnswer(answer.value),want=parseAnswer(expected);if(Number.isFinite(given)&&Math.abs(given-want)<0.00001){correct++;streak++;feedback.className='feedback good';feedback.textContent='Correct! Nice work. ✨';}else{streak=0;feedback.className='feedback bad';feedback.textContent=`Not quite. The answer is ${expected}. Keep practicing!`;}document.getElementById('correct-count').textContent=correct;document.getElementById('attempt-count').textContent=attempts;document.getElementById('streak-count').textContent=streak;});
document.getElementById('new-question').onclick=makeQuestion;document.getElementById('next-question').onclick=makeQuestion;topic.onchange=makeQuestion;makeQuestion();


// Embedded games: locally included games and hosted browser games.
document.querySelectorAll('[data-embed]').forEach(button=>{
  button.addEventListener('click',()=>{
    if(cleanup){cleanup();cleanup=null;}
    title.textContent=button.dataset.title || 'Game';
    stage.classList.remove('hidden');
    content.innerHTML=`<div class="embed-toolbar"><span>Game loaded inside GameHub</span><a href="${button.dataset.embed}" target="_blank" rel="noopener">Open in a new tab ↗</a></div><iframe class="game-frame" src="${button.dataset.embed}" title="${button.dataset.title || 'Game'}" allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write" allowfullscreen loading="lazy"></iframe>`;
    stage.scrollIntoView({behavior:'smooth',block:'start'});
  });
});

function startNightShift(){
  title.textContent='Night Shift: After Hours';
  content.innerHTML=`
    <div class="nightshift">
      <div class="night-head"><div><small>SECURITY OFFICE</small><h3 id="ns-time">12:00 AM</h3></div><div class="ns-power">POWER <b id="ns-power">100%</b></div></div>
      <p id="ns-message">The shift has started. Make it to 6 AM.</p>
      <div class="ns-screen" id="ns-screen"><div class="ns-static">CAM 01 · MAIN HALL</div><div class="ns-eyes">◉　　 ◉</div><div class="ns-caption">The hallway is quiet… for now.</div></div>
      <div class="ns-controls"><button class="secondary" id="ns-cam">Switch camera</button><button class="secondary" id="ns-left">Left door: OPEN</button><button class="secondary" id="ns-right">Right door: OPEN</button></div>
      <div class="ns-bottom"><label>Difficulty <select id="ns-difficulty"><option value="easy">Easy</option><option value="normal" selected>Normal</option><option value="nightmare">Nightmare</option></select></label><button class="primary" id="ns-start">Start / Restart night</button></div>
      <p class="game-controls">Use cameras to track the mascot. Close the correct door when it reaches your office. Every action uses power.</p>
    </div>`;
  const timeEl=document.getElementById('ns-time'), powerEl=document.getElementById('ns-power'), msg=document.getElementById('ns-message'), screen=document.getElementById('ns-screen');
  const camBtn=document.getElementById('ns-cam'), leftBtn=document.getElementById('ns-left'), rightBtn=document.getElementById('ns-right'), startBtn=document.getElementById('ns-start'), diff=document.getElementById('ns-difficulty');
  let timer=null, power=100, minute=0, camera=0, left=false, right=false, enemy=0, running=false, speed=1, enemyCount=1;
  const cams=['CAM 01 · MAIN HALL','CAM 02 · STORAGE','CAM 03 · SHOW STAGE','CAM 04 · EAST HALL'];
  function draw(){timeEl.textContent=minute>=60?'6:00 AM':`${String(12+(Math.floor(minute/10))%12)}:${String((minute%10)*6).padStart(2,'0')} ${minute<60?'AM':'AM'}`;powerEl.textContent=Math.max(0,Math.floor(power))+'%';leftBtn.textContent='Left door: '+(left?'CLOSED':'OPEN');rightBtn.textContent='Right door: '+(right?'CLOSED':'OPEN');screen.querySelector('.ns-static').textContent=cams[camera];screen.querySelector('.ns-caption').textContent=enemy>=3?'Something is right outside…':enemy===2?'Movement detected nearby.':enemy===1?'A shadow moved in the halls.':'The hallway is quiet… for now.';screen.querySelector('.ns-eyes').style.opacity=enemy?1:0.15;}
  function stop(win){running=false;clearInterval(timer);msg.textContent=win?'6 AM — YOU SURVIVED!':'POWER OUT / SHIFT OVER — Try again.';screen.querySelector('.ns-caption').textContent=win?'The morning shift has arrived.':'The office goes dark…';}
  function reset(){clearInterval(timer);power=100;minute=0;camera=0;left=false;right=false;enemy=0;running=true;const d=diff.value;speed=d==='easy'?0.7:d==='nightmare'?1.5:1;enemyCount=d==='easy'?1:d==='nightmare'?3:2;msg.textContent='Stay alert. Watch the cameras.';draw();timer=setInterval(()=>{minute+=1;power-=0.35+(left?0.55:0)+(right?0.55:0)+(camera!==0?0.2:0);if(minute%Math.max(3,Math.round(10/speed))===0&&enemy<3)enemy++;if(enemy>=3){if((enemyCount===1&&!left)||(enemyCount===2&&!right)||(enemyCount===3&&!left&&!right)){stop(false);return;}enemy=Math.max(0,enemy-2);power-=4;}if(power<=0){power=0;draw();stop(false);return;}if(minute>=60){draw();stop(true);return;}draw();},700);}
  camBtn.onclick=()=>{if(!running)return;camera=(camera+1)%cams.length;power-=1;draw();};
  leftBtn.onclick=()=>{if(!running)return;left=!left;power-=1;draw();};
  rightBtn.onclick=()=>{if(!running)return;right=!right;power-=1;draw();};
  startBtn.onclick=reset;
  cleanup=()=>clearInterval(timer);
  draw();
}
