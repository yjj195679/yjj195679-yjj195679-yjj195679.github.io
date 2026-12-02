"use strict";

const tiers = [
  { code:"N", label:"常见", color:"#9fb2c7", shards:1 },
  { code:"R", label:"罕见", color:"#89d5bf", shards:2 },
  { code:"SR", label:"珍稀", color:"#a7b9ff", shards:4 },
  { code:"SSR", label:"史诗", color:"#e0aeeb", shards:8 },
  { code:"UR", label:"传奇", color:"#f6ca79", shards:15 }
];

const fields = {
  "科学":{ symbol:"✳", traits:[2,0], hue:205 },
  "艺术":{ symbol:"❋", traits:[3,2], hue:295 },
  "远行":{ symbol:"✦", traits:[0,1], hue:172 },
  "典籍":{ symbol:"✧", traits:[2,3], hue:46 },
  "工艺":{ symbol:"❖", traits:[0,3], hue:24 }
};

const historical = [
  ["庞贝","约 150 年","天文学家","科学",0,"其天文著作保存了古希腊天文学的一部分观测与计算方法。","托勒密"],
  ["研香","11 世纪","活字匠","工艺",0,"制作胶泥活字，排版时可重复使用单字。","毕昇"],
  ["列传","前 2 至前 1 世纪","史学家","典籍",1,"以纪传体撰写《史记》，记述从上古传说至汉武帝时期的历史。","司马迁"],
  ["出塞","前 2 世纪","使者","远行",1,"两次奉命出使西域，促进了汉朝与中亚的交流。","张骞"],
  ["田园","4 至 5 世纪","诗人","艺术",1,"以田园诗与散文著称，留下《归去来兮辞》。","陶渊明"],
  ["梦溪","11 世纪","学者","科学",2,"在《梦溪笔谈》中记录磁偏角、活字印刷与多种自然现象。","沈括"],
  ["算经","3 世纪","数学家","科学",2,"为《九章算术》作注，以逐步细分圆内接多边形的方法计算圆周率。","刘徽"],
  ["远洋","15 世纪","航海家","远行",2,"率船队多次航行于印度洋及其周边海域。","郑和"],
  ["印刷","15 世纪","印刷工匠","工艺",2,"在欧洲发展以金属活字为基础的机械印刷工艺。","约翰内斯·古腾堡"],
  ["山水","11 至 12 世纪","画家","艺术",2,"以长卷《千里江山图》为人所知。","王希孟"],
  ["小楼","16 至 17 世纪","戏剧家","艺术",3,"创作《牡丹亭》，是明代重要的戏曲作家。","汤显祖"],
  ["日心","16 至 17 世纪","天文学家","科学",3,"以椭圆轨道等定律描述行星运动。","约翰内斯·开普勒"],
  ["声部","18 至 19 世纪","作曲家","艺术",3,"创作九部交响曲，以及大量钢琴奏鸣曲与室内乐。","路德维希·范·贝多芬"],
  ["织机","19 世纪","发明家","工艺",3,"以可用打孔卡控制织造图案的提花织机闻名。","约瑟夫·雅卡尔"],
  ["海图","18 世纪","航海家","远行",3,"指挥三次太平洋考察航行，船队绘制了大量海图。","詹姆斯·库克"],
  ["笔记","19 世纪","数学家","典籍",3,"为分析机文献撰写长篇注释，其中包含计算伯努利数的步骤。","艾达·洛夫莱斯"],
  ["罗盘","13 至 14 世纪","旅行家","远行",3,"游历北非、西亚、南亚等地区，其见闻结集为旅行记。","伊本·白图泰"],
  ["色谱","17 至 18 世纪","物理学家","科学",4,"研究光的性质、运动定律及万有引力。","艾萨克·牛顿"],
  ["镭光","19 至 20 世纪","物理化学家","科学",4,"研究放射性，与合作者发现钋和镭。","玛丽·居里"],
  ["几何","前 4 至前 3 世纪","数学家","典籍",4,"《几何原本》系统组织了几何与数论知识。","欧几里得"],
  ["轨道","20 世纪","航天员","远行",4,"搭乘东方一号进入地球轨道，成为首位进入太空的人。","尤里·加加林"],
  ["素描","15 至 16 世纪","艺术家","艺术",4,"创作《蒙娜丽莎》，并在笔记中留下解剖与机械研究。","列奥纳多·达·芬奇"],
  ["译经","7 世纪","译经家","典籍",3,"赴印度求学，回到长安后主持翻译多部佛教典籍。","玄奘"],
  ["引擎","18 至 19 世纪","工程师","工艺",4,"通过独立冷凝器等改进提升蒸汽机的燃料效率。","詹姆斯·瓦特"],
  ["石碑","8 世纪","书法家","艺术",2,"唐代书法家，楷书和行书均有传世作品。","颜真卿"]
];

