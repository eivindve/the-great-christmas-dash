(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const W = 390, H = 844;
  let dpr = 1;
  let state = "menu";
  let lastTime = 0;
  let elapsed = 0;
  let distance = 0;
  let score = 0;
  let gifts = 0;
  let herd = 1;
  let biggestHerd = 1;
  let food = 12;
  let carrotsCollected = 0;
  let hasSleigh = false;
  let hasSanta = false;
  let speed = 210;
  let spawnTimer = 0;
  let sceneryTimer = 0;
  let shake = 0;
  let boostTime = 0;
  let invulnerable = 0;
  let starvationTimer = 7;
  let deliveryTimer = 0;
  let toastTimer = 0;
  let bestScore = Number(localStorage.getItem("gcd-best-score") || 0);
  let bestTime = Number(localStorage.getItem("gcd-best-time") || 0);
  let playerX = W / 2;
  let targetX = W / 2;
  let entities = [];
  let snow = [];
  let trees = [];
  let stars = [];
  let trail = [];
  let lastSpawnKind = "";
  let touchStart = null;

  const $ = id => document.getElementById(id);
  const screens = {
    start: $("start-screen"), over: $("gameover-screen"), pause: $("pause-screen")
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a,b) => a + Math.random() * (b-a);
  const formatTime = seconds => {
    const total = Math.floor(seconds);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener("resize", resize);
  resize();

  function pixelRect(x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function drawText(text,x,y,size,color="#fff",align="center") {
    ctx.save(); ctx.font = `bold ${size}px monospace`; ctx.textAlign=align;
    ctx.fillStyle="#092039"; ctx.fillText(text, x+2, y+3);
    ctx.fillStyle=color; ctx.fillText(text,x,y); ctx.restore();
  }

  function initWorld() {
    snow = Array.from({length:95}, () => ({x:rand(0,W), y:rand(0,H), s:rand(1,3), v:rand(18,80)}));
    stars = Array.from({length:65}, () => ({x:rand(0,W), y:rand(0,360), a:rand(.25,.9), p:rand(0,6)}));
    trees = [];
    for (let i=0;i<18;i++) trees.push({x:i%2===0?rand(5,85):rand(305,385), y:rand(-H,H), s:rand(.65,1.3), layer:Math.random()});
  }
  initWorld();

  function resetGame() {
    elapsed=0; distance=0; score=0; gifts=0; herd=1; biggestHerd=1;
    food=12; carrotsCollected=0; hasSleigh=false; hasSanta=false;
    speed=210; spawnTimer=.7; sceneryTimer=0; shake=0; boostTime=0; invulnerable=0;
    starvationTimer=7; deliveryTimer=0;
    playerX=W/2; targetX=W/2; entities=[]; trail=[];
    state="playing";
    screens.start.classList.add("hidden");
    screens.over.classList.add("hidden");
    screens.pause.classList.add("hidden");
    $("hud").classList.remove("hidden");
    $("pause-button").classList.remove("hidden");
    updateHud();
  }

  function phaseName() {
    if (gifts >= 5) return "DELIVER THE GIFTS";
    if (hasSanta) return "COLLECT PRESENTS";
    if (hasSleigh) return "FIND SANTA";
    if (herd >= 6) return "FIND THE SLEIGH";
    if (carrotsCollected >= 3) return "BUILD THE TEAM";
    return "FEED RUDOLPH";
  }
  function objectiveText() {
    if (gifts >= 5) return "The house is ahead! Deliver the presents!";
    if (hasSanta) return `Presents ${gifts}/5`;
    if (hasSleigh) return "Find Santa for the sleigh";
    if (herd >= 6) return "Find the rare sleigh";
    if (carrotsCollected >= 3) return `Reindeer ${herd}/6`;
    return `Carrots ${carrotsCollected}/3`;
  }
  function updateHud() {
    $("score").textContent=score.toLocaleString();
    $("herd").textContent=herd;
    $("gifts").textContent=gifts;
    $("food").textContent=Math.ceil(food);
    $("time").textContent=formatTime(elapsed);
    $("phase").textContent=phaseName();
    $("objective").textContent=objectiveText();
    $("food-fill").style.width=`${clamp(food/36,0,1)*100}%`;
    $("boost-fill").style.width=`${clamp(boostTime/5,0,1)*100}%`;
  }
  function showToast(message) {
    $("toast").textContent=message;
    $("toast").classList.add("show");
    toastTimer=1.25;
  }

  function spawnEntity() {
    const x=rand(40,350);
    const r=Math.random();
    let type;
    if (r < .19) type=Math.random()<.55?"tree":"snowman";
    else if (r < .50) type="carrot";
    else if (r < .60) type="bell";
    else if (r < .66) type="rocket";
    else if (carrotsCollected >= 3 && herd < 6 && r < .88) type="reindeer";
    else if (herd >= 6 && !hasSleigh && r < .73) type="sleigh";
    else if (hasSleigh && !hasSanta && r < .80) type="santa";
    else if (hasSanta && gifts < 5 && r < .86) type="gift";
    else type=Math.random()<.55?"carrot":"tree";
    entities.push({type,x,y:-45,phase:rand(0,6.28),taken:false});
  }

  function drawTree(x,y,s=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    pixelRect(-3,20,7,16,"#67432e");
    pixelRect(-17,10,35,8,"#0c493d"); pixelRect(-13,1,27,8,"#12624c");
    pixelRect(-9,-8,19,9,"#197657"); pixelRect(-5,-16,11,9,"#238763");
    pixelRect(-14,4,5,3,"#8de0cb"); pixelRect(7,-5,4,3,"#8de0cb");
    pixelRect(-2,-18,4,4,"#ffe38b");
    ctx.restore();
  }
  function drawSnowman(x,y,s=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    ctx.fillStyle="#dff8ff"; ctx.beginPath(); ctx.arc(0,9,12,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(0,-7,8,0,Math.PI*2); ctx.fill();
    pixelRect(-8,-18,16,4,"#263b59"); pixelRect(-5,-26,10,9,"#263b59");
    pixelRect(-2,-8,3,3,"#ff9c43"); pixelRect(-5,-11,2,2,"#172b43"); pixelRect(3,-11,2,2,"#172b43");
    pixelRect(-2,5,4,3,"#ff6874"); pixelRect(-2,14,4,3,"#314d65");
    ctx.strokeStyle="#79543a"; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(-19,-7); ctx.moveTo(10,0); ctx.lineTo(19,-7); ctx.stroke();
    ctx.restore();
  }
  function drawCarrot(x,y,s=1) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(.5); ctx.scale(s,s);
    pixelRect(-5,-13,10,5,"#46a96a"); pixelRect(-2,-18,4,7,"#7ed17b");
    ctx.fillStyle="#ff963f"; ctx.beginPath(); ctx.moveTo(-6,-9); ctx.lineTo(6,-9); ctx.lineTo(0,13); ctx.closePath(); ctx.fill();
    pixelRect(-3,-6,3,2,"#ffd07a"); pixelRect(1,0,3,2,"#ffd07a");
    ctx.restore();
  }
  function drawBell(x,y,s=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    pixelRect(-2,-13,4,5,"#ffe68b"); pixelRect(-9,-7,18,13,"#ffca43");
    pixelRect(-12,3,24,4,"#fff0a1"); pixelRect(-3,7,6,4,"#b96a28");
    pixelRect(-2,-4,4,4,"#fff5c4"); ctx.restore();
  }
  function drawGift(x,y,s=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    pixelRect(-12,-9,24,22,"#e84f61"); pixelRect(-3,-9,6,22,"#ffe27a");
    pixelRect(-13,-12,26,5,"#ff7880"); pixelRect(-3,-12,6,5,"#fff0a0");
    pixelRect(-10,-18,8,5,"#ffe27a"); pixelRect(2,-18,8,5,"#ffe27a");
    ctx.restore();
  }
  function drawRocket(x,y,s=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    ctx.rotate(-Math.PI/2);
    pixelRect(-5,-13,10,23,"#e8f6ff"); pixelRect(-4,-17,8,5,"#ff6574");
    pixelRect(-9,4,18,6,"#ff6875"); pixelRect(-3,-5,6,6,"#68c7ed");
    pixelRect(-3,10,6,9,"#ff9d45"); pixelRect(-2,16,4,8,"#ffe17a");
    ctx.restore();
  }
  function drawSleigh(x,y,s=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    pixelRect(-18,-5,36,12,"#a94143"); pixelRect(-14,-11,28,8,"#e45d58");
    pixelRect(-22,8,44,3,"#ffe08b"); pixelRect(-18,11,4,4,"#ffe08b"); pixelRect(14,11,4,4,"#ffe08b");
    pixelRect(-3,-12,6,9,"#ffe08b"); ctx.restore();
  }
  function drawSanta(x,y,s=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    pixelRect(-10,-13,20,22,"#d94c55"); pixelRect(-8,-22,16,11,"#ffe0c0");
    pixelRect(-11,-27,22,6,"#d94c55"); pixelRect(-5,-33,10,7,"#d94c55");
    pixelRect(-10,5,20,4,"#fff1d0"); pixelRect(-3,-15,6,3,"#fff");
    ctx.restore();
  }
  function drawReindeer(x,y,s=1,run=0,red=true,back=false) {
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
    const leg=Math.sin(run*12)*3;
    // legs and hooves
    pixelRect(-9,11+leg,5,13,"#75452f"); pixelRect(5,11-leg,5,13,"#75452f");
    pixelRect(-10,22+leg,6,3,"#302b36"); pixelRect(5,22-leg,6,3,"#302b36");
    // body
    pixelRect(-13,-1,26,18,"#a9673d"); pixelRect(-10,-5,20,6,"#c27a45");
    pixelRect(-6,1,12,11,"#e7b77a");
    // neck/head
    pixelRect(-8,-15,16,17,"#b87543"); pixelRect(-11,-24,22,13,"#c7834c");
    pixelRect(-13,-24,5,8,"#8a4b32"); pixelRect(8,-24,5,8,"#8a4b32");
    // antlers
    pixelRect(-10,-34,3,12,"#d5b37b"); pixelRect(-15,-36,3,7,"#d5b37b");
    pixelRect(-18,-40,7,3,"#d5b37b"); pixelRect(7,-34,3,12,"#d5b37b");
    pixelRect(12,-36,3,7,"#d5b37b"); pixelRect(11,-40,7,3,"#d5b37b");
    // face
    if (!back) {
      pixelRect(-6,-20,3,3,"#17253b"); pixelRect(4,-20,3,3,"#17253b");
      pixelRect(-3,-12,6,4,red?"#f04459":"#51303a");
    } else {
      pixelRect(-4,-18,8,4,"#9a5b3a");
    }
    // scarf
    pixelRect(-10,-7,20,4,"#e54f5d"); pixelRect(5,-4,4,8,"#e54f5d");
    ctx.restore();
  }

  function drawBackground(dt) {
    // Night-sky gradient.
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,"#08172f"); g.addColorStop(.48,"#153d5d"); g.addColorStop(1,"#b5e5ef");
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // Northern lights ribbons.
    ctx.save(); ctx.globalAlpha=.16 + Math.sin(elapsed*.55)*.045;
    for(let i=0;i<4;i++){
      ctx.beginPath(); ctx.moveTo(-30,130+i*25);
      for(let x=0;x<=W+40;x+=20) ctx.lineTo(x,110+i*28+Math.sin(x*.012+elapsed*.35+i)*22);
      ctx.lineTo(W+40,170+i*28); ctx.lineTo(-30,180+i*25); ctx.closePath();
      ctx.fillStyle=["#48d9b4","#73a8ff","#9c72e8","#69d8d2"][i]; ctx.fill();
    }
    ctx.restore();
    for(const st of stars){
      ctx.globalAlpha=st.a*(.7+.3*Math.sin(elapsed*1.8+st.p));
      pixelRect(st.x,st.y,2,2,"#d9f4ff");
    }
    ctx.globalAlpha=1;
    // Distant mountain ridge.
    ctx.fillStyle="#173957"; ctx.beginPath(); ctx.moveTo(0,340);
    for(let x=0;x<=W;x+=30) ctx.lineTo(x,300+Math.sin(x*.035)*28+Math.sin(x*.09)*12);
    ctx.lineTo(W,490);ctx.lineTo(0,490);ctx.closePath();ctx.fill();
    // Snowy hills.
    ctx.fillStyle="#d9f2f2";ctx.beginPath();ctx.moveTo(0,400);
    for(let x=0;x<=W;x+=24)ctx.lineTo(x,385+Math.sin(x*.025+elapsed*.12)*20);
    ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
    // Scrolling trees on the sides.
    for(const t of trees){
      const yy=((t.y+elapsed*speed*(.18+t.layer*.22))%(H+100))-45;
      drawTree(t.x,yy,t.s);
    }
    // Snowflakes.
    for(const fl of snow){
      fl.y += (fl.v + speed*.12)*dt;
      fl.x += Math.sin(elapsed+fl.y*.02)*8*dt;
      if(fl.y>H){fl.y=-5;fl.x=rand(0,W);}
      pixelRect(fl.x,fl.y,fl.s,fl.s,"#ffffff");
    }
    // Road / running track.
    ctx.fillStyle="#effbfa";ctx.beginPath();ctx.moveTo(82,390);ctx.lineTo(308,390);ctx.lineTo(420,H);ctx.lineTo(-30,H);ctx.closePath();ctx.fill();
    ctx.fillStyle="#d2e9e8";ctx.beginPath();ctx.moveTo(92,390);ctx.lineTo(298,390);ctx.lineTo(390,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
    // Soft pixel road streaks.
    const offset=(elapsed*speed*.65)%100;
    for(let i=0;i<8;i++){
      const y=420+((i*100+offset)%440);
      const width=3+(y-420)*.025;
      pixelRect(W/2-width/2,y,width,8,"#c0dcde");
    }
  }

  function drawEntity(e) {
    const bob=Math.sin(elapsed*5+e.phase)*3;
    const y=e.y+bob;
    switch(e.type){
      case "carrot": drawCarrot(e.x,y,.9); break;
      case "reindeer": drawReindeer(e.x,y,.62,elapsed,false,false); break;
      case "tree": drawTree(e.x,y,1.0); break;
      case "snowman": drawSnowman(e.x,y,1.0); break;
      case "bell": drawBell(e.x,y,1.0); break;
      case "rocket": drawRocket(e.x,y,1.0); break;
      case "sleigh": drawSleigh(e.x,y,1.1); break;
      case "santa": drawSanta(e.x,y,1.0); break;
      case "gift": drawGift(e.x,y,1.0); break;
    }
    if(["carrot","reindeer","bell","rocket","sleigh","santa","gift"].includes(e.type)){
      ctx.globalAlpha=.18;ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(e.x,y+18,13,4,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    }
  }

  function collectEntity(e) {
    e.taken=true;
    switch(e.type){
      case "carrot":
        carrotsCollected++;
        food=Math.min(36,food+12);
        starvationTimer=7;
        score+=35;
        showToast("CARROTS! FOOD +12");
        break;
      case "reindeer":
        if(herd<6){
          herd++; biggestHerd=Math.max(biggestHerd,herd); score+=100;
          showToast(`A NEW FRIEND! ${herd}/6`);
        }
        break;
      case "bell":
        score+=150; showToast("JINGLE BONUS +150");
        break;
      case "rocket":
        boostTime=5; score+=75; showToast("BOOST SHIELD! HAZARDS CAN'T HURT");
        break;
      case "sleigh":
        hasSleigh=true; score+=250; showToast("SLEIGH FOUND! FIND SANTA!");
        break;
      case "santa":
        hasSanta=true; score+=500; showToast("SANTA IS ON BOARD!");
        break;
      case "gift":
        gifts++; score+=300; showToast(`PRESENT ${gifts}/5`);
        if(gifts>=5)startDelivery();
        break;
      case "tree":
      case "snowman":
        if(invulnerable<=0 && boostTime<=0){
          herd=Math.max(0,herd-1);
          shake=12; invulnerable=1.0;
          showToast(e.type==="tree" ? "TREE CRASH! -1 REINDEER" : "SNOWMAN! -1 REINDEER");
          if(herd<=0) endGame();
        }
        break;
    }
    updateHud();
  }

  function update(dt) {
    if(state!=="playing")return;
    elapsed+=dt;
    distance+=speed*dt/28;
    speed=Math.min(440,205+elapsed*2.1);
    if(boostTime>0)boostTime=Math.max(0,boostTime-dt);
    if(invulnerable>0)invulnerable-=dt;
    const previousFood=food;
    if(boostTime<=0)food=Math.max(0,food-(.2+herd*.28)*dt);
    if(food<=0 && previousFood>0)showToast("FOOD EMPTY! FIND CARROTS!");
    if(food<=0){
      starvationTimer-=dt;
      if(starvationTimer<=0){
        herd=Math.max(0,herd-1);
        starvationTimer=7;
        showToast("OUT OF FOOD! -1 REINDEER");
        if(herd<=0)endGame();
      }
    }else starvationTimer=7;
    if(state!=="playing")return;
    if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("show");}
    if(shake>0)shake=Math.max(0,shake-35*dt);
    playerX += (targetX-playerX)*Math.min(1,dt*8);
    playerX=clamp(playerX,30,360);
    spawnTimer-=dt;
    if(spawnTimer<=0){spawnEntity();spawnTimer=Math.max(.42,rand(.88,1.12)-elapsed*.0035);}
    for(const e of entities){
      e.y+=speed*dt;
      const dx=Math.abs(e.x-playerX);
      const dy=Math.abs(e.y-680);
      if(!e.taken && dx<27 && dy<31) collectEntity(e);
      if(state!=="playing")break;
    }
    entities=entities.filter(e=>e.y<H+60&&!e.taken);
    for(let i=0;i<herd;i++){
      const t=i+1;
      trail[i] = trail[i] || {x:playerX,y:730+t*12};
      trail[i].x += ((playerX + Math.sin(elapsed*2+i*1.7)*Math.min(52,herd*3) - (i%2?13:-13))-trail[i].x)*dt*3;
      trail[i].y += ((704 + Math.floor(i/2)*19 + (i%2)*8)-trail[i].y)*dt*4;
    }
    if(elapsed%0.18<dt)score+=1;
    updateHud();
  }

  function updateDelivery(dt) {
    deliveryTimer+=dt;
    elapsed+=dt;
    if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("show");}
    if(deliveryTimer>=3.2)endGame(true);
  }

  function drawGame(dt=0) {
    ctx.save();
    if(shake>0)ctx.translate(rand(-shake,shake),rand(-shake/2,shake/2));
    drawBackground(dt);
    if(state==="delivering"){
      drawDeliveryScene();
      ctx.restore();
      return;
    }
    // Draw entities from far to near.
    entities.slice().sort((a,b)=>a.y-b.y).forEach(drawEntity);
    // Reindeer herd trails behind Rudolph.
    for(let i=Math.min(herd-1,22);i>=0;i--){
      const p=trail[i] || {x:playerX,y:720+i*10};
      if(i===0)continue;
      const blink=invulnerable>0 && Math.floor(elapsed*12)%2===0;
      if(!blink)drawReindeer(p.x,p.y,Math.max(.43,.72-i*.012),elapsed+i*.18,false,true);
    }
    const blink=invulnerable>0 && Math.floor(elapsed*12)%2===0;
    if(!blink)drawReindeer(playerX,674,1.28,elapsed,true,false);
    // Speed lines while boosting.
    if(boostTime>0){
      ctx.globalAlpha=.55;
      for(let i=0;i<13;i++){
        const x=rand(0,W),y=rand(180,H);
        pixelRect(x,y,2,rand(15,45),"#fff3b0");
      }
      ctx.globalAlpha=1;
      drawText("BOOST!",W/2,590,15,"#ffe27a");
    }
    // Ground sparkle.
    ctx.globalAlpha=.28;
    for(let i=0;i<10;i++)pixelRect((i*47+elapsed*42)%W,760+(i%3)*19,3,3,"#fff");
    ctx.globalAlpha=1;
    ctx.restore();
  }

  function drawDeliveryScene() {
    ctx.fillStyle="#06172b88";ctx.fillRect(0,0,W,H);
    pixelRect(85,456,220,175,"#d9e9e4");
    pixelRect(68,448,254,18,"#fff7dc");
    ctx.fillStyle="#9b4b46";ctx.beginPath();ctx.moveTo(68,450);ctx.lineTo(195,350);ctx.lineTo(322,450);ctx.closePath();ctx.fill();
    pixelRect(226,365,38,78,"#733d39");
    pixelRect(231,357,28,10,"#d5d7cf");
    pixelRect(112,487,45,52,"#6bb6d3");pixelRect(117,492,35,42,"#bdefff");
    pixelRect(235,520,45,111,"#70483d");
    pixelRect(105,631,180,9,"#fff7dc");
    const climb=Math.min(deliveryTimer,2.4);
    drawSanta(245,413-climb*18,.8);
    drawText("SANTA IS DELIVERING!",W/2,690,14,"#ffe27a");
  }

  function startDelivery() {
    if(state!=="playing")return;
    state="delivering";
    entities=[];
    deliveryTimer=0;
    $("hud").classList.add("hidden");
    $("pause-button").classList.add("hidden");
    showToast("THE HOUSE IS HERE!");
  }

  function endGame(won=false) {
    if(state!=="playing" && state!=="delivering")return;
    state="over";
    $("hud").classList.add("hidden");$("pause-button").classList.add("hidden");
    const newRecord=won && (!bestTime || elapsed<bestTime);
    if(newRecord){bestTime=elapsed;localStorage.setItem("gcd-best-time",String(bestTime));}
    if(score>bestScore){bestScore=score;localStorage.setItem("gcd-best-score",String(bestScore));}
    $("result-title").textContent=won?"DELIVERY COMPLETE!":"RUN OVER";
    $("final-score").textContent=score.toLocaleString();
    $("final-gifts").textContent=gifts;
    $("final-herd").textContent=biggestHerd;
    $("final-time").textContent=formatTime(elapsed);
    $("final-message").textContent=won?"Santa delivered all five presents down the chimney!":herd<=0?"The herd needs a warm cocoa break.":"The North Pole says: nice running!";
    $("record-message").textContent=newRecord?"★ NEW BEST DELIVERY TIME! ★":won && bestTime?`BEST TIME: ${formatTime(bestTime)}`:`BEST SCORE: ${bestScore.toLocaleString()}`;
    screens.over.classList.remove("hidden");
  }

  function pauseGame() {
    if(state!=="playing")return;
    state="paused";screens.pause.classList.remove("hidden");$("pause-button").classList.add("hidden");
  }
  function resumeGame() {
    if(state!=="paused")return;
    state="playing";screens.pause.classList.add("hidden");$("pause-button").classList.remove("hidden");lastTime=performance.now();
  }

  function setTargetFromClient(clientX) {
    const rect=canvas.getBoundingClientRect();
    targetX=clamp((clientX-rect.left)/rect.width*W,30,360);
  }
  canvas.addEventListener("pointerdown",e=>{if(state==="playing"){touchStart={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);}});
  canvas.addEventListener("pointermove",e=>{
    if(state!=="playing"||!touchStart)return;
    const dx=e.clientX-touchStart.x;
    if(Math.abs(dx)>2){setTargetFromClient(e.clientX);touchStart={x:e.clientX,y:e.clientY};}
  });
  canvas.addEventListener("pointerup",e=>{if(state==="playing"){setTargetFromClient(e.clientX);}touchStart=null;});
  canvas.addEventListener("pointercancel",()=>touchStart=null);
  window.addEventListener("keydown",e=>{
    if(state!=="playing")return;
    if(e.key==="ArrowLeft"||e.key==="a")targetX=clamp(targetX-55,30,360);
    if(e.key==="ArrowRight"||e.key==="d")targetX=clamp(targetX+55,30,360);
  });

  $("start-button").addEventListener("click",resetGame);
  $("restart-button").addEventListener("click",resetGame);
  $("home-button").addEventListener("click",()=>{
    state="menu";screens.over.classList.add("hidden");screens.start.classList.remove("hidden");
  });
  $("pause-button").addEventListener("click",pauseGame);
  $("resume-button").addEventListener("click",resumeGame);
  $("quit-button").addEventListener("click",endGame);

  function frame(now) {
    const dt=Math.min(.04,(now-lastTime)/1000||0);
    lastTime=now;
    if(state==="playing")update(dt);
    else if(state==="delivering")updateDelivery(dt);
    drawGame(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Initial canvas preview behind the title screen.
  updateHud();
})();