const eras = [
  { period:"前 6 世纪", jobs:["观象历官","陶器绘师","山道信使","竹简抄录员","青铜铸匠"], places:["河谷聚落","临海小城","石墙城邦","高原驿站","山麓工坊"] },
  { period:"9 世纪", jobs:["历法学徒","壁画修补师","渡口领航员","书院藏书员","木构匠人"], places:["河岸书院","南方港口","丘陵古道","边塞市集","绿洲驿馆"] },
  { period:"14 世纪", jobs:["药圃观察员","剧团乐师","商道测绘员","古籍校勘员","窑炉技师"], places:["灯火长街","山城行馆","运河渡口","北方草原","内陆书坊"] },
  { period:"18 世纪", jobs:["植物标本师","铜版画师","帆船测量员","图书管理员","钟表修造师"], places:["河口港口","林间学舍","雪线小镇","石板码头","东岸街巷"] },
  { period:"21 世纪", jobs:["生态调查员","声音采集师","极地向导","档案修复员","仪器工程师"], places:["高山台站","岛屿资料馆","荒漠实验站","近海浮标站","城市工坊"] }
];

const surnames = ["林","周","沈","陆","苏","顾","唐","安","许","季"];
const given = ["寄川","听雪","书远","知微","初禾","照野","青岚","遇白","石鸣","木遥","寻光","闻舟","望岳","见山","时雨","松原","望海","岫然","怀素","鸣沙","临水","远声","含章","渡星","弦秋"];
const areas = Object.keys(fields);
const travels = [
  "在旅途中收集手艺人的见闻，将口述记忆交给下一代。",
  "喜欢在夜深时记录窗外的微光，靠一份细致的笔记保存日常。",
  "离开故乡后重访旧地，把沿途的变化标在自己的手绘地图上。",
  "与同伴互换技艺，将所学传给来访的年轻旅人。",
  "常在陌生城镇助人修补工具，也为沿途的居民留下图样。"
];

const cards = historical.map(([,period,job,field,tier,bio,name],i) => ({
  id:`h${i+1}`, name, period, job, field, tier, bio, historical:true
}));

for (let e=0;e<eras.length;e++){
  const era=eras[e];
  for (let f=0;f<areas.length;f++){
    for (let n=0;n<8;n++){
      const index=e*40+f*8+n;
      const tier=[0,0,0,1,1,2,3,4][(n+e+f)%8];
      const name=surnames[Math.floor(index/given.length)]+given[index%given.length];
      cards.push({id:`t${index+1}`,name,period:era.period,job:era.jobs[f],field:areas[f],tier,
        bio:`来自${era.places[(n+f)%5]}的${era.jobs[f]}。${travels[(e+n)%5]}`,historical:false});
    }
  }
}

const byId = new Map(cards.map(card=>[card.id,card]));
const pools = tiers.map((_,index)=>cards.filter(card=>card.tier===index));
const historicPools = pools.map(pool=>pool.filter(card=>card.historical));
const packTypes = {
  base:{label:"标准档案包",cost:0,description:"每包含 5 张卡，所有稀有度都有机会出现。",weights:[60,27,11,1.8,.2]},
  history:{label:"史册档案包",cost:30,description:"每包含 5 张历史人物卡。",weights:[39,33,21,6,1],historical:true},
  rare:{label:"高阶档案包",cost:55,description:"每张至少为 R，每包至少 1 张 SSR。",weights:[0,47,39,12,2],guarantee:3},
  legend:{label:"传奇档案包",cost:100,description:"每包含 5 张卡，至少 1 张 UR。",weights:[21,28,30,17,4],guarantee:4},
  allLegend:{label:"全传奇档案包",cost:0,description:"每包 5 张皆为 UR，仅自由模式可用。",weights:[0,0,0,0,1],freeOnly:true}
};

const storage = "true-path-m:star-archive:v1";
const $ = id=>document.getElementById(id);
const format = amount=>amount.toLocaleString("zh-CN");
const safeCount = value=>Number.isSafeInteger(value)&&value>=0?value:0;
const blank = ()=>({packs:0,shards:0,pity:0,collection:{},favorites:[],claimed:[]});

function read(key){
  try{return JSON.parse(localStorage.getItem(key));}catch{return null;}
}

function hydrate(raw){
  if (!raw || typeof raw!=="object") return blank();
  const collection=Object.fromEntries(Object.entries(raw.collection||{}).filter(([id,count])=>byId.has(id)&&safeCount(count)>0));
  const useArray=name=>Array.isArray(raw[name])?raw[name]:[];
  return {
    packs:safeCount(raw.packs),shards:safeCount(raw.shards),pity:Math.min(safeCount(raw.pity),19),collection,
    favorites:[...new Set(useArray("favorites").filter(id=>collection[id]))],
    claimed:useArray("claimed").filter(id=>typeof id==="string")
  };
}

const saved=read(storage);
const saves={free:hydrate(saved?.free),classic:hydrate(saved?.classic)};
let mode=saved?.mode==="classic"?"classic":"free";
let activeView="open";
let currentPack="base";
let results=[];
let allResults=false;
let filterTier="";
let favoritesOnly=false;
let collectionLimit=30;
let detailId;
let toastTimer;
let saveFailed=false;
const data=()=>saves[mode];

function save(){
  try{
    localStorage.setItem(storage,JSON.stringify({...saves,mode}));
  }catch{
    if (!saveFailed) notify("当前浏览器无法保存，关闭页面前进度只保留在本次会话。");
    saveFailed=true;
  }
}

function metrics(){
  const entries=Object.entries(data().collection);
  const legend=entries.reduce((total,[id,count])=>total+(byId.get(id).tier===4?count:0),0);
  return {unique:entries.length,legend,packs:data().packs,shards:data().shards};
}

function notify(message){
  $("toast").textContent=message;
  $("toast").hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$("toast").hidden=true,2800);
}

function hash(text){
  return [...text].reduce((state,char)=>Math.imul(state^char.codePointAt(0),16777619),2166136261)>>>0;
}

function seeded(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

function canvasContext(canvas,width,height){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(width*dpr));
  canvas.height=Math.max(1,Math.round(height*dpr));
  const ctx=canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(dpr,dpr);
  return ctx;
}

function drawSky(){
  const canvas=$("sky");
  const {width,height}=canvas.getBoundingClientRect();
  if(!width || !height)return;
  const ctx=canvasContext(canvas,width,height);
  if (!ctx) return;
  const random=seeded(172955);
  const cx=width*.77, cy=height*.48;
  for(let i=0;i<125;i++){
    const px=random()*width, py=random()*height, r=.45+random()*1.1;
    ctx.beginPath();
    ctx.arc(px,py,r,0,Math.PI*2);
    ctx.fillStyle=`rgba(242,218,175,${.07+random()*.42})`;
    ctx.fill();
  }
  ctx.save();
  ctx.translate(cx,cy);
  ctx.rotate(-.42);
  ctx.strokeStyle="#e7c68826";
  for(let i=1;i<=5;i++){
    ctx.beginPath();
    ctx.ellipse(0,0,38+i*41,29+i*20,0,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEmblem(canvas,card){
  const {width,height}=canvas.getBoundingClientRect();
  if(!width || !height)return;
  const ctx=canvasContext(canvas,width,height);
  if (!ctx) return;
  const random=seeded(hash(card.id));
  const x=width/2,y=height/2;
  const max=Math.min(width,height)*.43;
  const color=tiers[card.tier].color;
  const field=fields[card.field];
  const glow=ctx.createRadialGradient(x,y,0,x,y,max*1.1);
  glow.addColorStop(0,`hsla(${field.hue},80%,60%,.31)`);
  glow.addColorStop(1,`hsla(${field.hue},80%,60%,0)`);
  ctx.fillStyle=glow;
  ctx.fillRect(0,0,width,height);
  ctx.strokeStyle=color;
  ctx.lineWidth=.8;
  [1,.8].forEach(scale=>{
    ctx.globalAlpha=.42;
    ctx.beginPath();
    ctx.arc(x,y,max*scale,0,Math.PI*2);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.globalAlpha=.74;
  const count=card.tier+5;
  const nodes=Array.from({length:count},(_,index)=>{
    const angle=(index+random()*.48)*Math.PI*2/count;
    const radius=max*(.46+random()*.4);
    return [x+Math.cos(angle)*radius,y+Math.sin(angle)*radius];
  });
  nodes.forEach(([nx,ny],i)=>{
    const [otherX,otherY]=nodes[(i+2)%count];
    ctx.moveTo(nx,ny);
    ctx.lineTo(otherX,otherY);
  });
  ctx.stroke();
  ctx.globalAlpha=1;
  ctx.fillStyle=color;
  nodes.forEach(([nx,ny])=>{
    ctx.beginPath();
    ctx.arc(nx,ny,1.6,0,Math.PI*2);
    ctx.fill();
  });
  ctx.font=`${max*.61}px Georgia,serif`;
  ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.fillStyle="#f5ead2";
  ctx.fillText(field.symbol,x,y+1);
}

function attributesFor(card){
  const random=seeded(hash(card.id+"stats"));
  const base=27+card.tier*10;
  return ["体能","毅力","学识","创意"].map((label,index)=>{
    const bonus=fields[card.field].traits.includes(index)?14:0;
    return {label,value:Math.min(100,base+Math.floor(random()*21)+bonus)};
  });
}

function weightedIndex(weights){
  let roll=Math.random()*weights.reduce((sum,weight)=>sum+weight,0);
  return weights.findIndex(weight=>(roll-=weight)<0);
}

function drawPack(type){
  const pack=packTypes[type];
  const current=data();
  const guaranteed=Math.max(pack.guarantee??0,mode==="classic"&&current.pity>=19?4:0);
  const drawn=Array.from({length:5},(_,index)=>{
    const tier=index===4&&guaranteed?guaranteed:weightedIndex(pack.weights);
    const pool=(pack.historical?historicPools:pools)[tier];
    const card=pool[Math.floor(Math.random()*pool.length)];
    const fresh=!current.collection[card.id];
    current.collection[card.id]=(current.collection[card.id]||0)+1;
    if(!fresh)current.shards+=tiers[tier].shards;
    return {card,fresh,revealed:false};
  });
  current.packs++;
  current.shards+=8;
  current.pity=drawn.some(({card})=>card.tier===4)?0:Math.min(current.pity+1,19);
  return drawn;
}

function openPacks(count){
  const pack=packTypes[currentPack];
  const cost=mode==="free"?0:pack.cost*count;
  if((pack.freeOnly&&mode!=="free")||data().shards<cost)return;
  data().shards-=cost;
  results=Array.from({length:count},()=>drawPack(currentPack)).flat();
  allResults=false;
  save();
  renderOpen();
  $("result-title").focus({preventScroll:true});
  $("results").scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
}

const milestones=[
  {id:"first",label:"首次归档",metric:"packs",goal:1,reward:20,description:"开启第 1 包档案"},
  {id:"ten",label:"不眠观测",metric:"packs",goal:10,reward:45,description:"累计开启 10 包档案"},
  {id:"fifty",label:"常驻观测员",metric:"packs",goal:50,reward:100,description:"累计开启 50 包档案"},
  {id:"catalog",label:"第一座书架",metric:"unique",goal:25,reward:40,description:"收藏 25 张不同的卡牌"},
  {id:"library",label:"百卷档案",metric:"unique",goal:100,reward:120,description:"收藏 100 张不同的卡牌"},
  {id:"complete",label:"星图归档",metric:"unique",goal:cards.length,reward:225,description:"收齐全卡池"},
  {id:"ur",label:"一束金光",metric:"legend",goal:1,reward:50,description:"获得第 1 张 UR"},
  {id:"ur10",label:"传奇观测",metric:"legend",goal:10,reward:150,description:"累计获得 10 张 UR"}
];

function renderStats(){
  const {packs,unique,legend,shards}=metrics();
  $("total-packs").textContent=format(packs);
  $("total-unique").textContent=format(unique);
  $("total-legend").textContent=format(legend);
  $("total-credit").textContent=format(shards);
}

function refreshPack(){
  const pack=packTypes[currentPack];
  const cost=mode==="free"?0:pack.cost;
  $("open-pack").disabled=data().shards<cost;
  $("open-many").disabled=data().shards<cost*10;
  const price=cost?` · ${cost} 星砂／包`:" · 免费";
  $("pack-note").textContent=pack.description+price+
    (mode==="classic"?` · UR 保底 ${data().pity}/20`:"");
}

function renderOpen(){
  const select=$("pack");
  select.replaceChildren();
  for(const [key,pack] of Object.entries(packTypes)){
    if(pack.freeOnly&&mode!=="free")continue;
    select.add(new Option(pack.label,key));
  }
  select.value=currentPack;
  refreshPack();
  renderStats();
  renderResults();
}

function cardButton(card,subtitle,action,animated=false){
  const button=document.createElement("button");
  button.type="button";
  button.className=`card r${card.tier}${animated?" result-card":""}`;
  button.setAttribute("aria-label",`${tiers[card.tier].code} ${card.name}，查看卡牌`);
  button.innerHTML='<span class="card-top"><span></span><span></span></span><canvas class="emblem" aria-hidden="true"></canvas><span class="card-bottom"><span class="card-name"></span><span class="card-meta"></span></span>';
  button.querySelector(".card-top span").textContent=tiers[card.tier].code;
  button.querySelector(".card-top span+span").textContent=card.historical?"史实":"虚构";
  button.querySelector(".card-name").textContent=card.name;
  button.querySelector(".card-meta").textContent=subtitle;
  button.addEventListener("click",action);
  return button;
}

function renderResults(){
  $("results").hidden=!results.length;
  if(!results.length)return;
  const grid=$("result-grid");
  const limit=allResults?results.length:Math.min(10,results.length);
  const revealed=results.filter(result=>result.revealed).length;
  $("result-count").textContent=`共 ${results.length} 张 · 已翻开 ${revealed} 张 · 显示 ${limit} 张`;
  $("reveal-all").disabled=revealed===results.length;
  $("browse-result").hidden=results.length<=10;
  $("browse-result").textContent=allResults?"收起部分结果":"浏览全部";
  grid.replaceChildren();
  if($("view-open").hidden)return;
  const canvases=[];
  results.slice(0,limit).forEach((result,index)=>{
    if(result.revealed){
      const {card,fresh}=result;
      const subtitle=`${card.job} · ${fresh?"新卡":"重复"}`;
      const button=cardButton(card,subtitle,()=>openDetail(card),true);
      grid.append(button);
      canvases.push([button.querySelector("canvas"),card]);
      return;
    }
    const back=document.createElement("button");
    back.type="button";
    back.className="card back";
    back.setAttribute("aria-label",`翻开第 ${index+1} 张卡`);
    back.innerHTML='<span class="mark" aria-hidden="true">✧</span><span>翻开卡牌</span>';
    back.addEventListener("click",()=>{
      result.revealed=true;
      renderResults();
      grid.children[index].focus({preventScroll:true});
    });
    grid.append(back);
  });
  canvases.forEach(([canvas,card])=>drawEmblem(canvas,card));
}

function renderCollection(){
  const {unique}=metrics();
  $("collection-count").textContent=`已归档 ${format(unique)} / ${cards.length} 张`;
  $("unlock-all").hidden=mode!=="free";
  $("unlock-all").disabled=unique===cards.length;
  const query=$("search").value.trim().toLowerCase();
  const own=data().collection;
  const favorites=new Set(data().favorites);
  const filtered=cards.filter(card=>
    own[card.id]&&(filterTier===""||card.tier===Number(filterTier))&&
    (!favoritesOnly||favorites.has(card.id))&&
    `${card.name} ${card.period} ${card.job} ${card.field} ${tiers[card.tier].code}`.toLowerCase().includes(query)
  ).sort((a,b)=>b.tier-a.tier||Number(b.historical)-Number(a.historical)||a.name.localeCompare(b.name,"zh-CN"));
  const grid=$("collection-grid");
  grid.replaceChildren();
  $("empty").hidden=filtered.length>0;
  $("empty").textContent=unique?"没有符合筛选条件的卡牌。":"图鉴还是空的。先开一包，或在自由模式解锁卡池。";
  const canvases=[];
  filtered.slice(0,collectionLimit).forEach(card=>{
    const subtitle=`${card.job} · ×${format(own[card.id])}${favorites.has(card.id)?" · ★":""}`;
    const button=cardButton(card,subtitle,()=>openDetail(card));
    grid.append(button);
    canvases.push([button.querySelector("canvas"),card]);
  });
  canvases.forEach(([canvas,card])=>drawEmblem(canvas,card));
  $("more").hidden=filtered.length<=collectionLimit;
}

function renderMilestones(){
  const current=metrics();
  const list=$("milestone-list");
  list.replaceChildren();
  const achieved=milestones.filter(item=>current[item.metric]>=item.goal).length;
  $("milestone-count").textContent=`已达成 ${achieved} / ${milestones.length} 项`;
  milestones.forEach(item=>{
    const value=current[item.metric];
    const claimed=data().claimed.includes(item.id);
    const row=document.createElement("article");
    row.className="milestone";
    row.innerHTML='<div><h3></h3><p></p><progress></progress></div>';
    row.querySelector("h3").textContent=item.label;
    row.querySelector("p").textContent=`${item.description} · ${format(Math.min(value,item.goal))}/${format(item.goal)}`;
    const progress=row.querySelector("progress");
    progress.max=item.goal;
    progress.value=value;
    progress.setAttribute("aria-label",item.label);
    if(claimed){
      const status=document.createElement("small");
      status.textContent="已领取";
      row.append(status);
    }else{
      const button=document.createElement("button");
      button.type="button";
      button.className="button";
      button.textContent=value>=item.goal?`领取 ${item.reward} 星砂`:`奖励 ${item.reward} 星砂`;
      button.disabled=value<item.goal;
      button.addEventListener("click",()=>{
        data().claimed.push(item.id);
        data().shards+=item.reward;
        save();
        renderMilestones();
        notify(`已领取 ${item.reward} 星砂`);
      });
      row.append(button);
    }
    list.append(row);
  });
}

function renderMarket(){
  const grid=$("offer-grid");
  grid.replaceChildren();
  const free=mode==="free";
  $("market-note").textContent=free?"自由模式下所有档案包免费。":`可用星砂 ${format(data().shards)}。开包、重复卡与成就会提供星砂。`;
  Object.entries(packTypes).filter(([key,pack])=>key!=="base"&&(!pack.freeOnly||free)).forEach(([key,pack])=>{
    const article=document.createElement("article");
    article.className="offer";
    article.innerHTML='<h3></h3><p></p><div class="cost"></div><button type="button" class="button">选择此包</button>';
    article.querySelector("h3").textContent=pack.label;
    article.querySelector("p").textContent=pack.description;
    article.querySelector(".cost").textContent=free?"免费":`${pack.cost} 星砂／包`;
    article.querySelector("button").addEventListener("click",()=>{
      currentPack=key;
      changeView("open");
      $("pack").focus();
    });
    grid.append(article);
  });
}

const views={open:renderOpen,collection:renderCollection,milestones:renderMilestones,market:renderMarket};

function changeView(view){
  activeView=view;
  Object.keys(views).forEach(key=>{
    const selected=key===view;
    $(`view-${key}`).hidden=!selected;
    const button=document.querySelector(`[data-view="${key}"]`);
    if(selected)button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  });
  views[view]();
  if(view==="open")drawSky();
}

function updateFavorite(){
  const own=data().collection[detailId];
  const favorite=data().favorites.includes(detailId);
  $("favorite-card").disabled=!own;
  $("favorite-card").setAttribute("aria-pressed",String(favorite));
  $("favorite-card").textContent=favorite?"取消收藏":"收藏";
}

function openDetail(card){
  detailId=card.id;
  const tier=tiers[card.tier];
  $("detail-name").textContent=card.name;
  $("detail-tier").textContent=`${tier.code} · ${tier.label}`;
  $("detail-meta").textContent=[card.period,card.job,card.historical?"历史人物":"虚构旅人"].join(" · ");
  $("detail-description").textContent=card.bio;
  $("attributes").replaceChildren(...attributesFor(card).map(({label,value})=>{
    const row=document.createElement("div");
    row.className="attribute";
    const name=document.createElement("span");
    const progress=document.createElement("progress");
    const score=document.createElement("span");
    name.textContent=label;
    progress.max=100;
    progress.value=value;
    progress.setAttribute("aria-label",label);
    score.textContent=value;
    row.append(name,progress,score);
    return row;
  }));
  updateFavorite();
  if(!$("detail").open)$("detail").showModal();
  drawEmblem($("detail-art"),card);
}

document.querySelectorAll("[data-view]").forEach(button=>{
  button.addEventListener("click",()=>changeView(button.dataset.view));
});
$("pack").addEventListener("change",event=>{
  currentPack=event.target.value;
  refreshPack();
});
$("open-pack").addEventListener("click",()=>openPacks(1));
$("open-many").addEventListener("click",()=>openPacks(10));
$("reveal-all").addEventListener("click",()=>{
  results.forEach(result=>result.revealed=true);
  allResults=true;
  renderResults();
  $("result-title").focus({preventScroll:true});
});
$("browse-result").addEventListener("click",()=>{
  allResults=!allResults;
  renderResults();
});
$("mode").addEventListener("click",()=>{
  mode=mode==="free"?"classic":"free";
  currentPack="base";
  results=[];
  allResults=false;
  collectionLimit=30;
  save();
  renderMode();
  views[activeView]();
  notify(mode==="free"?"自由模式：无限开包，图鉴可一键解锁。":"经典模式：星砂与收集进度单独记录。");
});

function renderMode(){
  const free=mode==="free";
  $("mode").textContent=free?"自由模式":"经典模式";
  $("mode").setAttribute("aria-pressed",String(free));
  $("mode").title=free?"切换到经典模式":"切换到自由模式";
}

$("unlock-all").addEventListener("click",()=>{
  if(mode!=="free")return;
  for(const {id} of cards)data().collection[id]??=1;
  save();
  renderCollection();
  notify(`已解锁全部 ${cards.length} 张卡牌`);
});
$("search").addEventListener("input",()=>{
  collectionLimit=30;
  renderCollection();
});
document.querySelectorAll("[data-tier]").forEach(button=>{
  button.addEventListener("click",()=>{
    filterTier=button.dataset.tier;
    document.querySelectorAll("[data-tier]").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
    collectionLimit=30;
    renderCollection();
  });
});
$("favorites").addEventListener("click",()=>{
  favoritesOnly=!favoritesOnly;
  $("favorites").setAttribute("aria-pressed",String(favoritesOnly));
  collectionLimit=30;
  renderCollection();
});
$("more").addEventListener("click",()=>{
  collectionLimit+=30;
  renderCollection();
});
$("favorite-card").addEventListener("click",()=>{
  const current=data();
  if(!current.collection[detailId])return;
  if(current.favorites.includes(detailId))current.favorites=current.favorites.filter(id=>id!==detailId);
  else current.favorites.push(detailId);
  save();
  updateFavorite();
});
$("detail").addEventListener("close",()=>{
  if(activeView==="collection")renderCollection();
});
$("copy-card").addEventListener("click",async()=>{
  const card=byId.get(detailId);
  const url=new URL(location.href);
  url.search="";
  url.hash=`card=${card.id}`;
  const title=`${card.name} · ${tiers[card.tier].code} · 星轨档案`;
  try{
    if(navigator.share){
      await navigator.share({title,url:url.href});
      return;
    }
    await navigator.clipboard.writeText(url.href);
    notify("已复制卡牌链接");
  }catch(error){
    if(error.name!=="AbortError")window.prompt("复制卡牌链接",url.href);
  }
});

renderMode();
changeView("open");
new ResizeObserver(drawSky).observe($("sky"));
const linkCard=byId.get(new URLSearchParams(location.hash.slice(1)).get("card"));
if(linkCard)openDetail(linkCard);
