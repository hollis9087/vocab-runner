
'use strict';
// ==================== ① 数值、皮肤与状态机 ====================
// 玩法和可调参数集中在这里。坐标以世界单位或 CSS 像素表示，时间以秒计。
const CONFIG = {
  launch29:{retryMs:6500,waitForClip:4200},
  // 提示卡仅供判题后阅读。图标和关联词的热区以 CSS 像素计。
  memoryTips29:{maxWidth:756,maxHeight:626,barWidth:554,minTap:36,barHeight:48,body:21,proseWidth:585,reference:60,smallText:13,artWidth:320,artHeight:104},
  // 竖屏角色按脚下的道宽缩放。左右半屏与键盘共用横移速度、惯性和碰撞判定。
  mobile29:{portraitLanes:1.1,footGap:10,rowGap:7,gap:10,barInset:.096,
    hint:{seconds:2.6,pulses:2,fade:.24,side:.096,level:.65,minSize:13,maxSize:19},
    wakeCheck:360,wakeRetry:900,wakeFrames:256},
  speech25:{tapDelay:.02,tap:48,minTap:40,gap:8,decodeMs:6500,marginMs:2100,normal:.96,slow:.81},reader25:{page:760,text:21,mobile:18,leading:1.52},
  // 星图以十个词为一座，用现有的掌握和手动标熟记录点亮。
  sky253:{colors:['#adc1e2','#75bfff','#59ffda','#ffda72','#ff9fdc'],names:['未练习','学习中','跨日记住','已掌握','手动标熟'],
    inks:['#ffe09d','#acddff','#ffcb8f','#acfafa','#ffd8f8','#f3dfab','#e2d1ff'],trace:1.15,meteor:7.6,hit:52,maxZoom:16,seed:21957},

  // 每一行对应角色 2、场景 2、皮肤 4、头饰 2、背饰 2、跟宠 2。章号从 0 开始。
  // 记忆限定只按独立验证和每日宝箱记录发放，金币不可兑换。
  honors23:[
    {id:'post23',slot21:'hat',name:'常常小邮差',ink21:'#71ffef',stat23:'boxes23',need23:7,rule23:'连续完成宝箱 · 天'},
    {id:'memoir23',slot21:'skin',name:'记忆大师',bodyColor:'#6951d8',accentColor:'#ffdb84',glowColor:'#212561',pattern:23,ink21:'#ffd677',stat23:'boxes23',need23:30,rule23:'连续完成宝箱 · 天'},
    {id:'luna23',slot21:'scene',name:'月光图书馆',skyTop:'#10103c',skyBottom:'#f7a8be',trackColor:'#291b52',lineColor:'#bff5ff',accent:'#ffe08d',decor:'stars',biome21:23,stat23:'week23',need23:100,rule23:'七日验证 · 词'},
    {id:'sail23',slot21:'ride',name:'琉璃星帆',ink21:'#aafff6',stat23:'month23',need23:100,rule23:'三十日验证 · 词'},
    // 满箱后第一次清空、连续无积压和累计消词分别独立计数。记忆限定不接受金币购买。
    {id:'clean24',slot21:'skin',name:'清洁小企鹅',bodyColor:'#45e5c8',accentColor:'#fff499',glowColor:'#106e92',pattern:24,ink21:'#71ffe5',stat23:'emptied24',need23:1,rule23:'满箱后清空 · 次'},
    {id:'pack24',slot21:'wing',name:'星光小书包',ink21:'#ffbddf',stat23:'cleanDays24',need23:7,rule23:'连续无积压 · 天'},
    {id:'libraryRide24',slot21:'ride',name:'星空图书馆',ink21:'#ffd788',stat23:'cleared24',need23:5000,rule23:'累计消词 · 个'},
    {id:'crown24',slot21:'hat',name:'永恒记忆王冠',ink21:'#ffe18b',stat23:'cleared24',need23:10000,rule23:'累计消词 · 个'}
  ],
  boutique21:{
    base:[1580,4650,2200,5600,520,1350,2100,3700,360,1450,1460,4360,880,2450],
    gate:[0,4,1,5,0,1,2,4,0,3,2,5,1,3],
    scale:[1,1.18,1.4,1.65,1.9,2.2,2.6],round:10,
    progress:[0,5,1,.25,.5,1], // 抵达、过关数、区域首领数、过关比例、满星比例、章节首领
    slots:{cast:'角色',scene:'场景',skin:'皮肤',hat:'头饰',wing:'背饰',buddy:'跟宠',ride:'载具'},
    rewards:{guardian:55,final:150,three:6,recall:[5,8,12],replay:0,paidHits:1,miniLimit:2,typing:[6,12]},
    // 名称、主色、饰边、阴影、图案。所有套装适配全部角色。
    outfits:[
      ['蜜桃汽水','#ff728e','#fff19c','#ad287b',0],['薄荷电波','#16d9c0','#fff895','#095cb7',1],
      ['午夜唱片','#5142a2','#ff71d3','#22205b',2],['流光巡演','#9047fb','#63fff4','#4120a2',3],
      ['香草冰沙','#81c4ea','#fff3d0','#4473be',4],['莓果毛衣','#d54470','#fff1cb','#78184b',5],
      ['北极探险家','#3378d8','#ffca68','#302171',6],['冰川极光','#50e6d1','#e7b7ff','#393ca1',7],
      ['杏仁奶茶','#d27c42','#ffedbb','#763554',0],['绿洲旅人','#26a685','#ffeca7','#17647d',6],
      ['赤焰骑手','#ff5526','#ffeb67','#972045',1],['黄金法老','#e4a22e','#66f9ea','#974818',3],
      ['水蜜珊瑚','#fd848c','#86fffa','#bf395a',4],['深蓝水手','#215ba6','#f8fcff','#141957',5],
      ['海盐泡泡','#22c5db','#ffe7ff','#2e4fbd',2],['人鱼之歌','#2379cd','#75ffd9','#4c2095',7],
      ['云朵棉花糖','#c798ff','#ffffbe','#5953b5',4],['晴空飞行员','#38a3df','#ffc938','#204e9f',6],
      ['赤红王牌','#dc3048','#ffcf4e','#80205a',1],['日出之翼','#ff984b','#fff799','#bc3871',3],
      ['葡萄星云','#794fce','#fface9','#3a1766',2],['太空邮差','#4476b3','#ffae3b','#182760',6],
      ['彗星轨迹','#37abf4','#e8ff83','#292798',1],['暗物质','#392365','#d2a5ff','#110b44',7],
      ['萤石森林','#409570','#ffec84','#11505a',0],['学院格纹','#96465f','#ffc776','#391d42',5],
      ['月光诗人','#6471f1','#ffeabb','#29286a',2],['星河加冕','#322557','#ffdb67','#100f2c',3]
    ]
  },
  storageKey:'vocabRunner.v1', version:9, dprLimit:2, step:1/120, frameLimit:.25,
  // 单位为天。延时验证按真实间隔，连续签到按本地自然日。
  // 每轮容量为 full，余下的词按原复习时间排队。满载后须降到 unlock 以下，软限制与满载锁分开。
  reviewBudget27:{choices:[5,10,15,20,30],minutes:15,history:28,idle:45,seconds:12,minSeconds:4,prior:5},
  // 每行依次为当前词库可练词数下限、主线墙数、穿插复习墙数。最近几次提取不流畅时再多练一题。
  weave28:{bands:[[1,3,1],[10,1,1],[30,1,2],[50,1,3],[70,1,4]],
    window:5,fluent:4,extra:1,slowMain:2,returnGap:2,quickEvery:3,quickLimit:160,quickMinutes:10,againMinutes:2},
  // 消词错题的跑道重逢。读档保持每个词独立计数，队列最多 512 词，不改正式拼写排期。
  missRoad29:{firstGap:2,reverseGap:6,capacity:512,priorityCap:3,oldestEvery:4},
  guard24:{warn:30,tight:50,unlock:70,stop:90,full:100,
    roadWindow:10,refill:10, // 解锁后仍保护十道主线不补箱。穿插复习不消耗这段保护期。
    freeAfter:30,boost:1.2,reviewCoins:2,dailyGifts:[[30,'稀有宝箱',16],[50,'传说宝箱',25]],
    // 混合挑战优先安排跑酷、辨析、缺字和提示拼写。高阶单词按真实验证阶段加测语境。
    mix:[4,2,1.5,2,.5]},

  // 永久记忆的外层复测只推进一次，取值 0 是旧版本预约，1 和 2 是额外巩固。
  retention27:{days:[45,45,60,90,180,365],longStart:3,graduated:6,optional:7,stable:.90,medium:.75},
  memory23:{
    hits:3,spacing:10,boostPart:.5,retryMinutes:10,delays:[0,0,1,7,30,45],
    falls:[0,0,1,2,2,3],repairDays:3,shrink:2,
    batch:10,split:[5,3,2,0],gapLength:4,gapPart:.4,twoHintsAt:6,minCellStep:21,maxContext:132,
    chests:[[1,'传说宝箱',25],[.8,'稀有宝箱',15],[.6,'普通宝箱',8]],
    window:20,minSample:5,rate:[.60,.75,.90],quota:[0,6,10,15]
  },

  // 存档依然以 vocabRunner.v1 为根，旧设备的首个玩家自动沿用原槽位。
  quest20:{perfect:1.65,great:2.65,perfectBonus:1,greatBonus:0,surge:.85,fast:1.5,fix:5,shield:3},
  guardians20:[['机械巨鲸','#70eeff'],['冰晶巨兽','#c1edff'],['沙海守卫','#ffce6e'],['深海章鱼','#bf9aff'],['风暴巨鹰','#65fff3'],['轨道巨舰','#ffa991'],['遗忘之影','#ed99ff']],
  islands20:[[10,'星光灯塔'],[50,'企鹅小屋'],[100,'雪团伙伴'],[300,'星光图书馆'],[500,'极光观测台'],[1000,'缤纷小镇'],[2000,'云上航线'],[3000,'天空港'],[5000,'太空基地'],[8000,'星际营地'],[10370,'完整星球']],
  profiles:{nameLength:12,blockRows:128,backupLimit:24000000,colors:['#46efff','#ff86bd','#95f5ae','#ffc468','#bca5ff','#83baff']},
  // 档位是连击数的纯函数，绝不读取分数、金币、距离、等级或勋章。
  candyArt:{blink:4.63,wave:5.65,lightSpacing:14,waterLines:82,rays:20,drops:11},
  spectacle:{tourSeconds:4.2,speedLines:80,colors:[['#29f7ff','#ff379d'],['#8effff','#429aff'],['#9dff6f','#ffd048'],['#ff335e','#ff8a39'],['#81fcff','#fb85fa'],['#fff18a','#ff6739'],['#ffdb77','#ff4186']]},
  // legacy 仅索引七套基础天空、底鼓与轨道，进化阶段按 at 排序。
  sky22:{spacing:12,layers:10,drift:68,portal:.85,fold:22,focus:35,sparks:36,bloom:17,notes:[69,76,81],noteGap:.042,hello:2.5},
  evolution:[
    {"at":0,"name":"徒步出发","gear":"星星背包","a":"#60faff","b":"#4f70ff","env":"原始场景","sound":"轻快鼓点","call":"","engine":0,"legacy":0},
    {"at":3,"name":"极光冰鞋","gear":"冰晶护耳","a":"#63faff","b":"#4293ff","env":"冰晶飘雪","sound":"踩镲 · 冰刃声","call":"Go!","engine":0,"legacy":1,"skate29":{"beats":3,"reach":37,"shift":8,"tilt":0.105,"lift":10}},
    {"at":6,"legacy":1,"ride22":"soda","name":"泡泡潜航艇","gear":"薄荷耳罩","env":"浅海珊瑚湾","sound":"水滴琴","a":"#76fff1","b":"#eb69e5","call":"Power up!","engine":0,"timbre":"bell","bells":[76,81,88],"motif":[0,3,1,4],"realm":"sea"},
    {"at":10,"name":"悬浮滑板","gear":"风镜头盔","a":"#b6ff60","b":"#11cb8a","env":"萤火山谷","sound":"琶音 · 磁悬浮","call":"Power up!","engine":0,"legacy":2},
    {"at":15,"legacy":2,"ride22":"bee","name":"蜜蜂赛车","gear":"蜜糖触角","env":"蜂巢乐园","sound":"木琴","a":"#ffe76a","b":"#ff8a25","call":"Go!","engine":74,"timbre":"wood","bells":[69,73,76,85],"motif":[2,1,3,2]},
    {"at":20,"name":"电光摩托","gear":"竞速头盔","a":"#ff625e","b":"#ff2b8d","env":"霓虹竞速场","sound":"主奏 · 引擎声","call":"Level up!","engine":57,"legacy":3},
    {"at":25,"legacy":3,"ride22":"butterfly","name":"樱花蝶翼","gear":"花蕊触角","env":"落樱云境","sound":"竖琴","a":"#ffbde9","b":"#a853ff","call":"Power up!","engine":0,"timbre":"harp","bells":[73,76,81,88],"motif":[1,3,2,4],"realm":"air"},
    {"at":30,"name":"喷气飞机","gear":"飞行头盔","a":"#a5baff","b":"#9955ff","env":"晴空云海","sound":"高音和弦 · 涡轮声","call":"Objective achieved!","engine":165,"legacy":4,"realm":"air"},
    {"at":40,"legacy":4,"ride22":"whale","name":"深海飞鲸","gear":"海浪耳鳍","env":"深海鲸群","sound":"长笛","a":"#81fff5","b":"#4372ff","call":"Level up!","engine":0,"timbre":"flute","bells":[64,71,76,83],"motif":[0,2,3,1],"realm":"sea"},
    {"at":50,"name":"星际火箭","gear":"金色宇航服","a":"#ffdc62","b":"#ff781e","env":"近地轨道","sound":"管弦齐奏 · 点火声","call":"Congratulations!","engine":47,"legacy":5,"realm":"space"},
    {"at":75,"legacy":5,"ride22":"ufo","name":"月环飞碟","gear":"月环面罩","env":"双星轨道","sound":"电子钟琴","a":"#97faff","b":"#c166ff","call":"Objective achieved!","engine":126,"timbre":"bell","bells":[76,83,88,95],"motif":[4,2,3,1],"realm":"space"},
    {"at":100,"name":"星焰凤凰","gear":"日冕金冠","a":"#ffe797","b":"#ff4376","env":"霞光云巅","sound":"凤凰变奏","call":"Mission completed!","engine":98,"legacy":6,"realm":"air"},
    {"at":150,"legacy":6,"ride22":"dragon","name":"翡翠青龙","gear":"青玉王冠","env":"天宫灯海","sound":"竹笛","a":"#64ffcf","b":"#069887","call":"Congratulations!","engine":0,"timbre":"flute","bells":[69,71,76,81,88],"motif":[1,2,4,3],"realm":"air"},
    {"at":200,"legacy":6,"ride22":"royal","name":"星冕花车","gear":"星辰王冠","env":"星河庆典","sound":"庆典铜管","a":"#fff5a0","b":"#ff75c9","call":"Mission completed!","engine":0,"timbre":"brass","bells":[69,76,81,85,88],"motif":[2,3,4,3],"realm":"space"}
  ],
  paint13:{min:.6,step:.2,slow:29,fast:19,window:7,recover:160},
  journey:{sector:280,focus:.38,weather:54,trainPeriod:370,starFlight:1.36,limitPixels:1750000},
  morphTime:1.5,awardTime:2.35,
  flightFx:{landmarks:7,spacing:18,shards:16,arches:5,sparks:50,fadeNear:18},
  medals:[
    ['first','初露锋芒','learn',1,'掌握第一个单词','star','#62f9da'],
    ['m100','百词斩','learn',100,'掌握 100 个单词','100','#65efff'],
    ['m500','五百词斩','learn',500,'掌握 500 个单词','500','#88bcff'],
    ['m1000','千词斩','learn',1000,'掌握 1,000 个单词','1K','#ffc355'],
    ['m5000','五千词斩','learn',5000,'掌握 5,000 个单词','5K','#fe85bc'],
    ['core','核心词通关','core',0,'掌握全部托福核心词','book','#ffdb63'],
    ['all','托福全通关','built',0,'掌握全部托福词条','crown','#ffa17a'],
    ['days','七日之约','days',7,'连续学习 7 天','7','#b6ff78'],
    ['fix','迎难而上','repaired',30,'独立答对 30 个不同错词','check','#b8a2ff'],
    ['ride3','破冰启程','chain',3,'连续命中 3 次','3','#61fcff'],
    ['ride10','越野先锋','chain',10,'连续命中 10 次','10','#b6ff60'],
    ['ride20','风驰电掣','chain',20,'连续命中 20 次','20','#ff7364'],
    ['ride30','穿云而上','chain',30,'连续命中 30 次','30','#bdadff'],
    ['ride50','星际领航员','chain',50,'连续命中 50 次','rocket','#ffde74'],
    ['ride100','星火燎原','chain',100,'连续命中 100 次','wing','#ffbb65'],
    ['ride150','青龙巡天','chain',150,'连续命中 150 次','150','#73ffde'],
    ['ride200','星愿加冕','chain',200,'连续命中 200 次','wing','#ffe07a'],
    ['journey14','七境远征','worlds14',7,'通过七章最终首领','wing','#ffca66'],
    ['atlas14','万词足迹','explored14',10370,'作答过每个托福单词','book','#6af3f5'],
    ['week10','隔周不忘','week',10,'间隔至少 7 天仍拼对 10 个词','7D','#9cfcbd'],
    ['month30','记忆长跑','month',30,'间隔至少 30 天仍拼对 30 个词','30D','#ffd279'],
    ['bud23','记忆萌芽','day23',100,'100 词通过次日验证','sprout23','#8fffca'],
    ['ice23','冰雪记忆','week23',100,'100 词通过七日验证','frost23','#a7faff'],
    ['gem23','钻石百词斩','month23',100,'100 词通过三十日验证','gem23','#71d8ff'],
    ['sage23','千词记忆大师','month23',1000,'1,000 词通过三十日验证','sage23','#fbba76'],
    ['orbit23','星空学者','month23',3000,'3,000 词通过三十日验证','orbit23','#eda7ff'],
    ['myth23','万词传奇','month23',10000,'10,000 词通过三十日验证','myth23','#ffe583'],
    ['guardian24','记忆守护者','cleared24',1000,'累计消词 1,000 个','shield24','#ffcb73'],
    ['clean','一路无伤','clean',3000,'连续无失误跑过 3,000 米','wing','#82aaff']
  ],
  narrator:{repeatGap:.31,callRate:24000,callGap:.115,voiceGain:1,fxDuck:.046,listenDuck:.012,release:.14,highpass:66,presenceHz:2650,presenceGain:1.35},

  camera:{focal:500,camY:3.2,horizon:.32,follow:.35,lag:7,ground:.825,flatLimit:2},
  road:{half:8.3,far:155,segment:4,mark:2.2,sideLimit:6.9},
  run:{initialSpeed:12,speedStep:.6,speedEvery:400,topSpeed:20,strafe:14,smoothing:18,
    playerHalf:.7,playerHeight:1.86,stepRate:1.12,spawn:90,spread:20,lead:45,
    centers:[-5.4,-1.8,1.8,5.4],wallWidth:3.2,wallHeight:2.2,
    // 整个视野共用边距。墙只在最初几米淡入，位置直接取跑道坐标。
    wallInset:10,fadeMeters:4,fadeSeconds:.32,impactTime:.8,touchHeight:44,
    wordSize:.9,englishChance:.5,hearts:3,feedback:1.65,shake:.32,readMin:3.25,longWord:.13,newTime:1.1,
    // 新词卡给足阅读和听读时间。字母收集开始后仍会再读一遍单词。
    preview:8.5,previewTail:2.2,previewGap:.18,boost:2.5,boostRise:.16,boostPreview:.30,lateGrace:.91,slowMotion:.38,chapterLength:1000,gateEvery:3000,
    /* 中心点进入 0.4 单位的缝才算放弃，避免 1.4 宽的碰撞体把缝封死。 */
    gapByCenter:true},
  // 同一拼读组沿同一跑道收集，追逐节拍按秒换算为世界距离。
  letterRun:{enabled:true,step:.88,start:1.5,minGap:10.5,firstMin:18,
    innerMin:6.6,innerStep:.51,breathe:.21,blockSpace:.31,tones:['#edfbff','#77ecff'],finish:.86,boost:1.30,tap:.185,hitWidth:1.5,wait:1.52,
    radius:1.19,maxRadius:.087,visible:3,flight:.33,shards:8,notes:[72,76,79,81,84,88,91,93]},
  learning:{mastery:3,adapt20:{grace:6500,letter:630,edits:3,long:45},
    pairs20:[['adapt','adopt'],['affect','effect'],['economic','economical'],['considerable','considerate'],['trip','tour'],['assure','ensure'],['emigrate','immigrate'],['access','excess'],['accept','except'],['conserve','preserve'],['conscious','conscience'],['personal','personnel'],['compliment','complement'],['principal','principle']],sample:164,similarDistance:3,prefix:3,spacing:4,repeatChance:.48,
    intervals:[10/1440,1,3,7,15,30],stages:['陌生词','初识','熟悉','熟词','已掌握','永久记忆'],
    daily:30,newTask:10,reviewTask:20,chainTask:15,taskReward:12,maxImport:400,
    suitAt:[5,15,30],mistakeAfter:2,masteredBadge:100,streakBadge:7,cleanBadge:3000},
  skills:[['slow','减速',5,'Q'],['cut','排除',10,'E'],['shield','护盾',15,'F'],['double','双倍',20,'C']],
  skillTime:{slow:3,slowFactor:.4,double:10},
  chapterNames:['霓虹启程','冰原迷踪','沙漠回声','深海电波','天空竞技场','星际远征','记忆终点'],
  map:{revision:1,per:10,batch:10,mix:2,window:160,review:15,guardian:20,final:30,armor:10,worldArmor:15,
    capacity:[1000,1200,1400,1500,1600,1800,1870],themes:['基础常用','核心动词与形容词','学术基础','自然科学','人文与社会','高阶学术','低频与易混'],scenes:[0,1,2,4,1,3,0],pass:.6,prize:20},
  events:['黄金隧道','遗忘风暴','时间冻结','镜像反转','神秘宝箱','极速挑战','无尽连击','记忆救援'],
  // 各章从认义、辨形过渡到双向混合提取。数字是英文题干出现的概率。
  chapterEnglish:[1,.75,.3,.5,.42,.32,.5],shortWordLimit:8,weakEvery:4,
  eventSpan:[7,13],eventLength:3,chest:[4,6,9,12],goldPrize:9,eventPrize:5,
  recallAfter:[3,8],hesitation:4200,recallTime:1.45,
  trails:[['角色原装','#57f8ff'],['极光','#4dfff1'],['冰晶','#95ceff'],['凤凰','#ff794a'],['雷电','#c2a4ff'],['彩虹','#ff89bc'],['黑洞','#ae75ff'],['鎏金','#ffd552']],
  // 普通命中最多回到常规上限。最大安全值用于低能量判定，也兼容旧存档中多出的能量。
  points:{start:100,correct:5,assist:0,wrong:50,pass:18,coins:1,comboEvery:5,multStep:.2,cap:2,
    clear:2,reviewWrong:22,reviewPass:8,regularMax:110,maxSafe:150,refill:70,reviveHearts:2,rescue:3,
    sprint:6,perAnswer:1},
  sprint:{reviveCount:4,reviveSeconds:24,reviveCard:4,gateCount:3,gateSeconds:20,count:10,frequent:5,fresh:5,cardSeconds:6,retrySeconds:60,limit:90,
    feedback:.8,pass:6,attempts:2},
  typing:{wave:4,finishDelay:.42,flightMin:.078,flightMax:.184,shotCap:28,ringCap:16,ringTime:.275,kickTime:.123,holdAim:.23,keyTime:.116,errorTime:.17,popGap:.043,threshold:.30,interval:800,chance:.35,maxGames:3,notice:2,seconds:30,
    minSpawn:.9,maxSpawn:1.4,baseSpeed:60,accel:12,every:10,limit:6,bulletSpeed:2360,
    excellent:.95,good:.8,high:30,low:15},
  fx:{win:30,loss:15,typing:9,gravity:690,life:.86,max:140,flash:.22,notice:2.2,
    streaks:28,blockEvery:11,reflections:118,trainPeriod:22,trainTime:6,lampsEvery:12,readDistance:23,shockTime:.61,lean:.21},
  // 原创配乐按十六分音符调度。每个场景独立配置移调、音色、琶音和旋律。
  sound:{win:[880,1320],note:.08,wrong:120,downTo:38,error:.20,chime:1760,volume:.16,
    music:55,effects:78,voice:100,voiceRate:.92,slowFactor:.82,hitSpace:.17,cacheWords:6,voiceWait:1650,voiceLimitMs:4900,
    voiceGrace:4.5,duck:.042,lookAhead:.18,fade:.12,voiceLimit:110,driftCooldown:.32,
    bpm:{MENU:82,SHOP:82,RUN:112,TYPING:136,REVIEW:72,QUIZ:80,GAMEOVER:88},
    // 段落数字为 MIDI 和弦音，主旋律每行依次为十六分音符位置、和弦音序号、时值。
    // 各场景固定自己的和声、律动及演奏法。声部依次为踩镲、琶音、主旋律、应答、合奏、凤凰主题。
    // 每行是一小节，依次写十六分音符位置、绝对 MIDI 音高、长度。留白供单词播报。
    presets20:[['沉浸',55,78,100,true],['专注',16,40,100,false],['轻声',0,10,95,false]],
    waves20:{
      keys:[0,1,.36,.08,.16,.024,.035,.014,.012],bell:[0,1,.035,.015,.22,.014,.009,.006,.055],
      wood:[0,1,.19,.025,.09,0,.015,.014],flute:[0,1,.055,.19,.012,.022,.007],
      brass:[0,1,.55,.34,.21,.09,.052,.03,.02],bass:[0,1,.42,.14,.065,.026],
      harp:[0,1,.31,.24,.025,.052,.007,.02,.01,.004],soft:[0,1,.09,.028,.006]
    },
    themes20:[
      {name:'汽水小巷',decor:'city',bpm:118,tone:'keys',line:[
        [[0,73,3],[3,76,3],[6,80,3],[10,78,2],[12,76,3]],[[2,73,4],[6,69,3],[10,66,5]],
        [[0,71,2],[2,73,3],[6,76,5],[12,73,2],[14,71,2]],[[0,68,7],[10,71,3],[14,76,2]],
        [[0,73,3],[3,76,3],[6,80,2],[8,81,3],[12,80,3]],[[2,78,4],[6,76,3],[10,73,5]],
        [[0,71,3],[4,74,2],[6,78,4],[12,74,2],[14,73,2]],[[0,71,6],[8,68,4],[14,69,2]]]},
      {name:'极光雪橇',decor:'snow',bpm:110,tone:'bell',line:[
        [[0,78,5],[6,76,2],[8,73,4],[12,69,3]],[[0,71,6],[8,73,3],[12,76,3]],
        [[0,78,5],[6,81,2],[8,83,4],[12,81,2]],[[0,79,4],[4,78,3],[8,74,7]],
        [[0,78,5],[6,76,2],[8,74,4],[12,78,3]],[[0,79,6],[8,78,4],[12,76,3]],
        [[0,74,4],[6,71,2],[8,69,6]],[[0,76,6],[8,73,5],[14,74,2]]]},
      {name:'沙丘跳跳糖',decor:'heat',bpm:116,tone:'wood',line:[
        [[0,69,2],[3,74,2],[6,77,3],[10,76,2],[12,74,3]],[[0,72,3],[6,67,3],[10,64,4]],
        [[0,65,2],[3,70,2],[6,74,4],[11,72,3]],[[0,73,3],[3,76,2],[6,73,3],[10,69,5]],
        [[0,69,2],[3,74,2],[6,77,3],[10,81,2],[12,79,3]],[[0,77,3],[6,72,3],[10,69,3],[14,72,2]],
        [[0,74,4],[6,77,3],[10,74,2],[12,70,3]],[[0,69,3],[6,64,3],[10,69,2],[12,73,3]]]},
      {name:'鲸鱼的信',decor:'bubbles',bpm:100,tone:'flute',line:[
        [[0,71,6],[7,74,3],[10,78,5]],[[0,76,6],[8,71,7]],
        [[0,69,6],[7,71,3],[10,72,5]],[[0,74,6],[8,71,6]],
        [[0,71,6],[7,74,3],[10,78,5]],[[0,76,3],[4,74,4],[10,69,5]],
        [[0,67,5],[7,71,3],[10,72,5]],[[0,71,6],[8,66,3],[12,75,4]]]},
      {name:'云上接力',decor:'snow',bpm:132,tone:'brass',
        chords:[[41,57,60,64,67],[43,55,59,62,67],[45,57,60,64,67],[40,55,59,62,64],[41,57,60,64,65],[43,55,59,62,67],[38,53,57,60,65],[43,53,55,59,62]],
        kick:[0,3,6,8,12],snare:[4,12],bass:[0,3,7,8,10,14],line:[
        [[0,72,3],[4,76,2],[6,77,4],[12,76,3]],[[0,74,2],[3,71,2],[6,74,3],[10,79,5]],
        [[0,81,3],[4,79,2],[6,76,4],[12,72,3]],[[0,71,3],[6,67,4],[12,71,3]],
        [[0,72,3],[4,76,2],[6,77,4],[12,81,3]],[[0,79,2],[3,74,2],[6,71,4],[12,74,3]],
        [[0,77,3],[4,76,2],[6,74,4],[12,69,3]],[[0,71,3],[6,74,4],[12,67,2],[14,71,2]]]},
      {name:'星尘列车',decor:'stars',bpm:128,tone:'harp',line:[
        [[0,67,3],[3,71,2],[6,74,3],[10,76,5]],[[0,79,6],[8,74,3],[12,71,3]],
        [[0,67,3],[3,71,2],[6,76,3],[10,78,5]],[[0,76,2],[3,74,2],[6,69,5],[14,71,2]],
        [[0,72,3],[3,76,2],[6,79,3],[10,83,5]],[[0,81,6],[8,79,3],[12,76,3]],
        [[0,74,3],[3,71,2],[6,67,3],[10,71,5]],[[0,69,6],[8,66,6]]]},
      {name:'彩虹冲线',decor:'city',bpm:140,tone:'keys',
        chords:[[38,57,61,64,66],[40,56,59,64,68],[37,56,59,61,64],[42,54,57,61,64],[35,54,57,62,66],[40,56,59,62,64],[45,57,61,64,68],[45,54,57,61,64]],
        kick:[0,4,8,11,14],snare:[4,12],bass:[0,2,6,8,12,14],line:[
        [[0,73,3],[3,76,2],[6,78,5],[12,81,3]],[[0,80,4],[6,76,2],[8,71,7]],
        [[0,73,3],[3,76,2],[6,80,5],[12,83,3]],[[0,81,6],[8,78,3],[12,76,3]],
        [[0,74,3],[3,78,2],[6,81,4],[12,83,3]],[[0,80,3],[3,76,2],[6,71,4],[12,68,3]],
        [[0,69,3],[3,73,2],[6,76,4],[12,80,3]],[[0,81,8],[10,76,2],[12,73,3]]]}
    ],

    rises:[[200,800,[1]],[4600,9300,[3,4]],[950,2800,[1,3,2]],[210,1250,[1,2,3,4]],[460,4200,[2,4,3]],[140,940,[1,2,3,4,3]],[280,6200,[1,3,4,3,4]]],
    layerLevels:[.82,.85,.92,.76,.82,1],
    fireSong:[
      [[0,1,2],[2,2,1],[3,3,3],[7,4,4],[12,3,2],[14,2,2]],
      [[0,3,5],[6,2,2],[9,1,2],[12,3,4]],
      [[0,1,2],[2,2,1],[3,3,3],[7,4,5],[14,4,2]],
      [[0,3,6],[8,2,3],[12,1,4]]
    ],
    patches:{
      city:{bpm:116,air:445,cut:1700,lead:'triangle',pad:'triangle',swing:0,
        chords:[[42,57,61,64,68],[38,54,57,61,64],[45,56,59,61,64],[40,56,59,64,66],
          [42,57,61,64,68],[38,57,61,64,66],[35,54,57,62,66],[40,56,59,62,64]],
        kick:[0,4,8,12],snare:[4,12],bass:[0,3,6,8,10,14],arp:[1,2,4,3,2,3,4,2],
        motif:[[[0,2,2],[3,3,3],[7,1,2],[10,2,2],[12,4,3]],[[0,3,4],[6,2,2],[8,1,3],[14,2,2]]]},
      snow:{bpm:101,air:840,cut:3700,lead:'sine',pad:'sine',swing:.035,
        chords:[[38,54,57,61,64],[45,52,57,59,61],[47,54,57,62,66],[43,55,59,62,66],
          [38,54,57,62,64],[40,55,59,62,66],[43,55,57,59,62],[45,52,57,59,64]],
        kick:[0,6,10],snare:[4,12],bass:[0,4,7,10,12],arp:[1,3,4,3,1,2,4,3],
        motif:[[[0,4,4],[5,3,2],[8,2,3],[12,3,2],[14,4,2]],[[0,2,6],[7,1,2],[10,2,2],[12,3,4]]]},
      heat:{bpm:109,air:355,cut:1250,lead:'triangle',pad:'triangle',swing:.12,
        chords:[[38,53,57,60,62],[36,52,55,60,64],[34,53,57,58,62],[33,52,55,58,61],
          [38,53,57,60,62],[41,53,57,60,65],[34,53,57,58,62],[33,52,57,61,64]],
        kick:[0,3,8,11],snare:[6,12],bass:[0,3,6,10,12,15],arp:[1,3,2,1,4,2,3,1],
        motif:[[[0,1,2],[3,3,2],[6,4,3],[10,3,2],[12,2,2],[15,1,1]],[[0,2,4],[4,3,2],[7,2,2],[10,1,4]]]},
      stars:{bpm:123,air:255,cut:2300,lead:'sine',pad:'sine',swing:0,
        chords:[[36,55,59,62,64],[43,55,59,62,69],[40,55,59,64,66],[38,54,57,62,64],
          [36,55,59,62,67],[45,55,60,64,67],[40,55,59,62,66],[38,54,57,60,64]],
        kick:[0,4,8,12,15],snare:[4,12],bass:[0,2,6,8,10,14],arp:[1,4,2,4,3,2,4,3],
        motif:[[[0,1,3],[4,3,4],[10,4,4],[15,2,1]],[[0,3,6],[7,2,3],[10,4,2],[12,3,4]]]},
      bubbles:{bpm:94,air:180,cut:780,lead:'sine',pad:'triangle',swing:.15,
        chords:[[40,55,59,62,66],[36,55,59,60,64],[45,55,59,60,64],[35,54,57,62,66],
          [40,55,59,62,66],[38,54,57,62,64],[36,55,59,62,64],[35,54,57,60,63]],
        kick:[0,7,10],snare:[8],bass:[0,6,8,11,14],arp:[3,1,4,2,3,4,2,1],
        motif:[[[0,2,5],[6,4,3],[10,3,2],[12,1,3]],[[0,1,3],[4,2,6],[11,3,3],[14,2,2]]]}
    }},
  decks:[['all','托福全词库'],['core','托福核心词'],['v.','托福动词'],['n.','托福名词'],['adj.','托福形容词'],['demo','入门精选'],
    ['cet4','大学英语四级'],['cet6','大学英语六级'],['sat','SAT 词库'],['gre','GRE 词库']],
  placement27:{pickHold:.22,spellHold:.92,short:5,medium:8,minSample:35,minBand:5,maxSample:84,window:30},
  // 两段完整的七日记录，周末和缺勤日也计入。仅在样本足够时显示日期区间。
  forecast27:{week:7,minDays:4,minWords:20,years:10},
  books26:{main:['cet4','cet6','sat','gre','all','core'],colors:['#5df0df','#80baff','#ffba75','#d6a4ff','#9fdefd','#f3d88f'],
    short:{cet4:'四级',cet6:'六级',sat:'SAT',gre:'GRE',all:'托福',core:'托福核心'},samples:7},
  characters:[
    {id:'runner_default',name:'小企鹅·常常',price:0,bodyColor:'#213468',accentColor:'#67fbff',glowColor:'#13cfff',headShape:'penguin',trailEffect:'scarf'},
    {id:'runner_neon',name:'吉他手·莓音',price:1500,bodyColor:'#ff749b',accentColor:'#fff28d',glowColor:'#ff3887',headShape:'guitar',trailEffect:'bolts'},
    {id:'runner_arctic',name:'键盘手·青羽',price:3000,bodyColor:'#6ce6de',accentColor:'#bafaff',glowColor:'#5799ff',headShape:'keys',trailEffect:'ice'},
    {id:'runner_cyber',name:'方块火狐',price:5000,bodyColor:'#ff8e39',accentColor:'#ffe773',glowColor:'#ff6617',headShape:'fox',trailEffect:'fire'},
    {id:'runner_phantom',name:'星云方兔',price:8000,bodyColor:'#ac83ff',accentColor:'#ffb7f7',glowColor:'#b62aff',headShape:'bunny',trailEffect:'wisp'}
  ],
  scenes:[
    {id:'scene_neon',name:'霓虹夜城',price:0,skyTop:'#090b31',skyBottom:'#050518',trackColor:'#151536',lineColor:'#868dfd',accent:'#2ef6ff',decor:'city'},
    {id:'scene_snow',name:'极地雪原',price:4000,skyTop:'#102a58',skyBottom:'#77cee6',trackColor:'#335375',lineColor:'#c3f9ff',accent:'#86ffec',decor:'snow'},
    {id:'scene_desert',name:'落日沙漠',price:6000,skyTop:'#391944',skyBottom:'#f48451',trackColor:'#4c223d',lineColor:'#ffbf6b',accent:'#ffcb55',decor:'heat'},
    {id:'scene_orbit',name:'近地轨道',price:9000,skyTop:'#030219',skyBottom:'#291257',trackColor:'#17132d',lineColor:'#b69bff',accent:'#b792ff',decor:'stars'},
    {id:'scene_abyss',name:'深海隧道',price:12000,skyTop:'#041c3c',skyBottom:'#001426',trackColor:'#072737',lineColor:'#4ab8ae',accent:'#2cffb7',decor:'bubbles'}
  ]
};
const {camera:C,road:D,run:R,points:P,learning:L,sprint:S,typing:T,fx:F,sound:A,
  characters:CHARACTERS,scenes:SCENES}=CONFIG;
const STATES=Object.freeze(['MENU','RUN','TYPING','REVIEW','QUIZ','SHOP','PAUSED','GAMEOVER']);
const active=s=>['RUN','TYPING','REVIEW','QUIZ'].includes(s);
let gameState='MENU', time=0, lastFrame=0, lag=0, mode={}, paused=null, run=null, sprint=null;
let walls=[], particles=[], letters=[], bullets=[], keys=new Set(), finger=null;
let toast='',toastLeft=0,flash=0,shake=0,scrollYGame=0,maxScroll=0,deckOpen=false;
let hitAreas=[],buttons=new Map(),hover='',sceneCache=null,menuCache=null;
const canvas=document.getElementById('game'), controls=document.getElementById('controls');
// 只有网页版传入离线资源管理器。单文件不发网络请求，也不注册后台服务。
const app29=window.Star29, field29=canvas.parentElement;
let left29=0,top29=0;
const ctx=canvas.getContext('2d',{alpha:false});
let g=ctx,W=0,H=0,dpr=1,horizonY=0,camX=0,playerZ=0,groundStretch=1;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>mix(a,b,Math.random()), pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=n=>Math.floor(n).toLocaleString('en-US'), pct=x=>Math.round(x*100)+'%';
const say=s=>document.getElementById('sr').textContent=s;
function notify(s,duration=F.notice){toast=s;toastLeft=duration;say(s)}
// 加速与横向输入分离，允许两根手指分别按加速键和选择墙。
let boostPointer=null;
const boosting=()=>gameState==='RUN'&&(keys.has('ArrowUp')||boostPointer!==null);
function clearInput(){keys.clear();finger=null;boostPointer=null;mode.boost=0;hover='';if(run)run.vx=0}
function canSteer29(){
  return gameState==='RUN'&&!walls[0]?.preview&&!(mode.warning>0)&&!mode.voiceDialog&&!mode.pages25?.length;
}
// 首次进入可操作的跑道才开始计时。随当前模式一起暂停，已看标记随账号保存。
function updateMoveHint29(dt,q,dirKey){
  if(!touchDevice||!canSteer29())return;
  const c=CONFIG.mobile29.hint;
  if(!save.settings.moveHintSeen29&&q&&!q.resolved&&!q.letterRun?.completed){
    mode.moveHint29=c.seconds;
    save.settings.moveHintSeen29=true;
    persist([]);
  }
  if(!(mode.moveHint29>0))return;
  if(finger||dirKey||mode.auto!=null||q?.letterRun?.aim!=null||q?.resolved)
    mode.moveHint29=Math.min(mode.moveHint29,c.fade);
  mode.moveHint29=Math.max(0,mode.moveHint29-dt);
}
// 收集字母时，键盘轻按仍然选择相邻的跑道。
function nextLane29(dir,x){
  const i=R.centers.findIndex(cx=>cx>x+.65);
  return dir>0?(i<0?R.centers.length-1:i):R.centers.reduce((k,cx,j)=>cx<x-.65?j:k,0);
}
// 只在这里更换模式。暂停使用独立快照，恢复时不触发新题、奖励或计数。
function enter(next,restore=null){
  if(!STATES.includes(next))throw Error('未知状态');
  if(mode.editName)closeName();
  if(next==='MENU')medalQueue=[];
  stopAudio(document.hidden); clearInput(); walls.length=particles.length=letters.length=bullets.length=0;
  mode={};time=lag=flash=shake=toastLeft=scrollYGame=maxScroll=0;deckOpen=false;
  if(gameState==='RUN'||next==='RUN'||next==='MENU'){sceneCache=menuCache=null}
  gameState=next;lastFrame=performance.now();controls.replaceChildren();buttons.clear();hitAreas=[];
  if(restore){
    ({time,mode,walls,particles,letters,bullets,flash,shake,toast,toastLeft}=restore);
    return;
  }
  paused=null;
  if(next==='RUN'){
    run.x=camX=0;run.nextAt=run.meters;mode={warning:0,feedback:null,auto:null};
    spawnGroup();
  }else if(next==='TYPING'){
    run.typings++;save.stats.typingGames++;
    mode={hits:0,misses:0,next:0,aim:0,aimTime:0,seq:0,done:0,wait:0,bag:[]};
    nextSpelling();persist();
  }else if(next==='REVIEW'){
    mode={index:0,elapsed:0,duration:sprint.kind==='revive'?S.reviveCard:sprint.round===1?S.cardSeconds:S.retrySeconds/sprint.cards.length};
    showCard();
  }else if(next==='QUIZ'&&sprint.kind==='box23'){
    mode={box23:sprint.box23,index:0,wait:0,clock:Infinity,question:null};
  }else if(next==='QUIZ'){
    mode={index:0,correct:0,failed:[],clock:sprint.kind==='revive'?S.reviveSeconds:sprint.kind==='gate'?S.gateSeconds:S.limit,wait:0,chosen:null,question:null};
    nextQuiz();
  }else if(next==='GAMEOVER'){
    save.bestScore=Math.max(save.bestScore,run.score);persist();
    effect('finish',run.complete||run.right>0&&run.right/run.answers>=.8);
  }else if(next==='MENU'){run=null;sprint=null}
}
function pause(){
  if(!active(gameState))return;
  if(mode.box23?.result)closeMemoryTip29(mode.box23.result);
  const snapshot={state:gameState,time,mode,walls:walls.slice(),particles:particles.slice(),
    studyPart29:speaking?.card29?(speaking.kind25||'word'):null,
    letters:letters.slice(),bullets:bullets.slice(),flash,shake,toast,toastLeft};
  enter('PAUSED');paused=snapshot;persist();
}
function resume(){
  if(!paused)return;
  const p=paused;paused=null;enter(p.state,p);
  if(gameState==='QUIZ'&&mode.question?.audio&&!mode.wait)readQuestion();
  else if(gameState==='RUN'&&p.studyPart29)readPreview29(walls[0],p.studyPart29);
  else if(gameState==='RUN'&&walls[0]?.hear20&&!walls[0].resolved)cheerWord(walls[0].w);
}
// ==================== ② 词库、学习记录、经济与出题 ====================
// ==================== 单文件发行包的离线数据读取 ====================
// 只读构建时打包的内置资源。每两个可打印字符传递 13 或 14 位，不含 '<' 和空白。
// 同步展开构建脚本生成的原始 DEFLATE 表，避免打开时依赖新版本浏览器的解压接口。
// 按位读取，码表展开为一次查表。词表和短文逐表处理，音频不走这个解压步骤。
function inflate255(src,size){
  const out=new Uint8Array(size);
  let pos=0,written=0,final=0;
  function fail(){throw Error('内置词表不完整，请重新拷贝游戏文件')}
  function peek(n){
    const i=pos>>>3;
    return ((src[i]|src[i+1]<<8|src[i+2]<<16)>>>(pos&7))&((1<<n)-1);
  }
  function take(n){const x=peek(n);pos+=n;if(pos>src.length*8)fail();return x}
  function codes(lengths){
    const width=Math.max(...lengths),map=new Uint16Array(1<<width);
    let code=0;
    for(let n=1;n<=width;n++){
      code*=2;
      for(let i=0;i<lengths.length;i++){
        if(lengths[i]!==n)continue;
        if(code>=1<<n)fail();
        let r=0;
        for(let j=0;j<n;j++)r=(r<<1)|((code>>>j)&1);
        for(let j=r;j<map.length;j+=1<<n)map[j]=(i<<4)|n;
        code++;
      }
    }
    return {width,map};
  }
  function read(tree){
    const e=tree.map[peek(tree.width)];
    pos+=e&15;if(!e||pos>src.length*8)fail();
    return e>>>4;
  }
  const order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  const lengths=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  while(!final){
    final=take(1);
    const type=take(2);
    if(!type){
      pos=(pos+7)&~7;
      const n=take(16);
      if((n^take(16))!==65535||written+n>size||(pos>>>3)+n>src.length)fail();
      out.set(src.subarray(pos>>>3,(pos>>>3)+n),written);
      written+=n;pos+=8*n;continue;
    }
    let literal,distance;
    if(type===1){
      literal=codes(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));
      distance=codes(Array(32).fill(5));
    }else if(type===2){
      const nl=257+take(5),nd=1+take(5),nc=4+take(4),bits=Array(19).fill(0);
      for(let i=0;i<nc;i++)bits[order[i]]=take(3);
      const header=codes(bits),table=[];
      while(table.length<nl+nd){
        const value=read(header);
        if(value<=15){table.push(value);continue}
        if(value===16&&!table.length)fail();
        const k=value===16?3+take(2):value===17?3+take(3):11+take(7);
        const prev=value===16?table[table.length-1]:0;
        for(let j=0;j<k;j++)table.push(prev);
      }
      if(table.length!==nl+nd||!table[256])fail();
      literal=codes(table.slice(0,nl));distance=codes(table.slice(nl));
    }else fail();
    for(;;){
      const tag=read(literal);
      if(tag===256)break;
      if(tag<256){if(written>=size)fail();out[written++]=tag;continue}
      const k=tag-257;
      if(k>28)fail();
      const run=lengths[k]+(k<8||k===28?0:take((k>>>2)-1));
      const d=read(distance),extra=(d>>>1)-1;
      if(d>=30)fail();
      const back=d<4?d+1:1+((2+(d&1))<<extra)+take(extra);
      if(back>written||written+run>size)fail();
      for(let i=0;i<run;i++){out[written]=out[written-back];written++}
    }
  }
  if(written!==size||Math.ceil(pos/8)!==src.length)fail();
  return out;
}
function data255(key,size,packed,check){
  const block=app29.table(key,true);
  if(block.byteLength!==packed)throw Error('词表包长度不符 '+key);
  const bytes=inflate255(block,size);
  let a=1,b=0;
  for(let i=0;i<bytes.length;i++){
    a+=bytes[i];b+=a;
    if((i&4095)===4095){a%=65521;b%=65521}
  }
  if(((b%65521)*65536+a%65521)!==check)throw Error('内置词表校验失败 '+key);
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  return data;
}
// 每块的起点独立记录，避免一次点读扫描整套录音。
function index255(rows,variant,part,offset){
  const out=variant?Object.create(null):[null];
  for(const row of rows){
    const [src,p,n,size]=variant?row.slice(1):row;
    if(p!==null){part=p;offset=0}
    out[variant?row[0]:out.length]=[src,part,offset,n,size];
    offset+=size;
  }
  return out;
}
// 共享完全相同的 Opus 帧。每条语音的压缩正文和描述信息都可以独立读取。
// 仅载入小型公共字典和概率表，未点读的录音留在各自的数据块内。
const heads255=[[79,112,117,115,72,101,97,100,1,1,56,1,192,93,0,0,0,0,0],[79,112,117,115,84,97,103,115,13,0,0,0,76,97,118,102,54,51,46,49,54,46,49,48,48,1,0,0,0,21,0,0,0,101,110,99,111,100,101,114,61,76,97,118,102,54,51,46,49,54,46,49,48,48]];
const [frames256,freq256]=data255('codec256',...[270079,47767,2993778038]);
const speechModels26=table=>table.map(freq=>{
  const symbol=new Uint16Array(4096),start=new Uint16Array(freq.length);
  let at=0;
  for(let i=0;i<freq.length;i++){
    start[i]=at;
    symbol.fill(i,at,at+freq[i]);
    at+=freq[i];
  }
  if(at!==4096)throw Error('录音字典损坏');
  return {symbol,start,freq};
});
const [frames26,freq26]=data255('examvoice26',...[51927,4951,638626310]);
const models256=speechModels26(freq256),models26=speechModels26(freq26);
const crcTable255=Uint32Array.from({length:256},(_,n)=>{
  let x=n<<24;
  for(let i=0;i<8;i++)x=(x<<1)^((x<0)?0x04c11db7:0);
  return x;
});
function audioBytes255(row,src){
  const [,part,,,size]=row;
  const input=new DataView(src.buffer,src.byteOffset,src.byteLength);
  const out=new Uint8Array(input.getUint16(0,true)),view=new DataView(out.buffer);
  const end=src[6]+2,serial=input.getUint32(2,true);
  let pos=7,back=size-4,state=input.getUint32(back,true),written=0,prev=6;
  function fail(){throw Error('内置录音损坏，请重新拷贝游戏文件')}
  // rANS 只处理帧类型、长度、首尾字节。主体从前往后读，描述信息从后往前读。
  function take(k){
    const {symbol,start,freq}=(part>=10000?models26:models256)[k],slot=state&4095,s=symbol[slot];
    state=freq[s]*(state>>>12)+slot-start[s];
    while(state<8388608){
      if(pos>=back)fail();
      state=state*256+src[--back];
    }
    return s;
  }
  function copy(len){
    if(len<0||pos+len>back||written+len>out.length)fail();
    out.set(src.subarray(pos,pos+len),written);
    pos+=len;written+=len;
  }
  function subframe(length){
    out[written++]=take(16);
    copy(length-1);
  }
  if(state<8388608||state>=2147483648||end<3)fail();
  for(let page=0;page<end;page++){
    const base=written;
    let expected;
    out.set([79,103,103,83,0,!page?2:page===end-1?4:0],base);
    view.setUint32(base+14,serial,true);view.setUint32(base+18,page,true);
    written+=27;
    if(page<2){
      const bytes=heads255[page];
      out[base+26]=1;out[written++]=bytes.length;
      out.set(bytes,written);written+=bytes.length;
    }else{
      out.set(src.subarray(pos,pos+3),base+6);
      expected=input.getUint32(pos+4,true);
      const count=out[base+26]=src[pos+3];pos+=8;
      written+=count;
      for(let j=0;j<count;j++){
        const from=written;
        prev=take(prev);
        if(prev===0){
          const frame=(part>=10000?frames26:frames256)[take(7)];
          out.set(frame,written);written+=frame.length;
        }else if(prev===1){
          const length=take(8),pad=take(9);
          out[written++]=104;out[written++]=take(10);
          copy(length-2);written+=pad;
        }else if(prev===2){
          const length=take(11);
          out[written++]=88;out[written++]=take(12);
          copy(length-3);out[written++]=take(13);
        }else if(prev===3||prev===4){
          out[written++]=107;out[written++]=prev===3?131:3;
          let a,b,c;
          if(prev===3){
            a=out[written++]=take(14);b=out[written++]=take(14);c=take(14);
          }else a=b=c=take(15);
          subframe(a);subframe(b);subframe(c);
        }else copy(src[pos++]);
        if(written<=from||written-from>=255||written>out.length)fail();
        out[base+27+j]=written-from;
      }
    }
    let crc=0;
    for(let i=base;i<written;i++)crc=(crc<<8)^crcTable255[(crc>>>24)^out[i]];
    view.setUint32(base+22,crc,true);
    if(page>=2&&(crc>>>0)!==expected)fail();
  }
  if(written!==out.length||pos!==back||state!==8388608)fail();
  return out;
}

// 词库、例句和异读表在构建时压缩，继续沿用稳定的单词 ID。
const WORDS = data255('WORDS',958916,361872,3151073106).map(([word,phonetic,pos,meaning,example],i)=>({id:i+1,word,phonetic,pos,meaning,example}));
// 托福编号、星座和录音顺序保持不变。新增考试词条接在原表之后，词库只存 ID。
const extraWords26=data255('extraWords26',1192689,346003,2690162623);
// 词义和音标勘误不改变单词 ID。已录音的例句在构建时锁定，扩展词例句使用设备朗读。
const library26=WORDS.concat(extraWords26);
const tipFixes29={"carbon dioxide":{"example":"Plants take in carbon dioxide from the air."},"parallel lines":{"example":"We drew two parallel lines with a ruler."},"sun-bronzed":{"example":"After a summer outdoors, his arms were sun-bronzed."},"self-realization":{"example":"Writing stories became her path to self-realization."},"self-deprecation":{"example":"He joked about his own cooking with gentle self-deprecation."},"self-assertion":{"meaning":"坚持自己的主张","example":"Speaking up for yourself is a healthy form of self-assertion."},"self-conscious":{"meaning":"局促不安的","example":"I felt self-conscious when everyone looked at me."},"namby-pamby":{"meaning":"软弱无力的","example":"The coach dismissed the plan as too namby-pamby."},"full-bodied":{"meaning":"醇厚的","example":"This tea has a rich, full-bodied flavor."},"short-sightedness":{"meaning":"近视","example":"She wears glasses to correct her short-sightedness."},"uninformed":{"meaning":"不知情的","example":"We were left uninformed about the change of plans."},"actinia":{"example":"The actinia waved its tentacles in the current."},"mum":{"meaning":"妈妈","example":"Mum helped me plant flowers in the garden."},"siren":{"example":"We heard the loud siren of a ship in the harbor."},"octagon":{"example":"An octagon has eight straight sides."},"compressor":{"meaning":"压缩机","example":"The compressor pushes air into the tank."},"apprehensive":{"meaning":"忧虑的","example":"I felt apprehensive about my first day at school."},"apprehension":{"meaning":"忧虑","example":"She waited for her exam results with growing apprehension."},"prehensile":{"meaning":"能抓握的","example":"The monkey held a branch with its prehensile tail."},"egregious":{"meaning":"极其严重的","example":"Leaving the door of the cage open was an egregious mistake."},"creditable":{"meaning":"值得称赞的","example":"Finishing third in her first race was a creditable result."},"inconsequential":{"meaning":"无关紧要的","example":"The small difference in color was inconsequential."},"consequential":{"meaning":"影响重大的","example":"Choosing the site of a new hospital is a consequential decision."},"seminal":{"meaning":"有开创性的","example":"Her seminal paper inspired a new field of research."},"interjection":{"meaning":"感叹词","example":"The word “ouch” is an interjection."},"extrovert":{"meaning":"性格外向的人","example":"As an extrovert, he enjoys meeting new people."},"vociferous":{"meaning":"大声而激烈的","example":"The plan drew vociferous protests from local residents."},"ingress":{"meaning":"进入","example":"The crew checked the roof for signs of water ingress."},"accost":{"meaning":"上前搭话","example":"A stranger tried to accost me at the station."},"synapse":{"meaning":"突触","example":"Signals cross a synapse between two nerve cells."},"griddle":{"meaning":"平底煎锅","example":"We made pancakes on a griddle."},"doodad":{"meaning":"小玩意儿","example":"This little doodad holds my phone upright."},"nave":{"meaning":"教堂中殿","example":"The choir walked down the nave of the church."},"gallows":{"meaning":"绞刑架","example":"A drawing in the history book showed an old gallows."},"ferret":{"meaning":"雪貂","example":"The ferret poked its nose out of a tunnel."},"maggot":{"meaning":"蛆","example":"A maggot is the larva of a fly."},"blocky":{"meaning":"块状的","example":"The toy robot has a blocky head."},"condescending":{"meaning":"居高临下的","example":"His condescending tone made me feel like a small child."},"conceited":{"meaning":"自负的","example":"The conceited player thought only he could win."},"corny":{"meaning":"老套的","example":"Dad always tells the same corny jokes."},"garbled":{"meaning":"含混不清的","example":"The radio signal was weak and the message sounded garbled."},"dowdy":{"meaning":"穿着过时的","example":"The actor wore a dowdy coat in the first scene."},"delirious":{"meaning":"神志错乱的","example":"The high fever made him delirious."},"emphatic":{"meaning":"坚决的","example":"She gave an emphatic no."},"discriminatory":{"meaning":"歧视性的","example":"The school removed a discriminatory rule."},"discriminating":{"meaning":"有鉴别力的","example":"A discriminating reader notices the smallest clues."},"ablution":{"meaning":"洗净身体","example":"The ritual began with the ablution of hands and feet."},"accession":{"meaning":"即位","example":"The queen's accession marked the start of a new era."},"accoutrements":{"meaning":"全套装备","example":"His riding accoutrements included boots and a helmet."},"abeyance":{"meaning":"暂时搁置","example":"The plans are in abeyance until we know the cost."},"acerbity":{"meaning":"尖刻","example":"The acerbity of his reply surprised us."},"actuary":{"meaning":"精算师","example":"An actuary uses statistics to estimate insurance risks."},"abase":{"meaning":"贬低","example":"You do not need to abase yourself to earn respect."},"abash":{"meaning":"使局促不安","example":"Unexpected praise can abash a shy child."},"ablate":{"meaning":"消融","example":"Glaciers ablate faster in warm weather."},"abstain":{"meaning":"弃权","example":"Three members chose to abstain from voting."},"antagonize":{"meaning":"使反感","example":"Rude comments may antagonize other players."},"appal":{"meaning":"使惊骇","example":"The pictures may appal some readers."},"assay":{"meaning":"化验","example":"Scientists assay the ore for gold."},"avouch":{"meaning":"郑重保证","example":"Can you avouch the truth of that story?"},"betide":{"meaning":"发生","example":"Whatever may betide, we will stay together."},"braze":{"meaning":"钎焊","example":"Workers braze the two metal parts together."},"cloy":{"meaning":"使厌腻","example":"An overly sweet dessert can cloy the appetite."},"condescend":{"meaning":"屈尊","example":"He would not condescend to answer my question."},"decimate":{"meaning":"严重破坏","example":"A long drought can decimate a crop."},"deice":{"meaning":"除冰","example":"Workers deice the wings before the plane leaves."},"disarray":{"meaning":"弄乱","example":"Strong winds can disarray the outdoor display."},"electrocute":{"meaning":"使触电身亡","example":"A live wire can electrocute anyone who touches it."},"endue":{"meaning":"赋予","example":"The writer chose to endue the fox with human traits."},"engross":{"meaning":"使全神贯注","example":"A good mystery can engross a reader for hours."},"excruciate":{"meaning":"使极度痛苦","example":"Long periods of uncertainty can excruciate a family."},"expiate":{"meaning":"赎罪","example":"He hoped to expiate his wrongdoing by helping others."},"faze":{"meaning":"使慌乱","example":"A small mistake did not faze the pianist."},"felicitate":{"meaning":"祝贺","example":"We gathered to felicitate the winners."},"flirt":{"meaning":"不认真地考虑","example":"We sometimes flirt with the idea of moving abroad."},"flummox":{"meaning":"使困惑","example":"The last puzzle might flummox even an expert."},"gabble":{"meaning":"急促含糊地说","example":"The children began to gabble in excitement."},"impugn":{"meaning":"质疑","example":"I have no reason to impugn her honesty."},"incite":{"meaning":"煽动","example":"The rumor could incite people to protest."},"leer":{"meaning":"不怀好意地看","example":"The villain began to leer at the travelers."},"matriculate":{"meaning":"正式注册入学","example":"She will matriculate at the university in September."},"nip":{"meaning":"轻咬","example":"The puppy tried to nip my fingers."},"outface":{"meaning":"以气势压倒","example":"She stood her ground and tried to outface her opponent."},"pander":{"meaning":"迎合","example":"Some shows pander to popular tastes."},"pucker":{"meaning":"噘起","example":"Pucker your lips as if you were about to whistle."},"roister":{"meaning":"喧闹狂欢","example":"The visitors began to roister after the match."},"scotch":{"meaning":"制止","example":"The facts helped scotch a false rumor."},"shunt":{"meaning":"转移","example":"Workers shunt the train onto a side track."},"slur":{"meaning":"含混地说","example":"People sometimes slur their words when tired."},"snoop":{"meaning":"窥探","example":"Do not snoop through a friend's diary."},"squint":{"meaning":"眯眼看","example":"I had to squint to read the tiny print."},"stultify":{"meaning":"抑制","example":"Rigid rules can stultify creativity."},"trounce":{"meaning":"彻底击败","example":"Our team hopes to trounce its rival in the final."},"upshift":{"meaning":"升挡","example":"The driver chose to upshift on the straight road."},"wallop":{"meaning":"猛击","example":"She can wallop the ball across the field."},"welsh":{"meaning":"赖账（旧用法）","example":"He promised not to welsh on the debt."},"wimple":{"meaning":"用头巾遮","example":"The painting shows how women used to wimple their heads."},"wreak":{"meaning":"造成（破坏）","example":"Storms can wreak havoc on coastal towns."},"untarnished":{"meaning":"未失去光泽的","example":"The silver was still shiny and untarnished."},"swart":{"meaning":"黝黑的","example":"An old poem describes a sailor with a swart face."},"titanic":{"meaning":"巨大的","example":"It took a titanic effort to rescue the ship."},"pococurante":{"meaning":"漠不关心的","example":"His pococurante attitude surprised his worried classmates."},"preoccupied":{"meaning":"心事重重的","example":"She seemed preoccupied and hardly spoke at dinner."},"poohed":{"meaning":"表示不屑","example":"The old critics poohed at the idea.","pos":"v."},"kaput":{"meaning":"坏掉的","example":"The radio is kaput."},"logged":{"meaning":"已记录的","example":"The team checked the logged data."},"oafish":{"meaning":"粗笨的","example":"His oafish behavior annoyed his guests."},"hidebound":{"meaning":"因循守旧的","example":"The hidebound committee refused to try a new plan."},"jaguar":{"meaning":"美洲虎","example":"The jaguar crossed a river in the rainforest."},"gardenia":{"meaning":"栀子花","example":"A white gardenia bloomed by the gate."},"hyena":{"meaning":"鬣狗","example":"The spotted hyena moved through the grass."},"auxin":{"meaning":"生长素","example":"The plant hormone auxin helps shoots bend toward light."},"scaffold":{"meaning":"脚手架","example":"The builders put up a scaffold beside the house."},"trailer":{"meaning":"拖车","example":"We hooked the trailer to the back of the car."},"blockbuster":{"meaning":"卖座大片","example":"The summer blockbuster filled theaters across the country."},"offal":{"meaning":"动物内脏","example":"The butcher sells offal as well as cuts of meat."},"gudgeon":{"meaning":"鮈鱼","example":"A gudgeon swam close to the stream bed."},"dotage":{"meaning":"年老昏聩","example":"In his dotage he often forgot where he lived."},"incumbency":{"meaning":"任期","example":"Two new parks opened during the mayor's incumbency."},"nonage":{"meaning":"未成年期","example":"A council ruled during the king's nonage."},"zilch":{"meaning":"什么都没有","example":"We looked everywhere and found zilch."},"underage":{"meaning":"未到法定年龄的","example":"The driver was underage.","pos":"adj."},"unscrupulousness":{"meaning":"不择手段","example":"The report exposed the trader's unscrupulousness."},"assessor":{"meaning":"评估员","example":"The assessor estimated the value of the house."},"centenary":{"meaning":"一百周年","example":"The school celebrated its centenary in May."},"candela":{"meaning":"坎德拉","example":"The candela is a unit of luminous intensity."},"iota":{"meaning":"极少量","example":"There was not an iota of evidence."},"scads":{"meaning":"大量","example":"We took scads of photos on our trip."},"tad":{"meaning":"一点儿","example":"The sleeves are a tad too long."},"carat":{"meaning":"克拉","example":"The stone weighs one carat."},"nibble":{"meaning":"小口咬","example":"She took a nibble of the cookie."},"drib":{"meaning":"少许","example":"The information came in dribs and drabs."},"discompose":{"meaning":"使不安","example":"Even loud noises could not discompose the speaker."},"enthral":{"meaning":"使着迷","example":"Adventure stories can enthral young readers."},"enthrall":{"meaning":"使着迷","example":"A good story can enthrall an audience."},"imprecate":{"meaning":"诅咒","example":"He began to imprecate vengeance on his enemies."},"interpolate":{"meaning":"插入","example":"The editor chose to interpolate a sentence here."},"nauseate":{"meaning":"使恶心","example":"Strong smells can nauseate passengers."},"obtrude":{"meaning":"强加","example":"Do not obtrude your views on others."},"pasteurize":{"meaning":"用巴氏法杀菌","example":"Dairies pasteurize milk."},"perjure":{"meaning":"作伪证","example":"The witness refused to perjure herself."},"profess":{"meaning":"声称","example":"They profess to care about the environment."},"propitiate":{"meaning":"安抚","example":"The villagers hoped to propitiate the angry king."},"pullulate":{"meaning":"大量繁殖","example":"Insects pullulate in warm weather."},"ravish":{"meaning":"使陶醉","example":"The melodies ravish the ear."},"recant":{"meaning":"公开撤回","example":"The writer refused to recant his statement."},"resurge":{"meaning":"再度兴起","example":"Interest in the sport may resurge next year."},"reverberate":{"meaning":"回响","example":"Voices reverberate in the cave."},"skillet":{"meaning":"平底煎锅","example":"We cooked the eggs in a skillet."},"sprinkler":{"meaning":"洒水器","example":"A sprinkler watered the lawn."},"hovel":{"meaning":"破屋","example":"The old hovel had a leaking roof."},"fretwork":{"meaning":"镂花细工","example":"The screen was decorated with wooden fretwork."},"painkiller":{"meaning":"止痛药","example":"The label identifies this medicine as a painkiller."},"shard":{"meaning":"碎片","example":"She found a shard of pottery in the soil."},"secateurs":{"meaning":"修枝剪","example":"The gardener carried a pair of secateurs."},"trophy":{"meaning":"奖杯","example":"The team lifted the trophy together."},"impresario":{"meaning":"演出组织者","example":"The impresario arranged a concert tour."},"incarnation":{"meaning":"化身","example":"Her friends called her the incarnation of kindness."},"inmate":{"meaning":"在押人员","example":"Each inmate had access to the prison library."},"loon":{"meaning":"潜鸟","example":"We heard a loon calling across the lake."},"mascot":{"meaning":"吉祥物","example":"A cheerful penguin is our team mascot."},"intermediary":{"meaning":"中间人","example":"The teacher acted as an intermediary between the two groups."},"gazetteer":{"meaning":"地名词典","example":"We checked the spelling of the town in a gazetteer."},"gadfly":{"meaning":"不断提出尖锐问题的人","example":"As a gadfly, she kept asking the council difficult questions."},"oligarch":{"meaning":"寡头","example":"The oligarch controlled several newspapers."},"presenter":{"meaning":"主持人","example":"The presenter introduced the first guest."},"proctor":{"meaning":"监考人","example":"The proctor handed out the test papers."},"pluralist":{"meaning":"多元主义者","example":"As a pluralist, she welcomed different opinions."},"egotist":{"meaning":"自我中心者","example":"The egotist talked only about his own success."},"filibuster":{"meaning":"阻挠议事的冗长发言","example":"The senator began a filibuster to delay the vote."},"botulism":{"meaning":"肉毒中毒","example":"The textbook explains the meaning of botulism."},"gusto":{"meaning":"热情","example":"The children sang with gusto."},"cogency":{"meaning":"说服力","example":"The evidence added to the cogency of her argument."},"discomfiture":{"meaning":"窘迫","example":"To his discomfiture, he forgot his lines."},"libido":{"meaning":"性欲","example":"The book explains the term libido in psychology."},"solicitude":{"meaning":"关切","example":"She thanked the nurse for her solicitude."},"stupor":{"meaning":"昏沉状态","example":"He lay in a stupor for several hours."},"bungle":{"meaning":"搞砸","example":"A careless mistake can make us bungle a simple task.","pos":"v."},"dipsomania":{"meaning":"酒瘾","example":"The old medical text uses the term dipsomania."},"pyromania":{"meaning":"纵火癖","example":"The glossary explains the term pyromania."},"fetish":{"meaning":"过分迷恋的事物","example":"He has a fetish for neatness."},"trepidation":{"meaning":"忐忑不安","example":"I stepped onto the stage with some trepidation."},"ague":{"meaning":"寒战","example":"A fit of ague left the traveler shivering."},"alms":{"meaning":"救济款物","example":"The traveler gave alms to the poor."},"attenuation":{"meaning":"衰减","example":"Distance causes the attenuation of sound."},"attrition":{"meaning":"逐渐消耗","example":"The conflict became a war of attrition."},"auspice":{"meaning":"预兆","example":"They took the calm sea as a good auspice."},"beatitude":{"meaning":"至福","example":"The poem describes a state of beatitude."},"blare":{"meaning":"刺耳的响声","example":"The blare of horns filled the street."},"cachexia":{"meaning":"恶病质","example":"The course explained the medical term cachexia."},"callisthenics":{"meaning":"徒手体操","example":"Our class does callisthenics every morning."},"callosity":{"meaning":"老茧","example":"A callosity formed on her palm."},"clinch":{"meaning":"近身搂抱","example":"The two boxers were locked in a clinch."},"concussion":{"meaning":"脑震荡","example":"The player suffered a mild concussion."},"convulsion":{"meaning":"剧变","example":"The novel explores a period of social convulsion."},"coquetry":{"meaning":"卖俏","example":"The novel describes an air of playful coquetry."},"declination":{"meaning":"赤纬","example":"The astronomer measured the declination of a star."},"derangement":{"meaning":"紊乱","example":"The report describes a derangement of normal functions."},"desuetude":{"meaning":"废弃不用","example":"The old custom fell into desuetude."},"devolution":{"meaning":"权力下放","example":"The plan called for the devolution of power to local councils."},"dither":{"meaning":"慌乱","example":"She was in a dither about the decision."},"divestiture":{"meaning":"资产剥离","example":"The company announced the divestiture of a subsidiary."},"echelon":{"meaning":"梯队","example":"The planes flew in echelon."},"espionage":{"meaning":"间谍活动","example":"The story centers on industrial espionage."},"espousal":{"meaning":"拥护","example":"Her espousal of equal rights won support."},"esurience":{"meaning":"强烈的饥饿感","example":"The meal satisfied the traveler's esurience."},"exogamy":{"meaning":"族外婚","example":"The essay explains the custom of exogamy."},"exoneration":{"meaning":"洗清嫌疑","example":"New evidence led to his exoneration."},"fatality":{"meaning":"死亡事件","example":"The report recorded one road fatality."},"feculence":{"meaning":"污浊","example":"The report described the feculence of the water."},"feint":{"meaning":"假动作","example":"The fencer made a quick feint to the left."},"gimmick":{"meaning":"噱头","example":"A clever advertising gimmick caught my attention."},"hassle":{"meaning":"麻烦","example":"Changing trains with heavy bags was a hassle."},"hiatus":{"meaning":"间断","example":"The band returned after a two-year hiatus."},"hustings":{"meaning":"竞选活动","example":"The candidate spent a week on the hustings."},"imminence":{"meaning":"即将到来","example":"The dark clouds warned of the imminence of a storm."},"immolation":{"meaning":"祭献","example":"The legend describes a ritual immolation."},"incrustation":{"meaning":"表面硬壳","example":"A white incrustation of salt formed on the rock."},"inroad":{"meaning":"侵入","example":"The sea made an inroad into the coast."},"laxity":{"meaning":"松懈","example":"Laxity in enforcing the rules caused problems."},"leprosy":{"meaning":"麻风病","example":"The chapter explains the history of leprosy."},"lesion":{"meaning":"病变","example":"The report described a skin lesion."},"libation":{"meaning":"奠酒","example":"The ancient ceremony included a libation."},"limbo":{"meaning":"悬而未决的状态","example":"The negotiations remained in limbo."},"lurch":{"meaning":"突然摇晃","example":"The bus stopped with a sudden lurch."},"magistracy":{"meaning":"地方司法官职位","example":"She accepted an appointment to the magistracy."},"marasmus":{"meaning":"消瘦型营养不良","example":"The book explains the term marasmus."},"mayhem":{"meaning":"大混乱","example":"The storm caused traffic mayhem."},"misadventure":{"meaning":"不幸遭遇","example":"The trip began with a minor misadventure."},"mongolism":{"meaning":"唐氏综合征的冒犯性旧称","example":"Use Down syndrome instead of the offensive old term mongolism."},"nidus":{"meaning":"滋生地","example":"The article described a nidus of infection."},"nonentity":{"meaning":"无足轻重的人","example":"He was once a political nonentity."},"obloquy":{"meaning":"公开指责","example":"The proposal drew public obloquy."},"opprobrium":{"meaning":"严厉谴责","example":"His actions attracted public opprobrium."},"ordination":{"meaning":"授圣职","example":"Many attended the ordination of a priest."},"osculation":{"meaning":"密切相切（几何）","example":"The geometry class studied the osculation of two curves."},"paternity":{"meaning":"生父身份","example":"The child's paternity was in dispute."},"peccadillo":{"meaning":"小过失","example":"Forgetting one name was a minor peccadillo."},"perfidy":{"meaning":"背信弃义","example":"His betrayal was an act of perfidy."},"perturbation":{"meaning":"扰动","example":"The model accounts for a small perturbation."},"precession":{"meaning":"进动","example":"The diagram shows the precession of Earth's axis."},"prehension":{"meaning":"抓握","example":"The hand allows the prehension of objects."},"proceeding":{"meaning":"诉讼程序","example":"The court began a legal proceeding."},"sinew":{"meaning":"肌腱","example":"A sinew connects a muscle to a bone."},"nirvana":{"meaning":"涅槃","example":"The book explains the idea of nirvana in Buddhism."},"stiletto":{"meaning":"细高跟鞋","example":"The heel of her stiletto caught in a crack."},"vestment":{"meaning":"礼袍","example":"The priest wore a white vestment."},"shack":{"meaning":"简陋小屋","example":"We found a wooden shack by the shore."},"psychosis":{"meaning":"精神病性障碍","example":"The glossary defines the term psychosis."},"xenophobe":{"meaning":"排外者","example":"The story shows how a xenophobe learned to question his prejudice."},"concision":{"meaning":"简洁","example":"We admire the clarity and concision of her writing."},"declamation":{"meaning":"慷慨陈词","example":"The actor delivered a dramatic declamation."},"subservient":{"meaning":"过分顺从的","example":"He was too subservient to question the decision."},"neurotic":{"meaning":"神经质的","example":"The character was neurotic about being late.","pos":"adj."},"unliterary":{"meaning":"缺乏文学性的","example":"She wrote in a plain, unliterary style."},"imprecation":{"meaning":"诅咒","example":"He muttered an imprecation as he left."},"propitiatory":{"meaning":"意在平息怒气的","example":"She offered a propitiatory smile."},"ravishment":{"meaning":"狂喜","example":"The poet described the ravishment of hearing the song."},"resurgent":{"meaning":"再度兴起的","example":"The resurgent team won its next three games."},"arboretum":{"meaning":"树木园","example":"The arboretum has hundreds of species of trees."},"abject":{"meaning":"极度糟糕的","example":"Their first attempt was an abject failure."},"putsch":{"meaning":"政变","example":"The government survived an attempted putsch."},"quietus":{"meaning":"终止","example":"The evidence put a quietus on the rumor."},"ramification":{"meaning":"衍生后果","example":"The report noted a possible ramification of the policy."},"rampage":{"meaning":"横冲直撞","example":"The escaped bull went on a rampage."},"ranching":{"meaning":"牧场畜牧业","example":"Cattle ranching is common in the region."},"recidivism":{"meaning":"再犯现象","example":"The report examined the rate of recidivism."},"reciprocation":{"meaning":"回报","example":"The story explores the reciprocation of kindness."},"riffle":{"meaning":"浅滩急流","example":"The stream flowed over a rocky riffle."},"safari":{"meaning":"野外观兽之旅","example":"We went on safari to photograph elephants."},"salvo":{"meaning":"齐射","example":"The ceremony began with a ceremonial salvo."},"satiety":{"meaning":"饱足","example":"The meal brought a sense of satiety."},"scathe":{"meaning":"损害","example":"The travelers escaped without scathe."},"sceptre":{"meaning":"权杖","example":"The queen held a royal sceptre."},"sepsis":{"meaning":"脓毒症","example":"The class studied the medical term sepsis."},"shambles":{"meaning":"一片混乱","example":"The kitchen was a complete shambles."},"shot":{"meaning":"枪声","example":"The starting shot rang out across the track."},"skit":{"meaning":"幽默短剧","example":"The students performed a comedy skit."},"strum":{"meaning":"扫弦声","example":"The soft strum of a guitar filled the room."},"swig":{"meaning":"一大口","example":"The runner took a swig of water."},"taking":{"meaning":"拿取","example":"The sign prohibited the taking of stones from the beach."},"tonicity":{"meaning":"张性","example":"The class compared the tonicity of two solutions."},"travail":{"meaning":"艰辛","example":"They succeeded after months of travail."},"tuberculosis":{"meaning":"结核病","example":"The chapter discusses tuberculosis."},"uptake":{"meaning":"摄取量","example":"The chart shows oxygen uptake during exercise."},"wavelet":{"meaning":"小波","example":"We used a wavelet to analyze the sound."},"whoosh":{"meaning":"呼啸声","example":"We heard the whoosh of passing air."},"allegation":{"meaning":"未经证实的指控","example":"The school investigated an allegation of unfair treatment."},"anticlimax":{"meaning":"令人失望的结局","example":"After all the excitement, the ending was an anticlimax."},"assize":{"meaning":"巡回法庭","example":"The judge presided over the county assize."},"barrage":{"meaning":"密集的一连串","example":"The coach faced a barrage of questions."},"bravo":{"meaning":"喝彩声","example":"The audience greeted the soloist with a loud bravo."},"bravura":{"meaning":"高超技艺","example":"The pianist played with remarkable bravura."},"cachet":{"meaning":"声望","example":"The award gave the brand a certain cachet."},"cadenza":{"meaning":"华彩乐段","example":"The soloist played a brilliant cadenza."},"cantata":{"meaning":"康塔塔","example":"The choir performed a short cantata."},"chevron":{"meaning":"V形图案","example":"The road sign showed a bright yellow chevron."},"clout":{"meaning":"影响力","example":"The trade group has considerable political clout."},"cognomen":{"meaning":"别称","example":"The poet wrote under a Latin cognomen."},"corrigendum":{"meaning":"一则勘误","example":"The editor published a corrigendum to the article."},"counterpoint":{"meaning":"对位法","example":"The class studied harmony and counterpoint."},"cynosure":{"meaning":"众人注目的焦点","example":"The young pianist was the cynosure of all eyes."},"demagoguery":{"meaning":"蛊惑民众的手法","example":"The essay criticized political demagoguery."},"enunciation":{"meaning":"吐字","example":"The actor practiced clear enunciation of each syllable."},"fanfare":{"meaning":"号角齐鸣","example":"The ceremony opened with a fanfare of trumpets."},"fracas":{"meaning":"激烈争吵","example":"A fracas broke out over the result."},"fulmination":{"meaning":"猛烈抨击","example":"The speech was a fulmination against corruption."},"gamut":{"meaning":"全部范围","example":"The samples covered the full gamut of colors."},"gerontology":{"meaning":"老年学","example":"She earned a degree in gerontology."},"histrionics":{"meaning":"夸张做作的表现","example":"His dramatic histrionics annoyed the audience."},"howler":{"meaning":"可笑的大错","example":"I made a terrible howler in my answer."},"antilogy":{"meaning":"自相矛盾","example":"The critic found an antilogy in the final argument."},"antiquarianism":{"meaning":"古物研究","example":"Her passion for antiquarianism began with a collection of old coins."},"apoplectic":{"meaning":"怒不可遏的","example":"The coach was apoplectic with rage after the unfair call.","pos":"adj."},"arrear":{"meaning":"欠款","example":"The rent was one month in arrear."},"backset":{"meaning":"倒退","example":"The storm was a temporary backset for the project."},"barranca":{"meaning":"陡壁峡谷","example":"A narrow stream ran through the barranca."},"blandishments":{"meaning":"劝诱的甜言蜜语","example":"She resisted the seller's blandishments."},"brume":{"meaning":"薄雾","example":"A soft brume hung over the lake at dawn."},"calotte":{"meaning":"贴头小圆帽","example":"He wore a black calotte that fitted snugly over his head."},"calvinism":{"meaning":"加尔文主义","example":"The class studied the history of Calvinism in Europe."},"campanology":{"meaning":"钟学与鸣钟术","example":"Her interest in church bells led her to study campanology."},"canzonet":{"meaning":"抒情短曲","example":"The choir sang a lively Italian canzonet."},"carfax":{"meaning":"十字路口","example":"The four streets met at the carfax."},"cark":{"meaning":"烦恼","example":"The old poem describes a life free from cark and care."},"catholicism":{"meaning":"天主教","example":"The museum explores the history of Catholicism in the region."},"chappy":{"meaning":"家伙","example":"Our new neighbor is a cheerful chappy."},"claqueur":{"meaning":"受雇喝彩者","example":"The theater hired a claqueur to lead the applause."},"clinquant":{"meaning":"仿金箔","example":"The costume glittered with strips of clinquant."},"coacervate":{"meaning":"凝聚层","example":"The scientist observed a tiny coacervate droplet."},"coble":{"meaning":"平底小渔船","example":"The fishers pulled their coble onto the beach."},"compages":{"meaning":"整体结构","example":"The beams formed the compages of the roof."},"compellation":{"meaning":"称呼","example":"The letter began with a formal compellation."},"concinnity":{"meaning":"和谐之美","example":"The critic praised the concinnity of the poem."},"conte":{"meaning":"短篇故事","example":"In class we read a French conte about a fox."},"corniche":{"meaning":"悬崖公路","example":"The coastal corniche offered a fine view of the sea."},"covin":{"meaning":"共谋欺骗","example":"The old tale describes a covin to cheat a merchant."},"cribber":{"meaning":"抄袭者","example":"The teacher caught a cribber copying answers."},"cringing":{"meaning":"畏缩的","example":"A cringing dog hid behind the door.","pos":"adj."},"cultch":{"meaning":"牡蛎附着基质","example":"Old shells make useful cultch for young oysters."},"daltonism":{"meaning":"红绿色盲","example":"The textbook describes daltonism as a form of color blindness."},"daubster":{"meaning":"拙劣的画匠","example":"The critic dismissed the painter as a daubster."},"decumbence":{"meaning":"横卧状态","example":"The drawing shows the decumbence of the plant's stem."},"delitescence":{"meaning":"潜伏状态","example":"The old text called this period of concealment delitescence."},"dentures":{"meaning":"假牙","example":"My grandfather keeps his dentures in a small case."},"digamy":{"meaning":"再婚","example":"The historian found the term digamy in a text about second marriages."},"doit":{"meaning":"荷兰旧铜币","example":"The museum displayed a tiny copper coin called a doit."},"dryasdust":{"meaning":"枯燥的学究","example":"The novelist made the old scholar a comic dryasdust."},"earthiness":{"meaning":"泥土气息","example":"We enjoyed the earthiness of the fresh mushrooms."},"ectype":{"meaning":"复制品","example":"The vase is an ectype of an older design."},"elegiac":{"meaning":"哀歌般的","example":"The poem ends on an elegiac note.","pos":"adj."},"encomiast":{"meaning":"赞美者","example":"The king's encomiast praised his courage."},"energumen":{"meaning":"传说中被附身的人","example":"In the old tale, the villagers called the stranger an energumen."},"exhaustiveness":{"meaning":"详尽性","example":"The judges praised the exhaustiveness of her research."},"fantod":{"meaning":"不安","example":"A sudden fantod made him jump at every sound."},"filings":{"meaning":"锉屑","example":"A magnet attracted the iron filings."},"flamdoodle":{"meaning":"胡言乱语","example":"She dismissed the silly story as flamdoodle."},"flasket":{"meaning":"小细颈瓶","example":"The traveler carried a flasket of water."},"fogram":{"meaning":"老古板","example":"The comedy features a fogram who dislikes every new invention."},"footle":{"meaning":"虚度光阴","example":"We have no time to footle about today.","pos":"v."},"germen":{"meaning":"萌芽（旧称）","example":"The old text called the tiny living germ a germen."},"gigmanity":{"meaning":"市侩作风","example":"The writer mocked the gigmanity of people who valued wealth above all else."},"gleanings":{"meaning":"零星搜集的资料","example":"The book contains gleanings from old letters and diaries."},"goggle":{"meaning":"瞪大眼睛看","example":"The children began to goggle at the strange machine.","pos":"v."},"gorgon":{"meaning":"蛇发女妖","example":"A Gorgon appears in the Greek myth."},"gravamen":{"meaning":"申诉要点","example":"The gravamen of the complaint was the lack of notice."},"grig":{"meaning":"快活的人","example":"The child was as merry as a grig."},"grueling":{"meaning":"令人筋疲力尽的","example":"They needed a rest after the grueling climb.","pos":"adj."},"gruntling":{"meaning":"小猪","example":"A tiny gruntling followed its mother around the pen."},"gynaecocracy":{"meaning":"女性统治","example":"The book uses the term gynaecocracy for rule by women."},"hector":{"meaning":"盛气凌人地欺压","example":"The older boys tried to hector the younger players.","pos":"v."},"illuminati":{"meaning":"光明会","example":"The historian studied the Illuminati of eighteenth-century Bavaria."},"incorrigibility":{"meaning":"屡教不改","example":"The story shows the incorrigibility of a boy who never stops playing tricks."},"jacal":{"meaning":"泥木小屋","example":"The family built a jacal with wooden poles and mud."},"jesus":{"meaning":"耶稣","example":"The museum displayed a painting of Jesus."},"jettison":{"meaning":"抛掉","example":"The crew had to jettison part of the cargo.","pos":"v."},"jiltee":{"meaning":"被恋人抛弃的人","example":"In the story, the jiltee receives a farewell letter."},"jumbo":{"meaning":"特大的","example":"A jumbo jet flew over the airport.","pos":"adj."},"knurl":{"meaning":"滚花凸纹","example":"A fine knurl on the handle made it easier to grip."},"larvae":{"meaning":"幼虫","example":"The larvae fed on fresh leaves."},"latifundium":{"meaning":"大庄园","example":"The Roman latifundium covered a vast area."},"laud":{"meaning":"赞扬","example":"The judges began to laud her courage.","pos":"v."},"laudation":{"meaning":"赞美","example":"His speech was a laudation of the winning team."},"lentitude":{"meaning":"缓慢","example":"The lentitude of the procession tested our patience."},"loco":{"meaning":"疯草病","example":"The rancher knew that eating locoweed could cause loco in horses."},"lurk":{"meaning":"潜伏","example":"A cat may lurk in the shadows.","pos":"v."},"lynch":{"meaning":"用私刑杀害","example":"The sheriff stopped a mob that wanted to lynch a prisoner.","pos":"v."},"malison":{"meaning":"诅咒","example":"The old ballad tells of a malison cast upon a castle."},"mammonism":{"meaning":"拜金主义","example":"The writer criticized the mammonism of people who worshipped wealth."},"mansuetude":{"meaning":"温和","example":"The teacher was known for her mansuetude and patience."},"marxism":{"meaning":"马克思主义","example":"The class studied the history of Marxism."},"maudlin":{"meaning":"过于感伤的","example":"The film had a maudlin ending.","pos":"adj."},"methodism":{"meaning":"基督教卫理宗","example":"The class studied the history of Methodism in England."},"mimetism":{"meaning":"拟态","example":"The exhibit showed protective mimetism in insects."},"minacity":{"meaning":"威胁性","example":"The minacity of his tone made us uneasy."},"misoneist":{"meaning":"厌恶新事物的人","example":"A misoneist might resist even a useful invention."},"misprision":{"meaning":"误解","example":"The critic pointed out a misprision of the poem."},"mopery":{"meaning":"闲荡","example":"The old dictionary listed mopery as a word for idling."},"mordent":{"meaning":"波音（音乐）","example":"The pianist played a quick mordent on the final note."},"morphemics":{"meaning":"语素学","example":"Morphemics deals with the meaningful parts of words."},"mort":{"meaning":"猎物已死的号角声","example":"In the old story the hunter sounded the mort."},"moulder":{"meaning":"逐渐霉烂","example":"The damp books began to moulder in the cellar.","pos":"v."},"muckrake":{"meaning":"揭露丑闻","example":"Some reporters chose to muckrake in order to expose corruption.","pos":"v."},"munitions":{"meaning":"军火","example":"The factory once produced munitions."},"muscology":{"meaning":"藓类植物学","example":"The old book uses muscology for the study of mosses."},"neodoxy":{"meaning":"新学说","example":"The writer compared neodoxy with established doctrine."},"nepenthe":{"meaning":"忘忧药","example":"In the ancient tale, nepenthe made people forget their sorrow."},"nodus":{"meaning":"症结","example":"The final clue revealed the nodus of the problem."},"nonsuit":{"meaning":"诉讼终止","example":"The court considered a motion for nonsuit."},"nuclei":{"meaning":"原子核","example":"The nuclei of atoms contain protons."},"nugae":{"meaning":"琐事","example":"The author called these short pieces literary nugae."},"nuptial":{"meaning":"婚礼的","example":"The couple exchanged nuptial vows.","pos":"adj."},"obstinateness":{"meaning":"固执","example":"His obstinateness made it hard to reach an agreement."},"occidental":{"meaning":"西方的","example":"The old book uses the term occidental art.","pos":"adj."},"ogle":{"meaning":"肆意盯着看","example":"It is impolite to ogle strangers.","pos":"v."},"olericulture":{"meaning":"蔬菜栽培","example":"Olericulture is the branch of horticulture concerned with vegetables."},"ombrometer":{"meaning":"雨量计","example":"A simple ombrometer measured the rainfall."},"orexis":{"meaning":"欲望","example":"The old text used orexis to mean appetite or desire."},"overmeasure":{"meaning":"过量","example":"An overmeasure of caution delayed the journey."},"parol":{"meaning":"口头的","example":"The old contract referred to a parol agreement.","pos":"adj."},"paysage":{"meaning":"风景画","example":"The artist painted a paysage of the French countryside."},"penetralia":{"meaning":"内部密室","example":"The explorers reached the penetralia of the ancient temple."},"pernoctation":{"meaning":"过夜","example":"The old account mentions a pernoctation at an inn."},"phenom":{"meaning":"非凡人才","example":"The young tennis phenom won the tournament."},"picayunish":{"meaning":"琐碎的","example":"The committee dismissed a picayunish objection.","pos":"adj."},"pincers":{"meaning":"钳子","example":"She pulled out the nail with a pair of pincers."},"poetaster":{"meaning":"蹩脚诗人","example":"The critic called the writer a poetaster."},"preem":{"meaning":"首映","example":"The magazine called the film's first showing its preem."},"prelibation":{"meaning":"预先体验","example":"The visit was a prelibation of the joys to come."},"prier":{"meaning":"刺探者","example":"A nosy prier listened at the door."},"prix":{"meaning":"大奖","example":"They watched a Grand Prix race."},"purlieus":{"meaning":"周围地区","example":"They explored the purlieus of the castle."},"purposiveness":{"meaning":"目的性","example":"We could see the purposiveness of each step in the plan."},"pyjamas":{"meaning":"睡衣裤","example":"He wore a pair of striped pyjamas."},"raff":{"meaning":"杂物","example":"A raff of broken branches floated downstream."},"randan":{"meaning":"三人四桨划法","example":"The rowing crew practiced randan with four oars."},"reflet":{"meaning":"反射的光泽","example":"The glazed bowl had a metallic reflet."},"scarification":{"meaning":"种皮刻伤","example":"Seed scarification can help water reach the inside of a hard seed."},"schismatic":{"meaning":"引起分裂的","example":"The historian studied a schismatic movement within the church.","pos":"adj."},"scissor":{"meaning":"交叉开合","example":"The dancer began to scissor her legs in the air.","pos":"v."},"scram":{"meaning":"赶快走开","example":"The cat saw us and decided to scram.","pos":"v."},"shallop":{"meaning":"小舟","example":"A small shallop carried the sailors to shore."},"sizzler":{"meaning":"酷热的一天","example":"Today is a real sizzler."},"sleave":{"meaning":"未捻合的丝线","example":"The old poem mentions tangled sleave."},"slosh":{"meaning":"晃荡溅出","example":"Water began to slosh over the rim.","pos":"v."},"smutch":{"meaning":"污迹","example":"A smutch of soot marked his cheek."},"spinosity":{"meaning":"多刺的特征","example":"The botanist noted the spinosity of the cactus."},"springe":{"meaning":"圈套","example":"The bird escaped from the springe."},"staccato":{"meaning":"断奏","example":"She practiced staccato at the piano."},"storiette":{"meaning":"小故事","example":"The magazine published a storiette about a penguin."},"subreption":{"meaning":"隐瞒实情骗取","example":"The old text describes a favor obtained by subreption."},"tache":{"meaning":"斑点","example":"The painter added a tache of red to the canvas."},"talkathon":{"meaning":"马拉松式长谈","example":"The radio station hosted a talkathon that lasted all night."},"tecnology":{"meaning":"儿童研究（旧词表用语）","example":"The old glossary lists tecnology under child studies."},"threnode":{"meaning":"哀歌","example":"The poet wrote a threnode in memory of a friend."},"tractate":{"meaning":"专论","example":"The philosopher wrote a tractate on ethics."},"trendsetter":{"meaning":"引领潮流的人","example":"Her bold designs made her a fashion trendsetter."},"trouvaille":{"meaning":"意外发现的珍品","example":"The rare first edition was a real trouvaille."},"tutelary":{"meaning":"守护的","example":"The legend tells of a tutelary spirit that protects the village.","pos":"adj."},"vinculum":{"meaning":"数学横线","example":"A vinculum can mark the repeating digits of a decimal."},"witling":{"meaning":"卖弄小聪明的人","example":"The witling kept telling jokes that nobody found funny."},"yeanling":{"meaning":"小羊","example":"A yeanling stood beside its mother."},"zeitgeist":{"meaning":"时代精神","example":"The song captured the zeitgeist of the 1960s."},"ethnography":{"meaning":"民族志","example":"She wrote an ethnography of a fishing community."},"anticyclone":{"meaning":"反气旋","example":"An anticyclone brought clear skies to the region."},"monotone":{"meaning":"单一音调","example":"He read the entire notice in a monotone."},"technocrat":{"meaning":"技术官僚","example":"The engineer became a technocrat responsible for public transport."},"chronometer":{"meaning":"精密计时器","example":"The sailors carried a marine chronometer."},"aerostat":{"meaning":"浮空器","example":"The tethered balloon is a type of aerostat."},"sentimentalize":{"meaning":"感伤地美化","example":"Some stories sentimentalize the past."},"phonic":{"meaning":"语音的","example":"The teacher explained the phonic link between letters and sounds."},"cacophony":{"meaning":"刺耳的杂音","example":"The street was filled with a cacophony of horns."},"moxie":{"meaning":"胆量","example":"It took moxie to sing alone on stage."},"munificence":{"meaning":"慷慨大方","example":"The new library was built thanks to her munificence."},"oomph":{"meaning":"活力","example":"The song needs a bit more oomph."},"panache":{"meaning":"潇洒的风度","example":"The pianist played with panache."},"poignancy":{"meaning":"感人至深","example":"The final scene has a special poignancy."},"quirk":{"meaning":"怪癖","example":"Collecting old keys is his little quirk."},"raciness":{"meaning":"生动活泼","example":"The raciness of the dialogue kept our attention."},"vibrancy":{"meaning":"活力","example":"We loved the vibrancy of the city."},"promptness":{"meaning":"及时","example":"The farmer thanked her for the promptness of her reply."},"stamina":{"meaning":"耐力","example":"It takes stamina to finish a marathon."},"twinge":{"meaning":"一阵刺痛","example":"I felt a twinge in my knee."},"hardihood":{"meaning":"勇气","example":"Few had the hardihood to question the ruling."},"emaciation":{"meaning":"极度消瘦","example":"The guide described signs of emaciation in the rescued dog."},"vexation":{"meaning":"恼怒","example":"To my vexation, I had left the book at home."},"polygamy":{"meaning":"多配偶制"},"polygamous":{"meaning":"多配偶的"},"regolith":{"meaning":"风化层"},"reelect":{"meaning":"再次选举使连任"},"loosen":{"meaning":"使松动"},"sterilize":{"meaning":"灭菌"},"choreography":{"meaning":"编舞"},"secrecy":{"meaning":"保密"},"alga":{"meaning":"藻（单数）","phonetic":"/ˈælɡə/"},"cryptogram":{"meaning":"密文"},"archaeocyte":{"meaning":"海绵原细胞"},"bantu":{"meaning":"班图诸语言"},"beringia":{"meaning":"白令陆桥地区"},"bryn":{"meaning":"布林（人名）"},"colosseum":{"meaning":"罗马斗兽场"},"conestoga":{"meaning":"康尼斯托加大篷马车"},"duchenne":{"meaning":"杜兴（姓氏）"},"dutchman":{"meaning":"荷兰男子"},"erie":{"meaning":"伊利湖（地名）"},"himalaya":{"meaning":"喜马拉雅山脉"},"hydroxyapatite":{"meaning":"羟基磷灰石"},"luce":{"meaning":"狗鱼"},"megafossil":{"meaning":"宏观化石"},"midocean":{"meaning":"大洋中部"},"midwest":{"meaning":"美国中西部","phonetic":"/ˌmɪdˈwest/"},"mongolia":{"meaning":"蒙古国"},"morris":{"meaning":"莫里斯舞"},"mutoscope":{"meaning":"手摇活动视镜"},"neurospora":{"meaning":"脉孢菌属"},"nonself":{"meaning":"非自身成分"},"outwash":{"meaning":"冰水沉积物"},"pointe":{"meaning":"足尖技巧"},"suburbanization":{"meaning":"郊区化"},"varve":{"meaning":"年纹层"},"yale":{"meaning":"耶鲁大学"},"fanners":{"phonetic":"/ˈfænərz/"},"cenotes":{"phonetic":"/sɪˈnoʊteɪz/"},"storehouses":{"phonetic":"/ˈstɔːrhaʊzɪz/"},"watercourses":{"phonetic":"/ˈwɔːtərkɔːrsɪz/"},"comestibles":{"phonetic":"/kəˈmestəbəlz/"},"columbia":{"phonetic":"/kəˈlʌmbiə/"},"connecticut":{"phonetic":"/kəˈnetɪkət/"},"gobi":{"phonetic":"/ˈɡoʊbi/"},"fletcher":{"phonetic":"/ˈfletʃər/"},"idiocy":{"meaning":"愚蠢","example":"We discussed the idiocy of wasting clean water."},"imago":{"meaning":"成虫","example":"The winged adult is called the imago."},"interpolation":{"meaning":"插值","example":"The missing value was estimated by interpolation."},"libretto":{"meaning":"歌剧脚本","example":"The composer read the libretto of the new opera."},"ligature":{"meaning":"连字","example":"The font uses a ligature for the two letters."},"lingo":{"meaning":"地方话","example":"Visitors quickly learned the local lingo."},"locution":{"meaning":"表达方式","example":"The teacher explained an unusual English locution."},"lucubration":{"meaning":"苦心钻研的著作","example":"The scholar submitted a lengthy lucubration."},"madrigal":{"meaning":"牧歌","example":"The choir sang a Renaissance madrigal."},"motet":{"meaning":"经文歌","example":"The choir performed a Renaissance motet."},"orthopedics":{"meaning":"骨科","example":"The hospital has a department of orthopedics."},"ovation":{"meaning":"热烈掌声","example":"The audience gave the performers a standing ovation."},"paleography":{"meaning":"古文字学","example":"The course introduced students to paleography."},"parody":{"meaning":"戏仿","example":"The students wrote a parody of a popular play."},"pastiche":{"meaning":"仿作","example":"The room was a pastiche of several design styles."},"patter":{"meaning":"淅沥声","example":"I heard the patter of rain on the roof."},"propagation":{"meaning":"繁殖","example":"The garden offers classes in plant propagation."},"prowess":{"meaning":"高超本领","example":"The team is known for its defensive prowess."},"pungency":{"meaning":"辛辣味","example":"Fresh ginger has a distinctive pungency."},"quibble":{"meaning":"小异议","example":"I have one minor quibble about the wording."},"recantation":{"meaning":"公开撤回","example":"The statement was a recantation of an earlier claim."},"recitation":{"meaning":"朗诵","example":"The concert included a poetry recitation."},"screed":{"meaning":"冗长的议论","example":"He wrote a long screed about traffic."},"sparring":{"meaning":"拳击对练","example":"A good sparring partner helps a boxer improve."},"spiel":{"meaning":"推销说辞","example":"The salesperson began a familiar sales spiel."},"splurge":{"meaning":"奢侈消费","example":"The fancy dinner was a birthday splurge."},"subterfuge":{"meaning":"欺骗手段","example":"The trick was a clever subterfuge."},"thesaurus":{"meaning":"同义词词典","example":"Use a thesaurus to find a similar word."},"tiff":{"meaning":"小争吵","example":"The friends had a minor tiff over lunch."},"tome":{"meaning":"厚重的大书","example":"She borrowed a thick tome on history."},"vindication":{"meaning":"证明正确","example":"The results were a vindication of her theory."},"scurvy":{"meaning":"坏血病","example":"Vitamin C helps prevent scurvy.","pos":"n."},"waver":{"meaning":"动摇","example":"Her confidence began to waver.","pos":"v."},"disagreeable":{"meaning":"令人不快的","example":"There was a disagreeable smell in the room."},"empirically":{"meaning":"依据观察或实验","example":"The team tested its theory empirically."},"impassive":{"meaning":"面无表情的","example":"Her impassive face showed no reaction at all."},"lusty":{"meaning":"强劲有力的","example":"The crowd gave a lusty cheer."},"nonchalantly":{"meaning":"若无其事地","example":"He waved nonchalantly as the train left."},"restiveness":{"meaning":"烦躁不安","example":"The long delay caused restiveness in the crowd."},"sensuality":{"meaning":"感官享受","example":"The critic praised the sensuality of the rich colors and textures."},"splashy":{"meaning":"鲜艳夺目的","example":"He wore a splashy orange shirt."},"unworldly":{"meaning":"超凡脱俗的","example":"The music had an unworldly beauty."},"zesty":{"meaning":"味道鲜明的","example":"The sauce had a zesty lemon flavor."},"rehash":{"meaning":"改头换面地重复","example":"Please don't rehash the same old arguments."},"alignment":{"meaning":"结盟","example":"The two parties announced a new political alignment."},"armada":{"meaning":"庞大的舰队","example":"An armada of ships filled the bay."},"atonement":{"meaning":"赎罪","example":"He made atonement for his misdeeds."},"autarchy":{"meaning":"专制统治","example":"The historian described a period of political autarchy."},"backlog":{"meaning":"积压的工作","example":"We stayed late to clear the backlog of orders."},"bosk":{"meaning":"小树林","example":"A shady bosk of oaks stood near the river."},"brigade":{"meaning":"旅（军队）","example":"The general inspected the brigade."},"brokerage":{"meaning":"经纪公司","example":"Turn right at the sign for the stock brokerage."},"caucus":{"meaning":"党团会议","example":"The party held a caucus to choose a leader."},"cavalcade":{"meaning":"行进的队列","example":"A cavalcade of cars passed the school."},"clientele":{"meaning":"顾客群","example":"The restaurant attracts a young clientele."},"clique":{"meaning":"排外的小圈子","example":"A small clique left the new students out."},"commonwealth":{"meaning":"联邦","example":"The islands agreed to form a commonwealth."},"communism":{"meaning":"共产主义","example":"We learned about communism in history class."},"convoy":{"meaning":"护送车队","example":"A convoy of trucks delivered fresh water."},"cordon":{"meaning":"警戒线","example":"Police formed a cordon between the two crowds."},"coterie":{"meaning":"小圈子","example":"We formed a small literary coterie."},"dalliance":{"meaning":"短暂的恋情","example":"The story describes a brief summer dalliance."},"disengagement":{"meaning":"脱离","example":"The agreement led to disengagement from the conflict."},"ensemble":{"meaning":"合奏团","example":"The string ensemble played together beautifully."},"farrago":{"meaning":"杂乱的混合物","example":"He offered a farrago of excuses."},"genome":{"meaning":"基因组","example":"The book describes the human genome."},"government":{"meaning":"政府","example":"The government opened a new museum."},"hegemony":{"meaning":"霸权","example":"The chapter discusses cultural hegemony."},"insurer":{"meaning":"保险公司","example":"The insurer paid for the repairs."},"judicature":{"meaning":"司法制度","example":"The class discussed the country's system of judicature."},"jurisprudence":{"meaning":"法学","example":"She studied jurisprudence at college."},"knighthood":{"meaning":"爵士头衔","example":"The scientist received a knighthood for his work."},"levee":{"meaning":"防洪堤","example":"The levee held back the rising river."},"matriarchy":{"meaning":"母权制","example":"In a matriarchy, women hold the main positions of power."},"monocracy":{"meaning":"一人专政","example":"In a monocracy, one person holds supreme power."},"panoply":{"meaning":"丰富多彩的一系列","example":"A panoply of colorful flags filled the square."},"perfectionist":{"meaning":"完美主义者","example":"As a perfectionist, she checked every detail twice."},"plenum":{"meaning":"全体会议","example":"The committee held a plenum in June."},"pontificate":{"meaning":"自以为是地高谈阔论","example":"He liked to pontificate about politics.","pos":"v."},"portfolio":{"meaning":"作品集","example":"She prepared a portfolio of her drawings."},"posse":{"meaning":"一队人","example":"The sheriff gathered a posse to search the area."},"rabble":{"meaning":"乌合之众","example":"The angry crowd turned into a noisy rabble."},"retinue":{"meaning":"随行人员","example":"The queen arrived with her retinue."},"shoal":{"meaning":"浅滩","example":"The boat got stuck on a shoal."},"solicitor":{"meaning":"事务律师","example":"The family asked a solicitor for legal advice."},"spinney":{"meaning":"小片树林","example":"A path led into a small spinney."},"system":{"meaning":"系统","example":"The school installed a new heating system."},"tableau":{"meaning":"生动的场景","example":"The actors formed a tableau of village life."},"totem":{"meaning":"图腾","example":"The eagle was the clan's totem."},"tribunal":{"meaning":"专门法庭","example":"An independent tribunal heard the case."},"vanguard":{"meaning":"先锋","example":"These engineers were in the vanguard of the new field."},"industrialism":{"meaning":"工业主义"},"midlatitude":{"meaning":"中纬度地区"},"pullman":{"meaning":"普尔曼卧车"},"pithy":{"meaning":"言简意赅的"},"outwork":{"meaning":"在家承接的工作"},"scandalous":{"meaning":"令人愤慨的"},"tactful":{"meaning":"有分寸的"},"pithiness":{"meaning":"言简意赅"},"shindy":{"meaning":"吵闹声"},"unhappy":{"meaning":"不快乐的"},"draughty":{"meaning":"漏风的"},"beefy":{"meaning":"健壮的"},"involuntary":{"meaning":"不由自主的"},"incorporeal":{"meaning":"无实体的"},"comprehensively":{"meaning":"全面地"},"felonious":{"meaning":"涉及重罪的"},"stodgy":{"meaning":"古板乏味的"},"suavity":{"meaning":"温文尔雅"},"suave":{"meaning":"温文尔雅的"},"stodge":{"meaning":"厚重难消化的食物"},"pike":{"meaning":"狗鱼"},"buzzard":{"meaning":"鵟（猛禽）"},"impatient":{"meaning":"不耐烦的"},"manifold":{"meaning":"多方面的","pos":"adj.","example":"The benefits of regular exercise are manifold."},"ply":{"meaning":"层（纸或布等）","example":"Each ply of the paper is very thin."},"plough":{"example":"The farmer used a plough to turn the soil."},"tack":{"example":"She used a tack to pin the map to the wall."},"mould":{"example":"Pour the warm chocolate into the mould."},"shingle":{"example":"A small shingle outside the door bore the name of the clinic."},"spat":{"example":"They had a brief spat over whose turn it was."},"shackle":{"example":"The new law freed them from the shackles of debt."},"sliver":{"meaning":"细薄的一片","example":"A sliver of moon was visible through the clouds."},"offense":{"example":"The officer explained why speeding is a traffic offense."},"mug":{"meaning":"大口杯"},"freak":{"meaning":"狂热爱好者","example":"My brother is a fitness freak who runs every morning."},"monstrosity":{"meaning":"奇丑的东西","example":"Many neighbors called the ugly new building a monstrosity."},"clash":{"example":"A clash of opinions led to a long debate."}};
for(const w of library26){const key=w.word.toLowerCase();if(Object.hasOwn(tipFixes29,key))Object.assign(w,tipFixes29[key])}
const exams26={cet4:data255("exam_cet4",23315,10883,3243639894),cet6:data255("exam_cet6",20581,9701,1975381269),sat:data255("exam_sat",24252,11222,3297490230),gre:data255("exam_gre",55750,24812,2371486196)};
const examSets26=new Map(Object.entries(exams26).map(([code,ids])=>[code,new Set(ids)]));
const inToefl26=w=>typeof w?.id==='number'&&w.id<=WORDS.length;
function examFor26(w){
  const id=save.settings.deck;
  if(examSets26.get(id)?.has(w.id))return id;
  if(!inToefl26(w))for(const [key,set] of examSets26)if(set.has(w.id))return key;
  return '';
}

// 不进入学习池的备用干扰项。用于只剩少数未掌握词或导入的超小词库。
const SPARES=[['raincoat','雨衣'],['peach','桃子'],['wristwatch','手表'],['teacup','茶杯'],['shoelace','鞋带'],
  ['snowflake','雪花'],['sandcastle','沙堡'],['mailbox','邮箱'],['lampshade','灯罩'],['cucumber','黄瓜'],
  ['doorbell','门铃'],['paperclip','回形针'],['pillowcase','枕套'],['teaspoon','茶匙'],['tulip','郁金香'],
  ['pancake','薄煎饼'],['saucer','茶托'],['cardboard','硬纸板'],['pineapple','菠萝'],['jigsaw','拼图']]
  .map(([word,meaning],i)=>({id:'extra'+i,word,meaning,pos:'n.'}));
const bySpelling=new Map(library26.map(w=>[w.word.toLowerCase(),w.id])),knownSpellings=new Set(bySpelling.keys());
const otherSenses = data255('otherSenses',720993,315852,677821016);
const glossary25 = data255('glossary25',292495,93512,2322031834);
// 把有明确词性的增量合到共用词典。按词头覆盖，避免勘误后旧义被重复追加。
const studyDelta29=data255('senses29',440059,146924,481132471);
for(const [id,rows] of Object.entries(studyDelta29))glossary25[id]=rows;
// 新收录的各义项均加入避歧，不更改墙面文字，也绝不用来替换题目的答案。
function aliasKey29(s){return s.replace(/[（(].*?[）)]/g,'').replace(/[的地了]$/,'').replace(/[（）()、，；,;…·\s]/g,'')||s}
function alias29(id,m){
  let aliases=otherSenses[id]||'|';
  for(const part of m.split(/[；;，、]/)){
    const key=aliasKey29(part);
    if(key&&!aliases.includes('|'+key+'|'))aliases+=key+'|';
  }
  otherSenses[id]=aliases;
}
for(const [id,rows] of Object.entries(glossary25))for(const [,m] of rows)alias29(id,m);
const heteronyms25 = data255('heteronyms25',22926,9314,1819508194);
for(const [name,rows] of Object.entries(heteronyms25)){
  const id=bySpelling.get(name.toLowerCase());
  if(id)for(const [,,m] of rows)alias29(id,m);
}
const examplesPack25 = index255(data255('examplesPack25',217465,49103,1289568545),false,252,24332);
const variantPack25 = index255(data255('variantPack25',5360,1597,1144125387),true,652,28784);
const stories25 = data255('stories25',378978,155855,590771703);
const storyAudio25 = data255('storyAudio25',323,154,1215914041);
const storyGloss25 = data255('storyGloss25',26095,12636,45291239);
const forms22 = data255('forms22',5812,2073,240179754);
const number=v=>Number.isFinite(+v)?Math.max(0,+v):0;
// 只有从未建立过账号的空槽可以初始化。损坏、读不到、内容已被另一个页面改动分别处理。
let recordFault256='',directoryFault256='',diskImage256=null,failedSource256=null;
let canSave=true;
const dirKey=CONFIG.storageKey+'.profiles',activeKey=dirKey+'.current';
const slotKey=id=>id==='main'?CONFIG.storageKey:CONFIG.storageKey+'.player.'+id;
const nick=s=>typeof s==='string'?s.normalize('NFKC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim():'';
const shortName=s=>[...nick(s)].slice(0,CONFIG.profiles.nameLength).join('');
const isObject256=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const validPlayerId256=id=>typeof id==='string'&&/^(main|p[a-z0-9]+)$/.test(id);
const freshPlayer256=()=>({id:'main',name:'玩家 1',color:0});
function directory256(raw){
  if(raw===null)return [];
  const a=JSON.parse(raw),ids=new Set();
  require256(Array.isArray(a)&&a.length);
  for(const p of a){
    require256(isObject256(p)&&validPlayerId256(p.id)&&!ids.has(p.id)&&shortName(p.name));
    ids.add(p.id);
  }
  return a;
}
function startAccounts256(){
  let a=[],active=null,raw,initial=false;
  try{
    raw=localStorage.getItem(dirKey);active=localStorage.getItem(activeKey);
    a=directory256(raw);
    initial=!a.length&&active===null;
    if(!a.length&&active!==null)throw Error();
  }catch{
    directoryFault256=raw===undefined?'无法读取本地存储':'账号目录异常，已保护原文件';
    failedSource256=raw??null;
    // 仅列举本游戏的槽位，绝不覆盖原目录。允许从有效槽位逐个导出备份。
    try{
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i),prefix=CONFIG.storageKey+'.player.';
        const id=key===CONFIG.storageKey?'main':key?.startsWith(prefix)?key.slice(prefix.length):'';
        if(validPlayerId256(id)&&!a.some(p=>p.id===id))a.push({id,name:'找回的玩家 '+(a.length+1),color:0});
      }
    }catch{}
  }
  if(!a.length)a=[freshPlayer256()];
  return {list:a,current:a.find(p=>p.id===active)||a[0],initial};
}
const accounts256=startAccounts256();
let players=accounts256.list,currentPlayer=accounts256.current;
function validateRecord256(d){
  require256(isObject256(d)&&d.wordFormat==null&&(d.version==null||Number.isInteger(d.version)&&d.version<=CONFIG.version));
  require256(Array.isArray(d.words)||isObject256(d.mastery)||Array.isArray(d.mastery));
  if('words'in d)require256(Array.isArray(d.words));
  for(const k of ['settings','stats','guard24','mem23','day','medals'])if(d[k]!=null)require256(isObject256(d[k]));
  for(const k of ['stars','custom','ownedCharacters','ownedScenes','owned21'])if(d[k]!=null)require256(Array.isArray(d[k]));
  if(d.version>=8)require256(Array.isArray(d.words)&&isObject256(d.settings)&&isObject256(d.stats));
  const custom=new Set();
  require256(!d.custom||d.custom.length<=L.maxImport);
  for(const w of d.custom||[]){
    require256(isObject256(w)&&typeof w.word==='string'&&/^[a-z]{1,22}$/.test(w.word)&&w.id==='user_'+w.word&&!custom.has(w.id));
    require256(['meaning','phonetic','example','pos'].every(k=>typeof w[k]==='string'&&w[k].length<=150));
    custom.add(w.id);
  }
  const seen=new Set();
  if(d.words){
    require256(d.words.length<=library26.length+L.maxImport);
    for(const w of d.words){
      require256(isObject256(w));
      const id=w.id??w.word;
      require256((typeof id==='string'||Number.isInteger(id))&&!seen.has(String(id)));
      if(d.version>=8)require256(Number.isInteger(id)&&id>=1&&id<=library26.length||custom.has(id));
      seen.add(String(id));
      for(const k of ['wrong','correct','streak','recallAt','lv23','peak23','last','hold24','order253']){
        if(w[k]!=null)require256(Number.isFinite(w[k])&&w[k]>=0);
      }
      if(w.audit27!=null)require256(Number.isInteger(w.audit27)&&w.audit27>=0&&w.audit27<=CONFIG.retention27.optional);
      if(w.certDay27!=null)require256(Number.isSafeInteger(w.certDay27)&&w.certDay27>=0);
      if(w.manual253!=null)require256(isObject256(w.manual253));
    }
  }else{
    require256(Object.values(d.mastery).every(x=>isObject256(x)||typeof x==='boolean'||Number.isFinite(x)));
  }
  if(d.day?.date)require256(['ids','reviews','fresh','paid'].every(k=>Array.isArray(d.day[k])));
}
function bootProgress256(){
  let raw;
  try{
    raw=localStorage.getItem(slotKey(currentPlayer.id));diskImage256=raw;
    if(raw===null&&accounts256.initial)return loadSave({});
    require256(raw!==null);return loadSave(parseRecord256(raw));
  }catch{
    recordFault256=raw===undefined?'无法读取本地进度':raw===null?'找不到该账号的存档':'存档异常，原件已保护';
    failedSource256=raw??failedSource256;canSave=false;
    return loadSave({});
  }
}
// 一次操作需要写多项时先保留原值。任一失败均撤回本次已写的项，不伪造内存中的成功。
function commit256(entries){
  const applied=[];
  try{
    for(const [k,v,expected] of entries){
      const before=localStorage.getItem(k);
      if(before!==expected)throw Error('进度已更新，请刷新后再试');
      if(before===v)continue;
      localStorage.setItem(k,v);applied.push([k,before,v]);
      if(localStorage.getItem(k)!==v)throw Error('无法核对已保存的数据');
    }
    return true;
  }catch{
    for(const [k,before,v] of applied.reverse()){
      try{
        const now=localStorage.getItem(k);
        if(now===before)continue;
        if(now!==v)throw Error();
        if(before===null)localStorage.removeItem(k);else localStorage.setItem(k,before);
        if(localStorage.getItem(k)!==before)throw Error();
      }catch{directoryFault256='写入中断，请先导出备份';canSave=false}
    }
    return false;
  }
}
function warning256(){
  return recordFault256||directoryFault256||'未能保存，进度仅在本页保留';
}

// 词义提示只帮助确定要回忆的是哪个义项，不给出字母。录音、进度与原始 ID 不变。
const clues20 = data255('clues20',10642,5951,2094067311);
const spellGroups20=new Map(),spellKey20=w=>w.pos+'|'+w.meaning+'|'+spellForm(w).length;
function indexSpell20(list){
  if(list===vocab)spellGroups20.clear();
  for(const w of list){
    const key=spellKey20(w);
    if(!spellGroups20.has(key))spellGroups20.set(key,[]);
    spellGroups20.get(key).push(w);
  }
}
function clue20(w){
  const set=spellGroups20.get(spellKey20(w));
  if(!set||set.length<2)return '';
  if(typeof w.id==='number'&&Object.hasOwn(clues20,w.word))return clues20[w.word];
  // 自定义词库也可能有歧义，只展示例句中不包含目标词的片段。
  const words=w.example.split(/\s+/),target=w.word.toLowerCase(),contains=s=>s.toLowerCase().includes(target);
  const i=words.findIndex(contains);
  return i<0?'同义词可重试':words.slice(Math.max(0,i-3),i+4).map(s=>contains(s)?'____':s).join(' ');
}
function hintMask241(w){
  const word=spellForm(w),n=word.length;
  if(n<=1)return '_'.repeat(n); // 单字母自定义词仍须作答
  const tail=n>=Math.max(3,M23.twoHintsAt);
  return word[0]+'_'.repeat(n-1-Number(tail))+(tail?word[n-1]:'');
}
function fillSpell241(mask,typed){
  let i=0;return mask.replace(/_/g,()=>typed[i++]||'_');
}
function blankCount241(mask){return mask.split('_').length-1}
function spellCue241(mask,typed){
  const blanks=blankCount241(mask),given=mask.length-blanks;
  if(typed.length===blanks)return '已填完，检查后提交';
  return (given===0?'':given===1?'已给首字母 · ':given===2&&mask[mask.length-1]!=='_'?'已给首尾字母 · ':'已给 '+given+' 个字母 · ')+'还要填 '+(blanks-typed.length)+' 格';
}
function alternative20(){
  const w=mode.question.w,v=fillSpell241(mode.question.mask,mode.typed),group=spellGroups20.get(spellKey20(w));
  if(!group?.some(o=>o!==w&&spellForm(o)===v))return false;
  mode.alt20=v;mode.typed='';say('这个词也符合释义，换个词试试，不扣分。');return true;
}
// 4 个三位字段分别记录独立认义、反向、听辨、拼写的练习等级。无历史证据的旧存档从空格开始。
function profile20(w){return [0,3,6,9].map(n=>Math.min(5,((w.axes20||0)>>n)&7))}
function weakDirection20(w){
  const [a,b]=profile20(w);
  return a===b?null:a<b;
}
function markAxis20(w,right,d){
  if(d.aided)return;
  const q=d.fromRoad?walls[0]:mode.question;
  const axis=d.spelling?3:d.hear20||q?.hear20||q?.audio?2:(d.en??q?.en)===false?1:0;
  const cur=profile20(w)[axis],value=clamp(cur+(right?1:-1),0,5);
  w.axes20=(w.axes20||0)&~(7<<(axis*3))|value<<(axis*3);
}
function expose20(w){
  if(!w)return;
  const now=Date.now();
  if(!w.look20||now-w.look20>15000)noteLook23(w,now)
}
function seenAt20(w){return Math.max(w.last||0,w.look20||0)}

function ability20(w,x,y,width){
  const levels=profile20(w),bw=width/4;
  ['认义','反向','听辨','拼写'].forEach((t,i)=>{
    const l=x+i*bw,ink=[CYAN,'#baa7ff',GOLD,GOOD][i];
    label(t,l,y,12,levels[i]?ink:DIM,'left',640,25);
    const dx=Math.min(14,(bw-31)/5);
    for(let k=0;k<5;k++)rect(l+28+dx*k,y-3,Math.max(2,dx-2),6,k<levels[i]?ink:'#344568');
  });
}
function studyMetrics20(x,y,width,list){
  if(!mode.axesSummary20){
    const r=[0,0,0,0];
    for(const w of list)if(w.axes20)profile20(w).forEach((level,i)=>{if(level)r[i]++});
    mode.axesSummary20=r;
  }
  const r=mode.axesSummary20,bw=width/4;
  ['看词认义','反向选词','听音辨认','提示拼写'].forEach((name,i)=>{
    const l=x+i*bw,c=[CYAN,'#bba7ff',GOLD,GOOD][i];
    box(l+1,y+4,bw-5,80,col(c,.09),col(c,.31),6);
    label(name,l+bw/2-1,y+23,14,c,'center',650,bw-12);
    label(fmt(r[i])+' 词',l+bw/2-1,y+48,19,WHITE,'center',820,bw-14);
    rect(l+9,y+68,bw-21,4,'#36446a');
    if(r[i])rect(l+9,y+68,(bw-21)*r[i]/Math.max(1,list.length),4,c);
  });
}
// 有真实错选记录时优先比较这两个词，随后提供常见辨析组。双卡可独立试听。
function pairs20(){
  const pairs=[],keys=new Set();
  function append(a,b){
    if(!practice201(a)||!practice201(b)||a===b)return;
    const scope=examSets26.get(save.settings.deck);
    if(scope&&(!scope.has(a.id)||!scope.has(b.id)))return;
    const k=[a.id,b.id].sort().join('/');
    if(keys.has(k))return;keys.add(k);pairs.push([a,b]);
  }
  for(const w of deck().filter(w=>w.confused).sort((a,b)=>b.last-a.last))append(w,byId.get(w.confused));
  const lookup=t=>byId.get(bySpelling.get(t));
  for(const [a,b] of L.pairs20)append(lookup(a),lookup(b));
  return pairs;
}
function launchPair20(){
  if(guardGate24())return;
  mode.mix20=pairs20();mode.mixAt20=0;scrollYGame=0;
  if(!mode.mix20.length){mode.mix20=null;notify('当前词库暂无易混词组')}
}
function compare20(x,top,width,view){
  const n=mode.mixAt20,pairs=mode.mix20,both=pairs[n],row=width<560?164:148;
  if(!both){mode.mix20=null;return}
  scrollPanel(x,top,width,view,129+row*2,base=>{
    slim('mixBack20','返回训练',x+1,base+4,94,39,()=>{stopWord();mode.mix20=null;scrollYGame=0});
    label('易混对照   '+(n+1)+' / '+pairs.length,x+width-5,base+24,17,WHITE,'right',780,width-108);
    for(const [j,w]of both.entries()){
      const y=base+53+j*row,c=j?'#ffcb73':CYAN;
      if(y+row<top||y>=top+view)continue;

      box(x+1,y,width-2,row-8,'#101c3b',col(c,.55),10);
      label(w.word,x+15,y+28,25,c,'left',830,width-110);
      const ok=eligibleClip(wordClipId(w))||save.settings.narrator==='device'&&chosenVoice;
      slim('mixRead20'+j,ok?'听单词':'无录音',x+width-89,y+10,76,36,()=>{unlockAudio(true);consult25(w);cheerWord(w,true)},true,!ok,c);
      const note=clue20(w);
      label(w.pos+' '+w.meaning+(note?'  ·  '+note:''),x+15,y+59,16,WHITE,'left',650,width-30);
      exampleLine25(w,'mixExample25_'+j,x+15,y+31+row*.5,width-30,row-94,15,false);
    }
    const b=(width-16)/3,y=base+55+row*2;
    const move=k=>{stopWord();mode.mixAt20=(n+k+pairs.length)%pairs.length;scrollYGame=0};
    slim('mixPrev20','上一组',x,y,b,47,()=>move(-1));
    slim('mixTest20','练一练',x+b+8,y,b,47,()=>train('mistake',both.slice()),true,false,GOOD);
    slim('mixNext20','下一组',x+2*b+16,y,b,47,()=>move(1));
  });
}
const wordFields=['id','streak','correct','wrong','mastered','level','neverShown','due','interval','firstDay','lastDay','last','spellDay','pending','confused','ms','changes','skips','timed','repaired','recallAt','recallStep','weekProof','monthProof','axes20','look20','slow20','fast201','lv23','peak23','proof23','dirs23','fastDir23','lapses23','repair23','hot23','hold24','paid24'];wordFields.push('manual253','order253');
const legacyCols27=wordFields.length;
wordFields.push('audit27','certDay27');
function unpackWord(w){
  if(!Array.isArray(w))return w;
  const v={};wordFields.forEach((k,i)=>{if(i<w.length)v[k]=w[i]});return v;
}
// 本地词表按列、每 128 行存为一个块。文件备份继续用可读的完整 JSON，兼容旧版。
// 布尔、空值、整数分别编码。时间用完整的毫秒数；小数、自定义词 ID 和手动标记保留原值。
const progressBlocks256=new WeakMap();
function require256(value){
  if(!value)throw Error('存档不完整或版本不兼容');
}
function sum256(s){
  let a=1,b=0;
  for(let i=0;i<s.length;i++){
    a+=s.charCodeAt(i);b+=a;
    if((i&2047)===2047){a%=65521;b%=65521}
  }
  return ((b%65521)*65536+a%65521).toString(36);
}
// Adler 校验可按字符串长度组合。未改动的块沿用原校验，最后结果与整串逐字符计算一致。
function joinSum256(left,right,n){
  const a=left%65536,b=Math.floor(left/65536),c=right%65536,d=Math.floor(right/65536);
  return ((b+d+(a-1)*n+65521*(n+1))%65521)*65536+(a+c+65520)%65521;
}
function encodeColumn256(v){
  const first=v[0];
  if(v.every(x=>x===first))return [first];
  const bool=v.every(x=>typeof x==='boolean');
  if(!bool&&!v.every(x=>Number.isSafeInteger(x)&&x>=0&&x<2**51)){
    // 同一个手动标记可以被很多词复用。多种不同的原始值直接按 JSON 存放。
    const ids=new Map(),dict=[],refs=[];
    for(const x of v){
      const key=JSON.stringify(x);
      if(!ids.has(key)){ids.set(key,dict.length);dict.push(x)}
      refs.push(ids.get(key));
    }
    return dict.length<=v.length/2?[dict,encodeColumn256(refs)]:[null,v];
  }
  let lo=Infinity,hi=0;
  for(const n of v){lo=Math.min(lo,n);hi=Math.max(hi,n)}
  const span=hi-lo;
  let bits=Math.ceil(Math.log2(span+1)),out='',buf=0,left=0;
  // 每个 UTF-16 字符存 15 位，避开引号、控制符、代理区。长时间戳差分后变长存放。
  const put=n=>{out+=String.fromCharCode(256+n)};
  if(bits<=24){
    for(const n of v){
      buf+=(n-lo)*2**left;left+=bits;
      while(left>=15){put(buf%32768);buf=Math.floor(buf/32768);left-=15}
    }
    if(left)put(buf);
    return [bool?-1:lo,bits,out];
  }
  let last=0;
  for(const n of v){
    let d=n-last;last=n;
    d=d<0?-2*d-1:d*2;
    while(d>=16384){put(16384+d%16384);d=Math.floor(d/16384)}
    put(d);
  }
  return [0,0,out];
}
function decodeColumn256(t,n){
  require256(Array.isArray(t));
  if(t.length===1)return Array(n).fill(t[0]);
  const [lo,bits,s]=t;
  if(t.length===2){
    if(lo===null){require256(Array.isArray(bits)&&bits.length===n);return bits}
    require256(Array.isArray(lo)&&lo.length>0&&lo.length<=n);
    return decodeColumn256(bits,n).map(i=>{require256(Number.isInteger(i)&&i>=0&&i<lo.length);return lo[i]});
  }
  require256(t.length===3&&Number.isInteger(lo)&&lo>=-1&&Number.isInteger(bits)&&bits>=0&&bits<=24&&typeof s==='string');
  const out=[];let i=0,buf=0,left=0,last=0;
  const get=()=>{const c=s.charCodeAt(i++)-256;require256(c>=0&&c<32768);return c};
  if(bits){
    const range=2**bits;
    while(out.length<n){
      while(left<bits){buf+=get()*2**left;left+=15}
      const v=buf%range;buf=Math.floor(buf/range);left-=bits;
      out.push(lo===-1?!!v:lo+v);
    }
    require256(!buf);
  }else{
    while(out.length<n){
      let d=0,p=1,c;
      do{c=get();d+=c%16384*p;p*=16384;require256(p<=2**56)}while(c>=16384);
      last+=d%2?-(d+1)/2:d/2;require256(Number.isSafeInteger(last));out.push(last);
    }
  }
  require256(i===s.length);return out;
}
function encodeBlock256(rows){
  const cols=wordFields.map(k=>{
    const v=rows.map(w=>w[k]??null);
    // 完整保留时间。到期日和复习时间相同的列只存一次，相关时间可用相对毫秒数表示。
    if(k==='recallAt'&&rows.every((w,i)=>v[i]===(w.due??null)))return 'due';
    if(['hot23','look20','paid24','hold24'].includes(k)&&v.some(Boolean)){
      const diffs=v.map((x,i)=>x-rows[i].last);
      if(v.every(Number.isSafeInteger)&&rows.every(w=>Number.isSafeInteger(w.last))&&
         diffs.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<2**23)){
        return {offset:encodeColumn256(diffs.map(x=>x+2**23))};
      }
    }
    return encodeColumn256(v);
  });
  return JSON.stringify([rows.length,...cols]);
}
function decodeWords256(d){
  const a=[],limit=library26.length+L.maxImport;
  require256(Array.isArray(d.blocks)&&Number.isInteger(d.size)&&d.size>=0&&d.size<=limit&&d.blocks.length<=limit);
  for(const block of d.blocks){
    require256(Array.isArray(block)&&block.length===(d.version<9?legacyCols27:wordFields.length)+1);
    const n=block[0];require256(Number.isInteger(n)&&n>0&&n<=512&&a.length+n<=d.size);
    const rows=Array.from({length:n},()=>({}));
    wordFields.forEach((k,j)=>{
      if(j+1>=block.length)return;
      const col=block[j+1];
      let v;
      if(k==='recallAt'&&col==='due')v=rows.map(w=>w.due??null);
      else if(isObject256(col)&&['hot23','look20','paid24','hold24'].includes(k)){
        v=decodeColumn256(col.offset,n).map((x,i)=>rows[i].last+x-2**23);
      }else v=decodeColumn256(col,n);
      for(let i=0;i<n;i++)if(v[i]!==null||k==='confused')rows[i][k]=v[i];
    });
    a.push(...rows);
  }
  require256(a.length===d.size);return a;
}
function packSave(data,dirty=null){
  const words=data.words,step=CONFIG.profiles.blockRows;
  let text,check;
  if(words.length<step){
    text=JSON.stringify({...data,record256:1});
  }else{
    let cache=progressBlocks256.get(words);
    if(!cache||!dirty){
      cache={blocks:[],sums:[]};progressBlocks256.set(words,cache);
      dirty=Array.from({length:Math.ceil(words.length/step)},(_,i)=>i);
    }
    const {blocks,sums}=cache;
    for(const b of dirty){
      const str=(b?',':'')+encodeBlock256(words.slice(b*step,(b+1)*step));
      blocks[b]=str;sums[b]=parseInt(sum256(str),36);
    }
    const head=JSON.stringify({...data,words:undefined,mastery:undefined,record256:1,wordFormat:2,size:words.length});
    const pre=head.slice(0,-1)+',"blocks":[',tail=']}';
    let sum=parseInt(sum256(pre),36);
    for(let i=0;i<blocks.length;i++)sum=joinSum256(sum,sums[i],blocks[i].length);
    check=joinSum256(sum,parseInt(sum256(tail),36),tail.length).toString(36);
    text=pre+blocks.join('')+tail;
  }
  // 校验覆盖学习记录和账号的其他数据，区分合法空进度与读取损坏。
  return text.slice(0,-1)+',"check256":"'+(check||sum256(text))+'"}';
}
function parseRecord256(raw){
  const data=JSON.parse(raw);
  require256(isObject256(data));
  if('record256'in data||'check256'in data||data.wordFormat===2){
    const end=raw.lastIndexOf(',"check256":');
    require256(data.record256===1&&end>0&&data.check256===sum256(raw.slice(0,end)+'}'));
    if(data.wordFormat===2){
      data.words=decodeWords256(data);delete data.blocks;delete data.size;delete data.wordFormat;
    }
  }
  if(data.wordFormat===1){
    require256(Array.isArray(data.words));
    data.words=data.words.map(w=>{require256(Array.isArray(w)&&w.length>=4&&w.length<=wordFields.length);return unpackWord(w)});
    delete data.wordFormat;
  }
  validateRecord256(data);return data;
}

// 主线只保存词条编号。内置词表顺序、账号里的学习记录、音源编号始终使用原来的 id。
const syllabus14 = data255('syllabus14',51115,24114,1827643362);
const atlas14=(()=>{
  const model=CONFIG.map,list=[],worlds=[];
  let cursor=0;
  const ids=new Set(syllabus14);
  if(syllabus14.length!==WORDS.length||ids.size!==WORDS.length||
     WORDS.some(w=>!ids.has(w.id)))throw Error('章节词表缺失');
  for(const [chapter,capacity] of model.capacity.entries()){
    const world={chapter,begin:cursor,end:cursor+capacity,areas:[],first:list.length};
    worlds.push(world);
    let lesson=0;
    while(cursor<world.end){
      const region=world.areas.length;
      const area={region,first:list.length,begin:cursor,end:Math.min(world.end,cursor+model.batch*model.per),levels:[]};
      world.areas.push(area);
      function add(kind,begin,end,name,size){
        const i=list.length,n=area.levels.length+1,boss=kind==='guardian'||kind==='final';
        const tag=(chapter+1)+'-'+(region+1)+'-'+n;
        const stage={i,n,tag,kind,begin,end,size,boss,chapter,region,name,lesson};
        area.levels.push(stage);list.push(stage);
      }
      while(cursor<area.end){
        lesson++;
        add('lesson',cursor,cursor+model.batch,'新词 '+lesson,model.batch*2+(cursor?model.mix:0));
        cursor+=model.batch;
      }
      add('review',area.begin,area.end,'区域复习',model.review);
      add('guardian',area.begin,area.end,'区域首领',model.guardian);
      if(cursor===world.end)add('final',world.begin,world.end,'章节首领',model.final);
    }
    world.last=list.length-1;
  }
  if(cursor!==WORDS.length)throw Error('章节容量与词表不一致');
  return {list,worlds};
})();
const stageCount=()=>atlas14.list.length;
const stageInfo=i=>atlas14.list[i]||atlas14.list[0];
const starsAt=i=>save.stars[i]||0;
// V20.1 选章只改变主线与每日计划的范围，手动选择的无尽词库仍可单独练习。
const chapterOf201=new Map();
for(const w of atlas14.worlds)for(let i=w.begin;i<w.end;i++)chapterOf201.set(syllabus14[i],w.chapter);
const skipped201=(c,s=save.settings)=>s.skipped201.includes(c);
const noRoute201=()=>save.settings.chapter&&save.settings.skipped201.length===atlas14.worlds.length;
const outside201=w=>!!w&&save.settings.chapter&&skipped201(chapterOf201.get(w.id));
const known201=w=>!!w&&w.lv23>=2;
const retired201=w=>!w||w.mastered||known201(w)||outside201(w);
const practice201=w=>!!w&&!known201(w)&&!outside201(w);
// 章节断点单独保存。新路线中已跳过的关卡从不写入星级，也不会用于解锁拖尾。
function validCheckpoint201(cp,stars){
  return !!cp&&Number.isInteger(cp.i)&&cp.i>=0&&cp.i<stars.length&&
    (cp.i===atlas14.worlds[stageInfo(cp.i).chapter].first||stars[cp.i-1]>0||stars[cp.i]>0)&&
    Array.isArray(cp.queue)&&cp.queue.length>0&&cp.queue.length<=CONFIG.map.final+CONFIG.map.batch&&
    cp.queue.every(id=>Number.isInteger(id)&&id>0&&id<=WORDS.length)&&
    Number.isInteger(cp.count)&&cp.count>=0&&cp.count<=cp.queue.length;
}
function frontier201(stars,s,allowReplay=true){
  let last=-1;
  for(const w of atlas14.worlds){
    if(skipped201(w.chapter,s))continue;
    last=w.last;
    for(let i=w.first;i<=last;i++)if(!stars[i])return i;
  }
  return allowReplay?last:-1;
}
function canStart201(i,stars,s,cp,parked){
  const t=atlas14.list[i];
  if(!Number.isInteger(i)||!t||skipped201(t.chapter,s))return false;
  if(stars[i]||cp?.i===i||parked?.[t.chapter]?.i===i)return true;
  const world=atlas14.worlds[t.chapter];
  if(i!==world.first)return !!stars[i-1];
  // 恢复早期章节后，已开始的后续章节可以继续。跳过未来章节不会凭空解锁下一章。
  for(let c=t.chapter-1;c>=0;c--)if(!skipped201(c,s)&&!stars[atlas14.worlds[c].last])return false;
  return true;
}
function swapChapter201(c){
  const cp=save.checkpoint14;
  if(cp&&stageInfo(cp.i).chapter===c)return;
  if(cp)save.parked201[stageInfo(cp.i).chapter]=cp;
  save.checkpoint14=save.parked201[c]||null;
  delete save.parked201[c];
}
function changeChapter201(chapter){
  const s=save.settings,restore=skipped201(chapter),prev=save.checkpoint14?.i??s.stage;
  if(!s.chapter)s.freeDeck14=s.deck;
  s.chapter=true;s.deck='all';
  s.skipped201=restore?s.skipped201.filter(c=>c!==chapter):[...s.skipped201,chapter].sort((a,b)=>a-b);
  const next=frontier14(),old=stageInfo(prev).chapter;
  const focus=next<0?-1:!skipped201(old)&&save.checkpoint14&&(!restore||chapter>=old)?old:stageInfo(next).chapter;
  swapChapter201(focus);
  s.stage=save.checkpoint14?.i??Math.max(0,next);
  deckIndex.clear();catalog=null;enter('MENU');persist();openCareer('map');
  if(focus<0)showArea14(chapter);
  notify((restore?'已恢复':'已跳过')+'第 '+(chapter+1)+' 章'+(focus<0?' · 可从词表恢复':''));
}
function restoreRoute201(){
  enter('MENU');openCareer('map');openBook201();
}
// V23 记忆等级的唯一写入口。跑酷只能完成双向辨认，延时认证由宝箱发起。
const M23=CONFIG.memory23,DAY23=86400000;
// V27 长期记忆。Lv.5 仍是原有的「永久记忆」，阶段只记录真正到期的验证。
// 0 为旧版保持原排期；1、2 是易忘词额外巩固；3～5 是三轮长期验证。
// 6 为自然毕业，7 是用户从毕业词卡单独预约的一次复习。手动标熟另存。
const retention27=CONFIG.retention27;
function sealed27(w){
  return !!w&&!w.manual253&&w.lv23===5&&w.audit27===retention27.graduated;
}
function voluntary27(w){
  return !!w&&!w.manual253&&w.lv23===5&&w.audit27===retention27.optional;
}
function auditDays27(w){
  if(!w||w.lv23!==5||w.manual253||sealed27(w)||voluntary27(w))return 0;
  return retention27.days[w.audit27]||retention27.days[0];
}
// 一年期复测的起点是上次真正答题的时间。主动查阅只触发短时冷却，
// 不改动里程碑，不得借查看答案直接通过，也不能让刷新页面把间隔再延长一年。
function auditStart27(w){
  return w.lv23===5&&w.last?w.last:seenAt20(w);
}
function readAudit27(entry,w){
  const a=entry.audit27;
  // 老档没有里程碑，保留旧的 45～75 日预约，不补发任何长期成绩。
  if(w.lv23!==5||!Number.isInteger(a)||a<0||a>retention27.optional)return 0;
  if(a>=retention27.graduated&&(!w.weekProof||!w.monthProof||w.peak23<5))return 0;
  return a;
}
function initialAudit27(w){
  // 当次正确尚未计入 w.correct。以全部历史答题估计把握度，正式遗忘额外收紧一级。
  const correct=w.correct+1,rate=correct/(correct+w.wrong);
  if(!w.lapses23&&rate>=retention27.stable)return retention27.longStart;
  if(w.lapses23<=1&&rate>=retention27.medium)return 2;
  return 1;
}
function passAudit27(w,old){
  if(old===4)w.audit27=initialAudit27(w);
  else if(old===5){
    const a=w.audit27||0;
    // 月度、老版或额外巩固虽都已达 Lv.5，未完成 90 日验证前不能跳级。
    if(a<retention27.longStart)w.audit27=retention27.longStart;
    else w.audit27=Math.min(retention27.graduated,a+1);
  }
}
function closeAudit27(w){
  w.audit27=retention27.graduated;
  w.due=w.recallAt=w.hold24=0;
  w.pending=w.repair23=false;
  return w;
}
function reopen27(w){
  if(!sealed27(w))return;
  const now=Date.now();
  w.audit27=retention27.optional;
  // 单词卡已经展示了答案，预约从点选起重新留出冷却时间。
  w.look20=w.hot23=now;
  dueIn23(w,now);
  mode.planMemo13=mode.report23=mode.byLevel23=mode.fastList201=null;
  const ok=persist([w]);
  if(ok)notify('已预约一次复习 · '+M23.retryMinutes+' 分钟后可练');
}
function auditCaption27(w){
  if(sealed27(w))return '已毕业 · 停止自动复习';
  if(voluntary27(w))return '自选复习 · '+recallLabel(w);
  return (w.audit27?'间隔 '+auditDays27(w)+' 天':'原抽查计划')+' · '+recallLabel(w);
}
function readMemory23(raw){
  const m=raw||{},seq=key=>Array.isArray(m[key])?m[key]:[];
  const ids=a=>a.filter(id=>typeof id==='string'||Number.isInteger(id));
  const marks=a=>Array.isArray(a)?a.slice(0,M23.batch).map(v=>v==='correct'||v==='wrong'||v==='manual'||v==='skip'?v:''):[];
  const z=m.batch;
  const batch=z&&Array.isArray(z.ids)&&z.ids.length&&z.ids.length<=M23.batch?{
    ids:ids(z.ids),index:Math.floor(number(z.index)),right:number(z.right),date:number(z.date),today27:number(z.today27??z.cleared24),phase:z.phase==='context'?'context':'',retried:!!z.retried,
    race24:!!z.race24,mixed24:!!z.mixed24,combo24:number(z.combo24),mult24:number(z.mult24)||1,cleared24:number(z.cleared24),paid24:number(z.paid24),unlocked24:!!z.unlocked24,prizes:Array.isArray(z.prizes)?z.prizes.filter(v=>typeof v==='string'):[],
    round24:number(z.round24)===2?2:1,results24:marks(z.results24),wrongIds24:ids(z.wrongIds24||[]),retrying24:!!z.retrying24,retryIds24:ids(z.retryIds24||[]),retryIndex24:Math.floor(number(z.retryIndex24)),retryRight24:number(z.retryRight24),retryResults24:marks(z.retryResults24),retryWrongIds24:ids(z.retryWrongIds24||[])
  }:null;
  return {
    days:number(m.days),best:number(m.best),day:number(m.day),tail:[...new Set(ids(seq('tail')))].slice(-M23.spacing),
    weeks:seq('weeks').filter(v=>v===0||v===1).slice(-M23.window),tests:['day','week','month','spell'].map((_,i)=>[0,1].map(j=>number(m.tests?.[i]?.[j]))),batch
  };
}
function initWord23(entry,base,migration){
  const fresh=Number.isInteger(entry.lv23),oldFast=!fresh&&!base.mastered&&number(entry.fast201)>=2;
  const lv=fresh?clamp(entry.lv23,0,5):base.mastered?4:oldFast?2:base.streak&&base.correct?1:0;
  // 已有掌握、勋章和历史成绩保留。老速通记录没有跨日证据，一天放出一组候选。
  const w=Object.assign(base,{
    lv23:lv,level:lv,mastered:lv>=4,peak23:clamp(number(entry.peak23),0,5),
    proof23:fresh?Math.min(M23.hits,number(entry.proof23)):0,dirs23:number(entry.dirs23)&3,
    fast201:fresh?Math.min(M23.hits,number(entry.fast201)):0,fastDir23:number(entry.fastDir23)&3,
    lapses23:number(entry.lapses23),repair23:!!entry.repair23,hot23:number(entry.hot23),hold24:number(entry.hold24),paid24:number(entry.paid24)
  });
  w.audit27=readAudit27(entry,w);
  w.certDay27=number(entry.certDay27);
  w.order253=number(entry.order253);  if(entry.manual253){w.manual253=entry.manual253;return archive253(w)}
  if(sealed27(w))return closeAudit27(w);
  if(oldFast){
    w.neverShown=false;w.pending=false;if(!seenAt20(w))w.last=migration.now;
    const start=Math.max(migration.now,seenAt20(w)+DAY23);
    w.recallAt=w.due=start+Math.floor(migration.n++/M23.batch)*DAY23;
    w.recallStep=w.interval=1;
  }else if(lv>=2){
    const last=auditStart27(w);
    w.due=w.recallAt=Math.max(w.recallAt||migration.now,(last||migration.now)+delay23(w));
    if(!last)w.last=migration.now;
  }
  return w;
}
function delay23(w){
  if(w.repair23)return w.lv23===3?M23.repairDays*DAY23:M23.retryMinutes*60000;
  if(voluntary27(w))return M23.retryMinutes*60000;
  if(w.lv23===5)return auditDays27(w)*DAY23;
  return (w.lv23>=2?M23.delays[w.lv23]:M23.retryMinutes/1440)*DAY23;
}
function dueIn23(w,now,ms=delay23(w)){
  guardCache24=null;
  if(sealed27(w)){closeAudit27(w);catalog=null;return}
  w.recallAt=w.due=now+ms;
  w.interval=w.recallStep=[0,0,1,3,5,5][w.lv23]||0;
  catalog=null;
}
function noteLook23(w,now){
  // 浏览目录不改变排期。主动查阅按原规则重算，Lv.5 仅短时冷却。
  hold24(w,now);w.look20=now;w.hot23=now;guardCache24=null;
  if(w.recallAt)w.due=w.recallAt=Math.max(w.recallAt,now+(w.lv23===5?M23.retryMinutes*60000:delay23(w)));
  catalog=null;mode.planMemo13=null;
}
function clearFast23(w){w.fast201=w.fastDir23=0}
function recent23(w){
  const t=save.mem23.tail;
  const i=t.indexOf(w.id);if(i>=0)t.splice(i,1);
  t.push(w.id);if(t.length>M23.spacing)t.shift();
}
function stage23(w,lv,verified=false){
  const before=w.lv23;
  w.level=w.lv23=lv;w.mastered=lv>=4;catalog=null;
  if(verified&&lv>=4&&before<4&&!w.certDay27&&w.peak23<4)w.certDay27=dayNumber();
  if(verified)w.peak23=Math.max(lv,w.peak23);
  if(before<4&&w.mastered){run.newMastered.add(w.id);effect('master')}
  if(before>=4&&!w.mastered)run.newMastered.delete(w.id);
  if(lv>=2&&run){
    run.retry=run.retry.filter(t=>t.id!==w.id);
    if(before<2)retireTargets14();
  }
}
function noteTest23(i,ok){
  const m=save.mem23;
  m.tests[i][0]+=+ok;m.tests[i][1]++;
  if(i===1){m.weeks.push(+ok);if(m.weeks.length>M23.window)m.weeks.shift()}
}
function retentionQuota24(){
  const a=save.mem23.weeks;
  if(a.length<M23.minSample)return L.newTask;
  const r=a.reduce((n,x)=>n+x,0)/a.length;
  return r>M23.rate[2]?M23.quota[3]:r>=M23.rate[1]?M23.quota[2]:r>=M23.rate[0]?M23.quota[1]:M23.quota[0];
}
function reviewGoal23(){return L.daily-quota23()}
function boostProof23(q){
  return !!q&&q.boosted201&&!q.guided&&!q.aided&&!q.hear20&&!q.hidden?.length&&
    q.boostMeters23>=q.lead*M23.boostPart;
}
// 每次提交只记一份证据。短时重复不加次数，实际在中间答过的不同词用账号级最近表检查。
function observe23(w,right,d,now){
  const m=save.mem23,old=w.lv23,road=d.fromRoad?walls[0]:null;
  const spaced=!m.tail.includes(w.id),gap=now-auditStart27(w),cool=M23.retryMinutes*60000;
  const hot=w.hot23&&now-w.hot23<cool&&!(d.cert23&&old<2&&memoryDue(w,now));
  const clean=!d.aided&&!hot;
  const proof=d.cert23&&old>=2&&d.spelling&&!d.gap23&&clean&&memoryDue(w,now)&&gap>=delay23(w);
  const test=proof&&!w.repair23&&!voluntary27(w);
  const slot=Math.min(2,old-2);
  if(d.spelling&&clean&&!d.gap23&&(!w.last||gap>=cool))noteTest23(3,d.spelled23??right);
  if(test){
    noteTest23(slot,right);
    const k=['dayOne','seven','month'][slot];
    save.stats[k]++;if(right)save.stats[k+'OK']++;
    run.probes++;if(right)run.recalled++;
  }
  const fast=boostProof23(road)&&clean;
  if(!fast)clearFast23(w);
  if(!right){
    w.proof23=w.dirs23=0;clearFast23(w);
    if(old>=2&&!proof){dueIn23(w,now);return}
    if(old>=2){w.lapses23++;w.audit27=0}
    w.weekProof=w.monthProof=false;
    w.repair23=old===5||((old===3||old===4)&&w.lapses23>1);
    stage23(w,M23.falls[old]);
    w.hot23=now;
    // 反复遗忘时先安排短巩固，巩固不替代跨天验证。
    const ms=old<=2?delay23(w)/Math.min(M23.shrink,1+w.lapses23*.5):delay23(w);
    dueIn23(w,now,old===2?M23.retryMinutes*60000:ms);
    recent23(w);return;
  }
  if(old>=2){
    if(proof){
      if(w.repair23)w.repair23=false;
      else if(voluntary27(w))closeAudit27(w);
      else{
        stage23(w,Math.min(5,old+1),true);
        passAudit27(w,old);
        w.spellDay=dayNumber();w.weekProof=w.lv23>=4;w.monthProof=w.lv23>=5;
        run.gold20=(run.gold20||0)+1;
        if(run.gold20===CONFIG.quest20.shield&&!save.guard20)save.guard20=true;
        const pay=Math.round(pay21.recall[slot]*(d.pay24??1));earn(pay);mode.recallCoins21=pay;
      }
    }
    dueIn23(w,now);
    recent23(w);return;
  }
  if(d.aided)w.hot23=now;
  if(clean&&(spaced||gap>=cool||d.cert23&&memoryDue(w,now))){
    const dir=d.hear20?0:d.spelling||d.en===false?2:1;
    if(dir){
      w.dirs23|=dir;w.proof23=Math.min(M23.hits,w.proof23+1);
      if(fast&&spaced){
        w.fast201=Math.min(M23.hits,w.fast201+1);w.fastDir23|=dir;
        road.proofText23='加速辨认  '+w.fast201+' / '+M23.hits;
      }
      if(w.proof23>=M23.hits&&w.dirs23===3){
        stage23(w,2);w.hot23=0;
        if(road){
          const quick=w.fast201>=M23.hits&&w.fastDir23===3;
          road.proofText23=quick?'速通候选 · 次日验证':'双向认出 · 次日验证';
          if(quick)run.fastWins201=(run.fastWins201||0)+1;
        }
      }else stage23(w,1);
    }
  }
  if(clean)recent23(w);
  dueIn23(w,now,delay23(w)/(w.lv23<2?Math.min(M23.shrink,1+w.lapses23*.5):1));
}
function fastHit201(q,right){
  const w=q.w;
  if(!right){clearFast23(w);return ''}
  // 引导、刚看过卡片的词不反复塞回快速队列，避免同一小组循环占满跑道。
  if(!run.stage&&w.lv23<2&&q.proofText23)scheduleRecall(w,M23.spacing);
  return q.proofText23||'';
}
function record(w,right,details={}){
  if(!details.guard24)hold24(w,Date.now());
  const now=Date.now(),d=dayNumber(),first=!(w.wrong+w.correct),st=save.stats;
  const q=details.fromRoad?walls[0]:mode.question;
  details={...details,en:details.en??q?.en,hear20:details.hear20??!!(q?.hear20||q?.audio)};
  if(details.spelling&&!details.cert23&&seenAt20(w)&&now-seenAt20(w)<M23.retryMinutes*60000){
    details.aided=true;mode.warm20=true;
  }
  if(details.contextFailed23){
    markAxis20(w,true,{spelling:true});
    markAxis20(w,false,{en:false});
  }else markAxis20(w,right,details);
  observe23(w,right,details,now);
  w.neverShown=false;
  if(details.ms>0){
    w.ms+=details.ms;w.timed++;w.changes+=details.changes||0;
    st.decisions++;st.decisionMs+=details.ms;st.changes+=details.changes||0;
  }
  if(!w.firstDay){w.firstDay=d;w.order253=today().ids.length+1}
  w.last=now;w.lastDay=d;
  noteAnswer27(d,first,details.cert23);countDay(w,first,right&&!details.aided);run.seen.add(w.id);
  if(right){
    w.correct++;run.right++;
    if(!details.aided){
      if(w.pending&&w.wrong)w.repaired=true;
      if(!first)run.reviewed.add(w.id);
      w.streak++;w.pending=false;
      if(w.streak>=2)w.confused=null;
    }
  }else{
    w.streak=0;w.wrong++;w.pending=true;w.spellDay=0;
    if(details.other&&details.other!==w)w.confused=details.other.id;
    run.mistakes.set(w.id,w);
    run.retry=run.retry.filter(t=>t.id!==w.id);
    if(!retired201(w)&&!q?.insert24)run.retry.push({id:w.id,at:run.count+L.mistakeAfter});
  }
  run.answers++;if(!details.fromRoad&&!details.cert23)persist([w]);
  if(right){
    run.lastSpoken=w;cheerWord(w);
    if(gameState==='RUN'&&mode.call){
      if(save.settings.calls){if(speaking)speaking.next=mode.call;else cheerWord({word:mode.call,call:true,afterWord:true})}
      mode.call=null;
    }
  }else stopWord();
}

// 宝箱使用原 QUIZ 状态，不另起动画循环。只记一次提交，退出后可以续做当日同一组。
function chestBucket23(w){return w.repair23||w.lv23<2?3:Math.min(2,w.lv23-2)}
function chestPool23(scope,limit=M23.batch){
  let pool=guardStatus24().list.filter(w=>!scope||scope.has(w.id));
  // 有足够的其他词时先测没被刚才的选择题提示过的词。只调整顺序，不制造新的到期时间。
  if(save.guard24.quick29.length&&pool.length>limit){
    const warm=new Set(save.guard24.quick29.map(a=>a[0]));
    const cold=pool.filter(w=>!warm.has(w.id));
    if(cold.length>=limit)pool=cold;
  }
  const bins=[[],[],[],[]],cfg=M23.split;
  pool.sort(priority27);
  const chosen=pool.splice(0,Math.min(1,pool.length));
  for(const w of pool)bins[chestBucket23(w)].push(w);
  const first=chosen[0]&&chestBucket23(chosen[0]);
  for(const [i,bin] of bins.entries()){
    bin.sort((a,b)=>Number(b.pending)-Number(a.pending)||priority27(a,b));
    chosen.push(...bin.splice(0,Math.max(0,cfg[i]-Number(first===i))));
  }
  const rest=bins.flat().sort(priority27);
  return shuffle([...chosen,...rest].slice(0,limit));
}
function boxDays23(){
  const m=save.mem23;
  return dayNumber()-m.day<=1?m.days:0;
}
// ==================== V24　常常的记忆保卫战 ====================
// 容量按账号统计。hold24 是仍待通过的短测时间，不修改正式的跨日、跨周证据。
const G24=CONFIG.guard24;
let guardCache24=null;
// ==================== V28 每日复习目标与宝箱容量 ====================
// 仅保留这个玩家最近 28 天的汇总。按本地自然日计时，复习间隔仍按完整毫秒计算。
// 读旧档时不推算历史学习时长，也不把摸底答题算进计划完成率。
const B27=CONFIG.reviewBudget27;
function readPace27(value){
  const days=new Map(),fields=['fresh','answers','reviewMs','clears','attempts'];
  for(const r of Array.isArray(value?.days)?value.days.slice(-B27.history):[]){
    if(!Number.isSafeInteger(r?.day)||r.day<=0)continue;
    const row={day:r.day};
    for(const k of fields)row[k]=Math.round(Math.min(DAY23,number(r[k])));
    days.set(row.day,row);
  }
  return {days:[...days.values()].sort((a,b)=>a.day-b.day)};
}
function paceDay27(d=dayNumber(),create=false){
  const p=save.pace27;
  let r=p.days[p.days.length-1];
  if(r?.day===d)return r;
  if(r?.day>d)r=p.days.find(v=>v.day===d);
  if(r?.day===d||!create)return r?.day===d?r:null;
  r={day:d,fresh:0,answers:0,reviewMs:0,clears:0,attempts:0};
  p.days=p.days.filter(v=>v.day>d-B27.history);
  p.days.push(r);p.days.sort((a,b)=>a.day-b.day);
  // 设备调回旧日期时不删新记录，保留本次活动日。
  if(p.days.length>B27.history)p.days.splice(r===p.days[0]?1:0,1);
  return r;
}
function budget27(d=dayNumber()){
  const minutes=save.settings.reviewMinutes27,limitMs=minutes*60000;
  const usedMs=Math.round(paceDay27(d)?.reviewMs||0),leftMs=Math.max(0,limitMs-usedMs);
  let attempts=0,ms=0;
  for(const a of save.pace27.days){
    if(d<a.day||d-a.day>=B27.history||!a.attempts)continue;
    attempts+=a.attempts;ms+=a.reviewMs;
  }
  // 用作答数作分母，包含错误和重测。前几题加先验，防止一次快答夸大剩余量。
  const perSec=clamp((ms/1000+B27.prior*B27.seconds)/(attempts+B27.prior),B27.minSeconds,B27.idle);
  return {minutes,usedMs,limitMs,leftMs,spent:leftMs===0,remaining:leftMs?Math.max(1,Math.floor(leftMs/1000/perSec)):0,perSec};
}
function setBudget27(n){
  if(!B27.choices.includes(n)||save.settings.reviewMinutes27===n)return;
  save.settings.reviewMinutes27=n;
  guardCache24=null;mode.planPool27=mode.forecast27=null;
  if(persist([]))say('本账号每天复习 '+n+' 分钟，今天已用的时间保留。');
}
function trackBudget27(dt){
  if(!run||document.hidden||mode.voiceDialog||mode.pages25?.length||dt<=0)return;
  const b=mode.box23;
  const q=gameState==='QUIZ'&&b?.page==='task'&&!b.result?b.q:
    gameState==='RUN'&&walls[0]?.review24&&!walls[0].resolved&&!run.race24?.fun?walls[0]:null;
  if(!q)return;
  // 在题目上记空闲时长，暂停快照会一并保存。读反馈、看例句、介绍、结果页不计时。
  const elapsed=q.idle27||0,delta=Math.min(dt,Math.max(0,B27.idle-elapsed));
  if(!delta)return;
  q.idle27=elapsed+delta;
  const r=paceDay27(dayNumber(),true),limit=save.settings.reviewMinutes27*60000;
  const before=Math.round(r.reviewMs);
  r.reviewMs=Math.min(DAY23,r.reviewMs+1000*delta);
  if(before<limit&&Math.round(r.reviewMs)>=limit){
    guardCache24=null;
    // 不在答题中弹窗，保留这组题和错词再测。计时到点时先落盘一次。
    persist([]);
  }
}
function noteAnswer27(d,first,review){
  const r=paceDay27(d,true);
  r.answers++;if(first)r.fresh++;if(review)r.attempts++;
}
function paceText27(s){
  const b=budget27(),m=Math.floor(b.usedMs/60000),sec=Math.floor((b.usedMs%60000)/1000);
  const elapsed=m+':'+String(sec).padStart(2,'0');
  return (b.spent?'今日已达标':'今日复习')+' '+elapsed+' / '+b.minutes+' 分钟'+
    (s.queued?' · 另有 '+fmt(s.queued)+' 词排队':'');
}
// 达到每日时长不会阻止冒险。满箱和爱心补给共用消词进度，取较大值，绝不重复计债。
function reviewPolicy27(h,count,waiting,available,d){
  const budget=budget27(d),total=count+waiting;
  const cap=retentionQuota24(),sampled=save.mem23.weeks.length>=M23.minSample;
  const fullNeed=h.locked?Math.max(0,count-G24.unlock+1):0;
  const rescue=h.rescue29?.left||0,needed=Math.max(fullNeed,rescue);
  const retry=!!(rescue&&resumable27(save.mem23.batch,d)&&save.mem23.batch.wrongIds24?.length&&
    save.mem23.batch.index>=save.mem23.batch.ids.length);
  const rescueQuiz=!!(rescue&&!fullNeed&&!available&&!retry);
  const plan=total>=G24.stop?0:total>=G24.unlock?1:total>=G24.tight?3:total>=G24.warn?5:7;
  const block=needed>0&&(available>0||retry||rescueQuiz),rest=needed>0&&!block;
  const quota=needed?0:sampled&&total?Math.min(plan,Math.ceil(cap*M23.batch/L.daily)):plan;
  return {block,rest,needed,fullNeed,rescue,rescueQuiz,quota,spent:budget.spent};
}
function assistedQuota27(s){
  if(s.needed)return 0;
  const cap=retentionQuota24();
  if(!s.totalDue)return cap||L.newTask;
  if(s.totalDue>=G24.stop)return 0;
  return Math.min(cap,Math.max(Math.ceil(L.daily*s.quota/M23.batch),L.daily-s.totalDue));
}
function restNow27(){
  keepAdventure24();
  persist([]);enter('MENU');mode.rest27=true;
  say('本轮宝箱需要补测。'+guardTime24(guardStatus24().nextAt));
}
function restView27(){
  skyBackdrop20();veil();
  const s=guardStatus24(),w=Math.min(456,W-24),h=Math.min(390,H-20);
  const x=(W-w)/2,y=(H-h)/2,left=x+18,inner=w-36,mid=W/2;
  const title=s.rest?'宝箱正在等待补测':s.block?'现在可以消词了':'可以继续冒险了';
  round20(x,y,w,h,20,vert(y,h,'#203663','#0e193c'),'#5b7ca1',1.25);
  label(title,mid,y+h*.105,Math.min(25,h*.076),WHITE,'center',850,inner);
  const t='本轮宝箱 '+fmt(s.count)+' / '+G24.full+' 词';
  label(t,mid,y+h*.212,Math.min(16,h*.052),CYAN,'center',700,inner);
  const safe=canSave?heldLabel24()||'学习进度已保留':'未能保存，请先导出账号';
  label(safe,mid,y+h*.31,Math.min(16,h*.053),GOLD,'center',730,inner);
  const line=s.needed?'再消 '+fmt(s.needed)+' 词，继续冒险':'接着上次的进度跑吧';
  label(line,mid,y+h*.404,Math.min(17,h*.052),WHITE,'center',720,inner);
  const note=s.rest?guardTime24(s.nextAt):'等待和补测都不会扣掉主线连击';
  label(note,mid,y+h*.484,Math.min(14,h*.05),DIM,'center',620,inner);
  const bh=h*.112,button=(id,text,k,act,on=false)=>slim(id,text,left,y+h*k,inner,bh,act,on,false,CYAN);
  button('restBack27','返回首页',.557,()=>enter('MENU'),true);
  button('restPlan27','学习计划',.695,()=>openHub('plan13'));
  if(!s.needed)button('restResume27','继续冒险',.833,backToAdventure24);
  else if(s.ready||s.queuedReady)button('restExtra27','去消词',.833,()=>openChest23());
  else button('restStudy27','查看词表',.833,()=>openHub('words'));
}
function allowAdventure27(){
  const s=guardStatus24();
  return !s.needed&&!noRoute201()&&(save.settings.chapter||counts().ready>0||!!selectReview28(s,false));
}
function autoChest27(scope=null){openChest23(scope,true)}
function priority27(a,b){
  return recallKey(a)-recallKey(b)||Number(b.pending)-Number(a.pending)||b.lapses23-a.lapses23;
}
// 跨午夜可以续完一组。过期题组只释放题单，所有词的原有欠账仍在。
function resumable27(z,d=dayNumber()){
  return !!z&&z.date<=d&&z.date>=d-1&&
    (z.index<z.ids.length||z.wrongIds24?.length>0);
}
// 先判定能否认证，再安排冷却。避免先写 hold 再判错，或者辅助拼写重置整年的抽查间隔。
function certifyRecall27(w,ok,details,box){
  const s=guardStatus24(),now=Date.now(),isDue=ready24(w,now);
  const first=w.paid24!==dayNumber(),coins=save.coins;
  const result=cleared=>({cleared,opened241:!!(cleared&&s.needed&&!guardStatus24().needed),coins:save.coins-coins,repeat:!first});
  if(!isDue||sealed27(w)||w.manual253)return result(false);
  const signed=!!details.spelling&&!details.gap23;
  const corrected=!!details.retried24&&ok;
  const aided=!!details.aided||corrected;
  const timed=memoryDue(w,now)&&now-auditStart27(w)>=delay23(w);
  const early=w.lv23>=2&&(!timed||!signed||w.hot23&&now-w.hot23<M23.retryMinutes*60000);
  const valid=ok&&!aided&&(w.lv23<2&&!w.hold24||signed)&&(!early||!!w.hold24);
  const formal=!aided&&!early;
  // 只在宝箱正式收卷后登记。普通穿插题、改拼机会与重复点击不产生额外错词。
  if(box&&!ok)noteChestMiss29(w);
  if(!valid)hold24AfterAttempt(w,now);
  if(formal){
    record(w,ok,{...details,cert23:true,aided:false,guard24:true,pay24:valid&&first?s.mult:0});
  }else{
    // 被提示或提前练习不改变正确率、独立拼写成绩与长期预约。补测可以解除短期占位。
    paceDay27(dayNumber(),true).attempts++;
    if(ok)cheerWord(w);else stopWord();
  }
  if(valid){
    // 独立通过正式拼写或已经毕业就不再回访。刚看完答案的即时重测不能替代它。
    if((signed&&formal)||sealed27(w))forgetMiss29(w.id);
    const paid=onClear24(w,s,box);
    if(paid&&!mode.recallCoins21)earn(Math.round(G24.reviewCoins*s.mult));
  }
  return result(valid);
}

// 只保存本轮的词条 ID。排队词由原始到期日还原，进度和补测时间仍各自独立。
function readRound241(ids){
  if(!Array.isArray(ids))return null;
  return [...new Set(ids.filter(id=>Number.isInteger(id)||typeof id==='string'))].slice(0,G24.full);
}
function freezeRound241(h,active){
  h.round241=active.map(w=>w.id);
  guardCache24=null;
}
// 主线正常作答才推进排队，复习跑酷、畅跑、跳过和挂起均不补入。
function afterRoad241(){
  const h=save.guard24,s=guardStatus24();
  if(!h.round241||s.needed)return;
  if(++h.road241<G24.roadWindow)return;
  h.grace241=false;h.road241=0;
  guardStatus24(true,G24.refill);
}
function byTime241(a,b){return recallKey(a)-recallKey(b)}
// 旧版溢出时保留未完成的题组和补测中的词，余下位置按到期先后装箱。
function firstRound241(all){
  const z=save.mem23.batch,reserved=new Set(resumable27(z)?z.ids.slice(z.index):[]);
  const rank=w=>reserved.has(w.id)?0:w.hold24?1:2;
  return all.slice().sort((a,b)=>rank(a)-rank(b)||byTime241(a,b)).slice(0,G24.full);
}
function more241(s){return s.ready||s.queuedReady}

// V29 只保存有需要的词。队列顺序就是最近练习顺序，after 按账号累计主线墙数计算。
// 读档早于 save、byId 和 dayNumber 的初始化，完全使用本次加载的词和题组。
function readMissRoad29(v,words,batch,clock){
  const cfg=CONFIG.missRoad29,queue=[],seen=new Set();
  const add=(w,errors,hits=0,after=clock+cfg.firstGap)=>{
    if(!w||seen.has(w.id)||w.manual253||sealed27(w))return;
    seen.add(w.id);
    queue.push({id:w.id,errors:clamp(Math.floor(number(errors)),1,Number.MAX_SAFE_INTEGER),
      hits:hits===1?1:0,after:Math.min(clock+cfg.reverseGap,Math.floor(number(after)))});
  };
  if(Array.isArray(v.missRoad29)){
    // 已清空的队列不从词条历史中二次恢复。兼容早期只存 ID 的记录。
    if(!v.missRoad29.length)return queue;
    const index=new Map(words.map(w=>[w.id,w]));
    for(const row of v.missRoad29){
      if(row&&typeof row==='object')add(index.get(row.id),row.errors,row.hits,row.after);
      else add(index.get(row),v.missCounts29?.[row]);
    }
  }else{
    // 旧档没有逐次来源，只迁移仍需修复的遗忘记录、未解决的反复错词及未结束的宝箱错题。
    const first=new Set(batch?.wrongIds24||[]),again=new Set(batch?.retryWrongIds24||[]);
    for(const w of words){
      const unresolved=w.pending&&(w.hold24||w.lapses23||w.peak23>=2||w.lv23>=2||w.wrong>=2);
      if(unresolved||w.repair23||first.has(w.id)||again.has(w.id))
        add(w,Math.max(again.has(w.id)?2:1,w.lapses23,unresolved?w.wrong:0));
    }
    queue.sort((a,b)=>b.errors-a.errors);
  }
  return queue.slice(0,cfg.capacity);
}
function readGuard24(v={},words=[],batch=null){
  v=v||{};
  const val=k=>Math.floor(number(v[k]));
  const plan=CONFIG.weave28,now=Date.now(),validId=id=>Number.isInteger(id)||typeof id==='string';
  const quick29=Array.isArray(v.quick29)?v.quick29.filter(a=>Array.isArray(a)&&validId(a[0])&&number(a[1])>now)
    .slice(-plan.quickLimit).map(([id,until])=>[id,Math.min(Number(until),now+plan.quickMinutes*60000)]):[];
  const rescue29=Array.isArray(v.rescue29?.ids)&&number(v.rescue29.left)>0?{
    left:clamp(Math.floor(number(v.rescue29.left)),1,P.rescue),
    ids:[...new Set(v.rescue29.ids.filter(validId))].slice(0,S.reviveCount)}:null;
  const power29=v.power29&&typeof v.power29==='object'?{
    hearts:rescue29?0:clamp(Math.floor(number(v.power29.hearts))||R.hearts,1,R.hearts),
    score:rescue29?0:clamp(Math.floor(number(v.power29.score))||P.start,1,P.maxSafe)}:null;
  return {locked:!!v.locked,fullOnce:!!(v.fullOnce||v.locked),emptied:!!v.emptied,
    power29,rescue29,quick29,regular29:Math.min(plan.quickEvery-1,val('regular29')),
    fluency29:Array.isArray(v.fluency29)?v.fluency29.filter(v=>v===0||v===1).slice(-plan.window):[],
    scope29:typeof v.scope29==='string'?v.scope29:'',
    round241:readRound241(v.round241),grace241:!!v.grace241,road241:Math.min(G24.roadWindow-1,val('road241')),
    total:val('total'),
    roadClock29:val('roadClock29'),visits29:val('visits29')%CONFIG.missRoad29.oldestEvery,lastMiss29:!!v.lastMiss29,
    missRoad29:readMissRoad29(v,words,batch,val('roadClock29')),
    date:val('date'),daily:val('daily'),cleanDay:val('cleanDay'),clean:val('clean'),bestClean:val('bestClean'),
    // 旧版 fresh、reviews 按新词量和消词量计数，不能当作已跑过的墙数。
    main28:Math.min(plan.bands[0][1],val('main28')),
    chain28:Math.min(plan.bands[plan.bands.length-1][2]+plan.extra,val('chain28')),
    streak:val('streak'),carry:readCarry24(v.carry)};
}
function occupied24(w,now=Date.now()){return !!w.hold24||memoryDue(w,now)}
function ready24(w,now=Date.now()){return w.hold24?w.hold24<=now:memoryDue(w,now)}
function roadReady24(w,now=Date.now()){
  return ready24(w,now)&&w.lv23<2&&!w.hold24&&!w.confused&&w.proof23<M23.hits-1;
}
function hold24(w,now){
  if(!occupied24(w,now))return;
  const z=save.mem23.batch;
  // 查阅答案后，之前的拼写证据失效，下一次补测从提示拼写开始。
  if(z&&z.ids[z.index]===w.id){z.phase='';z.retried=false}
  w.hold24=now+M23.retryMinutes*60000;
  guardCache24=null;
}
// 只在作答、切换账号或跨过下一个到期点时扫描词库。绘制界面直接取缓存。
function guardStatus24(refresh=false,admit=0,swapCold=false){
  const h=save.guard24,now=Date.now(),d=dayNumber();
  if(!refresh&&guardCache24?.owner===save&&guardCache24.date===d&&guardCache24.at<=now&&now<guardCache24.expire)return guardCache24;
  if(h.date!==d){h.date=d;h.daily=h.main28=h.chain28=h.streak=0;h.fluency29=[]}
  const all=[];
  let expire=Infinity,nextAt=Infinity,soon=0;
  for(const w of vocab){
    const at=w.hold24||w.recallAt;
    if(!at)continue;
    if(w.hold24||at<=now)all.push(w);
    else if(w.lv23<2){
      const approaching=at-M23.retryMinutes*60000;
      if(approaching<=now)soon++;else expire=Math.min(expire,approaching);
    }
    if(at>now)expire=Math.min(expire,at);
  }
  // 快速回忆只记录自己的冷却时间，不改正式消词时间和待消数。
  h.quick29=h.quick29.filter(([,until])=>until>now);
  for(const [,until] of h.quick29)expire=Math.min(expire,until);
  // 首次显示解锁目标时就固定成员。即使留在首页，时间推进也只能改变排队量和冷却状态。
  if(h.round241===null&&(all.length>=G24.full||h.locked||resumable27(save.mem23.batch,d)))freezeRound241(h,firstRound241(all));
  let active=all,waiting=[];
  if(h.round241!==null){
    const ids=new Set(h.round241);
    active=[];for(const w of all)(ids.has(w.id)?active:waiting).push(w);
    if(admit>0&&active.length<G24.full&&waiting.length){
      waiting.sort(byTime241);
      active.push(...waiting.splice(0,Math.min(admit,G24.full-active.length)));
    }
    // 只有玩家主动开始下一组，且本轮全部在等补测，才用可练的词等量换位。
    if(swapCold&&active.length&&waiting.length&&!active.some(w=>ready24(w,now))&&waiting.some(w=>ready24(w,now))){
      const reserve=new Set(save.mem23.batch?.ids.slice(save.mem23.batch.index)||[]);
      const swap=waiting.filter(w=>ready24(w,now)).sort(byTime241).slice(0,Math.min(active.length,M23.batch));
      const chosen=new Set(swap);waiting=waiting.filter(w=>!chosen.has(w));
      active.sort((a,b)=>Number(reserve.has(b.id))-Number(reserve.has(a.id))||byTime241(a,b));
      waiting.push(...active.splice(-swap.length,swap.length,...swap));
      freezeRound241(h,active);
    }else if(active.length!==h.round241.length||admit>0)freezeRound241(h,active);
    // 刚清空的结果页保持原样，点下一组或回到主线后再装箱。
    if(!all.length&&!h.grace241&&!mode.box23&&!run?.race24&&gameState!=='PAUSED'){
      h.round241=null;h.road241=0;
    }
  }
  const count=active.length,list=[];
  for(const w of active){
    if(ready24(w,now))list.push(w);
    else nextAt=Math.min(nextAt,recallKey(w));
  }
  if(!count)nextAt=expire;
  const queued=waiting.length,queuedReady=waiting.reduce((v,w)=>v+Number(ready24(w,now)),0);
  if(count>=G24.full){h.locked=true;h.fullOnce=true}
  if(h.locked&&count<G24.unlock)h.locked=false;
  if(!all.length&&!h.missRoad29.length)h.main28=h.chain28=0;
  const {quota,needed,fullNeed,rescue,rescueQuiz,block,rest,spent}=reviewPolicy27(h,count,queued,list.length+queuedReady,d);
  const clean=d-h.cleanDay<=1?h.clean:0;
  return guardCache24={owner:save,date:d,at:now,expire,active,queued,queuedReady,totalDue:all.length,nextAt:Number.isFinite(nextAt)?nextAt:0,
    list,waiting,count,ready:list.length,locked:h.locked,needed,fullNeed,rescue,rescueQuiz,block,rest,spent,soon,quota,clean,
    daily:h.daily,fun:h.daily>=G24.freeAfter,mult:count>=G24.warn?G24.boost:1};
}
function quota23(){return assistedQuota27(guardStatus24())}
function guardGate24(){
  const s=guardStatus24();
  if(s.rest){restNow27();return true}
  if(!s.block)return false;
  if(s.rescueQuiz)return rescueQuiz29();
  autoChest27();return true;
}
// ==================== 边跑边复习 ====================
// 先看能在当前跑道练的旧词，再看本词库最近五次快速回忆。只在真正碰墙时记一次。
function scopeRoad29(){return save.settings.chapter?'course:'+save.settings.skipped201.join(','):save.settings.deck}
function rhythm28(s,pool=roadPool29(s,false)){
  const cfg=CONFIG.weave28,h=save.guard24;
  if(!pool.load)return [1,0];
  let [,main,reviews]=cfg.bands[0];
  for(const [from,m,r] of cfg.bands)if(pool.load>=from){main=m;reviews=r}
  const recent=h.fluency29;
  if(h.scope29===scopeRoad29()&&recent.length===cfg.window&&recent.reduce((n,v)=>n+v,0)<cfg.fluent){
    if(main>1)main=cfg.slowMain;else reviews+=cfg.extra;
  }
  // 反复错过的词满足回访间隔就可以插入，不为它额外空等一轮。
  if(pool.word?.type==='miss')main=Math.min(main,CONFIG.missRoad29.firstGap);
  return [main,reviews];
}
function afterUnlock29(){
  const h=save.guard24;
  return h.grace241&&h.road241<CONFIG.weave28.returnGap;
}
function dueMix24(s,pool=roadPool29(s)){
  if(s.needed||afterUnlock29()||!pool.word)return false;
  const h=save.guard24,[main,reviews]=rhythm28(s,pool);
  if(h.scope29&&h.scope29!==scopeRoad29())return false;
  return h.chain28?h.chain28<reviews:h.main28>=main;
}
function fluencyRoad29(q,solo){
  const h=save.guard24,c=CONFIG.weave28;
  // 沿用上一题站位也算有效选择，不要求孩子为了证明速度额外按一下左右键。
  const limit=CONFIG.quest20.great+Math.max(0,q.w.word.length-5)*R.longWord;
  const decision=q.lastChoice===q.chosen?q.pickedAt:q.elapsed;
  const fast=solo&&(!q.intent20||decision<=limit);
  h.fluency29.push(+fast);
  if(h.fluency29.length>c.window)h.fluency29.shift();
  if(q.quick29){
    const minutes=solo?c.quickMinutes:c.againMinutes;
    h.quick29.push([q.w.id,Date.now()+minutes*60000]);
    if(h.quick29.length>c.quickLimit)h.quick29.shift();
    h.regular29=0;
  }else if(!q.missRoad29)h.regular29=Math.min(c.quickEvery-1,h.regular29+1);
  if(guardCache24)guardCache24.preview28=null;
}
function countWall28(review){
  const h=save.guard24,s=guardStatus24();
  const cfg=CONFIG.weave28,scope=scopeRoad29();
  if(h.scope29&&h.scope29!==scope){h.main28=h.chain28=h.regular29=0;h.fluency29=[]}
  h.scope29=scope;
  if(!review){
    h.roadClock29++;
    // 同一词若本来就在本章主线里，先完成这一墙，再把额外练习错开。
    const row=h.missRoad29.find(a=>a.id===walls[0]?.w.id);
    if(row)row.after=Math.max(row.after,h.roadClock29+CONFIG.missRoad29.firstGap);
  }
  if((!s.totalDue&&!h.missRoad29.length)||s.needed){h.main28=h.chain28=0;return}
  h.main28=review?0:Math.min(cfg.bands[0][1],h.main28+1);
  h.chain28=review?Math.min(cfg.bands[cfg.bands.length-1][2]+cfg.extra,h.chain28+1):0;
}
// 题组未做完时保留剩余题和错词再测。其他章节断点也不能被插题提前消费。
function reserved28(active){
  const ids=new Set(),z=save.mem23.batch;
  if(resumable27(z)){
    for(const id of z.ids.slice(z.index))ids.add(id);
    for(const id of z.wrongIds24||[])ids.add(id);
    for(const id of z.retryIds24||[])ids.add(id);
  }
  const keep=(q,i)=>{if(q)for(const id of q.slice(i))ids.add(id)};
  if(active&&run?.stage)keep(run.queue14,run.stageCount);
  const cp=save.checkpoint14;
  if(cp)keep(cp.queue,cp.count);
  for(const p of Object.values(save.parked201||{}))keep(p.queue,p.count);
  return ids;
}
// 词库数组只在切换账号、选库、修改自建词和跳章时更新。复用索引，避免在每帧扫描万词。
const deckSets28=new WeakMap();
function selectReview28(s,active=true){return roadPool29(s,active).word}
function roadPool29(s,active=true){
  if(s.needed||!(s.ready||s.queuedReady||save.guard24.missRoad29.length))return {word:null,load:0};
  const list=deck(),z=save.mem23.batch,h=save.guard24;
  if(!active&&s.preview28?.list===list&&s.preview28.batch===z&&s.preview28.at===z?.index&&s.preview28.clock===h.roadClock29)
    return s.preview28.pool;
  let allowed=deckSets28.get(list);
  if(!allowed){allowed=new Set(list);deckSets28.set(list,allowed)}
  const reserved=reserved28(active),now=Date.now();
  let due=null,miss=null,quick=null,load=0;
  const cooling=new Set(h.quick29.map(row=>row[0]));
  // 主线已经学完时，直接进入正式拼写，不反复刷只做认义的墙。
  const allowQuick=save.settings.chapter||counts().ready>0||active&&run?.retry?.length;
  // 复用词库索引，回访不受普通主线的 Lv.2 上限限制。只读候选，实际碰墙后才轮换。
  // 同一优先级按上次练习先后排序，连续错三次以上按同一档轮换。
  // 每四次取一次等得最久的候选，避免几个反复出错的词长期占满所有回访位。
  const rotate=h.visits29===CONFIG.missRoad29.oldestEvery-1;
  const rank=a=>Math.min(a.errors,CONFIG.missRoad29.priorityCap);
  for(const a of h.missRoad29){
    const w=byId.get(a.id);
    if(!w||!allowed.has(w)||reserved.has(a.id)||w.manual253||sealed27(w)||outside201(w))continue;
    // 同一词不能一面在等回访，一面被普通到期墙提前考到。
    reserved.add(a.id);
    if(a.after<=h.roadClock29){
      load++;
      if(!miss||!rotate&&rank(a)>rank(miss))miss=a;
    }
  }
  // 可直接消除的辨认题优先。须拼写、易混和补测词只做快速回忆，绝不写入正式成绩。
  // 当前箱与排队词各取最佳候选，出题不会改动被冻结的题单。
  for(const group of [s.list,s.waiting]){
    let d=null,a=null;
    for(const w of group){
      if(!allowed.has(w)||reserved.has(w.id)||!ready24(w,now)||w.manual253||sealed27(w)||outside201(w))continue;
      if(roadReady24(w,now)&&!retired201(w)){
        load++;
        if(!d||priority27(w,d)<0)d=w;
      }else if(allowQuick&&!cooling.has(w.id)){
        load++;
        if(!a||w.pending&&!a.pending||!!a.pending===!!w.pending&&priority27(w,a)<0)a=w;
      }
    }
    due??=d;quick??=a;
  }
  const pickQuick=quick&&(!due||h.regular29>=CONFIG.weave28.quickEvery-1);
  const word=miss&&(!due&&!quick||!h.lastMiss29)?{w:byId.get(miss.id),type:'miss'}:
    pickQuick?{w:quick,type:'quick'}:due?{w:due,type:'due'}:null;
  const pool={word,load};
  if(!active)s.preview28={list,batch:z,at:z?.index,clock:h.roadClock29,pool};
  return pool;
}
function forgetMiss29(id){
  const queue=save.guard24.missRoad29,i=queue.findIndex(a=>a.id===id);
  if(i<0)return null;
  if(guardCache24)guardCache24.preview28=null;
  return queue.splice(i,1)[0];
}
function noteChestMiss29(w){
  if(!w||w.manual253||sealed27(w))return;
  const h=save.guard24,cfg=CONFIG.missRoad29,queue=h.missRoad29;
  const old=forgetMiss29(w.id);
  if(queue.length>=cfg.capacity){
    // 优先保留反复答错的词。移出回访不影响宝箱原有的拼写计划。
    const lowest=queue.reduce((a,b)=>a.errors<=b.errors?a:b);
    forgetMiss29(lowest.id);
  }
  queue.push({id:w.id,errors:(old?.errors||0)+1,hits:0,after:h.roadClock29+cfg.firstGap});
  if(guardCache24)guardCache24.preview28=null;
}
// 练习证据只存在回访队列。答对两种方向才出队，提示和跳过不会取得或抹掉证据。
function settleMissRoad29(q,good,pass){
  const h=save.guard24,cfg=CONFIG.missRoad29,a=forgetMiss29(q.w.id);
  if(!a)return '回访结束';
  h.visits29=(h.visits29+1)%cfg.oldestEvery;
  const independent=!pass&&!q.aided&&!q.guided;
  if(independent)paceDay27(dayNumber(),true).attempts++;
  let msg=pass?'已跳过 · 稍后再练':'辅助练习 · 稍后再练';
  let gap=cfg.firstGap;
  if(independent&&good){
    if(q.en&&a.hits===1)return '双向答对 · 回访完成';
    a.hits=1;gap=cfg.reverseGap;msg='答对了 · 稍后换方向再练';
  }else if(independent){
    a.hits=0;msg='记住正确答案 · 稍后再练';
  }
  a.after=h.roadClock29+gap;
  h.missRoad29.push(a);
  return msg;
}
function onClear24(w,before,b){
  const h=save.guard24,d=dayNumber(),newCredit=w.paid24!==d;
  w.hold24=0;
  // 同日已发过金币的单词仍然可以靠真正消除补给，提示、标熟、回访和即时重测不增加进度。
  if(b&&h.rescue29&&--h.rescue29.left<=0){refillHearts29();b.healed29=true}
  if(newCredit){w.paid24=d;h.daily++;h.total++;paceDay27(d,true).clears++}
  const s=guardStatus24(true);
  if(before.fullNeed&&!s.fullNeed){
    // 满箱解锁后只暂缓补箱，先跑两题就可恢复穿插。
    h.grace241=true;h.road241=h.main28=h.chain28=0;
    if(!h.round241)freezeRound241(h,s.active);
  }
  if(!s.totalDue){
    if(h.fullOnce)h.emptied=true;
    if(h.cleanDay!==d){
      h.clean=h.cleanDay===d-1?h.clean+1:1;h.cleanDay=d;
      h.bestClean=Math.max(h.bestClean,h.clean);
    }
  }
  if(b){
    b.cleared24++;
    if(save.mem23.batch){
      const z=save.mem23.batch;
      if(z.date!==d){z.date=d;z.today27=0}
      z.today27=(z.today27||0)+1;
    }
    if(before.needed&&!s.needed)b.unlocked24=true;
    if(newCredit)b.paid24++;
  }
  const milestone=newCredit&&G24.dailyGifts.find(([n])=>h.daily===n);
  if(milestone){
    const [n,name,coins]=milestone;
    earn(coins);
    const label='今日 '+n+' 词 · '+name+' +'+coins+' 金币';
    if(b){b.dailyGift24=label;save.mem23.batch?.prizes.push(label)}
    notify(label,3);
  }
  guardCache24=null;
  return newCredit;
}
// 统一验收口。答错、看过答案、修改后重答都继续占位。短时补测只清本次欠账。
function checkRecall24(w,ok,details,box){
  return certifyRecall27(w,ok,details,box);
}
function hold24AfterAttempt(w,now){
  w.hold24=now+M23.retryMinutes*60000;
  guardCache24=null;
}
function guardTime24(at){
  if(!at)return '跟常常去认识新单词吧';
  const t=Math.max(0,Math.ceil((at-Date.now())/1000));
  return t<=3600?'再过 '+Math.floor(t/60)+' 分 '+String(t%60).padStart(2,'0')+' 秒可复习':'下次复习  '+planTime13(at,true);
}
function boxResume24(ids,index,scope){
  const remaining=ids.slice(index);
  return remaining.length&&ids.every(id=>byId.has(id))&&remaining.every(id=>guardStatus24().list.includes(byId.get(id))&&(!scope||scope.has(id))&&ready24(byId.get(id)));
}
function openChest23(scope=null,automatic=false){
  keepAdventure24();
  if(run?.stage&&!run.closed14)persist([]);
  const h=save.guard24,mem=save.mem23,d=dayNumber(),z=mem.batch;
  let s=guardStatus24(true);
  if(!s.ready&&s.queuedReady)s=guardStatus24(true,s.count?0:G24.refill,true);
  if(h.round241===null){freezeRound241(h,s.active);h.road241=0;s=guardStatus24(true)}
  if(s.block||scope&&!s.list.some(w=>scope.has(w.id)))scope=null;
  if(resumable27(z,d)&&(z.index||z.phase||z.retried)&&boxResume24(z.ids,z.index,null))scope=null;
  const baseResume=!!(resumable27(z,d)&&boxResume24(z.ids,z.index,scope));
  // 查过答案的词须独立拼写，不能继续走仅允许选择题的跑道。
  if(baseResume&&z.race24&&z.ids.slice(z.index,roadLength24(z)).some(id=>!roadReady24(byId.get(id))))z.race24=false;
  const retryReady=!!(resumable27(z,d)&&!z.retrying24&&z.index>=z.ids.length&&z.wrongIds24?.length&&z.ids?.every(id=>byId.has(id)));
  if(retryReady){
    z.retrying24=true;z.retryIds24=[...new Set(z.wrongIds24)];z.retryIndex24=0;z.retryRight24=0;z.retryResults24=[];z.retryWrongIds24=[];z.round24=2;
  }
  const retryResume=!!(resumable27(z,d)&&z.retrying24&&Array.isArray(z.retryIds24)&&z.retryIds24.length&&
    z.retryIndex24<=z.retryIds24.length&&z.ids?.every(id=>byId.has(id)));
  const resume=baseResume||retryResume;
  if(resume&&z.date!==d){
    // 语境题隔夜重进需重新提交拼写，昨天的奖励也不算今天的连续完成。
    z.phase='';z.date=d;z.today27=0;
  }
  // 主动练习和满箱消词保持正常组长，不因距离目标只差几秒就反复弹出一词小组。
  const limit27=s.rescue&&!s.fullNeed&&!resume?Math.min(M23.batch,s.rescue):
    automatic&&!resume&&!s.needed&&!s.spent?Math.min(M23.batch,Math.max(1,budget27().remaining)):M23.batch;
  const baseCards=resume?z.ids.map(id=>byId.get(id)).filter(Boolean):chestPool23(scope,limit27);
  const retryCards=retryResume?z.retryIds24.map(id=>byId.get(id)).filter(Boolean):[];
  const retrying=retryResume&&retryCards.length>0;
  const cards=retrying?retryCards:baseCards;
  cards.forEach(w=>{if(!w)throw Error('记忆宝箱词条不存在')});
  const baseIndex=baseResume?z.index:0;
  const parts=[0,0,0,0];
  baseCards.slice(baseIndex).forEach(w=>parts[chestBucket23(w)]++);
  const fast=s.list.filter(w=>roadReady24(w)&&(!scope||scope.has(w.id))).sort(priority27);
  const race=baseResume?(z.race24?baseCards.slice(baseIndex):[]):fast.slice(0,limit27);
  if(!baseResume&&s.block&&s.needed<race.length)race.length=s.needed;
  if(!baseResume&&race.length===M23.batch){
    const advanced=baseCards.filter(w=>w.lv23>=2);
    const month=advanced.find(w=>w.lv23>=4&&!w.hold24);
    const contextRound=Math.floor(save.guard24.total/M23.batch)%Math.round(1/G24.mix[4])===1;
    const tests=advanced.filter(w=>w.lv23<4).slice(0,G24.mix[3]);
    if(contextRound&&month)tests.push(month);
    race.splice(race.length-tests.length,tests.length,...tests);
  }
  const index=retrying?z.retryIndex24:(baseResume?z.index:0);
  const b={page:retrying?'task':'intro',count:cards.length,index,right:retrying?z.retryRight24:(baseResume?z.right:0),parts,streak:boxDays23(),resume:resume&&!retrying,
    race24:race.length,raceIds24:race.map(w=>w.id),resumeRace24:baseResume&&z.race24,
    cleared24:resume?z.cleared24:0,paid24:resume?z.paid24:0,unlocked24:resume&&!s.needed&&z.unlocked24,
    next:guardTime24(s.nextAt),stamp24:s.at,scope24:scope,auto27:automatic,prize:'',baseCount:baseCards.length,baseCards24:baseCards,
    round24:retrying?2:1,retrying24:retrying,results24:retrying?(z.retryResults24||[]):(resume&&z?.results24||[]),
    wrongIds24:resume&&z?.wrongIds24||[],retryIds24:resume&&z?.retryIds24||[],retryResults24:resume&&z?.retryResults24||[],
    retryWrongIds24:resume&&z?.retryWrongIds24||[],retryRight24:resume&&z?.retryRight24||0,firstRight24:resume?z.right:0};
  initSession('box23');run.score=save.score;run.meters=save.meters;
  sprint={kind:'box23',test:cards,cards,box23:b,round:b.round24};
  enter('QUIZ');
  if(retrying){if(b.index>=b.count)finishRetryChest24(b);else loadChestTask23(b)}
  persist([]);guardCue24(s.block?'heavy':'open');
  if(b.page!=='done')say(retrying?'第一轮错词再测。共 '+cards.length+' 词，请再记一次。':'常常的记忆宝箱。本轮 '+s.count+' 词，'+s.ready+' 词可复习。'+(s.queued?'另有 '+s.queued+' 词排队，不计入本轮。':'')+(s.block?recoveryText29(s)+'。':'')+(b.count?'本组 '+(b.count-b.index)+' 个词，不限时。':b.next));
}
function updateBox24(){
  const b=mode.box23;
  if(b.page==='task')return;
  const s=guardStatus24();
  if(b.page==='done'){b.more=more241(s);return}
  b.next=guardTime24(s.nextAt);
  if(b.stamp24!==s.at&&(!b.count&&s.ready||b.count&&s.ready===0||!b.resume&&b.count<M23.batch&&s.ready>b.count&&!b.scope24))openChest23(b.scope24,b.auto27);
}
function newBatch24(b,race=false){
  save.mem23.batch={date:dayNumber(),today27:0,ids:sprint.cards.map(w=>w.id),index:0,right:0,prizes:[],phase:'',retried:false,
    race24:race,mixed24:race&&b.count===M23.batch,combo24:0,cleared24:0,paid24:0,unlocked24:false,mult24:guardStatus24().mult,
    round24:1,results24:[],wrongIds24:[],retrying24:false,retryIds24:[],retryIndex24:0,retryRight24:0,retryResults24:[],retryWrongIds24:[]};
}
function finishCard24(b,w,oldPeak,at,okOverride=null){
  const z=save.mem23.batch;
  const status=okOverride==='manual'?'manual':okOverride==='skip'?'skip':okOverride===null?(b.result?.ok?'correct':'wrong'):(okOverride?'correct':'wrong');
  const ok=status==='correct';
  b.results24??=[];b.results24[at]=status;
  z.results24??=[];z.results24[at]=status;
  if(status==='wrong'){b.wrongIds24??=[];if(!b.wrongIds24.includes(w.id))b.wrongIds24.push(w.id);z.wrongIds24??=[];if(!z.wrongIds24.includes(w.id))z.wrongIds24.push(w.id)}
  z.phase='';z.retried=false;z.index=at+1;z.right=b.right;z.combo24=run.combo;
  z.cleared24=b.cleared24;z.paid24=b.paid24;z.unlocked24=b.unlocked24;
  const end=z.index===b.count;
  const needsRetry=end&&b.round24===1&&z.wrongIds24?.length;
  if(end&&!needsRetry)payChest23(b);
  persist([w]);
  z.prizes.push(...newAwards23(oldPeak));
  b.prizes=z.prizes;
  b.prize=z.prizes.length?z.prizes.join(' · '):'';
  if(!end&&z.prizes.length)flushPlayer();
}
function finishBox24(b){
  b.page='done';b.openAt=time;b.more=more241(guardStatus24());mode.question=null;
  b.finalWrongIds24=[...new Set(b.finalWrongIds24||b.retryWrongIds24||[])];
  b.finalWrongWords24=b.finalWrongIds24.map(id=>byId.get(id)).filter(Boolean);
  guardCue24(b.unlocked24?'unlock':'win');
  const wrong=b.finalWrongWords24.length?'本轮仍需复习 '+b.finalWrongWords24.length+' 词':'本轮没有遗留错词';
  say((b.reward||'本组完成')+'，消除 '+b.cleared24+' 个词。'+wrong+'。'+b.prize);
}
function canGo24(){return allowAdventure27()}
function backToAdventure24(){
  const cp=save.checkpoint14,c=savedTrip24();
  if(c&&c.i>=0)startLevel(c.i);
  else if(save.settings.chapter&&cp)startLevel(cp.i);
  else start();
}

// 复习跑酷复用同一条跑道、同一套碰撞和进化。进入时不覆盖主线的关卡或断点。
function beginRace24(b,fun=false){
  const s=guardStatus24();
  if(fun){
    if(!s.fun)return;
    // 只抽当天已经独立答对的词。既不展示待考词，也不修改长期记忆排期。
    const learned=vocab.filter(w=>!w.manual253&&!sealed27(w)&&w.paid24===dayNumber()&&!occupied24(w));
    if(learned.length<4){notify('先把今天到期的词再巩固一下吧');return}
    run.race24={fun:true,learned,bag:[],b};run.combo=0;
  }else{
    if(!b.race24||b.resume&&!b.resumeRace24)return;
    if(!b.resume){
      const cards=b.raceIds24.map(id=>byId.get(id));
      if(!cards.every((w,i)=>i<roadLength24({ids:cards})?roadReady24(w):ready24(w)))return openChest23();
      sprint.cards=sprint.test=cards;b.count=cards.length;
      newBatch24(b,true);
    }
    const z=save.mem23.batch;
    run.race24={fun:false,b};
    run.combo=run.bestCombo=z.index?z.combo24:save.guard24.streak;
  }
  run.nextTyping=Infinity;run.meters=0;
  enter('RUN');persist([]);if(gameState==='RUN')effect('start');
}
function funQuestion24(w,r){
  const options=[w];
  for(const o of shuffle(r.learned)){
    if(!options.some(t=>conflict(t,o)))options.push(o);
    if(options.length===4)break;
  }
  if(options.length<4)return null;
  const en=Math.random()<R.englishChance,choices=shuffle(options);
  return {w,en,prompt:en?w.word:w.meaning,kind:'normal',labels:choices.map(t=>en?t.meaning:t.word),
    options:choices,correct:choices.indexOf(w)};
}
function spawnReview24(insert=null,type='due'){
  const r=run.race24;
  let w=insert,q;
  if(r?.fun){
    if(!guardStatus24().fun)return openChest23();
    r.learned=r.learned.filter(w=>!occupied24(w));r.bag=r.bag.filter(w=>!occupied24(w));
    if(r.learned.length<4)return openChest23();
    if(!r.bag.length)r.bag=shuffle(r.learned);
    w=r.bag.pop();q=funQuestion24(w,r);
    if(!q){openChest23();notify('本组词义相近，先换一组吧');return}
  }else{
    if(!insert){
      const z=save.mem23.batch;
      if(!z)return endRace24();
      if(z.index>=roadLength24(z)){
        z.race24=false;
        r.b.index=z.index;r.b.resumeRace24=false;
        run.race24=null;run.meters=save.meters;
        enter('QUIZ');
        if(z.index>=sprint.cards.length){
          if(r.b.wrongIds24?.length)startRetryChest24(r.b);else finishBox24(r.b);
          persist([]);return;
        }
        loadChestTask23(sprint.box23);persist([]);return;
      }
      r.b.index=z.index;
      w=sprint.cards[z.index];
    }
    const visit=type==='miss'&&save.guard24.missRoad29.find(a=>a.id===w?.id);
    if(!w||(type==='miss'?!visit:type==='quick'?!ready24(w):!roadReady24(w))){
      if(insert)return false;
      return openChest23();
    }
    // 先从释义找回英文词形，再换方向验证词义。回访不读写正式方向证据。
    const en=visit?visit.hits===1:type==='quick'?false:w.dirs23===1?false:w.dirs23===2?true:weakDirection20(w)??(Math.random()<R.englishChance);
    q=question(w,en);
  }
  const read=R.readMin+Math.max(0,w.word.length-5)*R.longWord;
  const lead=Math.max(R.lead,run.speed*read);
  mode.auto=null;mode.recallCoins21=0;
  walls.push({...q,review24:true,insert24:!!insert,missRoad29:type==='miss',quick29:type==='quick',study:null,guided:false,z:lead,lead,resolved:false,age:0,chosen:-1,preview:0,
    lastChoice:-1,changes:0,elapsed:0,pickedAt:0,hidden:[],aided:false,grace:R.lateGrace});
  run.nextAt=run.meters+Math.max(lead+run.speed*R.feedback,R.spawn+rnd(-R.spread,R.spread));
  say((type==='miss'?'错词回访，保留连击。':type==='quick'?'快速回忆，拼写仍在宝箱。':r?.fun?'旧词畅跑。':'复习跑酷。')+q.prompt+'，'+q.labels.join('，'));
  return true;
}
// 十词混合挑战以前四面墙热身。适合跑酷的词不够一组时，先做短跑。
function roadLength24(z){
  return z.ids.length===M23.batch?G24.mix[0]:z.ids.length;
}
function endRace24(){
  const b=run.race24.b;
  run.race24=null;run.meters=save.meters;
  enter('QUIZ');finishBox24(b);
}
function settleRoad24(q,good,pass,oldTier){
  const r=run.race24,b=r?.b,w=q.w,solo=good&&!q.aided&&!q.guided,old=awardSnapshot23();
  let msg=pass?'已跳过':good?'正确':'再试一次';
  if(q.insert24){
    // 共享原来的复习位，只在碰墙或明确跳过时消耗。回访不改主线的重试队列。
    run.count--;countWall28(true);fluencyRoad29(q,solo);
    save.guard24.lastMiss29=!!q.missRoad29;
    if(!q.missRoad29&&!q.quick29)run.retry=run.retry.filter(t=>t.id!==w.id);
  }
  if(pass){if(!q.missRoad29&&!q.quick29)run.skips++;effect('skip')}
  else{
    const a=wallBounds(q,q.chosen),x=a.x+a.w/2,y=a.y+a.h/2;
    q.impact={x:x/W,y:y/H,r:a.w*.48/Math.min(W,H)};
    burst(clamp(x,18,W-18),y,good?F.win:F.loss,good?'#4dffaf':'#ff4366');
    if(solo&&!q.insert24){
      run.combo++;run.bestCombo=Math.max(run.bestCombo,run.combo);
      noteGrade20(q,true);
      if(comboTier()>oldTier)startEvolution(comboTier());
    }else if(!good){
      if(!q.insert24){run.combo=0;mode.evo=mode.call=null}
      flash=F.flash;shake=R.shake;
    }
    effect(good?q.rank20?.toLowerCase()||'right':'wrong',solo&&!q.insert24&&run.combo%P.comboEvery===0);
  }
  if(q.missRoad29||q.quick29){
    // 只复用碰撞、朗读和反馈。绝不写入词条、消词计数、主线成绩或长期记忆时间戳。
    run.visited29=true;
    if(q.quick29){
      if(!pass&&!q.aided)paceDay27(dayNumber(),true).attempts++;
      msg=solo?'认出来了 · 宝箱再验证':pass?'稍后再练':good?'辅助回忆 · 稍后再练':'记住词形 · 稍后再练';
    }else msg=settleMissRoad29(q,good,pass);
    if(good)cheerWord(w);else stopWord();
  }else if(r?.fun){
    if(good)cheerWord(w);else stopWord();
    msg=good?'旧词畅跑 · 连击 '+run.combo:msg;
  }else{
    if(b&&good)b.right++;
    if(pass){
      w.skips++;save.stats.skips++;expose20(w);hold24(w,Date.now());msg='稍后再试 · 保留在宝箱';
    }else{
      const res=checkRecall24(w,good,{en:q.en,fromRoad:true,ms:Math.round(1000*(q.pickedAt||q.elapsed)),
        changes:q.changes,aided:q.aided||q.guided,other:q.options[q.chosen]},b);
      msg=res.cleared?'消除 1 词'+(res.coins?'  ·  +'+res.coins+' 金币':''):good?'辅助练习 · 稍后再试':q.insert24?'答错 · 留在宝箱':'稍后再试 · 不扣爱心';
      if(q.insert24&&res.cleared&&!res.repeat)q.recharge29=true;
      if(q.insert24&&res.cleared)run.cleared28++;
    }
    if(b){
      save.guard24.streak=run.combo;
      finishCard24(b,w,old,b.index,pass?'skip':good);
    }
  }
  if(q.insert24){
    const delta=energy(pass?-P.reviewPass:!good?-P.reviewWrong:q.recharge29?P.clear:0);
    if(delta<0)run.clean=0;
    msg=finishEnergy29(q,msg+energyText29(delta));
    persist(q.quick29||q.missRoad29?[]:[w]);
  }
  mode.feedback={label:msg,q};say(msg+'，'+w.word+'，'+w.meaning);
}
// 主线的字母、词墙、反馈是一个整体。只在两组之间穿插，首领和限时事件先跑完。
function beforeSpawn24(){
  if(run.race24){spawnReview24();return true}
  if(guardGate24())return true;
  const s=guardStatus24();
  if(run.stage?.boss||run.event||afterUnlock29())return false;
  const pool=roadPool29(s);
  if(!dueMix24(s,pool))return false;
  return spawnReview24(pool.word.w,pool.word.type);
}

// 强制复习是主线的暂停点。只存一份可消费的断点，复习连击绝不写到这里。
// 章节的题单、得分和物品沿用 checkpoint14，无尽模式则保存滚动中的里程与出题队列。
const roadFields24=['score','meters','hearts','elapsed','count','answers','right','earned','skips','clean',
  'nextTyping','typings','nextGate','eventAt','slow','double','phase','probes','recalled','decision','decisions',
  'fastWins201','gold20','cleared28'];
function readCarry24(raw){
  if(!raw||!Number.isInteger(raw.combo)||raw.combo<0)return null;
  const data={combo:raw.combo,bestCombo:Math.max(raw.combo,number(raw.bestCombo))};
  if(Number.isInteger(raw.i)&&raw.i>=0&&raw.i<stageCount())return {...data,i:raw.i,between:!!raw.between};
  if(raw.i!==-1||!raw.road||typeof raw.deck!=='string'||!number(raw.road.score)&&raw.road.hearts!==0)return null;
  const road=raw.road,r={extra:!!road.extra,shield:!!road.shield,skills:{}};
  for(const k of roadFields24)r[k]=number(road[k]);
  for(const [id] of CONFIG.skills)r.skills[id]=number(road.skills?.[id]);
  for(const k of ['retry','recent','missed','seen','reviewed','mastered','directions'])r[k]=Array.isArray(road[k])?road[k]:[];
  if(road.event&&CONFIG.events[road.event.id])r.event={...road.event};
  r.lastEvent=road.lastEvent;r.lastEn=!!road.lastEn;
  return {...data,i:-1,deck:raw.deck,road:r};
}
function keepAdventure24(){
  if(!run||run.training||run.race24||run.finished)return;
  if((run.score<=0||run.hearts<=0)&&!save.guard24.rescue29)return;
  const h=save.guard24,t=run.stage;
  if(t){
    const i=run.closed14?run.nextLevel:t.i;
    if(i==null||!run.combo&&!save.guard24.rescue29)return;
    h.carry={i,combo:run.combo,bestCombo:run.bestCombo,between:!!run.closed14};
  }else if(gameState==='RUN'||gameState==='PAUSED'&&paused?.state==='RUN'){
    const road={skills:{...run.skills},extra:run.extra,shield:run.shield,recent:run.recent.slice(),
      retry:run.retry.map(v=>({...v})),directions:[...run.directions||[]],missed:[...run.mistakes.keys()],
      seen:[...run.seen],reviewed:[...run.reviewed],mastered:[...run.newMastered],
      event:run.event?{...run.event}:null,lastEvent:run.lastEvent,lastEn:run.lastEn};
    for(const k of roadFields24)road[k]=number(run[k]);
    const q=walls[0]||paused?.walls?.[0];
    if(q&&!q.resolved&&!q.review24)road.retry.unshift({id:q.w.id,at:run.count});
    h.carry={i:-1,deck:save.settings.deck,combo:run.combo,bestCombo:run.bestCombo,road};
  }
}
function savedTrip24(){
  const c=save.guard24.carry;
  if(!c)return null;
  if(c.i===-1)return !save.settings.chapter&&save.settings.deck===c.deck?c:null;
  return save.settings.chapter&&unlocked(c.i)&&!skipped201(stageInfo(c.i).chapter)?c:null;
}
function heldLabel24(){
  const c=savedTrip24();
  return c?.combo?'已保留 '+fmt(c.combo)+' 连击 · '+EV[tierOf(c.combo)].name:'';
}
function restoreTrip24(i){
  const c=savedTrip24();
  if(!c||i!==c.i)return false;
  // 消费后立刻随本次出题写回，答错后不能再从宝箱领回旧连击。
  save.guard24.carry=null;
  if(i===-1){
    const r=c.road;
    for(const k of roadFields24)run[k]=r[k];
    for(const k of ['skills','extra','shield','event','lastEvent','lastEn'])run[k]=r[k];
    run.retry=r.retry.filter(t=>t&&byId.has(t.id)&&!retired201(byId.get(t.id)));
    run.recent=r.recent.filter(id=>byId.has(id));
    run.directions=new Map(r.directions.filter(p=>Array.isArray(p)&&byId.has(p[0])));
    run.mistakes=new Map(r.missed.filter(id=>byId.has(id)).map(id=>[id,byId.get(id)]));
    run.seen=new Set(r.seen);run.reviewed=new Set(r.reviewed);run.newMastered=new Set(r.mastered);
  }
  run.combo=c.combo;run.bestCombo=Math.max(c.combo,c.between?0:c.bestCombo);
  return true;
}
function keepAfterLevel24(){
  const s=guardStatus24();
  if(s.needed||s.ready&&run.daily20)keepAdventure24();
}

function spellingTask23(w,allow=true){
  const s=spellForm(w),gap=allow&&!w.hold24&&w.lv23<2&&w.proof23<M23.hits-1&&s.length>=M23.gapLength;
  let mask=hintMask241(w);
  if(gap){
    const hide=new Set(shuffle([...s].map((_,i)=>i).filter(i=>mask[i]==='_')).slice(0,Math.ceil(s.length*M23.gapPart)));
    mask=[...s].map((c,i)=>hide.has(i)?'_':c).join('');
  }
  const title=w.hold24&&!memoryDue(w)?'间隔补测 · 提示拼写':w.repair23?'遗忘巩固':voluntary27(w)?'自选复习':w.lv23>=5?(w.audit27?auditDays27(w)+' 日抽查':'记忆抽查'):w.lv23===4?'三十日验证':w.lv23===3?'七日验证':w.lv23===2?'次日验证':gap?'补全单词':'拼写练习';
  return {w,title,kind:gap?'gap':'spell',mask,clue:clue20(w)};
}
function context23(w){
  if(w.lv23<4||!/^[A-Za-z]+$/.test(w.word)||!/[.!?]["”']?$/.test(w.example))return null;
  // 只使用能挖去原形的完整例句。屈折变化或例句本身泄露词根时，保留提示拼写。
  const re=new RegExp('\\b'+w.word+'\\b','ig'),context=w.example.replace(re,'_____');
  if(context===w.example||context.toLowerCase().includes(w.word.toLowerCase())||context.length>M23.maxContext)return null;
  const q=question(w,false);
  if(q.options.length!==4||q.options.some(o=>o!==w&&new RegExp('\\b'+spellForm(o)+'\\b','i').test(context)))return null;
  return {w,title:'语境挑战',kind:'cloze',context,options:q.labels,correct:q.correct,choices:q.options};
}
function loadChestTask23(b){
  if(b.result)closeMemoryTip29(b.result);
  const w=sprint.cards[b.index],z=save.mem23.batch;
  prepareMemoryTip29(w);
  mode.index=b.index;mode.wait=0;mode.recallCoins21=0;
  b.page='task';b.result=null;b.typed='';b.note='';b.started=time;
  // 先测缺失的辨认方向，再做缺字提取。高级验证先提示拼写，拼对再读语境。
  const mixed=z.mixed24&&b.count===M23.batch,cut=G24.mix[0]+G24.mix[1];
  const gap=mixed&&b.index>=cut&&b.index<cut+Math.floor(G24.mix[2]+(Math.floor((save.guard24.total-b.paid24)/M23.batch)%2===0?.5:0));
  if(!w.hold24&&w.lv23<2&&w.proof23<M23.hits-1&&(mixed?b.index<cut:!(w.dirs23&1)||w.confused||w.proof23<1)){
    const en=!(w.dirs23&1)&&!w.confused;
    const q=question(w,en);
    b.q={w,title:w.confused?'易混辨析':'双向巩固',kind:'choice',en,context:q.prompt,options:q.labels,correct:q.correct,choices:q.options};
  }else b.q=(z.phase==='context'&&context23(w))||spellingTask23(w,!mixed||gap);
  mode.question=b.q;
  if(z.retried)b.note='再拼一次，确认后提交';
  announceTask23(b.q);
}
function announceTask23(q){
  say(q.title+'。'+(q.kind==='cloze'?'填入表示“'+q.w.meaning+'”的词。':'')+(q.options?q.context+'。'+q.options.join('，'):q.w.meaning+'，'+q.w.pos+'。只填空格。'+q.mask.replaceAll('_',' 空 ')));
}
function chestStart23(b){
  const m=save.mem23;
  if(!b.count)return;
  if(sprint.cards.slice(b.index).some(w=>!ready24(w)))return openChest23();
  if(b.resumeRace24)return beginRace24(b);
  if(!b.resume)newBatch24(b);
  loadChestTask23(b);persist([]);
}
function nearMiss23(a,b){
  if(a.length<3)return false;
  if(editDistance(a,b)===1)return true;
  const i=[...a].findIndex((x,i)=>x!==b[i]);
  return i>=0&&i+1<a.length&&a.slice(0,i)+a[i+1]+a[i]+a.slice(i+2)===b;
}
function trySpell23(b){
  const q=b.q,w=q.w,z=save.mem23.batch;
  if(q.options||!b.typed)return;
  const answer=fillSpell241(q.mask,b.typed),target=spellForm(w);
  if(answer.includes('_')){b.note='还有字母没填完';return}
  if(answer!==target){
    const alt=spellGroups20.get(spellKey20(w))?.some(v=>v!==w&&spellForm(v)===answer);
    if(alt){b.typed='';b.note='这个词也符合释义，换个词试试';say(b.note);return}
    if(!z.retried&&nearMiss23(target,answer)){
      z.retried=true;b.note='检查一下拼写，可以修改一次';say(b.note);persist([]);return;
    }
    return settleChest23(b,false);
  }
  const follow=!z.retried&&memoryDue(w)&&context23(w);
  if(follow){
    b.q=mode.question=follow;b.note=b.typed='';z.phase='context';persist([]);
    announceTask23(follow);return;
  }
  settleChest23(b,true);
}
function settleRetryChest24(b,ok,chosen=-1){
  const q=b.q,w=q.w,z=save.mem23.batch;
  mode.wait=1;
  paceDay27(dayNumber(),true).attempts++;
  if(!w.manual253&&!sealed27(w))hold24AfterAttempt(w,Date.now());
  if(!ok)noteChestMiss29(w);
  if(ok)cheerWord(w);else stopWord();
  if(ok)b.retryRight24++;
  b.retryResults24[b.index]=ok?'correct':'wrong';
  if(!ok&&!b.retryWrongIds24.includes(w.id))b.retryWrongIds24.push(w.id);
  z.phase='';z.retried=false;
  z.retryIndex24=b.index+1;z.retryRight24=b.retryRight24;z.retryResults24=b.retryResults24.slice();z.retryWrongIds24=b.retryWrongIds24.slice();
  const revisit=save.guard24.missRoad29.some(a=>a.id===w.id);
  const detail=revisit?(ok?'重测答对 · 跑酷时还会再练':'跑酷时优先再练 · 保留原定复习'):(ok?'重测答对':'仍需复习');
  b.result={ok,chosen,detail};
  persist([w]);effect(ok?'right':'wrong');say((ok?'重测答对。':'还需要复习。')+w.word+'，'+w.meaning+'。'+detail);
}
// 同一词只入图一次。浏览、没碰到墙、主动跳过均不算练习。
function touched253(w){return !!(w.mastered||w.lv23>0||w.correct||w.wrong)}
function scope253(){
  if(save.settings.chapter&&save.settings.skipped201.length)return '自选章节';
  return (banks().find(k=>k[0]===save.settings.deck)?.[1]||'当前词库').replace(/^托福/,'');
}
function masteryChange253(w,old){
  if(old>=4&&w.mastered)return '已计入掌握';
  const current=deck().includes(w),delta=w.mastered?'+1':'−1';
  return current?scope253()+'掌握 '+delta+'（'+counts().done+'）':'其他词库掌握 '+delta;
}
// 手动归档不伪造间隔验证记录，不产生消词金币或连击。
function archive253(w){
  const order=w.order253||0;
  return Object.assign(w,{order253:order,firstDay:w.firstDay||(w.manual253?0:dayNumber()),
    manual253:w.manual253||{lv:w.lv23,pending:w.pending,repair:w.repair23,day:dayNumber()},
    lv23:5,level:5,mastered:true,neverShown:false,due:0,recallAt:0,hold24:0,pending:false,repair23:false});
}
// 拼对后才能勾选。语境题只会在已经提交正确拼写后出现，包括恢复中的语境题。
function canMark256(b){
  if(b.page!=='task'||!b.result?.ok||sealed27(b.q?.w))return false;
  const q=b.q;
  return q.kind==='cloze'||((q.kind==='spell'||q.kind==='gap')&&!!b.typed&&fillSpell241(q.mask,b.typed)===spellForm(q.w));
}
function familiar253(b){
  if(!canMark256(b)||b.result.manual||b.q.w.manual253)return;
  // 已提交的答案、复测进度、金币与连击均保留。最后一题反馈显示时本批次可能已结算。
  const w=b.q.w,r=b.result,z=save.mem23.batch,h=save.guard24;
  const before=guardStatus24(),oldPeak=awardSnapshot23(),old=w.lv23;
  archive253(w);forgetMiss29(w.id);
  catalog=null;
  if(before.fullNeed&&!guardStatus24(true).fullNeed){
    h.grace241=true;h.road241=h.main28=h.chain28=0;
    b.unlocked24=true;if(z)z.unlocked24=true;
  }
  r.manual=true;
  r.detail='不再出题 · 可在词卡恢复复习'+(r.gained256?'  +'+r.gained256+' 金币':'');
  if(!r.progress253){
    r.progress253=masteryChange253(w,old);
    rewardStar254(b,w,old);
  }
  persist([w]);
  const prizes=newAwards23(oldPeak);
  if(prizes.length){
    b.prizes=z?.prizes||b.prizes||[];b.prizes.push(...prizes);
    b.prize=b.prizes.join(' · ');if(z)flushPlayer();
  }
  effect('tap');say(w.word+' 已移入永久记忆，不再出题');
}
function restore253(w){
  for(const p of mode.pages25||[])if(p.kind==='sky253')p.dirty=true;const prev=w.manual253;if(!prev)return;
  const lv=clamp(Math.floor(number(prev.lv)),0,5),now=Date.now();
  Object.assign(w,{manual253:null,lv23:lv,level:lv,mastered:lv>=4,pending:prev.pending,repair23:prev.repair});
  // 恢复即可练习。刚看过答案的高阶词，仍须等够原间隔才能升级。
  dueIn23(w,now,lv>=2?Math.max(0,seenAt20(w)+delay23(w)-now):0);
  if(w.recallAt>now)w.hold24=now;
  mode.report23=mode.byLevel23=mode.fastList201=null;
  persist([w]);notify('已恢复复习 · '+w.word);
}

function settleChest23(b,ok,chosen=-1){
  if(b.result)return;
  if(b.retrying24)return settleRetryChest24(b,ok,chosen);
  const q=b.q,w=q.w,old=w.lv23,z=save.mem23.batch,oldPeak=awardSnapshot23();
  const context=q.kind==='cloze',wasRepair=w.repair23;
  const before=save.coins,verified=old>=2&&memoryDue(w)&&Date.now()-auditStart27(w)>=delay23(w);
  const near=q.choices?.[chosen]||(!q.options&&b.typed?byId.get(bySpelling.get(fillSpell241(q.mask,b.typed))):null);
  mode.wait=1;
  const res=checkRecall24(w,ok,{en:q.en,spelling:q.kind!=='choice',gap23:q.kind==='gap',
    contextFailed23:context&&!ok,spelled23:context||ok,other:ok?null:near,retried24:z.retried,ms:Math.round((time-b.started)*1000)},b);
  if(ok)b.right++;
  const level=L.stages[w.lv23];
  const main=res.cleared?(w.lv23>old?'升至 '+level:wasRepair?'巩固成功':old>=2&&!verified?'补测通过 · 保留原等级':'消除 1 词'):
    ok?'修正成功 · 稍后再测':w.lv23<old?'回到'+level:'保留在宝箱';
  const gained=save.coins-before;
  const guard=guardStatus24(),newlyOpen=res.opened241;
  const message=newlyOpen?(b.healed29?'已恢复 '+P.reviveHearts+' 颗心':'冒险已解锁'):guard.block&&res.cleared?'再消 '+guard.needed+' 词解锁':main;
  b.result={ok,chosen,detail:message+' · '+(ok?'':'错词  ')+w.word+' · '+w.meaning+' · '+recallLabel(w)+'复习'+(gained?'  +'+gained+' 金币':'')};  if(w.mastered!==(old>=4))b.result.progress253=masteryChange253(w,old);  if(ok)b.result.detail=message+' · '+recallLabel(w)+'复习'+(gained?'  +'+gained+' 金币':'');  rewardStar254(b,w,old);
  if(ok&&sealed27(w))b.result.detail='通过 · 已毕业，停止自动复习'+(gained?'  +'+gained+' 金币':'');
  b.result.gained256=gained;
  finishCard24(b,w,oldPeak,b.index);
  effect(ok?'right':'wrong');say((ok?'答对了。':'答错了。')+w.word+'，'+w.meaning+'。'+b.result.detail);
}
function finishRetryChest24(b){
  const z=save.mem23.batch;
  b.finalWrongIds24=[...new Set(b.retryWrongIds24||[])];
  b.finalWrongWords24=chestWrongWords24(b);
  const base=b.baseCards24?.slice()||[];
  b.retrying24=false;b.retryDone24=true;b.round24=2;b.cards=base;b.count=base.length;b.index=base.length;
  b.right=b.firstRight24??b.right;b.results24=z?.results24||[];
  sprint.cards=sprint.test=base;
  if(z){z.retrying24=false;z.retryIndex24=b.retryIds24?.length||0;z.retryRight24=b.retryRight24;z.retryResults24=b.retryResults24?.slice()||[];z.retryWrongIds24=b.finalWrongIds24.slice();z.phase=''}
  payChest23(b);persist([]);finishBox24(b);
}

function payChest23(b){
  const d=dayNumber(),m=save.mem23;
  const rate=b.cleared24/b.count;
  const tier=b.paid24&&M23.chests.find(a=>rate>=a[0]);
  b.reward=tier?.[1]||'';b.bonus=tier?Math.round(tier[2]*b.paid24/M23.batch*(m.batch?.mult24||1)):0;
  if(b.bonus)earn(b.bonus);
  if(m.day!==d&&m.batch?.date===d&&m.batch.today27){
    m.days=m.day===d-1?m.days+1:1;m.day=d;m.best=Math.max(m.best,m.days);
  }
  b.streak=m.days;m.batch=null;
}

function chestAction23(action){
  if(gameState!=='QUIZ'||!mode.box23)return;
  const b=mode.box23;
  if(action==='back'){enter('MENU');persist([]);return}
  if(action==='rescue29'&&b.page!=='task'&&guardStatus24().rescueQuiz)return guardGate24();
  if(b.page==='intro'){
    if(action==='more'&&!b.count&&guardStatus24().queuedReady)return openChest23();
    if(action==='race'||action==='fun')return beginRace24(b,action==='fun');
    if(action==='start')chestStart23(b);return
  }
  if(b.page==='done'){if(action==='more'&&b.more)openChest23();else if(action==='adventure'&&canGo24())return backToAdventure24();return}
  if(b.result){
    if(action==='tip')return pinMemoryTip29(b.result);
    if(action==='tipClose')return closeMemoryTip29(b.result);
    if(action==='tipReturn')return tipView29(b,null);
    if(b.result.tipView29)return;
    if(action==='familiar')return familiar253(b);
    if(action==='adventure'&&b.unlocked24&&canGo24())return backToAdventure24();
    if(action==='audio')sayWord25(b.q.w);if(action==='example')sayExample25(b.q.w);
    if(action!=='next')return;
    stopWord();
    if(b.retrying24){
      if(b.index+1<b.count){b.index++;loadChestTask23(b)}
      else finishRetryChest24(b);
      return;
    }
    if(b.index+1<b.count){b.index++;loadChestTask23(b)}
    else if(b.wrongIds24?.length&&b.round24===1)startRetryChest24(b);
    else finishBox24(b);
    return;
  }
  const q=b.q;
  if(action==='erase'||action==='enter'||action.startsWith('key:'))q.idle27=0;
  if(action==='pass')return settleChest23(b,false);
  if(q.options){
    if(/^pick:[0-3]$/.test(action))settleChest23(b,+action.slice(-1)===q.correct,+action.slice(-1));
    return;
  }
  if(action==='enter')return trySpell23(b);
  if(action==='erase'){b.typed=b.typed.slice(0,-1);b.note='';return}
  if(/^key:[a-z]$/.test(action)&&b.typed.length<blankCount241(q.mask)){
    b.typed+=action.slice(-1);b.note='';
  }
}
function startRetryChest24(b){
  const ids=[...new Set(b.wrongIds24||[])],cards=ids.map(id=>byId.get(id)).filter(w=>w&&!w.manual253);
  if(!cards.length)return finishBox24(b);
  const z=save.mem23.batch;
  b.baseCount=b.baseCount||b.count;b.baseCards24=b.baseCards24?.length?b.baseCards24:b.cards.slice();b.firstRight24=b.right;
  b.retrying24=true;b.round24=2;b.retryIds24=cards.map(w=>w.id);b.retryCards24=cards;b.retryIndex24=0;b.retryRight24=0;b.retryResults24=[];b.retryWrongIds24=[];
  b.cards=cards;b.count=cards.length;b.index=0;b.right=0;b.results24=b.retryResults24;b.result=null;b.page='task';
  if(z){z.round24=2;z.retrying24=true;z.retryIds24=b.retryIds24.slice();z.retryIndex24=0;z.retryRight24=0;z.retryResults24=[];z.retryWrongIds24=[];z.phase='';z.retried=false}
  sprint.cards=sprint.test=cards;sprint.round=2;loadChestTask23(b);persist([]);notify('第一轮完成，开始错词再测');
}
function chestKey23(e){
  if(e.repeat||e.isComposing)return;
  const code=e.code,b=mode.box23;
  if(b.page==='task'&&b.result&&memoryTipKey29(e,b))return;
  let action='';
  if(code==='Escape')action='back';
  else if(code==='Space'){e.preventDefault();pause();return}
  else if(code==='Enter'||code==='NumpadEnter'){
    action=b.page!=='task'&&guardStatus24().rescueQuiz?'rescue29':b.page==='intro'?(!b.count&&guardStatus24().queuedReady?'more':'start'):b.page==='done'?(canGo24()?'adventure':b.more?'more':'back'):b.result?'next':'enter';
  }else if(b.page==='task'&&!b.result){
    if(b.q.options){
      const k=/^(Digit|Numpad)[1-4]$/.test(code)?+code.slice(-1)-1:['KeyA','KeyB','KeyC','KeyD'].indexOf(code);
      if(k>=0)action='pick:'+k;
    }else if(code==='Backspace')action='erase';
    else if(/^Key[A-Z]$/.test(code))action='key:'+code.slice(-1).toLowerCase();
    else if(/^[a-z]$/i.test(e.key))action='key:'+e.key.toLowerCase();
  }else if(b.result&&code==='KeyP')action='audio';
  if(action){e.preventDefault();chestAction23(action)}
}

// ==================== 常常的记忆宝箱 · 星空冰湖 ====================
// 主菜单的小图标和开箱动画共用同一个宝箱。原点在锁扣，盖子从背面铰链向后翻。
function chestJewel23(x,y,k,open=0,small=false){
  const edge='#472555',gold='#ffbf39',shine='#fff8c5',purple='#5633ad';
  g.save();g.translate(x,y);g.scale(k,k);g.lineCap=g.lineJoin='round';
  const brass=vert(-12,74,shine,'#ffcd57','#ed7c24','#ffe989');
  for(const s of [-1,1])round20(s*58-14,46,28,16,6,'#e47728',edge,4);
  round20(-81,-20,162,76,16,brass,edge,4);
  round20(-73,-16,146,64,10,vert(-10,56,'#492e86',purple,'#4137b0','#2370ce'),edge,2);
  round20(-73,-18,146,12,3,'#311651');
  // 背板与宝箱内部的光，用透明度过渡避免展开瞬间闪烁。
  if(open>0){
    g.save();g.globalAlpha*=open;
    round20(-78,-21,156,28,8,'#fff7ad',edge,3);
    g.restore();
  }
  g.save();g.translate(0,-20);g.scale(1-.04*open,1-.14*open);g.translate(0,20-43*open);
  round20(-83,-60,166,64,21,vert(-60,65,'#fff5a8','#ffca44','#ff872a'),edge,4);
  round20(-76,-53,152,50,16,vert(-53,50,'#e799ff','#9e66ff','#7450e1','#5434ab'),edge,2);
  if(open>0){
    g.save();g.globalAlpha*=open;
    round20(-75,-52,150,49,14,vert(-52,49,'#342076','#7f3bac','#eb7cc9'));
    line([-63,-13,-63,-38,63,-38,63,-13],'#ffc96a',2.6);
    g.restore();
  }
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    round20(49,-57,16,59,6,vert(-57,59,'#fffed7','#ffd156','#f28b2b'),'#b05444',2);
    if(!small){
      circle(57,-40,3,shine,'#c2692a',1);
      round20(6,-46,34,5,2.5,'#ffecff8c');
    }
    g.restore();
  }
  round20(-85,-14,170,17,6,vert(-14,17,shine,'#ffcf47','#f67d23'),edge,3.7);
  g.restore();
  if(open>0){
    g.save();g.globalAlpha*=open;
    const ray=vert(-135,125,'#fff49a00','#fffade61','#fffbc3');
    for(const s of [-1,1]){
      poly([s*62,-5,s*87,-133,s*120,-136,s*70,-5],ray);
      poly([s*7,-5,s*48,-155,s*85,-155,s*32,-5],ray);
    }
    poly([-24,-9,-46,-128,46,-128,24,-9],ray);
    haze(0,-19,97,'#ffcb62d6');
    round20(-75,-10,150,16,6,'#ffeb80','#fff6bb',3);
    for(let j=-3;j<=3;j++){
      const yy=-14-Math.sin(j*5+time*1.8)*3-Math.abs(3-Math.abs(j))*3;
      circle(18*j,yy,14,'#ffd853','#d3722b',2);
      circle(18*j,yy,10,'#ffac24','#fffbab',2);
      glint7(j*18,yy,6,shine,.3);
    }
    g.restore();
  }
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    round20(49,0,16,51,5,brass,'#c66938',2);
    if(!small){
      for(const yy of [10,38])circle(57,yy,3,shine,'#c2692a',1);
      poly([28,23,35,16,42,23,35,30],'#8dcaff');
      line([8,43,43,43],'#9edcff',2);
    }
    g.restore();
  }
  round20(-84,-6,168,12,4,vert(-6,12,shine,gold,'#eb7a24'),edge,3);
  g.save();g.translate(0,8);
  circle(0,0,26,vert(-25,50,shine,gold,'#eb8128'),edge,3.5);
  circle(0,0,19,vert(-18,39,'#7a43d9','#565de4','#2f97df'),'#b04a3f',2);
  starPin(0,0,17,'#fff47d',shine);
  if(!small){
    circle(-4,0,1.6,edge);circle(4,0,1.6,edge);
    shape('M-2 3 Q0 6 2 3',null,edge,1.45);
  }
  g.restore();
  glint7(-66,-48-35*open,small?12:10+2*Math.sin(time*3),shine,.21);
  if(!small)glint7(67,37,7,'#fffcda',.2);
  g.restore();
}
function drawMiniChest23(x,y,size){chestJewel23(x,y,size/180,0,true)}

// 冰台、企鹅、星星全部使用局部坐标。没有定时器或常驻粒子，退出即停止。

function chestHit23(action,title,x,y,w,h,off=false){
  area('box23_'+action.replace(':',''),title,x,y,w,h,()=>chestAction23(action),off);
}
function chestCTA23(action,title,x,y,w,h,active=true,off=false){
  const hot=hover==='box23_'+action;
  const ink=off?'#899ac0':active?'#392258':'#eff6ff',r=Math.min(19,h*.39);
  round20(x,y+h*.065,w,h,r,active?'#bb4e2c':'#101542','#10163c',2);
  round20(x,y,w,h,r,off?'#26335a':active?vert(y,h,hot?'#fffcca':'#ffed8b','#ffcb42','#ff9a31'):hot?'#3e5595':'#23346b',active?'#fff3be':'#84a8e5',1.5);
  if(active)round20(x+5,y+4,w-10,h*.36,r-3,'#ffffff2c');
  label(title,x+w*.5,y+h*.51,Math.min(21,h*.45),ink,'center',850,w-14);
  chestHit23(action,title,x,y,w,h,off);
}
function chestBack23(y){
  const side=clamp(y*1.3,32,45),x=clamp(W*.035,10,46);
  round20(x,y-side/2,side,side,side*.33,hover==='box23_back'?'#354682':'#0e1947cf','#8cabe7aa',1.2);
  icon('back',x+side/2,y,side*.61);
  area('box23_leave','离开记忆宝箱',x,y-side/2,side,side,()=>chestAction23('back'));
}
function chestPanel23(x,y,w,h,outline='#88b5ff'){
  const r=Math.min(h*.1,30);
  round20(x,y+6,w,h,r,'#07103373');
  round20(x,y,w,h,r,vert(y,h,'#253773fa','#182755fd','#111944fc'),outline,1.5);
  round20(x+4,y+4,w-8,h*.26,r-3,vert(y,h*.26,'#b8e3ff15','#b8e3ff00'));
}
// ==================== 常常的记忆保卫战 · 雪橇与星光 ====================
// 用已有混音器发声，关音效、页面隐藏或切换场景时与其他音效一并静音和回收。
function guardCue24(kind){
  if(!audio||!mixer||!save.settings.sound||!save.settings.effects||document.hidden)return;
  const t=audio.currentTime+.004,heavy=kind==='heavy',win=kind==='win',unlock=kind==='unlock';
  const note=(m,delay,dur,gain,tone,pan=0,slide=m)=>
    voice(mixer.effects,t+delay,freq(m),dur,A.volume*gain,tone,freq(slide),.006,pan,2800);
  // 雪橇踩下两声木响，胜利时同一个三音动机向上多走一段。
  note(heavy?54:62,0,.16,.51,'wood',-.14,heavy?41:51);
  note(heavy?57:69,.096,.14,.35,'wood',.17,heavy?45:66);
  const tune=heavy?[62,57,64]:unlock?[69,73,76,81,85,88]:win?[69,73,76,81]:[69,73,76];
  tune.forEach((m,i)=>{
    const last=i===tune.length-1,at=.096+i*(heavy?.135:.079)+(last?.057:0);
    note(m,at,last?.62:.29,last?.57:.43,heavy?'flute':last?'bell':'harp',i%2?.17:-.17);
    if(last&&(unlock||win))note(m-12,at,.67,.36,'keys',.07);
  });
  if(unlock){note(45,.08,.6,.41,'bass');note(81,.64,.59,.21,'bell',-.26)}
}

// 重量、步幅、雪橇晃动和飞起的词卡都由当前时间解析绘制，不向粒子池追加实体。
function guardSled24(cx,cy,k,s,b){
  const done=b.page==='done',win=done&&!!(b.reward||b.unlocked24||b.prize);
  const weight=clamp(s.count/CONFIG.guard24.full,0,1),heavy=s.block&&!done;
  const age=done?Math.max(0,time-(b.openAt??time-2)):0;
  const open=win?1-(1-clamp(age/.59,0,1))**3:0,burst=win?Math.sin(Math.PI*clamp(age/.72,0,1)):0;
  const walk=Math.sin(time*(heavy?4.7:5.6)),step=done?.25:walk;
  const sway=heavy?walk*3:walk,ink='#182766';
  g.save();g.translate(cx,cy);g.scale(k,k);
  haze(-20,-11,223,'#5bdfff45');
  for(let j=0;j<9;j++){
    const a=j*TAU/9-.32,rr=6+Math.sin(time*2.5+j)*2.5;
    glint7(Math.cos(a)*194,Math.sin(a)*122,rr,j%2?WHITE:'#fff093',a*.23);
  }
  ellipse(0,119,202,34,'#10134573');
  ellipse(0,111,198,32,vert(77,71,'#4191de','#5367dd','#acf2ff'));
  ellipse(0,100,201,34,vert(66,68,'#ffeaff','#bde3ff','#74b9fe'));
  ellipse(0,99,183,26,vert(72,55,'#698dec','#87d4ff','#b6bdff'));
  for(let j=0;j<4;j++){
    const x=127-269*((time*.36+j*.28)%1),y=110+j*4;
    line([x,y,x+28,y],'#ffffff6b',1.4);
  }
  // 同一条绳子依次画暗边、金绳与反光，沉重时拉直。
  const pull=heavy?.13:done?-.04:.045;
  const rope='M-34 58 Q9 '+(heavy?36:76)+' '+(34+sway)+' '+(48-sway);
  if(!done){
    shape(rope,null,ink,8);shape(rope,null,'#ff9f32',5.4);shape(rope,null,'#fff79c',2);
  }
  ellipse(98,97,73,9,'#173a7488');
  g.save();g.translate(91+sway,95-burst*26-(done?0:Math.abs(walk)*4));
  g.scale(1.22,1.22);
  penguin(CHARACTERS[0],true,step,step,pull+.017*walk);
  if(heavy){
    g.save();g.translate(76,-129+4*Math.sin(time*3));g.rotate(.23);
    shape('M0 -14 Q-13 1 -8 7 Q-1 16 7 8 Q14 2 0 -14Z',vert(-12,25,WHITE,'#67f5ff','#24a8e7'),ink,1.7);
    ellipse(-3,2,2.6,4,WHITE);g.restore();
  }
  g.restore();
  ellipse(-88,100,97,13,'#15337577');
  g.save();g.translate(-88+sway*.62,81+Math.sin(time*4)*1.28);g.rotate(-.027+walk*.012);
  // 雪橇下方的冰刃和上翘的橇头。
  for(const sign of [-1,1])round20(sign*52-6,0,12,17,4,'#bb72f4',ink,2);
  const blade='M-89 10 Q-84 19 -67 19 L71 19 Q95 19 94 -4';
  shape(blade,null,ink,10);shape(blade,null,'#45c5ed',6);shape(blade,null,'#d3ffff',2);
  round20(-92,-8,184,14,7,vert(-8,14,'#fff39c','#ffb637','#e86343'),ink,3);
  const z=.91+weight*.17,yy=-7-60*z;
  if(open&&save.settings.flash){
    g.save();g.translate(0,yy-31);g.rotate(time*.09);g.globalAlpha*=open;
    const ray=vert(-149,149,'#fffab400','#fff9b339','#fbe262bc');
    for(let j=0;j<12;j++){g.rotate(TAU/12);poly([0,0,-15,-150,16,-150],ray)}
    g.restore();
  }
  // 按积压量逐张叠起卡片。开箱时让词卡退场，留出金币的上升路径。
  const cards=s.count?Math.ceil(weight*5):0;
  if(cards&&open<1){
    g.save();g.globalAlpha*=1-open;
    for(let i=0;i<cards;i++){
      const dx=i-(cards-1)*.5;
      g.save();g.translate(dx*29,yy-75-11*weight+Math.abs(dx)*7+Math.sin(time*2+i)*3);
      g.rotate(dx*.22+.045*Math.sin(time*2+i));
      const edge=['#77ebff','#a5ffbc','#ffdd67','#ffacdd','#bcadff'][i];
      round20(-21,-32,42,65,7,vert(-32,65,WHITE,edge),ink,2.7);
      round20(-17,-28,34,52,5,'#ffffffa6',edge,2);
      label('ABCDE'[i],0,-10,24,ink,'center',900,34,NUM);
      line([-10,5,10,5],'#87a7c8',2.6);g.restore();
    }
    g.restore();
  }
  chestJewel23(0,yy,z,open);g.restore();
  if(open){
    g.save();g.globalAlpha*=open;
    const y=-7-open*88+Math.sin(time*2.9)*4;
    haze(-86,y,68,'#ffdb63af');
    if(b.unlocked24)starPin(-86,y,39,'#ffcc3b','#fff7b1');
    else icon('coin',-86,y,62);
    glint7(-105,y-21,12,WHITE,.22);
    for(let i=0;i<14;i++){
      const p=(age*.47+i*.079)%1;
      starPin(-86+Math.sin(i*7)*91,15-p*159,(4+i%4)*Math.sin(Math.PI*p),i%2?'#fff6ba':GOLD);
    }
    g.restore();
  }
  g.restore();
}

// 首页与宝箱页共用全账号本轮词数，即使更换章节也不隐藏旧词。
function homeChest23(x,y,w,b,size,n){
  const s=guardStatus24(),wide=Math.min(w*.465,230),h=clamp(b*.53,24,41),left=x+w-wide;
  const target=CONFIG.guard24.full,hot=hover==='chest23',ink=s.block?'#ffbeaf':s.count>=CONFIG.guard24.warn?'#ffe08c':s.ready?CYAN:'#d8d8ff';
  round20(left,y-h/2,wide,h,h/2,hot?'#384984':s.block?'#602649':s.ready?'#253060':'#1c2348',ink,1.25);
  drawMiniChest23(left+h*.63,y-h*.015,h*.93);
  const text=s.count?'宝箱 '+fmt(s.count)+'/'+target+' ›':s.queuedReady?'宝箱 · 下一组 ›':'记忆宝箱  ›';
  label(text,left+wide*.5+h*.45,y-h*.075,Math.min(size,h*.46),ink,'center',800,wide-h*1.36);
  const lens=left+h*1.23,track=wide-h*1.88,bar=clamp(h*.094,2,3.6);
  round20(lens,y+h*.26,track,bar,bar*.5,'#8294ce68');
  if(s.count)round20(lens,y+h*.26,track*clamp(s.count/target,0,1),bar,bar*.5,ink);
  area('chest23','记忆宝箱，本轮 '+s.count+' 词，当前可复习 '+s.ready+' 词'+(s.queued?'，另有 '+s.queued+' 词排队':'')+(s.block?'，再消 '+s.needed+' 词解锁新冒险':''),left,y-h*.6,wide,h*1.23,()=>openChest23());
}
function guardPrize24(s){
  const m=save.guard24||{},n=m.total||0,pack=products21.get('pack24');
  if(s.rescueQuiz)return '没有可消词，先用刚遇到的词补给';
  if(s.rescue)return '跑酷进度已保留 · 消词不扣爱心';
  const badge=CONFIG.medals.find(a=>a[0]==='guardian24');
  if(!m.emptied&&(m.fullOnce||s.block||s.count>=CONFIG.guard24.unlock))return m.fullOnce?'清空宝箱，获得「清洁小企鹅」':'满箱后清空，获得「清洁小企鹅」';
  if(pack&&!has21(pack))return '连续无积压 '+s.clean+' / '+pack.need23+' 天  ·  '+pack.name;
  if(badge&&n<badge[3])return '累计消词 '+fmt(n)+' / '+fmt(badge[3])+'  ·  '+badge[1]+'勋章';
  for(const id of ['libraryRide24','crown24']){
    const item=products21.get(id);
    if(item&&n<item.need23)return '累计消词 '+fmt(n)+' / '+fmt(item.need23)+'  ·  '+item.name;
  }
  return '累计消词 '+fmt(n)+' 个，常常为你骄傲！';
}
// 横屏左右排列，竖屏把雪橇放在卡片上方。按键仍走原生透明按钮，支持键盘和触屏。
function drawGuard24(b){
  const s=guardStatus24(),done=b.page==='done',loaded=!done&&b.count>0;
  const wide=W>=500&&W>H*1.12,mid=W/2,header=clamp(H*.067,25,54);
  const top=header*2,margin=Math.min(H*.047,43),room=H-top-margin,span=Math.min(W-22,1130);
  const w=Math.min(wide?span*.463:W-28,502),h=Math.min(wide?room:room*(H<600?.615:.568),403);
  const cx=wide?mid+span*.239:mid,x=cx-w*.5,y=wide?top+(room-h)*.48:H-margin-h;
  const tx=wide?mid-span*.245:mid,ty=wide?top+room*.487:top+(y-top)*.51;
  const k=wide?Math.min(span*.464/420,room/342):Math.min((W-16)/426,(y-top)/328);
  const pad=Math.min(w*.061,29),inner=w-2*pad,left=x+pad;
  const metric=CONFIG.guard24,full=metric.full,n=s.count;
  const tint=s.block?'#ffb2a5':n>=metric.warn?GOLD:GOOD;
  guardSled24(tx,ty,k,s,b);chestBack23(header);
  const badge='今日消词 '+fmt(s.daily),bw=clamp(W*.235,81,145),bh=clamp(header*.93,26,38);
  const bx=W-bw-clamp(W*.031,9,41),title='常常的记忆保卫战',titleX=W<490?mid-15:mid;
  const fw=Math.min((bx-titleX-8)*2,430),fs=Math.min(35,header*.86);
  round20(bx,header-bh*.5,bw,bh,18,'#231b53d9','#ffc67b9c');
  label(badge,bx+bw/2,header,Math.min(16,bh*.48),GOLD,'center',800,bw-10);
  label(title,titleX,header+2,fs,'#11123e','center',950,fw);
  label(title,titleX,header,fs,WHITE,'center',950,fw);
  chestPanel23(x,y,w,h,b.unlocked24?GOOD:s.block?'#efaaae':'#89b9ff');
  const lineAt=(str,t,size,c=WHITE,bold=750)=>label(str,cx,y+h*t,Math.min(size,h*(size>=25?.1:.063)),c,'center',bold,inner);
  const goal=s.needed?recoveryText29(s):'';
  const titleText=done?b.unlocked24?'可以接着跑啦！':b.reward||'本组完成':goal||
    (loaded?b.index?'继续上次的挑战':'帮常常减轻负担吧！':n?'让记忆歇一歇':s.queued?'本轮已清空！':'宝箱已清空！');
  lineAt(titleText,.112,30,b.unlocked24?GOOD:done&&b.reward?GOLD:WHITE,920);
  // 本轮与排队分列，等补测的词包含在本轮里。主页、结算和解锁都沿用同一数字。
  const yy=y+h*.224,meter=y+h*.271,thick=clamp(h*.032,6,13),r=thick*.5;
  const numberSize=Math.min(19,h*.06),cool=n-s.ready;
  const compact=inner<325,readyText=(compact?'可练 ':'可复习 ')+fmt(s.ready)+(cool?' · 等待 '+fmt(cool):' 词');
  label('本轮 '+fmt(n)+(compact?'/':' / ')+full+' 词',left,yy,numberSize,tint,'left',830,inner*.46);
  label(readyText,left+inner,yy,numberSize,'#c7dcff','right',720,inner*.495);
  round20(left,meter,inner,thick,r,'#080f38','#5d78ae',1);
  const fill=inner*clamp(n/full,0,1);
  if(fill){
    round20(left,meter,fill,thick,r,vert(meter,thick,WHITE,tint,s.block?'#ff6390':n>=metric.warn?'#ff993f':'#23beaf'));
    if(s.locked){
      const at=left+inner*metric.unlock/full;
      round20(at-2,meter-2.5,4,thick+5,2,'#dffeff','#163869',1.2);
    }
  }
  lineAt(paceText27(s),.362,15,s.spent?GOOD:'#b3cdf6',650);
  // 两行分开陈述练习结果和奖励，不把答对数与实际消除数混为一谈。
  const note='#c5d8fa',pending=s.nextAt?guardTime24(s.nextAt):b.next;
  let buttons;
  if(done){
    // 历史存档中的手动跳题仍从分母扣除。新版标熟保留原本的正确答案。
    const manual=b.results24.filter(v=>v==='manual').length,marked=sprint.cards.filter(w=>w.manual253).length;
    const summary=manual===b.count?'全部标为永久记忆 · '+manual+' 词':'答对 '+b.right+' / '+(b.count-manual)+' 词  ·  消除 '+(b.cleared24||0)+' 词'+(marked?'  ·  手动标记 '+marked+' 词':'');
    lineAt(summary,.456,21,WHITE,820);
    const reward=b.bonus?'+'+fmt(b.bonus)+' 金币':'';
    const next=goal||(s.spent&&canGo24()?'目标达成！可以接着跑，也可以休息':'')||(!n?s.queued?b.more?'本轮已清空，可以继续练习':'排队词稍后补测':'宝箱已清空！':
      s.ready?'还有 '+fmt(s.ready)+' 词可复习':s.queuedReady?'本轮等待补测，可以先练排队词':pending||'继续冒险吧！');
    lineAt([reward,next].filter(Boolean).join('   ·   '),.553,18,reward?GOLD:note);
    const wrongWords=chestWrongWords24(b),wrongLine=chestWrongSummary24(b,W<520?58:112);
    if(wrongWords.length)lineAt('错词  '+wrongLine,.657,12,PINK,680);
    else if(b.healed29&&!b.prize&&b.skyGift254==null)lineAt('已补给 '+P.reviveHearts+' 颗心 · '+P.refill+' 能量',.657,18,GOOD);
    else if(b.skyGift254!=null||!b.prize&&!heldLabel24()&&!goal)skyChestLink253(cx,y+h*.655,inner,h);else lineAt(b.prize||(!b.more&&goal&&pending)||heldLabel24()||guardPrize24(s),.657,17,b.prize||heldLabel24()?GOLD:note);
    buttons=b.more?[['back','返回首页'],['more','再来一组',true]]:[['back',b.unlocked24?'返回首页，去冒险':'返回首页',true]];
    if(canGo24()){
      buttons=[['back','返回首页']];
      if(b.more)buttons.push(['more',s.spent?'自选加练':'再来一组']);
      buttons.push(['adventure',save.settings.chapter?'继续冒险':'继续奔跑',true]);
    }
  }else{
    const racing=b.race24>0,resumeRoad=!!b.resumeRace24;
    if(loaded){
      const group=b.resume?'已完成 '+b.index+' / '+b.count:'卡片 '+b.count+' 词';
      const perk=s.mult>1?' · 复习金币 ×'+s.mult:resumeRoad?'':'，不扣爱心';
      lineAt(group+(resumeRoad?' · 不扣爱心':' · 不限时')+perk,.456,20,WHITE,820);
      const hint=s.rescue?'独立消 '+s.rescue+' 词，恢复 '+P.reviveHearts+' 颗心和 '+P.refill+' 能量':racing?b.race24===M23.batch?'复习跑酷先过 '+metric.mix[0]+' 面墙，再做 '+(M23.batch-metric.mix[0])+' 张卡片':'跑酷练辨认，拼写只填空格':
        s.needed?'满箱后减至 '+(metric.unlock-1)+' 词，保留主线连击':
        s.spent&&canGo24()?'已达目标，可以再练一组或回首页继续跑':'拼写有字母提示，只填空格';
      lineAt(hint,.554,17,note);
    }else{
      lineAt(s.queuedReady?'排队词可以开始练习':n?(pending||'暂时没有到期的词'):'今天已消除 '+fmt(s.daily)+' 词',.456,20,WHITE,800);
      lineAt(s.queuedReady?'点下方按钮，每次最多练 '+M23.batch+' 词':n?'答错或看过答案的词，稍后再试。':pending||'轻装出发，和常常去冒险吧！',.554,17,note);
    }
    lineAt(heldLabel24()||guardPrize24(s),.657,17,GOLD);
    buttons=[];
    if(racing&&!resumeRoad&&!s.rescue)buttons.push(['race','复习跑酷']);
    if(s.fun&&!s.rescue)buttons.push(['fun','旧词畅跑']);
    buttons.push(loaded?['start',resumeRoad?'继续跑酷':b.resume?'继续消词':s.rescue?'消词补给':s.spent&&!s.needed?'自选加练':'开始消词',true]:s.queuedReady?['more','练排队词',true]:['back','返回首页',true]);
  }
  if(s.rescueQuiz)buttons=[['back','返回首页'],['rescue29','错词冲刺补给',true]];
  const gap=Math.min(12,inner*.027),cw=(inner-gap*(buttons.length-1))/buttons.length;
  buttons.forEach(([action,text,active],i)=>chestCTA23(action,text,left+i*(cw+gap),y+h*.755,cw,h*.168,!!active));
}

function chestSentence23(text,cx,cy,width,height,size){
  let lines;
  for(;size>=9;size--){
    font(size,700);lines=[];
    let row='';
    for(const token of text.split(/\s+/)){
      const next=row?row+' '+token:token;
      if(row&&g.measureText(next).width>width){lines.push(row);row=token}
      else row=next;
    }
    lines.push(row);
    if(lines.length*size*1.36<=height)break;
  }
  lines.forEach((s,i)=>label(s,cx,cy+(i-(lines.length-1)*.5)*size*1.36,size,WHITE,'center',700,width));
}
function chestQuestion23(b,top,bottom){
  const q=b.q,w=Math.min(W-26,740),x=(W-w)/2,mid=W/2;
  const h=Math.min(bottom-top,583),y=(top+bottom-h)/2,choice=q.kind==='choice';
  const promptH=h*.364,pw=w-32;
  chestPanel23(x,y,w,promptH);
  const cue=choice?'选出对应的词义或单词':'填入表示“'+q.w.meaning+'”的词';
  label(cue,mid,y+promptH*.205,Math.min(choice?17:21,promptH*.17),choice?'#acc8ff':GOLD,'center',750,pw);
  if(choice)label(q.context,mid,y+promptH*.60,Math.min(46,promptH*.32),WHITE,'center',900,pw);
  else chestSentence23(q.context,mid,y+promptH*.635,pw,promptH*.624,Math.min(26,promptH*.222));
  const gap=Math.min(13,h*.029),long=W<560&&h>=423;
  const rows=long?4:2,bw=long?w:(w-gap)/2,bh=(h*.429-gap*(rows-1))/rows;
  q.options.forEach((t,i)=>{
    const xx=x+(long?0:i%2*(bw+gap)),yy=y+h*.415+(long?i:Math.floor(i/2))*(bh+gap);
    const hot=hover==='box23_pick'+i,r=Math.min(bh*.297,bw*.093,17),left=xx+Math.min(bw*.145,r*1.86);
    round20(xx,yy,bw,bh,Math.min(18,bh*.265),hot?'#284b90':'#172857',hot?CYAN:'#7294db',1.3);
    circle(left,yy+bh*.5,r,hot?'#73f0ff':'#344d93');
    label('ABCD'[i],left,yy+bh*.5,Math.min(17,r),hot?'#183766':'#c0dcff','center',820);
    const tx=left+r+8;
    label(t,(tx+xx+bw-10)*.5,yy+bh*.5,Math.min(23,bh*.41),WHITE,'center',770,xx+bw-10-tx);
    chestHit23('pick:'+i,'ABCD'[i]+'  '+t,xx,yy,bw,bh);
  });
  const passH=Math.min(49,h*.135),btnW=Math.min(210,(w-12)/2);
  chestCTA23('pass','忘记了',mid-btnW/2,y+h-passH,btnW,passH,false);

}
function drawSpellCells241(mask,typed,mid,cy,width,maxStep,cap){
  // 窄屏长词分成两行，填空与退格的顺序连续。横屏高度不足时使用宽的一行。
  const two=width/mask.length<Math.min(M23.minCellStep,cap*.59);
  const columns=two?Math.ceil(mask.length/2):mask.length;
  const step=Math.min(width/columns,maxStep),cell=Math.min(step*.89,cap*(two?.59:1));
  let cursor=0;
  for(let i=0;i<mask.length;i++){
    const blank=mask[i]==='_',focus=blank&&cursor===typed.length;
    const row=i>=columns,slots=row?mask.length-columns:columns;
    const y=cy+(two?(row?1:-1)*cell*.65:0);
    const letter=blank?typed[cursor++]:mask[i],x=mid+step*(i%columns-(slots-1)/2);
    const bg=focus?'#544233':blank?'#0d1e49':'#564691';
    const edge=focus?GOLD:blank?letter?'#62e8ff':'#6482c1':'#c5acff';
    round20(x-cell*.5,y-cell*.56,cell,cell*1.12,cell*.22,bg,edge,focus?2:1);
    if(letter)label(letter,x,y-cell*.046,cell*.83,blank?CYAN:'#fff7ff','center',820,cell*.91,NUM);
    else if(focus)round20(x-cell*.25,y+cell*.27,cell*.5,2,1,GOLD);
  }
}
function chestSpelling23(b,top,bottom){
  const q=b.q,w=q.w,n=q.mask.length,typed=b.typed||'',mid=W/2;
  const h=Math.min(bottom-top,651),y=(top+bottom-h)/2,w0=Math.min(736,W-18);
  const card=h*.447,kw=Math.min(688,W-6),dx=kw/10,dy=Math.min(76,h*.125),y0=y+h-dy*4;
  chestPanel23(mid-w0/2,y,w0,card);
  label('只填空格'+'   ·   '+w.pos+'   ·   '+n+' 个字母',mid,y+card*.145,Math.min(17,card*.131),'#bad2ff','center',680,w0-18);
  label(w.meaning,mid,y+card*.36,Math.min(40,card*.225),WHITE,'center',880,w0-28);
  drawSpellCells241(q.mask,typed,mid,y+card*.65,w0-19,Math.min(46,card*.235),card*.19);
  const clue=b.note||q.clue||spellCue241(q.mask,typed);
  label(clue,mid,y+card*.877,Math.min(17,card*.124),b.note?GOLD:'#bbcfff','center',640,w0-20);
  const off=Math.min(4,dx*.055),r=Math.min(14,dx*.22),kh=dy-2*off;
  ['qwertyuiop','asdfghjkl','zxcvbnm'].forEach((row,j)=>[...row].forEach((ch,i)=>{
    const x=mid+(i-row.length*.5)*dx,yy=y0+j*dy,hot=hover==='box23_key'+ch;
    round20(x+off,yy+off+2,dx-2*off,kh,r,'#071637');
    round20(x+off,yy+off,dx-2*off,kh,r,hot?'#4c6bb1':vert(yy,dy,'#334f92','#253c70'),hot?CYAN:'#668cd5',1.1);
    label(ch.toUpperCase(),x+dx*.5,yy+dy*.507,Math.min(dy*.54,dx*.55,25),WHITE,'center',800);
    chestHit23('key:'+ch,ch.toUpperCase(),x,yy,dx,dy);
  }));
  const bh=Math.min(57,dy-3),step=kw/3,fill=blankCount241(q.mask);
  ['erase','pass','enter'].forEach((action,i)=>{
    const disabled=i===0?!typed:i===2&&typed.length!==fill;
    chestCTA23(action,['退格','忘记了','提交'][i],mid-kw/2+step*i+3,y0+3*dy+(dy-bh)/2,step-6,bh,i===2&&!disabled,disabled);
  });
}
// ==================== 消词后的小贴士 · 只读内容、输入对照、交互 ====================
// 只按单词编号解压所在页，词条、学习记录和导出档都不携带提示表。
const [tipPageSize29,tipSpecs29]=[512,[[83921,34420,2310170606],[78775,33062,1194987371],[76395,31871,2914836939],[83936,32693,3037906912],[80771,33363,3053429257],[81430,32853,1423491912],[79445,32201,2333172840],[77200,31838,3310640461],[78388,31266,2146789451],[84324,31660,1626997575],[76033,31308,1921312067],[78713,30716,3173950359],[77015,31168,1416204793],[80454,31772,1367485555],[83377,32748,1225403421],[81157,33236,3317528777],[77516,31939,1971804824],[80354,32591,249004664],[79769,32598,1172697614],[79112,31040,2308598606],[78962,32977,1819140812],[78004,32345,1043537052],[77085,32663,1393676489],[81739,33392,510707415],[81696,33315,1323960815],[78361,32583,2355898811],[76440,32425,2121947435],[84474,32661,4215022291],[78006,33353,2562473133],[79152,32661,1304713549],[78287,32748,3288711437],[81443,33457,1102529740],[82239,33621,2889337325],[78346,33098,2158065359],[79953,33897,937988108],[75611,31023,1387669443]]],tipPages29=[];
function memoryRow29(id){
  if(!Number.isInteger(id)||id<1||id>library26.length)return null;
  const page=Math.floor((id-1)/tipPageSize29);
  if(!tipPages29[page]){
    try{
      const data=data255('tips29_'+page,...tipSpecs29[page]);
      if(data.length!==Math.min(tipPageSize29,library26.length-page*tipPageSize29))throw Error('记忆提示词数不符');
      tipPages29[page]=data;
    }catch{
      // 局部数据损坏时只对这一页使用现有释义和例句。继续判题，也不改动用户进度。
      tipPages29[page]=[];
    }
  }
  return tipPages29[page][(id-1)%tipPageSize29];
}
function prepareMemoryTip29(w){
  if(!Number.isInteger(w.id)||tipPages29[Math.floor((w.id-1)/tipPageSize29)])return;
  const load=()=>{if(gameState==='QUIZ'&&mode.box23?.q?.w===w)memoryRow29(w.id)};
  if(typeof requestIdleCallback==='function')requestIdleCallback(load,{timeout:900});
  else setTimeout(load,0);
}
// 缺格、尚可修改的第一次近似拼写和题面阶段不会进入这里。读取的是最终提交内容。
function spellingDiff29(target,answer){
  if(!answer||answer.includes('_')||answer===target)return '';
  let i=0,l=answer.length,j=target.length;
  while(i<l&&i<j&&target[i]===answer[i])i++;
  while(l>i&&j>i&&answer[l-1]===target[j-1]){l--;j--}
  const a=answer.slice(i,l),t=target.slice(i,j),at='第 '+(i+1)+' 位';
  if(!a)return at+' 补上 '+t;
  if(!t)return at+' 多写了 '+a;
  if(t.length===2&&a===t[1]+t[0])return '顺序写反了  '+a+' → '+t;
  if(a.length===1&&t.length===1)return at+'  '+a+' → '+t;
  return '从'+at+'开始  '+a[0]+' → '+t[0];
}
// 同一词条包含题目要考的义项和供阅读的义项。切换语境只动卡片，不写回词条或学习记录。
function senseList29(w){
  const groups=previewSenses29(w);
  return [[w.pos,[w.meaning]],...groups];
}
function senseDescription29(w){
  return senseList29(w).map(([p,ms])=>p+' '+ms.join('、')).join('。');
}
function personalTip29(w){
  // 自建词及损坏分页只展示用户已有的内容，不凭拼写推断构词或近义词。
  const e=(w.example||'').trim();
  return [e?'放进例句里读':'回想用法',e||'“'+w.meaning+'”可以用在哪个场合？试着用 '+w.word+' 说一句自己的话。','',0,0];
}
function memoryTip29(b){
  if(!b?.result||b.page!=='task')return null;
  const {q,result:r}=b,w=q.w;
  if(r.tipContent29)return r.tipContent29;
  const row=Number.isInteger(w.id)&&library26[w.id-1]?.word===w.word&&memoryRow29(w.id);
  const [title,body,tag,mask=0,meta,...refs]=row||personalTip29(w);
  const [art,note]=Array.isArray(meta)?meta:[meta,''];
  const others=[],marks=[],glosses=[],contexts=[];
  for(const [id,mark,gloss,sense=0] of refs){
    const book=library26[id-1];
    if(!book||book===w||others.includes(book))continue;
    const ref=tipContext29(book,gloss||book.meaning,sense);
    if(!ref)continue;
    others.push(book);marks.push(mark);glosses.push(gloss||book.meaning);contexts.push(ref);
  }
  let diff='';
  if(!r.ok){
    if(!q.options&&q.mask&&b.typed)diff=spellingDiff29(spellForm(w),fillSpell241(q.mask,b.typed));
    else if(q.options&&r.chosen>=0){
      const other=q.choices?.[r.chosen];
      diff=other?'你选了 '+other.word+' · '+other.meaning:'你选了 '+q.options[r.chosen];
    }
  }
  const groups=previewSenses29(w);
  const count=1+groups.reduce((n,[,a])=>n+a.length,0);
  const recap=[diff,w.word+'，本题 '+w.pos+' '+w.meaning,...groups.map(([p,a])=>p+' '+a.join('、')),title,body,
    others.length?tag+' '+others.map((v,i)=>v.word+'，'+glosses[i]).join('。'):''].filter(Boolean).join('。').replace(/。{2,}/g,'。');
  return r.tipContent29={title,body,tag,others,diff,mask,marks,glosses,contexts,art,note,groups,count,description:recap};
}
function tipView29(b,index){
  const r=b?.result;
  if(!r||feedbackResult29()!==r)return;
  const tip=memoryTip29(b);
  if(index!=null){
    const w=index<0?b.q.w:tip.others[index];
    if(!w)return;
    const use=index<0?tipContext29(w,w.meaning,0):tip.contexts[index];
    r.tipView29={w,index,page:0,use,origin:tip.body,context:index<0?w.meaning:tip.glosses[index]};
    r.tipOpen29='pin';
  }else{
    r.tipView29=null;
    r.tipOpen29='pin';
  }
  if(speaking?.word&&(tip.others.includes(speaking.word)||speaking.word===b.q.w))stopWord();
}
// 义序由编译器逐条验证，0 是本词的考义。读音始终取绑定的词义，不依据当前题的词性或译文字面猜测。
function tipContext29(w,meaning,sense){
  const rows=senses25(w);
  if(sense==null)sense=meaning&&meaning!==w.meaning?1+rows.findIndex(([,m])=>m===meaning):0;
  if(!Number.isInteger(sense)||sense<0||sense>rows.length)return null;
  const [pos,gloss]=sense?rows[sense-1]:[w.pos,w.meaning];
  return {pos,gloss,sense,index:readingForSense29(w,pos,gloss)};
}
function sayTip29(w,use){
  if(use.index>0)return pronounce25(w,use.index);
  sayWord25(w);
}
function feedbackResult29(){
  const b=gameState==='QUIZ'&&mode.box23;
  return b?.page==='task'?b.result:null;
}
function closeMemoryTip29(r){
  if(!r)return;
  if(speaking?.word&&r.tipContent29?.others?.includes(speaking.word))stopWord();
  r.tipOpen29='';r.tipView29=null;r.tipDismiss29=true;
}
function pinMemoryTip29(r){
  if(r.tipOpen29==='pin')return closeMemoryTip29(r);
  r.tipOpen29='pin';r.tipDismiss29=false;
}
function memoryTipKey29(e,b){
  const id=e.target?.id||'',c=e.code,r=b.result;
  if(c==='Escape'&&r.tipOpen29){e.preventDefault();if(r.tipView29)tipView29(b,null);else closeMemoryTip29(r);return true}
  if(c==='KeyT'){e.preventDefault();pinMemoryTip29(r);return true}
  if(id.startsWith('box23_tip')&&['Enter','NumpadEnter','Space'].includes(c)){
    e.preventDefault();const el=buttons.get(id);if(el&&!el.disabled)el.action?.();return true;
  }
  if(r.tipOpen29&&['ArrowRight','ArrowLeft'].includes(c)){
    const el=buttons.get(c==='ArrowRight'?'box23_tipTurnMore':'box23_tipTurnBack');
    if(el&&!el.disabled){e.preventDefault();el.action?.();return true}
  }
  if(r.tipView29&&['Enter','NumpadEnter','KeyP'].includes(c)){
    e.preventDefault();const d=r.tipView29;
    if(c==='KeyP')sayTip29(d.w,d.use);else tipView29(b,null);
    return true;
  }
  return false;
}
function tipHover29(e){
  const r=feedbackResult29();
  if(!r||e.pointerType!=='mouse'||r.tipOpen29==='pin'||r.tipOpen29==='focus')return;
  // 只在鼠标真的移动到入口时展示。提交按钮或键盘消失后，停住的指针不会自己打开提示。
  if(e.target?.id==='box23_tip'){
    if(!r.tipDismiss29)r.tipOpen29='hover';
    return;
  }
  r.tipDismiss29=false;
  const z=r.tipBounds29,x=e.clientX-left29,y=e.clientY-top29;
  if(r.tipOpen29==='hover'&&(!z||x<z.x||x>z.x+z.w||y<z.y||y>z.y+z.h))r.tipOpen29='';
}
function bindMemoryTip29(el){
  el.addEventListener('focus',()=>{
    const r=feedbackResult29();
    if(el.id==='box23_tip'&&r&&el.matches(':focus-visible')&&r.tipOpen29!=='pin')r.tipOpen29='focus';
  });
  el.addEventListener('blur',e=>{
    const r=feedbackResult29();
    if(r?.tipOpen29==='focus'&&!e.relatedTarget?.id?.startsWith('box23_tip'))r.tipOpen29='';
  });
}
// ==================== 小贴士 · 灯泡、摘要与展开内容 ====================
function tipBulb29(x,y,size){
  g.save();g.translate(x,y);g.scale(size/24,size/24);
  circle(0,-2,9.3,'#ffd2661b');circle(0,-2,6.2,vert(-8,13,'#fffabe','#ffd250','#f99b28'),'#fff6b9',1.1);
  line([-2.3,-2,-.2,.6,2.3,-2],'#da762c',1.5);line([0,.3,0,4.9],'#da762c',1.35);
  line([-2.5,5,2.5,5],'#ffe88e',2.3);line([-2,8,2,8],'#ffe6ad',1.8);line([-.7,10,.7,10],WHITE,1.2);
  for(const a of [-2.92,-2.28,-1.57,-.86,-.22])line([Math.cos(a)*8.6,-2+Math.sin(a)*8.6,Math.cos(a)*10.8,-2+Math.sin(a)*10.8],'#ffdc68',1.55);
  g.restore();
}
function memoryBar29(b,tip,x,y,w,h){
  const r=b.result,open=!!r.tipOpen29,hot=open||hover==='box23_tip',size=Math.min(18,h*.405,w*.053);
  const xx=x+Math.min(h*.59,25),pad=xx-x,wide=w>385;
  round20(x,y,w,h,Math.min(h/2,17),hot?vert(y,h,'#48447e','#343367'):vert(y,h,'#30396a','#202855'),hot?'#ffe293':'#bca176',hot?1.7:1.2);
  tipBulb29(xx,y+h*.51,size*1.48);
  const left=xx+size*.99,sep=left+size*5+Math.max(7,w*.023),cy=y+h*.515;
  label('记忆小贴士',left,cy,size,'#ffe494','left',820,size*5.15);
  line([sep,y+h*.27,sep,y+h*.73],'#9da4c877',1);
  // 选择题的错误选项已在反馈顶端显示。展开后保留本次对照，避免重复占用两行。
  const diff=open||!b.q.options?tip.diff:'';
  const action=r.tipOpen29==='hover'?'点击固定':r.tipOpen29==='focus'?'回车固定':'点按收起';
  const head=open?(diff||action):(diff||tip.title);
  const color=open?'#e7e8ff':diff?'#ffbfbe':'#e5edff';
  label(head,sep+(wide?14:8),cy,size*.97,color,'left',720,x+w-sep-pad-23-(wide?6:0));
  const cx=x+w-pad,k=Math.min(6,size*.32),v=open?1:-1;
  line([cx-k,cy-v*k*.42,cx,cy+v*k*.5,cx+k,cy-v*k*.42],'#ffe49d',2.1);
  const name=(!open?'展开':r.tipOpen29==='pin'?'收起':'固定')+'记忆小贴士 · '+b.q.w.word;
  chestHit23('tip',name,x,y,w,h);
  const z=hitAreas.at(-1);
  if(z?.id==='box23_tip'){z.example25=tip.description;z.tipOpen29=open}
}
function tipReference29(b,w,k,x,y,width,height){
  const tip=b.result.tipContent29,id='box23_tipRead'+k,view='box23_tipView'+k;
  const off=!wordReady25(w),hot=hover===view,gloss=tip.glosses[k];
  const {index:sound,pos}=tip.contexts[k],playing=isReading25(w,sound||'word');
  const color=playing?'#fff29a':off?'#cedaff':'#95fff1',sw=off?0:Math.min(height,45,Math.max(36,width*.22));
  const rr=Math.min(15,height*.32),cy=y+height*.5;
  round20(x,y,width,height,rr,hot||playing?'#1c4969':'#102850',hot||playing?color:'#47749b',1.15);
  if(!off){
    if(hover===id)round20(x+2,y+2,sw-4,height-4,rr-2,'#36648a');
    if(playing)round20(x+sw*.355,cy-sw*.145,sw*.29,sw*.29,3,color);
    else icon('sound',x+sw*.5,cy,sw*.51,color);
    line([x+sw,y+8,x+sw,y+height-8],'#78cce84d',1);
    area(id,(playing?'停止朗读 ':'朗读 ')+w.word+' · '+pos+' '+gloss,x,y,sw,height,()=>{
      if(feedbackResult29()===b.result&&b.result?.tipOpen29)sayTip29(w,tip.contexts[k]);
    });
  }
  const arrow=width>=145?17:11,cx=x+sw+(width-sw-arrow)*.5,tw=width-sw-arrow-7;
  const text=w.word+'  '+gloss,sz=Math.min(17,height*.42);
  if(sizeText25(text,sz,750)>tw||height>=47){
    tipText29(w.word,tip.marks[k],cx,y+height*.31,Math.min(18,height*.395),color,820,tw);
    const gs=Math.min(15,height*.35),withPos=pos+' '+gloss;
    label(pos&&sizeText25(withPos,gs,650)<=tw?withPos:gloss,cx,y+height*.74,gs,WHITE,'center',650,tw);
  }else tipText29(text,tip.marks[k],cx,cy,sz,color,740,tw);
  const rx=x+width-arrow*.68;
  line([rx-2,cy-4,rx+2,cy,rx-2,cy+4],hot?WHITE:'#90b4df',1.7);
  area(view,'查看 '+w.word+' 的释义。本处 '+pos+' '+gloss+'。'+senseDescription29(w),x+sw,y,width-sw,height,()=>tipView29(b,k));
}

// 用同一份字串分区着色，保留字距。只有题后展示，输入时不会看见任何答案。
function tipText29(text,mask,cx,cy,sz,color,weight,width){
  if(!mask)return label(text,cx,cy,sz,color,'center',weight,width);
  font(sz,weight);
  const measure=t=>g.measureText(t).width;
  const before=measure(text);
  if(before>width){sz*=width/before;font(sz,weight)}
  const left=cx-measure(text)*.5;
  g.textAlign='left';g.textBaseline='middle';
  let start=0;
  for(let i=1;i<=text.length;i++){
    const active=start<31&&!!(mask&(1<<start));
    if(i<text.length&&(i<31&&!!(mask&(1<<i)))===active)continue;
    const px=left+measure(text.slice(0,start));
    const part=text.slice(start,i);
    g.fillStyle=active?'#ffdf79':color;g.fillText(part,px,cy);
    if(active&&sz>19)round20(px,cy+sz*.62,measure(part),2.1,1,'#ffdb836e');
    start=i;
  }
}
// 卡片仅在词条或可用尺寸变化时重新排版，读音进度和悬停不触发排版。
// 词形、英文短语和中文引号保持完整。换行优先落在语句边界，短尾行重新均衡。
function tipWrap29(s,width,sz){
  font(sz,640);
  const raw=s.match(/[A-Za-zÀ-ž0-9]+(?:[-'’][A-Za-zÀ-ž0-9]+)*-?|-[A-Za-z]+|./gu)||[];
  const tokens=[];
  for(let i=0;i<raw.length;i++){
    let a=raw[i];
    if(/^[“‘（《「【(]$/u.test(a)&&i+1<raw.length)a+=raw[++i];
    while(i+1<raw.length&&/^[，、。！；：？！”’」】》）.,?!)]$/u.test(raw[i+1]))a+=raw[++i];
    tokens.push(a);
  }
  const out=[];let line='';
  for(const t of tokens){
    if(line.trim()&&g.measureText(line+t).width>width){out.push(line.trim());line=''}
    line+=t;
  }
  if(line.trim())out.push(line.trim());
  return out;
}
function tipBodyLines29(tip,width,h){
  const memo=tip.lines29;
  if(memo&&memo.width===width&&memo.h===h)return memo;
  const min=CONFIG.memoryTips29.smallText;
  let sz=Math.min(CONFIG.memoryTips29.body,Math.max(min,Math.floor(h*.62))),lines;
  const gap=h>105?1.48:1.31;
  for(;sz>=min;sz--){
    const limit=width-6;
    lines=tipWrap29(tip.body,limit,sz);
    if(lines.length*sz*gap>h&&sz>min)continue;
    if(lines.length>1&&g.measureText(lines.at(-1)).width<limit*.60){
      for(const k of [.9,.82,.73,.65]){
        const balanced=tipWrap29(tip.body,limit*k,sz);
        if(balanced.length!==lines.length)break;
        lines=balanced;
      }
    }
    break;
  }
  return tip.lines29={width,h,sz,lines};
}
function tipClose29(x,y,side){
  const cx=x+side*.5,cy=y+side*.5,d=side*.113;
  circle(cx,cy,side*.37,hover==='box23_tipClose'?'#474d7f':'#19285d','#7c91bd',1);
  for(const v of [-1,1])line([cx-d,cy-d*v,cx+d,cy+d*v],WHITE,1.9);
  chestHit23('tipClose','关闭记忆小贴士',x,y,side,side);
}
function tipStep29(r,x,y,w,h,state,n){
  if(n<=1)return;
  const cx=x+w/2,cy=y+h*.5,bw=Math.min(w*.25,68);
  state.page=clamp(state.page||0,0,n-1);
  label((state.page+1)+' / '+n,cx,cy,14,DIM,'center',700,w-bw*2-8);
  for(const dir of [-1,1]){
    const id='box23_tipTurn'+(dir<0?'Back':'More'),xx=dir<0?x:x+w-bw;
    const next=state.page+dir,off=next<0||next>=n;
    round20(xx+1,y+2,bw-2,h-4,10,off?'#192349':hover===id?'#405992':'#2b4278');
    const mx=xx+bw*.5;
    line([mx-dir*3,cy-5,mx+dir*3,cy,mx-dir*3,cy+5],off?'#667595':WHITE,2);
    area(id,dir<0?'上一页':'下一页',xx,y,bw,h,()=>{if(feedbackResult29()===r&&!off){r.tipOpen29='pin';state.page=next}},off);
  }
}
// 词卡按当前用法、考义、其余词性排版。相同中文但词性或发音不同的用法不能合并。
function dictionaryLayout29(d,body,avail){
  const {w,use,index}=d;
  if(d.layout?.body===body&&d.layout.avail===avail)return d.layout;
  const bank=[[w.pos,w.meaning],...senses25(w)],rs=readings25(w);
  const parts=new Map(),head=index<0?'本题':'此处';
  for(const n of [use.sense,...bank.map((_,j)=>j).filter(j=>j!==use.sense)]){
    const [pos,m]=bank[n],voice=readingForSense29(w,pos,m);
    const tag=n===use.sense?head:n===0?'考义':'';
    const key=tag+'|'+pos+'|'+voice;
    if(!parts.has(key))parts.set(key,{tag,pos,voice,items:[]});
    parts.get(key).items.push({n,m});
  }
  const compact=avail<160,small=body<420;
  const statusW=small?47:56;
  let rows,fs,step;
  // 不能在一行塞满所有词性。长义项在中文边界换行，每一页都保留词性和读音。
  for(fs=compact?16:small?17:19;fs>=13;fs--){
    rows=[];
    for(const {tag,pos,voice,items} of parts.values()){
      const label=pos+(rs?' '+rs[voice][0]:'');
      const prefix=label+'  ',wMax=body-24-statusW;
      let line='';
      const emit=()=>{if(line)rows.push({tag,voice,pos,label,text:line});line=''};
      for(const {m} of items){
        const next=line?line+'、'+m:m;
        if(line&&sizeText25(prefix+next,fs,690)>wMax)emit();
        line=line?line+'、'+m:m;
      }
      emit();
    }
    step=Math.ceil(fs*(compact?1.55:1.9));
    if(rows.length*step<=avail||fs===13)break;
  }
  const per=rows.length*step<=avail?rows.length:Math.max(1,Math.floor((avail-36)/step));
  const n=Math.ceil(rows.length/per);
  const noteH=avail-rows.length*step;
  let note=null;
  if(n===1&&noteH>=56){
    // 关联词优先展示自身真实用法，绝不拿当前题的例句套到关联词上。
    const entry=index>=0&&memoryRow29(w.id),isCard=entry&&entry[1]!==d.origin&&entry[1].length>8;
    const text=isCard?entry[1]:w.example;
    if(text){
      for(let sz=small?16:17;sz>=13;sz--){
        const thin=noteH<124,gap=Math.ceil(sz*(thin?1.33:1.48));
        const lines=tipWrap29(text,body-(thin?24:34),sz);
        const height=gap*lines.length+(thin?14:43);
        if(height+13<=noteH){note={lines,sz,gap,height,thin,tag:isCard?'看用法':'词库例句'};break}
      }
    }
  }
  d.page=0;
  return d.layout={body,avail,fs,step,per,rows,n,statusW,note};
}
function tipDictionary29(b,x,y,width,h){
  const r=b.result,d=r.tipView29,{w,use}=d,mid=x+width*.5;
  const small=width<410,compact=h<230,pad=small?12:21,body=width-2*pad;
  const side=clamp(h*.14,36,46),backW=small?63:83,top=y+(compact?3:9),cy=top+side/2;
  round20(x+pad,top+1,backW,side-2,12,hover==='box23_tipBack'?'#3b5593':'#203766','#5587ae',1);
  icon('back',x+pad+15,cy,16,'#a7ffef');
  label('返回',x+pad+backW*.65,cy,small?13:15,'#b6fff7','center',770,backW*.55);
  area('box23_tipBack','返回 '+b.q.w.word+' 的小贴士',x+pad,top,backW,side,()=>tipView29(b,null));
  tipClose29(x+width-pad-side,top,side);
  const set=readings25(w)||[],pron=set.length?set.map(v=>v[0]):[w.phonetic||''];
  const labelW=body-backW-side-10,cc=x+pad+backW+5+labelW*.5;
  label(w.word,cc,cy,clamp(h*.114,19,34),WHITE,'center',880,labelW-4);
  const speechH=clamp(h*.14,36,45),speechY=top+side+(compact?3:9),cell=Math.min(184,body/pron.length);
  pron.forEach((p,i)=>{
    const off=!wordReady25(w),id='box23_tipVoice'+i,px=mid+(i-pron.length/2)*cell,hot=isReading25(w,set.length?i:'word');
    const current=pron.length>1&&i===use.index;
    round20(px+3,speechY,cell-6,speechH,11,hot?'#285763':hover===id?'#354e84':current?'#10465f':'#132952',hot||current?'#75fce7':'#416596',1);
    const iconW=cell<103?15:22;
    if(!off)icon(hot?'pause':'sound',px+iconW,speechY+speechH*.5,iconW*.84,hot?GOLD:CYAN);
    label(p||'听读',px+(cell+(off?0:iconW))*.5,speechY+speechH*.5,15,current?CYAN:WHITE,'center',620,cell-(off?12:iconW+17));
    area(id,'朗读 '+w.word+' '+p+(current?'，当前用法':''),px+3,speechY,cell-6,speechH,()=>{if(r.tipView29===d)set.length?pronounce25(w,i):sayWord25(w)},off);
  });
  const start=speechY+speechH+(compact?5:12),avail=y+h-start-3;
  const {fs,step,per,rows,n,statusW,note}=dictionaryLayout29(d,body,avail);
  const lines=rows.slice(d.page*per,d.page*per+per),maxH=avail-(n>1?36:0);
  const lineH=Math.min(step+clamp((maxH-step*lines.length-(note?note.height+13:0))/lines.length,0,17),maxH/lines.length);
  const full=lineH*lines.length+(note?note.height+13:0);
  const yy=start+Math.max(0,(maxH-full)*.36),lx=x+pad;
  lines.forEach(({tag,voice,label:pos,text},j)=>{
    const edge=yy+j*lineH,cy=edge+lineH*.5,focus=tag==='此处'||tag==='本题',exam=tag==='考义';
    const ink=focus?'#84fff0':exam?'#ffe29a':'#a2bcf3';
    round20(lx,edge+1,body,lineH-2,Math.min(12,lineH*.24),focus?'#10475f':exam?'#313963':'#1c3158',focus?'#41cdbb':'#41608977',1);
    if(tag)label(tag,lx+statusW*.54,cy,Math.min(15,fs*.9),ink,'center',790,statusW-6);
    else circle(lx+statusW*.54,cy,2.6,'#82a5d9');
    const px=lx+statusW,space=body-statusW-12;
    const ps=Math.min(fs,Math.max(12,fs-1)),pw=sizeText25(pos+'  ',ps,690);
    const k=Math.min(1,space/(pw+sizeText25(text,fs,710)+1));
    label(pos,px,cy,ps*k,ink,'left',690);
    label(text,px+pw*k,cy,fs*k,focus?'#ddfff8':WHITE,'left',710,space-pw*k);
  });
  if(note){
    const top=yy+lines.length*lineH+13;
    round20(lx,top,body,note.height,14,'#0f2149','#4769a666',1);
    if(!note.thin)label(note.tag,lx+16,top+18,14,'#ffdf8b','left',780);
    const pad=note.thin?12:16;
    note.lines.forEach((text,j)=>label(text,lx+pad,top+(note.thin?7:32)+(j+.5)*note.gap,note.sz,'#e0ebff','left',640,body-pad*2));
  }
  if(n>1)tipStep29(r,mid-102,y+h-36,204,36,d,n);
}
function tipPicture29(id,x,y,width,height){
  const config=CONFIG.memoryTips29;
  const f=Math.min(width/config.artWidth,height/config.artHeight),ww=config.artWidth*f,hh=config.artHeight*f;
  if(f<=0)return;
  g.save();g.translate(x+(width-ww)/2,y+(height-hh)/2);g.scale(f,f);
  round20(0,0,config.artWidth,config.artHeight,16,null);g.clip();
  g.fillStyle=vert(0,104,'#10204a','#173679');g.fillRect(0,0,320,104);
  drawObject29(g,id.slice(2));g.restore();
}
function planTip29(tip,inner,h){
  if(tip.sheet29?.inner===inner&&tip.sheet29.h===h)return tip.sheet29;
  const cfg=CONFIG.memoryTips29,refs=tip.others.length,side=clamp(h*.134,36,48);
  const rh=refs?clamp(h*.176,37,cfg.reference):0,spacious=h>=300,narrow=inner<437;
  const reserve=refs?rh+(narrow&&refs>1&&h>270?27:7):0;
  const sh=clamp(h*.093,16,26),th=clamp(h*.108,21,38),inset=spacious?15:4,top=side+inset+2;
  const artSide=!!tip.art&&inner>=415&&h<340;
  const artH=tip.art?Math.min(cfg.artHeight,inner*cfg.artHeight/cfg.artWidth,Math.max(41,h*(artSide?.46:.28))):0;
  const fs=clamp(Math.floor(h*.067),13,18);
  const lines=senseLines29(tip.groups,inner-8,fs);
  const end=h-reserve-3;
  const space=end-top-th-(artSide?0:artH);
  // 小横屏先保留正文和翻页的位置。完整义项可在词头旁展开。
  const show=lines.length>0&&lines.length*sh<=Math.min(space*.50,space-(h<200?56:68));
  const extra=show?lines.length*sh:0;
  const start=top+extra+th;
  const artW=artSide?Math.min(inner*.395,artH*cfg.artWidth/cfg.artHeight):0;
  const room=end-start-(artSide?0:artH);
  const prose=Math.min(spacious?cfg.proseWidth:inner,inner-(artSide?artW+13:0));
  const plan=tipBodyLines29(tip,prose,room);
  const per=plan.lines.length*plan.sz*1.22<=room?plan.lines.length:Math.max(1,Math.floor((room-36)/(plan.sz*1.28)));
  const n=Math.ceil(plan.lines.length/per),count=n>1?36:0;
  const lh=Math.min(plan.sz*(spacious?1.61:1.42),(room-count)/per);
  const free=Math.max(0,room-count-per*lh);
  // 空余高度分配到词头、正文和关联词之间，正文标题始终与内容相邻。
  const offset=free*.425,center=start+(artSide?0:artH)+offset+per*lh*.5+free*.09;
  return tip.sheet29={inner,h,side,rh,reserve,sh,th,top,artSide,artH,artW,fs,lines,show,start,end,prose,room,plan,per,page:0,n,inset,offset,center,lh};
}
function memorySheet29(b,tip,x,y,width,h){
  const w=b.q.w,mid=x+width/2,pad=clamp(width*.038,11,28),inner=width-2*pad,refs=tip.others;
  const l=planTip29(tip,inner,h);
  const {side,rh,reserve,sh,th,top,artSide,artH,artW,fs,lines,show,start,end,prose,room,plan,per,n}=l;
  const closeX=x+width-side-7,cy=y+side*.5+l.inset;
  tipClose29(closeX,y+l.inset,side);
  const measure=tip.count>1||readings25(w),multi=!!measure,senseW=tip.count>=10?70:61;
  const openX=closeX-senseW-4,maxW=(multi?openX:closeX)-x-pad-12;
  const titleSize=clamp(h*.096,18,33);
  const main=w.pos+'  '+w.meaning,english=w.word,space=clamp(inner*.023,7,15);
  const desired=sizeText25(main,titleSize*.78,760)+sizeText25(english,titleSize,870)+space;
  const scale=Math.min(1,(maxW-space)/(desired-space));
  const sw=sizeText25(english,titleSize*scale,870),mw=sizeText25(main,titleSize*.78*scale,760);
  const left=Math.min(mid-(sw+mw+space)/2,x+pad+maxW-(sw+mw+space));
  tipText29(english,tip.mask,left+sw*.5,cy,titleSize*scale,WHITE,870,sw+.5);
  label(main,left+sw+space,cy+.5,titleSize*.78*scale,CYAN,'left',760,mw+.5);
  if(multi){
    const id='box23_tipAll';
    round20(openX,cy-14,senseW,28,10,hover===id?'#306287':'#1a426a','#4b8db0',1);
    label(tip.count+' 义  ›',openX+senseW*.5,cy,14,'#b6fff4','center',780,senseW-6);
    area(id,'查看 '+w.word+' 全部 '+tip.count+' 个义项和读音。'+senseDescription29(w),openX,y+l.inset,senseW,side,()=>tipView29(b,-1));
  }
  if(show)lines.forEach((ln,i)=>label(ln,mid,y+top+(i+.46)*sh,fs,'#c9ddff','center',640,inner));
  const cx=mid+(artSide?(artW+13)*.5:0);
  let head=tip.title;
  if(tip.note&&inner>464&&sizeText25(head+'     '+tip.note,17,790)<inner-4)head+='     '+tip.note;
  const hy=y+start+l.offset-th*.46;
  const hs=clamp(th*.71,14,22);
  if(l.offset>18&&inner>440){
    const leftW=Math.min(sizeText25(head,hs,810)/2+19,inner/2-10);
    for(const v of [-1,1])line([mid+v*leftW,hy,mid+v*(inner/2-6),hy],'#9daae336',1);
  }
  label(head,mid,hy,hs,'#ffe18e','center',810,inner);
  if(tip.art)tipPicture29(tip.art,x+pad,y+start+(artSide?0:l.offset)+1,artSide?artW:inner,artSide?end-start-3:artH-3);
  const part=plan.lines.slice(l.page*per,l.page*per+per);
  const center=y+l.center,lh=l.lh;
  const align=part.length>2&&n===1;
  const bodyX=align?cx-Math.min(prose,Math.max(...part.map(s=>sizeText25(s,plan.sz,640))))*.5:cx;
  for(let j=0;j<part.length;j++)label(part[j],bodyX,center+(j-(part.length-1)*.5)*lh,plan.sz,'#f2f6ff',align?'left':'center',640,prose);
  if(n>1)tipStep29(b.result,cx-97,y+end-36,194,36,l,n);
  if(refs.length){
    const gap=clamp(width*.018,6,12),lw=inner>=437||refs.length===1?Math.min(94,inner*.23):0;
    const total=Math.min(inner,refs.length*273+lw+(refs.length-1)*gap),left=mid-total*.5;
    const rw=(total-lw-gap*(refs.length-1))/refs.length,ry=y+h-rh-2;
    if(lw)label(tip.tag,left+lw*.45,ry+rh/2,Math.min(16,rh*.41),'#b4cef8','center',760,lw-8);
    else if(reserve-rh>14)label(tip.tag,mid,ry-12,13,'#bed2fc','center',700,inner);
    refs.forEach((v,i)=>tipReference29(b,v,i,left+lw+(rw+gap)*i,ry,rw,rh));
  }
}
// 插图使用相同的 Canvas 2D 上下文，既不加载图片，也不创建第二套渲染循环。
// 词义图鉴。按主释义作画，坐标为 320 × 104；缩放和画布状态由调用处管理。
function drawObject29(c,id){
  "use strict";
  const I="#12213f",J="#223b60",W="#fff8e7",X="#e0feff",L="#94cdee",B="#4c8afa",D="#4452ac",T="#4ae5cc",V="#a589ff",P="#ff83ad",R="#ff5a61",O="#ff9e42",Y="#ffde69",G="#8ade58",M="#25ad7a",A="#ab5f4c",K="#774551",H="#ffcd95";
  const TAU=2*Math.PI, sin=Math.sin,cos=Math.cos,has=s=>s.split(" ").includes(id);
  c.lineCap=c.lineJoin="round";
  function gradient(g,colors){colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
  const grad=(top,bot,...s)=>gradient(c.createLinearGradient(0,top,0,bot),s);
  function paint(f,s,w,p){if(f){c.fillStyle=f;p?c.fill(p):c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w||2;p?c.stroke(p):c.stroke()}}
  function path(f,d,s,w){paint(f,s,w,new Path2D(d))}
  const line=(s,w,d)=>path(0,d,s,w);
  function poly(f,...p){c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();paint(f)}
  function seg(s,w,...p){c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);paint(0,s,w)}
  function e(x,y,rx,ry,f,s,w,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);paint(f,s,w)}
  const dot=(x,y,r,f,s,w)=>e(x,y,r,r,f,s,w);
  function rect(x,y,w,h,r,f,s,l){r=Math.min(w/2,h/2,r);if(!r&&!s){c.fillStyle=f;c.fillRect(x,y,w,h);return}
    c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();paint(f,s,l)}
  function at(x,y,z,fn,a=0,sy=z){c.save();c.translate(x,y);c.rotate(a);c.scale(z,sy);fn();c.restore()}
  function each(n,fn){for(let j=0;j<n;j++)fn(j)}
  const both=fn=>{fn(-1);fn(1)};
  function glint(x,y,r,f=W){at(x,y,r,()=>path(f,"M0 -1 Q.08 -.11 .76 0 Q.08 .11 0 1 Q-.08 .11 -.76 0 Q-.08 -.11 0 -1"))}
  function glow(x,y,r,s){dot(x,y,r,gradient(c.createRadialGradient(x,y,0,x,y,r),[s,s.slice(0,7)+"00"]))}
  function stars(n,h){each(n,j=>{const x=(j*137+18)%320,y=(j*j*23+j*17+9)%h;j%9?dot(x,y,.42+j%5*.17,"#daf9ffcb"):glint(x,y,2+j%4,X)})}
  function shine(x,y,a=-.57){e(x,y,2.7,5.2,"#ffffffa0",0,0,a)}
  function eye(x,y,r=3.2){dot(x,y,r,I);dot(x-r*.3,y-r*.34,r*.33,W)}
  function face(x,y,dx=9,r=3){both(d=>{eye(x+dx*d,y,r);e(x+(dx+3)*d,y+5,3.6,1.85,"#fc7398b8")});line(I,1.7,"M"+(x-3)+" "+(y+4)+"q3 3 6 0")}
  function puff(x,y,z=1,f="#ffeaf690"){at(x,y,z,()=>path(f,"M-31 0Q-30 -6 -19 -6C-21 -16 -6 -18 -3 -13C3 -25 20 -22 20 -9Q33 -10 35 0Z"))}
  function disk(x,y,r=12){glow(x,y,r*2.8,"#ffc86899");dot(x,y,r,grad(y-r,y+r,W,"#ffdf70"))}
  function sky(v=0,h=104){rect(0,0,320,h,0,grad(0,h,...[["#2953aa","#40bee6","#fff1bc"],["#282363","#9859be","#ff9c8c","#ffe187"],["#111438","#262965","#6862ab"],["#173977","#248dbe","#94ead8"],["#3a2c76","#d8697b","#ffd477"],["#2b386c","#749dc7","#deeff3"]][v]))}
  function mountain(x,b,z=1,f="#4885bb",s="#294884",k=W){at(x,b,z,()=>{
    poly(f,-84,0,-43,-30,-34,-31,-4,-64,6,-59,22,-40,31,-37,75,0);
    poly(s,-4,-64,6,-59,22,-40,31,-37,75,0,9,0,-1,-23,6,-36,-9,-38);
    if(k){poly(k,-33,-32,-4,-64,6,-59,22,-40,31,-37,43,-27,19,-36,12,-32,-2,-43,-12,-35,-11,-44);
      poly("#a6d9f6",-4,-64,6,-59,22,-40,31,-37,43,-27,19,-36,12,-32,-2,-43,2,-46)}
    poly("#d4f9ff32",-62,0,-37,-24,-34,-28,-44,0);
  })}
  function hills(h=75,f="#2d7293",s="#294273"){
    path(f,"M0 "+h+"q42 -37 93 -14t71 4q49 -34 96 -7q28 -19 60 -16V104H0Z");
    path(s,"M0 "+(h-14)+"q46 -7 105 20t103 -1Q265 "+(h-27)+" 320 "+h+"V104H0Z")}
  function pine(x,b,z=1,f="#143951",k){at(x,b,z,()=>{
    rect(-1.4,-12,2.8,12,0,f);poly(f,-13,-5,-7,-14,-11,-14,-5,-23,-8,-23,0,-39,8,-23,5,-23,11,-14,7,-14,13,-5);
    if(k)poly(k,-8,-23,0,-39,8,-23,3,-26,-1,-23,-2,-26);
  })}
  function pines(x,b,n=8,z=1,f="#163658",k){each(n,i=>pine(x+i*13*z,b-(i%3)*2,z*(.52+(i*7%11)*.046),f,k))}
  function ripples(y,n=24,f="#e7ffff9a",x=0,w=312,h=103-y){each(n,i=>{const a=x+((i*79+11)%(w-20)),b=y+(i*11.73%h);seg(f,1+i%3*.32,a,b,a+4+i*7%18,b)})}
  function water(y,f="#4dbfe4",s="#254995"){rect(0,y,320,104-y,0,grad(y,104,f,s));ripples(y+2,22)}
  function lightHouse(x,b,z=1){at(x,b,z,()=>{
    path(W,"M-12 0L-8 -43H8L12 0Z",I);poly(R,-10,-16,10,-16,9,-26,-9,-26);rect(-4,-10,8,10,3,J);
    rect(-7,-56,14,13,1,Y,I);rect(-11,-45,22,4,1,R,I);poly(R,-11,-56,0,-65,11,-56);dot(0,-65,2,Y);glow(0,-51,17,"#ffcc4b90")
  })}
  function snow(x,y,r,f=W){at(x,y,r/10,()=>each(6,i=>at(0,0,1,()=>line(f,1.5,"M0 0V-10M-3 -7L0 -4L3 -7"),i*TAU/6)))}
  function sprig(x,y,z=1,a=0,f=M){at(x,y,z,()=>{path(f,"M0 0Q-24 -22 -37 -5Q-22 10 0 0");line("#145a57aa",1.5,"M0 0L-28 -5")},a)}
  function penguin(x,y,z=1){at(x,y,z,()=>{
    both(d=>{e(d*7,1,7,2.8,O,I,1.3);e(d*13,-13,4,9,J,I,1.4,d*-.35)});
    e(0,-16,14,18,"#213863",I,2);e(0,-10,11,10,W);
    rect(-16,-17,32,5,3,R,I,1.5);rect(6,-15,5,10,2,R);
    e(0,-25,15,13,I);both(d=>e(5.5*d,-24,7,8,W));both(d=>eye(d*5,-25,2.5));poly(O,-4,-22,0,-19,4,-22);
  })}
  function setPiece(color=T,x=160,spread=70){
    glow(x,53,92,color+"32");e(x,91,spread,5,"#080e2985");e(x,90,spread*.7,2.5,color+"29");
    both(d=>{glint(x+d*(spread+13),d===1?29:68,6,d===1?Y:T);glint(x+d*(spread+27),d===1?44:50,3,W);dot(x+d*(spread+2),d===1?72:20,2,color)})
  }
  // 地形与水文。远处山体和近处树群分层，海峡、海湾和三角洲采用俯视图。
  switch(id){
  case "mountain":case "ridge":case "valley":case "glacier":case "lake":case "hill":case "forest":case "meadow":case "stream":case "pond":case "brook":case "creek":case "bridge":case "tunnel":case "waterfall":case "tundra":case "cliff":case "cave":case "canyon":case "abyss":case "geyser":case "lighthouse":case "igloo":case "floe":case "iceberg":case "volcano":case "crater":case "magma":case "lava":case "dune":case "desert":case "oasis":case "pyramid":{
    const icy=has("glacier tundra iceberg igloo floe"),night=has("abyss lighthouse cave"),sand=has("dune desert oasis pyramid canyon"),fire=has("volcano crater magma lava"),green=has("hill meadow stream pond brook creek forest");
    sky(sand?4:night?2:fire?1:icy?3:0,78);if(sand||night)stars(25,34);disk(64,26,sand?18:12);puff(250,26,.83);puff(17,38,.6);
    if(sand&&id!=="canyon"){
      path("#f29952","M0 59Q50 29 96 48T202 48Q290 16 320 47V104H0Z");
      path("#ffd274","M0 69Q38 79 136 51Q170 44 233 63T320 61V104H0Z");
      path("#d16a43","M0 68Q69 78 161 49C137 54 130 72 113 77Q61 93 0 84Z");
      path("#ef9542","M0 102Q78 83 149 76T320 40V104H0Z");
      path("#9a4048","M320 40Q272 65 227 67T172 85L320 100Z");
      path("#ffc461","M0 104V89Q75 64 153 84Q218 104 320 76V104Z");
      if(id==="pyramid"){
        for(const [x,y,z] of [[232,74,.68],[100,82,.58],[159,91,1]])at(x,y,z,()=>{
          poly("#ffdb80",-65,-4,4,-73,16,0);poly("#c56037",4,-73,16,0,67,-4);
          each(8,j=>seg("#a84d3b5e",1.1,4-(j+1)*7.4,-66+7.4*j,4+(j+1)*1.2,-65+7.7*j));
          rect(0,-13,8,12,1,"#86334a")
        })
      }else if(id==="oasis"){
        e(163,75,78,18,"#9aa443");e(162,79,78,14,T);e(150,79,59,10,"#3bb7cf");ripples(73,7,W,96,111,14);
        for(const [x,y,z] of [[115,73,.78],[132,72,1],[224,76,.56]])at(x,y,z,()=>{
          line(K,7,"M0 0Q-9 -17 -3 -39");line(A,3,"M1 0Q-7 -17 -2 -39");
          both(d=>at(-2,-36,d,()=>{path(M,"M0 0Q13 -16 28 5Q23 0 15 2L13 -2L11 2Z");path(G,"M0 0Q4 -24 17 -15L10 -11L12 -9L0 2Z");path("#168a62","M0 0Q18 -2 19 17Q12 8 7 9Z")},0,1))
        })
      }else if(id==="desert"){
        for(const [x,y,z] of [[252,94,.8],[276,96,.43],[49,81,.37]])at(x,y,z,()=>{
          line("#274345",11,"M0 0V-45M0 -15Q-18 -13 -18 -23V-29M0 -23Q15 -22 15 -31V-36");line(M,2,"M-2 -2V-44")
        });penguin(97,93,.58)
      }else{line("#ffef9c",2,"M24 87Q89 69 150 84T283 88");each(10,i=>line("#ffdb98",.9,"M"+(147+i*10)+" "+(40-i%3*4)+"h"+(4+i%4*2)))}
      return
    }
    if(fire){
      const under=id==="magma";hills(59,"#a44466","#562d62");
      if(!under){
        both(d=>at(158,34,d,()=>{path("#a7535b","M-5 0L17 0L56 37L124 63H-5Z");poly("#553058",12,1,56,37,124,63,51,63,35,24,26,26)},0,1));
        rect(0,94,320,10,0,"#331e45");
        if(id==="crater"){e(160,38,88,23,"#4c293e");e(160,34,88,23,"#ce7062");e(160,34,70,17,"#4a233f");e(160,41,59,9,O);e(160,40,47,6,Y);glow(160,42,52,"#ff893971");line("#ffdf9d",2,"M78 30Q142 3 226 23")}
        else{
          e(158,34,19,4,Y);glow(157,28,36,"#ff7c1fc0");
          path("#ff551f","M139 34L146 34L124 62L122 70L99 76L63 94H45L93 73L110 68L113 61ZM160 34L177 34L202 62L195 60L203 72L240 78L274 94L214 94L184 80L183 71L164 64L172 52Z");
          line(Y,2.8,"M171 36L190 58L187 66L197 78L227 86L230 94M142 36L116 65L113 70L95 75");
          if(id==="volcano"){path(O,"M144 35Q145 17 123 15Q143 12 153 25L146 0L163 25Q173 10 194 11Q173 19 173 35Z");each(15,j=>dot(111+j*7,4+j*j%21,1+j%3,Y))}
          else {path("#f45b1f","M213 90L252 92L320 97V104H102L171 97Z");line("#ffdd5a",4,"M232 93L190 99H247")}
        }
      }else{
        rect(0,40,320,64,0,grad(40,104,"#673650","#271f3e"));poly("#724253",79,40,146,9,174,9,239,40);poly("#302033",160,11,174,9,239,40,186,40);
        line("#dd4636",9,"M154 13L161 47L149 64M165 37L194 55");path("#ff4d20","M88 76Q117 52 165 58T236 73Q236 94 161 92T88 76");
        e(157,76,57,12,O);glow(160,73,54,"#ff9b3ba4");line(Y,3,"M111 75Q136 61 190 70M155 26L161 49L151 67");each(9,j=>dot(103+j*13,71+(j*5)%12,j%3+1,Y))
      }
      return
    }
    if(id==="canyon"||id==="abyss"){
      let a=id==="abyss";hills(60,a?"#272646":"#d97e6f",a?"#111233":"#a54c53");
      if(!a)path("#54d7ea","M151 56Q192 60 160 65Q124 71 193 80T218 104H148Q221 93 157 85T157 63Q174 59 151 56");
      both(d=>at(d<0?0:320,0,-d,()=>{
        if(d>0)c.translate(-5,7);path(a?"#20264c":"#ed8b4b","M0 9H58L64 25H83L89 37H120L119 57L129 69L108 80L121 104H0Z");
        path(a?"#111735":"#af4351","M0 34H58L63 47H89L88 62H114L107 82L116 104H0Z");
        path(a?"#0a0e26":"#622e47","M0 47H34L44 67H69L64 82H82L91 104H0Z");
        line(a?"#6381c8":"#ffd177",2.5,"M0 9H58L63 25H82L89 37H118M0 47H34L44 67H69");
        line(a?"#485181":"#db674a",3,"M11 38H54M46 55H76M69 71H99M12 71H48")
      },0,1));return
    }
    mountain(43,70,.52,icy?"#bfeaff":"#628ec1","#4f6ba0",icy&&W);mountain(268,72,.68,icy?"#bfeaff":"#6aa6c7","#3a729c",icy&&W);
    if(green){
      hills(60,"#49a991","#157669");path("#78c94b","M0 61Q63 19 155 62Q212 82 320 40V104H0Z");path("#bce966","M0 82Q91 91 163 60T320 58V104H0Z");
      path("#40ad61","M0 61Q49 61 130 81Q221 107 320 67V104H0Z");
      if(id==="hill"){path("#94dd52","M42 102Q160 -39 290 102Z");pine(153,33,.5,"#2d6b4f");pine(167,34,.34,"#265a54");path("#5eb746","M0 88Q51 75 113 94T320 81V104H0Z")}
      if(id==="forest"){each(3,j=>pines(-8+j*7,56+j*21,46,.81+j*.36,["#318e72","#19645b","#0c373c"][j]));pine(260,102,2.45,"#0e343d");pine(58,100,2.2,"#0f3844")}
      if(id==="pond"){e(159,76,99,20,"#a1f0bc");e(161,74,96,19,"#42b8ce");ripples(63,12,X,91,139,23);each(4,j=>{e(101+j*31,80+j%2*6,10,3,G);dot(97+j*31,78+j%2*6,2,P)})}
      if(has("stream brook creek")){
        path("#64deff","M150 57Q204 61 163 67Q96 76 181 82T207 104H97Q238 95 148 85Q63 74 153 65Q198 61 150 57");
        line(X,1.8,"M151 68Q100 77 185 83Q241 89 187 98");pines(id==="brook"?56:226,63,5,.71,"#1b7652");
        each(7,j=>e(97+j*9,82+j%3*3,3+j%4,2,"#618780"));
        if(id==="creek")pines(0,98,5,1.8,"#1b4a47")
      }
      if(id==="meadow"){pines(10,62,5,.66,"#28774d");each(60,j=>{const x=(j*j*17+j*47+52)%320,y=58+(j*37+j*j*3)%46;seg("#398953",1.4,x-2,y+5,x,y);dot(x,y,1+j%3*.65,[P,W,Y][j%3])})}
      return
    }
    if(has("bridge waterfall cliff cave tunnel lighthouse")){
      hills(60);water(66);
      if(id==="bridge"){
        path("#23455a","M0 38L51 48L67 104H0ZM320 34L278 46L259 104H320Z");pines(0,44,5,.78);pines(264,43,6,.73);
        path("#ffc78a","M46 44H274V82H247Q161 9 73 82H46Z");line("#734555",4,"M45 46H275M72 83Q160 8 248 83");line(R,4,"M42 34H279");
        each(18,j=>seg(A,2.5,49+j*13,34,49+j*13,44));rect(52,79,25,6,1,K);rect(245,79,25,6,1,K);penguin(153,40,.63)
      }else if(id==="lighthouse"){poly(I,86,82,116,65,167,59,204,70,222,83);poly("#6292a1",116,65,169,59,194,68);poly("#ffe66754",157,22,296,7,296,44);lightHouse(155,66,.82)}
      else if(id==="waterfall"){
        rect(0,27,320,42,0,"#24545d");pines(0,29,38,.66,"#206055");line(M,8,"M0 28H320");
        each(11,j=>{const x=106+j*10;path([X,"#75e4fc","#b9eeff"][j%3],"M"+x+" 26q12 -5 13 12l"+(j-5)*2+" 44h-17l"+(5-j)*2+" -39q0 -14 -8 -17")});
        each(14,j=>e(93+j*10,80-Math.sin(j)*3,15,6,j%2?W:X));e(163,87,66,3,"#9ce9ff")
      }else if(id==="cliff"){
        path("#396083","M0 17Q83 20 163 26L169 41L149 49L150 73L124 104H0Z");path("#223149","M0 50L90 35L123 35L108 95L138 104H0Z");
        poly(M,0,12,113,16,163,24,169,29,88,35,0,50);line("#a9ed81",4,"M0 12L134 18L161 24");line("#7692a1",4,"M141 35L134 67L117 81");penguin(145,21,.49);ripples(70,16,X,166,145,30)
      }else{
        path("#365775","M0 104V63L67 42L92 17L164 9L229 24L251 46L320 61V104Z");pines(16,58,5,.83);pines(247,58,6,.79);
        if(id==="cave"){
          path("#152345","M60 98L87 48L128 25L194 22L238 49L258 98Z");path("#080f29","M81 97L108 54L139 34L198 36L224 65L240 98Z");
          path("#365775","M111 29L121 53L131 28L142 44L151 26L171 27L183 59L197 16Z");path("#1c3753","M0 104L96 83L124 91L144 74L153 93L212 86L257 76L320 95V104Z");penguin(101,85,.68)
        }else{
          path(J,"M89 103V76A71 64 0 0 1 231 76V103Z");path("#0c142a","M103 102V76A57 53 0 0 1 217 76V102Z");path("#6998b8","M148 81V72A12 13 0 0 1 172 72V81Z");
          poly("#586787",92,104,148,76,172,76,228,104);line(Y,2.5,"M160 96V102M160 82V86M160 76V77");line(W,2,"M105 104L149 78M215 104L171 78");each(3,i=>e(160,32+i*10,10-i*2,2,Y))
        }
      }return
    }
    if(has("iceberg floe igloo")){
      water(50,"#54c9d2","#173d79");
      if(id==="iceberg"){
        poly("#268db7",79,49,117,44,225,49,231,59,204,91,170,95,148,86,110,91);poly("#4acee6",79,49,163,52,150,87,113,90);poly("#2ba5cb",163,52,224,48,182,76,170,95);
        poly(X,94,49,135,33,141,19,165,9,188,30,199,31,220,49);poly(L,165,9,188,30,199,31,220,49,183,50,170,33,152,50);seg(W,2,66,50,246,50)
      }else{
        path("#77cbf6","M34 71L80 60L191 58L271 69L255 85L154 95L60 90Z");path(X,"M34 71L80 57L197 55L271 69L238 79L123 81L57 78Z");
        if(id==="igloo"){
          path(grad(14,72,W,"#bbebfe"),"M104 69A51 51 0 0 1 206 69Z","#7caeda",2);line("#6badda",1.7,"M108 53H201M116 38H194M129 26H181M131 54V67M156 54V68M183 54V68M143 40V53M170 39V53M155 26V37M176 26V37");
          path(W,"M168 70A20 23 0 0 1 208 70Z",L);path(J,"M176 70A12 16 0 0 1 200 70Z");penguin(91,70,.65)
        }else {penguin(168,67,.76);line(L,1.4,"M88 58L113 68L105 71L131 80M201 76L182 69L194 63")}
      }return
    }
    if(id==="mountain"||id==="ridge"){
      mountain(91,88,1,"#689bcb","#3f64a1");mountain(242,86,.87);mountain(166,89,1.27,"#537eb5","#2b4680",X);
      pines(0,96,24,1.13);rect(0,88,320,11,0,"#153552");
      if(id==="ridge")line(Y,3.1,"M56 50L87 24L106 48L123 49L161 8L173 14L194 38L206 42L223 57L239 30L247 36L261 51");
      return
    }
    if(id==="valley"||id==="glacier"){
      const gl=id==="glacier";mountain(148,69,.76);mountain(54,104,1.66,gl?L:"#246f84",gl?"#588ece":"#195768",gl?X:0);mountain(275,104,1.59,gl?L:"#327986",gl?"#3869ac":"#144563",gl?X:0);
      path(gl?"#9edfff":"#96d668","M140 57L171 57Q216 62 178 76L268 104H52Q103 87 154 73Q181 65 140 57");
      path(gl?X:"#30bbd8",gl?"M137 56L171 56Q215 60 176 75L235 104H81Q132 83 159 74Q184 63 137 56":"M152 60Q200 65 157 78T169 104H125Q109 89 148 77T152 60");
      if(gl){line("#6099db",2,"M110 95L139 92L141 95L176 91M192 85L165 82L167 86L151 85M161 73L179 71");line("#81c9e9",3,"M121 103L148 94M185 102L171 95")}
      else {pines(0,103,6,1.04);pines(240,103,7,1.2)}return
    }
    if(id==="tundra"){hills(63,"#477e9c","#899465");path("#a2ad70","M0 71Q75 56 139 79T320 68V104H0Z");each(14,j=>e(7+j*23,75+j*j%28,4+j%5*5,2,j%2?X:"#677949"));return}
    hills(65);water(63,"#42d9d4","#28528c");pines(0,66,8,.79);pines(221,66,12,.83);
    if(id==="geyser"){e(160,81,69,13,"#b38c6e");e(160,78,56,8,T);path("#affcff","M136 80Q149 50 139 23L153 39L158 7L164 35L180 23L173 52L186 80Z");
      line(X,3,"M151 77Q165 1 126 19M158 78Q164 19 186 20M166 75Q154 6 170 5");each(12,j=>dot(119+j*7,15+j*j%34,j%3+1,W));puff(129,71,.67);puff(185,79,.83)}
    else{poly("#274664",0,80,98,104,0,104);poly("#214058",320,77,234,104,320,104);pine(29,94,1.6);pine(295,96,1.8)}return
  }
  // 小动物采用同一套眼睛和高光，耳、尾、花纹和嘴部按物种重绘。
  case "cat":case "kitten":case "dog":case "puppy":case "wolf":case "fox":case "raccoon":case "mouse":case "rabbit":case "hare":case "pig":case "cow":case "bull":case "sheep":case "lamb":case "goat":case "deer":case "fawn":case "reindeer":case "grizzly":case "monkey":case "leopard":case "cheetah":case "zebra":case "giraffe":case "hippopotamus":case "rhinoceros":case "walrus":case "kangaroo":case "antler":case "paw":{
    const cat=has("cat kitten"),dog=has("dog puppy"),deer=has("deer fawn reindeer antler"),horns=has("deer reindeer antler"),bunny=has("rabbit hare"),wool=has("sheep lamb"),big=has("rhinoceros hippopotamus"),hoof=has("bull cow goat"),spot=has("leopard cheetah"),tall=has("zebra giraffe"),mouse=id==="mouse",wal=id==="walrus";
    const col=cat?"#ffb453":dog?H:bunny?W:wool?"#675063":big?"#9fa5cc":spot?"#ffbe46":({wolf:"#8094ac",fox:"#fa7238",raccoon:"#9faec5",pig:"#ff9dae",cow:W,bull:"#b57757",goat:W,grizzly:"#aa694b",reindeer:"#a37555",mouse:"#a7b4d2",giraffe:"#ffbd51",zebra:W,walrus:"#c78d7c"})[id]||"#e6a167";
    setPiece(col,160,66);
    if(id==="paw"){
      at(160,51,1,()=>{path("#ffce9a","M-29 3C-57 -37 -24 -47 -18 -27C-9 -55 10 -51 15 -29C29 -46 52 -24 31 4Q47 43 0 43Q-43 42 -29 3",I,3);
        for(let [x,y] of [[-25,-13],[0,-26],[24,-14]])e(x,y,8,10,P);
        path(P,"M-17 11Q0 -13 17 11C36 34 8 32 0 27C-8 32 -36 34 -17 11")},-.22);return
    }
    let cy=horns||bunny||id==="kangaroo"?62:id==="giraffe"?45:52;
    at(160,cy,has("lamb puppy kitten fawn")?.8:1,()=>{
      if(id==="giraffe"){
        rect(-16,5,32,45,9,col,I,3);dot(-8,33,6,A);dot(9,42,5,A);
        both(d=>{seg(A,6,d*12,-18,d*15,-30);dot(d*15,-31,4.6,K)})
      }
      function outer(){
        if(wool){each(16,j=>dot(34*cos(j*TAU/16),28*sin(j*TAU/16),12,W,I,3));e(0,0,42,36,W)}
        if(horns)both(d=>at(0,0,d,()=>{
          let k=id==="antler"?Y:"#c67d46";
          line(I,9,"M15 -19Q50 -30 49 -50M32 -27L29 -45M46 -37L61 -43");line(k,5.8,"M15 -19Q50 -30 49 -50M32 -27L29 -45M46 -37L61 -43");
        },0,1));
        both(d=>at(0,0,d,()=>{
          if(dog){path(A,"M16 -25C42 -37 60 -2 48 17Q26 36 21 -1Z",I,3);path(K,"M36 -12Q49 -4 44 12L34 18Z")}
          else if(bunny||id==="kangaroo"){
            const a=id==="hare"?.43:.16;
            at(15,-11,1,()=>{e(0,-20,11,26,col,I,3);e(0,-21,5,19,P);if(id==="hare")path(J,"M-9 -30Q0 -58 9 -30Q0 -39 -9 -30")},a)}
          else if(hoof||deer||wool||big||tall){
            if(hoof)path(id==="goat"?A:Y,"M14 -21Q36 -22 39 -43Q47 -14 26 -7Z",I,3);
            at(29,-14,tall||big?.78:1,()=>{e(7,0,15,9,col,I,2.7);e(9,0,8,4,wool?H:P)},tall||big?-.74:deer?-.4:.25)
          }
          else if(cat||has("wolf fox raccoon pig")){
            path(col,"M9 -19Q33 -46 36 -37Q39 -21 33 -6Z",I,3);
            if(id==="fox"||id==="wolf")path(J,"M22 -29Q36 -45 36 -34L36 -22Z");
            poly("#ed7f8c",19,-20,31,-30,30,-12)
          }else if(!wal){
            dot(27,-20,mouse||id==="monkey"?19:13,col,I,3);dot(27,-20,mouse||id==="monkey"?13:7,spot?K:id==="monkey"?H:"#ec8a82")
          }
        },0,1))
      }
      outer();
      const r=big||wal?43:mouse?29:wool?28:tall?27:36;
      e(0,2,r,wool?27:31,col,I,3);
      if(wool){each(5,j=>dot((j-2)*10,-25+Math.abs(2-j)*2,8,W));e(0,10,16,11,"#a77872")}
      if(id==="cow"){path(J,"M-35 2Q-31 -24 -4 -28Q2 -21 -10 -18Q-6 5 -35 2");dot(25,7,8,J)}
      if(id==="pig"){e(0,11,18,12,"#fa657f","#e65773",1.4);both(d=>e(d*7,10,2.8,4.1,K))}
      if(spot)each(8,j=>{let t=3.48+2.46*j/7;dot(27*cos(t),22*sin(t),3.2,K);if(id==="leopard")dot(27*cos(t),22*sin(t),1.25,Y)});
      if(cat){both(d=>line(A,4,"M"+(d*11)+" -25l"+(d*-2)+" 7"));line(A,5,"M0 -27V-17")}
      if(has("wolf fox")){
        path(W,"M-34 2Q-27 21 0 32Q27 21 34 2Q17 1 0 16Q-17 1 -34 2");
        if(id==="wolf")poly(J,-17,-23,0,-10,17,-23,0,-27)
      }
      if(id==="raccoon"){path(I,"M-34 3Q-24 -20 0 -6Q24 -20 34 3Q25 20 0 9Q-25 20 -34 3");e(0,14,13,9,W)}
      if(id==="monkey"){path(H,"M0 -11C-25 -32 -42 2 -17 19Q0 34 17 19C42 2 25 -32 0 -11")}
      if(id==="zebra"){each(3,j=>poly(I,j*12-16,-24,j*12-8,-24,j*8-8,-9));both(d=>at(0,0,d,()=>{poly(I,25,-10,17,-6,25,-3);poly(I,26,1,16,6,26,10)},0,1))}
      if(id==="giraffe"){each(3,j=>dot(j*14-14,-16+(j%2)*3,5,A));both(d=>dot(d*22,4,4,A))}
      if(deer)both(d=>{each(3,j=>dot(d*(23-j*5),-12-j%2*6,2,W));e(d*6,17,11,9,H)});
      if(dog||cat||bunny||mouse||spot||has("grizzly monkey goat"))both(d=>e(d*6,13,11,9,cat||dog||spot?W:H));
      if(dog){path(R,"M-6 13V22Q0 32 6 22V13Z",I,1.4);line(A,1.4,"M0 17V21")}
      if(wal){both(d=>{path(W,"M"+d*9+" 12l"+d*10+" -1q0 23 "+d*2+" 31q"+d*-10+" -4 "+d*-12+" -30",I,2);e(d*11,11,16,11,H);each(4,j=>dot(d*(8+j*4),9+(j%2)*5,1.2,K))})}
      if(big||tall||has("cow bull")){e(0,15,big?38:tall?23:28,big?18:16,id==="zebra"?J:big?"#b6acda":id==="giraffe"?H:"#ffb7ab",I,2);
        both(d=>e(d*(big?20:10),12,3.1,3.4,id==="zebra"?W:K));
        if(id==="rhinoceros")path(W,"M-8 10Q-4 4 2 -19L8 10Q0 16 -8 10Z",I,2);
        if(id==="hippopotamus")both(d=>rect(12*d-3,25,7,8,2,W,I,1.5));
        if(id==="bull")e(0,20,10,7,0,Y,3)
      }
      const eyeX=big?24:mouse||tall?12:15,eyeY=big?-10:tall?-6:has("cow pig bull")?-6:-2;
      both(d=>{if(id==="raccoon"||id==="cow")dot(d*eyeX,eyeY,6,W);eye(d*eyeX,eyeY,4);if(!big)e(d*(eyeX+6),eyeY+6,4,1.9,"#ff758a9b")});
      if(!big&&!tall&&!has("pig cow bull")){
        if(!wal)line(I,1.7,"M0 11Q-2 18 -7 15M0 11Q2 18 7 15");
        e(0,9,mouse?4:5.5,3.6,bunny||mouse?R:I);
      }
      if(id==="goat")poly(W,-8,26,8,26,3,39,-2,35,-4,39);
      if(bunny)rect(-3,16,6,5,1,W,I,1.1);
      if(cat||mouse||spot||wal)both(d=>at(0,0,d,()=>line(wal?W:"#bd9b88",1.65,"M22 10L42 7M22 14L43 16M21 17L38 23"),0,1));
      if(id==="cheetah")both(d=>seg(K,2.6,d*12,0,d*18,11,d*17,17));
      if(id==="reindeer"){snow(-74,-28,8,L);snow(69,8,6,X);line(R,5,"M-17 26Q0 35 17 26")}
      if(id==="kangaroo")at(45,13,.62,()=>{both(d=>e(9*d,-15,6,13,col,I,2,d*.32));dot(0,0,17,col,I,2);both(d=>eye(d*6,-1,2.5));dot(0,5,3,I);path(H,"M-22 7Q0 17 22 7L15 23Q0 31 -15 23Z",A,2)});
      if(id==="puppy")at(46,22,.67,()=>{dot(-6,-3,6,W);dot(-6,4,6,W);rect(-5,-4,31,9,3,W);dot(25,-3,6,W);dot(25,4,6,W)},-.5);
      if(id==="kitten"){dot(46,23,13,P,I,2);line("#ffe1ef",1.6,"M37 15L53 31M41 12L57 28M56 16Q49 26 36 28M55 32Q62 42 71 39")}
    });return
  }
  case "penguin":case "puffin":case "hummingbird":case "owl":case "chick":case "hen":case "rooster":case "duck":case "drake":case "goose":case "gosling":case "bird":case "canary":case "parrot":case "eagle":case "gull":case "sparrow":case "robin":case "kinglet":case "woodpecker":case "songbird":case "beak":case "wing":{
    const ow=id==="owl",hen=has("hen rooster"),duck=has("duck drake goose gosling"),perch=has("hummingbird owl sparrow robin kinglet woodpecker songbird parrot bird canary eagle"),humm=id==="hummingbird",goose=id==="goose",wood=id==="woodpecker",par=id==="parrot";
    if(id==="penguin"){
      setPiece(T);e(155,91,65,7,L);e(155,88,65,6,X);penguin(160,85,2.2);snow(97,32,11,L);snow(219,66,7,X);return
    }
    if(id==="beak"){
      setPiece(Y);at(156,53,1.08,()=>{e(-21,0,39,35,Y,I,3);e(-38,-13,8,13,O);path(O,"M8 -6Q39 -9 55 7L8 20Z",I,3);seg(K,2,17,6,52,7);dot(22,-1,2,K);eye(-6,-8,5);glint(48,-5,7,W)});return
    }
    if(id==="wing"){
      setPiece(X);at(160,52,1,()=>{path(grad(-36,36,X,"#87c7ff"),"M-53 22Q-53 -6 -22 -11Q28 -15 63 -40Q57 -18 32 -9L56 -12Q48 5 19 6L39 8Q31 22 5 21Q10 29 -10 32Q-34 40 -53 22",I,3);
      line("#6191d3",3,"M-43 20Q-24 32 -6 13L-15 11Q8 12 18 -3L11 -4Q30 -9 33 -14")});return
    }
    if(id==="gull"){sky(0);puff(54,28,.8);water(76);path(W,"M26 17Q96 0 158 46Q216 14 294 24Q210 35 164 63L149 59Q77 27 26 17",J,2);
      path("#b4cbdc","M26 17Q66 8 115 26L60 17ZM233 25L294 24L239 34Z");e(156,49,15,17,W,J,2);both(d=>eye(156+6*d,46,2.6));poly(Y,149,51,163,51,156,59);return}
    if(duck){glow(156,58,88,"#4adbf840");e(157,84,84,10,"#2b77a7");e(160,81,63,7,"#72d8ec");ripples(82,8,X,96,135,10)}
    else setPiece(humm?G:Y);
    const body=has("drake")?"#aba7b5":has("owl sparrow robin")?"#a16a50":has("puffin woodpecker eagle")?J:par||hen?R:humm?M:has("bird songbird kinglet")?B:id==="goose"?W:Y;
    if(duck){
      at(157,56,1,()=>{
        path(body,"M-33 -10Q-9 -18 21 -10Q49 -7 57 -19C55 11 39 27 5 27Q-40 29 -40 4Z",I,2.4);
        if(goose){line(I,21,"M-18 -2Q-21 -29 -32 -28");line(W,16,"M-18 1Q-21 -29 -32 -28")}
        e(-32,goose?-29:-14,goose?15:21,goose?14:21,id==="drake"?"#199565":body,I,2.5);
        eye(-39,goose?-31:-17,3.7);path(O,goose?"M-45 -31L-63 -25Q-66 -19 -43 -22Z":"M-49 -13L-67 -10Q-71 -1 -48 -3Z",I,2);
        e(15,4,23,12,id==="drake"?D:goose?"#bdd9ec":O,0,0,-.3);if(id==="drake")line(W,4,"M-41 6Q-21 12 -12 -5");
        if(id==="gosling")line(O,2.3,"M-40 -35Q-34 -42 -27 -33M-33 -34L-27 -42")
      },0,id==="gosling"?.83:1);return
    }
    if(perch&&!humm){line(K,8,"M86 91Q149 88 225 91L246 83");line(A,4,"M86 88Q149 85 225 88L245 81");sprig(232,87,.56,3.5,G);sprig(100,89,.54,.48,M)}
    if(humm||wood){
      at(157,50,1,()=>{
        if(humm){path(T,"M-14 4Q-57 -2 -57 -38Q-19 -31 0 -2Z",I,2);path("#95fff3","M-17 -2Q-48 0 -67 -17Q-45 -20 -12 -11Z",I,2);poly(J,-8,12,-48,32,-42,14)}
        else{rect(-32,-47,16,98,3,A,K,2);line(H,2,"M-27 -40L-25 -15M-21 8V29M-24 35V42");poly(J,6,19,34,39,25,14)}
        e(4,8,25,15,body,I,2,wood?.83:-.63);e(9,12,16,7,humm?T:W,0,0,wood?.72:-.7);
        if(wood){dot(-2,-12,17,W,I,2);path(R,"M-16 -20Q-9 -38 21 -32L7 -21Z");poly(O,-18,-17,-30,-12,-16,-8);eye(-9,-14,3.4);line(I,3,"M-1 -9L12 -5")}
        else{dot(24,-9,13,G,I,1.7);poly(O,34,-10,69,-19,36,-6);eye(27,-12);each(5,j=>at(76,-18,1,()=>e(0,10,5,8,P),j*TAU/5));dot(76,-18,6,Y);line(M,3,"M87 -8Q90 15 85 31")}
      });return
    }
    at(160,53,1,()=>{
      both(d=>{seg(O,3,d*9,19,d*9,33,d*15,35);seg(O,2,d*8,33,d*4,35)});
      if(par||hen){e(26,12,12,25,par?B:M,I,2,1);if(id==="rooster")line(M,9,"M21 18Q52 -26 63 8M19 17Q43 -12 56 -3")}
      if(ow){poly(A,-26,-17,-32,-39,-4,-24);poly(A,26,-17,32,-39,4,-24)}
      if(hen)each(3,j=>e(j*8-15,-33-j%2*4,6,8,R,I,1.4));
      e(0,0,31,33,body,I,2.6);e(-2,12,21,18,id==="robin"?O:hen||par?Y:W);
      both(d=>e(d*25,9,8,16,ow?K:par?B:hen?A:id==="chick"?O:body,I,1.7,-d*.38));
      if(id==="hen"){each(3,j=>{e(41+j*10,27+(j%2)*3,6,9,W,I,1.5)})}
      if(id==="kinglet")e(0,-30,12,5,Y);
      if(id==="sparrow"){path(K,"M-28 -13Q-17 -37 12 -30Q26 -28 29 -10Q6 -25 -28 -13");both(d=>line(J,2.4,"M"+d*14+" -8l"+d*10+" -3"))}
      if(ow||has("puffin eagle")){both(d=>e(d*11,-8,14,15,W));if(ow){both(d=>{dot(d*11,-8,9,Y);eye(d*11,-8,6)});each(3,j=>line(A,2.2,"M"+(j*11-14)+" 13q3 5 6 0"))}}
      if(!ow)both(d=>eye(d*11,-8,3.8));
      if(hen){e(-4,4,5,9,R);e(4,5,5,9,R)}
      if(id==="puffin"){path(O,"M-11 -1Q0 -10 11 -1L0 11Z",I,2);poly(R,-7,3,7,3,0,11);line(Y,2,"M-5 -3V4M5 -3V4")}
      else if(par||id==="eagle")path(id==="eagle"?Y:K,"M-9 -3Q4 -8 9 -1Q10 9 -3 12Q-1 7 -9 -3Z",I,1.8);
      else poly(O,-7,-1,7,-1,0,7);
      if(id==="songbird")both(d=>at(43*d,-21,1,()=>line(X,1.8,"M0 5Q4 0 0 -5M4 8Q12 0 4 -8"),0,1))
    });return
  }
  // 乐器与学习工具。尽量让手的操作位置、琴键和共鸣箱都看得清。
  case "piano":case "accordion":case "guitar":case "harp":case "drum":case "flute":case "violin":case "trumpet":case "cello":case "tambourine":case "horn":case "bassoon":case "baton":case "bugle":case "microphone":case "bell":case "keyboard":case "key":case "synthesizer":{
    setPiece(id==="key"?T:Y,160,84);
    function keys(x,y,w,h,n){at(x,y,1,()=>{
      rect(-2,-2,w+4,h+4,2,I);each(n,j=>rect(j*w/n,0,w/n-.65,h,1,W));
      each(n-1,j=>{if(![2,6].includes(j%7))rect((j+.72)*w/n,0,w/n*.55,h*.57,.6,J)})
    })}
    function brass(d,w=7){line(I,w+4,d);line(O,w,d);line(Y,w*.64,d)}
    if(id==="accordion"){
      at(160,53,1,()=>{rect(-70,-30,140,60,4,K,I,3);
        each(11,j=>{let x=-41+j*7;poly("#54204c",x,-27,x+4,-31,x+7,28,x,31);seg(R,2.4,x+4,-29,x+4,29)});
        both(d=>rect(d*56-16,-34,32,68,5,grad(-34,34,"#ffa669",R,"#a6304f"),I,2.5));
        at(67,-29,1,()=>keys(0,0,58,20,14),Math.PI/2);
        each(12,j=>dot(-61+(j%2)*9,-22+Math.floor(j/2)*9+j%2*4,2.5,W,I,1));line(W,1.4,"M-66 -28H-47M-66 28H-47")
      },-.07);return
    }
    if(id==="piano"){
      both(d=>{rect(160+50*d-4,66,8,25,2,J,I,2);rect(160+50*d-5,86,10,5,2,Y)});
      rect(96,12,128,57,4,grad(12,67,"#6f578a","#352858"),I,3);rect(91,10,138,8,3,J,I);rect(92,61,136,14,3,J,I);
      keys(98,48,124,19,22);line(Y,1.8,"M104 21H216M104 42H216");glint(160,31,8,Y);
      rect(145,73,30,13,2,I);each(3,i=>rect(149+i*9,81,5,8,1,Y));return
    }
    if(id==="synthesizer"){
      rect(67,20,186,64,6,grad(20,84,"#57709f","#1e2e52"),I,3);keys(77,47,167,32,23);
      rect(117,26,45,15,2,I);line(T,1.3,"M122 35H127L130 29L134 38L138 33L142 35H156");
      each(4,j=>dot(81+j*9,33,3,j%2?O:T,I,1));each(8,j=>{seg(I,2,173+j*9,27,173+j*9,41);rect(170+j*9,j%2?28:35,6,4,1,j%3?P:Y)});return
    }
    if(id==="keyboard"||id==="key"){
      if(id==="keyboard"){rect(59,17,202,69,7,L,I,3);rect(60,15,200,66,5,W,I,2);each(4,j=>each(12,i=>{rect(66+i*15.8,21+j*11.5,13.1,9,1.7,j===0?J:i+j===7?M:"#768eb2")}));rect(110,67,93,10,3,J);both(d=>rect(156+d*70-16,67,34,10,3,"#768eb2"))}
      else{each(5,j=>{const k=j===2;let x=55+j*43,y=k?36:57;rect(x,y,38,30,6,k?"#14a69f":"#344565",I,2);rect(x,y-4,38,24,5,k?T:"#95aecb",I,2);if(k){rect(x+5,y-2,28,18,4,"#91ffef");seg(Y,3,x+19,9,x+19,20);both(d=>seg(Y,3,x+19+10*d,11,x+19+5*d,22))}})}
      return
    }
    if(has("guitar violin cello")){
      const guitar=id==="guitar",big=id==="cello";
      at(guitar?140:155,big?50:51,guitar?1:big?1.04:.81,()=>{
        if(big)seg(L,2,-67,0,-40,0);
        path(grad(-33,32,Y,O,A),guitar?"M24 -8C28 -34 4 -29 -3 -23C-11 -17 -17 -30 -34 -28C-71 -27 -69 29 -34 29C-14 30 -11 17 -3 23C12 31 28 24 24 8Z":"M16 -7C16 -21 4 -20 -4 -17Q-9 -9 -18 -18C-40 -33 -52 -12 -49 1C-52 17 -33 30 -18 18Q-10 11 -4 17C9 22 16 18 16 7Z",I,2.6);
        if(guitar){dot(-3,0,12,K,Y,2);dot(-3,0,9,I)}
        else both(d=>at(-21,d*10,1,()=>line(K,2,"M-4 -1C-6 4 5 -3 4 1"),0,d));
        rect(7,-5,guitar?64:39,10,2,J,I,1.4);rect(-35,-10,5,20,1,K);
        let x=guitar?69:45;rect(x,-7,16,14,3,A,I);if(guitar)each(9,j=>seg("#f0bf8a",1,15+6*j,-4,15+6*j,4));
        each(guitar?6:4,j=>{const d=j%2?1:-1;dot(x+3+5*Math.floor(j/2),d*8,1.8,Y)});
        each(guitar?6:4,j=>seg(W,.55,-32,j*(guitar?1.4:2)-3,x,j*(guitar?1.4:2)-3));
      },big?-.72:guitar?-.37:-.51);
      if(!guitar)at(196,55,.85,()=>{line(H,3,"M-46 -6Q15 -9 50 -5");line(W,1.2,"M-45 -1L49 0");rect(-47,-7,10,8,1,J)},big?.88:.72);return
    }
    if(id==="harp"){
      at(161,54,1,()=>{
        each(11,j=>seg(j%3?X:R,1.35,-33+6.3*j,-31+j*1.3,-33+6.3*j,31-j*4.2));
        brass("M-36 32V-33C-4 -48 4 -12 38 -25L-26 34Z",8);
        seg(H,5,-44,35,-19,35);dot(-36,-34,6,Y);dot(36,-24,5,O)
      });return
    }
    if(id==="drum"){
      rect(108,46,104,35,5,grad(46,86,"#fc806d","#bb3158"),I,2);
      e(160,79,52,11,R,I,2);e(160,78,52,9,O);rect(108,48,104,29,0,R);
      each(6,j=>seg(Y,2.3,109+j*17,50,117+j*17,78+sin((j+.5)*.5)*7,126+j*17,50));
      e(160,46,53,13,Y,I,2);e(160,44,50,11,W,I,1.6);
      both(d=>{seg(A,5,160+d*66,12,160+d*11,38);seg(H,2.8,160+d*66,11,160+d*11,37);dot(160+d*11,38,5.3,H,I,1.7)});return
    }
    if(id==="flute"||id==="bassoon"){
      if(id==="flute")at(160,52,1,()=>{
        rect(-99,-7,198,15,4,grad(-8,8,"#6a98c1",X,"#6690b1"),I,2.5);
        e(-77,-4,10,6,W,J,1.4);e(-77,-4,6,3,I);line(J,2,"M-47 -7V7M62 -7V7M-94 -6V6M94 -6V6");seg(J,2,-38,-8,85,-8);
        each(9,j=>{let x=-32+j*13;seg(J,2,x,-9,x,-5);dot(x,-1,5,L,J,1);dot(x,-2,2.3,J)})
      },-.28);else at(152,51,1,()=>{
        path(grad(-17,13,K,O,A),"M-76 -11H75V1H-60V6H24V15H-80Q-89 4 -76 -11",I,2.3);rect(63,-14,18,18,2,W,I);
        line(X,2.3,"M22 11Q46 11 40 23T64 27");seg(Y,4,62,27,78,25);
        each(10,j=>dot(-58+j*10,-7,2.3,X));each(5,j=>dot(-46+j*12,9,2.3,L));line(X,2,"M-51 -10V14M45 -10V-1")
      },-.44);return
    }
    if(has("trumpet bugle horn")){
      at(152,54,1,()=>{
        if(id==="horn"){e(-21,2,34,29,0,O,10);e(-21,2,23,18,0,Y,6);brass("M-51 -10Q-49 -26 -75 -24M-10 18Q10 19 17 0L43 -7",6)}
        else {brass("M-76 -9H22Q40 -7 33 12Q28 23 -41 20Q-60 20 -57 3Q-55 -4 -46 -2H58",7);
          if(id==="trumpet")each(3,j=>{let x=-25+j*13;rect(x,-15,8,40,3,Y,K,1.4);seg(L,2.5,x+4,-21,x+4,-15);rect(x-1,-24,10,4,1,W,I,1)})}
        rect(-81,id==="horn"?-29:-15,9,12,3,W,J,1.4);path(grad(-28,22,O,Y,O),"M37 -11Q63 -14 74 -29V21Q55 3 37 0Z",K,1.7);e(74,-4,9,26,K,Y,4);e(73,-4,5,19,"#c36b36");
        line(X,2,"M91 -11Q96 -4 91 4M98 -15Q106 -4 98 8")
      },-.13);return
    }
    if(id==="tambourine"){
      at(160,51,1,()=>{e(0,4,46,36,O,I,3);e(0,0,46,36,R,I,2);e(0,0,36,27,"#ffeac1",Y,2.5);
      each(10,j=>{const a=j*TAU/10;at(41*cos(a),32*sin(a),1,()=>{e(0,1,5,8,L,J,1);seg(W,1.7,-2,-3,-2,3)},a)})},-.2);return
    }
    if(id==="baton"){at(159,52,1,()=>{poly(W,-60,-2,86,0,-60,3);rect(-82,-5,38,11,5,A,I,2);rect(-48,-4,5,9,1,Y);glint(86,0,6)},-.43);
      line("#90e9f4a0",1.4,"M218 15Q276 22 228 56M227 13Q293 26 242 60");return}
    if(id==="microphone"){at(160,53,1,()=>{
      line(T,2,"M-3 34Q6 48 37 25T73 8");
      path(B,"M-14 -7H14L8 35H-8Z",I,3);rect(-11,25,22,8,2,J,I,1.4);rect(-3,6,6,11,3,I);dot(0,9,1.8,T);
      dot(0,-19,21,L,I,3);each(6,j=>{const x=j*6-15,y=Math.sqrt(19*19-x*x);seg(J,1,x,-19-y,x,-19+y);seg(J,1,-y,-19+x,y,-19+x)});rect(-22,-21,44,4,2,J)
    },.6);return}
    at(160,53,1,()=>{dot(0,-33,7,0,O,4);dot(0,27,9,O,I,2.5);path(grad(-30,26,W,Y,O),"M-37 23Q-27 14 -27 -2Q-27 -31 0 -31Q27 -31 27 -2Q27 14 37 23Z",I,3);rect(-39,20,78,7,3,Y,I,2);shine(-17,-15,.31);both(d=>at(d*40,0,d,()=>line(T,2,"M0 -12Q7 0 1 13M9 -17Q18 0 10 16"),0,1))},.16);return
  }
  // 潮池与水下观察。区分鱼类的鳍、须、体型，并保留无脊椎动物的附肢特征。
  case "fish":case "goldfish":case "shark":case "swordfish":case "sailfish":case "tuna":case "eel":case "whale":case "beluga":case "dolphin":case "octopus":case "squid":case "jellyfish":case "starfish":case "crab":case "lobster":case "shrimp":case "turtle":case "urchin":case "clam":case "seashell":case "pearl":case "seaweed":case "coral":case "seabed":{
    const fish=has("fish goldfish tuna shark sailfish swordfish"),whale=has("whale beluga"),dolph=id==="dolphin",shell=has("clam seashell pearl"),crab=id==="crab",squid=id==="squid";
    rect(0,0,320,104,0,grad(0,104,"#227b99","#185381","#0d264e"));
    each(4,j=>poly("#a6faff15",18+j*81,0,55+j*81,0,j*81,104,j*81-15,104));
    each(15,j=>{const x=9+(j*37)%290;if(Math.abs(x-160)<62)return;let r=1.6+j%4;dot(x,8+(j*j*7%82),r,"#a7ffff19","#a1f6fe98",1);dot(x-.32*r,7+(j*j*7%82),r*.2,W)});
    function weed(x,y,z){at(x,y,z,()=>{line("#198b73",6,"M0 0Q6 -21 0 -45T5 -79");each(6,j=>{let d=j%2?-1:1;at(2,-7-j*10,d,()=>path(j%3===0?G:T,"M0 0Q0 -17 23 -18Q21 -4 0 0"),0,1)})})}
    function reef(x,y,z){at(x,y,z,()=>{line("#ee5969",10,"M0 0V-51M0 -13Q-34 -17 -32 -41M0 -18Q30 -20 28 -50M0 -29Q-16 -34 -13 -56M-28 -27L-43 -31M23 -29L40 -34M13 -22L14 -37");line("#ff9386",5,"M-1 -26V-52M-14 -36L-13 -58M25 -36L28 -51M-32 -36V-42");each(6,j=>dot([0,14,-14,28,-32,40][j],[-52,-37,-56,-50,-41,-34][j],3,H))})}
    path("#0e4762","M0 77Q76 104 135 88Q227 112 320 75V104H0Z");weed(25,96,.59);weed(46,95,.34);weed(299,88,.51);
    if(id==="seabed"){reef(77,94,.76);weed(246,92,.76);path("#cba570","M0 93Q108 78 196 80T320 95V104H0Z");each(19,j=>e(7+j*17,90+j*7%14,j%4+2,1.8,j%2?W:A));penguin(184,83,.65);return}
    if(id==="seaweed"){weed(136,92,.68);weed(164,96,1.05);weed(192,93,.79);e(161,93,58,5,"#3a766f");return}
    if(id==="coral"){reef(134,91,.74);reef(192,96,.82);reef(162,91,1.24);e(165,96,65,6,"#7388b1");return}
    if(whale||dolph){
      at(154,59,1,()=>{
        let blue=id==="beluga"?X:id==="whale"?"#5a9df6":"#80cce4";
        if(dolph)path(blue,"M-47 -10Q-15 -25 7 -35Q2 -26 3 -18Q40 -14 61 7L75 3L72 11L79 23L55 14Q28 1 2 7Q-27 18 -51 4Q-82 7 -72 -2Z",I,2.2);
        else{path(blue,"M-61 12Q-71 -37 -20 -31C17 -31 26 7 58 -6Q50 -27 83 -31L76 -14L91 -11Q74 0 65 0Q26 34 -29 28Q-53 28 -61 12",I,2.3);
          if(id==="whale"){path(X,"M-61 9Q-29 27 48 9Q8 34 -36 26Q-55 24 -61 9");line(T,3,"M-25 -36Q-27 -48 -41 -45M-22 -35Q-21 -51 -12 -49M-18 -35Q-10 -44 -2 -41")}
          else {path(X,"M-60 -8Q-80 -12 -78 1L-59 6");line(L,2,"M-76 0Q-60 7 -52 5")}
        }
        eye(-38,dolph?-4:-1,3.8);e(-32,dolph?3:7,5,2.5,P);e(3,dolph?9:17,16,6,blue,I,1.8,.61)
      });return
    }
    if(fish){
      const gold=id==="goldfish",shark=id==="shark",sail=id==="sailfish",sword=id==="swordfish",tuna=id==="tuna";
      const f=gold?O:shark?"#729abb":tuna?"#669ac8":sail||sword?"#4bc6e1":Y;
      at(sail||sword?180:156,55,1,()=>{
        if(gold)path("#ff8549","M16 0C31 -10 52 -46 72 -24Q53 -14 56 3Q59 17 75 24Q34 32 16 0Z",I,2);
        else path(f,"M20 0Q43 -6 61 -24L55 -2L65 23Q41 11 20 3Z",I,2.2);
        if(shark||sword)poly(f,-28,-9,-2,-39,9,-10);else if(sail){path(B,"M-32 -11Q-29 -58 -4 -42L31 -6Z",J,2);each(6,j=>seg(L,1,-27+j*4,-31-Math.sin(j*.8)*10,-16+j*6,-9))}
        else path(gold?O:f,"M-21 -12Q-14 -31 13 -31L19 -7Z",I,2);
        const sy=gold?1.16:shark||tuna||sail||sword?.72:1;
        at(0,0,1,()=>{
          path(grad(-23,19,f,f,gold?"#ffdd6a":X),"M-58 0Q-37 -43 22 -11L45 0Q-16 41 -58 0",I,2);
          if(sword||sail)poly(L,-97,-2,-47,-5,-46,2);
          if(shark){line(J,2,"M-54 4L-27 8M-21 -7L-24 5M-16 -7L-19 5M-11 -7L-14 5");each(4,j=>poly(X,-45+j*4,6,-42+j*4,6,-43+j*4,12))}
          if(gold||id==="fish"){line(A,2,"M-21 -14Q-11 0 -21 13");each(3,j=>e(-6+10*j,-6+j%2*3,3,5,W))}
          if(tuna){line(J,3,"M-26 -13Q12 -11 35 0");each(5,j=>poly(Y,13+j*6,-10+j*2,19+j*6,-15+j*2,18+j*6,-8+j*2))}
          eye(-36,-4,3.7/sy);
        },0,sy);
        path(f,"M-5 1L16 19L18 3",J,1.4)
      });return
    }
    if(id==="eel"){
      line(I,23,"M88 53Q112 22 157 53Q193 85 229 39");line("#55c992",19,"M88 53Q112 22 157 53Q193 85 229 39");
      path("#55c992","M215 39Q234 35 249 29Q241 45 227 49Z");e(94,50,19,13,T,I,2,-.31);eye(86,49);line(I,1.4,"M77 55Q85 60 91 55");each(10,j=>dot(121+j*10,47+19*sin(j*.44-.8),2.6,G));return
    }
    if(id==="turtle"){
      both(d=>{e(158+d*23,36,10,24,"#41ce96",I,2,d*.72);e(158+d*22,70,11,23,M,I,2,d*-.7)});
      e(206,52,17,14,"#69e297",I,2);eye(211,49);poly(M,109,51,130,47,127,57);
      e(158,52,39,31,M,I,3);each(6,j=>at(158,52,1,()=>seg("#b7ea7a",2.5,14,0,29,0),j*TAU/6));poly("#b9e071",138,52,148,35,168,35,178,52,168,69,148,69);return
    }
    if(shell){
      const open=id!=="seashell";at(160,open?56:51,1,()=>{
        each(9,j=>at(0,open?14:30,1,()=>e(0,-31,11,31,j%2?"#ffb2a1":"#ffd19e",A,1.4),(j-4)*.25));
        if(open){e(0,15,55,17,W,K,2);e(0,13,47,11,P);if(id==="pearl"){glow(0,-1,39,"#fff3c0b3");dot(0,-3,20,gradient(c.createRadialGradient(-7,-12,0,0,-3,20),["#fff",W,"#acbbf3"]),"#fff1ec",2);glint(-9,-15,9,W)}}
        else rect(-12,20,24,11,5,H,A,2)
      });return
    }
    if(id==="starfish"){
      at(160,54,1,()=>{path(O,"M-11 -11Q0 -68 11 -11Q79 -14 18 9Q36 66 0 20Q-42 61 -18 8Q-72 -16 -11 -11",I,2.4);
        each(5,j=>at(0,0,1,()=>{dot(0,-24,2,Y);dot(0,-16,3,Y)},j*TAU/5));face(0,0,6,2.6)},.17);return
    }
    if(id==="urchin"){each(41,j=>at(160,54,1,()=>seg(j%3?V:"#e481ed",2.8,0,0,0,34+(j*7%12)),j*TAU/41));dot(160,54,25,D,I,2);each(13,j=>dot(160+20*cos(j*TAU/13),54+20*sin(j*TAU/13),2,V));return}
    if(id==="octopus"||squid||id==="jellyfish"){
      const jelly=id==="jellyfish",f=squid?H:jelly?"#8be9fe":P;
      if(jelly)glow(160,46,65,"#bb7bff8c");
      each(squid?10:8,j=>{const d=j<(squid?5:4)?-1:1,k=j%(squid?5:4);
        at(160,0,d,()=>{const x=k*(squid?4.2:6)+2,xx=6+k*(squid?13:16),y=squid&&k===4?96:squid?70+k*2:77+k*4,z="M"+x+" 48Q"+(x-2)+" "+(y-15)+" "+xx+" "+y+"q6 4 6 -8";
          if(!jelly)line(I,squid?6:9,z);line(jelly?j%2?V:X:f,jelly?2.7:squid?4:6.5,z)
        },0,1)});
      if(squid){poly(O,135,31,160,8,185,31);path(f,"M160 6Q189 28 178 57Q161 62 142 57Q132 27 160 6Z",I,2)}
      else if(jelly){path(grad(12,60,"#b7edff","#bba6ffd8"),"M121 54C119 -3 201 -3 199 54Q190 67 181 54Q171 66 161 55Q151 66 140 54Q131 66 121 54",X,2);shine(139,32,.61)}
      else{e(160,38,34,29,f,I,2);shine(139,24,.71)}
      face(160,42,squid?9:13,3.7);return
    }
    if(id==="shrimp"){
      at(159,52,1,()=>{path(H,"M-39 -4C-29 -42 45 -43 48 -2Q49 31 3 32L-8 21Q35 12 21 -1Q9 -13 -39 -4",I,2);
        path(R,"M-35 2L-64 -12L-23 -27Q-8 -16 -6 2Z",I,2);eye(-37,-13);
        each(5,j=>line(A,1.3,"M"+(-29+j*9)+" 1l-4 10"));
        line(W,1.4,"M-49 -11Q-86 -4 -69 8M-52 -12Q-79 -31 -81 -4M17 -30L13 -6M36 -19L22 -7M47 0L25 1M35 21L23 11M18 28L11 17");
        poly(R,-10,16,8,25,-6,38,-28,35,-20,22)
      },-.1);return
    }
    both(d=>at(160,54,d,()=>{
      each(4,j=>line(R,4,"M"+(crab?26:13)+" "+(j*7-4)+"l"+(25-j*4)+" 3l7 12"));
      line(R,8,"M20 5L45 -11");path(R,"M41 -6Q19 -34 50 -42L47 -27L68 -36Q76 -10 41 -6Z",I,2.4)
    },0,1));
    if(crab){e(160,57,40,25,R,I,2.5);both(d=>{dot(160+d*15,36,9,W,R,3);eye(160+d*15,36,4)});line(I,2,"M152 58Q160 65 168 58")}
    else{both(d=>{e(160+d*7,90,8,12,R,I,2,d*-.71);line(H,1.5,"M"+(160+d*10)+" 29q0 -21 "+d*21+" -25")});each(4,j=>e(160,78-j*9,14+j,8,O,I,1.5));e(160,41,23,22,R,I,2);face(160,39)}
    return
  }
  // 学习桌与出行。光源、玻璃和金属使用不同的高光。
  case "clock":case "compass":case "magnet":case "anchor":case "candle":case "bulb":case "lamp":case "telescope":case "microscope":case "camera":case "mirror":case "lens":case "balloon":case "kite":case "pencil":case "pen":case "quill":case "chalk":case "scissors":case "envelope":case "stamp":case "letter":case "notebook":case "book":case "page":case "paper":case "calendar":case "ticket":case "map":case "suitcase":case "umbrella":case "crown":case "diamond":case "emerald":case "coin":case "treasure":case "gift":case "box":case "button":case "pillow":case "belt":case "helmet":{
    setPiece(has("candle bulb lamp crown coin treasure")?Y:T,160,70);
    const flat=(x,y,w,h,f)=>rect(x,y,w,h,3,f,I,2.4);
    const steel=()=>grad(10,88,W,L,"#446db1");
    const jewel=id==="emerald";
    function gem(x,y,z){at(x,y,z,()=>{
      const k=jewel?"#24c278":"#43beef",g=jewel?"#0d755a":"#3365cc",l=jewel?"#98ffac":"#b3f9ff";
      path(k,jewel?"M-41 -18L-24 -33H24L41 -18V18L24 33H-24L-41 18Z":"M-49 -9L-28 -32H28L49 -9L0 38Z",I,2.5);
      if(jewel){poly(g,-41,-18,-24,-33,-14,-22,-30,-11);poly(l,-41,-18,-30,-11,-30,11,-41,18);poly(l,-24,-33,24,-33,15,-22,-14,-22);
        poly(g,-24,33,-14,22,14,22,24,33);poly(l,24,33,14,22,30,11,41,18);poly(l,24,-33,41,-18,30,-11,15,-22);
        path(g,"M-30 -11L-14 -22H14L30 -11V11L14 22H-14L-30 11Z",T,1.5);poly("#32e898",-29,9,28,-9,15,-21,-13,-21,-30,-10)
      }else{
        poly(l,-49,-9,-28,-32,-16,-9);poly(g,-49,-9,-16,-9,0,38);poly(g,-28,-32,0,-32,-16,-9);
        poly(X,-16,-9,0,-32,17,-9);poly(l,17,-9,28,-32,49,-9);poly(l,17,-9,0,38,-16,-9);seg(W,1.9,-48,-9,48,-9)
      }glint(-24,-26,10,W)
    })}
    if(id==="diamond"||jewel){gem(160,52,1);return}
    if(id==="clock"||id==="compass"){
      const compass=id==="compass";
      if(compass)dot(160,11,7,0,Y,4);
      dot(160,54,41,compass?O:J,I,3);dot(160,54,36,compass?"#cff9ed":W,compass?Y:B,2);
      each(12,j=>at(160,54,1,()=>seg(J,j%3?1.5:3,0,-30,0,j%3?-27:-24),j*TAU/12));
      if(compass){at(160,54,1,()=>{poly(R,0,-32,-9,0,0,-4,9,0);poly(B,0,32,-9,0,0,-4,9,0);poly(K,0,-32,0,-4,9,0);poly(D,0,32,0,-4,9,0)},.53)}
      else{seg(J,4.5,144,43,160,54,179,39);seg(R,2,160,54,163,81)}
      dot(160,54,4,Y,I,1.7);return
    }
    if(id==="anchor"){
      dot(160,19,12,0,I,9);dot(160,19,12,0,L,5);line(I,14,"M160 33V86M134 38H186M117 60Q160 116 203 60");
      line(steel(),8,"M160 33V86M134 38H186M117 60Q160 116 203 60");
      both(d=>at(160,53,d,()=>path(L,"M29 5L50 -7L51 17Z",I,2),0,1));return
    }
    if(id==="magnet"){
      at(153,54,1,()=>{line(I,24,"M27 -26H-17A26 26 0 0 0 -17 26H27");line(R,18,"M27 -26H-17A26 26 0 0 0 -17 26H27");
        both(d=>{rect(17,d*26-9,17,18,1,X,I,1.5);at(53,d*26,.8,()=>{rect(-8,-3,20,6,2,L,J,2);rect(7,-8,4,16,1,W)},d*.3)})
      },-.12);return
    }
    if(id==="candle"){
      glow(160,32,54,"#ffc15370");e(160,86,41,8,"#8dc7de",I,2.5);e(160,84,34,5,X);
      rect(140,40,40,46,7,grad(40,86,W,"#ffbc93"),I,2.6);path(W,"M139 47Q138 36 160 37Q185 37 181 48V54Q175 59 174 51L170 48L166 64Q158 69 158 60V51Q151 53 139 47");
      seg(K,2.6,160,42,160,33);path(O,"M160 35Q138 30 162 3Q159 13 168 19Q174 33 160 35");path(Y,"M160 34Q150 32 160 17Q171 31 160 34");return
    }
    if(id==="bulb"){
      glow(160,46,65,"#ffe15468");path(grad(7,77,"#fff9d2",Y,O),"M148 73C149 61 130 60 130 38A30 30 0 1 1 190 38C190 59 171 61 172 73Z",Y,2.1);
      line(K,2.2,"M155 76V58L146 42L154 48L160 40L166 48L174 42L165 58V76");
      rect(146,73,28,17,5,steel(),I,2.1);rect(152,88,16,6,3,J);line(W,2,"M148 79H172M148 84H172");shine(141,28,.54);
      both(d=>at(160,38,d,()=>line(Y,2.5,"M34 -21L44 -29M39 0H53M35 20L46 26"),0,1));return
    }
    if(id==="lamp"){
      path(grad(43,90,"#fff29396","#ffe65605"),"M168 41L202 36L243 92H130Z");e(186,90,63,4,"#ffe58a80");line(I,10,"M116 85L103 50L157 18L177 26");line(T,6,"M116 85L103 50L157 18L177 26");
      dot(103,50,7,Y,I);dot(157,18,6,Y,I);flat(89,82,59,9,T);
      at(184,33,1,()=>{dot(0,15,11,Y,I);path(T,"M-24 13L-12 -12H12L24 13Z",I,2.5);rect(-27,10,54,5,2,M,I,2)},-.18);return
    }
    if(id==="telescope"){
      line(L,4,"M158 46L118 92M158 46L206 92M158 46V87");
      at(163,41,1,()=>{flat(-77,-6,34,12,J);flat(-57,-10,52,20,L);flat(-18,-14,81,28,Y);flat(51,-17,15,34,J);e(65,0,5,16,T,I,2);rect(-80,-9,8,18,2,B,I,2);line(W,3,"M-12 -8H41")},-.28);
      dot(158,57,6,J,I);glint(249,14,8,W);return
    }
    if(id==="microscope"){
      line(I,18,"M147 79Q205 85 204 48Q200 30 178 35");line(L,13,"M147 79Q205 85 204 48Q200 30 178 35");
      at(160,34,1,()=>{flat(-8,-20,16,43,X);flat(-11,-23,22,10,J);flat(-6,16,12,10,Y);rect(-4,-11,3,25,1,T)},.57);
      flat(116,60,59,6,D);rect(125,56,20,4,1,T);dot(199,55,8,Y,I,2.5);dot(199,55,3,K);flat(115,81,102,11,L);glint(132,54,4,T);return
    }
    if(id==="camera"){
      flat(132,14,54,23,J);flat(111,20,16,9,R);flat(97,27,126,58,J);rect(99,29,122,16,5,L);flat(101,44,17,37,"#15243a");rect(196,33,18,8,2,W);
      dot(161,55,33,I,L,2.1);dot(161,55,26,B,J,3);dot(161,55,19,grad(37,71,D,T),I,3);dot(154,49,5,W);dot(168,63,3,X);dot(204,56,3,R);glint(217,29,8,W);return
    }
    if(id==="lens"){
      const g=grad(9,91,"#8ffff3","#3988b9","#b7f6ff");line(Y,2.5,"M37 29H149L242 52L283 62M37 52H283M37 75H149L242 52L283 42");
      path(g,"M150 9Q111 52 150 95Q189 52 150 9",X,2.2);line(Y,2,"M137 29H151L166 33M130 52H169M136 75H151L166 71");glint(242,52,8,Y);return
    }
    if(id==="mirror"){
      at(160,51,1,()=>{flat(-5,11,10,42,O);e(0,-11,32,34,Y,I,3);e(0,-11,26,28,grad(-38,18,W,"#83ddff"),K,2);
        line(W,4,"M-15 0L9 -25M-5 5L11 -12");dot(0,47,2.5,W)},.53);return
    }
    if(id==="balloon"){
      line(X,1.6,"M161 67C174 77 141 85 155 100");poly(R,159,58,154,69,167,69);
      path(grad(6,59,"#ffafac",R,"#cb3e67"),"M160 64C124 45 118 6 160 6C201 6 196 46 160 64",I,2.2);shine(144,22,.48);return
    }
    if(id==="kite"){
      at(171,39,1,()=>{line(X,1.6,"M0 38Q1 62 -46 46T-86 61");each(3,j=>at(-16-j*25,51-j%2*4,1,()=>{poly(P,-5,-6,5,6,5,-5,-5,6);dot(0,0,2,Y)},j*.7));
        path(Y,"M0 -30L34 -6L0 41L-35 -6Z",I,3);poly(R,0,-30,34,-6,0,-6);poly(T,0,-6,-35,-6,0,41);line(W,1.6,"M-33 -6H33M0 -27V38")
      },.23);return
    }
    if(id==="pencil"||id==="pen"||id==="quill"){
      line("#7fcfea",2.2,"M60 82Q88 60 94 71Q97 76 78 79Q71 86 100 80T123 76");
      at(120,76,1,()=>{
        if(id==="pencil"){flat(21,-9,97,18,Y);poly(H,1,0,23,-9,23,9);poly(J,1,0,10,-4,10,4);rect(23,2,93,5,1,O);flat(118,-9,10,18,L);flat(128,-9,14,18,P)}
        else if(id==="pen"){path(Y,"M0 0L21 -10L32 -4V5L21 10Z",I,2.2);seg(A,1.8,1,0,15,0);dot(15,0,2,K);flat(27,-9,103,18,B);flat(29,-10,9,20,Y);
          rect(74,-12,65,24,6,D,I,2);rect(77,-11,5,22,1,Y);line(Y,2.5,"M90 -7H127")}
        else {path("#a3dbf2","M22 0C50 -23 95 -27 139 -3Q103 17 85 16L93 9L78 18L53 15L63 9Q47 11 22 0",I,2.1);poly(X,23,0,91,-11,131,-4);seg(W,2.3,0,0,116,-3)}
      },-.43);return
    }
    if(id==="scissors"){
      path(L,"M147 56Q169 41 237 18Q232 37 165 58L237 86Q213 92 148 61L111 82L113 67L139 52L110 36L114 21Z",I,2);
      both(d=>e(109,52+d*22,24,13,0,d>0?R:T,7,d*-.35));dot(155,53,7,Y,I);dot(155,53,2,J);return
    }
    if(id==="chalk"){
      flat(94,10,132,77,A);rect(99,15,122,66,2,"#1d584e");line("#ffffcfac",2.3,"M111 32Q134 14 143 42T188 27M113 55H164");
      at(178,70,1,()=>{rect(-27,-5,54,10,2,W,I,1.5);e(-26,0,3,5,L)},-.39);rect(122,78,38,6,1,P);each(6,j=>dot(142+j*3,69+j*5%8,.8,X));return
    }
    if(id==="envelope"||id==="letter"||id==="stamp"){
      if(id==="stamp"){
        at(160,51,1,()=>{rect(-31,-36,62,72,1,W);both(d=>{each(8,j=>dot(d*31,-32+9*j,3.5,W));each(7,j=>dot(-27+9*j,d*36,3.5,W))});rect(-25,-30,50,60,2,"#5baada");penguin(0,20,1.23);glint(17,-17,5,W);glint(-16,-12,3,Y)},-.12);
        line("#a4cfe989",1.8,"M174 57Q187 47 207 57T237 57M174 63Q187 53 207 63T237 63M174 69Q187 59 207 69T237 69");return
      }
      const open=id==="letter";let y=open?44:22;
      flat(104,y,112,64-open*18,W);if(open){poly(O,103,47,158,9,216,44);flat(118,11,84,59,X);each(4,j=>seg(B,1.3,128,21+j*7,j===0?152:190,21+j*7))}
      path(H,"M104 "+y+"L160 "+(y+34)+"L216 "+y+"V88H104Z",A,2);path("#ffe1ac","M104 87L148 57H172L216 87Z",A,1.5);
      if(!open)path(W,"M104 22L160 63L216 22Z",A,2);dot(160,open?78:60,8,R,K,1);return
    }
    if(id==="notebook"||id==="book"||id==="page"||id==="paper"||id==="calendar"){
      if(id==="calendar"){flat(115,19,90,71,W);rect(115,19,90,18,3,R,I);both(d=>rect(157+d*28,10,6,18,3,L,I));each(21,j=>rect(122+j%7*11,43+Math.floor(j/7)*14,7,8,1,j%7>4?O:"#93b7db"));dot(147,61,8,0,R,2.1);return}
      if(has("book page")){path(B,"M78 26Q119 15 160 32Q204 16 242 26V86Q197 77 160 93Q117 78 78 87Z",I,2.3);
        both(d=>at(160,0,d,()=>{path(W,"M0 27Q33 9 75 19V79Q37 69 0 87Z",L,1.4);each(6,j=>line("#91a9ce",1.6,"M10 "+(35+j*8)+"q20 -9 52 -5"))},0,1));
        if(id==="page")path("#fff2c2","M160 27Q186 12 201 6L199 64Q181 65 160 87Z",O,1.8);
        else path(R,"M196 17V54L202 48L208 54V16Z");return
      }
      at(160,52,1,()=>{
        if(id==="notebook"){
          flat(-33,-39,66,78,B);rect(-25,-38,4,76,0,D);each(7,j=>seg(X,3,-38,j*10-30,-27,j*10-30));rect(-9,-26,32,19,3,W);
          line(B,1.4,"M-4 -20H18M-4 -14H13");poly(Y,13,30,21,30,21,44,17,40,13,44)
        }else{flat(-25,-36,61,78,L);flat(-30,-39,61,78,X);path(W,"M-36 -41H6L24 -24V34H-36Z",I,1.9);poly(L,6,-41,6,-24,24,-24)}
      },.09);return
    }
    if(id==="ticket"){at(160,52,1,()=>{path(Y,"M-62 -26H62V-8A8 8 0 0 0 62 8V26H-62V8A8 8 0 0 0 -62 -8Z",I,3);
      each(7,j=>seg(A,2,27,-23+j*7,27,-20+j*7));each(8,j=>seg(J,j%2+1,34+j*3,-16,34+j*3,16));rect(-48,-18,59,36,3,0,O,2);
      poly(R,-18,-15,-14,-5,-3,-4,-11,3,-9,14,-18,9,-27,14,-25,3,-33,-4,-22,-5)
    },-.2);return}
    if(id==="map"){
      at(160,51,1,()=>{path("#ffe2af","M-63 -26L-21 -37L21 -26L63 -38V26L21 37L-21 26L-63 38Z",I,2.5);
        poly("#e6c696",-21,-37,21,-26,21,37,-21,26);line(T,8,"M-61 18Q-30 8 -29 -10Q-15 -22 11 -5T59 -10");
        line("#ba7057",2,"M-50 27L-43 -18L-23 16L13 21L35 -6");
        path(R,"M36 0Q9 -31 36 -34Q63 -31 36 0");dot(36,-21,6,W);pine(-43,-6,.46,M)
      });return
    }
    if(id==="suitcase"){line(A,7,"M143 32V16H177V32");flat(101,29,118,55,O);rect(101,32,118,8,1,Y);
      both(d=>{rect(155+d*38,28,10,58,2,A);flat(153+d*38,48,14,10,Y);dot(160+d*41,88,4,I)});rect(153,49,15,10,2,J);return}
    if(id==="umbrella"){
      line(H,4,"M160 12V82Q160 97 146 93Q139 90 141 84");line(Y,3,"M160 7V19");
      path(R,"M87 54Q101 14 160 13Q220 13 233 54Q215 41 197 54Q180 42 160 54Q142 42 123 54Q106 42 87 54Z",I,2.5);
      path(W,"M160 14Q135 20 123 54Q142 42 160 54ZM161 14Q192 19 197 54Q215 41 233 54Q215 16 161 14Z");
      each(13,j=>{let x=64+(j*37%201),y=6+(j*7)%43;if(Math.abs(x-160)>56||y<13)seg(L,2,x,y,x-4,y+8)});return
    }
    if(id==="crown"){
      path(grad(18,82,"#fff494",Y,O),"M101 29L135 48L160 14L186 48L219 29L204 82H116Z",I,3);
      rect(114,68,92,15,4,Y,A,2);for(let x of [101,160,219])dot(x,x===160?14:29,6,Y,I,2);each(5,j=>dot(126+17*j,75,3,j%2?R:B));
      poly(R,160,33,171,49,160,60,149,49);glint(154,42,5,W);return
    }
    if(id==="coin"){
      dot(160,55,41,O,I,3);dot(160,51,40,Y,A,2);dot(160,51,33,0,O,3);dot(160,51,30,0,W,1.5);
      poly(O,160,26,166,43,184,44,169,56,174,75,160,65,144,75,151,56,135,44,154,43);glint(181,22,9,W);return
    }
    if(id==="treasure"){
      path(A,"M110 54V27Q110 12 126 12H194Q210 12 210 27V54Z",I,2);
      rect(115,23,90,36,4,K,Y,3);glow(160,48,60,"#fff275be");
      each(18,j=>dot(117+j*13%85,39+(j*11%17),8,Y,O,1.6));gem(170,34,.43);
      flat(103,55,114,33,A);rect(102,54,116,7,2,Y);both(d=>rect(156+d*43,56,8,32,1,O));rect(151,59,18,14,3,Y,K);dot(160,65,3,K);glint(127,37,9);return
    }
    if(id==="gift"||id==="box"){
      if(id==="gift"){
        both(d=>at(160,28,d,()=>path(P,"M0 0Q20 -41 34 -14Q35 1 0 0M8 -3Q27 -8 23 -14Q21 -20 8 -3",K,2),0,1));
        flat(119,34,82,55,R);flat(113,26,94,21,"#ff766c");rect(151,26,18,63,2,Y);glint(197,30,7)
      }else{
        poly(A,105,35,156,20,215,35,160,55);poly("#d68c56",105,35,160,55,160,93,105,73);poly("#f4b968",160,55,215,35,215,73,160,93);
        poly(H,105,35,84,18,136,6,156,20);poly(H,156,20,177,6,232,17,215,35);
        poly("#ffe0a7",105,35,160,55,139,72,82,51);poly(Y,160,55,215,35,237,50,184,70)
      }return
    }
    if(id==="button"){dot(160,55,40,M,I,3);dot(160,51,40,T,I,2);dot(160,51,31,"#51c8ce",X,2);both(d=>both(f=>dot(160+10*d,51+10*f,4,I)));line(Y,3,"M150 41L170 61M150 61L170 41");return}
    if(id==="pillow"){
      at(160,51,1,()=>{path(grad(-33,39,W,X,L),"M-63 -32Q-59 -39 -48 -29Q0 -39 48 -29Q65 -42 63 -27Q53 0 63 26Q67 43 49 31Q0 42 -47 31Q-66 43 -62 27Q-53 -3 -63 -32Z",I,2.4);line("#a0ceea",2,"M-53 -24Q-44 0 -53 26Q-5 32 54 25")},-.09);return
    }
    if(id==="belt"){rect(57,40,201,24,10,A,I,3);rect(143,32,45,39,4,0,Y,6);seg(Y,4,142,52,166,52);each(4,j=>dot(205+j*12,52,2.5,I));return}
    path(grad(10,92,T,B,D),"M102 55Q106 8 160 9Q215 10 217 58L212 90H123L105 78L147 68V55Z",I,2.6);
    path("#102740","M103 55L169 42V63L114 71L108 58Z",L,2);line(L,3,"M112 58L158 49M185 70H204");dot(177,52,6,L,J,1.3);shine(132,25,.7);return
  }
  // 几何图形只突出题眼，等边标记、焦点和交点取自实际图形坐标。
  case "apex":case "arc":case "cone":case "cube":case "curve":case "cylinder":case "decagon":case "diameter":case "dot":case "hemisphere":case "hypotenuse":case "latitude":case "loop":case "meridian":case "octagon":case "parabola":case "parallelogram":case "pentagon":case "perimeter":case "prism":case "quadrangle":case "quadrant":case "ray":case "rhombus":case "ring":case "secant":case "sphere":case "square":case "symmetry":case "trapezoid":case "center":case "ellipse":case "helix":case "hexagon":case "rectangle":case "segment":case "spheroid":case "triangle":case "vertex":{
    if(id==="ray"){
      sky(3,88);disk(92,25,12);puff(52,42,1.2,X);puff(142,43,1.2,X);water(77);
      poly("#fff7989a",95,30,104,30,223,85,171,85);seg(Y,3,100,32,196,83);seg(Y,4,191,84,207,84);glint(189,84,9);return
    }
    if(id==="symmetry"){
      both(d=>at(160,54,d,()=>{
        path(grad(-40,36,T,B,D),"M0 -5C86 -87 88 -5 40 2C75 45 21 55 0 11Z",X,2);
        path(Y,"M7 0Q55 -35 61 -28Q61 -15 47 -9Z");
        dot(33,19,10,P,I);dot(33,19,5,W);line(I,2.5,"M0 -10Q7 -26 15 -24")
      },0,1));e(160,55,5,22,I);c.setLineDash([3,4]);seg(Y,2,160,4,160,100);c.setLineDash([]);return
    }
    setPiece(T,160,78);
    const bg="#48d8ee2b",lit=(x,y,r=4,f=Y)=>{glow(x,y,r*3.7,f+"59");dot(x,y,r,f,I,1.5)};
    function regular(n,r,x,y,f=bg,k=T,pins=true){let pts=[];
      each(n,j=>{const a=j*TAU/n-(n%2?0:Math.PI/n);pts.push(x+sin(a)*r,y-cos(a)*r)});
      poly(f,...pts);seg(k,pins?3:1.6,...pts,pts[0],pts[1]);if(pins)each(n,j=>lit(...pts.slice(2*j,2*j+2),3.5,j?X:Y))}
    const sides={pentagon:5,hexagon:6,octagon:8,decagon:10}[id];
    if(sides){
      if(sides===6)each(6,j=>regular(6,24,160+41.6*sin(j*TAU/6),52-41.6*cos(j*TAU/6),"#e5ae221b","#ebbc4374",false));
      regular(sides,sides===6?24:42,160,sides===5?54:52,sides===6?"#ffd34d68":bg,sides===6?Y:T);return
    }
    if(has("diameter arc secant ellipse center")){
      const r=id==="ellipse"?65:39;e(160,51,r,39,bg,T,3);
      if(id==="arc"){line(Y,5,"M121 51A39 39 0 0 1 193.775 31.5");lit(121,51);lit(193.775,31.5)}
      if(id==="diameter"){seg(Y,3,121,51,199,51);lit(121,51);lit(199,51);lit(160,51,4,X)}
      if(id==="secant"){seg(Y,3,72,66,248,66);lit(124,66);lit(196,66)}
      if(id==="ellipse")both(d=>lit(160+52*d,51));
      if(id==="center"){[27,15].forEach(r=>dot(160,51,r,0,T,2));lit(160,51,6)}
      return
    }
    if(id==="dot"||id==="segment"){
      if(id==="dot"){each(7,j=>j===3?lit(160,53,7):dot(58+34*j,53,4,L));return}
      seg(L,2,61,51,259,51);seg(Y,5,125,51,181,51);lit(125,51);lit(181,51);return
    }
    if(has("hypotenuse triangle apex vertex")){
      const rt=id==="hypotenuse",x=rt?106:160;
      path(bg,"M106 85L"+x+" 14L213 85Z",T,3);
      if(rt){line(X,2,"M106 72H119V85");seg(Y,5,106,14,213,85)}
      if(id==="vertex")lit(213,85,6);
      if(id==="apex"){lit(x,14,6);glint(x,14,10)}
      if(id==="triangle"){lit(x,14);lit(106,85);lit(213,85)}
      return
    }
    if(has("rectangle square perimeter")){
      const a=id==="square"?34:65;rect(160-a,18,2*a,68,0,bg,id==="perimeter"?Y:T,3);
      if(id==="perimeter"){lit(160-a,18,5);poly(Y,160,11,172,18,160,25);poly(Y,160,79,148,86,160,93)}
      else both(dx=>both(dy=>{const x=160+a*dx,y=52+34*dy;seg(X,1.8,x-10*dx,y,x-10*dx,y-10*dy,x,y-10*dy)}));return
    }
    if(id==="rhombus"){path(bg,"M160 12L226 52L160 92L94 52Z",T,3);both(x=>both(y=>seg(Y,3,160+x*30,52+y*25,160+x*36,52+y*15)));return}
    if(id==="quadrangle"){const a=[100,81,126,14,202,32,221,87];poly(bg,...a);seg(T,3,...a,100,81);each(4,j=>lit(a[2*j],a[2*j+1]));return}
    if(id==="quadrant"){rect(160,11,72,41,0,"#ffd46387");seg(T,2,85,52,235,52);seg(T,2,160,94,160,8);poly(T,155,13,160,5,165,13);poly(T,231,47,239,52,231,57);lit(190,31);return}
    if(has("trapezoid parallelogram")){
      const k=id==="trapezoid",x=k?102:91,b=k?189:254;
      poly(bg,x,82,129,22,b,22,216,82);seg(T,3,x,82,129,22);seg(T,3,b,22,216,82);
      seg(Y,4,129,22,b,22);seg(Y,4,x,82,216,82);return
    }
    if(id==="cube"){poly("#76fff1",106,25,165,8,214,27,156,47);poly("#3898da",106,25,156,47,156,95,106,73);poly(D,156,47,214,27,214,75,156,95);line(X,2,"M106 25L156 47L214 27M156 47V95M106 25V73L156 95L214 75V27L165 8Z");return}
    if(id==="prism"){
      const a=[R,O,Y,G,T,B,V];each(7,j=>seg(a[j],3.6,190,60+j*.85,282,53+j*7));
      path(grad(15,88,"#e3ffffa4","#60e7ff40"),"M114 85L161 9L208 85Z",X,2.6);
      line(W,4,"M43 69L136 49L192 62");glint(136,49,8);glint(192,62,7);return
    }
    if(has("cone cylinder")){
      const cy=id==="cylinder",f=gradient(c.createLinearGradient(118,0,202,0),[B,T,"#2d68b3"]);
      e(160,79,42,12,"#255895",L,2);path(f,cy?"M118 79V23H202V79Q160 99 118 79":"M118 79L160 9L202 79Q160 99 118 79",L,1.6);
      e(160,79,42,12,"#124a8562",T,2);if(cy)e(160,23,42,12,X,T,2);else lit(160,9,4);return
    }
    if(has("sphere spheroid meridian latitude hemisphere")){
      const r=id==="spheroid"?65:41;
      at(160,51,r/41,()=>{
        dot(0,0,41,gradient(c.createRadialGradient(-14,-22,0,0,0,45),[X,T,B,"#142e79"]),X,1.5);
        if(id==="hemisphere")path("#ffc447bb","M-41 0A41 41 0 0 1 41 0Q0 20 -41 0");
        e(0,0,41,10,0,X,1.3);e(0,0,21,41,0,"#ecffffa2",1.3);both(d=>e(0,d*21,34,8,0,"#ecffff9e",1.2));
        if(id==="meridian")line(Y,4,"M0 -41A21 41 0 0 1 0 41");
        if(id==="latitude")e(0,-21,34,8,0,Y,3);
      },0,1);return
    }
    if(id==="ring"){e(160,55,56,30,0,O,13);e(160,51,56,30,0,Y,10);e(160,48,56,30,0,W,2);glint(197,26,10);return}
    if(id==="helix"){
      seg(L,1.5,160,5,160,99);each(4,j=>at(160,83-j*20,1,()=>{
        line(A,5,"M-34 0 C-34 -9 34 -1 34 -10");line(Y,5,"M34 -10C34 -20 -34 -12 -34 -20")
      }));return
    }
    if(id==="loop"){line(B,8,"M66 80C146 80 197 54 197 32C197 5 123 5 123 32C123 54 174 80 254 80");line(Y,4,"M66 80C146 80 197 54 197 32C197 5 123 5 123 32C123 54 174 80 254 80");return}
    if(id==="parabola"){c.setLineDash([5,5]);line(X,2.5,"M65 89Q160 -55 255 89");c.setLineDash([]);lit(65,89);lit(255,89);dot(179,20,8,O,I);shine(176,17,.52);return}
    line(Y,4,"M57 80C135 80 102 15 156 15S187 80 205 80Q236 80 261 23");return
  }
  // 宇宙小图。椭圆轨道的地球放在焦点上，近地点和远地点标在长轴两端。
  case "asteroid":case "constellation":case "corona":case "earth":case "meteor":case "moon":case "star":case "supernova":case "apogee":case "comet":case "mercury":case "nebula":case "orbit":case "perigee":case "planet":case "universe":case "satellite":case "rocket":case "spaceship":{
    sky(2);stars(72,104);
    const sphere=(x,y,r,...colors)=>dot(x,y,r,gradient(c.createRadialGradient(x-r*.4,y-r*.5,r*.13,x,y,r),colors));
    function world(x,y,r){at(x,y,r/40,()=>{
      glow(0,0,64,"#48c9fd75");sphere(0,0,40,"#88edff",B,"#17489e");dot(0,0,40,0,X,1.6);c.save();c.clip();
      path("#7bd598","M-39 -15L-23 -33L-5 -28L-11 -19L-20 -14L-14 -6L-20 -9L-25 -2L-20 5L-7 9L-3 15L-13 26L-13 34L-20 29L-21 14L-32 2ZM5 -25L21 -32L49 -13L42 2L30 -4L25 6L20 -5L8 -6L17 3L10 17L4 22L1 7L-6 2L-4 -8L4 -12L1 -18ZM31 16L44 16L34 28L26 25Z");
      line("#ffffffbe",3,"M-41 2Q-26 -8 -9 -2M-21 -28Q-8 -23 13 -31M3 28Q18 22 49 22M17 1Q29 -3 42 1");
      dot(0,0,40,gradient(c.createRadialGradient(-16,-17,2,0,0,41),["#ffffff38","#10295e00","#07185370"]));c.restore()
    })}
    function moon(x,y,r,dark){glow(x,y,1.7*r,"#94ceff80");sphere(x,y,r,...(dark?[L,"#a39b9f","#635a72",I]:[W,"#ffe6ae","#e4a880","#915b69"]));
      for(const [u,v,q] of [[-.55,.21,.19],[.43,.35,.24],[.52,-.37,.12],[-.25,-.49,.23],[.15,-.07,.08],[-.24,.61,.09],[-.17,.04,.13]])dot(x+r*u,y+r*v,r*q,"#4b324e54","#ffeec04d",1)}
    function orbiter(x,y,z,a){at(x,y,z,()=>{
      both(d=>at(0,0,d,()=>{rect(11,-2,12,4,1,L);rect(20,-14,36,28,1,D,Y,1.6);each(3,j=>seg(L,1,29+j*9,-14,29+j*9,14));seg(L,1,20,0,56,0)},0,1));
      rect(-13,-18,26,38,4,H,I,2);rect(-12,-11,24,12,2,Y);rect(-7,19,14,6,2,L);dot(0,6,6,B,W);seg(X,2,0,-18,0,-34);dot(0,-34,3,R);
      path(W,"M-15 -29Q0 -4 15 -29Q0 -22 -15 -29")
    },a)}
    if(id==="earth"){world(160,52,43);return}
    if(id==="moon"){moon(154,51,42);return}
    if(id==="mercury"){disk(2,36,67);moon(146,54,26,true);return}
    if(has("apogee perigee orbit satellite")){
      if(id==="satellite"){world(53,100,55);orbiter(177,52,1.18,.36);return}
      const orbit=id==="orbit",x=id==="apogee"?220:100,ux=160-Math.sqrt(60*60-42*42);
      if(orbit){e(160,52,91,38,0,"#b6f2ffcc",2);world(160,52,27);orbiter(229,27,.42,.45);return}
      e(160,52,60,42,0,"#b6f2ffcc",2);seg(Y,1.6,ux,52,x,52);world(ux,52,11);glow(x,52,20,"#ffa94ca0");dot(x,52,3.3,O,Y,1.7);seg(Y,1.4,x,46,x,23);poly(Y,x-4,36,x+4,36,x,45);return
    }
    if(id==="constellation"){
      const a=[66,65,94,43,122,40,146,51,159,72,211,60,220,28];
      seg("#82e6ff",1.7,...a,146,51);each(7,j=>{const x=a[j*2],y=a[j*2+1];glow(x,y,15,"#addfffcc");glint(x,y,8,X);dot(x,y,2.8,W)});return
    }
    if(id==="corona"||id==="star"||id==="supernova"){
      const co=id==="corona",su=id==="supernova",t=su?P:co?X:Y;
      glow(160,51,su?110:67,t+"af");
      if(su||co)each(88,j=>at(160,51,1,()=>{poly(j%3?"#ffe7f768":"#8ca5ffb0",-3,9,3,11,j%4-2,(co?35:15)+(j*13%28))},j*TAU/88));
      if(co){glow(160,51,45,"#efffffed");dot(160,51,26,"#111732",W,2.4);return}
      if(su){e(160,51,75,16,0,"#ff9bd590",1.7,.22);e(160,51,50,32,0,"#d3bcff80",1.6,-.3);glow(160,51,48,"#ff9b4aad")}
      e(160,51,62,1.3,"#fff3b881");glint(160,51,su?47:36);dot(160,51,su?12:6,W);return
    }
    if(id==="planet"){
      at(158,52,1,()=>{
        e(0,0,75,12,0,"#ffd9a1",10);sphere(0,0,36,W,"#ffd595","#cc7160","#693f5d");
        c.save();c.clip();line("#b858555f",7,"M-39 -12Q0 -4 39 -12M-39 16Q0 23 39 16M-36 27Q0 34 36 27");c.restore();
        line("#ffd482",10,"M-75 0A75 12 0 0 0 75 0");line(W,1.5,"M-80 0A80 16 0 0 0 80 0");
      },-.36);return
    }
    if(id==="asteroid"){
      path(grad(11,82,"#e8cb9e","#847693","#4a4661"),"M100 37L126 16L154 20L172 8L209 22L220 49L195 82L159 91L142 77L114 82L95 65Z",L,1.5);
      for(const [x,y,r] of [[137,40,16],[184,33,8],[172,65,10],[111,62,6],[158,30,3],[203,52,7]])e(x,y,r,r*.72,"#413a607f","#fed0a159",2,-.4);
      poly("#fff1a233",100,37,126,16,154,20,172,8,209,22,175,15,151,25,119,24);return
    }
    if(id==="meteor"||id==="comet"){
      if(id==="comet"){
        disk(24,75,18);path("#abcfff92","M121 57Q182 28 295 12Q201 33 112 70Z");path("#f4e5ad80","M114 55Q187 36 256 76Q167 52 118 71Z");glow(117,62,33,"#73fffde0");dot(117,62,8,W);return
      }
      hills(87,I,"#131f3c");pines(0,102,8);pines(224,107,8,1.12,I);
      poly("#9ce6ff99",64,4,206,52,198,59);seg(W,1.8,78,9,205,56);glow(205,56,22,"#c6fafdcc");glint(205,56,13);return
    }
    if(id==="nebula"||id==="universe"){
      const u=id==="universe";
      at(157,52,1,()=>{
        for(let j=0;j<(u?290:90);j++){
          let a=j*.051+(j%2)*Math.PI,r=j*.32,xx=u?cos(a)*r:sin(j*1.74)*76,yy=u?sin(a)*r*.43:cos(j*.71)*26;
          if(u)dot(xx,yy,.8+j%5*.2,[L,X,H,V][j%4]);else glow(xx,yy,11+j%22,[P,V,B,T][j%4]+"53")
        }
        if(u){e(0,0,83,31,0,"#c3beff31",7);glow(0,0,36,"#fff1cccc");glint(0,0,12)}else each(25,j=>glint(-70+j*19%133,-26+j*23%52,2+j%4,X))
      },u?-.33:-.13);if(u){moon(269,78,17,true);world(46,99,28)}return
    }
    const ship=id==="spaceship";
    world(37,107,42);
    at(165,50,ship?.92:1,()=>{
      path(R,"M-4 -2Q-40 5 -32 35L-5 23M4 -2Q40 5 32 35L5 23",I);
      path(O,"M-11 26Q-10 56 0 75Q10 56 11 26");path(Y,"M-7 29L0 57L7 29");
      path(grad(-46,28,X,L,B),"M0 -52Q-28 -26 -15 27H15Q28 -26 0 -52Z",I);
      path(R,"M-14 -29Q-9 -43 0 -52Q10 -43 14 -29Z");rect(-16,22,32,7,2,J);dot(0,-10,10,D,I);dot(0,-10,7,T);shine(-2,-12,.6);
      if(ship){poly(W,-11,1,-43,23,-9,19);poly(W,11,1,43,23,9,19);dot(0,11,6,T,I);seg(X,1.6,-10,-23,-23,-40);dot(-23,-40,3,P)}
    },ship?1.45:1.05);return
  }
  // 海岸线的沙滩用双层描边。地图俯视图以洲陆和海水的连通关系区分海峡、地峡和海湾。
  case "archipelago":case "bay":case "beach":case "boulder":case "cape":case "delta":case "gulf":case "hole":case "island":case "isthmus":case "lagoon":case "mesa":case "pebble":case "port":case "reef":case "seascape":case "silhouette":case "strait":case "vortex":{
    const ocean=()=>{rect(0,0,320,104,0,grad(0,104,"#2550ac","#1fb5c4","#145389"));ripples(0,44,"#ffffff38")};
    function grass(d){path(grad(0,104,"#46af83","#b4d95c"),d,"#93f6df",11);path(grad(0,104,"#3d9a71","#9dd85c"),d,"#ffe1a5",5)}
    function islet(x,y,z,a=0){at(x,y,z,()=>grass("M-49 -5Q-27 -37 -10 -25Q7 -17 26 -25Q53 -25 49 -6Q33 4 36 16Q28 30 -5 26Q-29 28 -29 16Q-33 9 -49 8Z"),a)}
    if(has("island archipelago bay gulf cape delta isthmus strait lagoon vortex")){
      ocean();
      if(id==="vortex"){
        each(4,j=>{const p=[];each(88,n=>{const a=n*.079+j*Math.PI/2,r=n+3;p.push(160+1.35*r*cos(a),52+.52*r*sin(a))});seg([W,T,X,L][j],2.8,...p)});
        e(160,52,25,13,"#11407d95");e(160,52,15,7,I);return
      }
      if(id==="island"){islet(160,52,1.25,-.18);pines(125,55,6,.7,"#287557");return}
      if(id==="archipelago"){for(const [x,y,r,a]of[[30,31,.49,.12],[78,72,.47,-.58],[124,54,.67,-.18],[199,45,.66,-.4],[229,86,.31,.15],[247,16,.25,.42],[281,36,.34,-.41],[286,78,.41,.23]])islet(x,y,r,a);return}
      if(id==="isthmus"||id==="strait"){
        const land=id==="isthmus";
        if(land)grass("M-15 -15H104Q124 6 78 17Q91 28 101 32C136 41 192 46 228 30Q258 16 221 -22H335V120H216Q196 98 242 87Q229 76 219 72C184 63 128 58 92 74Q62 88 99 126H-15Z");
        else both(d=>at(160,52,d,()=>grass("M-175 -64H175V-27Q102 -42 63 -21Q48 -37 17 -14Q-7 0 -29 -19Q-46 -34 -89 -26Q-110 -20 -124 -29L-175 -33Z"),0,d));
        seg(Y,3,land?86:28,52,land?228:286,52);poly(Y,land?237:295,52,land?225:283,46,land?225:283,58);return
      }
      if(id==="bay"||id==="gulf"){
        if(id==="bay")grass("M-10 -10H330V55Q290 46 251 75Q225 85 239 63C283 3 41 10 78 65Q90 85 65 73Q36 45 -10 68Z");
        else grass("M-20 -20H340V125H215Q168 100 212 82C262 71 274 25 195 20Q93 8 67 49Q42 84 146 81Q172 88 119 129H-20Z");
        e(154,52,47,17,"#40efe438");ripples(36,7,W,104,102,31);return
      }
      if(id==="cape"){grass("M-8 -13H119Q82 21 174 15Q214 19 195 30Q184 45 232 48Q296 49 265 65Q172 80 122 53Q64 48 72 82L96 113H-15Z");line(Y,3,"M223 49Q285 51 268 64");glint(274,58,8,W);return}
      if(id==="delta"){
        grass("M-8 -10H328V53Q215 34 169 89Q159 100 151 90Q101 43 -10 51Z");
        line("#268fb9",8,"M167 -5Q181 12 160 29Q151 41 158 65L167 96");
        line("#268fb9",5,"M160 30Q171 43 189 45L208 59M157 58L129 78M157 36Q139 36 119 50L96 57M156 62L187 72");return
      }
      grass("M-20 -20H350V23Q284 30 253 22Q175 10 119 25T-20 26Z");
      path("#58e4cd91","M10 28Q106 54 262 24Q259 67 199 58Q43 82 10 28");
      line("#88f7d6",11,"M-9 23Q70 72 165 62T269 44");line("#ffe0a5",7,"M-9 23Q70 72 165 62T269 44");return
    }
    if(id==="mesa"){
      sky(4);disk(243,32,23);hills(79,"#c76553","#8b4355");
      path("#dc784a","M18 98L92 69L110 23H212L224 66L298 98Z");poly("#843b51",189,23,212,23,224,66,298,98,210,98,183,61);
      poly("#f5af5f",109,23,213,23,216,31,108,31);line("#9f4a41",3,"M114 35L111 50M164 32L161 70M175 35L174 60M120 38L114 68");
      path("#e79754","M0 91Q98 72 147 90T320 87V104H0Z");return
    }
    if(id==="boulder"||id==="hole"){
      sky(0);puff(245,23);hills(68);pines(0,77,10,1);pines(220,76,9,1);rect(0,72,320,34,0,grad(72,104,G,M));
      if(id==="hole"){e(170,85,52,13,"#774547");e(170,87,49,9,"#0c1325");penguin(105,83,1);return}
      path(grad(12,85,L,"#7c86a0","#596382"),"M112 84L105 53L124 21L165 10L199 19L219 39L224 77L204 88H135Z",J);
      poly("#464967",147,87,164,62,193,59,213,35,219,39,224,77,204,88);
      poly("#ccdce5",105,53,124,21,165,10,194,18,142,31);penguin(83,88,.86);return
    }
    const dusk=has("seascape silhouette"),reef=id==="reef";
    sky(dusk?1:0);disk(dusk?173:245,dusk?37:24,dusk?29:12);puff(66,31,.76);puff(285,18,.64);
    hills(59,dusk?"#a15a89":"#72afcb",dusk?"#525383":"#488fa0");water(57,reef?T:dusk?"#ee8b92":"#76d9e3",dusk?"#533265":"#215c9a");
    if(dusk)each(11,j=>seg("#ffd795bb",1.8,152+j*13%29,57+j*3.6,192-j*3%16,57+j*3.6));
    if(id==="silhouette"){
      path("#100f29","M0 101L51 94L127 89L163 80L206 87L264 104H0Z");
      at(173,59,1.18,()=>{e(0,6,14,16,"#100f29");dot(0,-8,12,"#100f29");both(d=>{e(d*14,4,4,12,"#100f29",0,0,d*-.45);e(d*8,22,8,3,"#100f29")});poly("#100f29",9,-8,19,-4,9,-2)});return
    }
    if(id==="seascape"){at(107,75,1,()=>{poly(I,-27,-6,23,-6,12,0,-18,0);seg(I,1.5,0,-48,0,-4);poly(W,-2,-45,-2,-9,-22,-9);poly(H,3,-37,20,-9,3,-9)});return}
    if(id==="port"){
      rect(0,75,193,10,2,J);each(6,j=>rect(j*31,80,7,23,2,K));each(6,j=>rect(5+j%3*31,59-Math.floor(j/3)*17,30,16,0,[Y,R,T,B,O,A][j],I,1));
      seg(Y,6,115,72,115,15,186,15);line(O,2,"M116 15L148 30L186 15M115 48L148 16M177 16V44");rect(162,42,32,15,0,O,I);
      poly(I,196,71,294,71,272,84,204,84);rect(206,48,31,23,1,W);rect(209,51,23,5,0,J);rect(238,58,32,13,0,R,I);return
    }
    if(reef){
      each(10,j=>{let x=22+j*29,y=63+j*7%4+j%3*3;e(x,84,23,23,"#2d635f");e(x,y,18,6,"#64566a");e(x,y+7,18,3,"#ccf7df88")});
      rect(0,67,320,37,0,"#207fa490");ripples(65,19,W);return
    }
    path("#ffe39a","M0 60Q42 89 139 81T320 76V104H0Z",W,3);ripples(90,8,"#ba7f5c88",14,280,10);
    if(id==="pebble"){
      for(const [x,y,r,s,a,f]of[[118,81,24,13,.1,D],[156,84,17,10,-.2,A],[197,74,25,17,.1,J],[208,92,18,8,-.3,L]]){e(x,y,r,s,f,I,1.3,a);e(x-r*.34,y-s*.46,5,2,"#fef5e682",0,0,a-.5)}
    }else{penguin(90,89,.76);at(215,92,.85,()=>{seg(A,3,0,0,0,-38);path(R,"M-39 -24Q0 -65 39 -24Z",J);path(W,"M-12 -24Q0 -62 12 -24Z")},.18)}return
  }
  // 天气与水的不同形态。
  case "aurora":case "bolt":case "cloud":case "fog":case "hurricane":case "lightning":case "snow":case "sunburst":case "tornado":case "rain":case "ice":case "icicle":case "puddle":case "steam":case "bubble":case "dew":case "fountain":{
    if(has("bubble steam dew icicle ice")){
      if(id==="icicle"){sky(3);hills(78);pines(0,100,19,1.5);rect(0,0,320,13,1,I);each(12,j=>at(12+j*27,11,.75,()=>{const h=24+(j*67%64);
         poly("#6cc3ff",-13,0,15,0,2,h);poly(X,-13,0,1,0,2,h);if(j%3===0)glint(4,h,7)
        }));return}
      setPiece(T,160,73);
      if(id==="bubble"){
        for(let [x,y,r] of [[114,45,28],[182,52,35],[226,24,11],[136,80,8],[76,70,5]]){
          dot(x,y,r,gradient(c.createRadialGradient(x,y,r*.36,x,y,r),["#73b4ff28","#8b4aff34","#51fcfa8e"]),grad(y-r,y+r,P,X,T),2);e(x-r*.47,y-r*.49,r*.12,r*.23,W,0,0,.65);glint(x+r*.67,y+r*.7,r*.21)
        }return
      }
      if(id==="dew"){
        at(150,51,1,()=>{path(grad(-32,42,G,M),"M-94 -28Q23 -57 102 29Q11 55 -94 -28");seg("#8be987",3,-94,-28,99,28);
          for(let [x,y,r] of [[9,1,16],[49,20,7],[-38,-15,6]]){glow(x,y+3,r*1.42,"#134744ac");dot(x,y,r,grad(y-r,y+r,"#137073","#8affea"),X,1.2);dot(x-r*.37,y-r*.42,r*.25,W)}
          path("#5ee0e9","M100 30Q80 55 100 51Q116 49 100 30",X);glint(2,-7,6)
        },-.12);return
      }
      if(id==="steam"){
        e(204,66,15,14,0,L,5);path(grad(43,90,X,L),"M112 46Q114 85 140 89H169Q192 85 196 46Z",J);e(154,46,42,7,X);e(154,46,36,4,A);
        each(3,j=>at(129+j*22,39,1,()=>line(grad(-35,0,"#d0fcff22",X),4.5,"M0 0C15 -10 -13 -19 0 -34")));return
      }
      for(let [x,y,z] of [[119,54,.86],[157,26,.97],[189,60,.82]])at(x,y,z,()=>{
        path("#5ddcff94","M-25 -9L5 -19L30 -9V19L-1 31L-25 22Z",X);path("#d8fdff98","M-25 -9L-1 2L30 -9L5 -19Z");
        line(X,1.8,"M-25 -9L-1 2L30 -9M-1 2V31M-19 6L-13 15M10 5L21 2");glint(-22,-9,7)
      });return
    }
    if(id==="hurricane"){
      rect(0,0,320,104,0,grad(0,104,"#4577a0","#1e577b","#19316b"));path("#39736a","M0 0H71L85 30L54 54L67 94L13 80L0 90Z");path("#47805d","M320 0H245L299 37L290 71L320 64Z");
      each(4,j=>each(100,k=>{const a=.051*k+1.571*j,r=13+k*.58,x=173+1.42*r*cos(a),y=52+.83*r*sin(a);e(x,y,5+k*.05,3.5,["#d5dce888","#e3efff62","#ffffffff","#dfe8ff72"][j],0,0,a)}));
      e(173,52,15,9,"#183f70",X,4);return
    }
    if(id==="aurora"){sky(2);stars(46,79);
      each(3,k=>each(177,j=>{let x=j*1.88-4,y=31+13*k+sin(j/15+k)*10+cos(j/7)*4;
        seg(grad(y-38,y,"#42f8c200",[T,P,"#8decff"][k]+"75"),2,x,y,x+7*sin(j*.01),y-25-(j%6))
      }));mountain(63,97,.83);mountain(281,92,.87);pines(35,108,25,1,I,W);return
    }
    let storm=has("bolt lightning rain tornado"),fog=id==="fog",cloud=id==="cloud",win=id==="snow";
    sky(storm?2:fog?5:0);if(!storm&&!fog&&!cloud&&!win)disk(144,27,14);
    if(!storm&&!cloud){mountain(38,77,.67,"#6b8fac",J);mountain(214,77,.92,"#5384ae","#356493");}
    hills(73,storm?J:"#487e87",storm?"#14243d":"#314766");
    pines(3,96,9,1.08,"#243756",win?W:0);pines(209,94,10,1.23,"#1a3b57",win?W:0);
    if(id==="cloud"){
      puff(144,53,1.93,X);puff(84,48,1.27,"#e1eeff");puff(166,45,1.82,W);puff(247,36,.95,"#ffffffab");return
    }
    if(storm||id==="sunburst"){each(6,j=>puff(22+j*56,29+j*7%10,1.35+(j%3)*.22,storm?j%2?"#63629d":"#434980":j%2?"#c0def5":"#e2e4ec"))}
    if(id==="tornado"){
      path(grad(29,98,"#a4b8d8","#4c5b7c"),"M80 28Q110 62 147 64Q171 72 178 91H192Q179 74 195 57Q209 33 248 26Z");
      each(7,j=>e(161+j*3.4,33+j*9,60*(7-j)/7,6,"#e3eeff2b","#eee6ff70",1.4,.03));
      each(6,j=>e(137+j*16,92+j*3%5,18,6,"#9e827d95"));return
    }
    if(id==="rain"){water(78);each(63,j=>{const x=j*71%326,y=25+j*27%53;seg(L,1.3,x,y,x-5,y+9)});each(12,j=>e(j*61%310,82+j*17%22,8,2,0,X,1.3));return}
    if(has("bolt lightning")){
      const lightning=id==="lightning";if(lightning){line(X,2.3,"M147 46L137 57L117 60L116 69L90 83M189 36L208 49L206 59L245 72M154 72L190 76L195 91");glow(157,59,71,"#c7f1ff91")}
      path(lightning?W:Y,"M166 21L132 58L160 56L134 98L192 44L160 48L196 21Z");return
    }
    if(fog){each(5,j=>{const y=33+j*15;rect(0,y-18,320,47,0,grad(y-18,y+29,"#dedfff00","#d7e9eeac","#eef9fa00"))});pines(228,104,4,1.3,J);return}
    if(win){path(X,"M0 73Q102 91 224 76L320 72V104H0Z");penguin(158,85,.85);each(49,j=>snow(j*137%318,j*j*7%94+5,2+j%5,W));return}
    if(id==="sunburst"){each(7,j=>{let x=23+j*45;poly("#fff7a56d",142,26,149,26,x+17,103,x-13,103)});glow(145,26,45,"#ffec7acc");glint(145,26,22,W);return}
    rect(0,84,320,20,0,grad(84,104,G,M));
    if(id==="puddle"){e(182,92,64,9,T);e(207,88,59,9,"#55aceb");e(182,88,22,5,"#e5f7ffb0");penguin(109,92,1.24);return}
    e(160,88,77,10,L);e(160,85,74,7,T);rect(153,51,14,35,5,X);e(160,54,40,8,L);e(160,51,39,5,T);
    both(d=>at(160,48,d,()=>{line(X,3,"M0 0Q6 -67 25 0M32 5Q56 -3 65 36");line("#5bf8ff",2.6,"M0 0Q15 -54 33 0M30 7Q45 6 50 38")},0,1));glint(152,18,5);return
  }
  // 果实切面、种子和果皮。
  case "apple":case "banana":case "carrot":case "cherry":case "coconut":case "grape":case "kiwi":case "lemon":case "melon":case "onion":case "orange":case "pea":case "peach":case "pear":case "plum":case "pod":case "pomegranate":case "potato":case "pumpkin":case "strawberry":case "tomato":{
    const red=grad(24,90,"#ff9978",R,"#cf214d"),leaf=(x=159,y=26)=>{line(A,5,"M"+x+" "+y+"q4 -10 13 -18");sprig(x+4,y-7,.76,.15,G)};
    setPiece(G,160,75);
    if(has("banana carrot strawberry")){
      if(id==="banana"){path(grad(12,91,W,Y,O),"M101 68Q169 74 187 23L184 12L196 8L201 22C232 64 165 117 101 76Z",K,2);line("#d58a29",2,"M113 75Q185 92 198 30");line(K,5,"M184 12L196 8M102 69V76");return}
      if(id==="carrot"){at(153,54,1,()=>{path(grad(-22,25,Y,O,"#eb6830"),"M-70 0Q-72 -6 10 -22Q34 -26 34 1Q32 28 9 21Q-72 6 -70 0",A,2);line(A,2,"M6 -20V-12M-11 17V9M-33 -13V-7M16 19V11");each(4,j=>sprig(33,0,1.16,2.63+j*.3,j%2?G:M))},-.43);return}
      path(red,"M160 92C141 83 111 47 132 29Q148 15 160 26Q184 13 194 36Q203 57 160 92Z",I,2);
      each(4,j=>each(6-j,k=>e(136+j*5+10*k,38+j*12,1.4,2.6,Y)));each(5,j=>sprig(161,24,.74,j*TAU/5,j%2?G:M));return
    }
    if(id==="grape"){
      line(A,5,"M159 34Q154 18 178 10");sprig(163,18,.94,.24,G);each(5,j=>each(5-j,k=>{const x=120+10*j+k*20,y=32+13*j;dot(x,y,13,grad(y-10,y+12,V,"#885ac0","#613883"),I,1.5);dot(x-4,y-5,3,W)}));return
    }
    if(id==="cherry"){line(G,4,"M126 62Q156 40 163 12Q184 32 192 65");sprig(163,13,.9,-.32,M);both(d=>{const x=160+31*d;dot(x,65,23,red,I);shine(x-9,55,.7)});return}
    if(id==="pea"||id==="pod"){
      path(grad(25,78,G,M),"M77 54Q127 -8 239 46Q251 63 225 71Q134 100 77 54",id==="pea"?G:Y,3);
      path("#207b51","M80 54Q153 21 229 57Q159 87 80 54");
      each(5,j=>{const x=107+j*25,y=52+(j-2)*(j-2)*1.1;dot(x,y,12,grad(39,72,"#e9ff91",G,M),I,1.3);dot(x-5,y-4,2.5,W)});
      if(id==="pea"){dot(157,52,15,0,Y,3);glint(172,38,7)}return
    }
    if(id==="potato"){for(let [x,y,r]of[[134,47,1],[193,69,.8]])at(x,y,r,()=>{path(grad(-30,29,"#ffe2ae","#df9f59","#a5634e"),"M-46 8C-45 -45 17 -31 35 -14C79 22 2 29 -20 29Q-44 29 -46 8Z",I,2);each(9,j=>e(j*17%67-31,j*j*7%37-14,2.5,1.4,A))},.16);return}
    if(id==="pumpkin"){line(M,12,"M158 32Q160 12 176 11");[36,-36,20,-20,0].forEach(d=>e(160+d,56,21,36-Math.abs(d)*.13,grad(19,92,Y,O,"#e96930"),"#d66729",2,d*.005));return}
    if(has("apple peach plum pear tomato")){
      if(id==="pear"){path(grad(13,94,"#edfa8d",G,"#79b644"),"M160 16C139 16 147 27 128 53C98 94 215 111 196 55C179 30 180 16 160 16Z",I);leaf(160,20);shine(138,62,.47);return}
      if(id==="plum"){e(160,53,33,38,grad(15,90,P,"#9049a3","#562a69"),I);line("#4c266688",1.5,"M160 20Q191 46 165 87");leaf(157,23);shine(143,36,.48);return}
      if(id==="tomato"){e(160,55,44,36,red,I);each(5,j=>sprig(160,25,.75,.48+j*TAU/5,j%2?G:M));shine(130,43,.48);return}
      const p=id==="peach";
      path(p?grad(18,91,H,"#ff9b89",P):red,p?"M160 91C139 87 105 54 128 28Q143 15 160 25Q188 14 198 36Q209 69 160 91Z":"M160 26C114 3 113 58 136 86Q144 96 160 88Q174 96 186 85C215 41 192 7 160 26Z",I,2);
      if(p)line("#bc5774",2,"M160 25Q181 50 160 88");leaf(158,27);shine(138,39,.55);return
    }
    const coco=id==="coconut",kiwi=id==="kiwi",melon=id==="melon",pom=id==="pomegranate",onion=id==="onion",lemon=id==="lemon",outer=coco?K:kiwi?A:pom?R:melon?M:onion?"#b969af":lemon?Y:O;
    at(131,49,1,()=>{
      e(0,0,lemon?47:38,37,grad(-37,35,outer,outer,coco||kiwi?K:melon?"#236644":onion?"#774275":pom?K:lemon?"#f6bb35":"#d96528"),I);
      if(coco){both(d=>dot(-19,d*6,4,I));dot(-7,-2,4,I);each(12,j=>seg(A,1,31*cos(j*.5),31*sin(j*.5),40*cos(j*.5+.14),40*sin(j*.5+.14)))}
      else if(melon)both(d=>line(G,3,"M0 -35Q"+(d*51)+" 0 0 34"));
      else if(pom)poly(R,-14,-29,-17,-43,-6,-37,0,-45,8,-38,17,-43,12,-30);
      else if(onion){poly(outer,-23,-27,5,-46,21,-25);line("#7e416f",2,"M-1 -37Q-39 -6 -10 34")}
      else if(!kiwi){sprig(3,-31,.91,.05,G);shine(-23,-15,.45)}
    },lemon?-.22:.09);
    at(190,60,1,()=>{
      dot(0,0,36,outer,I);dot(0,0,31,coco?W:kiwi?G:onion?W:pom?"#ffe6bb":melon?"#ffb555":lemon?"#ffdf56":"#ff993a",W,2);
      if(coco)dot(0,0,22,grad(-20,21,H,W),H,1);
      else if(onion)each(5,j=>dot(0,0,4+6*j,0,"#c888bf",2));
      else if(pom){for(let j=0;j<28;j++){let r=4+Math.sqrt(j)*4.4,x=r*sin(j*2.4),y=r*cos(j*2.4);dot(x,y,5,R,K,1);dot(x-1,y-2,1.7,W)}}
      else if(kiwi||melon){dot(0,0,melon?17:10,W);each(20,j=>at(0,0,1,()=>e(0,melon?11:16,1.2,2.7,melon?A:I),j*TAU/20))}
      else{each(9,j=>seg(W,1.8,0,0,30*cos(j*TAU/9),30*sin(j*TAU/9)));dot(0,0,4,W)}
    });return
  }
  // 早餐食物与量词。
  case "bagel":case "biscuit":case "bread":case "butter":case "cake":case "candy":case "cheese":case "chocolate":case "egg":case "hamburger":case "honey":case "loaf":case "pie":case "pudding":case "rice":case "salad":case "sandwich":case "toast":case "yolk":{
    setPiece(Y,160,78);
    const crust=grad(17,90,"#ffecad","#efa250","#a15439"),butter=grad(22,76,"#fff5ad",Y,O);
    const plate=()=>{e(160,85,86,11,L);e(160,82,86,10,X)};
    function loaf(x,y,z){at(x,y,z,()=>{
      path(grad(-32,28,"#ffde8e","#d98a42","#8f4238"),"M-61 -5Q-62 -34 -20 -31H29Q61 -31 61 0V19Q61 30 44 30H-42Q-61 28 -61 17Z",K,2);
      each(4,j=>at(-34+j*23,-13,1,()=>{e(0,0,5,14,A,0,0,.37);e(3,-2,3,13,H,0,0,.37)}))
    })}
    if(id==="bread"||id==="loaf"||id==="toast"){
      const t=id==="toast",b=id==="bread";plate();if(!t)loaf(b?131:160,53,.98);
      if(t||b)at(b?203:160,b?64:52,b?.68:1,()=>{
        path(t?grad(-35,30,H,O,"#d27a39"):"#ffedbd","M-34 -13C-50 -45 46 -57 36 -13L33 29Q33 34 23 34H-25Q-35 34 -34 25Z",A,6);
        each(12,j=>dot(j*17%49-24,j*13%51-25,1.2,A));if(t)rect(-14,-16,28,23,4,Y,W)
      },t?.15:-.14);return
    }
    if(id==="bagel"){e(160,56,46,26,0,A,27);e(160,50,46,26,0,O,26);each(29,j=>{const a=j*.722; e(160+(40+j*5%13)*cos(a),50+(20+j*7%13)*sin(a),3,1.3,W,0,0,j)});return}
    if(id==="biscuit"){
      for(const x of [135,182])at(x,x===135?45:61,1,()=>{
        dot(0,3,35,A,I);dot(0,0,35,"#f4b363");dot(0,0,31,0,"#ffdd8a",2);each(16,j=>dot((j%4-1.5)*11,(Math.floor(j/4)-1.5)*11,2,A))
      },x*.03);return
    }
    if(id==="butter"||id==="cheese"){
      const b=id==="butter";plate();
      if(b){poly("#d8982f",107,39,190,39,190,76,107,76);poly(Y,190,39,212,24,212,59,190,76);poly("#fff39e",107,39,131,24,212,24,190,39);rect(109,41,79,31,2,Y)}
      else{poly(O,97,51,208,51,209,85,97,85);path(Y,"M97 51L182 12Q209 17 208 51Z");
        for(let [x,y,r]of[[120,66,7],[141,78,4],[161,69,8],[194,61,5],[158,34,4],[189,41,8]])e(x,y,r,y<50?r*.55:r,"#d47833")
      }return
    }
    if(id==="candy"){
      at(160,53,1,()=>{
        both(d=>at(0,0,d,()=>{poly(P,25,-9,71,-27,64,-5,73,3,65,25,25,8);seg(R,3,30,0,58,-6)},0,1));
        dot(0,0,33,W,I,2);each(6,j=>at(0,0,1,()=>path(R,"M0 0Q24 -27 33 0Q29 13 26 17Q25 -7 0 0"),j*TAU/6));shine(-18,-17,.6)
      },-.28);return
    }
    if(id==="chocolate"){
      at(151,53,1,()=>each(15,j=>{if(j===4)return;let x=-65+(j%5)*26,y=-34+Math.floor(j/5)*22;
        rect(x,y,26,23,3,"#743d36",I,1.3);rect(x+3,y+3,20,16,2,"#ad6447");seg(H,1.5,x+4,y+15,x+4,y+4,x+17,y+4)
      }),-.23);rect(225,48,24,19,3,A,K,2);return
    }
    if(id==="egg"||id==="yolk"){
      const y=id==="yolk";
      if(!y)path(grad(10,91,W,H,O),"M102 48C126 -34 171 49 150 77C123 111 88 78 102 48Z",K,2);
      at(y?160:190,y?49:64,y?1:.77,()=>{
        path(W,"M-60 3Q-72 -26 -35 -27C-7 -57 24 -25 34 -25C86 -23 61 22 48 23Q18 42 -12 35Q-51 43 -60 3Z",H);
        dot(0,1,22,grad(-15,18,Y,O),y?Y:H,2);shine(-9,-7,.6);if(y){glow(0,0,43,"#ffce421c");glint(18,-10,8)}
      });return
    }
    plate();
    if(id==="cake"){
      rect(110,40,100,42,5,"#e3955c",K);rect(110,56,100,9,1,P);e(160,41,50,10,W);each(8,j=>dot(117+j*12,44,8,W));rect(157,18,6,21,2,B);e(160,12,4,7,O);dot(160,14,2,Y);glow(160,11,14,"#ffec6959");return
    }
    if(id==="pudding"){path(butter,"M113 79L130 24Q160 10 190 24L207 79Q160 95 113 79Z",K,2);path(A,"M128 28Q160 37 192 28L198 49Q180 42 176 59Q169 62 165 45Q139 38 124 47Z");e(160,27,32,8,A);e(146,25,10,2,H);return}
    if(id==="pie"){path(A,"M98 49H222L206 81Q160 92 113 81Z",K,2);e(160,47,61,28,R);c.save();c.clip();both(d=>each(8,j=>seg(H,7,53+22*j,15,53+22*j+78*d,87)));c.restore();e(160,47,61,28,0,O,8);return}
    if(id==="honey"){
      rect(128,30,69,55,13,O,H,3);rect(126,26,73,9,4,Y);rect(136,45,53,28,6,W);e(163,59,10,6,Y,A);seg(K,3,160,55,160,64);seg(K,3,166,55,166,64);
      at(171,17,1,()=>{seg(H,6,-7,0,59,0);each(5,j=>rect(-24+6*j,-11,5,22,2,A,H,1))},-.22);line(Y,4,"M147 23V43Q150 51 155 41V29");return
    }
    if(id==="salad"||id==="rice"){
      const r=id==="rice";e(160,47,r?44:50,r?29:22,r?W:M);each(33,j=>{let a=j*2.39,t=.19+.8*j/33,x=160+t*44*cos(a),y=45+t*27*sin(a);
        if(r)e(x,y,6,3.5,W,"#ecdebf",1,a);else {dot(x,y,10,[G,M,R,G][j%4],I,1);if(j%4===0)dot(x,y,6,"#cdf98f")}
      });
      path(grad(48,85,L,B,D),"M104 46Q111 85 160 86Q210 85 216 46Z",I);rect(102,44,116,7,3,X);return
    }
    const burger=id==="hamburger";rect(103,67,114,17,9,O,K);rect(102,54,116,16,7,A,I);poly(Y,106,54,218,54,197,69,168,54,139,65);rect(104,46,112,9,3,R);
    each(10,j=>dot(106+j*12,43,9,G));path(crust,burger?"M100 40C101 -1 218 -1 220 40Z":"M96 39L202 12L222 39Z",K,2);
    if(burger)each(12,j=>e(126+j*7%68,21+j*7%13,3,1.5,W,0,0,j));return
  }
  // 植物器官图用金色标出题眼，树木采用同一生境做树形比较。
  case "acorn":case "bamboo":case "birch":case "branch":case "cactus":case "clover":case "daisy":case "dandelion":case "fern":case "fir":case "flower":case "leaf":case "lily":case "lotus":case "maple":case "mushroom":case "oak":case "petal":case "petiole":case "root":case "sapling":case "seed":case "seedling":case "sepal":case "stalk":case "stump":case "succulent":case "sunflower":case "taproot":case "treetop":case "tulip":case "twig":case "vine":case "violet":case "wheat":case "willow":{
    const yellow=grad(8,80,Y,O);
    function rod(x=160,h=30,f=M){seg(f,5,x,h,x,89);sprig(x,73,.96,.45,G);sprig(x,61,-.8,-.5,G)}
    function acorn(x,y,z){at(x,y,z,()=>{
      path(grad(-2,37,"#ffbf62",A),"M-27 -8Q-30 28 0 39Q30 28 27 -8Z",K,2);
      line(K,6,"M0 -23Q1 -35 11 -37");path(A,"M-31 -6Q-33 -29 0 -28Q33 -29 31 -6Z",K,3);
      each(10,j=>e(-20+j%5*10,-19+Math.floor(j/5)*7,3,2,H));shine(-17,6,.22)
    },.27)}
    if(has("oak birch fir willow maple stump branch twig sapling treetop")){
      const bir=id==="birch",o=id==="oak",m=id==="maple",w=id==="willow",s=id==="sapling",st=id==="stump";
      sky(m?4:0);puff(239,26,.72);disk(72,31,12);hills(78,"#7ea682","#4b8d72");rect(0,85,320,19,0,grad(85,104,"#b1d666",M));e(161,94,67,5,"#27545399");
      if(w)water(88);
      if(id==="fir"){pine(160,94,2.27,"#106755");pine(132,92,1.43,"#217b58");each(5,j=>e(146+j*7,40+j%2*13,2.4,6,H,A,1));return}
      if(st){
        poly(A,97,91,126,35,193,35,226,95,181,87,153,95,131,86);
        each(6,j=>seg(K,3,125+j*14,44,114+j*19,81+j%2*9));e(159,36,38,13,H,K,3);
        each(4,j=>e(159,36,7+j*6,2+j*1.8,0,A,1));sprig(118,59,.6,.27,G);return
      }
      if(s){seg(A,5,160,91,160,36);seg(A,2.7,160,68,144,51);seg(A,2.7,160,51,183,37);
        sprig(160,36,.87,.82,G);sprig(144,51,.84,.22,M);sprig(183,37,-.65,-.63,G);return}
      if(id==="branch"||id==="twig"){
        path(A,"M106 94Q127 58 118 6L138 -9Q135 69 148 95Z",K);
        const b=id==="branch";line(b?Y:A,8,"M130 67Q179 56 205 29");
        line(b?A:Y,3,"M170 52L214 44L241 33M215 44L223 21");sprig(240,33,-.6,-.16,M);sprig(222,21,.61,.53,G);sprig(205,29,.53,.94,M);return
      }
      path(bir?W:A,"M142 93Q156 83 154 25H165Q165 79 178 93Z",K);
      both(d=>seg(bir?W:A,5,160,62,160+d*25,36));if(bir)each(6,j=>seg(J,2,153+j%2*6,51+j*6,160+j%2*6,51+j*6));
      if(w){each(16,j=>{let x=108+j*7;path(M,"M"+x+" 27q-4 19 1 "+(28+j*13%30)+"q8 -17 4 -44Z");each(4,i=>e(x,32+i*7,2.8,6,G,0,0,-.4))})}
      const y=id==="treetop";each(12,j=>{let x=160+cos(j*2.4)*(bir?20:43),t=32+sin(j*2.4)*12;
        if(bir)t-=1;e(x,t,bir?16:23,bir?14:13,y&&t<27?Y:m?[R,O,"#e87b30"][j%3]:["#179a61",M,G][j%3])
      });e(160,31,31,16,m?R:y?Y:G);if(o){acorn(131,56,.28);acorn(184,53,.32);acorn(203,50,.25)}
      if(m)at(222,65,.72,()=>{poly("#c93227",0,32,-2,15,-23,17,-19,10,-34,-2,-25,-2,-29,-14,-17,-12,-14,-20,-6,-11,-9,-29,-3,-25,0,-36,8,-25,11,-29,8,-8,18,-17,22,-12,31,-17,26,-3,36,-1,20,11,23,16,2,14,3,31);seg(A,1,1,24,0,-22)});
      return
    }
    setPiece(G,160,68);
    if(id==="acorn"){acorn(160,52,1.05);return}
    if(id==="bamboo"){
      for(let x of [139,165,185])at(x,89,1,()=>each(4,j=>{rect(-6,-21-j*20,12,21,3,["#1ea666","#4aba59"][j%2],I,1);rect(-7,-j*21-3,14,4,1,G)}),x===139?-.11:.08);
      sprig(140,39,1.12,.31,G);sprig(186,59,-1,-.5,M);return
    }
    if(id==="cactus"){
      line("#189d61",19,"M160 87V17M160 65H134Q121 66 121 52V39M160 47H189Q198 47 198 36V27");
      line(G,4,"M156 82V17M160 60H128M158 42H190");each(6,j=>seg(Y,1.7,168,21+11*j,173,18+11*j));each(3,j=>seg(W,1.6,115,39+7*j,109,36+7*j));return
    }
    if(id==="mushroom"){
      path(W,"M149 36L171 36Q174 69 182 80Q163 97 137 81Q146 65 149 36Z",H,2);
      path(grad(10,53,"#ffc68a","#bd7344","#874030"),"M105 52C110 -6 203 -6 215 52Q160 64 105 52Z",K,3);
      e(160,52,55,7,H);each(14,j=>seg(A,1,160+(j-7)*6,52,160+(j-7)*7,55));shine(126,31,.8);return
    }
    if(id==="leaf"){
      at(160,52,1,()=>{path(grad(-29,29,G,M),"M-65 0Q-21 -56 57 0Q-10 58 -65 0",G,2);seg("#c7f890",3,-54,0,72,0);
         each(5,j=>both(d=>seg("#c7f890",1.4,32-j*17,0,14-j*16,d*(18-Math.abs(j-2)*3))))
      },.34);return
    }
    if(id==="petiole"){seg(M,6,125,91,130,15);seg(Y,5,128,57,169,40);sprig(169,40,-1.54,-.24,G);return}
    if(id==="seed"||id==="seedling"||id==="taproot"||id==="root"){
      if(id==="seed"){both(d=>at(160+29*d,54,1,()=>{path(grad(-22,31,H,A),"M0 -34C-31 -9 -25 28 0 28Q31 23 0 -34",K,2);line(Y,1.5,"M0 -29Q-8 5 0 27")},d*.67));return}
      let small=id==="seedling",tap=id==="taproot",b=small?82:47;
      rect(63,b,194,101-b,6,"#6b4452");rect(63,b,194,5,2,H);seg(M,5,160,b,160,b-30);sprig(160,b-24,.91,.31,G);sprig(160,b-31,-.8,-.28,M);
      if(!small){
        path(tap?Y:H,"M153 46H168Q168 75 160 98Q152 78 153 46Z");
        both(d=>each(4,j=>{let x=160+d*(48-9*j),y=48+j*9;seg(H,2,161,y,x,y+9,x-4*d,y+19);seg(H,1.5,x,y+9,x+11*d,y+11)}))
      }return
    }
    if(id==="fern"){line(M,4,"M119 91Q173 63 183 12");each(9,j=>both(d=>{let x=132+j*6,y=84-8*j;sprig(x,y,d*(1-j*.075),d===1?.31:-.33,d===1?G:M)}));return}
    if(id==="wheat"){for(let x of [130,160,190])at(x,92,1,()=>{seg(O,2,0,0,0,-67);each(5,j=>both(d=>{e(d*6,-35-j*7,4,9,Y,O,1,d*.64);seg(Y,1,d*8,-39-j*7,d*14,-55-j*7)}))},(x-160)*.008);return}
    if(id==="vine"){seg(A,6,160,90,160,14);line(G,3,"M139 90Q206 75 160 66T160 45T160 24");each(6,j=>sprig(160,80-j*12,(j%2?1:-1)*.9,.24*(j%2?1:-1),j%2?M:G));return}
    if(id==="clover"){seg(M,5,160,46,157,90);each(3,j=>at(160,48,1,()=>path(G,"M0 0C-35 -22 -14 -51 0 -32C10 -48 37 -28 0 0Z",M,2),j*TAU/3));return}
    if(id==="dandelion"){seg(M,5,146,88,146,40);each(25,j=>at(146,42,1,()=>{if(j>3&&j<9)return;seg(H,1.3,0,0,0,-25);e(0,-26,5.8,4.8,"#ffffffb0")},j*TAU/25));
      dot(146,42,6,Y);each(4,j=>at(188+j*16,40+j*17%37,1,()=>{seg(H,1.6,0,0,0,-16);e(0,-17,6,3,X)},.36+j*.15));return}
    if(id==="succulent"||id==="lotus"){
      const l=id==="lotus";if(l){water(77);e(160,82,63,11,M)}else {path(O,"M128 57H192L184 90H136Z",K);rect(123,57,74,8,3,H)}
      const y=l?70:56;each(9,j=>at(160,y,.9,()=>path(l?[P,"#ffaccc",W][j%3]:[M,G,T][j%3],"M0 0Q-26 -23 0 -55Q25 -31 0 0",l?"#cb557c":"#218165",1.3),[0,.34,-.34,-.7,.7,-1.08,1.08,-1.39,1.39][j]));if(l)e(160,64,12,6,Y);return
    }
    rod(160,38,id==="stalk"?Y:M);
    if(id==="tulip"||id==="sepal"){
      path(grad(5,50,P,"#e42768"),"M132 12L149 23L160 7L171 23L188 12Q193 55 160 55Q128 55 132 12",K,2);
      line("#ffc3c8",2,"M160 52Q171 28 187 14M132 12L164 41");
      if(id==="sepal"){both(d=>sprig(160,57,d*.81,d*.35,d>0?Y:G))}return
    }
    let sun=id==="sunflower",vio=id==="violet",dai=id==="daisy",lil=id==="lily";
    const n=sun?18:dai?14:lil?6:vio?5:8;
    each(n,j=>at(160,37,1,()=>{
      const r=sun?5.6:dai?5:lil?8:11,f=id==="petal"&&j===1?Y:sun?Y:lil||dai?X:vio?"#9872ff":P;
      e(0,-17,r,sun?15:16,f,sun?O:vio?D:lil||dai?L:R,1.4)
    },j*TAU/n));dot(160,37,sun?17:vio?6:11,sun?A:Y,O,1.5);
    if(lil)each(6,j=>{let x=160+17*sin(j*TAU/6),y=37+17*cos(j*TAU/6);seg(G,1.6,x,y,160,37);dot(x,y,2.3,A)});
    if(sun)each(19,j=>dot(160+3.2*Math.sqrt(j)*sin(j*2.38),37+3.2*Math.sqrt(j)*cos(j*2.38),1.7,K));return
  }
  // 小型动物。区分六足昆虫、八足蛛形动物，保留触角和不同的翅型。
  case "ant":case "bee":case "wasp":case "beetle":case "mosquito":case "butterfly":case "moth":case "caterpillar":case "hive":case "spider":case "web":case "scorpion":case "worm":case "snail":{
    setPiece(id==="moth"?V:Y,160,85);
    if(has("web spider")){
      at(160,51,1,()=>{
        const sx=id==="web"?1.6:1.75,s=id==="web"?X:"#bad9ff4b";
        each(12,i=>{const a=i*TAU/12;seg(s,1.4,0,0,54*sx*cos(a),54*sin(a))});
        each(5,j=>each(12,i=>{const a=i*TAU/12,b=(i+1)*TAU/12,r=8+j*9;
          c.beginPath();c.moveTo(sx*r*cos(a),r*sin(a));c.quadraticCurveTo(sx*r*.83*cos((a+b)/2),r*.83*sin((a+b)/2),sx*r*cos(b),r*sin(b));paint(0,s,1.4)}));
        if(id==="web"){glint(32,-34,6,W);glint(-57,11,6,T);return}
        both(d=>at(0,0,d,()=>each(4,i=>{const x=26+i*5,y=i*17-29;seg(V,4,12,i*6-11,x,y,x+14,2*y*.57+9)}),0,1));
        e(0,-6,24,21,D,I,2);dot(0,12,19,V,I,2);face(0,12,8,4);shine(-12,-16)
      });return
    }
    if(id==="hive"){
      line(A,8,"M55 7Q147 26 262 13");sprig(104,16,1,.04,G);seg(A,5,162,15,162,32);
      each(6,j=>{const x=[26,36,42,41,34,21][j];rect(160-x,24+j*10,x*2,16,8,grad(24+j*10,40+j*10,Y,O),A,1.7)});
      dot(160,61,12,K);dot(160,63,8,I);
      both(d=>{const x=160+d*72,y=52+d*14;e(x,y-7,4,8,X,J,1,.45);e(x,y,10,6,Y,I,1.5);rect(x-4,y-5,3,10,1,I);eye(x+5,y-1,1.8)});return
    }
    if(id==="worm"){
      line(K,20,"M84 76C102 76 97 43 118 55S132 88 151 69S160 38 181 53S201 92 222 38");
      line(P,15,"M84 76C102 76 97 43 118 55S132 88 151 69S160 38 181 53S201 92 222 38");
      each(6,i=>at(102+i*18,[58,58,75,63,49,60][i],1,()=>seg("#d85e82",2,0,-5,0,5),[-.48,.75,0,-.68,.15,.8][i]));
      dot(222,34,17,P,K,2);face(222,32,7,2.7);return
    }
    if(id==="snail"){
      path(G,"M92 82Q118 71 170 70Q199 66 198 51Q214 37 223 55Q223 88 192 88H118Z",I,2.4);
      for(const x of [200,222]){seg(G,4,210,52,x,29);dot(x,27,8,G,I,2);eye(x,27,4)}
      line(I,2,"M206 54q4 5 9 0");dot(151,51,34,grad(18,80,Y,O),A,2);
      const p=[];each(94,j=>{const a=j*.138,r=j*.32;p.push(151+cos(a)*r,51+sin(a)*r)});seg(A,3,...p);shine(130,35);return
    }
    if(id==="caterpillar"){
      path(M,"M77 79Q119 51 237 68Q208 101 77 79");seg(G,2,76,83,219,72);
      each(7,i=>{const x=102+i*16,y=[63,61,50,46,53,62,56][i];seg(A,3,x+2,y+8,x-2,y+16);dot(x,y,13,i%2?G:M,I,2);dot(x-4,y-4,3,Y)});
      line(G,2,"M205 32L199 16M218 32L225 17");dot(199,15,3,Y);dot(225,15,3,Y);dot(211,44,19,G,I,2);face(211,42);return
    }
    if(id==="scorpion"){
      line(V,9,"M176 66Q249 55 216 22Q198 6 182 27");for(const [x,y] of [[185,63],[200,60],[215,52],[224,40],[222,28],[212,19],[199,17],[188,21]])dot(x,y,7.5,V,I,2);
      path(P,"M181 20Q168 31 186 41L184 30L190 25Z",I,2);
      each(4,i=>{const x=128+i*13;both(d=>seg("#a6baff",3.3,x,64,x+3,64+20*d,x-4,64+28*d))});
      e(152,65,35,17,D,I,2.5);each(3,i=>seg(V,2,149+i*10,54,149+i*10,76));
      both(d=>at(128,63,1,()=>{seg(V,7,0,0,-16,-9,-24,-21);path(V,"M-29 -6Q-54 -10 -46 -34L-34 -20L-27 -34Q-11 -15 -29 -6",I,2.2)},0,d));
      dot(129,64,15,V,I,2);face(129,61,6,2.8);return
    }
    at(160,52,1,()=>{
      if(has("butterfly moth")){
        const m=id==="moth";if(m){disk(90,-18,13);rect(83,-6,14,12,3,J)}
        both(d=>at(0,0,d,()=>{
          path(m?H:V,m?"M4 -14Q22 -23 72 16L29 20L11 36L0 28Z":"M1 -4C14 -42 80 -56 55 -5Q50 3 29 3C71 15 29 66 5 19Z",I,2.5);
          if(m){line(A,5,"M13 -9Q24 2 49 12M13 20L26 15");dot(24,3,4,K)}
          else {path(B,"M10 -7Q30 -38 53 -30Q58 -8 10 -7");dot(37,-18,9,T);dot(37,-18,5,W);e(25,19,11,10,P);dot(24,19,4,Y);each(4,j=>dot(8+j*8,2,2.1,X))}
          line(X,2,"M2 -14Q3 -27 16 -37");if(m)each(4,j=>seg(H,2,4+j*2,-25-j*3,5+j*2,-31-j*3));else dot(16,-37,3,Y)
        },0,1));
        e(0,7,6,26,m?K:J,I,2);dot(0,-13,9,m?A:J,I,2);both(d=>dot(4*d,-14,2,W));return
      }
      if(id==="beetle"){
        both(d=>at(0,0,d,()=>{line(L,3.3,"M15 -13L33 -26L43 -24M22 -3L40 0L45 7M19 12L35 21L35 30M5 -29L18 -40");dot(18,-40,3,L)},0,1));
        e(0,-20,18,15,J,I,2);both(d=>dot(8*d,-25,2.8,X));e(0,10,28,30,R,I,2.4);seg(I,3,0,-18,0,39);
        both(d=>{dot(13*d,-5,5.5,I);dot(17*d,12,5,I);dot(9*d,24,4,I)});shine(-19,1);return
      }
      const an=id==="ant",mz=id==="mosquito",ws=id==="wasp",b=id==="bee",f=an?"#cb7360":mz?L:Y;
      each(3,i=>{const x=8-12*i;both(d=>seg(d===1?L:D,mz?1.8:3,x,6,x+16-i*15-d*4,d>0?15:10,x+20-i*20-d*6,mz?d>0?43:34:d>0?32:24,x+25-i*22-d*6,mz?d>0?43:34:d>0?32:24))});
      if(!an){both(d=>e(-12+d*11,-21,mz?7:11,mz?32:23,"#cdffffbf",X,1.3,-.83+d*.54))}
      if(!mz)line(L,2.2,"M21 -4Q13 -22 31 -29M31 -5Q34 -23 45 -20");
      if(b||ws)poly(X,-46,-2,-72,10,-49,10);
      const x=ws?-43:b?-27:-37;
      if(an||ws)seg(f,4,-34,3,6,2);
      e(x,3,ws?21:b?30:24,an?17:mz?6:ws?12:22,f,I,2.5,mz?.25:0);
      if(!an&&!mz)each(3,i=>{const h=ws?[9,11,9][i]:[17,21,17][i];rect(x-15+i*12,3-h,6,h*2,2,J)});
      if(mz)seg(L,2,33,8,62,32);
      if(!b)e(0,2,an?14:12,mz?9:13,an?A:ws?J:L,I,2);
      dot(25,b?2:1,mz?10:b?19:an?17:14,f,I,2);eye(31,-1,mz?3.4:4.8);if(!mz)line(I,1.5,"M28 7q3 4 7 1");shine(21,-7);
    });return
  }
  // 动物图鉴的第二组，抓住象牙、尾巴、鬃毛等辨认线索。
  case "bat":case "chameleon":case "dinosaur":case "elephant":case "mammoth":case "hedgehog":case "lion":case "peacock":case "squirrel":case "beaver":case "tadpole":case "frog":case "toad":case "snake":{
    const mam=id==="mammoth",beav=id==="beaver",toad=id==="toad";
    if(id==="tadpole"){
      water(0,"#128194","#17296a");
      path("#284264","M160 42C204 20 211 60 263 20C250 73 213 66 169 68Z",L,2);
      line(L,2,"M166 57Q222 58 251 32");e(132,54,48,31,J,L,2.2);face(118,51,12,5);shine(105,35);return
    }
    if(has("frog toad")){
      if(toad)setPiece(H);else{water(60);path(M,"M153 81L53 80C51 47 262 43 272 73C277 91 196 101 82 90Z");seg(G,2,151,80,226,71)}
      const f=toad?"#db994d":G,k=toad?A:M;at(160,53,1,()=>{
        both(d=>{e(d*32,11,21,12,k,I,2.2,-d*.7);e(39*d,24,17,5,f,I,2.2)});
        e(0,7,32,24,f,I,2);e(0,13,24,16,W);
        both(d=>{seg(k,9,d*20,9,d*18,28);each(3,j=>seg(f,4.2,d*18,26,d*(14+j*5),31))});
        e(0,-10,37,22,f,I,2);both(d=>{dot(21*d,-24,16,f,I,2);dot(21*d,-25,12,X);eye(21*d,-25,8)});
        line(I,2,"M-14 -5Q0 5 14 -5");both(d=>e(d*20,-4,4,2,P));
        if(toad)each(17,j=>dot(j%2?-(29-j%5*6):30-j%6*5,[2,6,-13,-14,9][j%5],1.5+j%3*.52,A))
      });return
    }
    setPiece(mam?O:V,160,80);
    if(id==="snake"){
      each(3,i=>e(158+i*8,80-i*11,56-i*10,11,i%2?M:G,I,2));
      line(I,24,"M173 61Q148 49 165 31");line(M,19,"M173 61Q148 49 165 31");
      e(168,29,26,18,G,I,2);eye(180,26,5);dot(159,28,3,M);dot(150,25,3,M);line(R,2.5,"M190 34L207 34L214 28M207 34L214 40");return
    }
    if(id==="chameleon"){
      line(A,7,"M70 82Q158 67 254 79");sprig(229,77,.82,2.45,G);
      const q=[];each(102,j=>{const a=j*.129,r=j*.295;q.push(113+cos(a)*r,52+sin(a)*r)});seg(M,7,...q);
      path(grad(23,66,G,T,M),"M122 61Q154 -6 203 52Q183 68 122 61",I,2.4);each(4,i=>seg(M,5,147+i*11,[38,34,34,39][i],150+i*11,50));
      both(d=>{seg(G,7,162+d*16,56,162+d*25,71,169+d*25,71)});
      path(G,"M182 51L187 12Q235 25 231 56Q195 63 182 51",I,2.2);dot(206,32,13,Y,I,1.8);eye(210,32,7);line(I,2,"M213 47Q222 51 231 45");return
    }
    if(id==="dinosaur"){
      sprig(239,34,.96,2.95,G);sprig(248,37,.7,-1.6,M);
      both(d=>{rect(159+28*d,65,13,25,5,M,I,2);rect(150+21*d,65,14,29,6,G,I,2)});
      path(G,"M64 50Q83 70 128 50Q153 31 181 50Q189 56 190 27Q191 4 215 10Q242 22 229 34L214 35Q211 85 172 79Q138 86 122 70Q83 82 64 50",I,2.3);
      for(const [x,y,r] of [[131,60,3],[142,55,5],[155,51,3],[164,59,4],[182,67,4]])dot(x,y,r,M);
      eye(208,19,4.6);line(I,1.6,"M219 28q7 3 13 -1");return
    }
    if(id==="bat"){
      stars(26,96);disk(87,24,15);
      at(160,53,1,()=>{
        both(d=>at(0,0,d,()=>{path(D,"M11 -9Q67 -52 104 -11Q74 -13 79 13Q50 2 48 25Q33 15 15 29Z",V,2);line(V,1.6,"M17 -7Q56 -31 79 13M17 -7Q44 -21 48 25");path(J,"M5 -16L26 -38Q34 -11 21 2Z",V,2);poly(P,15,-15,24,-30,24,-13)},0,1));
        e(0,12,15,22,J,V,1.7);e(0,-2,27,21,J,V,2);both(d=>{dot(10*d,-4,5,W);eye(10*d,-4,3.5);poly(W,6*d,5,9*d,5,7*d,10)});line(P,1.6,"M-5 4Q0 7 5 4")
      });return
    }
    if(has("elephant mammoth")){
      const f=mam?"#a75b3c":"#9ec0e7",k=mam?K:"#6985bb";
      at(160,48,1,()=>{
        both(d=>{e(d*(mam?31:43),-1,mam?19:26,mam?21:31,f,I,2.4,d*.19);e(d*(mam?33:47),0,mam?10:16,mam?12:21,mam?K:P)});
        e(0,-2,39,35,f,I,2.4);
        if(mam){each(7,j=>path(A,"M"+(-35+j*10)+" -16l4 10l8 -14l-3 -9Z"));each(6,j=>poly(A,j*10-30,14,j*10-24,32+j%2*4,j*10-18,16))}
        both(d=>at(0,0,d,()=>{
          path(W,mam?"M11 12Q43 49 70 3Q67 57 8 26Z":"M12 12Q25 28 37 22Q31 37 9 23Z",I,1.9);eye(18,-2,5);e(26,5,5,3,mam?O:P)
        },0,1));
        const trunk="M0 8Q-2 52 22 35Q26 32 24 29";line(I,20,trunk);line(f,16,trunk);
        each(3,i=>seg(k,1.7,-5,12+i*6,4,13+i*6))
      });return
    }
    if(id==="peacock"){
      at(160,83,1,()=>{
        each(19,j=>at(0,0,1,()=>{const h=j%2?69:77;e(0,-h*.5,12,h*.5,j%2?T:M,I,1.4);seg(G,1.5,0,0,0,-h+8);e(0,-h+13,7.8,10,Y);dot(0,-h+13,6,B);dot(0,-h+14,3.8,I)},(j-9)*.162));
        each(3,j=>{seg(T,2,0,-41,7*j-7,-52);dot(7*j-7,-52,2.8,T)});
        e(0,-8,16,16,D,I,2);rect(-7,-35,14,32,7,B);dot(0,-32,12,B,I,2);both(d=>{dot(5*d,-34,3.8,X);eye(5*d,-34,2.8)});poly(Y,-4,-29,4,-29,0,-24)
      });return
    }
    if(id==="lion"||id==="hedgehog"){
      const lion=id==="lion";
      at(160,51,1,()=>{
        if(lion)each(15,j=>{const a=j*TAU/15;dot(37*cos(a),31*sin(a),14,j%2?A:"#c46e3b")});
        else each(20,j=>at(0,0,1,()=>poly(j%2?K:A,-15,-22,0,-46,15,-22),j*TAU/20));
        both(d=>{dot(24*d,-16,lion?11:8,H,I,2);dot(24*d,-16,lion?7:5,P)});
        e(0,3,31,27,lion?"#ffbb55":H,I,2);
        if(!lion)path(A,"M-26 -10Q-15 -37 21 -19L29 -9L12 -11L0 0L-16 -12Z");
        both(d=>{e(d*6,14,10,8,W);eye(d*13,4,4.5)});
        e(0,9,6,4,I);line(I,1.8,"M0 11V15M-5 16Q-3 19 0 15Q3 19 5 16")
      });return
    }
    const f=beav?"#a4694a":"#df7b41";
    at(157,55,1,()=>{
      if(beav){
        at(45,20,1,()=>{e(0,0,39,15,K,I,2);each(6,j=>{const x=9*j-24;seg(A,1.6,x,-9,x+8,9);seg(A,1.6,x+8,-9,x,9)})},-.52)
      }else path(O,"M10 26C94 40 87 -45 48 -48C2 -51 12 -11 36 -19Q54 -27 50 -13Q44 -2 19 -10Z",I,2.5);
      e(0,11,25,27,f,I,2.4);e(0,17,17,18,H);both(d=>e(15*d,33,11,5,f,I,2));
      both(d=>{if(beav)dot(-10+18*d,-24,11,f,I,2);else path(f,"M"+(-10+23*d)+" -12l1 -30l"+(-d*15)+" 22Z",I,2)});
      e(-10,-7,29,22,f,I,2.3);e(-13,3,18,9,H);dot(-14,0,4,I);both(d=>eye(-12+11*d,-8,4.4));
      if(beav){both(d=>rect(-14+d*4-4,6,8,10,2,W,K,1));seg(A,9,-32,28,16,24);seg(H,3,-34,25,13,21)}
      else{e(-10,25,10,11,A,I,1.7);e(-10,19,12,5,K,I,1.4);seg(A,2,-11,15,-9,12)}
      both(d=>e(-8+d*16,22,8,5,f,I,1.5,d*-.59))
    });return
  }
  // 海陆空交通工具。用船体开口、桨的数量和船载物区分容易混淆的船。
  case "ambulance":case "truck":case "bus":case "vehicle":case "wheel":case "road":case "helicopter":case "jet":case "parachute":case "boat":case "canoe":case "kayak":case "raft":case "oar":case "ship":case "ferry":case "yacht":{
    function tire(x,y,r=12,t=false){
      dot(x,y,r,"#20233d",I,2);dot(x,y,r*.72,t?J:L,"#394d7b",1.6);
      if(t)each(10,i=>{const a=i*TAU/10;seg(X,r*.052,x,y,x+r*.68*cos(a),y+r*.68*sin(a))});dot(x,y,r*.23,t?O:J)
    }
    function car(x,y,z=1,type="car"){
      at(x,y,z,()=>{
        const am=type==="ambulance",truck=type==="truck",bus=type==="bus";
        if(truck){
          rect(-91,-51,115,51,5,O,I,2.4);each(10,i=>rect(-84+i*10,-44,4,36,2,"#c67144"));
          path(B,"M25 -39H60L78 -14V1H25Z",I,2.4);poly(X,32,-33,56,-33,68,-15,32,-15);
          rect(-92,-4,174,8,3,J,I,2);rect(71,-10,8,6,2,Y)
        }else if(bus){
          rect(-95,-57,184,58,10,Y,I,2.6);rect(-94,-21,182,9,0,O);
          each(7,i=>rect(-88+i*20,-50,17,23,3,grad(-50,-27,L,X),J,1.8));
          rect(56,-50,24,46,4,X,J,2.6);seg(J,2,68,-50,68,-5);rect(83,-13,6,7,2,W);rect(-94,-10,5,6,1,R)
        }else if(am){
          rect(-77,-53,99,55,5,W,I,2.3);path(W,"M22 -40H54L72 -16V1H20Z",I,2.4);poly(L,28,-34,51,-34,64,-16,28,-16);
          rect(-77,-12,150,7,2,R);rect(-49,-37,31,9,1,T);rect(-38,-48,9,31,1,T);
          rect(0,-62,20,9,3,R,I,2);rect(10,-62,10,9,3,B);both(d=>seg(Y,2.5,10+d*14,-63,10+d*21,-69));seg(Y,2.5,10,-66,10,-73)
        }else{
          path(R,"M-74 1V-20L-52 -23L-27 -45H24L50 -23L69 -18L75 -10V1Z",I,2.5);
          path(L,"M-43 -23L-24 -40H21L40 -23Z",J,1.9);seg(J,4,1,-40,1,-23);rect(58,-16,14,7,3,Y);rect(-74,-16,9,7,3,O);
          seg(W,2,-12,-15,-5,-15)
        }
        both(d=>tire(d*(bus?63:truck?57:46),0,12));if(truck)tire(-28,0,12)
      })
    }
    if(id==="wheel"){setPiece(T);tire(160,50,42,true);return}
    if(has("bus ambulance truck vehicle road")){
      sky(0);puff(55,28);disk(254,23);hills(67,"#519983","#256576");
      if(id==="road"){
        rect(0,68,320,36,0,grad(69,104,G,M));pines(15,72,7,.8);pines(206,72,8,.74);
        poly(W,23,104,153,67,167,67,297,104);poly(J,38,104,154,67,166,67,282,104);
        each(4,j=>{const y=69+2.5*j*j;seg(Y,1+j,160,y,160,y+1+2*j)});return
      }
      rect(0,76,320,28,0,"#304c71");seg(W,2,0,79,320,79);each(10,j=>seg(Y,2,15+j*32,97,30+j*32,97));
      if(id==="vehicle"){car(74,82,.77);car(231,82,.88,"truck")}else car(160,79,1,id);return
    }
    if(has("jet helicopter parachute")){
      sky(0);puff(49,31,.94);puff(255,76,1.3);puff(76,100,1.76);
      if(id==="parachute"){
        each(5,i=>seg(X,1.5,160+(i-2)*32,45,160+(i-2)*5,81));
        path(P,"M96 45C98 -8 222 -8 224 45Q208 33 192 45Q176 33 160 45Q144 33 128 45Q112 33 96 45",I,2.4);
        both(d=>at(160,45,d,()=>path(W,"M0 0Q16 -12 32 0Q32 -31 0 -40Z"),0,1));
        penguin(160,96,.66);return
      }
      if(id==="helicopter"){
        seg(I,3.5,146,21,146,44);seg(I,5,59,20,227,20);seg(L,1.4,74,19,122,19);dot(146,20,6,Y,I,2);
        poly(O,172,46,255,39,255,51,175,60);dot(253,43,16,0,I,2);seg(J,3.5,245,35,261,51);seg(J,3.5,245,51,261,35);dot(253,43,4,R);
        line(I,4,"M120 67L111 84M164 66L171 84M89 80Q89 85 99 85H188");
        path(O,"M96 55L117 32H172Q202 36 197 59Q193 78 164 76H115Q90 74 96 55",I,2.5);
        path(X,"M100 55L119 35H141V59H100Z",I,1.9);rect(149,37,23,20,5,L,I,1.9);rect(128,65,54,4,2,R);return
      }
      line("#ffffff80",3.3,"M9 80L136 46M38 91L155 56");
      at(164,58,1,()=>{
        path(B,"M-1 -4L-39 -42L-21 -42L25 -9ZM-72 -2L-94 -29L-76 -29L-49 -7Z",I,2);
        path(W,"M-89 -8H61Q89 -8 97 1Q100 14 50 14H-56Z",I,2.4);
        rect(-65,5,147,4,2,B);each(10,i=>dot(-42+i*10,-1,2.7,J));poly(J,66,-6,76,-6,89,-1,68,-1);
        path(B,"M-6 5L-52 34H-24L30 5Z",I,2);rect(-14,14,32,12,6,L,I,2);e(14,20,4,6,J)
      },-.25);return
    }
    if(id==="oar"){
      setPiece(T);
      at(160,52,1,()=>{rect(-83,-3,144,6,3,H,K,2);rect(-88,-5,23,10,4,A,K,2);
        path(O,"M24 -4L47 -13H90V13H47L24 4Z",K,2);seg(Y,2,45,0,82,0)},.39);return
    }
    sky(0);disk(47,28,13);puff(239,29,.76);hills(68,"#458dae","#235883");water(72);
    if(id==="raft"){
      each(5,i=>{const x=127-i*12,y=55+i*6;rect(x,y,127,10,5,A,K,2);e(x+4,y+5,6,5,H,K,1.5);dot(x+4,y+5,2,A)});
      both(d=>seg(Y,4,188+d*38,55,136+d*38,89));return
    }
    if(has("boat canoe kayak")){
      const can=id==="canoe",kay=id==="kayak";
      if(kay){
        path(O,"M57 57Q103 39 161 46Q226 38 263 57L231 72H93Z",I,2.3);e(154,49,27,6,J,I,2);
        at(157,51,1,()=>{seg(J,4,-85,0,85,0);both(d=>e(78*d,0,21,7,Y,I,2))},.38)
      }else{
        path(can?A:B,can?"M60 42Q161 65 260 42L234 73H87Z":"M87 45Q160 32 233 45L214 76H106Z",I,2.4);
        if(!can){e(160,44,71,8,H,I,2);e(160,45,59,5,A);both(d=>dot(160+d*35,62,5,W,J,1.5))}
        else line(H,3,"M65 45Q160 66 254 45");
        at(149,51,1,()=>{seg(J,5,-58,0,57,0);seg(H,3,-58,0,57,0);rect(41,-7,31,14,5,Y,I,1.8)},.5)
      }
      ripples(75,9,X,67,216,18);return
    }
    if(id==="yacht"){
      seg(I,3,161,10,161,65);path(W,"M154 14L100 56H154Z",I,1.8);path(W,"M166 8Q199 23 208 57H166Z",I,1.8);
      poly(R,166,13,185,30,166,28);path(J,"M79 61H241L209 79H108Z",I,2);seg(X,2,104,66,222,66)
    }else{
      if(id==="ship"){
        rect(94,23,9,34,2,R,I,2);rect(85,34,44,23,2,W,I,2);rect(89,38,34,6,1,J);
        each(6,i=>{const x=132+i%3*33,y=i<3?27:42;rect(x,y,32,15,1,[R,O,B,M,P,Y][i],J,1.8);each(4,j=>seg("#ffffff75",1.3,x+6+j*6,y+3,x+6+j*6,y+12))})
      }else{
        rect(78,24,50,38,4,W,I,2);rect(71,20,64,7,2,B,I,2);each(3,i=>rect(83+i*13,32,10,10,2,J));car(184,53,.57)
      }
      path(id==="ship"?J:W,"M54 56H265L233 80H78Z",I,2);seg(R,4,74,73,237,73);each(5,i=>dot(104+i*25,64,3,id==="ship"?X:B))
    }
    ripples(79,14,X,59,204,18);return
  }
  // 房屋外观与室内家具。零件词只高亮所指部位。
  case "house":case "roof":case "chimney":case "barn":case "castle":case "tower":case "arch":case "door":case "gate":case "shop":case "skyscraper":case "tent":case "chair":case "bench":case "table":case "desk":case "bed":case "shelf":{
    function timber(x,y,w,h,s=A){rect(x,y,w,h,3,s,K,1.9);seg("#ffdc9488",1.7,x+3,y+3,x+w-3,y+3)}
    function windowPane(x,y,w,h,f=X){rect(x,y,w,h,2,f,J,2);seg(J,1.5,x+w/2,y,x+w/2,y+h);seg(J,1.5,x,y+h*.51,x+w,y+h*.51)}
    function books(x,y,n){each(n,j=>{const h=21+j*5%15;rect(x+11*j,y-h,10,h,1.5,[P,O,B,T,V][j%5],I,1.6);rect(x+11*j+1,y-h+4,8,3,0,W)})}
    if(has("chair bench table desk bed shelf door")){
      setPiece("#e89149",160,82);
      if(id==="door"){
        rect(127,8,66,84,5,H,K,3);rect(132,13,56,79,2,A,K,2);windowPane(140,20,40,24,L);rect(141,58,38,25,2,"#e09c61",K,2);
        dot(178,52,4.2,Y,K,1.3);timber(112,91,96,5);return
      }
      if(id==="bed"){
        for(const [x,y]of[[69,26],[240,52]])timber(x,y,11,90-y);
        rect(81,44,54,20,9,W,J,2);rect(81,54,162,17,4,X,J,2);
        rect(116,44,123,33,6,B,J,2);rect(116,44,21,33,4,L);each(5,i=>glint(149+i*19,61,5,Y));
        timber(69,73,182,10);return
      }
      if(id==="shelf"){
        both(d=>{const x=160+72*d;path(A,"M"+x+" 67v22l"+(-d*21)+" -22Z",K,2)});
        timber(67,59,186,10,H);books(80,58,6);at(162,61,1,()=>books(0,0,3),-.31);
        path(O,"M200 38H233L229 58H205Z",I,2);sprig(217,38,.72,.69,G);sprig(216,38,.69,2.39,M);return
      }
      const chair=id==="chair",bench=id==="bench",z=chair?32:bench?81:73;
      both(d=>timber(155+d*z,52,10,39));
      if(chair||bench){
        both(d=>timber(155+d*z,chair?12:27,10,51));each(chair?3:2,i=>timber(160-z-7,chair?14+i*11:25+i*12,z*2+14,10,H));
        timber(160-z-13,53,z*2+26,12,O);return
      }
      timber(72,42,176,12,H);
      if(id==="desk"){
        rect(175,54,52,30,2,O,K,2);seg(K,2,176,69,226,69);both(d=>seg(K,3,195,69+d*7,207,69+d*7));books(102,41,5);
        line(L,4,"M202 40L214 13L192 19");rect(191,36,22,6,3,L,I,1.7);dot(185,26,6,Y);
        path(P,"M168 18Q190 2 197 29Z",I,2)
      }else{e(160,41,25,4,W,J,2);dot(152,33,8,R,I,1.7);dot(166,32,9,O,I,1.7);sprig(166,25,.46,2.62,G)}
      return
    }
    const dusk=has("tent skyscraper");sky(dusk?2:0);if(dusk)stars(53,80);disk(54,21,dusk?10:14);puff(265,29,.8);
    hills(73,dusk?"#4d4181":"#579a87",dusk?"#30436f":"#238070");rect(0,85,320,19,0,grad(85,104,dusk?J:G,dusk?I:M));
    pines(7,90,5,.95);pines(245,90,6,.8);
    if(id==="gate"){
      both(d=>at(160,86,d,()=>{each(2,j=>rect(45,-30+j*17,120,6,1,H,K,1.6));each(7,j=>rect(57+j*16,-36,8,39,3,W,A,1.5));timber(39,-51,14,56);each(5,j=>rect(3+j*7,-40+j*3,7,39-j*3,3,O,K,1.5));seg(A,5,5,-33,37,-6)},0,1));return
    }
    if(id==="arch"){
      path(H,"M74 88V56C74 -13 246 -13 246 56V88H208V56C208 17 112 17 112 56V88Z",K,2.5);
      each(9,j=>{const t=Math.PI+j*Math.PI/8;seg(A,1.8,160+48*cos(t),56+29*sin(t),160+86*cos(t),56+52*sin(t))});
      both(d=>{rect(137+67*d,83,46,8,2,O,K,2);seg(A,1.6,142+67*d,70,178+67*d,70)});penguin(160,86,.86);return
    }
    if(id==="tent"){
      seg(L,2,42,88,116,21,187,88);seg(L,2,187,21,271,88);poly(O,116,21,202,21,253,88,81,88);
      path(Y,"M64 88L116 19L176 88Z",A,2.4);poly(K,82,88,116,36,156,88);poly(P,115,37,128,82,159,88);penguin(109,87,.72);return
    }
    if(id==="skyscraper"){
      for(const [x,h,w]of[[57,46,42],[221,58,34],[91,67,40],[177,51,43],[125,84,62]]){
        rect(x,94-h,w,h,2,grad(94-h,94,"#5862b5",J),I,2);rect(x+w*.72,96-h,w*.23,h-3,1,J);
        each(Math.floor(h/9)-1,j=>each(Math.floor(w/8)-1,k=>rect(x+5+8*k,100-h+j*9,5,5,1,(j*3+k)%5?L:Y)))
      }
      seg(L,2,156,11,156,3);dot(156,3,2,R);puff(204,45,.97);return
    }
    if(has("castle tower")){
      const solo=id==="tower";
      if(!solo){
        rect(99,41,122,48,2,L,J,2.3);each(10,i=>rect(98+i*13,34,8,11,1,L,J,1.7));
        path(K,"M140 89V67Q160 41 180 67V89Z",J,2);seg(A,2,160,60,160,88)
      }
      for(const x of solo?[160]:[99,221]){
        const z=solo?1:.84;
        at(x,89,z,()=>{rect(-24,-65,48,65,3,W,J,2);rect(12,-62,11,60,1,L);path(R,"M-34 -61L0 -85L34 -61Z",K,2);
          if(solo){dot(0,-40,14,Y,J,2);seg(J,2,0,-50,0,-40,8,-37);rect(-7,-17,14,17,3,J)}
          else{each(2,j=>rect(-5,-49+j*22,10,15,4,J));seg(J,2,0,-83,0,-98);poly(Y,0,-98,20,-93,0,-87)}
        })
      }return
    }
    if(id==="shop"){
      rect(86,31,148,59,3,W,J,2);rect(87,13,146,25,4,R,J,2);rect(99,39,41,50,2,J);
      windowPane(104,46,31,40);dot(132,67,2.8,Y);rect(150,46,73,30,2,L,J,2);books(156,75,5);
      each(10,i=>rect(77+i*16.6,23,16.6,23,7,i%2?W:R,J,1.1));return
    }
    if(id==="barn"){
      rect(102,42,116,48,2,R,K,2.4);path(R,"M90 47L116 21L160 10L204 21L230 47Z",K,2.5);line(W,4,"M91 45L117 21L160 10L203 21L229 45");
      rect(129,48,62,41,2,A,W,3);line(W,3,"M130 49L189 87M130 88L189 49M160 49V89");windowPane(148,22,24,16);
      each(3,j=>rect(222+j*6,80-j*7,33,10,3,Y,A,1.4));return
    }
    const chim=id==="chimney",roof=id==="roof";
    if(chim){puff(197,19,.54,W);puff(226,14,.48,W)}
    rect(111,41,99,48,2,W,A,2);rect(184,20,17,28,2,chim?Y:A,K,2);rect(180,17,25,7,1,chim?Y:A,K,2);
    path(roof?Y:R,"M91 49L160 11L230 49Z",K,2.4);seg(roof?W:P,2,109,44,159,18,211,44);
    rect(145,59,28,30,2,A,K,2);dot(166,75,2.7,Y);both(d=>windowPane(151+d*33,59,18,19));return
  }
  // 穿戴物。相近的手套、帽子和外套在图中突出区分部位。
  case "bag":case "bracelet":case "cap":case "hat":case "scarf":case "coat":case "jacket":case "shirt":case "skirt":case "pants":case "jeans":case "glove":case "mitten":case "boot":case "shoe":case "sock":{
    const coat=id==="coat",shirt=id==="shirt",jeans=id==="jeans",mit=id==="mitten",boot=id==="boot",cap=id==="cap";
    setPiece(P);
    at(160,51,1,()=>{
      if(id==="bag"){
        line(L,6,"M-24 -13Q-24 -41 0 -41Q24 -41 24 -13");
        path(B,"M-38 -19H38L44 35H-44Z",I,2.3);rect(-39,-23,78,8,3,L,I,2);
        line(X,3,"M-24 -16Q-21 10 0 10Q21 10 24 -16");glint(0,22,9,Y);return
      }
      if(id==="bracelet"){
        each(18,i=>{const a=i*TAU/18,x=50*cos(a),y=29*sin(a);dot(x,y,8.7,[P,Y,T,V][i%4],I,1.9);dot(x-2.4,y-3,2.4,W)});
        path(Y,"M0 27C-12 17 -19 32 0 43C19 32 12 17 0 27",A,1.6);return
      }
      if(has("hat cap")){
        if(cap){
          path(R,"M-51 13C-51 -44 26 -49 34 11Z",I,2.5);line("#9c3656",2,"M-10 -30Q-34 -23 -31 12M-10 -30Q4 -23 5 12");
          dot(-10,-30,5,P,I,2);path(R,"M-51 13Q-18 8 34 9Q85 25 61 32Q39 34 12 23H-41Z",I,2.5);
          line(P,2.2,"M10 17Q40 25 63 27");glint(19,-2,8,Y)
        }else{
          e(0,17,75,18,O,I,2.6);path(Y,"M-39 16L-32 -24Q-28 -36 0 -30Q28 -36 32 -24L39 16Q0 26 -39 16",I,2.3);
          path(P,"M-38 1Q0 9 37 1L39 15Q0 22 -39 15Z");dot(26,8,9,W,R,1.6);dot(26,8,4,O)
        }return
      }
      if(id==="scarf"){
        both(d=>at(d*15,-16,1,()=>{rect(-12,0,24,51,4,R,I,2);each(3,i=>rect(-12,19+i*10,24,5,0,Y));each(6,i=>seg(H,2,-10+i*4,50,-10+i*4,58))},-d*.28));
        e(0,-21,43,19,"#ce4252",I,2);e(0,-24,31,9,K);path(R,"M-43 -22Q0 4 43 -22L41 -2Q0 21 -41 -2Z",I,2.3);line(Y,4,"M-38 -12Q0 8 38 -12");return
      }
      if(has("coat jacket shirt")){
        const f=shirt?W:coat?"#eeb769":B,h=coat?43:shirt?34:26;
        both(d=>at(0,0,d,()=>{
          path(f,"M0 -37H17L37 -29L56 17L39 24L28 0V"+h+"H0Z",I,2.2);
          path(shirt?L:coat?A:J,"M0 -25L16 -38L24 -25L11 -13Z",I,1.8);
          seg(shirt?L:coat?A:J,5,40,19,53,13);
          if(!shirt){rect(10,h-23,12,12,2,coat?O:D,I,1.4);seg(Y,2,11,h-20,20,h-20)}
        },0,1));
        if(shirt||coat){each(5,j=>dot(0,-14+j*10,2.7,shirt?J:K));if(coat)seg(A,4,-25,5,25,5)}
        else{seg(X,2,0,-23,0,22);rect(-3,-16,6,10,2,Y,I,1.5);rect(-28,21,56,6,2,D,I,1.5)}
        return
      }
      if(id==="skirt"){
        path(P,"M-26 -31H26L54 27Q0 48 -54 27Z",I,2.5);rect(-27,-36,54,11,3,V,I,2);
        each(7,j=>seg("#c94b88",2,(j-3)*7,-21,(j-3)*14,33-Math.abs(j-3)*2));line(W,3,"M-49 21Q0 38 49 21");return
      }
      if(has("jeans pants")){
        path(jeans?B:"#d5a076","M-28 -40H28L31 40H9L0 -11L-9 40H-31Z",I,2.5);
        const k=jeans?L:K;seg(k,3,-26,-33,26,-33);dot(0,-36,2.6,Y);
        both(d=>at(0,0,d,()=>{line(k,2,"M14 -32Q14 -18 27 -18");seg(k,3,11,34,29,34);
          if(jeans){seg(Y,1,25,-10,27,29);seg(Y,2,8,-39,8,-31)}},0,1));return
      }
      if(mit||id==="glove"){
        const f=mit?R:T;
        if(mit)path(f,"M-18 32Q-30 -1 -20 -29Q-14 -44 8 -42Q29 -40 24 -5Q37 -22 44 -12Q55 -3 17 31Z",I,2.6);
        else path(f,"M-20 30L-27 -22Q-23 -34 -16 -24L-11 -9L-14 -35Q-8 -45 -2 -35L0 -12L2 -42Q9 -49 14 -40L13 -12L19 -32Q27 -41 31 -28L24 0Q41 -21 46 -9Q50 -1 18 30Z",I,2.4);
        rect(-24,26,46,14,4,mit?Y:W,I,2);each(7,i=>seg(mit?O:B,1.6,i*6-19,30,i*6-19,37));if(mit)snow(0,-9,15);return
      }
      if(id==="sock"){
        path(W,"M-29 -39H4V6L35 17Q52 30 35 41L17 42L-22 27Q-38 24 -29 5Z",I,2.5);
        path(P,"M-29 5Q-9 6 -22 27Q-36 24 -29 5M35 17Q23 21 24 41L36 40Q53 30 35 17");
        both(d=>seg(P,5,-27,-28+d*5,1,-28+d*5));return
      }
      if(boot){
        path(A,"M-42 -39H-4L3 6L35 14Q49 16 50 31H-43Z",I,2.5);
        rect(-46,-42,46,12,3,H,I,2.2);rect(-42,-10,42,8,2,K);rect(-15,-12,11,11,1,0,Y,2.7);
        rect(-44,28,96,9,3,K,I,2);rect(-44,36,25,6,1,J);return
      }
      path(B,"M-55 -16Q-32 -5 -17 -24L18 3Q55 9 55 23H-56Z",I,2.4);rect(-58,20,115,10,4,W,I,2.2);
      each(4,i=>{const x=-19+i*8,y=-10+i*6;seg(X,2.6,x,y,x+8,y-7);seg(X,2.6,x+2,y-8,x+8,y+1)});glint(-39,6,9,Y)
    });return
  }
  // 餐具和盛器。用杯口、杯身、把手以及用途区分名称。
  case "barrel":case "bucket":case "basket":case "bottle":case "jar":case "vase":case "beaker":case "funnel":case "bowl":case "plate":case "cup":case "saucer":case "mug":case "kettle":case "teapot":case "pan":case "faucet":case "fork":case "spoon":case "knife":{
    const sau=id==="saucer",mug=id==="mug",tea=id==="teapot",jar=id==="jar";
    setPiece(T);
    at(160,51,1,()=>{
      const metal=grad(-23,32,X,L,"#649ae2"),china=grad(-24,37,W,"#e6f5ff",L);
      if(id==="barrel"){
        path(A,"M-33 -31Q-44 0 -33 34Q0 46 33 34Q44 0 33 -31Z",I,2.2);
        each(5,i=>{let x=(i-2)*11;line(K,1.7,"M"+x+" -30Q"+x*1.32+" 1 "+x+" 34")});
        both(d=>path(L,"M-38 "+(d*19-5)+"q38 7 76 0v8q-38 7 -76 0Z",I,1.7));
        e(0,-31,33,7,H,K,2);return
      }
      if(id==="bucket"||id==="basket"){
        let b=id==="basket";
        line(b?O:X,b?7:3,b?"M-43 -3C-41 -55 41 -55 43 -3":"M-33 -13Q0 -67 33 -13");
        path(b?O:metal,b?"M-57 -8H57L44 35H-44Z":"M-36 -16H36L27 36H-27Z",I,2.3);
        if(b){each(9,j=>seg(A,3,(j-4)*12,-3,(j-4)*10,33));each(4,j=>seg(H,4,-52+3*j,j*10,52-3*j,j*10));rect(-61,-13,122,9,3,H,K,2)}
        else{e(0,-16,37,7,J,X,2);e(0,-15,32,5,T);line(X,3,"M-22 -4L-17 26");rect(-12,-41,24,8,4,A,I,2)}
        return
      }
      if(jar||id==="bottle"){
        path("#aaf2ff55",jar?"M-26 -30Q-35 -24 -35 -17V28Q-35 38 -25 38H25Q35 38 35 28V-17Q35 -24 26 -30Z":"M-9 -33V-18Q-24 -11 -24 -4V32Q-24 39 -17 39H17Q24 39 24 32V-4Q24 -11 9 -18V-33Z",X,2.2);
        if(jar){
          rect(-31,-15,62,49,6,"#e84268");rect(-33,-40,66,12,4,P,I,2);each(9,i=>seg(R,2,-26+i*6,-36,-26+i*6,-31));e(0,7,19,14,W);
          dot(-3,8,6,R);dot(4,8,5,P);seg(M,2,-1,4,0,-1,4,2)
        }else{rect(-12,-41,24,10,3,B,I,2);rect(-21,-3,42,39,6,B);rect(-24,6,48,19,3,X);path(T,"M0 8Q-13 22 0 23Q13 22 0 8")}
        line(W,2.7,jar?"M-25 -17V18":"M-14 -3V13");return
      }
      if(id==="vase"){
        for(let j=0;j<3;j++){
          let x=(j-1)*26,y=j===1?-35:-24;seg(M,2,0,13,x,y);each(6,i=>dot(x+8*cos(i*TAU/6),y+8*sin(i*TAU/6),6,[V,P,O][j]));dot(x,y,5,Y)
        }
        path(china,"M-16 -10H16Q10 1 21 10Q35 26 18 39H-18Q-35 26 -21 10Q-10 1 -16 -10",I,2.5);
        line(B,4,"M-24 20Q0 29 24 20M-20 33Q0 39 20 33");return
      }
      if(id==="beaker"){
        path("#afeeff45","M-46 -33H32V33Q32 39 24 39H-24Q-32 39 -32 33V-25Z",X,2.5);
        rect(-29,0,58,36,4,B);e(0,1,29,4,T);each(6,i=>seg(X,2,29,-19+i*9,i%2?18:12,-19+i*9));seg(W,3,-22,-15,-22,16);return
      }
      if(id==="funnel"){
        path(metal,"M-52 -29H52L8 9V33L-8 41V9Z",I,2.4);e(0,-29,53,10,J,X,2.4);e(0,-29,24,4.5,I);line(X,3,"M-26 -13L-3 7V30");return
      }
      if(has("bowl plate pan")||sau||id==="cup"||mug){
        if(id==="pan"){
          seg(J,17,31,7,90,-26);seg(L,6,31,5,59,-11);dot(87,-24,4,I);
          e(-15,10,62,25,J,L,2);e(-15,5,62,23,I,L,2);e(-15,5,48,17,J);e(-12,4,26,11,X);e(-8,1,11,8,O);shine(-11,-1);return
        }
        if(id==="plate"){e(0,9,75,26,china,I,2);e(0,2,76,26,X,L,2);e(0,2,53,17,W,B,3);e(0,1,48,13,X,L,1);return}
        const bowl=id==="bowl";
        if(!bowl&&!mug){e(-5,28,58,11,sau?O:L,I,2);e(-5,25,58,10,sau?Y:X,sau?O:B,1.9)}
        at(bowl?0:-8,mug?-4:0,1,()=>{
          if(!bowl)e(33,1,20,18,0,china,8);
          if(mug){rect(-32,-26,64,68,8,grad(-28,39,P,R),I,2.3);glint(0,7,18,Y);e(0,-26,32,7,K,W,3)}
          else{
            const w=bowl?55:39,y=bowl?-8:-12;
            rect(-19,bowl?27:20,38,8,3,L,I,2);path(china,"M"+(-w)+" "+y+"Q"+(-w+4)+" "+(bowl?32:24)+" 0 "+(bowl?32:24)+"Q"+(w-4)+" "+(bowl?32:24)+" "+w+" "+y+"Z",I,2);
            e(0,y,w,10,bowl?O:A,X,3);line(B,3,bowl?"M-47 6Q0 22 47 6":"M-32 2Q0 14 32 2");
            if(bowl)each(6,i=>e(-30+i*12,-9+i%2*3,4,2.4,i%2?M:W))
          }
        });return
      }
      if(tea||id==="kettle"){
        if(tea)e(40,7,20,20,0,X,7);else{line(L,7,"M-30 -1Q-32 -42 0 -42Q32 -42 30 -1");line(O,8,"M-17 -38Q0 -45 17 -38");
          line(X,2,"M-55 -20q-7 -5 0 -10t0 -11M-67 -15q-7 -5 0 -11")}
        path(tea?china:metal,"M-22 11Q-49 17 -52 -9L-68 -10Q-48 30 -27 25Z",I,2);
        if(tea)e(0,11,40,28,china,I,2.3);else path(metal,"M-21 -11Q-44 0 -40 32Q0 43 40 32Q44 0 21 -11Z",I,2.3);
        e(0,-12,25,5,tea?B:R,I,2);dot(0,-20,6,tea?B:R,I,2);if(tea){each(6,i=>dot(7*cos(i*TAU/6),10+7*sin(i*TAU/6),5,P));dot(0,10,5,Y)}else seg(X,4,-27,9,-29,24);return
      }
      if(id==="faucet"){
        line(L,20,"M-57 1H18Q40 1 40 19");line(W,3,"M-51 -4H18Q40 -4 40 9");rect(-64,-19,12,39,3,J,L,2);
        rect(-18,-22,18,34,3,L,J,2);rect(-39,-31,60,10,4,R,I,2);dot(-9,-26,8,X,J,2);rect(26,15,28,8,2,J,L,2);
        path(T,"M40 26Q25 45 40 45Q55 45 40 26");return
      }
      at(0,0,1,()=>{
        rect(-77,-6,98,12,6,china,I,2);
        if(id==="spoon"){e(43,0,34,19,china,I,2);e(44,1,26,14,L);line(X,3,"M26 -5Q45 -16 60 -4")}
        else if(id==="fork"){path(L,"M15 -4L33 -15H42V15H33L15 4Z");each(4,j=>seg(X,4,38,j*9-13.5,76,j*9-13.5))}
        else{rect(-78,-8,66,16,5,K,I,2);both(d=>dot(-45+d*18,0,2,L));path(china,"M-10 -8H54Q76 -8 80 12H-10Z",I,1.9);seg(X,3,-6,8,71,8)}
      },-.42)
    });return
  }
  // 工具图鉴。钉类、斧锤、长短柄和机械支点分别刻画。
  case "abacus":case "axe":case "broom":case "chain":case "hammer":case "ladder":case "nail":case "tack":case "screw":case "needle":case "pliers":case "scythe":case "spade":case "stapler":case "tripod":case "sundial":case "lantern":case "torch":{
    const ax=id==="axe",ham=id==="hammer",tack=id==="tack",scr=id==="screw",br=id==="broom";
    if(id==="sundial"){
      sky(0);disk(70,20,14);hills(86);rect(0,83,320,21,0,M);
      e(162,73,98,25,A,K,2);e(162,67,99,25,H,K,2);
      each(24,i=>{const a=i*TAU/24;seg(K,i%3===0?2.8:1.5,162+93*cos(a),67+22*sin(a),162+78*cos(a),67+17*sin(a))});
      poly("#63417390",137,67,163,60,246,78);path(W,"M127 66H163V19Z",K,2);seg(K,1.7,163,19,164,67);return
    }
    setPiece(Y,160,78);
    at(160,51,1,()=>{
      const metal=grad(-28,24,X,L,"#6399cc");
      if(id==="abacus"){
        rect(-75,-38,150,76,6,K,A,3);rect(-67,-31,134,62,2,I);
        each(10,i=>{const x=i*14-63;seg(L,2,x,-31,x,30);
          e(x,i%3===1?-15:-26,6.4,4.1,O);
          each(4,j=>e(x,j*7.5+(j<i%5?-2:5),6.4,3.3,i%2?T:Y))
        });rect(-70,-10,140,5,1,A);return
      }
      if(id==="chain"){
        at(0,0,1,()=>{each(7,i=>{const x=i*23-69;rect(x-18,-11,36,22,10,0,J,9);rect(x-18,-11,36,22,10,0,i%2?Y:L,6)});
          each(6,i=>{const x=i*23-69;seg(i%2?Y:L,5.6,x+9,-11,x+11,-11)})},-.34);return
      }
      if(id==="ladder"){
        at(0,0,1,()=>{each(6,i=>rect(-24,i*14-37,48,6,1,Y,K,1.5));both(d=>rect(d*24-4,-45,8,90,2,O,K,2))},.25);return
      }
      if(id==="tripod"){
        for(const x of [-47,0,47]){seg(L,5,0,-10,x,38);seg(J,7,x*.55,16,x,38);dot(x,38,4,Y)}
        rect(-16,-44,22,11,2,J,I,2);rect(-28,-37,56,32,5,L,I,2.2);rect(-28,-31,56,17,1,J);
        dot(6,-20,14,X,I,2);dot(6,-20,11,B,I,2);dot(6,-20,8,I);dot(10,-24,3,X);dot(-17,-30,2.9,R);return
      }
      if(id==="lantern"){
        e(0,-28,15,17,0,Y,2.5);glow(0,4,68,"#ff664981");e(0,2,42,32,grad(-30,35,R,Y,R),K,2);
        each(5,i=>e(0,2,6+i*7,31,0,"#cf483684",1.8));both(d=>rect(-21,31*d-2,42,9,2,Y,K,2));
        each(5,i=>seg(O,2,i*4-8,35,i*5-10,45));return
      }
      if(id==="torch"){
        glow(0,-21,67,"#ff75476e");
        path(A,"M-13 0H13L6 43H-6Z",K,2.1);each(4,i=>seg(H,2,-9,5+7*i,7,11+7*i));
        path(R,"M-15 4Q-31 -3 -21 -26Q-18 -15 -13 -17Q-9 -38 5 -45Q0 -35 14 -21L22 -32Q30 -11 14 4Z");
        path(Y,"M-9 4Q-17 -6 -6 -14L-1 -9L4 -28Q17 -8 10 4Z");rect(-17,2,34,8,2,L,I,2);return
      }
      if(id==="stapler"){
        rect(-67,23,135,13,5,J,L,2);rect(26,17,32,6,2,X);rect(-59,-4,23,34,4,B,I,2);
        at(-55,2,1,()=>{rect(0,-3,117,17,3,metal,I,2.4);
          path(R,"M-7 0Q-7 -21 11 -22H109Q123 -18 123 0Z",I,2);dot(6,1,5,L,I,1.6);seg(P,3,17,-16,101,-16)},-.2);return
      }
      if(id==="pliers"){
        path(metal,"M-59 -15Q-43 -30 2 -4L36 11L30 18L-11 4L-34 -7H-58Z",I,2);
        path(metal,"M-59 15Q-43 30 2 4L36 -11L30 -18L-11 -4L-34 7H-58Z",I,2);
        both(d=>at(0,0,1,()=>{line(I,14,"M21 11Q53 31 81 25");line(R,11,"M21 11Q53 31 81 25")},0,d));
        dot(-4,0,13,L,I,2);dot(-4,0,6,J);return
      }
      at(0,0,1,()=>{
        if(id==="scythe"){
          rect(-85,6,151,8,3,H,A,2);seg(A,6,-36,7,-36,-14);path(metal,"M54 7Q68 -30 3 -46Q73 -39 70 13Z",I,2);return
        }
        if(ham||ax){
          rect(-64,-6,114,14,5,H,K,2);
          path(metal,ax?"M26 -24H55Q54 12 76 31Q42 43 5 31Q28 14 26 -24":"M29 -32H55V-21H50V9Q49 19 22 32L30 15V-19H26Z",J,2.3);
          if(ax)line(X,4,"M13 30Q42 38 68 30");else line(J,2,"M26 28L39 13");
          seg(A,2,-58,0,15,0);return
        }
        if(id==="spade"||br){
          rect(-65,-4,103,8,4,H,A,2);
          if(br){path(Y,"M18 -11L66 -28Q77 0 66 28L18 11Z",K,2);each(7,i=>seg(O,2,21,i*3-9,67,i*8-24));rect(21,-15,9,30,3,R,K,1.5)}
          else{path(0,"M-60 0L-78 -15V15Z",A,6);path(metal,"M25 -24H61Q75 -21 81 0Q75 21 61 24H25Z",J,2);rect(22,-5,37,10,4,L,J,2)}
          return
        }
        if(id==="needle"){
          path(L,"M-60 -4L25 -2L93 0L25 2L-60 4Q-80 0 -60 -4",X,1.3);e(-57,0,8,2.5,I);
          line(P,2.5,"M-57 0Q-69 -12 -84 7Q-102 24 -74 28Q-37 29 -57 0");return
        }
        const x=tack?-22:-55,r=scr?10:6,h=tack?44:74;
        path(metal,"M"+x+" "+(-r)+"H"+(h-25)+"L"+h+" 0L"+(h-25)+" "+r+"H"+x+"Z",J,2.2);
        if(scr)each(9,i=>seg(X,3,-43+10*i,11,-36+10*i,-11));
        rect(x-11,tack?-32:-21,14,tack?64:42,4,tack?R:metal,I,2);
        if(scr)seg(I,4,x-12,0,x-5,0)
      },id==="scythe"?.1:ax||ham?-.35:id==="needle"?-.26:tack?.53:.22)
    });return
  }
  // 随身物件、乐器、身体部位和矿物。
  case "amethyst":case "sapphire":case "bone":case "tooth":case "eye":case "tear":case "ball":case "battery":case "bongo":case "maraca":case "screen":case "scroll":case "shield":case "sword":case "wand":case "robot":{
    const tear=id==="tear",ame=id==="amethyst";
    setPiece(ame?V:B);
    at(160,51,1,()=>{
      if(ame){
        for(const [x,y,z,a] of [[-11,31,.74,-.83],[16,30,.79,.85],[7,34,.63,.55],[0,34,1,.12],[-11,36,.52,-.31]])at(x,y,z,()=>{
          path(V,"M-18 0V-54L0 -79L18 -54V0Z",I,2);poly(D,0,-53,18,-54,18,0,-3,0);poly("#e8caff",0,-79,-18,-54,0,-53);poly(P,0,-79,0,-53,18,-54);seg(X,2,-14,-49,-14,-10)
        },a);
        glint(12,-39,7);return
      }
      if(id==="sapphire"){
        e(0,10,33,29,0,O,9);e(0,10,33,29,0,Y,5);
        path(B,"M-36 -22L-19 -39H19L36 -22L0 12Z",L,2);poly(D,-36,-22,-13,-22,0,11,14,-22,36,-22,0,12);
        poly(T,-19,-38,-13,-22,-36,-22);poly(L,-13,-22,0,-38,14,-22);poly(X,19,-38,14,-22,35,-22);glint(-18,-31,10);return
      }
      if(id==="bone"){
        at(0,0,1,()=>{path(grad(-22,24,W,X,L),"M-43 -10C-48 -39 -86 -19 -68 0C-87 18 -47 37 -43 11Q0 7 43 11C48 39 86 20 68 0C86 -19 48 -39 43 -10Q0 -6 -43 -10",J,2.3);
        line(W,3,"M-40 -5H25M-65 -14Q-62 -18 -55 -17")},-.34);return
      }
      if(id==="tooth"){
        path(grad(-37,40,W,X,L),"M-32 4C-50 -29 -24 -46 -4 -34Q1 -31 8 -35C34 -46 46 -20 30 6Q23 42 13 42C6 42 10 10 0 11C-11 11 -6 42 -14 42Q-25 42 -32 4",J,2.6);
        line(L,2.8,"M-14 -35Q-4 -29 7 -28");glint(-21,-19,8,W);return
      }
      if(id==="eye"||tear){
        at(0,tear?-13:0,tear?.79:1,()=>{
          path(X,"M-58 0Q0 -62 58 0Q0 56 -58 0",J,3);dot(0,-1,27,T,J,2);dot(0,-1,16,I);dot(-6,-8,6,W);dot(4,-2,3.5,W);
          line("#5474b7",4,"M-58 0Q0 -62 58 0");
          if(tear){path(B,"M42 14C29 34 18 41 24 53C33 72 68 56 56 36Z",L,2);shine(34,43)}
        });return
      }
      if(id==="ball"){
        dot(0,0,42,grad(-41,43,Y,O,"#de553b"),I,2);
        line(K,2.6,"M-42 0H42M0 -42V42M-28 -31Q-4 0 -28 31M28 -31Q4 0 28 31");shine(-10,-22);return
      }
      if(id==="battery"){
        rect(53,-11,13,22,3,L,I,2);rect(-59,-24,116,48,7,grad(-24,24,L,J,I),I,2);rect(20,-24,37,48,5,grad(-24,24,Y,O,A),I,2);
        seg(X,4,-47,0,-30,0);seg(X,4,31,0,46,0);seg(X,4,38,-8,38,8);poly(Y,-8,-17,5,-17,-3,-2,10,-2,-12,18,-7,4,-18,4);return
      }
      if(id==="bongo"){
        rect(-23,-9,38,12,3,L,I,2);both(d=>at(37*d,d*4,d===1?.78:1,()=>{
          path(A,"M-37 -19H37L28 37H-28Z",I,2);rect(-30,27,60,9,3,K,I,2);each(4,i=>rect(i*18-29,-14,4,26,2,L,J,1));
          e(0,-15,39,13,Y,K,2);e(0,-21,39,13,H,I,2);e(0,-21,34,10,W)
        },-.1*d));return
      }
      if(id==="maraca"){
        both(d=>at(d*34,-6,1,()=>{
          rect(-5,-8,10,63,5,H,I,2);e(0,-10,22,29,d===1?T:R,I,2);
          line(Y,8,"M-21 -13Q0 -3 21 -13M-16 2Q0 10 16 2");shine(-9,-25)
        },d*.57));return
      }
      if(id==="screen"){
        rect(-9,18,18,21,2,L,I,2);rect(-37,35,74,8,4,X,I,2);rect(-66,-42,132,68,8,J,L,2);rect(-60,-36,120,54,3,grad(-36,18,D,L));
        poly(B,-59,18,-22,-19,-4,3,12,-11,43,18);poly(T,-3,18,32,-18,60,9,60,18);dot(10,-23,7,Y);dot(56,22,1.7,T);return
      }
      if(id==="scroll"){
        path(H,"M-59 -31H61V33H-59Z",K,2);each(5,i=>seg(A,2.4,-38,-18+i*9,i===4?8:40,-18+i*9));
        both(d=>{const x=d*56;rect(x-5,-43,10,86,3,A,K,2);rect(x-8,-34,16,68,5,Y,K,2);seg(W,2,x-3,-26,x-3,26)});dot(26,20,10,R,K,1.6);glint(26,20,6,Y);return
      }
      if(id==="shield"){
        path(B,"M0 -44Q20 -30 42 -30Q46 22 0 43Q-46 22 -42 -30Q-20 -30 0 -44Z",Y,4);
        path(D,"M0 -40Q17 -29 39 -28Q40 18 0 39Z");glint(0,-3,25,Y);return
      }
      if(id==="sword"||id==="wand"){
        at(0,0,1,()=>{
          if(id==="sword"){
            rect(-72,-5,43,10,4,A,K,2);dot(-71,0,7,Y,I,2);path(L,"M-33 -10H55L76 0L55 10H-33Z",J,2);
            poly(X,-31,0,74,0,53,-10,-31,-10);rect(-37,-23,9,46,4,Y,I,2);dot(-33,0,7,O,K,2)
          }else{
            rect(-75,-4,133,8,4,V,I,2);each(4,i=>seg(P,2,-68+i*7,-3,-72+i*7,3));
            const p=[];each(10,j=>{const a=j*TAU/10,r=j%2?10:23;p.push(54+r*cos(a),r*sin(a))});poly(Y,...p);glint(54,0,9,W);glint(31,-18,8,T);glint(77,25,6,P)
          }
        },-.42);return
      }
      seg(L,3,0,-24,0,-41);dot(0,-41,5,R,I,2);
      both(d=>{rect(d*14-6,21,12,19,3,B,I,2);rect(d*16-10,34,20,8,4,L,I,2);seg(B,9,d*19,13,d*38,21,d*49,4);dot(38*d,21,7,L,I,2);dot(49*d,3,8,T,I,2)});
      rect(-24,4,48,27,7,X,I,2);rect(-14,11,28,10,2,B);each(3,i=>dot(-8+i*8,16,2.6,[R,Y,T][i]));
      rect(-36,-33,72,41,12,L,I,2);rect(-28,-27,56,28,8,J);both(d=>rect(d*12-3,-20,6,13,3,T));line(X,1.8,"M-4 -8Q0 -5 4 -8")
    });return
  }
  }
}

function feedbackGloss29(tip,w,mid,y,h,inner){
  const size=clamp(h*.086,15,28),sub=clamp(h*.056,13,17),step=Math.ceil(sub*1.27);
  const lines=tip.groups.length?senseLines29(tip.groups,inner-8,sub):[];
  const min=h*.39+clamp(h*.069,12,21)*.72+3,max=h*.659-3;
  const show=lines.length>0&&lines.length<=2&&lines.length*step+size*1.13<=max-min;
  const pos=w.pos+'   '+w.meaning;
  if(!lines.length||show){
    const lead=show?(min+max-lines.length*step)*.5:h*.52;
    label(pos,mid,y+lead,size,CYAN,'center',790,inner);
    if(show)lines.forEach((ln,j)=>label(ln,mid,y+lead+size*.58+step*(j+.5),sub,'#d3e3ff','center',640,inner));
    return;
  }
  const id='box23_tipMore',more='共 '+tip.count+' 义  ›';
  const width=tip.count>=10?86:76,gap=10;
  const labelW=Math.min(inner-width-gap,sizeText25(pos,size,790)+1),left=mid+(labelW+gap-width)/2;
  const lead=y+h*.543,hh=clamp(h*.17,26,38);
  label(pos,left-gap-labelW*.5,lead,size,CYAN,'center',790,labelW);
  round20(left,lead-hh*.5,width,hh,10,hover===id?'#306287':'#1a426a','#4b8db0',1);
  label(more,left+width*.5,lead,13,'#bdfff7','center',740,width-5);
  area(id,'查看全部 '+tip.count+' 个义项。'+senseDescription29(w),left,lead-hh*.5,width,hh,()=>tipView29(mode.box23,-1));
}
function chestFeedback23(b,top,bottom){
  const q=b.q,w=q.w,r=b.result,ok=r.ok,ink=r.manual?CYAN:ok?GOOD:'#ffadb9';
  const cfg=CONFIG.memoryTips29,mid=W*.5,width=Math.min(W-24,cfg.maxWidth),x=(W-width)/2;
  const full=Math.min(bottom-top,cfg.maxHeight),y=(top+bottom-full)/2,inner=width-28;
  const tip=memoryTip29(b),gap=clamp(full*.023,6,14);
  const bh=clamp(full*.146,cfg.minTap,57),by=y+full-gap*1.32-bh;
  const th=clamp(full*.113,cfg.minTap,cfg.barHeight),tw=Math.min(cfg.barWidth,inner),ty=by-gap*1.15-th;
  const h=ty-y-gap*.55;
  chestPanel23(x,y,width,full,ink);
  r.tipBounds29={x,y,w:width,h:by-gap*.35-y};
  if(r.tipView29){
    // 查关联词时不显示原卡片的下一词和标熟按钮，避免把原题误标为熟词。
    tipDictionary29(b,x,y,width,by-y-gap);
    const back=Math.min(inner,380);
    chestCTA23('tipReturn','返回 '+w.word+' 的贴士',mid-back/2,by,back,bh,true);
    return;
  }
  if(r.tipOpen29){
    memorySheet29(b,tip,x,y,width,h);
  }else{
  const show=(s,t,sz,c=WHITE,weight=700)=>label(s,mid,y+h*t,sz,c,'center',weight,inner);
  let verdict=r.manual?'已移入永久记忆':ok?'答对了！':'再看一遍，下次试试！';
  if(!r.manual&&!ok&&r.chosen>=0&&q.options)verdict=tip.diff||verdict;
  if(!r.manual&&!ok&&b.typed&&!q.options){
    const filled=fillSpell241(q.mask,b.typed);
    if(!filled.includes('_')){
      const paired=tip.others.find(v=>spellForm(v)===filled);
      verdict='你拼成了 '+filled+(paired?'（'+paired.meaning+'）':'')+'  ·  再看正确写法';
    }
  }
  if(r.progress253)verdict+='  ·  '+r.progress253;
  // 常常在反馈卡上陪读。仅当两侧余量足够时绘制，窄屏优先保证单词和错误说明可读。
  const tagSize=clamp(h*.064,12,20);
  font(tagSize,760);
  const free=inner-g.measureText(verdict).width,s=Math.min(h*.074,free*.26,36);
  if(s>14){
    g.save();g.translate(x+17+s*.66,y+h*.089+Math.sin(time*3)*1.4);
    g.rotate(-.11+.055*Math.sin(time*2.4));g.scale(s/108,s/108);
    candyHead20(true);g.restore();
    const xx=x+width-17-s*.66,yy=y+h*.089;
    if(ok||r.manual){
      starPin(xx,yy,s*.46,'#ffcd33','#fff298');
      glint7(xx-s*.4,yy-s*.29,s*.19,WHITE,.17);
    }else icon('heart',xx,yy,s,ink);
  }
  show(verdict,.09,tagSize,ink,760);
  show(w.word,.245,Math.min(54,h*.176),WHITE,900);
  show(w.phonetic,.39,clamp(h*.069,12,21),'#b5c7ef',650);
  feedbackGloss29(tip,w,mid,y,h,inner);
  exampleLine25(w,'box23_example',mid,y+h*(tip.groups.length?.761:.715),inner,h*.21,clamp(h*.073,12,20));
  show((r.detail||'').replace(' · 错词  '+w.word+' · '+w.meaning,''),.922,clamp(h*.061,12,18),GOLD,730);
  }
  memoryBar29(b,tip,mid-tw*.5,ty,tw,th);
  const go=b.unlocked24&&canGo24(),mark=canMark256(b);
  const cw=Math.min(inner-8,mark?(go?660:565):(go?542:423));
  chestButtons25(b,(W-cw)/2,by,cw,bh,go,mark);
}
function chestState24(b,i){
  const list=b.retrying24?b.retryResults24:b.results24;
  return list?.[i]||'';
}
function chestWrongWords24(b){
  return [...new Set((b.finalWrongIds24||b.retryWrongIds24||b.wrongIds24||[]))].map(id=>byId.get(id)).filter(Boolean);
}
function chestWrongSummary24(b,max=120){
  const words=chestWrongWords24(b),parts=[];let n=0;
  for(const w of words){const s=w.word+' · '+w.meaning;if(n+s.length+(parts.length?2:0)>max)break;parts.push(s);n+=s.length+(parts.length>1?2:0)}
  return parts.join('  / ')+(parts.length<words.length?'  / …':'');
}
function drawChest23(){
  const b=mode.box23,task=b.page==='task',mid=W/2;
  g.save();g.lineCap=g.lineJoin='round';
  skyBackdrop20(true);
  rect(0,0,W,H,task?vert(0,H,'#0c143877','#0a103ccb','#060a2de6'):vert(0,H,'#150c3a4a','#17164920','#14143d21'));
  if(!task)drawGuard24(b);
  else{
    const hd=clamp(H*.061,22,44),x=clamp(W*.036,11,48),pw=Math.min(W*.67,540);
    chestBack23(hd);
    label((b.retrying24?'错词再测 · ':'')+b.q.title,mid,hd,Math.min(23,hd*.68),WHITE,'center',820,W*.48);
    label((b.index+1)+' / '+b.count,W-x,hd,Math.min(21,hd*.65),CYAN,'right',810,W*.21);
    const step=pw/Math.max(1,b.count),m=mid-pw/2;
    for(let i=0;i<b.count;i++){
      const state=chestState24(b,i),color=state==='manual'?CYAN:state==='wrong'?'#ff486f':state==='correct'?GOOD:i===b.index?GOLD:'#43588b';
      round20(m+step*i+1.5,hd*1.78,step-3,5,3,color);
    }
    if((b.wrongIds24?.length||b.retryWrongIds24?.length)&&!b.result){
      label('错词 '+(b.retrying24?b.retryWrongIds24.length:b.wrongIds24.length),mid+pw/2,hd*2.04,12,PINK,'right',700,pw*.34);
    }
    const top=hd*2.38,bt=H-clamp(H*.04,10,32);
    if(b.result)chestFeedback23(b,top,bt);
    else if(b.q.kind==='choice'||b.q.kind==='cloze')chestQuestion23(b,top,bt);
    else chestSpelling23(b,top,bt);
  }
  g.restore();
}
function report23(x,base,w,list,row){
  const m=save.mem23,small=w<460;
  if(!mode.report23){
    const levels=[0,0,0,0,0,0];let seen=0,lapses=0;
    for(const a of list){levels[a.lv23]++;if(explored14(a))seen++;lapses+=a.lapses23}
    mode.report23={levels,seen,lapses};
  }
  const {levels,seen,lapses}=mode.report23;
  const inks=['#92a9d9',CYAN,'#8cffa9','#cfafff','#ffcf70','#8df6ff'];
  row('当前词库 · 已接触 '+fmt(seen)+' 词',58,'遗忘 '+fmt(lapses)+' 次');
  const cell=(w+8)/3;
  for(let i=0;i<6;i++){
    const left=x+cell*(i%3),top=base+82+Math.floor(i/3)*73,ink=inks[i];
    round20(left+1,top,cell-10,65,10,col(ink,.085),col(ink,.34));
    label('Lv.'+i+' '+L.stages[i],left+cell*.5-4,top+17,small?12:15,ink,'center',740,cell-17);
    label(fmt(levels[i]),left+cell*.5-4,top+43,small?21:24,WHITE,'center',840,cell-17);
    if(levels[i]){
      icon('chev',left+cell-21,top+44,11,ink);
      area('level23_'+i,'查看'+L.stages[i]+'词表',left,top,cell-9,65,()=>{openHub('words');mode.filterLv23=i});
    }
  }
  row('记忆检测 · 本账号累计',252,'答对 / 总数');
  ['次日记忆率','七日记忆率','三十日及抽查','提示拼写'].forEach((title,i)=>{
    const [hit,total]=m.tests[i],y=base+291+i*40,p=total?hit/total:0,ink=[CYAN,GOOD,GOLD,'#b99bff'][i];
    const left=x+w*.35,width=w*.31;
    label(title,x+4,y,small?13:16,WHITE,'left',680,w*.34-5);
    round20(left,y-4,width,8,4,'#2b365c');
    if(p)round20(left,y-4,Math.max(4,width*p),8,4,ink);
    label(total?pct(p)+'  '+fmt(hit)+'/'+fmt(total):'暂无检测',x+w-3,y,small?13:16,total?ink:DIM,'right',740,w*.32);
  });
  const q=quota23(),a=m.weeks,r=a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
  round20(x+1,base+450,w-2,113,12,vert(base+450,113,'#162d53','#1c214b'),'#5166a5');
  label(budget27().spent?'今日复习达标 · 继续学习也会记录':'今日建议   '+(q?'新学 '+q+' 词 · 复习 '+reviewGoal23()+' 词':'先巩固旧词'),x+14,base+475,small?16:19,WHITE,'left',800,w-28);
  label(a.length<M23.minSample?'满 '+M23.minSample+' 次七日验证后，按记忆率调整':('最近 '+a.length+' 次七日验证 · 回忆正确 '+pct(r)),x+14,base+507,15,'#b6c6f5','left',650,w-28);
  label('累计消词 '+fmt(save.guard24.total)+'   ·   连续清空 '+guardStatus24().clean+' 天   ·   宝箱 '+boxDays23()+' 天',x+14,base+537,15,GOLD,'left',720,w-28);
  row('当前答题表现',596,'按能力分组');
  studyMetrics20(x,base+615,w,list);
}

const unlocked=i=>canStart201(i,save.stars,save.settings,save.checkpoint14,save.parked201);
const explored14=w=>!!(w.mastered||w.correct||w.wrong);
const lessonWords14=t=>syllabus14.slice(t.begin,t.end).map(id=>byId.get(id));
const frontier14=()=>frontier201(save.stars,save.settings);
function selected14(){
  const i=save.settings.stage;
  return stageInfo(unlocked(i)?i:frontier14());
}
function initCourse14(old,settings){
  // 旧版星级来自随机题组。保留原星级与已解锁拖尾，单独记录新主线覆盖，避免给没考过的词发通关星。
  const modern=old.courseVersion===CONFIG.map.revision;
  const sanitize=(raw,n)=>Array.from({length:n},(_,i)=>Math.min(3,Math.floor(number(raw?.[i]))));
  const stars=sanitize(modern?old.stars:null,stageCount());
  const history14=sanitize(modern?old.history14:old.stars,70);
  settings.skipped201=atlas14.worlds.map(w=>w.chapter).filter(c=>modern&&Array.isArray(settings.skipped201)&&settings.skipped201.includes(c));
  const parked201={};
  if(modern)for(const {chapter} of atlas14.worlds){
    const cp=old.parked201?.[chapter];
    if(validCheckpoint201(cp,stars)&&stageInfo(cp.i).chapter===chapter)parked201[chapter]=cp;
  }

  if(!old.settings&&!old.version&&!old.words&&!old.mastery)settings.chapter=true;
  if(!modern&&settings.chapter){settings.freeDeck14=settings.deck;settings.deck='all'}
  if(settings.chapter)settings.deck='all';
  let cp=modern&&validCheckpoint201(old.checkpoint14,stars)?old.checkpoint14:null;
  if(cp){
    const c=stageInfo(cp.i).chapter;
    if(skipped201(c,settings)){parked201[c]=cp;cp=null}
    else delete parked201[c];
  }
  const idx=modern?settings.stage:0;
  settings.stage=cp?.i??(canStart201(idx,stars,settings,cp,parked201)?idx:Math.max(0,frontier201(stars,settings)));
  const c=stageInfo(settings.stage).chapter;
  if(!cp&&!skipped201(c,settings)&&parked201[c]?.i===settings.stage){cp=parked201[c];delete parked201[c]}
  return {courseVersion:CONFIG.map.revision,stars,history14,checkpoint14:cp,parked201};





}
function freeRun14(){
  const d=save.settings;
  d.chapter=false;
  if(banks().some(b=>b[0]===d.freeDeck14))d.deck=d.freeDeck14;
  persist();enter('MENU');
}
function startLevel(i,reset=false,carry=0){
  if(guardGate24())return;
  if(!unlocked(i))return;
  const s=save.settings;
  if(!s.chapter)s.freeDeck14=s.deck;
  s.stage=i;s.chapter=true;s.deck='all';
  swapChapter201(stageInfo(i).chapter);
  if(reset&&save.guard24.carry?.i===i)save.guard24.carry=null;
  if(reset&&save.checkpoint14?.i===i)save.checkpoint14=null;
  catalog=null;
  start(carry);
}
// 只在本章/本区已学范围内抽复习题，优先上次出错、尚未巩固或反应慢的词。
function spiral14(words,count,distributed=false){
  const now=Date.now();
  const score=w=>(w.fast201&&!save.mem23.tail.includes(w.id)?18*w.fast201:0)+(w.pending?120:0)+(w.wrong?Math.min(24,w.wrong*5):0)+(w.confused?12:0)+
     (w.level<2?10:0)+(w.timed&&w.ms/w.timed>CONFIG.hesitation?10:0)+(w.due<=now?5:0)+Math.random()*16;
  const all=words.filter(w=>!retired201(w)&&explored14(w)),fresh=all.filter(w=>!memoryDue(w,now)),candidates=fresh.length>=count?fresh:all;
  const entries=candidates.map(w=>({w,n:score(w)})),pick=[];
  if(distributed&&entries.length>count){
    // 章节首领先从每个范围取代表词，剩余名额再按薄弱程度分配。
    const buckets=Math.ceil(count/2);
    for(let k=0;k<buckets;k++){
      const part=entries.slice(Math.floor(k*entries.length/buckets),Math.floor((k+1)*entries.length/buckets));
      pick.push(part.reduce((a,b)=>a.n>b.n?a:b).w);
    }
  }
  for(const e of entries.sort((a,b)=>b.n-a.n)){
    if(pick.length>=count)break;
    if(!pick.includes(e.w))pick.push(e.w);
  }
  return shuffle(pick);
}
function buildQueue14(t){
  const targets=lessonWords14(t);
  if(t.kind!=='lesson')return spiral14(targets,t.size,t.boss).map(w=>w.id);
  const live=targets.filter(w=>!retired201(w)),ids=live.map(w=>w.id);
  if(!ids.length)return [];
  // 目标词各有一次接触与一次反向提取，中间穿插其他题。插入复习题不会挤掉目标词。
  const earlier=syllabus14.slice(Math.max(0,t.begin-CONFIG.map.window),t.begin).map(id=>byId.get(id));
  const old=spiral14(earlier.filter(w=>!memoryDue(w)),CONFIG.map.mix);
  // 先介绍半组，再交替复测、介绍，收尾复测后半组。整组十词时两次至少隔四道别的题。
  const gap=Math.ceil(ids.length/2),queue=ids.slice(0,gap);
  if(old[0])queue.push(old[0].id);
  for(let i=gap;i<ids.length;i++)queue.push(ids[i-gap],ids[i]);
  if(old[1])queue.push(old[1].id);
  queue.push(...ids.slice(ids.length-gap));
  return queue;
}
function beginCourse14(carry){
  const t=run.stage={...selected14()};
  swapChapter201(t.chapter);
  let cp=save.checkpoint14?.i===t.i?save.checkpoint14:null;
  const queue=cp?.queue.slice()||buildQueue14(t);
  run.queue14=queue;run.study14=new Set();
  // 只统计本关指定且未掌握的词。恢复旧断点时不能把预习点击误算为独立答对。
  const eligible=t.kind==='lesson'?lessonWords14(t).map(w=>w.id):queue;
  run.needs20=new Set(eligible.filter(id=>queue.includes(id)));
  run.solo20=new Set((Array.isArray(cp?.solo20)?cp.solo20:[]).filter(id=>run.needs20.has(id)));
  run.daily20=!!cp?.daily20;
  run.directions=new Map();
  run.target14=t.kind==='lesson'?lessonWords14(t):[];
  run.combo=run.bestCombo=number(carry);
  run.armor=t.boss?Math.min(t.kind==='final'?CONFIG.map.worldArmor:CONFIG.map.armor,queue.length):0;
  run.shieldMax14=run.armor;
  if(cp){
    for(const k of ['stageHits','answers','right','bestCombo','combo','skips','earned','meters','clean','typings','score','hearts','armor','nextTyping','elapsed','fastWins201','cleared28'])run[k]=number(cp[k]);
    run.count=run.stageCount=cp.count;run.helped=!!cp.helped;
    run.mistakes=new Map((Array.isArray(cp.missed)?cp.missed:[]).filter(id=>byId.has(id)).map(id=>[id,byId.get(id)]));
    run.study14=new Set(Array.isArray(cp.tried)?cp.tried:[]);
    for(const pair of (Array.isArray(cp.direction)?cp.direction:[]))if(Array.isArray(pair))run.directions.set(pair[0],!!pair[1]);
    run.recent=queue.slice(Math.max(0,cp.count-L.spacing),cp.count);
    run.skills={...cp.skills};run.shield=!!cp.shield;run.extra=!!cp.extra;
    run.extraRound14=!!cp.extraRound14;
    // 从旧断点续玩时，明确有独立答对记录的目标词才继承得分。
    if(!cp.solo20&&t.kind==='lesson'){
      // V14 没有每个词的独立命中信息。已走完两轮的目标只补一次无提示复测。
      const extra=[...run.needs20].filter(id=>!queue.slice(cp.count).includes(id)&&!retired201(byId.get(id)));
      if(queue.length+extra.length<=CONFIG.map.final+CONFIG.map.batch)queue.push(...extra);
    }
    // 只为在其他模式新掌握的词调整护盾。刷新页面不会抵销已经漏掉的命中。
    const pending=queue.slice(cp.count),live=pending.filter(id=>!retired201(byId.get(id)));
    run.armor=Math.max(0,run.armor-(pending.length-live.length));
    queue.splice(cp.count,pending.length,...live);
    if(cp.current===queue[cp.count]&&typeof cp.en==='boolean')run.resumeEn14=cp.en;
  }
  restoreTrip24(t.i);
  loadPower29();
  t.size=queue.length;
  if(!cp)save.stats.gamesPlayed++;
  if(t.size===run.stageCount)return endLevel();
  enter('RUN');if(gameState==='RUN'&&!walls[0]?.hear20)effect('start');
}
function coursePick14(){
  const id=run.queue14[run.stageCount],w=byId.get(id);
  if(w){run.recent.push(id);if(run.recent.length>L.spacing)run.recent.shift()}
  return w;
}
function remember14(){
  const r=run,t=r?.stage;
  if(!t||r.closed14||!r.queue14||gameState==='GAMEOVER')return;
  if(r.score<=0&&!save.guard24.rescue29){if(save.checkpoint14?.i===t.i)save.checkpoint14=null;return}
  const q=walls[0]||paused?.walls?.[0];
  const cp={i:t.i,queue:r.queue14,solo20:[...r.solo20],daily20:!!r.daily20,count:r.stageCount,tried:[...r.study14],missed:[...r.mistakes.keys()],
    direction:[...r.directions],extraRound14:!!r.extraRound14,current:q&&!q.resolved&&!q.insert24?q.w.id:0,en:q?.en};
  for(const k of ['stageHits','helped','answers','right','bestCombo','combo','skips','earned','meters','clean','typings','score','hearts','armor','nextTyping','elapsed','fastWins201','skills','shield','extra','cleared28'])cp[k]=r[k];
  save.checkpoint14=cp;
}
function retireTargets14(){
  const r=run;
  if(!r?.stage||!r.queue14)return;
  for(let i=r.queue14.length-1;i>=r.stageCount;i--){
    if(retired201(byId.get(r.queue14[i])))r.queue14.splice(i,1);
  }
  r.stage.size=r.queue14.length;
}
function courseProgress14(q,solo,right,pass){
  const t=run.stage;
  run.stageCount++;
  run.directions.set(q.w.id,q.en);
  if(!pass)run.study14.add(q.w.id);
  if(right)run.stageHits++;
  if(run.needs20.has(q.w.id)){
    if(solo)run.solo20.add(q.w.id);
    else if(!q.guided)run.solo20.delete(q.w.id);
  }
  if(solo&&run.armor){run.armor--;q.boss20=true;effect(run.armor?'bossHit':'bossBreak')}
  run.retry.length=0;
  if(t.kind==='lesson'&&run.stageCount===t.size&&!run.extraRound14){
    // 跳过初见和复测后，本关末尾再给一次补答机会，不循环追加。
    const missing=run.target14.filter(w=>!retired201(w)&&!run.study14.has(w.id));
    if(missing.length&&run.queue14.length<=CONFIG.map.batch*2+CONFIG.map.mix){
      run.extraRound14=true;run.queue14.push(...missing.map(w=>w.id));t.size=run.queue14.length;
    }
  }
}
function endLevel(){
  const t=run.stage;
  if(!t||run.closed14)return;
  run.closed14=true;save.checkpoint14=null;
  const [hits,total]=sizeForStars20(),ratio=total?hits/total:1;
  const exempt=!t.size;
  const missing=run.target14.filter(w=>!retired201(w)&&!run.study14.has(w.id));
  run.missing14=missing;run.exempt14=exempt;
  const stars=missing.length||ratio<CONFIG.map.pass||run.armor>0?0:ratio>=1?3:ratio>=.8?2:1;run.stars20=stars;
  const first=stars&&!starsAt(t.i),newTrail=!trailOpen(t.chapter+1);
  const atFront201=frontier201(save.stars,save.settings,false)===t.i;
  const prior21=progress21(t.chapter),oldStars21=starsAt(t.i);
  save.stars[t.i]=Math.max(stars,starsAt(t.i));
  const final=save.stars.every(Boolean);
  let next=t.i+1;
  while(next<stageCount()&&skipped201(stageInfo(next).chapter))next=atlas14.worlds[stageInfo(next).chapter].last+1;
  if(next<stageCount()&&stageInfo(next).chapter!==t.chapter){
    const world=atlas14.worlds[stageInfo(next).chapter];
    const resumed=save.parked201[world.chapter]?.i;
    if(resumed!=null)next=resumed;
    else if(atFront201){
      const upcoming=frontier201(save.stars,save.settings,false);
      next=upcoming>=0?upcoming:stageCount();
    }
  }
  run.result=stars?(exempt?'本关已学 · 免挑战':final&&(first||t.i===stageCount()-1)?'七章探索完成':t.kind==='final'?CONFIG.chapterNames[t.chapter]+' · 通关':t.tag+'   '+['','★','★★','★★★'][stars]+'   挑战成功'):
    missing.length?'还有 '+missing.length+' 个词未作答':run.armor?'护盾未击破':'本关再练一次';
  if(!exempt){run.stagePrize21=prizeStage21(t,oldStars21,stars);earn(run.stagePrize21);}
  if(stars>oldStars21){run.newStock21=newlyOpen21(t.chapter,prior21);run.opened21=run.newStock21.length}
  if(first&&newTrail&&trailOpen(t.chapter+1))run.reward=CONFIG.trails[t.chapter+1][0]+'拖尾';
  run.nextLevel=stars&&next<stageCount()&&unlocked(next)?next:null;
  if(stars)keepAfterLevel24();
  save.settings.stage=stars?frontier14():t.i;
  if(stars)swapChapter201(stageInfo(save.settings.stage).chapter);
  if(save.checkpoint14)save.settings.stage=save.checkpoint14.i;
  enter('GAMEOVER');
}
function trailOpen(i){
  if(!i)return true;
  const w=atlas14.worlds[i-1];
  return !!(w&&(starsAt(w.areas[0].first+CONFIG.map.per+1)||starsAt(w.last)||save.history14[(i-1)*10+4]||save.history14[i*10-1]));
}
// 每章一对原创伙伴。正背面共用耳朵、轮廓、尾巴、随步态运动的四肢和专属图案。
const cast21=[
  ['电音狸猫','#624ac6','#63fcff','#ff72b8','bolts'],['飞驰柯基','#ff9a46','#ff435c','#ffdc6b','fire'],
  ['霜糖白熊','#ebf8ff','#55b5ff','#9482ff','ice'],['冰晶独角鲸','#79dfff','#ffe888','#8166ef','wisp'],
  ['金沙耳狐','#ffce75','#18d8c4','#f67548','fire'],['仙球刺猬','#57ce8d','#ff7287','#ffdc52','bolts'],
  ['樱桃六角龙','#ffa4c7','#ff3982','#94ffff','wisp'],['星海蝠鲼','#4178cd','#8df7ff','#c258ed','ice'],
  ['飞行啾啾','#ffda4a','#ff7243','#42dcff','fire'],['云朵绵羊','#fff2e0','#af8df7','#ff8daf','wisp'],
  ['银河浣熊','#a1a2da','#7af8f1','#6e59f8','bolts'],['泡泡星灵','#9bf467','#a56bff','#36ffce','wisp'],
  ['枫糖小熊猫','#ea744c','#ffe484','#ad3752','fire'],['星冕幼龙','#7767eb','#ffdf69','#47ecff','bolts']
].map(([name,bodyColor,accentColor,glowColor,trailEffect],pet21)=>({
  id:'cast21_'+pet21,name,bodyColor,accentColor,glowColor,headShape:'pet21',trailEffect,pet21
}));
// 绘制支点沿用原跑者的足底。所有路径参数恒定，运动只用局部坐标，不向全局路径缓存写入动画帧。
function petRunner21(c,front,stride,step,lean,glide){
  const n=c.pet21,b=c.bodyColor,a=c.accentColor,f=c.glowColor,ink='#202047',milk='#fff6e6',white='#ffffff',dark='#35305d';
  const both=candyMirrors20,art=shape,t=time,hop=Math.abs(stride),flap=Math.sin(t*4+n),wave=front&&Math.abs(stride)+Math.abs(step)>.01;
  const depth=vert(-78,67,b,b,ink),snow=vert(-31,78,'#fffdf8','#fff8ec','#cae2ff'),coat=vert(-65,49,a,b,f);
  const fur=()=>pearly(-20,-39,96,[white,b,b,ink]);
  function emblem(x,y,r,tone,edge){
    g.save();g.translate(x,y);g.scale(r/10,r/10);
    if([0,1,10].includes(n))poly([1,-10,8,-10,3,-2,9,-2,-4,11,-1,2,-8,2],tone,edge,1.1);
    else if([2,3,7,13].includes(n)){poly([0,-11,9,-1,0,11,-9,-1],tone,edge,1.3);poly([0,-9,0,0,-6,-1],white)}
    else if([5,6,9].includes(n)){art('M0 9 Q-14 -1 -8 -7 Q-4 -11 0 -5 Q5 -11 9 -6 Q13 -1 0 9Z',tone,edge,1);ellipse(-5,-4,2,1.5,white)}
    else starPin(0,0,11,tone,edge);
    g.restore();
  }
  // 滑行时由冰鞋骨架单独画腿和脚。
  if(!glide)both(s=>{
    const up=Math.max(0,s*step);
    g.translate(18+s*stride*4,-9-up*(front?4:13));g.rotate(.12-.58*up);
    const shoe=n===8?'#ff9736':n===12||n===10?dark:b;
    art('M-14 2 C-16 -13 -2 -17 10 -10 C28 -2 22 10 13 10 Q-13 13 -14 2Z',vert(-12,23,shoe,shoe,ink),ink,2.7);
    if(!front&&up>.15){
      ellipse(3,2,8,4,a);for(let j=-1;j<=1;j++)circle(3+j*5,-4+Math.abs(j),2,a);
    }else art('M-11 4 Q2 9 18 3 Q20 10 1 9 Q-10 9 -11 4',milk);
  });
  g.save();g.translate(0,-hop*4);g.rotate(lean*.87+stride*.032);
  // 尾巴从身后探出，后视角的尾尖与肩膀反相摆动。
  function tail(){
    g.save();g.translate(front?-25:15,-24);g.scale(front?-1:1,1);g.rotate(stride*.19+flap*.07);
    if([0,4,6,10,12,13].includes(n)){
      art('M-1 -2 Q24 -1 31 -22 C39 -44 58 -42 58 -28 C61 -4 31 16 4 10Z',vert(-37,47,b,b,ink),ink,2.5);
      if(n===12||n===10){
        art('M14 -1 Q23 2 23 10 L31 7 Q32 1 24 -7 M33 -25 Q40 -14 55 -17 L50 -9 Q37 -7 29 -16',dark);
      }
      art('M32 -25 C41 -47 63 -40 56 -22 Q42 -18 32 -25',n===13?a:milk);
    }else if([3,7,8].includes(n)){
      art('M2 1 Q28 6 35 -17 Q29 -25 36 -38 Q47 -28 45 -20 Q53 -25 65 -21 Q55 -8 43 -10 Q35 11 2 9Z',coat,ink,2.3);
    }else if(!front)circle(-13,0,10,snow,ink,2.2);
    g.restore();
  }
  if(front)tail();
  both(s=>{
    const wing=[3,7,8,13].includes(n);
    g.translate(31,-56);g.rotate(glide?-.72+s*glide.weight*.28:wave&&s>0?-1+flap*.17:stride*s*.64-(wing?.46:.17));
    if(wing){
      art('M-5 -3 Q9 -11 39 15 Q41 22 31 21 Q30 29 22 25 Q20 34 9 25 Q-4 22 -5 -3Z',vert(-6,34,b,b,f),ink,2.9);
      art('M14 6 L34 17 Q32 22 14 6M10 11 L25 22 Q21 26 10 11',a);
    }else{
      art('M-7 -4 C6 -19 41 18 28 28 Q16 39 4 23 Q-9 6 -7 -4Z',vert(-9,40,b,b,ink),ink,2.8);
      art('M8 24 Q11 15 26 14 Q22 6 15 4 Q6 10 4 17Z',a,ink,1.5);
      if(wave&&s>0){ellipse(20,22,5,4,'#ff9a9f');circle(24,16,1.9,milk);circle(28,20,1.9,milk)}
    }
  });
  art('M-40 -42 C-40 -91 34 -94 40 -47 Q47 -10 0 -10 Q-45 -10 -40 -42Z',depth,ink,3);
  art('M-37 -47 Q-34 -67 0 -70 Q34 -67 37 -47 L32 -27 Q0 -15 -32 -27Z',coat,ink,2.3);
  art('M-31 -33 Q1 -22 31 -33',null,'#ffffffb0',2);
  if(front){art('M0 -56 L0 -24',null,milk,2.8);emblem(16,-38,7,milk,ink)}
  else{
    tail();round20(-22,-57,44,36,12,'#23254f',ink,2.4);round20(-18,-54,36,28,9,vert(-54,28,f,dark),a,2);
    emblem(0,-40,11,a,ink);circle(-13,-47,1.6,white);
  }
  art('M-41 -69 Q0 -60 41 -69 Q51 -53 29 -51 Q-45 -43 -41 -69Z',vert(-68,19,milk,a,f),ink,2.6);
  g.save();g.translate(0,-108);g.rotate(-lean*.43-stride*.052+(wave?Math.sin(t*2.3)*.045:0));
  // 耳廓、角、侧鳍和花冠，正背面均保留各自的剪影。
  both(s=>{
    const inner=front?'#ffadc1':f;
    switch(n){
      case 0:case 1:case 4:{
        const tall=n===4;
        g.translate(31,-24);g.rotate((tall?.34:n===0?.06:.12)+s*stride*.052);
        if(tall)g.scale(1.22,1.35);
        art(n===1?'M-19 -4 Q-6 -29 16 -33 Q31 -31 21 13Z':'M-19 -5 Q3 -29 18 -35 Q29 -35 21 14Z',vert(-35,48,b,b,ink),ink,3);
        art('M-10 -5 Q6 -26 16 -27 Q22 -23 15 7Z',inner);
        art('M-17 -5 Q0 -28 15 -31 Q-1 -24 -9 -4',milk);
        break;
      }
      case 2:case 10:case 12:{
        const r=n===2?17:21;
        circle(38,-32,r,n===2?b:milk,ink,2.8);
        circle(38,-32,r*.64,front?(n===2?'#ffadc1':dark):a);
        ellipse(35,-37,r*.33,3,'#ffffff78');break;
      }
      case 3:
        art('M51 -6 Q70 -22 76 -14 Q82 -1 53 14Z',coat,ink,2.6);break;
      case 5:
        for(let i=0;i<4;i++){
          g.save();g.rotate(.19+i*.41);art('M-15 -39 Q-12 -49 1 -61 Q12 -57 15 -39Z',vert(-62,24,f,b,ink),ink,2.8);g.restore();
        }break;
      case 6:
        g.translate(45,-4);g.rotate(s*.06*flap);
        for(let i=0;i<3;i++){
          g.save();g.rotate((i-1)*.77-.15);
          art('M0 -5 Q28 -19 35 -6 Q39 10 1 7Z',vert(-14,24,a,'#ff709b',f),ink,2.6);
          art('M9 1 Q24 -5 30 -2',null,milk,2.7);g.restore();
        }break;
      case 7:
        art('M27 -27 Q56 -11 80 -28 Q83 11 37 25Z',vert(-27,51,b,b,f),ink,3);
        art('M49 12 Q69 6 77 -20 Q71 14 48 18',a);
        art('M16 -36 Q34 -59 40 -51 L39 -17Z',b,ink,2.7);break;
      case 8:
        art('M-5 -33 Q-4 -54 22 -58 Q27 -52 12 -40Z',b,ink,2.6);
        break;
      case 9:
        circle(46,-13,21,'#ffce82',ink,2.8);
        art('M47 3 C76 -10 41 -41 36 -12 Q39 1 53 -9 Q54 -19 45 -16',null,'#ab6664',3);
        art('M35 -23 Q46 -37 58 -23',null,milk,3);break;
      case 11:
        line([26,-31,41,-54],ink,7);line([26,-31,41,-54],a,3);
        circle(41,-54,9,f,ink,2.3);circle(39,-57,3,white);
        art('M48 1 Q60 -16 72 1 Q62 14 47 8Z',b,ink,2.7);break;
      case 13:
        art('M21 -27 Q27 -34 34 -60 Q48 -58 42 -32 L38 -17Z',vert(-59,35,milk,a,'#ff7f54'),ink,2.6);
        art('M33 -43 L44 -39 M30 -36 L43 -31',null,'#aa5c60',2);
        art('M39 -21 Q63 -36 75 -27 Q67 -17 70 -10 L56 1 L40 5Z',a,ink,2.9);
        art('M44 -13 L67 -24 L53 -3Z',f);break;
    }
  });
  const contour=n===7?'M-61 1 C-65 -52 62 -53 61 1 Q59 46 0 43 Q-56 45 -61 1Z':
    n===4||n===12?'M-54 -3 Q-59 -42 -2 -44 Q53 -44 54 -5 L64 8 L55 10 L61 18 Q42 42 2 42 Q-41 42 -61 18 L-55 10 L-64 7Z':
    n===9?'M-50 -11 Q-61 -32 -35 -35 Q-30 -53 -13 -45 Q0 -57 14 -45 Q32 -52 36 -34 Q59 -32 50 -11 C68 19 42 44 0 44 C-41 44 -67 19 -50 -11Z':
    'M-56 -3 C-54 -61 52 -63 56 -4 Q62 45 0 44 Q-60 45 -56 -3Z';
  art(contour,fur(),ink,3);
  art('M-47 -19 Q-30 -45 4 -40 Q-26 -38 -47 -19','#ffffffaa');
  ellipse(-36,-23,3.6,2.3,'#ffffff9f');
  if(n===0){
    art('M-55 -5 C-54 -59 50 -59 55 -5',null,ink,6);
    both(()=>{round20(46,-14,18,33,8,dark,ink,2.5);round20(51,-10,9,24,4,a);line([54,-7,54,2],white,2)});
  }else if(n===3){
    art('M-12 -31 Q-8 -49 0 -66 Q9 -53 12 -31Z',vert(-66,34,white,a,f),ink,2.5);
    art('M-8 -43 L5 -51 M-9 -35 L9 -44',null,white,2.7);
  }else if(n===5||n===9){
    g.save();g.translate(-28,-34);
    for(let i=0;i<5;i++){g.rotate(TAU/5);circle(0,-8.5,6.5,n===5?a:'#ff91bc',ink,1.6)}
    circle(0,0,6,'#ffda58',ink,1.6);g.restore();
  }else if(n===8){
    art('M-54 -10 Q0 -25 54 -10',null,dark,9);
    both(()=>{round20(1,-35,39,24,10,dark,ink,2.5);round20(5,-32,31,18,8,vert(-32,18,'#4be7ff','#5d54d0'),milk,2);line([12,-19,23,-29,27,-29,16,-19],white,2.2)});
  }else if(n===11){
    art('M-49 -12 Q-41 -56 2 -49 Q47 -48 52 -8',null,'#cffaff',3);
  }else if(n===13){
    art('M-14 -40 L-5 -34 L0 -50 L7 -34 L14 -40 L9 -22 L0 -17 L-10 -23Z',a,ink,2.1);
  }
  if(front){
    // 不同的脸纹与口鼻，双眼高光固定在画面左上。
    if(n===1)art('M-9 -41 Q0 -47 9 -41 Q1 -23 18 -9 Q39 8 54 8 Q54 41 0 42 Q-53 40 -54 8 Q-8 2 -9 -41Z',snow);
    if(n===3||n===7)art('M-53 9 Q0 -1 53 9 Q50 42 0 42 Q-49 41 -53 9',snow);
    if(n===5||n===9)art('M-45 3 Q-40 -28 -19 -19 Q-7 -13 0 -21 Q9 -14 20 -20 Q42 -27 45 3 Q51 42 0 41 Q-49 41 -45 3',n===9?'#c48772':snow);
    if(n===4||n===12)art('M-54 10 Q-39 -3 -13 12 Q0 -1 13 12 Q39 -3 54 10 Q43 41 0 41 Q-43 41 -54 10',milk);
    if(n===10)art('M-51 0 Q-32 -26 -8 -10 Q0 -3 8 -10 Q39 -26 51 0 Q41 27 10 14 Q0 6 -10 14 Q-40 27 -51 0Z',dark);
    if(n===11)round20(-48,-24,96,53,26,vert(-24,51,'#391f68','#15254d'),ink,2.5);
    both(s=>{
      if(n===0||n===10||n===12)art('M12 -16 Q11 -28 23 -26 Q28 -19 12 -16',milk);
      if(n===4||n===13||n===2)art('M15 -15 Q20 -20 28 -16',null,ink,2.3);
      if(n===0){line([36,7,50,2],dark,1.8);line([36,12,49,14],dark,1.8)}
      if(n===6||n===7)for(let i=0;i<3;i++)circle(34+i*5,-10+4*i,2.4,milk);
      if(n!==0)ellipse(34,14,8,4,'#ff7f92ab');
      g.translate(n===6||n===3?27:22,n===8?6:3);
      const blink=clamp(Math.abs((time+n*.31)%CONFIG.candyArt.blink-2)/.093,0,1);
      g.scale(s,blink*.94+.06);
      if(n===11){
        round20(-5,-10,10,20,5,f);ellipse(-1,-5,2.4,4,white);
      }else{
        ellipse(0,0,10,13,n===10||n===0||n===13?milk:ink);
        ellipse(0,0,8.5,11.8,vert(-11,22,ink,'#141741',n===8?'#993119':dark,f));
        ellipse(-3.4,-4.7,3.7,4.2,white);circle(3.7,2.2,2.1,white);ellipse(0,8.5,3.5,1.2,'#ffffffa0');
      }
    });
    if(n===8){
      art('M-10 13 Q0 1 10 13 Q2 30 -10 13Z','#ff7329',ink,2);art('M-9 13 Q0 4 9 13 Q-2 16 -9 13','#ffb84c');
    }else if([3,6,7,11,13].includes(n)){
      art('M-9 13 Q0 18 9 13 Q7 26 0 25 Q-8 24 -9 13',ink,n===11?f:ink,2);
      ellipse(0,21,4.5,2.5,'#ff799e');
      if(n===13){poly([-8,14,-4,15,-6,20],milk);poly([8,14,4,15,6,20],milk)}
    }else{
      ellipse(0,17,15,11,milk);art('M-7 10 Q0 5 7 10 Q6 14 0 16 Q-6 14 -7 10',ink);
      art('M0 14 Q0 24 -9 19 M0 14 Q0 24 9 19',null,ink,2.2);
    }
  }else{
    art('M-48 16 Q-11 41 48 16 Q28 42 0 41 Q-35 40 -48 16','#38316f47');
    if([0,1,10,12,13].includes(n)){
      both(()=>{art('M37 -19 Q48 -17 55 -9 Q44 1 29 -4 L43 -10Z',n===1?milk:dark);art('M53 4 Q45 16 34 12 L44 5Z',a)});
    }else if([3,6,7,11].includes(n)){
      both(()=>{circle(29,-6,5,a);circle(40,3,3,milk);circle(31,9,2.5,milk);ellipse(24,23,7,2,'#ffffff94')});
    }else{
      both(()=>{art('M19 11 Q27 1 44 4 Q37 15 19 11',milk);circle(35,-6,3,a)});
    }
    // 跑酷主要看背影，每位伙伴有独立的耳后花纹，避免缩小后只剩同款背包。
    g.save();g.translate(0,n===8?9:1);
    if(n===0){
      round20(-36,-13,72,25,10,dark,ink,2);
      for(let i=-4;i<=4;i++){
        const x=i*7,h=3+5*Math.cos(i*.7+t*6)**2;
        line([x,-h,x,h],Math.abs(i)>2?f:a,3.4);
      }
    }else if(n===1){
      art('M-11 -39 Q-1 -45 10 -39 L5 -18 L0 -20 L-6 -17Z',milk);
      art('M0 17 C-13 11 -19 -3 -11 -8 Q-4 -12 0 -5 Q9 -15 15 -5 Q18 4 0 17',milk);
    }else if(n===2){
      for(let i=0;i<6;i++){
        g.rotate(TAU/6);line([0,0,0,-19],a,3.6);line([-5,-14,0,-10,5,-14],a,3.1);
      }
      circle(0,0,4,milk);
    }else if(n===3){
      art('M0 15 C-4 6 -21 8 -21 -9 Q-7 -13 0 -2 Q9 -14 21 -9 Q20 5 8 6 Q4 7 0 15Z',a,ink,1.6);
      circle(-17,-19,4,null,milk,2);circle(-7,-23,2.5,milk);
    }else if(n===4){
      art('M2 -14 C-25 -16 -22 17 2 16 Q10 16 15 7 C-6 12 -13 -9 2 -14',milk,ink,1.5);
      starPin(9,-6,8,a,ink);
    }else if(n===5){
      both(()=>art('M0 12 Q-3 -1 14 -8 Q23 4 0 12Z',milk,ink,1.8));
      art('M0 -3 Q-13 -16 0 -23 Q13 -16 0 -3Z',a,ink,1.8);
    }else if(n===6){
      for(let i=0;i<5;i++){
        g.rotate(TAU/5);art('M0 0 C-15 -11 -6 -23 0 -16 Q10 -24 8 -11 Q5 -4 0 0Z',milk);
      }
      circle(0,0,5,a);circle(0,-1,2,white);
    }else if(n===7){
      line([-31,12,-15,-14,5,9,20,-6,35,10],a,2.1);
      starPin(-15,-14,9,milk);starPin(5,9,5,milk);starPin(20,-6,7,a);
    }else if(n===8){
      both(()=>art('M-1 1 Q5 -10 30 -8 Q25 -2 21 -2 L25 -1 Q19 8 6 9Z',milk,ink,1.5));
      starPin(0,3,11,a,ink);
    }else if(n===9){
      art('M-15 10 C-29 -12 -2 -24 10 -14 C28 -1 10 20 -3 11 C-14 0 1 -9 6 0',null,a,4.5);
      circle(-14,11,3.8,f);
    }else if(n===10){
      art('M-34 -4 L-12 -10 Q0 -16 12 -10 L34 -4 Q24 24 0 7 Q-23 25 -34 -4Z',dark,ink,2);
      both(()=>art('M8 -1 L23 1 Q21 12 8 -1',a));
    }else if(n===11){
      circle(0,0,14,vert(-14,28,'#fbc3ff',a,ink),ink,1.8);
      g.rotate(-.4);art('M-11 -5 C-57 3 -5 12 23 3 Q34 -2 11 -5',null,white,2.7);
      circle(-3,-8,2.2,white);starPin(20,-9,5,a);
    }else if(n===12){
      poly([0,-20,5,-11,10,-15,9,-3,17,-9,17,-3,23,-2,13,8,15,12,2,10,1,19,-1,19,-2,10,-15,12,-13,8,-23,-2,-17,-3,-17,-9,-9,-3,-10,-15,-5,-11],a,ink,1.5);
      line([-8,-2,0,6,8,-2],f,1.6);
    }else{
      for(let i=0;i<3;i++){
        g.save();g.translate(0,-9+i*14);g.scale(1-i*.16,1);
        art('M-14 -5 L0 1 L14 -5 Q12 8 0 10 Q-11 7 -14 -5Z',i===0?a:f,ink,1.9);g.restore();
      }
    }
    g.restore();
  }
  g.restore();g.restore();
}
// 每章两处可收藏的远景。第一处是童话聚落，第二处是奇观，所有图形均由画布路径生成。
const biomes21=[
 ['星糖游乐园','city','17104b','f065b2','281950','ff9acb','68faff'],
 ['樱灯古都','city','25133f','fd866b','34183e','ff9984','ffe6a6'],
 ['钻雪王城','snow','142071','58cef3','142e65','86dfff','e2fbff'],
 ['极光木屋','snow','071b46','369ca7','102943','88d9ff','85ffbd'],
 ['太阳金字塔','heat','691548','ffb458','491739','ffd091','ffde65'],
 ['月牙王宫','heat','161054','b9479b','341a5d','ef83c3','ffd671'],
 ['水母花园','bubbles','023d69','182059','0c2351','61c3ff','fa9cff'],
 ['鲸落遗都','bubbles','058998','062442','07263c','4cdabc','96ffdb'],
 ['气球云海','stars','245db9','ffb7ac','23396e','ffd099','ffe68d'],
 ['风车浮岛','city','234681','7cd7de','123c56','b6ffdc','93ff8f'],
 ['星环漫游','stars','09082d','8235a5','1e154e','df8aff','ffb8f4'],
 ['银河驿站','stars','060a2d','3054b9','101a4c','75b4ff','55ffff'],
 ['萤火菇林','bubbles','100f34','2d5891','12224f','84e5fd','75ffbf'],
 ['永恒书阁','stars','211243','bf5869','2c173f','ff9559','ffe289']
].map(([name,decor,t,b,r,l,a],i)=>({id:'biome21_'+i,biome21:i,name,decor,
  skyTop:'#'+t,skyBottom:'#'+b,trackColor:'#'+r,lineColor:'#'+l,accent:'#'+a}));
// 上部留出题干的读字空间，标志性景物在两侧。坐标随地平线变化，窄屏按宽度缩放。
function landscape21(s,w,h,vx,base,hero){
  const n=s.biome21,rand=seedRandom(871+n*827),a=s.accent,l=s.lineColor,b=s.skyBottom,d=s.skyTop;
  const night='#101334',cream='#fff6c7',white='#eeffff',gold='#ffd264',rose='#ff5f92',u=Math.min(base/155,w/342);
  const left=w*.214,right=w*.782,water=n===6||n===7,space=n===10||n===11;
  g.save();g.lineJoin='round';g.lineCap='round';
  function at(x,y,z,draw,angle=0){g.save();g.translate(x,y);g.rotate(angle);g.scale(z,z);draw();g.restore()}
  function bow(x,y,r,p,q,c,t){g.beginPath();g.arc(x,y,r,p,q);g.strokeStyle=c;g.lineWidth=t;g.stroke()}
  function bulb(x,y,c,r=2){haze(x,y,r*4,col(c,.62));circle(x,y,r,c);circle(x-r*.25,y-r*.3,r*.4,white)}
  function cloud(){
    for(const [x,y,r]of [[-36,0,7],[-22,-4,12],[-8,-9,16],[7,-4,11],[19,-2,9],[33,0,5]]){
      circle(x,y,r,vert(y-r,2*r,'#fffceb','#fff6ed','#c4bcea'));
    }
    ellipse(-3,3,43,7,'#e3d1ef');ellipse(-4,0,44,4,'#fff4ec');
  }
  function disk(x,y,r,c){
    haze(x,y,r*2.6,col(c,.65));circle(x,y,r,vert(y-r,r*2,white,c),col(white,.84),r*.035);
    circle(x,y,r*1.13,null,col(c,.38),r*.016);
  }
  function peak(x,y,z,c,cap){
    at(x,y,z,()=>{
      poly([-97,8,-72,-17,-56,-20,-16,-72,0,-78,17,-49,22,-48,70,12],c);
      poly([0,-78,17,-49,22,-48,70,12,21,11,-4,-41],col(night,.34));
      if(cap)poly([-56,-20,-16,-72,0,-78,17,-49,22,-48,31,-36,3,-56,7,-38,-15,-54,-23,-39,-24,-46],cap);
    });
  }
  function skyline(m){
    for(let k=0;k<2;k++)for(let j=0;j<m;j++){
      const x=w*j/m,hh=base*(.04+rand()*.23),ww=w/m*(.5+rand());
      rect(x,base-hh,ww,hh,col(k?night:d,k?.68:.45));
      for(let t=0;t<4;t++)if(rand()<.75)rect(x+ww*.1,base-hh+hh*t/4,ww*(.2+.5*rand()),u*1.18,col(l,.82));
    }
  }
  rect(0,0,w,h,vert(0,base,d,b));haze(vx,base,base*1.25,col(a,.31));
  if(n!==8&&n!==9)stars(w,base,Math.min(1000,Math.floor(w*base/700)+33),rand);
  if(water){
    for(let i=0;i<18;i++){
      const x=rand()*w;
      poly([x,0,x+u*(8+rand()*28),0,x-base*.25,base,x-base*.63,base],vert(0,base,'#9dffff15','#d3ffff00'));
    }
  }else if(!space&&n!==12&&n!==13){
    for(let i=0;i<16;i++){
      g.save();g.globalAlpha=n===8||n===9?.68:.14;
      at(rand()*w,base*(.18+rand()*.8),u*(.28+rand()*.93),cloud);g.restore();
    }
  }
  if(n===0){
    // 摩天轮、水晶灯带和星星帐篷。
    disk(w*.66,base*.41,u*24,'#ffe3ac');skyline(42);
    at(left,base-61*u,u,()=>{
      for(const k of [-1,1])line([k*29,69,0,0],night,7);
      for(let i=0;i<16;i++){
        const a0=i*TAU/16;
        line([0,0,49*Math.cos(a0),49*Math.sin(a0)],i%2?cream:'#86efff',1.2);
      }
      for(const [r,c,f]of [[31,rose,2],[41,'#65ffff',1.4],[49,night,6],[49,cream,2]])circle(0,0,r,null,c,f);
      for(let j=0;j<16;j++){
        const x=49*Math.cos(j*TAU/16),y=49*Math.sin(j*TAU/16),c=[rose,a,gold,'#cca4ff'][j%4];
        circle(x,y,6.4,c,night,1.6);ellipse(x,y-1.5,3.5,2.5,'#fffbd8');bulb(x,y-5,cream,1.3);
      }
      circle(0,0,16,night,cream,2);starPin(0,0,12,gold);
    });
    function tent(){
      rect(-36,-32,72,37,'#9e336b');
      for(let i=0;i<8;i++){
        const x=-40+i*10,c=i%2?'#ff5d98':'#fff4c0';
        poly([x,-28,x+10,-28,0,-63],c);circle(x+5,-28,5,c);
        if(i%2)rect(x,-23,8,30,'#ffc9b2');
      }
      poly([-16,0,0,-24,16,0],night);line([0,-63,0,-82],gold,2);starPin(0,-80,9,gold);
    }
    at(w*.91,base,u*.76,tent);at(w*.73,base,u*1.1,tent);
    for(let j=0;j<54;j++){
      const x=w*j/53,y=base-u*(31+17*Math.cos(j*TAU/24));bulb(x,y,j%2?a:cream,1.6*u);
    }
  }else if(n===1){
    disk(w*.68,base*.48,32*u,'#ffddb1');
    for(let j=0;j<7;j++)peak(w*j/6,base,u*(.42+.3*rand()),'#853765');
    at(right,base,u,()=>{
      for(let k=0;k<4;k++){
        const r=41-k*6,y=-12-k*24;
        rect(-r*.72,y-13,r*1.44,28,'#442044');
        for(let t=-2;t<=2;t++)rect(t*r*.26-3,y-10,6,9,'#ffae52');
        at(0,y-12,r/40,()=>{
          shape('M-43 -5 Q-27 -2 0 -23 Q26 -2 43 -5 L36 2 L-35 2Z','#25173a','#ffa35a',1.7);
        });
      }
      line([0,-105,0,-130],night,2);bulb(0,-129,gold,2);
    });
    at(left,base,u,()=>{
      for(const k of [-1,1]){
        line([k*29,4,k*26,-76],'#741544',10);line([k*28,4,k*25,-76],'#ff503a',5);
        for(let i=0;i<3;i++){const x=k*(34-i*17);line([x,-61,x,-43],night,1.4);ellipse(x,-40,5,8,'#ff554d');bulb(x,-40,cream,3.6)}
      }
      rect(-42,-64,84,5,'#ff5a39');shape('M-51 -85 Q0 -74 51 -85L46 -76 Q0 -66 -46 -76Z',night,gold,1);
    });
    for(let i=0;i<55;i++){
      const x=(i%2?w:0)+(i%2?-1:1)*w*rand()*.23,y=base*(1.04-.32*rand());
      circle(x,y,(3+rand()*9)*u,['#9c3565','#ec5e83','#ff9baa'][i%3]);
    }
  }else if(n===2||n===3){
    for(let k=0;k<2;k++)for(let i=0;i<140;i++){
      const x=w*i/140,y=base*(.26+k*.14+.12*Math.sin(i*.06+k*2)+.06*Math.cos(i*.14));
      rect(x,y-base*.28,w/140+.6,base*.28,vert(y-base*.28,base*.28,'#c8fcff00',k?'#74ffe48a':'#b494ff85'));
    }
    disk(n===2?right:left,base*.42,u*21,n===2?'#baffff':'#ffecbb');
    for(let j=0;j<6;j++)peak(w*j/5,base,u*(.52+.45*rand()),n===2?'#508ecb':'#305289','#d8faff');
    if(n===2){
      at(left,base,u,()=>{
        for(const [x,y,k]of [[-35,-57,.74],[35,-69,.82],[2,-95,1],[-16,-47,.8],[20,-36,.69]]){
          rect(x-17*k,y,34*k,106,gradient(x-17*k,0,x+17*k,0,['#4066cd','#d3fdff','#77b6eb','#5256b7']));
          poly([x-20*k,y,x,y-43*k,x+20*k,y],a,'#448ad1',1);
          poly([x,y-43*k,x+20*k,y,x,y-4],l);
          for(let i=0;i<3;i++)ellipse(x,y+12+i*19,k*3.4,k*7,'#374493');
          bulb(x,y-43*k,cream,2.5);
        }
      });
      for(let i=0;i<9;i++){
        const x=w*(.65+i*.05),r=u*(14+rand()*42);poly([x-r*.29,base,x,base-r,x+r*.22,base],i%2?'#b1fcff':'#57bafa','#f2faff',u*.8);
      }
    }else{
      for(let j=0;j<28;j++){
        const x=w*rand(),z=u*(.3+rand()*.62);at(x,base,z,()=>{
          for(let i=0;i<3;i++){const y=-i*18,t=21-i*4;poly([-t,y,0,y-38,t,y],'#0b2a44');poly([-t*.66,y-13,0,y-38,t*.66,y-13,0,y-20],'#a6ddf2')}
        });
      }
      function cabin(){
        rect(-39,-40,78,50,'#59294a');poly([-39,-40,0,-69,39,-40],'#86395d');
        rect(18,-74,9,25,'#603352');
        line([-46,-37,0,-71,46,-37],night,11);line([-47,-42,0,-76,47,-42],white,8);
        for(let i=-1;i<=1;i++){const x=i*25;haze(x,-21,24,'#ff93439c');rect(x-7,-32,14,20,vert(-32,20,cream,'#ff8d3d'));line([x,-32,x,-12],'#713150',1.6);line([x-7,-23,x+7,-23],'#713150',1.5)}
        bulb(0,-49,cream,5);
      }
      at(w*.61,base,u*.49,cabin);at(right,base,u*1.1,cabin);
    }
  }else if(n===4||n===5){
    if(n===4){
      disk(w*.34,base*.5,u*46,'#ffdb58');
      for(const [x,z]of [[.63,.78],[.86,1.04],[.19,1.24]]){
        at(w*x,base,u*z,()=>{
          poly([-81,8,0,-80,81,8],vert(-80,83,'#fff2a3','#ff9643','#bc4b45'));
          poly([0,-80,81,8,24,8],'#7a2b53');
          for(let j=0;j<9;j++){const y=-j*8;line([-72+j*7.4,y,21-j*2.3,y],'#e96e414f',1.4)}
          poly([-13,-66,0,-80,13,-66],cream);bulb(0,-81,gold);
        });
      }
      for(let j=0;j<3;j++)at(w*(.076+j*.404),base,u*(j===1?.43:.79),()=>{
        shape('M-4 1Q2 -36 -11 -55Q8 -38 4 1Z',night);
        for(let i=0;i<8;i++)at(-9,-51,1,()=>shape('M0 0 Q14 -18 30 2 Q10 -4 0 0Z',night),i*.78);
      });
    }else{
      at(left,base*.42,u,()=>{
        haze(0,0,64,'#ffd17369');shape('M10 -38 A40 40 0 1 0 36 20 A34 34 0 0 1 10 -38Z',cream);starPin(16,1,9,gold);
      },-.25);
      function dome(){
        rect(-24,-47,48,55,'#492066');shape('M-24 -47 C-42 -69 -7 -73 0 -96 C7 -73 42 -69 24 -47Z',gradient(-28,0,27,0,['#ff9244',cream,'#e15752','#852358']),cream,1.5);
        for(let j=-1;j<=1;j++){const x=j*15;ellipse(x,-25,4,10,gold);rect(x-4,-26,8,25,gold)}
        line([0,-95,0,-111],gold,1.4);bulb(0,-109,cream,2.5);
      }
      for(let j=0;j<10;j++)at(w*j/9,base,u*(.25+rand()*.32),dome);
      for(const [x,z]of [[.62,.75],[.92,.8],[.77,1.15]])at(w*x,base,u*z,dome);
    }
    for(let j=0;j<4;j++)ellipse(w*j/3,base+3*u,w*.23,u*(10+rand()*12),n===4?'#98354d':'#512155');

  }else if(n===6){
    function jelly(c){
      haze(0,-10,60,col(c,.56));
      for(let i=-3;i<=3;i++){
        const path=[];
        for(let k=0;k<27;k++)path.push(i*7+Math.sin(k*.37+i)*6,k*(1.68+Math.sin(i)*.48));
        line(path,col(c,.82),1.8);circle(...path.slice(-2),2,cream);
      }
      shape('M-37 0 C-36 -54 35 -53 37 0 Q31 7 22 1 Q15 10 8 3 Q0 10 -8 3 Q-15 10 -22 1 Q-31 7 -37 0Z',vert(-38,47,white,c,col(c,.35)),white,1.4);
      for(let j=-2;j<3;j++)bulb(j*13,-7-Math.cos(j)*3,cream,2.1);
      ellipse(-9,-29,7,3,white);
    }
    for(const [x,y,z,c]of [[.91,.3,.4,l],[.63,.61,.4,a],[.07,.78,.36,a],[.77,.5,1,a],[.24,.4,1.16,'#50fff8']])at(x*w,y*base,z*u,()=>jelly(c),x-.55);
    for(let i=0;i<27;i++){
      const x=w*rand();at(x,base,u*rand(),()=>{line([0,0,-4,-17,4,-29,2,-42],i%2?'#ab5dd3':'#5848aa',5);bulb(2,-42,a,3)});
    }
  }else if(n===7){
    at(right,base*.43,u,()=>{
      haze(0,0,76,'#85fff057');
      shape('M-66 -6 C-56 -36 -13 -29 23 -6 Q48 7 60 -11 Q64 -24 85 -23 Q79 -10 67 -6 Q75 -3 84 10 Q66 12 58 1 C38 6 -8 29 -36 23 Q-64 19 -66 -6Z','#132953','#90ffed',1.5);
      shape('M-65 -3 Q-37 18 16 6 Q-45 44 -65 -3Z','#549aad');
      shape('M-13 5 Q-4 22 16 28 L9 9Z','#152557');circle(-42,1,2.3,white);
      for(let i=0;i<8;i++)circle(-27+i*9,-7+Math.sin(i*.8)*6,1.4,a);
    },.1);
    for(let i=0;i<5;i++)at(w*(.04+i*.09),base,u*(.54+rand()*.55),()=>{
      rect(-9,-82,18,83,gradient(-9,0,9,0,['#09273f','#1d777b','#0c364c']));
      rect(-13,-85,26,9,'#19818a');rect(-17,-89,34,5,'#70d2b7');
      for(let j=-1;j<=1;j++)line([j*5,-69,j*5,-9],'#093247',2);
      for(let i=0;i<4;i++)ellipse(-9+i*6,-89,5,rand()*9,'#4fbd9e');
    },rand()*.18-.09);
    for(let i=0;i<35;i++){
      const x=w*rand(),y=base*(.49+rand()*.47),z=u*(1+rand()*4);
      ellipse(x,y,z,z*.39,'#08223c');poly([x+z*.7,y,x+z*1.6,y-z*.57,x+z*1.6,y+z*.57],'#08223c');
    }
  }else if(n===8||n===9){
    disk(w*.65,base*.31,u*20,'#fff9c4');
    for(let j=0;j<18;j++)at(w*j/16,base-u*rand()*20,(.72+rand())*u,cloud);
    if(n===8){
      function balloon(c){
        line([-7,28,-15,11,15,11,7,28],night,1);rect(-8,27,16,11,'#973958');rect(-9,26,18,4,gold);
        shape('M-11 20 C-91 -58 89 -58 11 20Z',c,cream,1.9);
        shape('M-7 20 C-48 -52 47 -52 7 20Z',cream);
        shape('M-4 20 C-16 -53 16 -53 4 20Z',c);
        rect(-12,17,24,4,gold);circle(0,-9,14,c,cream,1.6);starPin(0,-9,10,cream);
      }
      for(const [x,y,z,c]of [[.05,.57,.4,gold],[.61,.46,.38,'#c04bf4'],[.8,.39,1,'#ff853d'],[.31,.72,.52,'#396bce'],[.175,.4,1.32,'#f24b72']])at(w*x,base*y,z*u,()=>balloon(c),x-.45);
    }else{
      function mill(){
        poly([-62,0,-40,28,-29,15,-11,44,12,29,21,34,55,2],vert(0,44,'#4d4c7e','#206487'));
        ellipse(0,0,59,11,'#59b448');ellipse(-3,-4,57,9,'#c0e980');
        poly([-21,-6,-12,-59,12,-59,21,-6],'#fff6da','#814056',1.4);
        poly([-21,-50,0,-77,21,-50],'#e9574e');rect(-5,-20,10,13,'#683c4e');
        for(let j=0;j<4;j++)at(0,-48,1,()=>{
          line([0,0,0,-48],'#813659',2.2);poly([0,-47,13,-47,5,-13,0,-13],cream,'#b55e4d',1.1);
          line([1,-41,10,-41],rose,4);
        },j*TAU/4+.45);circle(0,-48,6,gold,night,1.4);
      }
      at(left,base*.8,u,mill);at(right,base*.63,u*.79,mill);at(.61*w,.76*base,u*.35,mill);
    }
  }else if(n===10||n===11){
    function orbit(x,y,r,c){
      at(x,y,r,()=>{
        haze(0,0,1.72,col(c,.8));g.save();g.scale(1,.19);circle(0,0,1.73,null,c,.1);g.restore();
        circle(0,0,1,pearly(-.49,-.7,1.6,[cream,c,'#6c378d',night]),cream,.017);
        g.save();g.scale(1,.19);bow(0,0,1.55,0,Math.PI,cream,.07);bow(0,0,1.73,0,Math.PI,c,.15);g.restore();
      },-.32);
    }
    if(n===10){
      orbit(right,base*.43,u*47,'#ff9a69');orbit(left,base*.6,u*27,'#77edff');orbit(w*.32,base*.25,u*9,a);
      for(let k=0;k<50;k++){
        const x=w*rand(),y=base*rand();line([x,y,x-u*8,y+u*3],'#ffd3ee6a',u*.75);
      }
    }else{
      disk(left,base*.62,49*u,'#35bbff');
      at(right,base*.53,u,()=>{
        for(let i=0;i<2;i++)at(0,0,1,()=>{
          for(const j of [-1,1]){
            rect(0,-4,53*j,8,'#b1cde9');rect(28*j,-17,37*j,34,'#204396');
            for(let t=0;t<6;t++)rect((28+t*7)*j,-17,1,34,'#87c6fb');
            for(let t=0;t<4;t++)rect(28*j,-17+t*11,37*j,1,'#87c6fb');
            bulb(65*j,-17,rose);
          }
        },i*TAU/4);
        circle(0,0,33,null,white,9);circle(0,0,33,null,'#668bf2',3);
        circle(0,0,19,pearly(-6,-9,23,[white,l,d]),white,3);
        for(let k=0;k<9;k++)bulb(Math.sin(k*TAU/9)*33,Math.cos(k*TAU/9)*33,a,2);
      },.32);
    }
  }else if(n===12){
    for(let i=0;i<28;i++){
      const x=rand()*w,t=rand()*16*u;poly([x,0,x+t,0,x+t*.69,base,x-t,base],'#0f1b3b66');
    }
    function mushroom(c){
      haze(0,-42,68,col(c,.56));shape('M-15 0 Q-1 -21 -11 -48 L11 -48 Q3 -22 18 0Z',vert(-48,48,cream,'#81bfd0','#273367'));
      ellipse(0,-48,43,11,cream);shape('M-45 -47 Q-5 -123 45 -47 Q1 -39 -45 -47Z',vert(-88,52,white,c,'#68419b'),white,1.4);
      for(let j=-2;j<=2;j++)ellipse(j*13,-55-Math.cos(j)*12,5,4,cream);
      for(let j=0;j<5;j++){const x=(j-2)*16;line([x,-46,x,-30+j%2*6],a,1);bulb(x,-30+j%2*6,gold,2)}
    }
    for(const [x,c,k]of [[.32,a,.72],[.18,'#ae72ff',1.47],[.68,l,.64],[.83,'#ff598b',1.21],[.07,a,.55]])at(w*x,base,u*k,()=>mushroom(c),.15*Math.sin(12*x));
  }else{
    for(let j=0;j<2;j++)at(w*j,base,u*(j?1:.9),()=>{
      g.scale(j?-1:1,1);rect(0,-170,69,180,'#331337');
      for(let k=0;k<6;k++){
        for(let t=1;t<15;t++){
          const y=-k*26-1,h=11+rand()*12,c=[gold,'#ff9071','#9250a9','#458da8'][Math.floor(rand()*4)];
          rect(4*t,y-h,3.4,h,c);rect(4*t,y-h+3,3.4,1,cream);
        }
        rect(0,-k*26,71,3,'#c37a59');
      }
    });
    at(w*.5,base*.48,u,()=>{
      haze(0,0,94,'#ffd37ddd');
      for(let j=0;j<3;j++)circle(0,0,39+4*j,null,cream,j?1:2);
      for(let i=0;i<12;i++)at(0,0,1,()=>line([0,30,0,36],cream,2.3),i*TAU/12);
      line([-14,-13,0,0,21,-18],white,3);starPin(0,0,7,gold);
      for(let k of [-1,1]){g.save();g.scale(k,1);shape('M0 45 Q28 29 60 40 L51 18 Q22 9 0 30Z',cream,'#91354c',2);line([0,46,20,40,61,41],gold,3);g.restore()}
    });
  }
  // 侧景下部为朦胧水面倒影。叠加细小的水平光纹，避免占用答题区域。
  rect(0,base,w,h-base,vert(base,h-base,s.trackColor,'#090b23','#030817'));
  for(const x of [left,right,vx])haze(x,base,Math.min(h*.47,w*.35),col(x===vx?a:b,.34));
  for(let i=0;i<260;i++){
    const f=rand()**2,y=base+(h-base)*f,x=rand()*w;
    rect(x,y,u*(2+rand()*23),u*(.5+f),col(i%3?l:a,(1-f)*rand()*.4));
  }
  rect(0,base,w,2*u,col(a,.48));g.restore();
}
// 仅更新小范围漂浮物。按场景选择飞花、泡泡或星尘，主动避开中央题干。
function motion21(s){
  const n=s.biome21,size=Math.min(W,H)*.004,t=time;
  g.save();
  for(let i=0;i<24;i++){
    const f=i/24,k=i%2?1:-1,drift=.023*Math.sin(t*.4+i),x=W*(.5+k*(.2+.31*((i*17)%24)/24+drift)),y=horizonY*((f+(t*.038+run.meters*.00028)*(n===1||n===3?1:-1)+1000)%1);
    const u=size*(.5+.5*Math.sin(i*2+t*.73)**2);g.globalAlpha=.4+.5*Math.sin(t+i)**2;
    if(n===1||n===9){g.save();g.translate(x,y);g.rotate(t*.62+i);ellipse(0,0,u*2.5,u,n===1?'#ffcffa':'#d8ff80');g.restore()}
    else if(n===6||n===7)circle(x,y,u*1.9,null,s.accent,.9);
    else if(i%3===0)starPin(x,y,u*1.7,s.accent);
    else circle(x,y,u*.6,i%4?s.accent:'#fffaff');
  }
  g.restore();
}
// 每章依次有两顶帽子、两款背饰、两只跟宠。物品 id 由章内顺序固定，新增款只在末尾追加。
const accessories21=[
  ['苏打鸭舌帽','#51edff','#2582ff','#ff588a'],['泡泡糖蝴蝶结','#ff91cf','#ef387d','#bffbff'],
  ['霓虹双音轨','#7dfaff','#3075ff','#ff5cac'],['街机喷气翼','#ff9364','#ff395f','#fff371'],
  ['像素阿喵','#ff91b6','#f96695','#7cfcff'],['小小电台','#85ffff','#519dff','#fff167'],
  ['雪团毛线帽','#8defff','#427cf7','#ff628d'],['极光晶冠','#a4ffff','#36a3ff','#b1abff'],
  ['冰晶棱翼','#b1fcff','#4282ff','#c69cff'],['雪鸮披风','#ffffff','#89bbf9','#64f9ec'],
  ['绒球海豹','#ffffff','#94cbff','#6988ff'],['冰糖独角鲸','#98f9ff','#3f9dfa','#ffcf73'],
  ['流金沙巾','#ffd584','#ff7540','#55efcd'],['仙人掌盆栽','#bdff85','#1dbf7e','#ff7e99'],
  ['太阳神羽','#ffe583','#ec792b','#26dcc3'],['遗迹滑翔伞','#ffb462','#cb4757','#81f2cc'],
  ['绿洲小刺球','#b3ff82','#34b68e','#ff77a2'],['黄沙小灯神','#ffd363','#e7732f','#62eaff'],
  ['珊瑚发箍','#ffa79a','#ee4578','#ffec8b'],['小船长礼帽','#f8ffff','#77c6ff','#ffbe5d'],
  ['水母飘带','#ffafff','#9461ec','#6effed'],['潮汐鳍翼','#5cfff6','#1c8dca','#ffc278'],
  ['桃桃水母','#ffbae8','#ee66c7','#8dfffb'],['蓝莓翻车鱼','#80edff','#5772f1','#ffcb78'],
  ['风车飞行帽','#ffef7a','#ff992f','#56eeff'],['白云花环','#fffdeb','#84ceff','#ffd869'],
  ['流云飞羽','#fffee4','#87c1fe','#fff36f'],['雷暴龙翼','#caabff','#644cdf','#ffed64'],
  ['棉花糖云朵','#ffffff','#96d7ff','#ffc25f'],['闪电雏鸟','#fff983','#ff9e2f','#67faff'],
  ['星环天线','#a996ff','#694afb','#53fff5'],['月牙魔法帽','#987aff','#5331ad','#fff171'],
  ['跃迁光帆','#fb89ff','#9a47de','#6cfbff'],['星舰推进器','#87feff','#4872e9','#f2afff'],
  ['小行星布丁','#e0a4ff','#8059e4','#ffe268'],['太空探测员','#bffcff','#7f95ff','#ffb960'],
  ['梦境王冠','#fff391','#f0943c','#ff68be'],['记忆星冕','#ffb6fa','#b955cf','#6cfdff'],
  ['星蝶幻翼','#78faff','#616cf5','#fb88fa'],['不灭凤羽','#ffe881','#f45146','#ff88ab'],
  ['一页书灵','#fff5cd','#eda76a','#4be6cf'],['许愿星宝','#fff690','#ffad3e','#ff76c4']
].map(([name,ink21,low21,spark21],i)=>({id:'acc21_'+i,name,slot21:['hat','wing','buddy'][Math.floor((i%6)/2)],acc21:i,ink21,low21,spark21}));
// 角色高度 168 时，帽子中心 (0,-153)、宽 78，背饰中心 (0,-67)、宽 198，跟宠中心 (86,-115)、宽 47。
// 轮廓缓存仅含下方的固定绘图指令，不随动画帧或换装次数增长。
const shapesAcc21=new Map();
function accessory21(item,x,y,size,front=true,t=0){
  if(item?.id==='crown24')return crownArt24(x,y,size,t);
  if(item?.id==='pack24')return littlePack24(x,y,size/151,t);
  if(item?.id==='post23')return postCap23(x,y,size,t);
  if(!item||!Number.isFinite(size)||size<=0)return;
  const {ink21:a,low21:b,spark21:c,acc21:n,slot21:kind}=item;
  const k=Math.floor(n/6)*2+n%2,d='#141a46',w='#ffffff',p='#fff4ad';
  const wave=Math.sin(t*3.8+n),pulse=.8+.2*Math.sin(t*5+n);
  g.save();g.translate(x,y);g.scale(size/104,size/104);g.lineJoin=g.lineCap='round';
  const fill=vert(-22,43,w,a,b),glass=vert(-26,49,a,b,d),shine=vert(-17,41,w,c,b);
  const at=(u,v,r,fn)=>{g.save();g.translate(u,v);g.rotate(r);fn();g.restore()};
  const both=fn=>{for(const side of [-1,1]){g.save();g.scale(side,1);fn(side);g.restore()}};
  function shape(path,ink,edge=d,thick=3){
    let q=shapesAcc21.get(path);if(!q){q=new Path2D(path);shapesAcc21.set(path,q)}
    if(ink){g.fillStyle=ink;g.fill(q)}
    if(edge){g.strokeStyle=edge;g.lineWidth=thick;g.stroke(q)}
  }
  const rim=(path,ink=w,s=2)=>shape(path,null,ink,s);
  const jewel=(u,v,r,color=c)=>{circle(u,v,r,color,d,2.2);ellipse(u-r*.3,v-r*.39,r*.43,r*.21,w)};
  const pearl=(u,v,r)=>circle(u,v,r,pearly(u-r*.38,v-r*.56,r*1.55,[w,a,b]),d,3);
  const bead=(u,v,r)=>{circle(u,v,r,w);circle(u,v,r*.57,c)};
  const twinkle=(u,v,r)=>glint7(u,v,r*pulse,w,.17);
  if(kind==='hat'){
    // 帽檐下缘压住额头。正反面保留轮廓，以胸针和帽扣区分朝向。
    g.translate(0,-.75*wave);
    if(k===0){
      circle(1,-20,6,c,d,3);
      shape('M-34 10Q-36-17-9-20Q23-26 32 3L32 12Q-2 17-34 10Z',fill);
      rim('M-8-19Q-21-12-20 7',b,2.6);
      shape('M-34 8Q-6-1 23 2Q48 6 48 15Q43 23 17 18L-28 16Z',shine);
      rim('M-28 10Q-1 3 17 5');
      front?starPin(4,-7,10,c,d):round20(-8,-10,17,8,3,d);
    }else if(k===1){
      both(()=>{shape('M0-7Q37-39 43-15Q51 7 40 18Q34 26 4 9Z',fill);
        shape('M9-3Q39-19 34-6Q33 7 9 4Z',b,null);rim('M15-10Q34-24 37-15',w,3);
        circle(32,12,2.6,p)});
      jewel(0,1,13,c);starPin(0,1,8,w);
    }else if(k===2){
      shape('M-35 13Q-35-15-6-18Q24-23 36 13Z',fill);
      for(let i=-2;i<=2;i++)line([i*9*.65,-12+Math.abs(i)*2.2,i*11,7],b,2.5);
      round20(-42,3,84,19,8,vert(3,19,w,a,b),d,3);
      for(let i=-4;i<=4;i++)line([i*8,9,i*8,16],b,2);
      pearl(-7,-20,10);jewel(21,10,9,c);starPin(21,10,6,w);
    }else if(k===3||k===12){
      both(()=>{poly([1,17,2,-8,22,-20,24,-1,43,-11,32,18],fill,d,3);
        poly([12,12,21,-13,23,8],b);circle(43,-11,4,c,d,1.9);
        if(k===3)poly([25,9,38,-4,32,11],w)});
      if(k===3){poly([0,-29,15,-3,0,19,-15,-3],shine,d,3);poly([0,-23,0,10,-10,-3],w)}
      else{poly([0,-26,19,15,-19,15],fill,d,3);starPin(0,-19,12,c,d);twinkle(0,-21,6)}
      round20(-36,10,72,11,5,vert(9,14,w,a,b),d,3);
      both(()=>{circle(23,15,3,b)});jewel(0,11,9);
    }else if(k===4){
      shape('M-40 10Q-47-14-15-20Q17-30 36-9Q49 2 34 16Q0 24-40 10Z',fill);
      shape('M-35-10Q-8-15 24 1L21 14Q-11-1-42 3Z',shine);
      shape('M-40 12Q-14 11 26-12Q44-21 41-2Q17 20-27 21Q-45 22-40 12Z',fill);
      rim('M-30 15Q1 8 26-7',w,3);jewel(18,3,11);
      poly([18,-4,22,2,17,9,13,3],w);
    }else if(k===5){
      shape('M-11 15V-17C-11-33 12-33 12-17V-5Q22-4 22-15Q23-23 31-20Q40-2 13 7V13Z',fill);
      shape('M-10 9Q-33 10-33-10Q-27-20-21-10Q-23-3-10-3Z',fill);
      rim('M-4-21V5',w,2.8);round20(-27,8,54,16,6,shine,d,3);
      at(14,-17,.4,()=>{for(let i=0;i<5;i++){g.rotate(TAU/5);ellipse(0,-6,4,6,c)}circle(0,0,4,p)});
    }else if(k===6){
      both(()=>{shape('M7 13L12-15Q17-23 22-17L23-7Q32-10 32-21Q37-29 43-21Q45-1 25 4L24 12Z',fill);
        rim('M17-11L17-4M37-18L36-13');circle(33,11,6,p,d,2)});
      shape('M-43 19Q0-5 43 19',null,b,8);jewel(0,8,12,w);starPin(0,7,9,c,d);
    }else if(k===7){
      shape('M-35 4Q-55-5-42-13Q0-37 42-13Q55-5 35 4Z',fill);
      round20(-35,-2,70,15,5,d,c,2);
      shape('M-32 10H32Q33 30 0 22Q-35 28-32 10Z',vert(9,16,'#506797',d));
      rim('M-23 15Q0 23 23 15',c);jewel(0,-6,11,c);starPin(0,-6,8,d);
    }else if(k===8){
      shape('M-35 16Q-35-10 0-10Q35-10 35 16Z',fill);
      round20(-41,10,82,12,6,shine,d,3);line([0,-9,0,-20],d,4);
      at(0,-20,Math.sin(t*6)*.14,()=>{both(s=>shape('M1-2Q34-21 43-4Q48 8 1 2Z',s>0?shine:fill));jewel(0,0,7)});
      starPin(0,6,10,c,d);
    }else if(k===9){
      both(()=>{pearl(32,10,13);pearl(19,1,14)});pearl(0,-3,19);
      rim('M-29 11Q0 20 29 11',c,5);
      both(()=>starPin(24,6,8,c,d));starPin(0,1,14,p,d);twinkle(-3,-3,6);
    }else if(k===10){
      both(()=>{line([12,12,24,-15],d,6);line([12,12,24,-15],a,2);jewel(24,-15,7)});
      shape('M-25 17Q-28-18 0-16Q27-17 25 17Z',fill);
      at(0,2,-.2,()=>{g.beginPath();g.ellipse(0,0,45,10,0,0,TAU);g.strokeStyle=d;g.lineWidth=9;g.stroke();g.strokeStyle=c;g.lineWidth=5;g.stroke()});
      starPin(3,-3,9,p);twinkle(38,-10,7);
    }else if(k===11){
      shape('M-28 12Q-19-29 23-25L10-12L29 13Z',fill);
      shape('M-42 11Q-11 4 40 7Q50 14 37 18Q-2 25-39 20Q-53 17-42 11Z',glass);
      shape('M-5-12A12 12 0 1 0 11 3Q-5 4-5-12Z',c,null);
      starPin(24,-20+wave*2,8,c,d);starPin(-22,13,5,w);
    }else{
      both(()=>{shape('M3 8Q28-11 47-13Q40-1 34 0L43 2Q33 16 8 17Z',shine);
        poly([3,1,23,-23,20,-5],fill,d,2.5);rim('M11 10L30 2')});
      poly([0,-25,17,3,0,25,-17,3],fill,d,3);
      starPin(0,1,12,c,d);twinkle(0,-1,7);
    }
  }else if(kind==='wing'){
    // 翼根固定在肩胛，羽片随拍翼角转动。背面能看到推进器排气和滑翔索。
    const flap=wave*(k===12?.13:.059);
    both(side=>{
      g.rotate(flap);const rimColor=front?a:c;
      if(k===0){
        const band='M3 1L21-14L47-16L38-4L24-3L15 5Z';
        shape(band,fill,d,2.3);
        shape('M4 4L25-1L42 0L31 9L21 8L13 12Z',shine,d,2.2);
        rim('M17-5L24-10L40-12',w,1.3);circle(31,-10,1.6,c);starPin(19,-8,3.7,p);
      }else if(k===1||k===11){
        const ship=k===11;
        shape(ship?'M5 0L20-4L31-15L46-7L37 13L5 6Z':'M3 5L17-13L43-8L32 12Z',glass,d,2);
        shape(ship?'M23-2L47-14L40 5L29 11Z':'M26-4L47-15L44 4L31 8Z',fill,d,2);
        at(ship?28:24,-1,ship?.24:.41,()=>{
          const dy=19+2*wave;
          poly([-6,6,0,dy,6,6],c);poly([-3,6,0,dy*.78,3,6],w);
          round20(-8,-13,16,24,6,fill,d,2.2);round20(-6,-6,12,9,4,d);
          if(ship){line([-3,-2,3,-2],c,2.2);line([0,-5,0,1],c,2.2)}
          else starPin(0,-2,4,p);
          round20(-6,6,12,4,2,d,c,1);
        });
        line([37,-4,42,-6],b,1.7);
      }else if(k===2){
        for(let j=2;j>=0;j--){
          at(8,4,j*.38-.47,()=>{
            let m=44-j*5;
            poly([0,0,18,-7,m,0,18,7],j===1?shine:fill,d,1.8);
            poly([2,0,18,-5,m-3,0],w);poly([18,.3,18,5,m-3,0],j===1?b:c);
          });
        }twinkle(39,-10,4);
      }else if(k===3||k===8){
        if(k===8)shape('M3 1Q11-12 47-17Q40-5 23 0Q22 8 6 8Z',shine,d,2);
        const shift=k===8?-6:1;
        at(1,shift,k===8?-.08:.11,()=>{
          shape('M4 4Q12-6 44-12Q51-3 34 0Q43 5 27 9Q32 15 19 16Q8 16 4 4Z',fill,d,2.2);
          rim('M13 7Q24 3 34 0M17 11L26 8',b,1.7);
          rim('M16 1Q26-5 37-7',w,2.4);
          if(k===3){circle(19,-4,3,c);circle(26,-6,2.3,c)}
          else starPin(22,-1,5,c,d);
        });
      }else if(k===4||k===13){
        const flame=k===13;
        if(flame)shape('M9 6Q24 7 42 17Q34 4 22 1L45 10Q43-1 30-3L8 0Z',b,d,2);
        for(let j=3;j>=0;j--){
          at(5,5,-.61+j*.216,()=>{
            const u=1-j*.115;g.scale(u,u);
            shape(flame?'M0 0Q17-13 30-6L44-3Q19 8 0 0Z':'M0 0L12-6L45-5L35 3L19 6Z',j%2?shine:fill,d,1.8);
            rim('M13 0L34-2',j%2?a:w,2);
          });
        }
        jewel(16,2,6);twinkle(16,1,3.1);
      }else if(k===5){
        poly([0,4,14,-14,48,-3,25,2,11,12],fill,d,2);
        poly([14,-14,26.5,2,41,-3],shine,d,1.6);line([4,11,42,-4],d,1.7);
        poly([13,-8,20,-3,14,1,9,-2],c,d,1.2);line([9,7,18,12,31,10],a,1.9);
        circle(30,10,2.4,c);
      }else if(k===6){
        at(0,0,wave*.04,()=>{
          shape('M6 4Q18-23 39-11Q57-1 39 6L31 5Q28 14 20 9Q10 15 6 4Z',fill,d,2.1);
          rim('M15 2Q28-16 41-4',w,2.6);
          rim('M23 7C21 21 37 8 37 19M32 5Q46 2 46 13',c,2.1);
          bead(37,19,2.7);bead(46,14,2.6);
        });
      }else if(k===7){
        shape('M4 1Q16-18 46-15Q38-1 47 6Q34 1 31 15Q17 4 10 12Z',fill,d,2);
        shape('M8 4Q19-7 39-12Q32-2 32 8L24 1Z',shine,null);
        rim('M16 0Q27-6 36-9M17 4L29 8',w,1.5);circle(36,-3,2.3,b);
      }else if(k===9){
        shape('M4 2L22-15L31-11L46-18L43 6Q31-1 26 15Q20 4 11 11Z',glass,d,2.4);
        rim('M15 2L24-10L26 10M24-10L40 2',a,1.8);
        poly([28,-7,39,-12,34,-5,41,-6,29,6,32,-2,25,-1],c);
      }else if(k===10){
        poly([0,3,35,-17,46,-14,33,-1,13,10],fill,d,2);
        poly([12,9,39,-2,31,10,17,15],shine,d,2);
        poly([16,1,35,-13,30,-3],c);line([25,6,33,3],w,1.8);twinkle(34,-11,4);
      }else{
        shape('M3 5Q16-19 40-18Q54-15 34 1Q49 13 28 17Q10 14 3 5Z',glass,d,2.4);
        shape('M12 0Q25-14 39-14Q38-6 26-1Z',shine,null);
        shape('M16 5Q29 0 35 9Q25 16 16 5Z',fill,null);
        starPin(30,7,3.4,d);bead(21,-5,2.6);twinkle(39,-13,4);
      }
      if(k!==12)line([4,4,13,0],rimColor,2.6);
    });
    poly([0,-8,12,0,0,11,-12,0],fill,d,2.1);jewel(0,1,5);
  }else{
    // 跟宠始终面向镜头，眼睛、鳍和尾巴分层运动。
    g.translate(0,3*wave);g.rotate(.07*Math.sin(t*2+n));
    const face=(h=1,scale=1,eye=d)=>{
      at(0,h,0,()=>{
        g.scale(scale,scale);
        both(()=>{
          if((t+n*.7)%4.6>4.44)line([8,-1,17,-1],eye,3.8);
          else{ellipse(12,-1,4.1,6.7,eye);circle(11,-3.5,1.45,w)}
          ellipse(20,6,5,2.65,'#ff7098ae');
        });
        rim('M-4 3Q0 9 4 3',eye,2.5);
      });
    };
    if(k===0){
      poly([-40,-10,-40,-36,-26,-36,-17,-25,17,-25,26,-36,40,-36,40,-10],fill,d,4);
      round20(-40,-21,80,50,10,fill,d,4);round20(-30,-15,60,32,10,d);
      rect(-5,-25,10,9,c);face(0,1.06,c);jewel(0,28,8,c);
      both(()=>{line([32,6,45,3],c,3);line([32,12,45,15],a,3)});
    }else if(k===1||k===11){
      const bot=k===11;
      line([0,-16,bot?0:17,-36],a,4);jewel(bot?0:17,-36,6);
      both(()=>{at(34,4,wave*.25,()=>round20(-5,-10,14,27,7,shine,d,3))});
      round20(-35,-27,70,54,bot?24:13,fill,d,4);
      round20(-28,-18,56,33,12,d);face(-1,.97,a);
      if(bot){round20(-17,20,34,9,4,d);poly([-10,29,0,41+4*wave,10,29],c)}
      else for(let i=-2;i<=2;i++)round20(i*8-2,18,4,6,2,d);
    }else if(k===2||k===3){
      both(()=>at(27,15,wave*.34,()=>{ellipse(3,2,16,10,d);ellipse(3,2,12,7,fill)}));
      pearl(0,1,33);
      if(k===3){
        poly([-10,-25,0,-46,9,-25],c,d,3);line([-4,-34,4,-38],w,2);ellipse(0,19,23,10,w);
      }else{
        ellipse(0,7,13,11,w);ellipse(0,4,5,3,d);
        both(()=>{line([17,9,38,7],d,1.9);line([18,13,34,16],d,1.9)});
      }face(-4,1.14);
    }else if(k===4){
      both(()=>at(27,0,wave*.21,()=>round20(-3,-17,17,30,9,fill,d,3)));
      round20(-29,-32,58,62,26,fill,d,4);
      rim('M-10-26Q-18-8-11 20M11-26Q18-8 11 20',b,3);
      at(-14,-30,.3,()=>{for(let i=0;i<6;i++){g.rotate(TAU/6);circle(0,-8,6,c)}circle(0,0,6,p)});
      round20(-29,15,58,18,8,shine,d,3);face(-4);
    }else if(k===5){
      shape('M-34 15Q-38-13-8-21Q18-28 30-4Q40 24 4 25Q-6 40 38 35Q31 47-9 41Q-35 38-34 15Z',shine,d,4);
      shape('M-36-5Q-47-24-18-30Q22-41 35-20Q43-4 23-4Q-6-12-36-5Z',fill,d,3);
      jewel(-2,-18,10);face(6);
    }else if(k===6){
      for(let j=-2;j<=2;j++)at(j*13,5,Math.sin(t*4+j)*.31,()=>{
        rim('M0 0C16 17-8 19 3 30',b,8);rim('M0 0C16 17-8 19 3 30',a,4);circle(3,30,4,c)});
      shape('M-38 3Q-38-34-3-36Q36-38 38 4Q34 21 18 12Q0 23-17 12Q-37 22-38 3Z',fill,d,4);
      rim('M-25-17Q-19-25-8-26',w,5);face(-3,1.11);
    }else if(k===7){
      poly([-19,-9,-45,-22,-42,20,-17,8],shine,d,4);
      poly([-13,-17,-6,-39,15,-19,-1,35,0,43,-13,10],shine,d,4);
      pearl(1,0,31);rim('M-14-25Q-27 1-13 22',w,6);face(-2,.86);
      circle(40,-28,5,null,a,3);circle(34,-40,3,w);
    }else if(k===8){
      both(()=>{poly([14,7,23,7,17,20,26,19,11,38,15,25,7,26],c,d,3)});
      shape('M-23 21Q-46 20-44 1Q-42-16-26-15Q-19-35 0-34Q23-32 26-14Q44-15 45 5Q45 26 21 21Q0 30-23 21Z',fill,d,4);
      face(-3,1.2);twinkle(-28,-12,8);
    }else if(k===9){
      both(()=>at(28,8,wave*.53,()=>{ellipse(7,1,14,9,d);ellipse(6,1,11,6,fill)}));pearl(0,1,30);
      poly([-8,-27,8,-42,6,-32,15,-34,8,-23],c,d,3);
      face(-4,1.12);poly([-9,4,0,-2,9,4,0,12],'#ff883e',d,2);
    }else if(k===10){
      pearl(0,1,31);
      at(0,3,-.36,()=>{rim('M-30-8C-71-4-36 15 0 13C37 13 68-4 30-9',d,10);rim('M-30-8C-71-4-36 15 0 13C37 13 68-4 30-9',c,5)});
      face(-6,.91);starPin(29,-22,10,p,d);
    }else if(k===12){
      both(()=>{shape('M0-18Q17-30 42-21L42 24Q23 18 0 30Z',shine,d,4);
        shape('M0-22Q10-35 36-26L36 16Q12 12 0 25Z',fill,d,3);
        rim('M6-15Q19-22 29-19',b,3)});
      line([0,-17,0,20],b,2);poly([13,13,26,12,26,36,19,28,13,36],c,d,2.5);face(-1,1.13);
    }else{
      at(0,0,.16*wave,()=>{starPin(0,0,46,fill,d);starPin(0,0,34,a);twinkle(-6,-23,8)});
      face(1,1.05);starPin(33,-28,8,c,d);starPin(-36,17,7,p,d);
    }
  }
  g.restore();
}
// V21 商店。经典商品沿用原编号、原价和所有权数组，装扮单独按槽保存。
const shopCfg21=CONFIG.boutique21, slots21=shopCfg21.slots, pay21=shopCfg21.rewards;
const skins21=shopCfg21.outfits.map(([name,bodyColor,accentColor,glowColor,pattern],i)=>({
  id:'suit21_'+i,slot21:'skin',name,bodyColor,accentColor,glowColor,pattern,ink21:accentColor
}));
const products21=new Map(),shelves21=[];
function tagItem21(it,slot,c,n){
  it.slot21=slot;it.chapter21=c;it.gate21=-1;
  if(c>=0){
    const r=shopCfg21.round;
    it.price=Math.round(shopCfg21.base[n]*shopCfg21.scale[c]/r)*r;
    it.gate21=shopCfg21.gate[n];
  }
  products21.set(it.id,it);
  return it;
}
const classic21=[...CHARACTERS.map(it=>tagItem21(it,'cast',-1)),...SCENES.map(it=>tagItem21(it,'scene',-1))];
for(const {chapter:c} of atlas14.worlds){
  const take=(group,n)=>group.slice(c*n,c*n+n);
  const items=[...take(cast21,2),...take(biomes21,2),...take(skins21,4),...take(accessories21,6)];
  const order=[8,0,4,2,12,5,10,6,13,9,1,7,3,11];
  items.forEach((it,i)=>tagItem21(it,i<2?'cast':i<4?'scene':it.slot21,c,i));
  shelves21.push(order.map(i=>items[i]));
}
CHARACTERS.push(...cast21);SCENES.push(...biomes21);
const extras21=[...skins21,...accessories21];
const honors23=CONFIG.honors23.map(row=>tagItem21({...row,price:0},row.slot21,-3));
for(const item of honors23)(item.slot21==='scene'?SCENES:extras21).push(item);
const shelves23=[-1,0,1,2,3,4,5,6,-3,-2];
function awardSnapshot23(){
  const ids=new Set(Object.keys(save.medals));
  for(const item of honors23)if(has21(item))ids.add(item.id);
  return ids;
}
function newAwards23(before){
  return [...awardSnapshot23()].filter(id=>!before.has(id)).map(id=>products21.get(id)?.name||badgeById(id)?.[1]).filter(Boolean);
}
// 一次达标，永久拥有。读旧档时不会把金币价格为 0 的限定当成初始赠品。
function giftHonors23(){
  for(const it of honors23){
    if(has21(it)||merit[it.stat23]<it.need23)continue;
    ownerList21(it).push(it.id);
    if(save.goal21===it.id)save.goal21=null;
  }
}

function readKit21(old,owned){
  const kit={};
  for(const key of ['skin','hat','wing','buddy','ride']){
    const id=old.gear21?.[key];
    kit[key]=owned.includes(id)&&products21.get(id)?.slot21===key?id:null;
  }
  return kit;
}
const ownerList21=it=>it.slot21==='cast'?save.ownedCharacters:it.slot21==='scene'?save.ownedScenes:save.owned21;
const has21=it=>ownerList21(it).includes(it.id);
function on21(it){
  return it.slot21==='cast'?save.currentCharacter===it.id:it.slot21==='scene'?save.currentScene===it.id&&save.pinScene21:save.gear21[it.slot21]===it.id;
}
function progress21(c){
  const world=atlas14.worlds[c],all=world.last-world.first+1;
  let cleared=0,stars=0,bosses=0;
  for(let i=world.first;i<=world.last;i++){
    const n=starsAt(i);if(n){cleared++;stars+=n;if(stageInfo(i).kind==='guardian')bosses++}
  }
  return {cleared,all,stars,bosses,final:+!!starsAt(world.last)};
}
// 解锁只读真实星级。跳章不会赠送战利品，已购商品永远可用。
function gate21(it,stats){
  if(it.stat23&&!has21(it))return {now:Math.min(it.need23,merit?.[it.stat23]||0),need:it.need23,title:it.rule23};

  const c=it.chapter21;
  if(c<0||has21(it))return null;
  const p=stats||progress21(c),k=it.gate21,v=shopCfg21.progress[k];
  const [now,need,title]=[
    [p.cleared,c===0?0:1,'本章首胜'],[p.cleared,v,'本章过关'],
    [p.bosses,v,'击败区域首领'],[p.cleared,Math.ceil(p.all*v),'本章过关'],
    [p.stars,Math.ceil(p.all*3*v),'收集本章星星'],[p.final,v,'击败章节首领']
  ][k];
  return now>=need?null:{now,need,title};
}
// 预览只拼出临时外观，购买时再核对真实角色、价格和门槛。
function dress21(tryOn=null){
  const base=tryOn?.slot21==='cast'?tryOn:products21.get(save.currentCharacter);
  const gear=save.gear21;
  const get=slot=>tryOn?.slot21===slot?tryOn:products21.get(gear[slot]);
  const suit=get('skin'),c={...base,suit,hat:get('hat'),wing:get('wing'),buddy:get('buddy'),ride23:get('ride')};
  if(suit)for(const k of ['bodyColor','accentColor','glowColor'])c[k]=suit[k];
  return c;
}
function wear(item){
  const it=products21.get(item?.id);
  if(!it||gate21(it)||!has21(it)&&save.coins<it.price)return false;
  const buying=!has21(it),slot=it.slot21;
  if(buying){save.coins-=it.price;ownerList21(it).push(it.id)}
  if(slot==='cast')save.currentCharacter=it.id;
  else if(slot==='scene'){save.currentScene=it.id;save.pinScene21=true}
  else save.gear21[slot]=it.id;
  if(save.goal21===it.id)save.goal21=null;
  afterDress21(buying);return true;
}
function remove21(it){
  if(!it||!on21(it))return;
  if(it.slot21==='scene')save.pinScene21=false;
  else if(it.slot21==='cast')save.currentCharacter=CHARACTERS[0].id;
  else save.gear21[it.slot21]=null;
  afterDress21(false);
}
function afterDress21(paid){
  sceneCache=menuCache=null;persist([]);effect(paid?'build':'tap');
  if(gameState==='SHOP'){
    mode.bought21=paid?time:undefined;mode.notice21=paid?'已购买并装备':'搭配已保存';
    mode.messageEnd21=time+1.45;
  }
}
// 每词每天只发一次主线奖励。重玩已通过的关卡不占当天的首次奖励名额。
function roadCoins21(q){
  if(run.stage&&starsAt(run.stage.i)||roadReady24(q.w)||q.w.paid24===dayNumber())return pay21.replay;
  const d=today();
  if(!d.hits21||typeof d.hits21!=='object'||Array.isArray(d.hits21))d.hits21={};
  const hits=d.hits21,id=q.w.id,n=number(hits[id]);
  if(n>=pay21.paidHits)return 0;
  hits[id]=n+1;
  return Math.round(P.coins*multiplier(run.combo)*(run.double?2:1))+(q.extra20||0);
}
function miniCoins21(key,amount){
  const day=today(),used=number(day[key]);
  if(!amount||used>=pay21.miniLimit)return 0;
  day[key]=used+1;earn(amount);return amount;
}
function prizeStage21(t,old,stars){
  if(!stars)return 0;
  const clear=old?0:t.kind==='final'?pay21.final:t.boss?pay21.guardian:CONFIG.map.prize;
  return clear+(stars===3&&old<3?pay21.three:0);
}
function newlyOpen21(c,prior){
  const next=progress21(c);
  return shelves21[c].filter(it=>gate21(it,prior)&&!gate21(it,next)).map(it=>it.id);
}
function goalLabel21(){
  const it=products21.get(save.goal21);
  if(!it||has21(it))return '';
  const lock=gate21(it),gap=it.price-save.coins;
  return it.name+'  ·  '+(lock?lock.title+' '+lock.now+'/'+lock.need:gap>0?'还差 '+fmt(gap)+' 金币':'可以购买了');
}
function loadSave(old={}){
  if(old.wordFormat===1&&Array.isArray(old.words))old={...old,words:old.words.map(unpackWord)};

  const custom=Array.isArray(old.custom)?old.custom.filter(w=>w&&typeof w.word==='string'&&w.id==='user_'+w.word):[];
  const records=Array.isArray(old.words)?old.words:old.mastery||{};
  const map=new Map(Array.isArray(records)?records.filter(Boolean).map(w=>[String(w.id??w.word),w]):Object.entries(records));
  const migration={now:Date.now(),n:0};
  const words=[...library26,...custom].map(w=>{
    const entry=map.get(String(w.id))??map.get(w.word)??map.get(w.word.toLowerCase())??map.get(({4107:'guilde',5425:'lowa'})[w.id]||'')??{};
    const streak=number(entry.streak??(typeof entry==='number'?entry:0));
    const correct=number(entry.correct??streak),wrong=number(entry.wrong);
    const migrated=number(old.version)<3;
    const mastered=entry===true||!!entry.mastered||(migrated&&streak>=L.mastery);
    const fast201=number(entry.fast201),fast=entry.lv23==null&&fast201>=2&&!mastered;
    const recallAt=fast?0:number(entry.recallAt)||number(entry.due)||(mastered?Date.now()+30*86400000:(correct||wrong)?Date.now():0);
    const recallStep=clamp(Math.floor(number(entry.recallStep??entry.interval)),0,L.intervals.length-1);
    const level=mastered?4:Math.min(3,number(entry.level??streak));
    return initWord23(entry,{id:w.id,fast201,streak,correct,wrong,mastered,level,neverShown:entry.neverShown??!(correct||wrong||mastered),
      due:recallAt,interval:recallStep,recallAt,recallStep,weekProof:!!entry.weekProof,monthProof:!!entry.monthProof,
      firstDay:number(entry.firstDay),lastDay:number(entry.lastDay),last:number(entry.last),spellDay:number(entry.spellDay),
      repaired:!!(entry.repaired??(wrong&&streak>0)),pending:fast?false:entry.pending??(wrong>0&&!streak&&!mastered),confused:fast?null:entry.confused||null,
      axes20:number(entry.axes20)&4095,look20:number(entry.look20),slow20:+!!entry.slow20,
      ms:number(entry.ms),changes:number(entry.changes),skips:number(entry.skips),timed:number(entry.timed)},migration);
  });
  function ownership(arr,items){
    return items.filter(i=>!i.price&&!i.stat23||(Array.isArray(arr)&&arr.includes(i.id))).map(i=>i.id);
  }
  const ownedCharacters=ownership(old.ownedCharacters,CHARACTERS),ownedScenes=ownership(old.ownedScenes,SCENES);
  const owned21=ownership(old.owned21,extras21),gear21=readKit21(old,owned21);
  const stats={};for(const k of ['gamesPlayed','typingGames','typingBestAccuracy','reviewPass','reviewFail','recordMeters','bestCombo','clean','activeDays','bestDays','lastDay','lastRecall','recallSuccess','dayOne','dayOneOK','seven','sevenOK','month','monthOK','week','weekRight','nextDay','nextDayCorrect','skips','decisions','decisionMs','changes'])stats[k]=number(old.stats?.[k]);

  const settings={...old.settings,chapter:!!old.settings?.chapter,sound:old.settings?.sound!==false,deck:(CONFIG.decks.some(a=>a[0]===old.settings?.deck)||(custom.length&&old.settings?.deck==='user'))?old.settings.deck:'all'};
  // 沿用 v3 存档和原有的角色编号。旧存档只补新增的偏好设置。
  for(const key of ['music','effects','voice'])settings[key]=Number.isFinite(settings[key])?clamp(settings[key],0,100):A[key];
  settings.shake=old.settings?.shake??!matchMedia('(prefers-reduced-motion: reduce)').matches;
  settings.flash=old.settings?.flash??!matchMedia('(prefers-reduced-motion: reduce)').matches;
  settings.moveHintSeen29=old.settings?.moveHintSeen29===true;
  settings.narrator=settings.voiceRevision===8&&['device','complete','human'].includes(settings.narrator)?settings.narrator:'complete';
  settings.voiceRevision=8;
  settings.reviewMinutes27=B27.choices.includes(settings.reviewMinutes27)?settings.reviewMinutes27:B27.minutes;
  // 老玩家原先选过双选也使用同一条字母路线。
  delete settings.letterDuel;
  settings.repeatWord=settings.repeatWord===true;settings.voiceSlow=settings.voiceSlow===true;delete settings.autoExample25;
  settings.voiceName=typeof settings.voiceName==='string'?settings.voiceName:'';
  settings.calls=settings.calls!==false;
  const medals={};for(const [key]of CONFIG.medals)if(number(old.medals?.[key]))medals[key]=number(old.medals[key]);
  const unseen=Array.isArray(old.unseen)?old.unseen.filter(k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(medals,k)):[];
  // 兼容以前的余额和已购买物品。
  const spent=[...CHARACTERS,...SCENES,...extras21].filter(i=>ownedCharacters.includes(i.id)||ownedScenes.includes(i.id)||owned21.includes(i.id)).reduce((n,i)=>n+i.price,0);
  const coins=number(old.coins??old.totalEarned);
  const mem23=readMemory23(old.mem23);
  return {version:CONFIG.version,pace27:readPace27(old.pace27),mem23,guard24:readGuard24(old.guard24,words,mem23.batch),medals,unseen,score:number(old.score),coins,totalEarned:Math.max(number(old.totalEarned),coins+spent),
    home20:{peak:Math.min(WORDS.length,number(old.home20?.peak)),night:!!old.home20?.night,pet:number(old.home20?.pet)},
    placement20:old.placement20?.ids?.length>=0&&Array.isArray(old.placement20.ids)?old.placement20:null,
    guard20:!!old.guard20, ...initCourse14(old,settings),meters:number(old.meters),custom,day:old.day||{},
    bestScore:number(old.bestScore),words,ownedCharacters,ownedScenes,stats,settings,
    owned21,gear21,pinScene21:old.pinScene21===true&&ownedScenes.includes(old.currentScene),goal21:products21.has(old.goal21)?old.goal21:null,
    currentCharacter:ownedCharacters.includes(old.currentCharacter)?old.currentCharacter:ownedCharacters[0],
    currentScene:ownedScenes.includes(old.currentScene)?old.currentScene:ownedScenes[0]};
}
function makeVocabulary256(data){return [...library26,...data.custom].map((w,i)=>({...w,...data.words[i]}))}
let save=bootProgress256(),vocab=makeVocabulary256(save);
const dayNumber=()=>{const now=new Date();return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000};
function today(){
  const date=dayNumber();
  if(save.day.date!==date)save.day={date,ids:[],fresh:[],reviews:[],combo:0,paid:[],milliseconds:0};
  return save.day;
}
// 统计信息由下面的词库索引统一提供。
const growth=()=>L.suitAt.filter(v=>v<=completed()).length;
const route=()=>run?.stage?.chapter??-1;
const scene=()=>route()>=0&&!save.pinScene21?SCENES[CONFIG.map.scenes[route()]]:products21.get(save.currentScene);
const avatar=()=>dress21();
// 词表按需建索引。所有列表共享同一个词条对象，进度变化立即可见。
const coreIds=new Set([1,2,3,5,6,7,8,9,11,12,13,15,16,17,18,19,20,21,22,23,24,25,26,28,29,30,31,33,34,36,37,38,41,42,43,44,46,47,48,49,50,51,52,53,54,55,57,59,60,62,64,65,66,67,68,69,71,72,74,77,78,79,81,82,83,86,87,88,90,93,95,96,98,99,100,102,106,107,108,111,112,113,115,119,121,122,123,126,127,129,130,131,132,134,135,137,138,140,143,144,146,147,154,155,156,158,160,162,163,164,165,168,169,171,173,180,181,182,184,186,187,188,191,192,193,195,197,198,199,200,201,202,204,210,211,212,213,215,216,219,223,226,227,229,230,232,233,234,237,238,241,245,248,249,250,252,254,257,259,260,262,263,264,266,267,268,273,274,279,285,286,287,289,290,292,293,295,297,299,302,313,315,325,329,333,335,337,338,339,340,341,342,344,347,348,349,352,353,354,356,358,360,361,362,365,368,370,372,376,379,380,382,384,386,388,390,391,393,394,395,400,401,402,403,405,406,407,408,410,411,413,416,417,418,419,422,423,424,427,430,433,434,436,437,439,440,443,445,446,450,452,456,457,458,461,463,464,465,467,468,469,470,471,477,478,485,488,489,493,495,498,509,513,515,516,517,519,520,521,522,524,526,527,528,529,531,532,533,535,538,539,540,542,543,544,545,548,549,550,552,554,555,557,560,562,563,570,574,576,578,579,582,584,589,590,595,598,599,600,601,604,608,609,612,613,614,615,617,619,623,625,626,635,638,639,640,643,644,645,646,648,649,651,652,653,654,655,657,659,660,662,663,665,671,672,673,674,678,681,683,684,686,687,691,693,694,697,698,701,703,704,706,710,711,712,713,714,715,716,717,718,720,723,724,729,731,732,734,739,741,743,744,746,749,750,752,753,754,755,756,760,764,767,768,770,771,773,777,778,781,788,789,790,792,793,800,802,803,804,805,806,807,808,815,820,821,826,828,829,830,832,834,835,836,837,838,840,841,842,845,847,848,850,857,861,862,867,869,870,871,877,882,886,897,899,903,909,912,919,920,922,923,925,927,934,935,936,937,938,939,940,942,943,944,950,952,953,956,959,964,967,978,979,986,993,994,995,996,997,998,999,1000,1001,1003,1007,1008,1013,1014,1022,1023,1025,1027,1028,1029,1030,1031,1032,1034,1037,1038,1039,1043,1044,1048,1051,1052,1054,1055,1062,1067,1071,1074,1075,1076,1077,1078,1086,1087,1088,1089,1092,1094,1100,1105,1109,1114,1118,1119,1120,1124,1127,1131,1136,1140,1142,1149,1152,1157,1158,1159,1163,1165,1166,1168,1169,1170,1171,1176,1178,1182,1184,1185,1186,1187,1191,1192,1194,1200,1204,1209,1213,1219,1224,1225,1227,1229,1231,1234,1238,1239,1241,1243,1248,1256,1258,1259,1261,1262,1263,1264,1268,1272,1274,1275,1276,1278,1280,1282,1283,1284,1290,1292,1293,1298,1299,1307,1308,1309,1310,1312,1314,1316,1320,1328,1329,1332,1335,1336,1339,1340,1341,1343,1344,1346,1348,1350,1357,1358,1359,1360,1363,1366,1368,1371,1372,1373,1376,1380,1381,1383,1387,1392,1393,1395,1397,1404,1405,1406,1407,1408,1409,1411,1412,1415,1416,1417,1421,1423,1425,1426,1427,1431,1432,1433,1434,1437,1441,1443,1444,1447,1448,1451,1452,1455,1461,1462,1472,1475,1481,1487,1488,1491,1494,1498,1502,1506,1507,1515,1517,1520,1522,1524,1525,1527,1530,1532,1535,1539,1542,1543,1544,1547,1549,1552,1554,1561,1565,1567,1568,1569,1571,1573,1575,1576,1579,1584,1594,1601,1602,1607,1608,1610,1611,1615,1616,1618,1625,1626,1627,1628,1629,1633,1635,1646,1647,1648,1651,1652,1653,1654,1655,1657,1658,1659,1661,1663,1668,1670,1671,1673,1676,1680,1683,1684,1686,1688,1689,1691,1699,1701,1702,1703,1704,1705,1707,1711,1713,1715,1719,1720,1722,1727,1729,1731,1732,1733,1735,1737,1738,1741,1742,1746,1749,1751,1752,1753,1754,1755,1756,1757,1758,1761,1766,1767,1768,1769,1770,1771,1772,1775,1777,1779,1781,1782,1783,1788,1789,1790,1792,1793,1794,1796,1797,1798,1799,1801,1802,1803,1804,1805,1807,1808,1809,1810,1811,1813,1814,1816,1817,1820,1823,1824,1825,1826,1830,1833,1835,1837,1838,1841,1845,1847,1849,1850,1851,1853,1854,1856,1857,1859,1861,1863,1865,1866,1868,1871,1872,1873,1878,1884,1885,1888,1889,1893,1894,1895,1896,1898,1899,1901,1902,1905,1906,1907,1908,1909,1911,1912,1914,1915,1917,1918,1921,1922,1923,1925,1928,1929,1930,1932,1934,1936,1938,1939,1941,1942,1943,1944,1945,1947,1950,1951,1952,1953,1957,1959,1961,1962,1963,1966,1968,1969,1970,1971,1973,1974,1976,1977,1979,1980,1981,1984,1986,1988,1990,1992,1993,1995,1996,1997,1999,2003,2008,2009,2010,2014,2015,2016,2020,2022,2024,2028,2030,2031,2033,2035,2036,2038,2042,2044,2047,2048,2049,2053,2054,2056,2059,2064,2066,2067,2068,2069,2070,2075,2076,2079,2080,2082,2083,2084,2085,2086,2089,2091,2095,2097,2098,2099,2100,2101,2104,2105,2106,2108,2110,2111,2115,2118,2119,2122,2123,2124,2126,2130,2132,2133,2135,2136,2137,2141,2143,2145,2146,2147,2151,2152,2155,2160,2162,2165,2166,2168,2173,2175,2176,2177,2178,2179,2182,2184,2186,2188,2191,2192,2193,2194,2196,2201,2203,2205,2209,2212,2215,2216,2218,2220,2222,2223,2231,2239,2241,2246,2247,2249,2251,2266,2267,2268,2272,2274,2276,2279,2282,2285,2287,2288,2289,2290,2292,2293,2294,2295,2297,2298,2300,2301,2302,2304,2305,2306,2308,2311,2313,2314,2317,2319,2321,2322,2323,2324,2325,2326,2328,2332,2334,2335,2338,2342,2345,2346,2347,2348,2349,2350,2352,2354,2355,2360,2361,2365,2366,2368,2369,2370,2372,2375,2376,2378,2379,2380,2381,2383,2386,2389,2390,2391,2395,2397,2402,2403,2407,2409,2410,2413,2418,2420,2423,2424,2425,2426,2427,2430,2433,2434,2437,2440,2441,2444,2446,2448,2449,2450,2452,2454,2460,2461,2462,2464,2465,2466,2468,2470,2471,2475,2476,2478,2479,2480,2481,2486,2489,2490,2493,2497,2500,2501,2502,2503,2505,2506,2508,2509,2510,2512,2513,2515,2519,2520,2522,2525,2526,2530,2533,2536,2539,2540,2541,2542,2544,2545,2547,2548,2550,2552,2553,2554,2555,2560,2561,2562,2563,2569,2572,2579,2582,2583,2584,2586,2587,2589,2590,2591,2593,2597,2600,2601,2602,2603,2606,2607,2608,2612,2613,2614,2619,2620,2621,2626,2628,2630,2631,2634,2635,2636,2638,2639,2640,2642,2643,2644,2645,2646,2647,2648,2649,2650,2655,2657,2658,2660,2661,2662,2664,2665,2668,2672,2675,2677,2679,2680,2683,2685,2686,2690,2692,2695,2697,2698,2699,2700,2702,2703,2705,2706,2710,2712,2713,2716,2721,2722,2725,2727,2729,2731,2732,2734,2736,2741,2742,2743,2744,2745,2747,2748,2755,2756,2757,2758,2760,2761,2763,2764,2770,2772,2775,2777,2778,2783,2785,2786,2796,2798,2804,2805,2809,2811,2816,2818,2821,2822,2824,2831,2835,2837,2840,2842,2848,2856,2859,2864,2867,2868,2869,2871,2872,2873,2876,2880,2881,2882,2886,2889,2895,2900,2902,2916,2919,2921,2922,2926,2931,2935,2937,2939,2943,2944,2946,2948,2952,2953,2954,2956,2960,2961,2962,2963,2964,2968,2969,2970,2971,2972,2973,2974,2975,2977,2978,2981,2984,2986,2989,2991,2994,2995,2996,2997,2998,3004,3007,3008,3011,3012,3016,3017,3020,3022,3025,3026,3027,3029,3031,3033,3034,3036,3038,3042,3044,3048,3050,3051,3053,3055,3059,3062,3063,3064,3065,3074,3075,3076,3077,3079,3081,3082,3083,3084,3085,3086,3087,3090,3092,3095,3097,3100,3101,3103,3105,3106,3107,3111,3113,3114,3115,3118,3120,3124,3125,3126,3128,3132,3133,3134,3135,3137,3138,3145,3146,3147,3148,3151,3154,3155,3156,3158,3162,3166,3167,3168,3169,3171,3172,3173,3178,3180,3181,3183,3185,3188,3197,3198,3199,3200,3203,3204,3205,3212,3221,3222,3224,3225,3226,3228,3229,3233,3234,3235,3240,3242,3245,3247,3251,3252,3254,3257,3258,3260,3261,3262,3263,3265,3267,3268,3270,3274,3275,3276,3278,3280,3282,3284,3286,3288,3289,3290,3291,3294,3299,3303,3305,3307,3308,3309,3313,3315,3316,3319,3323,3324,3327,3329,3330,3331,3332,3334,3335,3337,3339,3340,3341,3343,3347,3348,3349,3351,3352,3353,3361,3362,3363,3364,3368,3369,3370,3372,3374,3375,3377,3378,3380,3381,3384,3390,3391,3397,3402,3405,3413,3414,3416,3418,3419,3423,3424,3429,3432,3437,3440,3441,3443,3445,3449,3454,3455,3456,3463,3466,3468,3472,3475,3477,3481,3484,3489,3494,3497,3498,3499,3501,3504,3507,3509,3516,3518,3521,3523,3527,3528,3530,3532,3533,3536,3552,3560,3563,3566,3567,3569,3570,3571,3572,3574,3576,3578,3581,3589,3597,3598,3600,3604,3606,3607,3613,3614,3619,3625,3626,3627,3631,3637,3641,3642,3643,3649,3650,3652,3654,3657,3664,3675,3678,3682,3683,3686,3690,3693,3698,3701,3702,3703,3705,3706,3707,3708,3709,3713,3714,3720,3721,3722,3725,3726,3731,3734,3735,3736,3738,3741,3742,3743,3744,3746,3747,3749,3750,3751,3755,3757,3761,3764,3771,3778,3782,3783,3789,3791,3796,3799,3804,3805,3807,3810,3811,3813,3815,3817,3820,3821,3822,3825,3828,3829,3830,3833,3834,3836,3839,3841,3844,3848,3849,3854,3856,3861,3865,3867,3868,3869,3873,3874,3876,3879,3881,3882,3883,3885,3886,3887,3889,3890,3896,3907,3909,3912,3917,3921,3929,3931,3934,3936,3938,3940,3941,3943,3944,3945,3948,3949,3951,3953,3961,3962,3963,3968,3969,3971,3974,3975,3976,3978,3979,3980,3981,3984,3998,3999,4000,4002,4004,4005,4007,4008,4009,4010,4014,4018,4019,4023,4036,4037,4038,4041,4043,4044,4046,4048,4052,4054,4057,4058,4060,4061,4071,4072,4074,4075,4076,4077,4079,4083,4084,4085,4086,4088,4092,4093,4095,4097,4098,4105,4108,4110,4111,4117,4120,4128,4130,4141,4144,4146,4152,4155,4159,4162,4168,4171,4174,4177,4185,4186,4187,4188,4191,4198,4200,4204,4205,4206,4207,4209,4210,4211,4213,4215,4219,4221,4224,4233,4234,4246,4248,4250,4252,4253,4256,4258,4260,4263,4271,4276,4278,4280,4281,4282,4283,4286,4288,4296,4297,4299,4300,4309,4310,4311,4312,4314,4315,4321,4323,4328,4339,4343,4344,4346,4347,4355,4356,4357,4362,4363,4364,4366,4367,4376,4380,4387,4389,4392,4393,4396,4398,4399,4402,4403,4404,4407,4409,4418,4419,4420,4424,4425,4426,4428,4431,4434,4442,4444,4448,4450,4452,4453,4455,4468,4469,4471,4472,4473,4476,4477,4478,4480,4481,4483,4484,4487,4488,4490,4494,4496,4497,4498,4500,4502,4504,4506,4508,4510,4511,4512,4515,4518,4519,4521,4523,4524,4530,4531,4532,4533,4534,4535,4538,4540,4542,4543,4544,4546,4548,4549,4552,4555,4558,4559,4561,4562,4563,4567,4571,4578,4580,4583,4586,4587,4590,4592,4593,4599,4600,4602,4607,4609,4610,4611,4612,4613,4616,4617,4618,4621,4622,4626,4628,4633,4636,4638,4639,4644,4645,4646,4647,4650,4651,4653,4658,4666,4667,4669,4670,4672,4673,4678,4680,4685,4688,4691,4701,4706,4707,4709,4713,4714,4716,4718,4719,4722,4725,4726,4730,4731,4732,4733,4738,4739,4740,4741,4743,4744,4745,4746,4747,4750,4752,4757,4758,4760,4761,4762,4763,4766,4767,4768,4770,4775,4776,4780,4781,4783,4789,4790,4792,4794,4797,4799,4802,4803,4805,4806,4810,4812,4814,4815,4818,4820,4821,4824,4825,4827,4828,4830,4831,4833,4834,4837,4838,4839,4842,4844,4845,4847,4848,4851,4852,4854,4856,4862,4865,4868,4870,4877,4879,4880,4885,4886,4889,4892,4893,4898,4901,4902,4904,4906,4907,4910,4912,4916,4918,4922,4926,4931,4932,4933,4935,4936,4937,4940,4943,4945,4946,4949,4951,4954,4955,4959,4960,4961,4962,4971,4973,4975,4985,4988,4992,4996,5000,5002,5005,5006,5009,5014,5017,5019,5025,5026,5032,5033,5035,5039,5044,5048,5050,5051,5052,5053,5062,5066,5068,5073,5075,5078,5079,5080,5087,5089,5092,5093,5101,5105,5106,5110,5113,5121,5127,5136,5139,5141,5144,5145,5146,5155,5160,5164,5165,5168,5170,5175,5179,5181,5182,5183,5184,5186,5191,5192,5195,5196,5197,5198,5200,5201,5203,5204,5205,5208,5209,5211,5212,5213,5215,5218,5219,5226,5227,5231,5234,5235,5239,5241,5246,5248,5249,5251,5252,5253,5256,5260,5263,5266,5269,5271,5273,5274,5275,5277,5278,5280,5281,5284,5286,5287,5300,5304,5307,5309,5311,5312,5315,5316,5317,5319,5320,5321,5329,5330,5331,5336,5338,5341,5343,5347,5349,5351,5353,5355,5356,5359,5360,5361,5362,5367,5371,5375,5376,5379,5382,5383,5387,5396,5398,5402,5407,5411,5413,5419,5426,5428,5432,5438,5441,5443,5444,5446,5450,5451,5452,5453,5454,5455,5456,5457,5464,5471,5472,5473,5474,5475,5480,5481,5482,5484,5489,5491,5493,5498,5500,5501,5503,5505,5506,5508,5510,5516,5517,5519,5522,5523,5524,5525,5526,5528,5529,5530,5532,5533,5534,5539,5541,5542,5543,5545,5547,5557,5563,5567,5568,5570,5573,5578,5579,5580,5581,5582,5584,5586,5591,5592,5596,5600,5603,5606,5608,5611,5615,5618,5621,5622,5623,5624,5626,5629,5631,5633,5640,5641,5642,5643,5644,5645,5646,5651,5652,5656,5659,5661,5662,5663,5664,5666,5667,5668,5670,5674,5675,5679,5682,5686,5691,5694,5696,5699,5700,5701,5703,5704,5705,5709,5711,5712,5713,5719,5727,5728,5729,5730,5732,5737,5742,5746,5748,5751,5754,5755,5758,5763,5767,5769,5771,5776,5778,5780,5781,5785,5786,5788,5789,5791,5794,5798,5801,5806,5809,5810,5827,5831,5833,5835,5836,5837,5841,5844,5848,5849,5853,5855,5857,5858,5859,5862,5865,5866,5867,5868,5869,5870,5871,5874,5878,5879,5883,5884,5885,5888,5890,5891,5895,5898,5899,5906,5910,5913,5915,5916,5918,5919,5920,5922,5924,5925,5927,5929,5930,5933,5934,5936,5937,5938,5949,5955,5956,5958,5961,5963,5964,5965,5966,5967,5969,5971,5972,5973,5979,5984,5985,5995,5997,5998,5999,6002,6005,6007,6014,6020,6023,6024,6026,6040,6041,6045,6051,6052,6054,6055,6056,6058,6059,6063,6064,6065,6071,6079,6082,6085,6088,6096,6098,6101,6103,6105,6107,6110,6117,6121,6127,6129,6130,6131,6139,6148,6152,6156,6167,6168,6170,6171,6173,6174,6175,6178,6179,6182,6184,6185,6186,6188,6189,6190,6192,6194,6196,6200,6205,6206,6208,6210,6214,6216,6217,6225,6227,6229,6232,6234,6236,6239,6240,6241,6242,6243,6245,6246,6248,6251,6252,6253,6258,6264,6265,6269,6274,6275,6277,6280,6281,6287,6288,6291,6298,6302,6308,6313,6318,6319,6320,6325,6326,6331,6334,6335,6336,6337,6340,6341,6343,6344,6346,6349,6351,6353,6354,6355,6356,6358,6359,6361,6365,6367,6370,6372,6376,6377,6378,6382,6385,6386,6388,6389,6392,6398,6405,6407,6409,6411,6412,6414,6417,6419,6420,6422,6425,6426,6427,6428,6434,6435,6438,6441,6443,6444,6448,6449,6453,6456,6458,6461,6467,6469,6470,6472,6476,6478,6482,6483,6486,6489,6490,6493,6497,6499,6500,6505,6507,6509,6510,6514,6519,6520,6521,6523,6527,6528,6531,6534,6535,6539,6542,6544,6545,6547,6548,6549,6550,6551,6552,6563,6565,6568,6569,6571,6572,6575,6576,6580,6585,6586,6588,6589,6594,6595,6597,6598,6599,6601,6602,6605,6606,6608,6609,6611,6613,6615,6616,6618,6619,6620,6632,6640,6642,6647,6650,6659,6662,6663,6665,6666,6667,6670,6672,6675,6677,6678,6679,6680,6681,6682,6686,6689,6692,6694,6695,6696,6698,6699,6700,6701,6704,6705,6708,6711,6712,6713,6714,6715,6716,6718,6722,6723,6725,6726,6729,6730,6731,6734,6736,6737,6740,6742,6743,6748,6752,6754,6755,6756,6758,6766,6774,6777,6782,6785,6787,6792,6798,6800,6802,6805,6807,6808,6815,6816,6817,6818,6822,6825,6826,6827,6829,6830,6833,6834,6836,6839,6841,6847,6849,6850,6851,6852,6854,6855,6856,6857,6859,6860,6863,6866,6867,6870,6875,6882,6883,6884,6885,6887,6892,6895,6896,6897,6902,6903,6906,6907,6911,6914,6915,6918,6920,6921,6926,6928,6929,6932,6935,6936,6937,6943,6944,6952,6956,6958,6960,6963,6967,6969,6970,6972,6973,6976,6977,6978,6979,6980,6984,6986,6988,6990,6994,6995,6999,7001,7003,7008,7009,7011,7012,7015,7016,7021,7022,7027,7030,7031,7032,7033,7035,7038,7040,7041,7043,7050,7052,7054,7055,7058,7061,7066,7069,7070,7071,7072,7073,7074,7076,7078,7080,7083,7086,7090,7091,7093,7097,7098,7099,7101,7103,7108,7109,7110,7112,7113,7115,7118,7119,7126,7128,7129,7131,7134,7135,7136,7138,7143,7144,7145,7151,7152,7154,7157,7161,7162,7164,7168,7170,7171,7172,7177,7179,7184,7192,7194,7195,7197,7199,7200,7202,7204,7205,7207,7209,7210,7213,7215,7218,7219,7220,7221,7222,7223,7224,7226,7227,7228,7231,7232,7233,7238,7239,7240,7242,7243,7244,7246,7248,7254,7256,7258,7259,7265,7266,7267,7268,7272,7274,7280,7284,7286,7290,7291,7292,7297,7298,7300,7301,7302,7303,7306,7307,7308,7309,7315,7316,7317,7322,7323,7329,7331,7332,7333,7336,7339,7341,7342,7344,7346,7348,7349,7350,7351,7353,7354,7355,7358,7363,7367,7370,7373,7374,7375,7376,7377,7378,7384,7385,7386,7387,7390,7391,7393,7396,7402,7403,7405,7412,7415,7419,7421,7422,7423,7424,7425,7427,7428,7430,7431,7432,7437,7441,7444,7445,7446,7447,7451,7453,7455,7456,7457,7458,7461,7468,7470,7472,7478,7481,7483,7484,7488,7489,7492,7495,7496,7498,7502,7503,7505,7507,7508,7509,7511,7512,7513,7514,7515,7516,7517,7518,7520,7521,7522,7526,7527,7529,7530,7531,7532,7534,7537,7539,7540,7541,7544,7546,7549,7551,7555,7556,7559,7560,7566,7570,7576,7578,7581,7585,7586,7589,7591,7593,7596,7598,7602,7603,7605,7608,7609,7612,7614,7618,7623,7626,7631,7633,7636,7638,7640,7641,7644,7645,7646,7649,7652,7653,7654,7655,7656,7658,7659,7661,7663,7664,7665,7666,7671,7673,7674,7675,7676,7677,7681,7683,7684,7685,7686,7689,7692,7693,7694,7699,7700,7704,7714,7715,7716,7717,7720,7723,7725,7726,7730,7732,7733,7737,7738,7741,7743,7747,7748,7749,7750,7755,7756,7759,7760,7762,7763,7764,7768,7771,7774,7775,7776,7778,7779,7781,7782,7784,7785,7787,7789,7791,7794,7795,7796,7797,7799,7808,7809,7811,7812,7815,7816,7820,7823,7825,7826,7827,7828,7829,7831,7833,7835,7836,7839,7840,7841,7842,7844,7847,7848,7849,7850,7851,7852,7855,7860,7861,7863,7868,7874,7877,7878,7879,7882,7883,7886,7887,7889,7892,7893,7894,7895,7896,7900,7901,7903,7904,7911,7913,7915,7918,7919,7920,7921,7923,7929,7939,7947,7949,7951,7955,7957,7962,7964,7965,7966,7967,7974,7978,7979,7980,7983,7984,7985,7987,7990,7992,7993,7994,7997,8003,8011,8014,8018,8022,8024,8028,8030,8031,8037,8039,8041,8042,8046,8047,8048,8053,8054,8056,8057,8059,8060,8061,8068,8070,8071,8076,8077,8080,8082,8084,8086,8089,8090,8091,8092,8094,8096,8100,8102,8103,8104,8105,8106,8107,8111,8112,8117,8119,8121,8124,8125,8126,8128,8129,8130,8131,8132,8133,8134,8137,8138,8147,8153,8154,8156,8162,8163,8164,8170,8173,8176,8177,8180,8182,8190,8192,8194,8195,8196,8197,8198,8202,8203,8210,8211,8215,8216,8219,8220,8223,8225,8227,8229,8230,8233,8234,8235,8240,8244,8245,8247,8249,8261,8263,8264,8265,8270,8273,8274,8276,8278,8280,8286,8288,8289,8294,8296,8297,8298,8299,8300,8303,8306,8307,8308,8311,8312,8320,8321,8331,8335,8338,8343,8344,8346,8347,8349,8351,8353,8354,8355,8358,8362,8368,8370,8372,8374,8378,8383,8384,8388,8389,8391,8395,8398,8400,8401,8402,8404,8406,8408,8409,8411,8419,8422,8427,8435,8437,8438,8445,8447,8449,8453,8455,8457,8460,8467,8468,8469,8474,8475,8476,8477,8478,8480,8483,8487,8488,8490,8492,8494,8499,8502,8504,8508,8510,8515,8517,8519,8522,8523,8524,8526,8533,8537,8538,8541,8543,8545,8552,8554,8555,8556,8562,8563,8565,8567,8568,8569,8573,8574,8575,8576,8577,8578,8580,8581,8588,8597,8599,8601,8602,8608,8611,8612,8623,8624,8627,8628,8629,8632,8634,8638,8640,8642,8644,8646,8649,8650,8655,8657,8660,8662,8663,8664,8666,8667,8668,8677,8679,8680,8681,8682,8684,8687,8689,8691,8694,8695,8696,8697,8702,8704,8705,8707,8708,8709,8710,8714,8717,8720,8721,8722,8723,8724,8727,8728,8730,8731,8733,8735,8736,8737,8739,8742,8743,8744,8745,8750,8751,8752,8754,8755,8758,8759,8760,8762,8764,8765,8768,8771,8774,8775,8777,8778,8780,8785,8788,8789,8792,8793,8794,8795,8796,8799,8801,8802,8803,8808,8816,8818,8819,8825,8826,8828,8831,8833,8835,8836,8837,8839,8842,8844,8845,8847,8849,8850,8852,8861,8871,8876,8878,8880,8882,8885,8887,8889,8891,8898,8900,8902,8906,8907,8909,8911,8912,8913,8923,8927,8928,8929,8931,8932,8934,8937,8938,8940,8942,8943,8944,8947,8950,8951,8952,8954,8955,8956,8957,8958,8959,8960,8961,8962,8965,8967,8968,8969,8970,8971,8972,8974,8977,8982,8984,8989,8992,8993,8999,9005,9007,9013,9014,9022,9023,9026,9029,9032,9033,9036,9037,9038,9044,9046,9048,9051,9052,9053,9054,9061,9062,9063,9067,9068,9071,9072,9075,9078,9080,9082,9084,9085,9086,9087,9089,9090,9092,9093,9095,9099,9101,9102,9103,9105,9106,9108,9109,9110,9111,9112,9113,9114,9115,9116,9118,9119,9123,9124,9126,9127,9132,9133,9134,9136,9138,9139,9142,9143,9146,9152,9153,9154,9156,9157,9160,9161,9163,9164,9166,9168,9170,9171,9172,9174,9176,9178,9180,9182,9183,9190,9194,9196,9199,9200,9201,9204,9214,9215,9216,9221,9222,9233,9235,9238,9239,9241,9242,9243,9245,9248,9250,9259,9261,9262,9263,9264,9267,9268,9270,9271,9273,9274,9275,9276,9280,9282,9283,9286,9288,9289,9290,9292,9293,9297,9298,9300,9303,9304,9310,9316,9318,9323,9331,9334,9337,9338,9339,9340,9344,9358,9360,9369,9371,9377,9379,9380,9381,9383,9384,9390,9391,9393,9399,9402,9413,9420,9424,9429,9432,9433,9435,9436,9455,9456,9457,9459,9461,9464,9471,9475,9477,9478,9482,9485,9487,9488,9489,9492,9495,9498,9499,9504,9506,9507,9508,9510,9511,9512,9513,9514,9516,9517,9519,9520,9521,9524,9525,9527,9529,9530,9531,9532,9536,9537,9539,9541,9542,9551,9552,9554,9555,9556,9561,9562,9565,9568,9569,9573,9574,9577,9580,9581,9582,9583,9586,9588,9590,9595,9601,9603,9604,9608,9610,9613,9614,9617,9620,9622,9623,9626,9633,9635,9636,9637,9638,9639,9640,9641,9643,9645,9646,9649,9650,9653,9666,9668,9681,9696,9697,9698,9701,9703,9705,9708,9710,9711,9723,9728,9729,9747,9749,9750,9761,9765,9766,9769,9791,9795,9797,9808,9828,9835,9836,9859,9860,9865,9868,9869,9871,9875,9878,9881,9883,9893,9897,9898,9899,9901,9902,9904,9907,9908,9909,9910,9912,9913,9915,9916,9920,9921,9922,9923,9931,9933,9934,9936,9938,9941,9944,9946,9948,9950,9953,9955,9956,9957,9958,9959,9960,9961,9964,9965,9966,9967,9968,9969,9973,9975,9977,9978,9979,9980,9981,9982,9984,9985,9986,9987,9988,9992,9995,9998,9999,10000,10001,10003,10004,10005,10016,10017,10023,10025,10030,10035,10037,10039,10040,10043,10045,10049,10050,10052,10056,10057,10059,10060,10061,10063,10066,10070,10073,10074,10076,10077,10080,10082,10084,10086,10089,10090,10100,10102,10106,10107,10111,10112,10118,10119,10123,10127,10128,10135,10151,10161,10166,10167,10171,10172,10174,10185,10189,10190,10207,10212,10221,10225,10229,10232,10240,10244,10256,10257,10264,10265,10266,10268,10269,10270,10277,10307,10310,10315,10317,10319,10321,10324,10330,10336,10338,10341,10345,10346,10347,10348,10359,10362,10364,10365,10367]);
const spellForm=w=>w.word.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
const deckIndex=new Map(),byId=new Map(),byPos=new Map(),byPrefix=new Map();
function indexWords(list){
  indexSpell20(list);
  deckIndex.clear();
  for(const w of list){
    byId.set(w.id,w);
    for(const [idx,key] of [[byPos,w.pos],[byPrefix,w.pos+'|'+spellForm(w).slice(0,L.prefix)]]){
      if(!idx.has(key))idx.set(key,[]);
      idx.get(key).push(w);
    }
  }
}
indexWords(vocab);
function deck(id=save.settings.deck,routeOnly=save.settings.chapter){
  const trim=routeOnly&&id==='all'&&save.settings.skipped201.length;
  const key=trim?'course:'+save.settings.skipped201.join(','):id;
  if(!deckIndex.has(key)){
    const list=examSets26.has(id)?exams26[id].map(i=>byId.get(i)):vocab.filter(w=>id==='user'?typeof w.id==='string':
      inToefl26(w)&&(!trim||!skipped201(chapterOf201.get(w.id)))&&
      (id==='all'||(id==='core'?coreIds.has(w.id):id==='demo'?w.id<=60:w.pos===id)));
    deckIndex.set(key,list);
  }
  return deckIndex.get(key);
}




// 一万多条学习记录仅在状态变化或到期时重新统计，绘制 HUD 不遍历词库。
let catalog=null;
function counts(){
  const current=save.settings.chapter?'chapter:'+save.settings.skipped201.join(','):save.settings.deck,now=Date.now();
  if(catalog&&catalog.id===current&&now<catalog.expire)return catalog;
  const list=deck(),wrong=[],due=[];
  let learning=0;  let done=0,fast=0,review=0,ready=0,expire=Infinity,nextDue=null;
  for(const w of list){
    if(w.mastered)done++;else if(touched253(w))learning++;
    if(known201(w))fast++;
    if(w.pending&&practice201(w))wrong.push(w);
    if(w.lv23===1)review++;
    if(recallKey(w)){
      if(!nextDue||recallKey(nextDue)>recallKey(w))nextDue=w;
      if(ready24(w,now))due.push(w);else expire=Math.min(expire,recallKey(w));
    }
    if(available(w,now))ready++;
  }
  wrong.sort((a,b)=>b.last-a.last);due.sort((a,b)=>a.due-b.due);
  return catalog={id:current,expire,learning,fast,done,ready,wrong,due,review,nextDue,allDone:vocab.reduce((n,w)=>n+Number(w.mastered),0)};
}
const completed=()=>counts().allDone;
const dueWords=()=>counts().due;
const mistakes=()=>counts().wrong;
const available=(w,now)=>!retired201(w)&&!w.recallAt&&!w.due;
const pool=()=>{const now=Date.now();return deck().filter(w=>available(w,now))};
const banks=()=>save.custom.length?[...CONFIG.decks,['user','我的词库']]:CONFIG.decks;
function progressOf(w){
  const {word,phonetic,pos,meaning,example,...data}=w;
  return data;
}
let liveIndex20=null;
// 每次碰墙和出题都立刻写盘，日常只替换本次变更的一两行。换玩家和导入时重建索引。
function persist(changed=null,switching=false){
  const incremental=Array.isArray(changed)&&liveIndex20?.owner===save;
  // 空队列尚未到最近的复习时间，且这次也没有增加到期词，复用上次结果。
  const quiet=incremental&&guardCache24?.owner===save&&!guardCache24.totalDue&&
    !changed.some(w=>w&&(w.hold24||w.recallAt&&w.recallAt<guardCache24.expire));
  guardStatus24(!quiet);
  remember14();
  if(run&&run.training!=='box23'&&run.training!=='rescue29'){
    save.score=run.score;save.meters=Math.floor(run.meters);save.bestScore=Math.max(save.bestScore,run.score);
    save.stats.recordMeters=Math.max(save.stats.recordMeters,Math.floor(run.meters));
    save.stats.bestCombo=Math.max(save.stats.bestCombo,run.bestCombo);
    save.stats.clean=Math.max(save.stats.clean,Math.floor(run.clean));
  }
  catalog=null;
  // 未碰过的词可从内置词库重建。仅存动态数据，满库进度也避免重复写入两套记录。
  const activeWord=w=>!w.neverShown||w.correct||w.wrong||w.mastered||w.skips||w.due||w.pending||w.look20||w.hold24||w.paid24;
  if(incremental){
    for(const w of new Set(changed)){
      if(!w||!activeWord(w))continue;
      let i=liveIndex20.pos.get(w.id);
      if(i===undefined){i=save.words.length;liveIndex20.pos.set(w.id,i)}
      if(save.words[i])updateHonors256(liveIndex20.totals,save.words[i],w.word,-1);
      updateHonors256(liveIndex20.totals,w,w.word,1);
      liveIndex20.dirty.add(Math.floor(i/CONFIG.profiles.blockRows));
      const row=save.words[i]=progressOf(w);
      if(w.id<=60)save.mastery[w.id]=row;
    }
  }else{
    save.words=vocab.filter(activeWord).map(progressOf);
    save.mastery=Object.fromEntries(save.words.filter(w=>w.id<=60).map(w=>[w.id,w]));
    const totals=honorTotals256(vocab);
    liveIndex20={owner:save,totals,dirty:new Set(),pos:new Map(save.words.map((w,i)=>[w.id,i]))};
  }
  checkAwards();
  const home=save.home20,was=home.peak;
  home.peak=Math.max(was,merit.built);
  if(run&&CONFIG.islands20.some(([n])=>n>was&&n<=home.peak)){run.newBuild20=true;effect('build')}
  return flushPlayer(switching);
}

// 每次作答立即写入当前玩家；仅在非跑酷界面展示勋章详情。
// 切换前先构造新玩家数据，写入新槽、目录、当前账号标记并核对后，才更换画面和索引。
function flushPlayer(switching=false){
  if(directoryFault256||recordFault256)return canSave=false;
  try{
    const key=slotKey(currentPlayer.id),raw=localStorage.getItem(dirKey);
    if(localStorage.getItem(key)!==diskImage256){
      recordFault256='本地进度已变化，请先导出再刷新';return canSave=false;
    }
    if(raw===null&&diskImage256!==null&&!accounts256.initial){
      directoryFault256='找不到账号目录，请先导出备份';return canSave=false;
    }
    let list;
    try{list=directory256(raw)}catch{
      directoryFault256='账号目录异常，已保护原文件';return canSave=false;
    }
    if(!list.length)list=players.map(p=>({...p}));
    let info=list.find(p=>p.id===currentPlayer.id);
    if(!info){
      if(diskImage256!==null)return canSave=false;
      if(list.some(p=>nick(p.name).toLowerCase()===nick(currentPlayer.name).toLowerCase()))return canSave=false;
      info={...currentPlayer};list.push(info);
    }
    Object.assign(info,{count:merit.learn,best:save.stats.bestCombo,stars:Object.keys(save.medals).length});
    const value=packSave(save,liveIndex20.dirty),before=localStorage.getItem(activeKey);
    const ops=[[key,value,diskImage256],[dirKey,JSON.stringify(list),raw]];
    if(switching||before===null)ops.push([activeKey,currentPlayer.id,before]);
    if(!commit256(ops))return canSave=false;
    diskImage256=value;liveIndex20.dirty.clear();
    Object.assign(currentPlayer,info);players=list.map(p=>p.id===info.id?currentPlayer:p);
    return canSave=true;
  }catch{return canSave=false}
}
function switchPlayer(next,data){
  if(gameState!=='MENU')return false;
  const creating=data!==undefined;
  const fail=message=>{notify(message,4);return false};
  if(directoryFault256&&creating)return fail('账号目录不可写，请先导出备份');
  if(!recordFault256&&!directoryFault256&&!persist([]))return fail('当前进度未保存，请先导出备份');
  let raw,loaded;
  try{
    raw=localStorage.getItem(slotKey(next.id));
    if(creating){
      require256(raw===null);
      loaded=loadSave(data);
    }else{
      require256(raw!==null);loaded=loadSave(parseRecord256(raw));
    }
  }catch{return fail(creating?'无法读取存储或备份数据':'此账号存档异常，已保留原件')}
  const browseOnly=!!directoryFault256&&!creating;
  const previous={save,vocab,currentPlayer,liveIndex20,merit,catalog,guardCache24,diskImage256,failedSource256,recordFault256,canSave,run};
  try{
    currentPlayer=next;run=null;save=loaded;vocab=makeVocabulary256(loaded);
    diskImage256=raw;recordFault256='';failedSource256=null;
    liveIndex20=merit=catalog=guardCache24=null;
    const ok=persist(null,true);
    if(!ok&&!browseOnly)throw Error();
  }catch{
    ({save,vocab,currentPlayer,liveIndex20,merit,catalog,guardCache24,diskImage256,failedSource256,recordFault256,canSave,run}=previous);
    if(directoryFault256)canSave=false;
    return fail('保存失败，请检查空间或存储权限，原账号未切换');
  }
  stopAudio(true);enter('MENU');
  byId.clear();byPrefix.clear();byPos.clear();indexWords(vocab);
  sceneCache=menuCache=catalog=null;medalQueue=[];findVoice();updateMix();
  if(!save.settings.sound){stopAudio(true);audioIdle29()}
  notify(directoryFault256?'当前仅可查看与导出':'欢迎，'+currentPlayer.name,1.5);
  return true;
}
function rename256(name){
  if(recordFault256||directoryFault256||!persist([]))return false;
  try{
    const raw=localStorage.getItem(dirKey),list=directory256(raw),item=list.find(p=>p.id===currentPlayer.id);
    if(!item||list.some(p=>p!==item&&nick(p.name).toLowerCase()===nick(name).toLowerCase()))return false;
    item.name=name;
    if(!commit256([[dirKey,JSON.stringify(list),raw]]))return false;
    currentPlayer.name=name;players=list.map(p=>p.id===item.id?currentPlayer:p);return true;
  }catch{return false}
}

function freeName(base){
  let n=1,v=shortName(base)||'玩家';
  while(players.some(p=>nick(p.name).toLowerCase()===v.toLowerCase())){
    const suffix=' '+(++n);
    v=[...shortName(base)].slice(0,CONFIG.profiles.nameLength-suffix.length).join('')+suffix;
  }
  return v;
}
function newPlayer(name,data={}){
  const id='p'+Date.now().toString(36)+Math.floor(Math.random()*1e7).toString(36);
  const p={id,name,color:players.length%CONFIG.profiles.colors.length};
  return switchPlayer(p,data);
}
function showNameEditor(rename=false){
  const input=document.getElementById('playerName');
  mode.editName=rename?'rename':'create';mode.nameError='';
  input.value=rename?currentPlayer.name:'';input.hidden=false;
  input.setAttribute('aria-label',rename?'修改昵称':'新玩家昵称');render();input.focus();if(rename)input.select();
}
function closeName(){
  const el=document.getElementById('playerName');el.blur();el.hidden=true;
  mode.editName=null;mode.nameError='';
}
function submitName(){
  if(!mode.editName)return;
  const name=nick(document.getElementById('playerName').value),rename=mode.editName==='rename';
  if(!name||[...name].length>CONFIG.profiles.nameLength){mode.nameError='请输入 1 至 '+CONFIG.profiles.nameLength+' 个字符';return}
  if(players.some(p=>(!rename||p.id!==currentPlayer.id)&&nick(p.name).toLowerCase()===name.toLowerCase())){
    mode.nameError='这个昵称已有人使用，可以直接切换到该玩家';return;
  }
  if(rename){
    if(!rename256(name)){mode.nameError='无法保存昵称，请检查本地存储';return}
    closeName();notify('昵称已更新');
  }else if(!newPlayer(name))mode.nameError='新建失败，请检查本地存储';
}
function exportPlayer(){
  persist();
  const data={format:'VocabRunner.player',version:1,name:currentPlayer.name,player:save};
  const damaged=!!recordFault256&&failedSource256!==null;
  const body=damaged?failedSource256:JSON.stringify(data);
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type:'application/json'}));
  a.href=url;a.download='VocabRunner-'+(damaged?'原始存档-':'')+currentPlayer.name.replace(/[\\/?<>:*"|]/g,'_')+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function importPlayer(payload){
  const d=payload?.player;
  if(payload?.format!=='VocabRunner.player'||payload.version!==1||!d||!Array.isArray(d.words)||
    !Array.isArray(d.custom)||d.custom.length>L.maxImport||d.words.length>library26.length+L.maxImport||
    !d.settings||!d.stats||d.words.some(w=>!w||typeof w!=='object'||!['number','string'].includes(typeof w.id))||
    d.custom.some(w=>!w||typeof w.word!=='string'||!/^[a-z]{1,22}$/.test(w.word)||w.id!=='user_'+w.word||
      !['meaning','example','phonetic','pos'].every(k=>typeof w[k]==='string'&&w[k].length<=150)))throw Error('请使用从账号页导出的玩家备份');

  if(!d.day||typeof d.day!=='object'||!['ids','fresh','reviews','paid'].every(k=>Array.isArray(d.day[k])))d.day={};
  const name=freeName(payload.name||'导入玩家');
  validateRecord256(d);
  if(!newPlayer(name,d))return false;
  notify('已导入为新账号 · '+name);return true;
}
document.getElementById('playerFile').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    if(f.size>CONFIG.profiles.backupLimit)throw Error('备份文件过大');
    const owner=currentPlayer.id;
    const payload=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
    if(gameState==='MENU'&&mode.career==='players'&&owner===currentPlayer.id)importPlayer(payload);
  }catch(err){notify(err instanceof SyntaxError?'备份格式有误':err.message,3)}
  e.target.value='';
});
// 增量更新与重建使用同一套去重规则。仅统计本次作答前后的差值。
function updateHonors256(t,w,word,k){
  const builtin=typeof w.id==='number';
  if(!builtin&&knownSpellings.has(word))return;
  if(w.peak23>=3)t.day23+=k;
  if(w.peak23>=4)t.week23+=k;
  if(w.peak23>=5)t.month23+=k;
  if(inToefl26(w)){
    if(explored14(w))t.explored+=k;
    if(w.monthProof)t.retained+=k;
    if(w.mastered){t.built+=k;if(coreIds.has(w.id))t.core+=k}
  }else if(w.mastered)t.extra+=k;
  if(w.repaired)t.repaired+=k;
  if(w.weekProof)t.week+=k;
  if(w.monthProof)t.month+=k;
}
function honorTotals256(list){
  const t={day23:0,week23:0,month23:0,built:0,core:0,repaired:0,extra:0,week:0,month:0,explored:0,retained:0};
  for(const w of list)updateHonors256(t,w,w.word,1);
  return t;
}
function awardValues(){
  const {day23,week23,month23,built,core,repaired,extra,week,month,explored,retained}=liveIndex20.totals;
  const st=save.stats;
  return {emptied24:Number(!!save.guard24?.emptied),cleanDays24:number(save.guard24?.bestClean),cleared24:number(save.guard24?.total),
    day23,week23,month23,boxes23:Math.max(save.mem23?.best||0,save.mem23?.days||0),explored14:explored,retained14:retained,worlds14:atlas14.worlds.filter(w=>starsAt(w.last)).length,learn:built+extra,built,core,repaired,week,month,chain:st.bestCombo,days:st.bestDays,clean:st.clean};
}
const medalGoal=m=>m[2]==='core'?coreIds.size:m[2]==='built'?WORDS.length:m[3];
let merit=null,medalQueue=[];
function checkAwards(){
  merit=awardValues();giftHonors23();
  for(const m of CONFIG.medals){
    const id=m[0];
    if(!save.medals[id]&&merit[m[2]]>=medalGoal(m)){
      save.medals[id]=Date.now();save.unseen.push(id);
      if(run){run.awards.push(id);medalQueue.push({id,left:CONFIG.awardTime})}
    }
  }
}
function showUnlock(){
  const evt=medalQueue[0];if(!evt||!run||mode.warning>0||mode.voiceDialog)return;
  if(gameState!=='RUN'||!walls[0]?.resolved||walls[0].preview)return;

  const m=CONFIG.medals.find(m=>m[0]===evt.id);if(!m)return;
  const small=W<600||H<490,ww=Math.min(W-24,small?204:253),h=small?36:44;
  const x=(W-ww)/2,y=Math.max(H*.29,(H<520?Math.max(35,H*.127)+35:W<950?Math.max(125,H*.176)+46:Math.max(78,H*.153)+46)+(run.stage||run.event?39:6));
  if(mode.evo&&mode.evo.left>0)return;
  g.save();g.globalAlpha=Math.min(1,evt.left*5);
  box(x,y,ww,h,'#121633f6',m[6],8);
  emblem(m,x+25,y+h/2-1,h*.73,true);
  label('新勋章  ·  '+m[1],x+ww/2+15,y+h/2,small?14:16,WHITE,'center',800,ww-58);
  g.restore();
}









function earn(amount){
  run.earned+=amount;save.totalEarned+=amount;save.coins+=amount;
}
function goals(d=today()){
  return [['新学单词',d.fresh.length,quota23()],['复习旧词',d.reviews.length,reviewGoal23()],['连续答对',d.combo,L.chainTask]];
}
function countDay(w,first,independent){
  const d=today(),st=save.stats;
  if(st.lastDay!==d.date){
    st.activeDays=st.lastDay===d.date-1?st.activeDays+1:1;
    st.lastDay=d.date;st.bestDays=Math.max(st.bestDays,st.activeDays);
  }
  if(!d.ids.includes(w.id)){
    d.ids.push(w.id);(first?d.fresh:d.reviews).push(w.id);
  }
  d.combo=Math.max(d.combo,run.combo);
  // 看卡和答错仍计入学习记录，只有独立答对时才结算待领的任务金币。
  if(!independent)return;
  goals(d).forEach(([title,n,target],i)=>{
    if(target>0&&n>=target&&!d.paid.includes(i)){
      d.paid.push(i);earn(L.taskReward);notify(title+'达标   +'+L.taskReward);
    }
  });
}
// 间隔以天为单位，先短时巩固，再跨天提取。辅助选择只记练习量。
// 定时检测和日常四选一分开排期。间隔从最近一次有效提取起算，提示、提前练习不会把到期日往后推。
function memoryDue(w,now=Date.now()){return !!w.recallAt&&w.recallAt<=now}
function recallKey(w){return w.hold24||w.recallAt||w.due||0}
function isSpelling(){return sprint?.kind==='placement20'&&mode.phase27==='spell'||sprint?.kind==='spell'||sprint?.kind==='due'}
function recallLabel(w){
  const n=recallKey(w)-Date.now();
  if(!recallKey(w))return '未安排';
  return n<=0?'已到期':n<3600000?Math.ceil(n/60000)+' 分钟后':n<86400000?Math.ceil(n/3600000)+' 小时后':Math.ceil(n/86400000)+' 天后';
}
// 各入口共用 observe23() 安排下次复习。
function advanceRecall(){
  if(gameState!=='QUIZ'||sprint.kind!=='due'||!mode.wait)return;
  stopWord();mode.index++;mode.wait=0;nextQuiz();
}
function recallFeedback(){
  const q=mode.question,w=q.w,ok=mode.chosen===q.correct,ink=ok?GOOD:PINK;
  const width=Math.min(715,W-32),x=(W-width)/2,short=H<520,h=Math.min(H-(short?73:145),475),y=(H-h)/2+(short?17:21);
  box(x,y,width,h,'#0b1233f5',col(ink,.8),8,1.6);
  label(ok?(mode.warm20?'刚看过答案 · 本次只记练习':'提示拼写正确'):mode.typed?'这次拼成了  '+fillSpell241(q.mask,mode.typed):'这次没想起来',W/2,y+h*.105,short?15:18,ink,'center',760,width-26);
  label(w.word,W/2,y+h*.253,Math.min(48,h*.136),WHITE,'center',860,width-30);
  label(w.phonetic+'    '+w.pos+'  '+w.meaning,W/2,y+h*.395,Math.min(22,h*.068),CYAN,'center',660,width-28);
  const fs=Math.min(19,h*.06,Math.sqrt((width-40)*h*.16/(w.example.length*.8)));
  exampleLine25(w,'recallExample25',W/2,y+h*.565,width-40,h*.219,fs);
  const info=(mode.gap?'间隔 '+mode.gap+'     ':'')+'下次复习  '+mode.dueText+(mode.recallCoins21?'    +'+mode.recallCoins21+' 金币':'');
  label(info,W/2,y+h*.736,short?14:16,GOLD,'center',680,width-26);
  const b=Math.min(width-38,302),bh=Math.min(53,h*.145);
  actionButton('recallNext',mode.index+1===sprint.test.length?'查看结果':'下一词',(W-b)/2,y+h*.875-bh/2,b,bh,advanceRecall);
}


// 两行以内存计算 Levenshtein 距离，优先混淆同词性近形词。
function editDistance(a,b){
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const next=[i];
    for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]!==b[j-1]?1:0));
    row=next;
  }
  return row[b.length];
}
// 过滤同义及多义重叠，包括另一个候选的次要释义，避免一题多解。
// 同音词及常用义项交叉的内置词不放在同一题。
const avoid22 = data255('avoid22',242494,90529,146474190);
function conflict(a,b){
  if(typeof a.id==="number"&&avoid22[a.id]?.includes(b.id))return true;
  if(a.id===b.id||a.word.toLowerCase()===b.word.toLowerCase()||a.meaning===b.meaning)return true;
  const aw=spellForm(a),bw=spellForm(b);
  if(aw&&bw&&(aw===bw||(forms22[aw]||aw)===(forms22[bw]||bw)))return true;
  const norm=aliasKey29;
  const x=norm(a.meaning),y=norm(b.meaning);
  if(x===y||Math.min(x.length,y.length)>=2&&(x.includes(y)||y.includes(x)))return true;
  const ax=otherSenses[a.id],bx=otherSenses[b.id];
  return !!(ax?.includes('|'+y+'|')||bx?.includes('|'+x+'|'));
}
function question(w,en,kind='normal'){
  const now=Date.now(),reserved=new Set();
  // 即将要回忆的单词不提前出现在其他题的选项里。错选项在复测后可再次参与辨析。
  if(gameState==='RUN'){
    for(const t of run.retry)reserved.add(t.id);
    if(run.stage)for(const id of run.queue14)reserved.add(id);
  }
  if(gameState==='QUIZ'&&sprint?.test)for(const o of sprint.test.slice(mode.index+1))reserved.add(o.id);
  // 常规题的四面墙均取自同一考试库。复习其他库的旧词时，随题目切换候选范围。
  const scope=kind==='place27'?sprint.scope27:examSets26.get(examFor26(w));
  const choices=[w],ok=o=>!retired201(o)&&o!==w&&typeof o.id===typeof w.id&&
    (scope?scope.has(o.id):typeof w.id!=='number'||inToefl26(o))&&!reserved.has(o.id)&&!recallReserved(o,now);
  function take(o,spare=false){
    if(choices.length>=R.centers.length||(!spare&&!ok(o))||choices.some(v=>conflict(v,o)))return;
    if(spare&&knownSpellings.has(o.word))return;
    choices.push(o);
  }
  take(byId.get(w.confused));
  const same=byPos.get(w.pos)||[],prefix=spellForm(w).slice(0,L.prefix);
  const close=byPrefix.get(w.pos+'|'+prefix)||[];
  if(kind==='root20'){
    const suffix=spellForm(w).slice(-4);
    for(const o of shuffle(close))take(o);
    if(choices.length<4)for(const o of same)if(spellForm(o).endsWith(suffix))take(o);
  }
  // 前缀索引加同词性抽样，避免在平板上为上万词逐个建立编辑距离矩阵。
  const bag=new Set(close);
  if(same.length<=L.sample)same.forEach(o=>bag.add(o));
  else for(let n=0;n<L.sample;n++)bag.add(pick(same));
  const near=[],far=[];
  for(const o of bag){
    if(!ok(o))continue;
    const like=spellForm(o).slice(0,L.prefix)===prefix;
    const dist=like||Math.abs(w.word.length-o.word.length)<=L.similarDistance?editDistance(spellForm(w),spellForm(o)):99;
    if(like||dist<=L.similarDistance)near.push([o,dist-(like?2:0)+Math.random()]);else far.push(o);
  }
  near.sort((a,b)=>a[1]-b[1]);
  const ranked=near.map(row=>row[0]);
  for(const list of (kind==='easy'?[shuffle(far),ranked]:[ranked,shuffle(far)])){
    for(const o of list){take(o);if(choices.length===4)break}
  }
  if(choices.length<4){
    for(const list of [same,deck(),vocab]){
      if(choices.length===4)break;
      const start=Math.floor(Math.random()*list.length);
      for(let j=0;j<list.length&&choices.length<4;j++)take(list[(start+j)%list.length]);
    }
  }
  if(choices.length<4)for(const o of shuffle(SPARES))take(o,true);
  const options=shuffle(choices),correct=options.indexOf(w);
  const prompt=en?w.word:w.meaning;
  return {w,en,prompt,kind,labels:options.map(v=>en?v.meaning:v.word),options,correct};
}

// 能量和爱心随账号走，训练、过关和重开都不会凭空补满。旧断点第一次续玩时才按新上限折算。
function loadPower29(){
  const saved=save.guard24.power29;
  run.score=clamp(saved?.score||run.score||P.start,1,P.maxSafe);
  run.hearts=clamp(saved?.hearts||run.hearts||R.hearts,1,R.hearts);
}
function energy(n,reserve=false){
  const old=run.score,cap=reserve?P.maxSafe:Math.max(old,P.regularMax);
  run.score=clamp(old+n,0,cap);
  return run.score-old;
}
function energyText29(n){return n?' · '+(n>0?'+':'−')+Math.abs(n)+' 能量':''}
function savePower29(){
  save.guard24.power29={score:run.score,hearts:run.hearts};
}
function finishEnergy29(q,label){
  if(run.score>0){savePower29();return label}
  run.hearts=Math.max(0,run.hearts-1);
  if(run.hearts){
    run.score=P.refill;savePower29();
    return '失去 1 颗心 · 剩 '+run.hearts+' 颗 · 补给 '+run.score+' 能量';
  }
  // 最后一颗心：先固定刚结算的题和下一题的位置，再进入宝箱。零能量也是合法断点。
  const h=save.guard24,s=guardStatus24(true);
  const ids=[...new Set([q.w.id,...[...run.mistakes.keys()].reverse(),...run.recent.slice().reverse()])]
    .filter(id=>{const w=byId.get(id);return w&&!w.manual253&&!sealed27(w)}).slice(0,S.reviveCount);
  h.rescue29={left:Math.min(P.rescue,s.ready+s.queuedReady||P.rescue),ids};
  savePower29();keepAdventure24();guardCache24=null;
  mode.danger='rescue29';mode.pendingTyping=false;
  return recoveryText29(guardStatus24());
}
function recoveryText29(s){
  if(s.rescueQuiz)return '爱心用完了 · 错词冲刺补给';
  if(s.rescue&&s.fullNeed>s.rescue)return '消 '+s.rescue+' 词补心 · 共消 '+s.needed+' 词继续跑';
  return (s.rescue?'爱心用完了 · ':'')+'再消 '+s.needed+' 词，继续冒险';
}
function refillHearts29(){
  const h=save.guard24;
  h.power29={score:P.refill,hearts:P.reviveHearts};
  h.rescue29=null;save.score=P.refill;guardCache24=null;
}
function eventStart(){
  if(run.stage||run.event||run.count<run.eventAt)return;
  const id=pick(CONFIG.events.map((_,i)=>i).filter(i=>i!==run.lastEvent&&(i!==1||mistakes().length)&&(i!==7||run.mistakes.size)));
  run.lastEvent=id;run.event={id,left:CONFIG.eventLength,hits:0};
}
function eventFinish(hit,pass){
  const ev=run.event;if(!ev)return '';
  if(hit)ev.hits++;
  if(--ev.left>0)return '';
  run.event=null;run.eventAt=run.count+Math.floor(rnd(...CONFIG.eventSpan));
  if(ev.hits<CONFIG.eventLength)return '';
  const prize=ev.id===4?pick(CONFIG.chest):ev.id===0?CONFIG.goldPrize:CONFIG.eventPrize;
  earn(prize);if(ev.id===7)energy(P.correct);
  return '  宝箱 +'+prize;
}
// 先确立复测队列，再从到期词、易混词和新词中补足。短间隔不替代跨天复习。
function recallReserved(w,now){
  return !!w.hold24||!!(w.recallAt>0&&(typeof memoryDue==='function'?memoryDue(w,now):w.recallAt<=now));
}
function chooseWord(){
  if(run.stage)return coursePick14();
  const now=Date.now(),isReady=w=>!retired201(w)&&!recallReserved(w,now);
  // 顺序固定，队列中的词到点后才能进入复测，即使首领、错词事件也不插队。
  run.retry=run.retry.filter(t=>isReady(byId.get(t.id)));
  const scheduled=new Set(run.retry.map(t=>t.id));
  const ready=run.retry.filter(t=>t.at<=run.count&&(!byId.get(t.id).fast201||!save.mem23.tail.includes(t.id))).sort((a,b)=>a.at-b.at);
  let w=ready.length?byId.get(ready[0].id):null;
  if(!w){
    const all=pool().filter(v=>isReady(v)&&!v.recallAt);
    const free=all.filter(v=>!scheduled.has(v.id)),fresh=free.filter(v=>!run.recent.includes(v.id));
    const group=fresh.length?fresh:free.length?free:all;
    if(!group.length){
      // 极小词库不足以隔开两次提取，留到定时检测。
      return;
    }
    const boss=run.stage?.boss,rescue=run.event?.id===7,storm=run.event?.id===1;
    const due=group.filter(v=>v.due&&v.due<=now).sort((a,b)=>a.due-b.due);
    const pending=group.filter(v=>v.pending||v.confused||rescue&&run.mistakes.has(v.id));
    const fix=group.filter(v=>v.wrong||v.skips||v.changes>v.timed||v.timed&&v.ms/v.timed>CONFIG.hesitation);
    const familiar=group.filter(v=>!v.neverShown&&!v.due);
    if(rescue)w=pick(group.filter(v=>run.mistakes.has(v.id)));
    if(!w&&(boss||rescue||storm||run.count%CONFIG.weakEvery===0)){
      const remedial=pending.length?pending:fix;
      if(remedial.length){
        const score=o=>o.wrong*2+o.skips+Number(!!o.confused)*3-o.streak;
        const candidate=pick(remedial),other=pick(remedial);
        w=score(candidate)>score(other)?candidate:other;
      }
    }
    if(!w)w=due[0];
    if(!w&&familiar.length&&(boss||Math.random()<L.repeatChance))w=pick(familiar);
    if(!w&&route()===0){
      const easy=group.filter(o=>coreIds.has(o.id)&&o.word.length<=CONFIG.shortWordLimit);
      if(easy.length)w=pick(easy);
    }
    if(!w)w=pick(group);
  }
  run.retry=run.retry.filter(t=>t.id!==w.id);
  run.recent.push(w.id);if(run.recent.length>L.spacing)run.recent.shift();
  return w;
}
function scheduleRecall(w,delay){
  if(run.stage)return;
  run.retry=run.retry.filter(t=>t.id!==w.id);
  run.retry.push({id:w.id,at:run.count+delay});
}
function startEvolution(tier){
  const e=EV[tier];mode.evo={tier,left:CONFIG.morphTime};
  effect('evolve',tier);mode.call=e.call;
}
function progressTimers(dt){
  if(gameState!=='RUN')return;
  if(save.gear21.buddy){
    // 跑到屏幕边缘时，跟宠从头顶绕向内侧，两边留出回旋距离。
    if(run.x>2.7)mode.buddyLeft21=true;
    else if(run.x<.9)mode.buddyLeft21=false;
    mode.buddyTurn21=clamp((mode.buddyTurn21||0)+(mode.buddyLeft21?1:-1)*dt/.38,0,1);
  }
  if(mode.evo?.left>0)mode.evo.left-=dt;
  if(medalQueue.length&&walls[0]?.resolved&&!mode.evo?.left&&((medalQueue[0].left-=dt)<=0))medalQueue.shift();
  if(mode.evo&&mode.evo.left<=0)mode.evo=null;
}

function initSession(training=''){
  medalQueue=[];
  run={meters:0,score:training?0:P.start,earned:0,hearts:R.hearts,combo:0,bestCombo:0,
    // 直接从里程读跑速，跨过提速点恰好出题或进入预习时也不会沿用上一帧的速度。
    get speed(){return Math.min(R.topSpeed,R.initialSpeed+Math.floor(this.meters/R.speedEvery)*R.speedStep)},
    answers:0,right:0,mistakes:new Map(),recent:[],x:0,vx:0,phase:0,nextAt:0,stageCount:0,stageHits:0,helped:false,eventAt:8,
    probes:0,recalled:0,cleared28:0,awards:[],nextTyping:T.interval,typings:0,extra:false,complete:false,chapter:!training&&save.settings.chapter,training,
    count:0,clean:0,nextGate:R.gateEvery,gate:false,seen:new Set(),reviewed:new Set(),newMastered:new Set(),
    retry:[],skills:{},double:0,slow:0,shield:false,elapsed:0,decision:0,decisions:0,skips:0};

  sprint=null;
}
function start(carry=0){
  if(guardGate24())return;
  if(noRoute201())return restoreRoute201();
  if(save.settings.chapter){initSession();return beginCourse14(typeof carry==='number'?carry:0)}
  const any=counts().ready>0||!!selectReview28(guardStatus24(),false);
  if(!any&&dueWords().length)return train('due');
  if(!any&&deck().some(w=>!retired201(w)))return train('spell');
  initSession();
  if(!any)return complete();
  if(!restoreTrip24(-1))save.stats.gamesPlayed++;
  loadPower29();
  enter('RUN');persist();if(gameState==='RUN'&&!walls[0]?.hear20)effect('start');
}
function complete(){
  if(!run.count&&!run.training&&!run.seen.size&&!run.skips&&!run.visited29&&dueWords().length)return train('due');
  if(deck().every(retired201)&&counts().fast)run.result='本轮学习完成 · 按计划验证';
  run.complete=deck().every(w=>w.mastered);run.finished=true;enter('GAMEOVER')
}
// ==================== 新词路线 · 沿用 RUN 的物理、投影、暂停和音频 ====================
// 字母是题组内的连续路标。每个路标到墙的距离不变，只由 q.z 驱动前进。
// 不写词表，不增加独立拼写证明。初见答案墙依旧走原有引导判定。
const boundaries254 = data255('boundaries254',246858,80951,3961022812);
// ==================== V25.4 · 同组同行 ====================
// 内置词只存分界位置的位掩码。它们是拼读提示，并非音标或严格的词源标注。
// 自建词库先查相同的词形，未收录时只对较明确的构词边界作保守切分。
function chunksFor254(w){
  const word=spellForm(w);
  const mask=boundaries254[word];
  if(typeof mask==='number'){
    const parts=[];let last=0;
    for(let i=1;i<word.length;i++)if(mask&1<<(i-1)){parts.push(word.slice(last,i));last=i}
    parts.push(word.slice(last));return parts;
  }
  if(!word)return [];
  const special={information:'in·for·ma·tion',together:'to·geth·er',understanding:'under·stand·ing',
    pronunciation:'pro·nun·ci·a·tion',interesting:'in·ter·est·ing',playing:'play·ing'};
  if(Object.prototype.hasOwnProperty.call(special,word))return special[word].split('·');
  const a=[],z=[];let root=word;
  // 仅在有足够长的词干时取下常见前后缀。未知的简单短词保留整词。
  for(const end of ['ization','fulness','lessness','ation','tion','sion','able','ible','ness','less','ment','ful','ing','ly','er']){
    if(!root.endsWith(end)||root.length<end.length+3)continue;
    const stem=root.slice(0,-end.length);
    if(!/[aeiouy]/.test(stem)||/(?:ee|oo|ou|ai|ea|ie|ey|ay|ow|igh|th|ch|ph|sh|ck|qu)/.test(stem.slice(-1)+end[0]))continue;
    root=stem;z.unshift(end);break;
  }
  for(const pre of ['under','over','inter','trans','anti','non','dis','mis','un','re']){
    if(root.startsWith(pre)&&root.length>=pre.length+3&&/[aeiouy]/.test(root.slice(pre.length))){
      a.push(pre);root=root.slice(pre.length);break;
    }
  }
  return [...a,root,...z];
}
function makeLetterRun24(w,lead){
  const c=CONFIG.letterRun;
  const chars=[...w.word].filter(ch=>spellForm({word:ch}).length);
  if(!chars.length||!c.enabled)return null;
  const groups=chunksFor254(w);
  if(groups.join('')!==spellForm(w)||groups.some(s=>!s))return null;
  const speed=run.speed,first=Math.max(c.firstMin,speed*c.start);
  const gap=Math.max(c.minGap,speed*c.step);
  const inner=Math.max(c.innerMin,speed*c.innerStep);
  const last=lead+speed*c.finish;
  let lane=nearestLetterLane24(run.x),d=first;
  const items=[];
  for(let block=0;block<groups.length;block++){
    const before=lane;
    const near=i=>[i-1,i+1].filter(l=>l>=0&&l<R.centers.length);
    if(!block&&Math.abs(run.x)<.8)lane=pick([1,2]);
    else if(block)lane=pick(near(before));
    for(let j=0;j<groups[block].length;j++){
      const i=items.length;
      if(i)d+=j?inner:gap+speed*c.breathe;
      items.push({char:chars[i].toUpperCase(),lane,at:d,block,first:j===0,last:j+1===groups[block].length,done:false,collected:false,missed:false});
    }
  }
  const length=d+last;
  for(const t of items){t.offset=length-t.at;delete t.at}
  return {active:true,groups,items,total:items.length,index:0,collected:0,missed:0,helped:0,
    wallZ:length,word:w.word,speed,gap,started:false,hold:0,doneAt:0,completed:false,aim:null,fx:[]};
}
// 连读块内金币的投影容易互相挡住。仅抬高预告的金币，路面投影和拾取距离保持不变。
function coinLift254(q,it,lane,front){
  const lr=q.letterRun,z=q.z-it.offset,p=letterPoint24(lane,z,front);
  if(front)return p;
  let prev=null;
  for(let j=lr.index;j<lr.items.length;j++){
    const o=lr.items[j];
    if(o.lane!==lane)prev=null;
    else{
      const s=o===it?p:letterPoint24(lane,q.z-o.offset,j===lr.index);
      if(prev){
        const rr=prev.r+s.r+Math.max(2,s.r*.16);
        const dy=Math.sqrt(Math.max(0,rr*rr-(prev.x-s.x)**2));
        const guard=letterPanel24(lr);
        s.y=Math.min(s.y,Math.max(guard.y+guard.h+s.r+6,prev.y-dy));
      }
      prev=s;
    }
    if(o===it)break;
  }
  return p;
}
// 预习保留单词原貌和完整单词读音，用不同色的细线呈现拼读组合，避免把分隔号记进拼写。
function previewWord254(q,w,cy,fs,width){
  const lr=q.letterRun,txt=w.word;
  const max=width-30;
  font(fs,860);
  fs*=Math.min(1,max/g.measureText(txt).width);
  if(!lr||lr.groups.length===1||txt.length!==lr.total)return label(txt,W/2,cy,fs,WHITE,'center',860,max);
  font(fs,860);
  const base=(W-g.measureText(txt).width)/2;
  let i=0,x=base;
  for(let j=0;j<lr.groups.length;j++){
    const k=i+lr.groups[j].length,right=base+g.measureText(txt.slice(0,k)).width,ink=CONFIG.letterRun.tones[j%2];
    g.save();g.beginPath();g.rect(x-1,cy-fs,right-x+1+(j===lr.groups.length-1?6:0),fs*2);g.clip();
    label(txt,W/2,cy,fs,ink,'center',860);g.restore();
    const lineY=cy+fs*.58;
    round20(x+1,lineY,Math.max(2,right-x-3),Math.max(1.5,fs*.06),2,ink);
    i=k;x=right;
  }
}
// 追击时一块一条底带。飞入 HUD 的字母使用相同的分组槽位。
function runSlots254(lr,a,tint){
  const {base,cell}=a,active=lr.items[lr.index].block;
  for(let i=0;i<lr.total;i++){
    const it=lr.items[i],x=a.slot(i),hot=i===lr.index;
    const ink=CONFIG.letterRun.tones[it.block%2],same=it.block===active;
    if(it.first){
      const size=lr.groups[it.block].length;
      const x0=x-cell*.5,y=base-cell*.565,w=cell*size;
      const k=it.block<active?GOOD:same?ink:'#889bc7';
      round20(x0,y,w,cell*1.13,cell*.245,col(k,same?.17:.066),col(k,same?.87:.42),same?1.5:1);
      if(same)round20(x0+cell*.2,y+cell*1.13,w-cell*.4,2,1,ink);
    }
    if(hot)round20(x-cell*.447,base-cell*.5,cell*.894,cell,cell*.21,'#584046',tint,1.35);
    const shown=it.done||same||hot;
    const k=it.done?it.collected?GOOD:'#ffab84':hot?tint:ink;
    if(shown)label(it.char,x,base+.022*cell,.762*cell,k,'center',900,.86*cell,NUM);
    else round20(x-cell*.17,base+cell*.16,cell*.34,1.8,1,'#889dc9');
  }
}



































function nearestLetterLane24(x){
  return R.centers.reduce((best,cx,i)=>Math.abs(x-cx)<Math.abs(x-R.centers[best])?i:best,0);
}
function prepareLetters24(q){
  if(!q.guided||q.study!==q.w||q.resolved)return;
  const lr=makeLetterRun24(q.w,q.lead);
  if(!lr)return;
  q.letterRun=lr;q.z=lr.wallZ;
}
function callLetter24(q){
  if(gameState!=='RUN'||walls[0]!==q||!q.letterRun?.active||q.preview)return;
  unlockAudio(true);cheerWord(q.w,true);
}
function startLetters24(q,lr){
  lr.started=true;mode.auto=null;mode.boost=0;
  q.hold20=false;
  if(speaking?.word!==q.w)cheerWord(q.w);
  say(q.w.meaning+'，同一组字母走同一条跑道');
}
// 点金币或数字键只移动角色，得分依据到达路标时的实际位置。
function aimLetter24(q,lane,index){
  const lr=q?.letterRun;
  if(gameState!=='RUN'||q!==walls[0]||q.preview||!lr?.active||lr.index!==index||lr.completed)return;
  for(const key of [...keys])if(key!=='ArrowUp')keys.delete(key);
  finger=null;lr.aim=lane;mode.auto=null;
}
function letterKey24(q,dir){
  const lr=q?.letterRun;
  if(!lr?.active||lr.completed||q.preview)return;
  lr.aim=nextLane29(dir,run.x);lr.tapTime=time;
}
function letterTarget24(lr,dirKey){
  if(!lr||lr.completed)return null;
  if(finger||dirKey&&time-lr.tapTime>CONFIG.letterRun.tap)lr.aim=null;
  return lr.aim==null?null:R.centers[lr.aim];
}
function revealWall24(q,skipped=false){
  const lr=q.letterRun;
  if(!lr?.active)return;
  if(skipped){
    lr.skipped=true;
    // 主动略过仅裁掉尚未显示的字母段，不增加里程，不触发答题。
    run.nextAt-=q.z-q.lead;q.z=q.lead;
  }
  lr.active=false;lr.aim=null;lr.fx.length=0;
  q.intent20=false;mode.auto=null;mode.boost=0;
  q.elapsed=q.changes=q.pickedAt=0;q.lastChoice=-1;q.revealed=false;
  q.boosted201=false;q.boostMeters23=0;q.nearSound=false;
  say(q.prompt+'，'+q.labels.join('，'));
}
// 全部使用实际米数。首字母离人最近，最后一枚之后再留完整的四选一答题距离。
function letterStep24(q,lr,dt,oldX){
  const c=CONFIG.letterRun;
  if(!lr.started)startLetters24(q,lr);
  if(lr.completed)return Math.min(Math.max(0,q.z-q.lead),dt*lr.speed);
  const cur=lr.items[lr.index],z=Math.max(0,q.z-cur.offset);
  const advance=lr.speed*(1+(mode.boost||0)*(c.boost-1));
  if(z>dt*advance)return dt*advance;
  const cx=R.centers[cur.lane];
  const x=mix(oldX,run.x,clamp(z/Math.max(1e-6,dt*advance),0,1));
  const hit=Math.abs(cx-x)<=c.hitWidth;
  if(!hit){
    if(!cur.missed){
      cur.missed=true;lr.missed++;effect('letterHint');
      say('接住 '+cur.char+'，向'+(cx<x?'左':'右')+'移动');
    }
    lr.hold+=dt;
    if(lr.hold<c.wait)return z;
  }
  const p=letterPoint24(cur.lane,0,true);
  cur.done=true;cur.collected=hit;
  lr.fx.push({i:lr.index,from:time,x:p.x/W,y:p.y/H,r:p.r,hit});
  if(hit){
    lr.collected++;
    effect('letterPick',lr.index);
    burst(p.x,p.y,c.shards,cur.missed?CYAN:GOLD);
  }else lr.helped++;
  lr.index++;lr.hold=0;if(!hit||cur.last)lr.aim=null;
  if(lr.index===lr.total){
    lr.completed=true;lr.doneAt=time;
    if(!lr.helped)effect('letterEnd');
    say(q.w.word+'，'+q.w.meaning+'，接下来选择正确的词义或单词');
  }
  return z;
}
// 字母金币、碰撞、投影和点按使用同一车道中心。近处浮在路面上方，弥补竖屏的额外纵深。
function letterPoint24(lane,z,front){
  const c=CONFIG.letterRun,base=roadPoint(R.centers[lane],0,playerZ+Math.max(z,0));
  const r=Math.min(H*c.maxRadius,base.scale*(front?c.radius:c.radius*.78),Math.max(front?17:10,base.scale*1.58));
  const bob=Math.sin(time*4+lane*.85)*r*.058;
  return {x:base.x,y:base.y-r*1.33-bob,r,floor:base.y,scale:base.scale};
}
function letterPanel24(lr){
  const tight=H<520,wide=W>=950||tight&&W>=550;
  const h=tight?59:82,w=Math.min(wide?W*.495:W-26,Math.max(352,lr.total*28+102),610);
  const y=wide?Math.max(5,promptY20()-h*.5):Math.max(tight?74:85,promptY20()-h*.5);
  const left=(W-w)/2,gaps=lr.groups.length-1,space=CONFIG.letterRun.blockSpace;
  const span=lr.total+gaps*space,cell=Math.min(h*.383,(w-22)/span);
  return {left,w,h,y,cell,base:y+h*.687,slot:i=>W/2+(i+lr.items[i].block*space-(span-1)/2)*cell};

}
function letterHud24(q){
  const lr=q.letterRun,a=letterPanel24(lr),{left,w,h,y,cell,base}=a;
  const finish=lr.completed,held=lr.hold>0;
  const tint=finish?GOOD:held?'#ffb477':GOLD;
  const now=lr.items[lr.index],sz=h*.205,right=left+w-14;
  const speakingOk=eligibleClip(wordClipId(q.w),true)||save.settings.narrator==='device'&&!!chosenVoice;
  g.save();
  round20(left,y,w,h,16,vert(y,h,'#212755fa','#0b1234fa','#091332fa'),col(tint,.83),1.5);
  round20(left+4,y+3,w-8,h*.38,12,'#a8c6ff0a');
  if(speakingOk){
    const side=Math.min(44,h*.59),cx=left+side*.58;
    icon('sound',cx,y+h*.249,sz*1.18,speaking?.word===q.w?GOLD:CYAN);
    area('letterListen','再听一次',left,y,side,Math.max(36,side),()=>callLetter24(q));
  }
  const tag=finish?(lr.helped?'拼写回顾':'收集完成'):held?'补接 '+now.char:'收集';
  const tx=left+(speakingOk?Math.min(44,h*.59):14);
  label(tag,tx,y+h*.253,sz,tint,'left',800,w*.255);
  label(q.w.meaning,W/2+5,y+h*.236,h*.254,WHITE,'center',820,w*.40);
  label(lr.index+' / '+lr.total,right,y+h*.25,sz,'#ceddff','right',740,w*.21,NUM);
  if(finish){
    const t=clamp((time-lr.doneAt)/.22,0,1);
    label(q.w.word,W/2,base,Math.min(36,h*.42)*(1+.052*Math.sin(Math.PI*t)),WHITE,'center',880,w-24);
    round20(left+10,y+h-3,w-20,3,1.5,GOOD);
  }else{
    runSlots254(lr,a,tint);









  }
  g.restore();
  const bar=actionBar29(),pad=W<600?12:22,bh=bar?.h??(H<500?36:touchDevice?48:38),bw=bar?.action??Math.min(112,W*.28);
  if(!finish){
    slim('toWall',touchDevice?'去答题':'S 去答题',bar?.actionX??(W-pad-bw-(touchDevice?Math.min(105,W*.235)+10:0)),bar?.y??(H-pad-bh),bw,bh,()=>{if(walls[0]===q)revealWall24(q,true)});
    boostButton();
  }
}
function drawLetterCoin24(q,it,lane,front,alpha){
  const lr=q.letterRun;
  const z=q.z-it.offset,p=coinLift254(q,it,lane,front),{x,y,r,floor}=p;
  const txt=it.char;
  const hot=front&&(lr.aim===lane||Math.abs(run.x-R.centers[lane])<CONFIG.letterRun.hitWidth);
  const shade=front?hot?'#6affdb':'#ffd661':'#8fddff';
  g.save();g.globalAlpha=alpha;
  ellipse(x,floor,r*1.14,r*.23,'#0709289c',col(shade,.72),Math.max(.8,r*.044));
  if(!front&&floor-y>r*1.77){
    line([x,floor,x,y+r*.72],vert(y+r*.72,floor-y-r*.72,col(shade,.72),col(shade,.09)),Math.max(.85,r*.067));
  }
  ellipse(x,floor,r*.78,r*.12,col(shade,.55));
  if(front){
    const glowHeight=r*1.8;
    poly([x-r*.76,floor,x-r*.44,floor-glowHeight,x+r*.44,floor-glowHeight,x+r*.76,floor],vert(floor-glowHeight,glowHeight,col(shade,0),col(shade,.32)));
    const pulse=.5+.5*Math.cos(time*6);
    haze(x,y,r*1.9,col(shade,.34+.11*pulse));
    circle(x,y,r*(1.138+pulse*.047),null,col(shade,.45+.26*pulse),Math.max(1.1,r*.037));
    for(let i=0;i<2;i++){
      const theta=time*2.25+i*Math.PI;
      starPin(x+Math.cos(theta)*1.13*r,y+Math.sin(theta)*1.13*r,r*(.085+pulse*.041),WHITE);
    }
  }
  g.translate(x,y);g.scale(r,r);
  circle(0,.075,1.028,'#091137');
  circle(0,.054,1,front?'#b56226':'#2f5393');
  circle(0,0,1,front?vert(-1,2,'#fffac4','#ffda54','#ff9228','#fff18d'):vert(-1,2,'#f3ffff','#6cdaff','#3c78dc','#72f3ff'),'#fff9cf',.035);
  circle(0,0,.822,front?vert(-.9,1.9,'#ffc638','#ffe975','#ffab23'):vert(-1,2,'#2555a3','#18205d','#273d97'),front?'#da761f':'#0f2e6a',.048);
  circle(0,0,.747,null,front?'#fff6ab':'#8feaff9a',.028);
  g.beginPath();g.arc(0,0,.919,3.43,4.78);g.strokeStyle=WHITE;g.lineCap='round';g.lineWidth=.064;g.stroke();
  g.beginPath();g.arc(0,0,.92,.2,.73);g.strokeStyle='#fffdd1';g.lineWidth=.043;g.stroke();
  // 用像素字号绘制，避免浏览器把缩放前小字号取整。
  g.scale(1/r,1/r);
  label(txt,0,r*.083,r*1.19,front?'#fff5ac':'#081036','center',960,r*1.34,NUM);
  label(txt,0,r*.023,r*1.19,front?'#381e51':'#e8fcff','center',960,r*1.34,NUM);
  g.restore();
  if(front){
    const half=Math.min(Math.max(r*1.23,24),p.scale*1.74);
    const h=Math.max(r*1.24,26),index=lr.index;
    area('coin243_'+lane,'收集 '+txt,x-half,y-h,2*half,2*h,()=>aimLetter24(q,lane,index));
  }
}
function drawLetterRoad24(q,drawList,labels){
  const lr=q.letterRun,c=CONFIG.letterRun;
  if(!lr.completed){
    const n=lr.index,cur=lr.items[n],z=Math.max(0,q.z-cur.offset);
    
    // 每一枚金币都钉在实地里程。金色为当前，蓝色预告后续，远端只留下光点。
    {
      const lane=cur.lane;
      const dst=letterPoint24(lane,z,true),bright=lr.aim===lane||lr.hold>0;
      const ink=bright?CYAN:GOLD;
      g.save();g.globalAlpha=bright?.98:.7;
      const a=roadPoint(R.centers[lane],0,playerZ);
      poly([a.x-a.scale*.48,a.y,a.x+a.scale*.48,a.y,dst.x+dst.r*.35,dst.floor,dst.x-dst.r*.35,dst.floor],
        vert(dst.floor,Math.max(1,a.y-dst.floor),col(ink,.34),col(ink,.024)));
      for(let j=1;j<=4;j++){
        const v=(j-time*1.65%1)/5,h=roadPoint(R.centers[lane],0,playerZ+z*v);
        const w=h.scale*.2;
        line([h.x-w,h.y+w*.53,h.x,h.y,h.x+w,h.y+w*.53],col(ink,.81),Math.max(1.3,h.scale*.047));
      }
      g.restore();
    }
    for(let i=n+1;i<Math.min(lr.items.length,n+c.visible+1);i++){
      const a=lr.items[i-1],b=lr.items[i],d=q.z-b.offset;
      for(let j=1;j<6;j++){
        const t=j/6,pt=roadPoint(mix(R.centers[a.lane],R.centers[b.lane],t),.03,playerZ+mix(q.z-a.offset,d,t));
        circle(pt.x,pt.y,clamp(pt.scale*(a.block===b.block?.09:.055),1.05,3.3),col(a.block===b.block?GOLD:CYAN,.72*clamp(1-(d/lr.gap-1)/c.visible,0,1)));
      }
    }
    for(let i=n;i<Math.min(lr.total,n+c.visible);i++){
      const item=lr.items[i],d=Math.max(0,q.z-item.offset),front=i===n;
      const alpha=front?1:clamp((c.visible+.54-d/lr.gap)*.72,0,.93);
      if(alpha<=0)continue;
      const layer=()=>drawLetterCoin24(q,item,item.lane,front,alpha);
      if(front&&d<playerZ*.46)labels.push(layer);
      else drawList.push({z:playerZ+d,draw:layer});
    }
  }
  if(lr.fx.length)labels.push(()=>drawLetterFly24(lr));
}
function drawLetterFly24(lr){
  const p=letterPanel24(lr);
  for(const rec of lr.fx){
    const k=clamp((time-rec.from)/CONFIG.letterRun.flight,0,1);
    if(k>=1)continue;
    const ink=rec.hit?GOLD:'#ffb788';
    const sx=rec.x*W,sy=rec.y*H;
    g.save();g.globalAlpha=1-k;
    circle(sx,sy,rec.r*(1+k*.9),null,ink,2.7*(1-k));
    const tx=lr.completed?W/2:p.slot(rec.i);
    const pos=t=>[mix(sx,tx,t)+Math.sin(t*Math.PI)*(tx>=sx?1:-1)*Math.min(58,W*.085),mix(sy,p.base,1-(1-t)**2)];
    const [x,y]=pos(k),r=mix(Math.min(32,rec.r),p.cell*.42,k);
    for(let j=1;j<=5;j++){const a=pos(Math.max(0,k-j*.035));circle(a[0],a[1],r*(.19-.024*j),col(ink,1-j/6))}
    g.globalAlpha=1-k**4;
    circle(x,y,r,'#21183f',ink,1.6);
    label(lr.items[rec.i].char,x,y,r*1.22,WHITE,'center',900,1.5*r,NUM);
    g.restore();
  }
}


function spawnGroup(){
  if(beforeSpawn24())return;
  eventStart();
  const w=chooseWord();
  if(!w){
    if(run.stage)return endLevel();
    // 小词库没有新词时，仍可在跑道上做完可辨认的到期词，不把拼写任务降成选择题。
    const due=selectReview28(guardStatus24());
    if(due){run.event=null;if(spawnReview24(due.w,due.type))return}
    return complete();
  }
  const chapter=route(),boss=run.stage?.boss,practice=!!(w.pending||w.wrong||w.confused);
  const easy=!boss&&!practice&&(chapter===0||chapter<0&&!w.level);
  let en=easy||Math.random()<(CONFIG.chapterEnglish[chapter]??R.englishChance);
  // 同一词换方向复测，近形词放在英文选项里直接辨析。
  const directions=run.directions??=new Map();
  if(directions.has(w.id))en=!directions.get(w.id);
  if(w.confused||chapter===1&&run.count%2===1)en=false;
  if(run.event?.id===3)en=!run.lastEn;
  if(run.stage&&directions.has(w.id))en=!directions.get(w.id);
  if(!directions.has(w.id)&&explored14(w)&&!w.confused)en=(w.dirs23===1?false:w.dirs23===2?true:weakDirection20(w))??en;
  if(boss)en=chapter===0||chapter===2||chapter===3?true:chapter===1||chapter===5?false:chapter===4?run.count%2===0:run.count%3!==2;
  if(typeof run.resumeEn14==='boolean'){en=run.resumeEn14;delete run.resumeEn14}
  run.lastEn=en;if(!run.stage)directions.set(w.id,en);
  // 教学关首遇和自由跑新词均先熟悉，再收集，复测题不提前显示答案。
  const guided=run.stage?run.stage.kind==='lesson'&&!directions.has(w.id)&&!explored14(w):
    w.neverShown&&!w.recallAt&&!practice&&!boss&&!run.event;
  const q=question(w,en,boss&&chapter===5?'root20':easy?'easy':'normal');
  const study=guided?w:null;
  if(study)expose20(study);
  const preview=study?R.preview:0;
  const read=R.readMin+Math.max(0,w.word.length-5)*R.longWord+(!w.level?R.newTime:0);
  const lead=Math.max(R.lead,run.speed*(chapterIsTimed()?R.readMin:read));
  w.neverShown=false;mode.auto=null;
  walls.push({...q,study,guided,z:lead,lead,resolved:false,age:0,chosen:-1,preview,
    lastChoice:-1,changes:0,elapsed:0,pickedAt:0,hidden:[],aided:false,grace:R.lateGrace});
  prepareLetters24(walls[0]);
  run.nextAt=run.meters+walls[0].z-lead+Math.max(lead+run.speed*R.feedback,R.spawn+rnd(-R.spread,R.spread));
  bossPrompt20(walls[0]);
  if(preview){
    // 上一题一直按住加速时仍给新词完整的阅读时间。松开后再按可以主动快进。
    walls[0].boostHeld29=boosting();
    readPreview29(walls[0]);
  }
  say(study?study.word+'，'+study.meaning+'。准备收集字母。':(walls[0].hear20?'听音选择':q.prompt)+'，'+q.labels.join('，'));persist([w,study]);
}
const chapterIsTimed=()=>route()>=4;
const multiplier=n=>Math.min(P.cap,1+Math.floor(n/P.comboEvery)*P.multStep);
// 检测同一采样点处的横向重叠。重叠两面墙时选中心较近的，缝内有明确的跳过区。
function selection(x){
  let index=-1,nearest=Infinity;
  R.centers.forEach((cx,i)=>{
    const dist=Math.abs(x-cx);
    if(dist<=R.playerHalf+R.wallWidth/2&&dist<nearest){nearest=dist;index=i}
  });
  return R.gapByCenter&&nearest>R.wallWidth/2?-1:index;
}
function getChoice(q){
  if(mode.auto!==null)return mode.auto;
  // 保持上一题的站位也是有效选择，无须重新横移。
  const i=selection(run.x);
  return q.hidden.includes(i)?-1:i;
}
function trackChoice(q,i){
  if(i<0||q.lastChoice===i)return;
  if(q.lastChoice>=0)q.changes++;
  q.lastChoice=i;q.pickedAt=q.elapsed;
}
function aimWall(i){
  const q=walls[0];
  if(gameState!=='RUN'||!q||q.resolved||mode.warning>0||q.hidden.includes(i))return;
  if(q.preview>0)return leavePreview29(q);
  if(q.letterRun?.active)return aimLetter24(q,i,q.letterRun.index);
  for(const k of [...keys])if(k!=='ArrowUp')keys.delete(k);
  q.intent20=true;finger=null;mode.auto=i;trackChoice(q,i);effect('lock');
}
function skipWall(){
  const q=walls[0];
  if(gameState!=='RUN'||!q||q.resolved||mode.warning>0)return;
  if(q.preview>0)return leavePreview29(q);
  if(q.letterRun?.active)return revealWall24(q,true);
  // 主动跳过时让墙在原地淡出，不把它瞬移到跑者面前。
  mode.auto=null;collide(q,run.x,true);
}
// 穿插复习只承担较轻的能量消耗，不走主线金币倍率，不消耗主线的护盾或双倍道具。
function mainSkill28(id){return id==='shield'||id==='double'}
function useSkill(id){
  const q=walls[0];
  if(gameState!=='RUN'||!q||q.resolved||q.preview||q.letterRun?.active||mode.warning>0||!run.skills[id])return;
  if(q.review24&&mainSkill28(id))return;
  if(id==='cut'){
    if(q.hidden.length)return;
    q.hidden=shuffle([0,1,2,3].filter(i=>i!==q.correct)).slice(0,2);
    if(q.hidden.includes(mode.auto))mode.auto=null;
    q.aided=true;
  }else if(id==='shield'){if(run.shield)return;run.shield=true}
  else if(id==='slow'){if(run.slow)return;run.slow=CONFIG.skillTime.slow;q.aided=true}
  else if(id==='double'){if(run.double)return;run.double=CONFIG.skillTime.double}
  run.skills[id]--;effect('right');
}
function collide(q,x,skipped=false){
  if(q.resolved||q.letterRun?.active)return;
  if(skipped){
    q.skipOpacity=wallOpacity(q);
    run.nextAt=run.meters+run.speed*R.feedback;
  }
  q.resolved=true;q.chosen=skipped?-1:selection(x);
  if(q.hidden.includes(q.chosen))q.chosen=-1;
  q.age=0;mode.auto=null;run.count++;
  run.nextAt=Math.min(run.nextAt,run.meters+run.speed*(R.feedback+.9));
  const right=q.chosen===q.correct,pass=q.chosen===-1,shield=run.shield;
  const solo=right&&!q.aided&&!q.guided,oldTier=comboTier();
  if(q.review24)return settleRoad24(q,right,pass,oldTier);
  countWall28(false);
  noteGrade20(q,solo);
  if(q.aided)run.helped=true;
  if(run.stage)courseProgress14(q,solo,right,pass);
  let label;
  if(pass){
    run.skips++;save.stats.skips++;q.w.skips++;run.clean=0;effect('skip');
    energy(-P.pass);label='跳过  −'+P.pass;
    scheduleRecall(q.w,q.w.pending?L.mistakeAfter:CONFIG.recallAfter[0]);
  }else{
    const target=wallBounds(q,q.chosen);
    const p={x:target.x+target.w/2,y:target.y+target.h/2};
    q.impact={x:p.x/W,y:p.y/H,r:target.w*.48/Math.min(W,H)};
    if(right){
      const last=run.score;
      if(solo){
        run.combo++;run.bestCombo=Math.max(run.bestCombo,run.combo);
        energy(P.correct);
        q.coins20=roadCoins21(q);
        earn(q.coins20);
        if(comboTier()>oldTier)startEvolution(comboTier());
        for(const [id,n,each] of CONFIG.skills)if(run.combo%each===0)run.skills[id]=(run.skills[id]||0)+1;
      }else if(!q.guided)energy(P.assist);
      if(q.guided||q.aided)scheduleRecall(q.w,CONFIG.recallAfter[0]);
      else if(!q.w.streak||q.w.pending)scheduleRecall(q.w,CONFIG.recallAfter[1]);
      label=q.guided?'初见练习':(q.aided?'辅助':'正确')+(last===run.score?'':'  +'+(run.score-last));
      if(q.rank20)label=q.rank20+(q.coins20?'   +'+q.coins20+' 金币':'');
      if(!q.boss20)effect(q.rank20?.toLowerCase()||'right',solo&&run.combo%P.comboEvery===0);
    }else{
      if(run.combo&&save.guard20){q.protected20=true;save.guard20=false}
      else{run.combo=0;mode.evo=null;mode.call=null}
      run.clean=0;
      if(!shield)energy(-P.wrong);else run.shield=false;
      flash=F.flash;shake=R.shake;label=shield?'护盾抵消':'答错  −'+P.wrong;effect('wrong');
    }
    burst(clamp(p.x,18,W-18),p.y,right?F.win:F.loss,right?'#4dffaf':'#ff4366');
    const ms=Math.round(1000*(q.pickedAt||q.elapsed));run.decision+=ms;run.decisions++;
    const details={ms,fromRoad:true,changes:q.changes,aided:q.aided||q.guided,other:q.options[q.chosen]};
    if(roadReady24(q.w)&&solo){
      if(checkRecall24(q.w,right,details,null).cleared){
        run.cleared28++;q.cleared28=true;
        // 原队列里的题恰好到期时，这一墙已经完成复习，不在后面紧跟一组插题。
        save.guard24.main28=save.guard24.chain28=0;
      }
    }else record(q.w,right,details);
    if(q.protected20)label+='  ·  连击已保护';
    if(right&&solo&&!q.rank20)label+='  ·  '+(q.w.level?L.stages[q.w.level]:'巩固练习');
  }
  if(pass)expose20(q.w);
  const fastLabel=fastHit201(q,right);
  if(fastLabel)label=fastLabel+(q.coins20?'    +'+q.coins20+' 金币':'');
  if(q.cleared28)label+=' · 消除 1 词';
  if(solo)q.starEarned=q.w.lv23===2;
  if(!pass)afterRoad241();
  label+=eventFinish(solo,pass);
  label=finishEnergy29(q,label);persist([q.w]);
  mode.feedback={label,q};say(label+'，'+q.w.word+'，'+q.w.meaning);
  if(mode.danger)return;
  if(run.stage&&run.stageCount>=run.stage.size){mode.levelDone=true;return}
  if(!run.stage&&!counts().ready&&!run.retry.length&&!selectReview28(guardStatus24())){mode.finish=true;return}
}
function updateRun(dt){
  if(mode.warning>0){mode.warning-=dt;if(mode.warning<=0)enter('TYPING');return}
  const q=walls[0],oldX=run.x;
  const rush=boosting();
  if(q?.preview>0){
    if(q.hold20)return;
    if(!rush)q.boostHeld29=false;
    if(rush&&!q.boostHeld29)q.preview=Math.min(q.preview,R.boostPreview);
    // 倒计时与听读并行。长句、慢速读音或加载较慢时，读完仍留一点消化时间。
    const reading=speaking?.word===q.study;
    const floor=reading&&q.preview>R.boostPreview?Math.min(q.preview,R.previewTail):0;
    q.preview=Math.max(floor,q.preview-dt);
    if(!q.preview)leavePreview29(q);
    return;
  }
  const dirKey=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  updateMoveHint29(dt,q,dirKey);
  const lr=q?.letterRun?.active?q.letterRun:null;
  const auto=!lr&&mode.auto!==null;
  if(q&&!lr&&!q.resolved&&(auto||finger||dirKey))q.intent20=true;
  const coinTarget=letterTarget24(lr,dirKey);
  const target=coinTarget??(auto?R.centers[mode.auto]:finger?.drag?finger.target:null);
  const dir=target!==null?clamp((target-run.x)*R.smoothing/R.strafe,-1,1):finger?finger.dir:dirKey;
  run.vx=mix(run.vx,dir*R.strafe,1-Math.exp(-dt*R.smoothing));
  run.x=clamp(run.x+run.vx*dt,-D.sideLimit,D.sideLimit);
  const turn=Math.abs(run.vx)>R.strafe*.43?Math.sign(run.vx):0;
  if(turn&&turn!==mode.turn&&time>=(mode.nextDrift||0)){
    effect('drift',turn);mode.nextDrift=time+A.driftCooldown;
  }
  mode.turn=turn;
  if(target!==null&&(run.x-target)*(oldX-target)<=0){run.x=target;run.vx=0}
  camX=mix(camX,run.x*C.follow,1-Math.exp(-dt*C.lag));
  const wrong=q?.resolved&&q.chosen>=0&&q.chosen!==q.correct;
  // 答错时短暂停在撞击点，让正确墙高亮。跑道和墙共用同一段位移。
  // 加速只改变真实纵向位移。跑道、题墙、里程与碰撞都消费下面同一个 dz。
  // 松手立即回到基础速度，答错反馈和减速技能优先。
  if(!rush||wrong||run.slow)mode.boost=0;
  else{
    if(!mode.boost)effect('boost');
    mode.boost=Math.min(1,(mode.boost||0)+dt/R.boostRise);
  }
  if(q&&!lr&&!q.resolved&&mode.boost>0)q.boosted201=true;
  const eventSpeed=run.event?.id===5?1.22:run.event?.id===2&&q&&!q.resolved&&q.elapsed<2.2?.26:1;
  const pace=wrong?(q.age<R.impactTime?0:R.slowMotion):run.slow?CONFIG.skillTime.slowFactor:(1+mode.boost*(R.boost-1))*eventSpeed;
  let dz=lr?letterStep24(q,lr,dt,oldX):run.speed*dt*pace;
  if(mode.surge20>0&&q?.resolved){mode.surge20-=dt;dz*=CONFIG.quest20.fast}
  if(!lr){
    if(!q?.review24)run.double=Math.max(0,run.double-dt);
    run.slow=Math.max(0,run.slow-dt);
  }
  // 极限时刻点选远侧墙，短暂让墙等候跑者，仍以实际坐标判定。
  if(auto&&q&&!q.resolved&&q.z<=dz&&selection(run.x)!==mode.auto&&q.grace>0){q.grace-=dt;dz=0}

  const oldStep=Math.floor(run.phase/Math.PI);
  if(q&&!lr&&!q.resolved&&mode.boost>0)q.boostMeters23=(q.boostMeters23||0)+Math.min(q.z,dz);
  const realPace=lr?dz/Math.max(.0001,run.speed*dt):pace;
  run.meters+=dz;run.clean+=dz;run.phase+=dz*R.stepRate/Math.max(1,realPace**.63);
  const step=Math.floor(run.phase/Math.PI);
  if(step!==oldStep&&!speaking)effect('step',step%2);
  mode.speedFraction=Math.min(1.45,realPace*run.speed/R.topSpeed);sampleTrail();

  if(q){
    // 题墙在跑道上的里程 run.meters + q.z 恒定，包括穿过后淡出的几帧。
    const prev=q.z;q.z-=dz;
    if(lr){
      while(lr.fx.length&&time-lr.fx[0].from>=CONFIG.letterRun.flight)lr.fx.shift();
      if(lr.completed&&q.z<=q.lead+.000001)revealWall24(q);
    }else if(q.resolved){
      q.age+=dt;

      if(q.age>=R.feedback){
        if(speaking&&(speaking.word===q.w||speaking.word.call)&&q.age<R.feedback+A.voiceGrace)return;
        walls.length=0;mode.feedback=null;
        if(mode.danger==='rescue29'&&guardGate24())return;
        if(mode.levelDone)return endLevel();
        if(mode.finish)return complete();
      }
    }else{
      q.elapsed+=dt;if(rush||auto||finger||dirKey||getChoice(q)>=0)q.revealed=true;
      if(q.intent20)trackChoice(q,getChoice(q));
      if(!q.nearSound&&q.z<run.speed*pace*.73){q.nearSound=true;effect('wall')}
      if(prev>0&&q.z<=0){
        collide(q,auto?run.x:mix(oldX,run.x,prev/dz));if(gameState!=='RUN')return;
      }
    }
  }

  if(!run.race24&&!mode.danger&&run.meters>=run.nextTyping){
    run.nextTyping+=T.interval;
    if(run.score<P.maxSafe*T.threshold&&run.typings<T.maxGames&&Math.random()<T.chance)mode.pendingTyping=true;
  }
  if(!walls.length&&!run.race24&&guardGate24())return;
  if(!walls.length&&mode.pendingTyping&&run.score<P.maxSafe*T.threshold){mode.warning=T.notice;return}
  if(run.score>=P.maxSafe*T.threshold)mode.pendingTyping=false;
  if(!walls.length&&run.meters>=run.nextAt)spawnGroup();
}
// ==================== ③ 两轮冲刺与字母挑战 ====================
function rescueQuiz29(){
  // 没有可消词时，用本局已经遇到的词救援。绝不抽未学词，也不把刚看过的答案记成长时证据。
  const cards=save.guard24.rescue29.ids.map(id=>byId.get(id)).filter(w=>w&&!w.manual253&&!sealed27(w));
  if(!cards.length){
    refillHearts29();
    if(gameState==='RUN'&&!run.training){loadPower29();mode.danger=null}
    persist([]);return false;
  }
  initSession('rescue29');
  sprint={kind:'revive',round:1,cards,test:shuffle(cards),label:'爱心补给 · 错词冲刺'};
  enter('REVIEW');return true;
}

function train(kind,custom){
  if(kind==='due')return openChest23(custom);
  if(guardGate24())return;
  let cards=custom||[];
  if(kind==='mistake'&&!custom)cards=mistakes();

  if(kind==='spell'){
    const byPriority=shuffle(deck()).sort((a,b)=>Number(b.level===3)-Number(a.level===3)||Number(b.pending)-Number(a.pending)||b.last-a.last);
    cards=byPriority.filter(w=>w.level===3||w.pending||!w.mastered||w.due<=Date.now());
    if(!cards.length)cards=byPriority;
  }
  if(kind==='full'){
    const all=shuffle(deck()),freq=all.filter(w=>w.wrong).sort((a,b)=>b.wrong-a.wrong).slice(0,S.frequent);
    const fresh=all.filter(w=>w.neverShown).slice(0,S.fresh);
    cards=[...new Set([...freq,...fresh,...all.sort((a,b)=>a.streak-b.streak)])];
  }
  if(kind==='typing')cards=deck();
  if(kind==='listen'||kind==='hearSpell'){
    const options=pool(),all=options.length?options:deck();
    const aloud=w=>eligibleClip(wordClipId(w))||(save.settings.narrator==='device'&&!!chosenVoice);
    cards=[...new Set([...mistakes(),...dueWords(),...shuffle(all.filter(w=>!w.neverShown)),...shuffle(all)])].filter(aloud);
    if(!cards.length)cards=shuffle(deck().filter(aloud));
    if(!cards.length){notify('当前词库没有可用读音');return}
  }
  cards=cards.filter(practice201).slice(0,S.count);
  if(!cards.length){if(dueWords().length)return openChest23();notify('当前没有待练习的词');return}
  initSession(kind);
  if(kind==='typing'){enter('TYPING');return}
  sprint={kind,round:1,cards,test:kind==='spell'||kind==='due'?cards:shuffle(cards),last:null};
  enter(['spell','due','listen','hearSpell'].includes(kind)?'QUIZ':'REVIEW');
}
function showCard(){
  if(sprint.kind!=='revive'&&guardGate24())return;
  const w=sprint.cards[mode.index];
  mode.elapsed=0;mode.reviewHeld=false;mode.reviewPlayed=false;w.neverShown=false;
  if(sprint.kind!=='revive')expose20(w);
  say(w.word+'，'+w.meaning);persist([w]);
}
// 阅读暂停留在速记页，保留剩余时间。全局暂停仍可打开菜单并保存阅读状态。
function cardVisible(){
  return gameState==='REVIEW'&&(!sprint.last||mode.index>0||time>=R.feedback);
}
function toggleCardTimer(){
  if(!cardVisible())return;
  mode.reviewHeld=!mode.reviewHeld;
  if(mode.reviewHeld)stopAudio();
  say(mode.reviewHeld?'计时已暂停':'计时已继续');
}
function readCard(){
  if(!cardVisible())return;
  if(!mode.reviewHeld)toggleCardTimer();
  unlockAudio(true);
  if(!audio||!mixer||document.hidden)return;
  cheerWord(sprint.cards[mode.index],true);
}
function skipCard(){
  if(!cardVisible())return;
  stopWord();
  if(++mode.index>=sprint.cards.length)enter('QUIZ');else showCard();
}
function nextQuiz(){
  if(sprint.kind==='placement20')return nextPlace27();
  if(sprint.kind!=='revive'&&guardGate24())return;
  if(mode.index>=sprint.test.length||mode.clock<=0)return finishQuiz();
  const w=sprint.test[mode.index],listening=['listen','hearSpell'].includes(sprint.kind);
  const forward=sprint.kind==='repair20'?weakDirection20(w)??!w.confused:sprint.kind!=='hearSpell';
  mode.question=question(w,forward);mode.wait=0;mode.chosen=null;
  mode.typed='';mode.started=time;w.neverShown=false;
  mode.gap='';mode.dueText='';mode.alt20='';mode.warm20=false;mode.edits20=0;
  mode.recallCoins21=0;
  if(isSpelling()){
    mode.question.mask=hintMask241(w);mode.spellNote241='';
    say(w.meaning+'，'+w.pos+'，只填空格。'+mode.question.mask.replaceAll('_',' 空 ')+'。'+clue20(w));
  }
  else if(listening)readQuestion();else say(mode.question.prompt+'，'+mode.question.labels.join('，'));
}
function answerQuiz(i){
  if(sprint?.kind==='placement20')return answerPlace27(i);
  if(gameState!=='QUIZ'||mode.box23||mode.wait>0||mode.clock<=0||!mode.question)return;
  const q=mode.question,ok=i===q.correct;mode.chosen=i;mode.wait=S.feedback;
  if(ok)mode.correct++;else mode.failed.push(q.w);
  if(sprint.kind==='revive'){
    run.answers++;run.seen.add(q.w.id);
    if(ok){run.right++;cheerWord(q.w)}else{run.mistakes.set(q.w.id,q.w);stopWord()}
  }else record(q.w,ok,{spelling:isSpelling(),probe:sprint.kind==='due',aided:['mistake','full','set20'].includes(sprint.kind),other:i>=0?q.options[i]:null,ms:Math.round(1000*(time-mode.started))});
  effect(ok?'right':'wrong');say((ok?'正确，':'答错，')+q.w.meaning);
}
function spellingKey(code){
  if(gameState!=='QUIZ'||!isSpelling())return;
  if(mode.wait>0){if(code==='Enter')advanceRecall();return}
  const q=mode.question;if(!q?.mask)return;
  const limit=blankCount241(q.mask);
  mode.spellNote241='';
  if(code==='Enter'){
    if(mode.typed.length!==limit){mode.spellNote241='还有字母没填完';return}
    const answer=fillSpell241(q.mask,mode.typed),ok=answer===spellForm(q.w);
    if(!ok&&alternative20())return;
    answerQuiz(ok?q.correct:-1);
  }else if(code==='Backspace'){
    if(mode.typed)mode.edits20++;
    mode.typed=mode.typed.slice(0,-1);mode.alt20='';
  }else if(/^[A-Z]$/.test(code)&&mode.typed.length<limit){
    mode.typed+=code.toLowerCase();mode.alt20='';
  }
}
function updateQuiz(dt){
  if(sprint.kind==='placement20')return updatePlace27(dt);
  if(mode.box23)return updateBox24();
  if(sprint.kind==='due')return;
  // 反馈期间不消耗答题时间。较长的正确读音结束后再换题，避免最后一词被截断。
  if(mode.wait>0){
    mode.wait-=dt;
    if(mode.wait<=0){
      if(speaking?.word===mode.question.w&&(mode.voiceGrace||0)<A.voiceGrace){
        mode.voiceGrace=(mode.voiceGrace||0)+dt;mode.wait=dt;return;
      }
      mode.voiceGrace=0;mode.index++;nextQuiz();
    }
    return;
  }
  mode.clock=Math.max(0,mode.clock-dt);
  if(mode.clock===0)finishQuiz();
}
const passNeed=()=>Math.ceil(sprint.test.length*S.pass/S.count);
function finishQuiz(){
  if(sprint.kind==='placement20')return;
  // 超时未做的题纳入复习和错词表。仅实际提交的答案更新单词连对次数。
  for(const w of sprint.test.slice(mode.index)){mode.failed.push(w);run.mistakes.set(w.id,w);if(sprint.kind!=='revive')w.pending=true;run.answers++}

  if(sprint.kind==='revive'){
    if(mode.correct>=passNeed()){
      save.stats.reviewPass++;refillHearts29();persist([]);sprint=null;
      backToAdventure24();notify('补给成功 · 恢复 '+P.reviveHearts+' 颗心');return;
    }
    save.stats.reviewFail++;persist([]);
    if(sprint.round>=S.attempts){run.result='错词冲刺 · 再试一次';return enter('GAMEOVER')}
    sprint.round++;sprint.cards=shuffle([...new Set(mode.failed)]);sprint.test=shuffle(sprint.test);
    enter('REVIEW');return;
  }

  if(run.training){

    const passed=mode.correct>=passNeed();
    if(sprint.kind==='full'){
      if(passed){save.stats.reviewPass++;miniCoins21('sprint21',P.sprint+P.perAnswer*mode.correct)}
      else save.stats.reviewFail++;
    }
    if(sprint.kind==='full'&&!passed&&sprint.round<S.attempts){
      sprint.round++;sprint.cards=shuffle([...new Set(mode.failed)]);sprint.test=shuffle(sprint.test);
      enter('REVIEW');return;
    }
    run.result=sprint.kind==='due'?'到期复习完成':passed?'训练完成':'训练结束';enter('GAMEOVER');return;
  }
}
function typingBase(){return H-(touchDevice?Math.min(168,H*.32):42)}
function nextSpelling(){
  // 跑酷中的拼词挑战先结算。若期间到达满箱，重新进入 RUN 时在同一断点保存进度。
  if(run.training&&guardGate24())return;
  letters.length=bullets.length=0;
  if(!mode.bag.length){
    const recent=run.recent.slice().reverse().map(id=>vocab.find(w=>w.id===id));
    mode.bag=run.stage?shuffle([...new Set(run.queue14.slice(0,run.stageCount).map(id=>byId.get(id)))].filter(w=>!retired201(w))):[...new Set([...recent,...mistakes(),...shuffle(deck())])].filter(w=>!retired201(w));
    if(!mode.bag.length)mode.bag=shuffle(deck().filter(practice201));
    if(!mode.bag.length){if(run.training){run.result="本轮学习完成";enter("GAMEOVER")}else enter("RUN");return}
  }
  mode.word=mode.bag.shift();mode.spell=spellForm(mode.word);mode.index=0;mode.wordMiss=0;mode.wait=0;mode.word.neverShown=false;
  fillWave();say(mode.word.meaning);
}
function fillWave(){
  const needed=mode.spell.toUpperCase().slice(mode.index,mode.index+T.wave).split('');
  const count=Math.min(T.limit,Math.max(T.wave,needed.length));
  while(needed.length<count)needed.push(String.fromCharCode(65+Math.floor(rnd(0,26))));
  const chars=shuffle(needed),top=typingTop(),room=typingBase()-top;
  letters=chars.map((char,i)=>({char,x:(i+.5)*W/count,y:top+rnd(0,Math.max(1,room*.17)),lock:false,dead:false}));
}
const typingTop=()=>Math.min(145,H*.31);
// 每个字母占一个独立位置。移除目标时立刻补上后续字母，飞行特效不占用输入。
function typingOrigin(){
  const base=typingBase(),scale=clamp((base-typingTop())/235,.52,1.09);
  return {x:W/2,y:base-34*scale,s:scale};
}
function fire(ch){
  if(gameState!=='TYPING'||mode.wait>0||time>=T.seconds||mode.index>=mode.spell.length)return;
  ch=ch.toUpperCase();
  const {x:ox,y:oy,s}=typingOrigin();
  let target=null,best=Infinity;
  for(const l of letters){
    if(l.char!==ch)continue;
    const d=(l.x-ox)**2+(l.y-oy)**2;
    if(d<best){target=l;best=d}
  }
  if(!target||ch!==mode.spell[mode.index].toUpperCase()){
    // 不在场的字母保留原来的空按规则，只给提示。
    if(target){mode.wordMiss++;mode.misses++}
    flash=F.flash;mode.errorKey=ch;mode.errorUntil=time+T.errorTime;effect('mistype');return;
  }
  const idx=letters.indexOf(target),angle=Math.atan2(target.x-ox,oy-target.y);
  const distance=Math.sqrt(best),muzzle=Math.min(65*s,distance*.68);
  const x=ox+Math.sin(angle)*muzzle,y=oy-Math.cos(angle)*muzzle;
  const span=clamp((distance-muzzle)/T.bulletSpeed,T.flightMin,T.flightMax);
  mode.aim=angle;mode.aimTime=T.holdAim;mode.kick=T.kickTime;
  mode.lastKey=ch;mode.litUntil=time+T.keyTime;mode.errorKey='';
  // 一次按键只读写一次拼写进度，渲染帧即使滞后也绝不重判。
  mode.index++;mode.hits++;
  if(bullets.length>=T.shotCap)bullets.shift();
  bullets.push({x,y,ox:x,oy:y,tx:target.x,ty:target.y,ch,angle,elapsed:0,span,order:mode.index});
  effect('launch',clamp((target.x-W/2)/(W*.5),-1,1));
  if(mode.index===mode.spell.length){
    mode.done++;mode.wait=T.finishDelay;letters.length=0;
    record(mode.word,!mode.wordMiss,{aided:true});
    if(!mode.wordMiss)effect('right');
    return;
  }
  // 用多重集补位，同一单词中的两个相同字母各有自己的位置。
  const pending=mode.spell.slice(mode.index,mode.index+T.wave).toUpperCase().split('');
  for(const l of letters)if(l!==target){
    const k=pending.indexOf(l.char);if(k!==-1)pending.splice(k,1);
  }
  if(pending.length){
    const top=typingTop(),end=typingBase()-46;
    const y=target.y-top<53?Math.min(end,target.y+55):top+rnd(0,6);
    letters[idx]={char:pending[0],x:target.x,y};
  }else letters.splice(idx,1);
}
function updateStarShots(dt){
  mode.kick=Math.max(0,(mode.kick||0)-dt);
  mode.aimTime=Math.max(0,mode.aimTime-dt);
  if(!mode.aimTime)mode.aim*=Math.exp(-dt*12);
  mode.rings=(mode.rings||[]).filter(r=>(r.age+=dt)<T.ringTime);
  for(let i=bullets.length-1;i>=0;i--){
    const b=bullets[i];b.elapsed+=dt;
    const t=Math.min(1,b.elapsed/b.span);
    b.x=mix(b.ox,b.tx,t);b.y=mix(b.oy,b.ty,t);
    if(t<1)continue;
    bullets.splice(i,1);
    const c=b.order%2?CYAN:GOLD;
    if(mode.rings.length>=T.ringCap)mode.rings.shift();
    mode.rings.push({x:b.tx,y:b.ty,ch:b.ch,age:0,c});
    burst(b.tx,b.ty,F.typing,c);
    if((mode.errorUntil||0)<time&&(time-(mode.lastPop??-1))>=T.popGap){
      mode.lastPop=time;effect('starpop',b.order);
    }
  }
}
const accuracy=()=>mode.hits/Math.max(1,mode.hits+mode.misses);
function updateTyping(dt){
  if(time>=T.seconds){
    const acc=accuracy(),bonus=acc>=T.excellent?T.high:acc>=T.good?T.low:0;
    save.stats.typingBestAccuracy=Math.max(save.stats.typingBestAccuracy,acc);
    const reward21=miniCoins21('typing21',acc>=T.excellent?pay21.typing[1]:acc>=T.good?pay21.typing[0]:0);
    if(!run.training){energy(bonus,true);savePower29()}
    persist();
    if(run.training){
      run.result='拼词挑战完成';run.typing={hits:mode.hits,misses:mode.misses,acc,done:mode.done};
      enter('GAMEOVER');return;
    }
    enter('RUN');notify('拼词正确率 '+pct(acc)+'   +'+bonus+' 能量'+(reward21?'   +'+reward21+' 金币':''));if(bonus)effect('right');return;
  }
  updateStarShots(dt);
  if(mode.wait){mode.wait=Math.max(0,mode.wait-dt);if(!mode.wait)nextSpelling();return}
  const v=Math.min(T.baseSpeed+T.accel*Math.floor(time/T.every),(typingBase()-typingTop())/2.6);
  for(const l of letters){
    l.y+=v*dt;
    if(l.y<typingBase()-22)continue;
    if(l.char===mode.spell[mode.index].toUpperCase()){
      mode.misses++;mode.wordMiss++;shake=.15;flash=F.flash;effect('skip');
      if(navigator.vibrate&&save.settings.sound&&save.settings.effects)navigator.vibrate(25);
      letters.length=0;fillWave();return;
    }
    l.y=typingTop();
  }
}
// 星光炮与角色共享底座。炮身使用局部坐标，红色反馈只在按错时短暂出现。
function drawStarCannon(){
  const {x,y,s}=typingOrigin(),base=typingBase(),kick=(mode.kick||0)/T.kickTime;
  const ink='#090f2c',accent=mode.errorUntil>time?PINK:CYAN;
  g.save();g.translate(x,y);g.scale(s,s);
  g.lineJoin='round';g.lineCap='round';
  ellipse(0,32,80,10,'#04051fd8');
  for(const d of [-1,1]){
    g.save();g.scale(d,1);
    poly([15,1,48,8,65,25,56,33,11,32],vert(0,34,'#a2b8ff','#4856b5','#162154'),ink,3.5);
    line([24,26,58,26,50,18],accent,2);
    circle(38,19,12,ink,'#92acf7',2);
    circle(38,19,7,'#304478',accent,2);starPin(38,19,5,GOLD);
    g.restore();
  }
  // 驾驶员位于炮口活动范围之外。
  actor(avatar(),-85,28,78,true,0,false,-.1);
  g.save();g.rotate(mode.aim||0);
  g.translate(0,kick*8);
  const plating=gradient(-18,0,18,0,['#4b66ad','#defaff','#fbffff','#7195e3','#304789']);
  box(-17,-64,34,67,plating,ink,7,3.2);
  box(-12,-51,24,38,'#111a4e','#4868b3',4,1.6);
  for(let k=0;k<3;k++){
    const v=-42+k*9;
    line([-7,v,0,v-4,7,v],k===2?GOLD:accent,3.5);
  }
  box(-23,-71,46,20,plating,ink,5,3);
  box(-24,-70,48,9,ink,accent,4,2);
  rect(-15,-67,30,3,WHITE);
  if(kick>0){
    g.save();g.translate(0,-72);g.scale(.53+kick*.47,.48+kick*.62);
    g.globalAlpha*=Math.sqrt(kick);
    if(save.settings.flash)haze(0,0,60,'#67faff96');
    poly([-13,0,-29,-24,-10,-17,0,-57,10,-17,29,-24,13,0],accent);
    poly([-9,0,-16,-14,-5,-10,0,-38,6,-10,16,-14,9,0],WHITE);
    for(const d of [-1,1])line([d*21,-9,d*37,-25],GOLD,2.6);
    g.restore();
  }
  g.restore();
  box(-27,-10,54,36,vert(-11,38,'#7898ee','#304aac','#1a205a'),ink,8,3);
  circle(0,3,21,plating,ink,3);circle(0,3,16,'#132052',accent,2.5);
  starPin(0,3,12,GOLD,'#fff2b8');g.restore();
}
function drawStarShots(){
  g.save();
  for(const b of bullets){
    const c=b.order%2?CYAN:GOLD,dist=Math.hypot(b.x-b.ox,b.y-b.oy);
    g.save();g.translate(b.x,b.y);g.rotate(b.angle);
    const len=clamp(dist,14,90);
    poly([-9,1,0,len,9,1],vert(0,len,c,col(c,.46),col(c,0)));
    line([0,0,0,len*.71],vert(0,len,WHITE,col(c,0)),3);
    if(save.settings.flash)haze(0,0,26,col(c,.62));
    starPin(0,0,12,WHITE,c);
    g.restore();
  }
  for(const r of mode.rings||[]){
    const t=r.age/T.ringTime,k=1-(1-t)**3,d=10+42*k;
    g.save();g.translate(r.x,r.y);g.globalAlpha*=1-t;
    if(save.settings.flash)haze(0,0,d*1.33,col(r.c,.34));
    for(let i=0;i<8;i++){
      const a=i*TAU/8+t*.46;
      g.beginPath();g.arc(0,0,d,a,a+.58);g.lineWidth=1+3*(1-t);g.strokeStyle=r.c;g.stroke();
      const ex=Math.cos(a+.23),ey=Math.sin(a+.23);
      line([ex*(d+4),ey*(d+4),ex*(d+17),ey*(d+17)],i%2?WHITE:r.c,2.6*(1-t));
    }
    circle(0,0,d*.66,null,WHITE,1.3);
    if(t<.53){g.globalAlpha*=1-t/.53;starPin(0,0,13+20*k,WHITE,r.c)}
    g.restore();
  }
  g.restore();
}
const localSpeech=window.speechSynthesis;
let speaking=null,chosenVoice=null,voiceOptions=[];
function findVoice(){
  try{
    const voices=localSpeech?.getVoices().filter(v=>v.localService&&/^en([_-]|$)/i.test(v.lang))||[];
    const rank=v=>(/^en[-_]US$/i.test(v.lang)?8:0)+(/enhanced|natural|premium/i.test(v.name)?4:0)+Number(v.default)
      ;
    voiceOptions=voices.sort((a,b)=>rank(b)-rank(a));
    chosenVoice=voiceOptions.find(v=>v.name===save.settings.voiceName)||voiceOptions[0]||null;
  }catch{chosenVoice=null;voiceOptions=[]}
}
findVoice();localSpeech?.addEventListener?.('voiceschanged',findVoice);
function stopWord(){
  const job=speaking;if(!job)return;
  speaking=null;
  if(job.manual&&!save.settings.sound)afterSample29();
  if(job.utterance)try{localSpeech.cancel()}catch{}
  if(job.node){try{job.node.stop();job.node.disconnect()}catch{}}
  if(mixer)updateMix();
}
function finishWord(job){
  if(job!==speaking)return;
  if(job.started&&!job.word.call&&!job.repeated&&save.settings.repeatWord&&!document.hidden&&
     (gameState==='RUN'||gameState==='REVIEW'||mode.voiceDialog)){
    job.node?.disconnect();job.node=null;job.utterance=null;job.started=false;
    job.repeated=true;job.route='repeat';job.at=performance.now();
    return;
  }
  speaking=null;job.node?.disconnect();
  if(job.manual&&!save.settings.sound)afterSample29();
  // 只衔接本张新词卡的自动朗读。手动点读、跳过和切换状态都会使旧任务失效。
  if(job.card29&&job.kind25!=='example'){
    readPreview29(job.card29,'example');
    if(speaking)return;
  }
  // 连击口号紧随英语单词，期间保持压低伴奏，避免在两个音节间突然抬高音量。
  if(!job.next||!save.settings.calls||document.hidden)updateMix();
  if(job.next&&save.settings.calls&&!document.hidden)cheerWord({word:job.next,call:true,afterWord:true});
}
// 真人模式从不调用系统语音。系统英语或补全合成只在玩家主动选中时使用。
const voicePack = index255(data255('voicePack',385854,79713,3327138551),false,0,0);
// 扩展词库复用既有多音词的分义音轨，使跑酷播报、听音题和词卡默认点读一致。
for(const w of extraWords26){
  const key=heteronyms25[w.word]?.[0]?.[4];
  if(key&&variantPack25[key])voicePack[w.id]=variantPack25[key];
}
// 口号保持原始 16 位采样。每段第一次使用时才读取，播放缓存沿用 callCache。
const calls8=Object.create(null);
for(const [key,meta] of Object.entries({"Go!":[0,20384,37144,3954141973],"Power up!":[1,25588,44030,61975598],"Level up!":[2,25517,44694,1232032145],"Objective achieved!":[3,47160,74142,854344336],"Congratulations!":[4,54927,79400,3568341514],"Mission completed!":[5,44002,66364,2921848543]})){
  Object.defineProperty(calls8,key,{enumerable:true,get(){return readCall256(...meta)}});
}
function readCall256(index,packed,size,check){
  const src=app29.table('call256_'+index),raw=new Uint8Array(size);
  if(src.length!==packed)throw Error('口号资源不完整');
  let bits=0,buf=0,pos=0,p=0,r=0,q=0,order=0,k=0,a=1,b=0;
  function fail(){throw Error('口号录音不完整，请重新拷贝游戏')}
  function take(n){
    while(bits<n){
      if(pos>=packed)fail();
      buf|=src[pos++]<<bits;bits+=8;
    }
    const x=buf&((1<<n)-1);
    bits-=n;buf>>>=n;
    return x;
  }
  for(let i=0;i<size;i+=2){
    if(!(i&255)){
      const mode=take(6);k=mode&15;order=mode>>>4;
    }
    let u=0;
    while(!take(1))if(++u>65535)fail();
    u=u*(1<<k)+take(k);
    if(u>65535)fail();
    const delta=(u>>>1)^-(u&1);
    const pred=order===0?0:order===1?p:order===2?2*p-q:3*(p-q)+r;
    r=q;q=p;p=(pred+delta)<<16>>16;
    raw[i]=p;raw[i+1]=p>>8;
    a+=raw[i];b+=a;a+=raw[i+1];b+=a;
    if(!(i&4095)){a%=65521;b%=65521}
  }
  if(buf||pos!==packed||b%65521*65536+a%65521!==check)fail();
  let s='';
  for(let i=0;i<size;i+=4096)s+=String.fromCharCode(...raw.subarray(i,i+4096));
  return btoa(s);
}

const wordClipId=w=>w&&!w.call?bySpelling.get(w.word.toLowerCase()):0;
const clips=new Map(),callCache=new Map(),brokenClips=new Set();
// 网络中断、浏览器回收离线缓存可以恢复，不能把暂时没有的音频永久记成损坏。
const retryAudio29=new Map();
window.addEventListener('online',()=>retryAudio29.clear());
const voiceStatus={source:'',word:''};
function recorded8(id){return !!id&&('MWYEJ'.includes(voicePack[id]?.[0]||'-'))}
let voiceTotals27;
function voiceCaption27(human){
  if(!voiceTotals27){
    let live=0,synth=0;
    for(const w of library26)if(voicePack[w.id]){if(recorded8(w.id))live++;else synth++}
    voiceTotals27={live,synth};
  }
  const {live,synth}=voiceTotals27;
  return fmt(live)+' 个真人读音  ·  '+(human?'其余词仅提示音':fmt(synth)+' 个合成读音');
}
function eligibleClip(id,manual=false){
  return !!voicePack[id]&&!brokenClips.has(id)&&(manual||recorded8(id)||save.settings.narrator!=='human');
}
function sourceName(w){
  const id=wordClipId(w);
  if(save.settings.narrator==='device'&&chosenVoice)return '本机英语';
  if(brokenClips.has(id))return '录音无法解码';
  if(!eligibleClip(id))return '暂无真人录音';
  return recorded8(id)?'真人录音':'离线合成';
}
// 六句男声取自录音原声。直接解包单声道 PCM，避免浏览器语音服务或格式支持影响口号。
function callBuffer8(key){
  if(callCache.has(key))return callCache.get(key);
  if(!Object.hasOwn(calls8,key))return null;
  const raw=atob(calls8[key]),buffer=audio.createBuffer(1,raw.length/2,CONFIG.narrator.callRate);
  const a=buffer.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=((raw.charCodeAt(i*2)|raw.charCodeAt(i*2+1)<<8)<<16>>16)/32768;
  callCache.set(key,buffer);return buffer;
}
function prepareSpeech(){
  if(!audio||!save.settings.voice||!save.settings.sound||document.hidden)return;
  const w=gameState==='RUN'&&!walls[0]?.resolved?walls[0]?.w:
    gameState==='REVIEW'?sprint.cards[mode.index]:
    gameState==='QUIZ'&&!mode.wait?mode.question?.w:gameState==='TYPING'&&!mode.wait?mode.word:null;
  if(!w)return;
  const id=wordClipId(w);
  if(eligibleClip(id))clipFor(id);
  if(gameState==='RUN'&&save.settings.calls){
    const next=EV.find(e=>e.at===run.combo+1);
    if(next)callBuffer8(next.call);
  }
}
function markSource(job,name){
  if(job.word.call)return;
  voiceStatus.word=job.word.word;voiceStatus.source=name;
}
function noSpeech8(job){
  if(job!==speaking)return;
  if(job.manual)notify('当前读音无法播放');
  markSource(job,sourceName(job.word));
  if(gameState==='RUN'&&walls[0]?.hear20&&walls[0].w===job.word)walls[0].hear20=false;
  if(gameState==='QUIZ'&&mode.question?.audio&&!mode.wait&&mode.question.w===job.word){
    mode.question.audio=false;mode.textOnly=true;
    mode.question.prompt=mode.question.en?job.word.word:job.word.meaning;
  }
  finishWord(job);
}
function startBuffer8(job,buffer){
  if(job!==speaking||!buffer)return;
  const src=job.node=audio.createBufferSource();
  src.buffer=buffer;src.connect(mixer.spoken);
  src.onended=()=>finishWord(job);
  src.start(Math.max(audio.currentTime+.009,job.when));
  job.started=true;job.at=performance.now();
}
function playClip(job,id){
  if(speaking!==job)return;
  job.route='clip';job.at=performance.now();
  if(!eligibleClip(id,job.manual&&(gameState==='REVIEW'||gameState==='RUN'&&walls[0]?.preview>0)))return unavailable29(job,id);
  clipFor(id).then(item=>{
    if(speaking!==job||job.route!=='clip')return;
    if(!item)return unavailable29(job,id);
    try{
      const buffer=save.settings.voiceSlow?(item.slow??=stretchWord(item.buffer)):item.buffer;
      markSource(job,recorded8(id)?'真人录音':'离线合成');
      startBuffer8(job,buffer);
    }catch{brokenClips.add(id);noSpeech8(job)}
  });
}
function unavailable29(job,id){
  // 保留「只听真人」设置。多音词必须读指定的词义，不能把读音交给引擎猜测。
  if(job===speaking&&save.settings.narrator!=='human'&&save.settings.narrator!=='device'&&
     !readings25(job.word)&&hasLocal25()&&(brokenClips.has(id)||retryAudio29.has(id))){
    markSource(job,'本机英语');
    return lineDevice25(job,job.word.word);
  }
  noSpeech8(job);
}
function deviceFallback8(job){
  if(speaking!==job||job.route!=='device')return;
  job.utterance=null;job.started=false;
  try{localSpeech.cancel()}catch{}
  playClip(job,wordClipId(job.word));
}
function speakDevice(job){
  if(job!==speaking||job.word.call||save.settings.narrator!=='device')return;
  job.route='device';job.at=performance.now();
  findVoice();
  if(!chosenVoice||!window.SpeechSynthesisUtterance)return deviceFallback8(job);
  try{
    const utt=job.utterance=new SpeechSynthesisUtterance(job.word.word);
    utt.voice=chosenVoice;utt.lang=chosenVoice.lang;utt.pitch=1;
    utt.rate=A.voiceRate*(save.settings.voiceSlow?A.slowFactor:1);utt.volume=job.volume;
    utt.onstart=()=>{if(job===speaking&&job.utterance===utt){job.started=true;job.at=performance.now();markSource(job,'本机英语')}};
    utt.onend=()=>{if(job===speaking&&job.utterance===utt){if(job.started)finishWord(job);else deviceFallback8(job)}};
    utt.onerror=()=>{if(job===speaking&&job.utterance===utt)deviceFallback8(job)};
    localSpeech.speak(utt);
  }catch{deviceFallback8(job)}
}
function cheerWord(w,manual=false,card29=null){
  stopWord();
  if(!audio||!mixer||document.hidden||(!manual&&(!save.settings.sound||!save.settings.voice)))return;
  // 手动点读只播放本次单词，不打开背景音乐或改写玩家的静音偏好。
  const volume=(save.settings.voice||A.voice)/100;
  if(manual&&gameState==='REVIEW')mode.reviewPlayed=true;
  const onHit=gameState==='RUN'||gameState==='TYPING'||(gameState==='QUIZ'&&mode.wait);
  const job=speaking={word:w,manual,volume,card29,repeated:!!card29,started:false,at:performance.now(),when:audio.currentTime+(onHit?A.hitSpace:.04)};
  updateMix();
  if(w.call){
    job.route='call';job.when=audio.currentTime+(w.afterWord?CONFIG.narrator.callGap:.045);
    const buffer=callBuffer8(w.word);
    if(!buffer)return finishWord(job);
    return startBuffer8(job,buffer);
  }
  if(save.settings.narrator==='device')return speakDevice(job);
  playClip(job,wordClipId(w));
}
function voiceTick(){
  const job=speaking;if(!job)return;
  const since=performance.now()-job.at;if(job.limit25){if(since>job.limit25)stopWord();return}
  if(job.route==='repeat'){
    if(since>=CONFIG.narrator.repeatGap*1000){
      job.when=audio.currentTime+.01;
      if(save.settings.narrator==='device')speakDevice(job);else playClip(job,wordClipId(job.word));
    }
    return;
  }
  if(job.route==='device'&&since>(job.started?A.voiceLimitMs:A.voiceWait))return deviceFallback8(job);
  if(!job.started&&since>(app29&&job.route==='clip'?CONFIG.launch29.waitForClip:A.voiceWait))return noSpeech8(job);
  if(since>A.voiceLimitMs)stopWord();
}
// 只保留最近数个解码结果，复用正在解码的请求，避免重复点按造成堆积。
function clipFor(id){
  const raw=media25(id);if(!audio||!raw||brokenClips.has(id))return Promise.resolve(null);
  if(clips.has(id))return clips.get(id);
  if(retryAudio29.has(id)){
    if(retryAudio29.get(id)>performance.now()&&!app29?.cached(raw[1]))return Promise.resolve(null);
    retryAudio29.delete(id);
  }
  const pending=(async()=>{
    try{
      const bytes=app29?audioBytes255(raw,await app29.sample(raw)):audioBytes255(raw);
      const buffer=await decodeVoice29(bytes);
      if(!buffer?.length)throw Error('无法解码');
      return {buffer,slow:null};
    }catch(e){
      if(e?.temporary29){
        for(const [key,until] of retryAudio29)if(until<=performance.now())retryAudio29.delete(key);
        retryAudio29.set(id,performance.now()+CONFIG.launch29.retryMs);
      }else brokenClips.add(id);
      return null;
    }
  })();
  if(clips.size>=A.cacheWords)clips.delete(clips.keys().next().value);
  pending.then(v=>{if(!v&&clips.get(id)===pending)clips.delete(id)});
  clips.set(id,pending);return pending;
}
// Ogg 原生解码优先。若某设备只支持 WebM，改用同一批 Opus 帧，绝不二次压缩。
// 部分浏览器能解码 WebM/Opus 却不支持 Ogg。仅对已校验的内置短录音换容器，
// 不重采样、不重新压缩。每个 Opus 包的内容完整保留，头尾裁剪按 48 kHz 计算。
function remuxOpus29(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),blocks=[];
  const fail=()=>{throw Error('内置录音封装异常')};
  // EBML 元素的 ID、长度与整数均为大端。此处只需覆盖数秒长的单音轨。
  function uint(n,k=0){
    const a=[];
    do{a.unshift(n&255);n=Math.floor(n/256)}while(n||a.length<k);
    return a;
  }
  function float(n){const a=new Uint8Array(8);new DataView(a.buffer).setFloat64(0,n);return a}
  function el(id,...items){
    const size=items.reduce((n,v)=>n+v.length,0),k=size<127?1:size<16383?2:3;
    if(size>=2097151)fail();
    const key=uint(id),out=new Uint8Array(key.length+k+size);
    out.set(key);out.set(uint(2**(7*k)+size,k),key.length);
    let j=key.length+k;
    for(const value of items){out.set(value,j);j+=value.length}
    return out;
  }
  const text=s=>Array.from(s,c=>c.charCodeAt(0));
  let page=0,p=0,head,skip,origin=0,samples=0,padding=0,ended=false;
  while(p<bytes.length){
    if(ended||p+27>bytes.length||view.getUint32(p)!==0x4f676753||bytes[p+4]||
       (bytes[p+5]&1)||view.getUint32(p+18,true)!==page||view.getUint32(p+10,true))fail();
    const count=bytes[p+26],granule=view.getUint32(p+6,true);
    let start=p+27+count;
    ended=!!(bytes[p+5]&4);
    if(!count||start>bytes.length)fail();
    for(let j=0;j<count;j++){
      const n=bytes[p+27+j],packet=bytes.subarray(start,start+n);
      // 内置素材每个包都小于 255 字节，不存在跨页续包。
      if(!n||n===255||packet.length!==n)fail();
      if(!page){
        if(count!==1||n!==19||String.fromCharCode(...packet.subarray(0,8))!=='OpusHead'||
           packet[9]!==1||packet[18]!==0)fail();
        head=packet;skip=view.getUint16(start+10,true);
      }else if(page>1){
        const toc=packet[0],c=toc&3,k=(toc>>3)&3;
        const frame=toc&128?120<<k:(toc&96)===96?(toc&8?960:480):k===3?2880:480<<k;
        // 时间刻度取 0.5 ms，准确表达预跳过的 312 样本（6.5 ms），避免舍掉 24 个样本。
        const len=frame*(c===0?1:c===3?packet[1]&63:2),tick=samples/24;
        if(!len||len>5760||!Number.isInteger(tick)||tick>32767)fail();
        samples+=len;
        if(ended&&j===count-1){
          // 多页 Ogg 可能从非零时间戳开始，扣除起始偏移后再计算末包补齐。
          padding=Math.max(0,samples+origin-granule);
          if(padding>len)fail();
        }
        const mark=[0x81,tick>>8,tick&255,padding?0:128];
        blocks.push(padding?
          el(0xa0,el(0xa1,mark,packet),el(0x75a2,uint(Math.round(padding*1e9/48000),4))):
          el(0xa3,mark,packet));
      }
      start+=n;
    }
    if(page===2&&!ended)origin=Math.max(0,granule-samples);
    p=start;page++;
  }
  if(!ended||!head||!blocks.length||samples-padding<=skip)fail();
  const ebml=el(0x1a45dfa3,el(0x4286,[1]),el(0x42f7,[1]),el(0x42f2,[4]),el(0x42f3,[8]),
    el(0x4282,text('webm')),el(0x4287,[4]),el(0x4285,[2]));
  const info=el(0x1549a966,el(0x2ad7b1,uint(500000)),el(0x4489,float((samples-padding)/24)),
    el(0x4d80,text('VR')),el(0x5741,text('VR')));
  const tracks=el(0x1654ae6b,el(0xae,el(0xd7,[1]),el(0x73c5,[1]),el(0x83,[2]),el(0x9c,[0]),
    el(0x86,text('A_OPUS')),el(0x63a2,head),el(0x56aa,uint(Math.round(skip*1e9/48000))),
    el(0x56bb,uint(80000000)),el(0xe1,el(0xb5,float(48000)),el(0x9f,[head[9]]))));
  const segment=el(0x18538067,info,tracks,el(0x1f43b675,el(0xe7,[0]),...blocks));
  const out=new Uint8Array(ebml.length+segment.length);
  out.set(ebml);out.set(segment,ebml.length);
  return out;
}

let prefersWebm29=false;
async function decodeVoice29(bytes){
  const alternate=()=>audio.decodeAudioData(remuxOpus29(bytes).buffer);
  if(prefersWebm29){
    try{return await alternate()}catch{return audio.decodeAudioData(bytes.buffer)}
  }
  try{return await audio.decodeAudioData(bytes.slice().buffer)}
  catch{const buffer=await alternate();prefersWebm29=true;return buffer}
}
// 按波形相关性选取重叠片段，拉长音节时保留原声的音高。仅在选了慢速时处理。
function stretchWord(input){
  const fs=input.sampleRate,a=input.getChannelData(0),hop=Math.round(fs*.022),scan=Math.round(fs*.008);
  const n=Math.ceil(a.length/A.slowFactor),out=audio.createBuffer(1,n,fs),b=out.getChannelData(0);
  b.set(a.subarray(0,hop*2));
  for(let d=hop;d<n;d+=hop){
    const expected=Math.round(d*A.slowFactor),remain=n-d;
    let best=expected,max=-Infinity;
    if(remain<=hop*2)best=Math.max(0,a.length-remain);
    else for(let x=Math.max(0,expected-scan);x<=Math.min(a.length-hop,expected+scan);x+=3){
      let xy=0,xx=1e-8;
      for(let j=0;j<hop;j+=9){const v=a[x+j];xy+=b[d+j]*v;xx+=v*v}
      const score=xy/Math.sqrt(xx)-.001*Math.abs(x-expected)/scan;
      if(score>max){max=score;best=x}
    }
    const len=Math.min(hop*2,remain,a.length-best);
    for(let j=0;j<len;j++){const mix=Math.min(1,j/hop);b[d+j]+=mix*(a[best+j]-b[d+j])}
    if(remain<=hop*2)break;
  }
  return out;
}

const EV=CONFIG.evolution;
const tierOf=n=>EV.reduce((i,e,k)=>n>=e.at?k:i,0);
const comboTier=()=>tierOf(run?.combo||0);
const baseTier22=()=>EV[comboTier()].legacy;
// ==================== ③-B 实时合成器、分轨混音与节拍器 ====================
// 全游戏共用一个音频上下文。音乐用音频时钟排程，不累计帧误差，也不启动第二个游戏循环。
let audio=null,mixer=null,song=null,noiseBuffer=null,voices=new Set(),audioError=false;
let checkAudio29=0,primeAudio29=true,session29=false;
const freq=note=>440*Math.pow(2,(note-69)/12);
function gainBus(parent,value=1){
  const node=audio.createGain();node.gain.value=value;node.connect(parent);return node;
}
function smoothParam(param,target,tau=.05){
  if(param._target===target)return;
  param._target=target;param.setTargetAtTime(target,audio.currentTime,tau);
}
function updateMix(){
  if(!mixer)return;
  const s=save.settings;
  const n=CONFIG.narrator,listen=gameState==='QUIZ'&&mode.question?.audio&&!mode.wait||gameState==='RUN'&&walls[0]?.hear20&&!walls[0].resolved;
  smoothParam(mixer.music.gain,s.sound?s.music/100*(speaking?(listen?n.listenDuck:A.duck):1):0,speaking?.012:n.release);
  smoothParam(mixer.effects.gain,s.sound?s.effects/100*(speaking?n.fxDuck:1):0,speaking?((listen||speaking.manual)?.012:.049):.065);
  smoothParam(mixer.spoken.gain,(speaking?.manual?speaking.volume:s.sound?s.voice/100:0)*n.voiceGain,.013);
}
// 支持独立媒体会话的浏览器走播放音量。只在打开声音、恢复或手动试听时请求会话。
function audioSession29(on){
  try{
    const session=navigator.audioSession;
    if(!session)return;
    if(on){
      if(session.type!=='playback')session.type='playback';
      session29=true;
    }else if(session29){
      if(session.type==='playback')session.type='auto';
      session29=false;
    }
  }catch{} // 不支持会话类别时仍使用普通 Web Audio。
}
function canWake29(){return !document.hidden&&(save.settings.sound||speaking?.manual)}
function resumeAudio29(ac){
  // Safari 可能让按下时的 Promise 一直等待。松手时必须能独立重试。
  try{Promise.resolve(ac.resume()).catch(()=>{})}catch{}
}
function primeOutput29(ac){
  try{
    const node=ac.createBufferSource();
    node.buffer=ac.createBuffer(1,CONFIG.mobile29.wakeFrames,ac.sampleRate);
    node.connect(ac.destination);node.onended=()=>node.disconnect();node.start(0);
  }catch{}
}
function testClock29(ac,retried=false){
  clearTimeout(checkAudio29);
  const previous=ac.currentTime;
  checkAudio29=setTimeout(()=>{
    checkAudio29=0;
    if(ac!==audio||!canWake29())return;
    if(ac.state==='running'&&ac.currentTime>previous){audioError=false;return}
    if(retried){audioUnavailable();return}
    // 少数设备切回前台时仍报告 running，但时钟实际停住。只尝试复位一次。
    if(ac.state==='running'||ac.state==='interrupted'){
      try{Promise.resolve(ac.suspend()).then(()=>{
        if(ac===audio&&canWake29())resumeAudio29(ac);
      }).catch(()=>{})}catch{}
    }else resumeAudio29(ac);
    testClock29(ac,true);
  },retried?CONFIG.mobile29.wakeRetry:CONFIG.mobile29.wakeCheck);
}
function audioIdle29(){
  clearTimeout(checkAudio29);checkAudio29=0;primeAudio29=true;
  audioSession29(false);
}
function afterSample29(){
  // 连续点读时，等下一条朗读任务登记后再决定是否释放会话。
  Promise.resolve().then(()=>{if(!save.settings.sound&&!speaking)audioIdle29()});
}
function discardAudio29(){
  const old=audio;
  stopAudio(true);audioIdle29();
  audio=mixer=noiseBuffer=null;voices.clear();bank20.clear();
  if(old&&old.state!=='closed')try{Promise.resolve(old.close()).catch(()=>{})}catch{}
}
function unlockAudio(manual=false){
  if(document.hidden||(!save.settings.sound&&!manual))return;
  try{
    if(audio?.state==='closed')discardAudio29();
    if(!audio||primeAudio29||manual||audioError)audioSession29(true);
    if(!audio){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)throw Error('Web Audio');
      audio=new AC();
      const ac=audio;
      ac.addEventListener?.('statechange',()=>{
        if(ac!==audio)return;
        if(ac.state==='running'){
          if(audioError&&canWake29())testClock29(ac);
        }else if(ac.state==='interrupted'||ac.state==='suspended')primeAudio29=true;
      });
      const master=audio.createDynamicsCompressor();
      master.threshold.value=-3;master.knee.value=3;master.ratio.value=3;
      master.attack.value=.005;master.release.value=.18;master.connect(audio.destination);
      const n=CONFIG.narrator,low=audio.createBiquadFilter(),presence=audio.createBiquadFilter();
      // 轻微清理低频轰鸣并突出辅音，不给单词加回声或变调。
      low.type='highpass';low.frequency.value=n.highpass;low.Q.value=.7;
      presence.type='peaking';presence.frequency.value=n.presenceHz;presence.Q.value=.82;presence.gain.value=n.presenceGain;
      low.connect(presence);presence.connect(master);
      mixer={master,music:gainBus(master,0),effects:gainBus(master,0),spoken:gainBus(low,0)};
      // 所有风声、鼓皮和碎片共享一份自制噪声。使用独立的随机序列，不影响出题。
      noiseBuffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
      const data=noiseBuffer.getChannelData(0),random=seedRandom(4817);
      for(let i=0;i<data.length;i++)data[i]=random()*2-1;
      updateMix();
    }
    const blocked=audio.state!=='running';
    if(blocked)resumeAudio29(audio);
    if(primeAudio29||blocked||audioError){
      primeOutput29(audio);primeAudio29=false;
      if(!checkAudio29)testClock29(audio);
    }
  }catch(e){if(audio&&!mixer)discardAudio29();audioUnavailable()}
}
function audioUnavailable(){
  if(!audioError){
    audioError=true;
    if(gameState==='RUN'&&walls[0]?.hear20)walls[0].hear20=false;
    if(gameState==='QUIZ'&&mode.question?.audio&&!mode.wait){
      const q=mode.question;q.audio=false;mode.textOnly=true;q.prompt=q.en?q.w.word:q.w.meaning;
    }
    notify(audio&&touchDevice?'声音中断，请点喇叭重试':'声音暂不可用，可继续游戏');
  }
}
function stopAudio(immediate=false,keepWord=false){
  if(!keepWord)stopWord();
  if(!audio)return;
  const now=audio.currentTime,end=now+(immediate?0:A.fade);
  if(song&&mode)mode.beat=Math.max(0,song.step-Math.round((song.next-now)/song.tick));
  for(const src of voices){
    if((src.retired&&!immediate)||(keepWord&&src.bus===mixer.effects))continue;
    src.retired=true;
    try{
      const p=src.env.gain;
      if(!immediate&&src.startAt<now){
        if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);
        else{const v=p.value;p.cancelScheduledValues(now);p.setValueAtTime(v,now)}
        p.linearRampToValueAtTime(0,end);
        src.stop(end+.005);
      }else{src.stop(now);src.disconnect()}
    }catch{}
  }
  song=null;
}
// 单声部包络。合成器、滤波器和声像节点都跟随音源回收，噪声也从同一入口混音。
const bank20=new Map();
// 谐波表只在首次发声时创建，复用音色，避免为每个泛音启动一个振荡器。
function timbre20(src,name){
  if(!A.waves20[name]||!audio.createPeriodicWave){src.type=A.waves20[name]?'sine':name;return}
  const a=A.waves20[name];
  if(!bank20.has(name))bank20.set(name,audio.createPeriodicWave(new Float32Array(a.length),Float32Array.from(a)));
  src.setPeriodicWave(bank20.get(name));
}
function voice(bus,t,hz,dur,vol,wave='sine',endHz=hz,attack=.005,pan=0,cut=0,tail=0){
  if(!mixer||!bus||!vol||voices.size>=A.voiceLimit)return;
  const noisy=wave==='noise',src=noisy?audio.createBufferSource():audio.createOscillator();
  if(noisy){src.buffer=noiseBuffer;src.loop=true}
  else{
    timbre20(src,wave);src.frequency.setValueAtTime(hz,t);
    if(endHz!==hz)src.frequency.exponentialRampToValueAtTime(endHz,t+dur);
  }
  const env=audio.createGain(),nodes=[src,env];
  let outlet=src;
  if(noisy||cut){
    const f=audio.createBiquadFilter();f.type=noisy?'bandpass':'lowpass';
    f.Q.value=noisy?(cut||.8):.45;f.frequency.setValueAtTime(noisy?hz:cut,t);
    if(noisy&&hz!==endHz)f.frequency.exponentialRampToValueAtTime(endHz,t+dur);
    outlet.connect(f);outlet=f;nodes.push(f);
  }
  if(pan&&audio.createStereoPanner){
    const p=audio.createStereoPanner();p.pan.value=clamp(pan,-1,1);
    outlet.connect(p);outlet=p;nodes.push(p);
  }
  const a=env.gain;
  a.setValueAtTime(.00001,t);a.linearRampToValueAtTime(vol,t+attack);
  if(tail)a.setValueAtTime(vol*.78,t+dur-tail);
  a.exponentialRampToValueAtTime(.00001,t+dur);
  outlet.connect(env);env.connect(bus);
  src.env=env;src.startAt=t;src.bus=bus;voices.add(src);
  src.onended=()=>{voices.delete(src);for(const n of nodes)n.disconnect()};
  src.start(t);src.stop(t+dur+.012);
  return src;
}
function effect(type,extra=false){
  if(type==='wrong'){
    stopWord();
    // 快速切题时撤销上题尚未结束的庆祝音，保留伴奏的节拍位置。
    if(audio&&mixer)for(const src of voices)if(!src.retired&&src.bus===mixer.effects){
      src.retired=true;
      try{src.stop(audio.currentTime);src.disconnect()}catch{}
    }
  }
  if(!mixer||!save.settings.sound||!save.settings.effects||document.hidden)return;
  const b=mixer.effects,now=audio.currentTime+.003;
  const play=(hz,len,vol,delay=0,wave='sine',to=hz,pan=0,attack=.004,cut=0)=>
    voice(b,now+delay,hz,len,A.volume*vol,wave,to,attack,pan,cut);
  const rush=(hz,to,len,vol,pan=0,delay=0,attack=.009)=>play(hz,len,vol,delay,'noise',to,pan,attack);
  const chime=(notes,gap,vol,delay=0)=>notes.forEach((n,i)=>{
    play(freq(n),.56,vol,delay+i*gap);play(freq(n+12),.23,vol*.21,delay+i*gap);
  });
  if(type==='letterPick'){
    const notes=CONFIG.letterRun.notes,n=notes[extra%notes.length];
    play(freq(n),.14,.44,0,'sine',freq(n));play(freq(n+12),.19,.16,.018,'bell');
  }else if(type==='letterHint'){
    play(412,.13,.32,0,'triangle',322);play(305,.16,.23,.082,'sine',278);
  }else if(type==='letterEnd'){
    chime([76,81,88],.065,.40,.079);
  }else if(type==='evolve'){
    const e=EV[+extra]||EV[0],notes=e.bells||CONFIG.sky22.notes;
    // 进化提示声快速收束，后面的单词录音由原播报队列单独处理。
    notes.forEach((n,i)=>play(freq(n),.28,.31,i*CONFIG.sky22.noteGap,e.timbre||'bell',freq(n),.39*(i/(notes.length-1)-.5)));
    rush(370,2450,.19,.24,0,0,.046);
    if(e.legacy>=4)play(117,.27,.3,0,'bass',58);
  }else if(type==='pet'){
    play(540,.113,.48,0,'flute',816,-.12);play(755,.153,.44,.101,'wood',1054,.12);
    play(1661,.32,.19,.156,'bell');
  }else if(type==='home'||type==='build'){
    const make=type==='build';
    // 盖屋的木锤与归巢的双音口哨，尾部各点亮一次星光。
    if(make){
      play(285,.19,.68,0,'wood',105,-.23);rush(2240,170,.09,.34,.24);
      play(380,.16,.5,.098,'wood',155,.15);
    }else play(590,.18,.48,0,'flute',922,-.14);
    (make?[69,73,76,81]:[76,81]).forEach((n,i)=>play(freq(n),.5,.57,.14+i*.072,'bell',freq(n),.16*(i-1)));
  }else if(type==='boss'||type==='break'||type==='bossHit'||type==='bossBreak'){
    const split=type==='break'||type==='bossBreak';
    if(type==='bossHit'||type==='bossBreak')A.win.forEach((f,i)=>play(f,A.note,.6,i*A.note));
    play(196,.44,.97,0,'bass',48);rush(split?5400:164,split?310:1760,.35,.49);
    (split?[69,76,81,85]:[50,57,62]).forEach((n,i)=>play(freq(n),split?.36:.49,.5,.045*i,split?'harp':'brass',freq(n),.27*(i-1),.01,1950));
  }else if(type==='perfect'||type==='great'){
    // 击中品质不同，第二声的和音与尾部亮度也不同，整段在播报前收住。
    const top=type==='perfect';
    A.win.forEach((f,i)=>play(f,A.note,.81,i*A.note));
    if(gameState==='RUN'&&mode.evo?.left>0)return;
    play(276,.14,.61,0,'wood',172);rush(3200,1250,.093,.17);
    play(660,.183,.38,.02,'keys',660,-.16);play(1760,.187,.26,.064,'bell',1760,.25);
    if(extra){play(A.chime,.17,.48,.062);play(2217,.18,.44,.098,'bell')}
  }else if(type==='wrong'){
    play(A.wrong,A.error,.83,0,'sawtooth',A.downTo,0,.005,840);
    play(209,.24,.72,0,'wood',91);rush(1470,190,.17,.32);
    play(145,.14,.28,.077,'triangle',65);
  }else if(type==='start'){
    rush(260,3100,.8,.69,0,0,.18);play(115,.46,.72,0,'triangle',398,0,.025);
    chime([57,64,69,76],.085,.66,.065);
  }else if(type==='step'){
    const form=EV[comboTier()],stage=form.legacy,engine=form.engine,sign=extra?1:-1;
    // 每次侧蹬只发一次冰刃声，间隔和左右声像跟随绘制相位。
    if(form.skate29){
      const beats=form.skate29.beats,n=Math.floor(run.phase/Math.PI);
      if(n%beats===0){rush(5300,1850,.32,.39,(n/beats%2?1:-1)*.48);play(1390,.095,.10,0,'sine',1940)}
      return;
    }
    if(form.ride22&&!engine){
      if(extra){
        if(form.ride22==='soda')play(659,.12,.15,0,'sine',988,.23);
        else rush(form.ride22==='whale'?510:1740,430,.24,.17,-.32,0,.04);
      }
      return;
    }
    if(stage===6){
      if(extra){rush(480,2100,.24,.24,-.5,0,.05);rush(1650,300,.29,.25,.55,.065,.06)}
      return;
    }
    if(engine){
      const f=engine*(1+(mode.boost||0)*.36);
      play(f,.4,.32,0,stage===4?'sine':'triangle',f*1.14,sign*.2,.06,410);rush(350,1700,.18,.19);return;
    }
    if(stage===2){for(let k=0;k<3;k++)play(870,.037,.15,.04*k,'triangle',330,sign*.41);return}
    play(extra?142:126,.105,.47,0,'sine',61,sign*.12);
    rush(extra?1800:1470,440,.068,.21,sign*.25);play(670,.043,.057,.012,'triangle',380);
  }else if(type==='boost')rush(260,2200,.25,.38,0,0,.025);
  else if(type==='drift')rush(440,3100,.26,.51,extra*.65,0,.06);
  else if(type==='lock'){play(697,.084,.53,0,'sine',906);play(1397,.11,.28,.045)}
  else if(type==='wall'){rush(240,1160,.67,.33,0,0,.32);play(138,.6,.19,0,'sine',233,0,.28)}
  else if(type==='master')chime([81,85,88,93],.088,.7,.27);
  else if(type==='heart')chime([62,66,69,74],.1,.79);
  else if(type==='skip'){play(540,.15,.39,0,'triangle',311);rush(1150,280,.16,.22)}
  else if(type==='hit'){play(980,.086,.63,0,'sine',1450);rush(4400,1900,.079,.21)}
  else if(type==='finish')chime(extra?[57,64,69,73,76,81]:[69,64,61,57],.13,.7,.12);
  else{play(420,.082,.44,0,'wood',735);play(990,.104,.16,.037,'bell')}
}
// 场景配器按固定小节运行，连击只切换声部，不重启节拍器。预演与实战使用同一份谱面。
function scoreTier13(){
  return gameState==='RUN'?baseTier22():gameState==='TYPING'?3:gameState==='MENU'&&mode.show?EV[mode.show.tier].legacy:0;
}
function chord13(p,bar){return p.chords[bar%p.chords.length]}
function startSong(id,decor){
  const ch=gameState==='RUN'?route():-1;
  const theme=A.themes20[ch]||A.themes20.find(a=>a.decor===decor)||A.themes20[0];
  const patch={...A.patches[theme.decor],...theme},boss=!!(gameState==='RUN'&&run?.stage?.boss);
  const racing=gameState==='RUN'||gameState==='MENU'&&!!mode.show;
  const bpm=racing?patch.bpm+(boss?4:0):mode.home20?86:A.bpm[gameState];
  song={id,decor:theme.decor,boss,patch,racing,next:audio.currentTime+.015,step:mode.beat||0,tick:60/bpm/4,
    pad:gainBus(mixer.music,0),rhythm:gainBus(mixer.music,0),air:gainBus(mixer.effects,0),
    stems:A.layerLevels.map(()=>gainBus(mixer.music,0))};
  if(racing){
    const wind=voice(song.air,audio.currentTime,patch.air,7200,.14,'noise',undefined,.22,0,.8,1);
    if(wind){wind.loop=true;song.wind=wind}
  }
}
function musicStep(s,k,timeAt){
  const p=s.patch,bar=Math.floor(k/16),step=k%16,lap=Math.floor(bar/8),u=s.tick;
  const notes=chord13(p,bar),tier=scoreTier13(),typing=gameState==='TYPING';
  const [hat,arp,lead,answer,tutti,fire]=s.stems;
  const t=timeAt+(step%2?u*p.swing:0);
  const ice=s.decor==='snow',dune=s.decor==='heat',orbit=s.decor==='stars',water=s.decor==='bubbles';
  const note=(bus,n,len,vol,wave='sine',pan=0,delay=0,cut=0,att=.006,sustain=0)=>
    voice(bus,t+delay*u,freq(n),len*u,vol,wave,undefined,att,pan,cut,sustain*len*u);
  const hiss=(bus,hz,len,vol,pan=0)=>voice(bus,t,hz,len,vol,'noise',hz*.68,.002,pan,.92);
  // 同一音符根据场景呈现玻璃琴、短拨弦、遥远回音、气泡及合成键盘的不同音色。
  const pluck=(bus,n,vol,pan)=>{
    if(ice){
      note(bus,n,6,vol,'sine',pan);
      note(bus,n+19,1.7,vol*.23,'sine',-pan);
      note(bus,n+12,4,vol*.16,'sine',-.6*pan,3);
    }else if(dune){
      voice(bus,t,freq(n)*1.012,u*2,vol,'triangle',freq(n),.003,pan,1850);
      note(bus,n+12,1.45,vol*.17,'sine',pan);
    }else if(orbit){
      note(bus,n,4.7,vol,'sine',pan);
      note(bus,n,4.2,vol*.32,'sine',-pan,3);
      note(bus,n+12,3,vol*.135,'sine',pan,6);
    }else if(water){
      voice(bus,t,freq(n)*.94,u*2.8,vol,'sine',freq(n)*1.035,.042,pan);
      note(bus,n,3.25,vol*.21,'sine',-pan,4);
    }else{
      note(bus,n,3.8,vol,'triangle',pan,0,p.cut);
      note(bus,n+12,1.7,vol*.14,'sine',pan);
    }
  };
  if(!step||!s.started){
    s.started=true;
    const span=16-step;
    for(let j=1;j<=4;j++){
      const hz=freq(notes[j]),pan=(j-2.5)*.39;
      voice(s.pad,t,hz,u*span+.38,.045,'soft',hz*1.001,.11,pan,p.cut,.38);
      if(!typing)voice(s.pad,t,hz*.997,u*span+.4,.017,'sine',hz*.999,.13,-pan,0,.4);
    }
    if(!s.racing&&!typing)note(s.pad,notes[0],span+1,.075,'sine',0,0,0,.1,.23);
  }
  const motif=p.motif[bar%2].find(v=>v[0]===step);
  if(!s.racing&&!typing){
    // 复习与默写取消节拍滴答，听力题只留持续和弦，重播时再压低。
    const study=gameState==='QUIZ'||gameState==='REVIEW';
    if(study){if(motif&&step===0&&bar%2===0&&!mode.question?.audio)pluck(s.pad,notes[motif[1]],.026,.18);return}
    const theme=mode.home20?[[0,2],[4,3],[6,4],[12,3]]:[[0,2],[6,3],[10,4]];
    const hit=theme.find(a=>a[0]===step);
    if(hit&&(bar%4!==3||step<7)){
      const n=notes[hit[1]]+(bar%2?0:12);
      note(s.pad,n,6,.078,mode.home20?'wood':'harp',-.17);
      if(step===6)note(s.pad,n+12,5,.023,'bell',.24,2);
    }
    return;
  }
  // 七个新形态各自的短动机贴着场景和弦播放，沿用总线的朗读避让和暂停淡出。
  if(s.racing&&!(step%4)){
    const form=EV[gameState==='MENU'?mode.show.tier:comboTier()];
    if(form.motif){
      const j=step/4,n=notes[form.motif[(j+(bar%2)*2)%4]];
      note(s.rhythm,n+(form.legacy<4?12:0),2.7,form.timbre==='brass'?.026:.047,form.timbre,j%2?.37:-.37,.15,2450,.012);
    }
  }
  if(p.kick.includes(step)||typing&&step%4===0){
    voice(s.rhythm,t,water?117:151,.24,ice?.23:.29,'sine',water?35:42,.003);
    hiss(s.rhythm,water?1040:1720,.026,.05);
  }
  if(p.snare.includes(step)){
    hiss(s.rhythm,water?1330:2130,ice?.23:.15,.13,-.13);
    if(!water)hiss(s.rhythm,dune?2590:3950,.1,.078,.17);
    voice(s.rhythm,t,dune?316:201,.14,.11,'triangle',dune?153:117);
  }
  if(p.bass.includes(step)){
    const n=notes[0]+(step===6?12:step>=14&&bar%2?7:0);
    note(s.rhythm,n,water?3.5:2.4,.168,water?'sine':'bass',0,0,520,.007,.7);
    note(s.rhythm,n+12,1.7,.046,'triangle',.06,0,585);
  }
  // 主旋律从第一圈便可听到。隔一圈让出两小节给低音，随后由另一种乐器接回。
  const line=p.line[bar%p.line.length].find(x=>x[0]===step);
  if(line&&tier<6&&!(lap%3===1&&bar%8<2)){
    const [,n,len]=line,tonal=p.tone==='flute'||p.tone==='brass';
    const inst=lap%3===2&&bar%8<4?'harp':p.tone;
    const volume=(typing?.063:tier>3?.08:.102)*(inst==='brass'?.86:1);
    note(s.rhythm,n,len+(tonal?.2:1.6),volume,inst,.115,0,inst==='brass'?2050:0,tonal?.02:.004,tonal?.33:0);
    if(len>=4&&tier<3)note(s.rhythm,n,3.6,volume*.22,'soft',-.4,len*.68);
    if(tier>=3){
      note(lead,n-12,len+.8,.065,'keys',-.22,0,1620,.01,.44);
      if(len>=4)note(lead,n,3,.033,'bell',-.47,len*.8);
    }
  }
  // 首领关额外加低鼓与断奏和弦，出题速度不参与音乐调度。
  if(s.boss){
    if(step===3||step===11||bar%4===3&&step>=13){
      voice(s.rhythm,t,step===3?181:156,.23,.156,'bass',step===3?82:72,.003,.1,650);
      hiss(s.rhythm,2700,.08,.052,-.18);
    }
    if(step===0||step===10)for(const j of [1,2,3])note(s.rhythm,notes[j],3.35,.043,'brass',.2*(j-2),0,1550,.018,.52);
  }
  if(step%4===2&&tier<1&&!water)hiss(s.rhythm,6850,.09,.042,step%8===2?.26:-.26);
  if(!tier)return;
  if(step%2===0||step>=13&&bar%4===3)hiss(hat,ice?9100:7300,step===14?.16:.063,step%4?.074:.04,step%4?-.37:.37);
  if(tier<2)return;
  if(!(step%2)){
    const n=notes[p.arp[(step/2+lap)%p.arp.length]];
    pluck(arp,n+(step===6||ice?12:0),tier>=5?.046:.07,Math.sin(k*.7)*.55);
  }

  if(tier<4)return;
  if(step===6||step===14||step===10&&bar%2){
    note(answer,notes[2]+12,2.8,.047,'triangle',-.48);
    note(answer,notes[3]+12,2.2,.04,'triangle',.48);
  }
  if(tier<5)return;
  if(step%8===0){
    for(const j of [1,3,4])note(tutti,notes[j],7.8,.039,'sawtooth',(j-2)*.24,0,1300,.084,.42);
    note(tutti,notes[0]+12,5,.083,'sine');
  }
  if(tier===6){
    // 凤凰的四小节主旋律接管原主奏，低八度铜管与高八度光点呼应。
    const fireLine=A.fireSong[bar%4].find(v=>v[0]===step);
    if(fireLine){
      const n=notes[fireLine[1]]+12,len=fireLine[2];
      note(fire,n,len*.95,.087,'triangle',.14,0,2350,.014,.38);
      note(fire,n-12,len,.053,'sawtooth',-.18,0,1260,.03,.4);
      if(len>=3)note(fire,n+12,2.5,.031,'sine',-.48,len*.44);
    }
    if(step===0&&!(bar%4))hiss(fire,5000,.48,.093,.28);
  }
}
function audioFrame(){
  voiceTick();prepareSpeech();
  if(gameState==='REVIEW'&&mode.reviewHeld)return;
  if(!mixer||!save.settings.sound||audioError||audio.state!=='running'||document.hidden||gameState==='PAUSED'||gameState==='GAMEOVER')return;
  const decor=scene().decor,id=gameState+'-'+decor+(gameState==='MENU'&&mode.show?'-tour':mode.home20?'-home':gameState==='RUN'?'-'+route()+'-'+Number(!!run?.stage?.boss):'');
  if(song&&song.id!==id)stopAudio(false,true);
  if(!song)startSong(id,decor);
  const s=song,now=audio.currentTime,q=walls[0],preview=q?.preview>0;
  const reading=q&&!q.resolved&&q.z<F.readDistance;
  const focus=preview?.34:reading?.58:q?.resolved&&q.age<.48?.52:1;
  const intensity=scoreTier13();
  smoothParam(s.pad.gain,gameState==='REVIEW'||gameState==='QUIZ'?.41:preview?.63:.92,.15);
  smoothParam(s.rhythm.gain,preview?0:focus,.08);
  smoothParam(s.air.gain,s.racing?focus*.39:.14,.16);
  s.stems.forEach((b,i)=>smoothParam(b.gain,!preview&&intensity>i?focus*A.layerLevels[i]:0,.1));
  if(s.next<now-.04){const missed=Math.ceil((now-s.next)/s.tick);s.step+=missed;s.next+=missed*s.tick}
  while(s.next<now+A.lookAhead){
    if(save.settings.music>0)musicStep(s,s.step,Math.max(now+.001,s.next));
    s.step++;s.next+=s.tick;
  }
}

function burst(x,y,n,color){
  for(let i=0;i<n&&particles.length<F.max;i++){
    const u=gameState==='RUN'?clamp(Math.min(W,H)/665,.62,1.22):.73;
    const dir=TAU*(i+Math.random()*.9)/n,force=u*rnd(165,525);
    particles.push({x,y,vx:Math.cos(dir)*force,vy:Math.sin(dir)*force*.81-142*u,life:rnd(F.life*.6,F.life),
      spin:rnd(-11,11),angle:rnd(0,6),size:u*rnd(3,10),streak:i%2===0,
      color:i%6===0?'#f0ffff':i%7===0&&gameState==='RUN'?scene().accent:color});
  }
}
function updateFX(dt){
  flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt);toastLeft=Math.max(0,toastLeft-dt);
  particles=particles.filter(p=>{
    p.vy+=F.gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;p.life-=dt;
    return p.life>0&&p.x>-15&&p.x<W+15&&p.y<H+15&&p.y>-15;
  });
}

// ==================== ④ Canvas 2D 图元、离屏场景与透视跑道 ====================
const TAU=Math.PI*2,CYAN='#40f6ff',WHITE='#f5faff',DIM='#b0bdda',PINK='#ff477e',GOOD='#55ffc1',GOLD='#ffda64';
const FONT='"Segoe UI","Microsoft YaHei UI","PingFang SC","Noto Sans CJK SC",sans-serif';
const NUM='Arial,"Microsoft YaHei",sans-serif';
const col=(c,a)=>c+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
function seedRandom(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function gradient(x,y,u,v,stops){const f=g.createLinearGradient(x,y,u,v);stops.forEach((c,i)=>f.addColorStop(i/(stops.length-1),c));return f}
const vert=(y,h,...c)=>gradient(0,y,0,y+h,c);
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function path(a){g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])}
function poly(a,c,s,l=1){path(a);g.closePath();if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}}
function line(a,c,l=1){path(a);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
function box(x,y,w,h,c,s=null,b=6,l=1){
  if((gameState!=='RUN'||b>=7)&&h>12&&w>14&&b>2)return round20(x,y,w,h,Math.min(b*1.55,h*.39),c,s,l);
  b=Math.min(b,w/3,h/3);
  poly([x+b,y,x+w,y,x+w,y+h-b,x+w-b,y+h,x,y+h,x,y+b],c,s,l);
}
function circle(x,y,r,c,s=null,l=1){g.beginPath();g.arc(x,y,r,0,TAU);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}}
function ellipse(x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill()}
function haze(x,y,r,c){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,f)}
function glow(c,n){g.shadowBlur=g===ctx?n*dpr:paintBudget13.ratio<.9?0:Math.min(n,7);g.shadowColor=c}
function unglow(){g.shadowBlur=0;g.shadowColor='transparent'}
function font(sz,weight=600,face=FONT){g.font=weight+' '+Math.max(1,sz)+'px '+face}
function label(t,x,y,size=16,c=WHITE,align='center',weight=650,max=Infinity,face=FONT){
  font(size,weight,face);if(max!==Infinity){const w=g.measureText(t).width;if(w>max)font(size*max/w,weight,face)}
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y);
}
function clipped(x,y,w,h,fn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore()}
function buffer(fn,scale=dpr){
  let old=g,cn=document.createElement('canvas');cn.width=Math.ceil(W*scale);cn.height=Math.ceil(H*scale);
  g=cn.getContext('2d');g.scale(scale,scale);fn();g=old;return cn;
}
function stamp(c){g.drawImage(c,0,0,W,H)}
// 背景使用确定种子绘制到离屏画布。密集窗格和天际线只在换场景或改尺寸时生成。
function stars(w,h,count,rnd){
  for(let i=0;i<count;i++){
    let x=rnd()*w,y=rnd()*h,s=.45+rnd()*1.4;
    rect(x,y,s,s,col(i%3?'#dfedff':'#78ceff',.18+rnd()*.8));
    if(i%17===0){rect(x-2,y,5,.65,'#96ceff');rect(x,y-2,.65,5,'#96ceff')}
  }
}
function sun(x,y,r,warm){
  haze(x,y,r*2.25,warm?'#ff955e95':'#ff398d95');
  g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
  const fill=vert(y-r,2*r,warm?'#fffad2':'#ffe697',warm?'#ffb13b':'#ff856b','#ff3b87','#ed159c');
  rect(x-r,y-r,2*r,r*.86,fill);
  for(let a=0;a<12;a++){
    const yy=y-r*.14+a*r*.097;rect(x-r,yy,r*2,r*(.09-.006*a),fill);
  }
  g.restore();
}
function city(w,h,vx,base,hero,rnd){
  const u=h/820,k=hero?1:.76;
  rect(0,0,w,h,vert(0,base,'#080b2b','#181654','#47319c','#aa45bf','#f65d9a'));
  stars(w,base,Math.floor(w*base/2250),rnd);
  haze(vx,base*.75,base*.83,'#fa399746');
  const radius=Math.min(h*(hero?.174:.101),w*.215);
  sun(vx,base-radius*1.03,radius,false);
  for(let i=0;i<65;i++){
    const x=rnd()*w,y=base*(.35+rnd()*.62),len=(18+rnd()*210)*u;
    poly([x,y,x+len,y,x+len*.65,y+rnd()*5*u,x-24*u,y+2*u],i%2?'#ff7eb72b':'#371d6f33');
  }
  for(let i=0;i<5;i++){
    const x=w*(.16+rnd()*.78),y=base*(.12+rnd()*.44);
    poly([x,y,x+u*85,y-u*30,x+u*6,y],gradient(x,y,x+u*80,y-u*30,['#aaffff','#40b7ff00']));
  }
  // 叠放远景楼群、塔楼、窗灯、屋顶和广告灯带
  function tower(x,y,b,bottom,layer,sign=0){
    const wide=layer>=2,side=b*.24,floor=Math.max(2,(wide?8:5)*u),light=pickSeed();
    function pickSeed(){return ['#3bcbff','#ff55aa','#806bff','#11ecff','#e33dff'][Math.floor(rnd()*5)]}
    const front=['#633499','#392576','#191a50','#0b1033','#080e28'][layer];
    rect(x,y,b,bottom-y,front);
    rect(x,y,side,bottom-y,['#8940ac','#533495','#2f2879','#222061','#151644'][layer]);
    rect(x,y,b,1.5*u,col(light,.72));
    let roof=y-(.1+rnd()*.25)*b;
    rect(x+b*.21,roof,b*.5,y-roof,front);
    if(rnd()<.65){
      const xx=x+b*.42,peak=roof-b*rnd()*1.6;
      rect(xx,peak,Math.max(1,u*1.7),roof-peak,front);
      rect(xx-1,peak-1,3*u,3*u,'#ff5284');rect(xx-1,peak+b*.38,3*u,b*.4,front);
    }
    const dx=Math.max(2,b/(wide?9:6)),cols=Math.max(1,Math.floor((b-side)/dx)-1);
    for(let yy=y+3*u;yy<bottom;yy+=floor){
      if(rnd()<.17&&wide){rect(x,yy,b,floor*.38,'#050a258c');continue}
      const lc=rnd()<.3?light:'#8494ff';
      for(let i=0;i<cols;i++)if(rnd()<.45){
        rect(x+side+dx*(i+.45),yy,dx*.58,floor*(wide?.46:.28),col(lc,.23+rnd()*.6));
      }
      if(rnd()<.6)rect(x+side*.12,yy,side*.6,floor*.27,col(light,.75));
    }
    if(wide){
      rect(x+b-2*u,y,1.5*u,(bottom-y)*.65,col(light,.62));
      if(rnd()<.55)for(let j=0;j<3;j++)rect(x-2*u,y+(j*5+9)*u,b+4*u,2*u,col(light,.85));
      if(rnd()<.56){rect(x+b*.26,y+2*u,.85*u,(bottom-y)*.87,light);rect(x+b*.3,y+5*u,1*u,(bottom-y)*.85,light)}
    }
    if(sign){
      const c=sign===1?'#ff40b1':'#16ebff',sw=Math.min(38*u,b*.5),sx=x+(sign===1?-.05:.6)*b,sy=y+u*33;
      glow(c,9);box(sx,sy,sw,sw*3.65,'#160d3d',c,2,2*u);unglow();
      const chars=sign===1?'霓虹城':'夜行線';
      for(let j=0;j<3;j++){glow(c,6);label(chars[j],sx+sw/2,sy+sw*(.69+j*1.1),sw*.74,'#fff2ff','center',800);unglow()}
    }
  }
  for(let layer=0;layer<4;layer++){
    let x=-25*u;
    while(x<w){
      let b=(14+rnd()*29)*(layer*.62+1)*u;
      const d=Math.abs(x+b/2-vx)/h;
      let hh=(20+14*layer+rnd()*64+(55+layer*78)*Math.min(1,d*2.9)*(.34+rnd()*.78))*u*k;
      if(d<.12+.065*layer)hh*=.23+d*1.8;
      if(layer>=2&&d<.092*layer){x+=b;continue}
      tower(x,base-hh,b,hero?base+24*u:h,layer);x+=b+rnd()*3*u;
    }
  }
  if(hero&&w>h){
    tower(vx-h*.42,base-h*.365,h*.068,base+12*u,3,2);
    tower(w-h*.106,base-h*.42,h*.093,base+12*u,4,1);
    tower(w-h*.029,base-h*.555,h*.09,base+12*u,4);
    // 架空线与远方高架桥
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(w-h*.25,base-h*.23+i*9*u);
      g.quadraticCurveTo(w-h*.12,base-h*.19+i*7*u,w+10,base-h*.39+i*13*u);
      g.strokeStyle='#090d2c';g.lineWidth=1.7*u;g.stroke();
    }
  }
  if(hero)rect(0,base-1,w,h-base+1,'#0c0b27');
  rect(0,base-h*.09,w,h*.11,vert(base-h*.09,h*.11,'#8a4dff00','#8041ed50'));
  haze(vx,base,h*.23,'#fe55af88');
}
// V23 记忆限定美术。均为可缩放画布几何，远景随已有场景缓存，微动画不创建粒子实体。
// V24 记忆限定。衣服、书包、王冠与载具均在角色局部坐标中绘制。
// 运动细节使用当前相位，所有小星和泡泡随绘随消，不在场景里新增实体。
function guardianIcon24(a,ink,on){
  const white=on?'#fffada':'#9aa5c0',base=on?'#773d99':'#3c4862';
  g.lineJoin=g.lineCap='round';
  shape('M0 -25 Q11 -17 22 -17 L21 -3 Q19 14 0 25 Q-19 14 -21 -3 L-22 -17 Q-11 -17 0 -25Z',vert(-25,50,base,ink,base),a,3.1);
  starPin(0,-9,10,a);
  for(const sign of [-1,1]){
    g.save();g.scale(sign,1);
    shape('M1 4 Q7 -1 15 -2 L14 8 Q8 8 1 14Z',white);
    line([1,17,8,12,13,11],a,1.7);
    g.restore();
  }
  circle(-2,-11,1.7,white);
}
function cleanCoat24(s){
  rect(-37,-21,74,43,vert(-16,37,'#10748b','#39d8ca','#118ba3'));
  for(const k of [-1,1]){
    g.save();g.scale(k,1);
    line([21,-16,20,3,25,17],s.accentColor,5);
    round20(14,-2,13,11,3,'#fcffcf','#337c90',1.6);
    circle(20,-1,2.4,'#ffb550');
    g.restore();
  }
  shape('M-12 -9 Q0 -5 12 -9 L14 12 Q0 16 -14 12Z',vert(-9,24,WHITE,'#c3f9f7'),'#267587',1.7);
  shape('M0 -8 C-2 -5 -7 0 -6 4 Q-4 11 2 9 Q10 7 5 -2Z',vert(-8,16,'#56e6ed','#2880e4'));
  glint7(-1,1,4,WHITE,.08);
}
// 奶油泡沫和小黄鸭发夹，贴近耳机以避开所有帽子。
function foam24(t,front){
  g.save();g.translate(39,-29);g.rotate(.32);
  const ink='#38456d';
  for(const [x,y,r] of [[-13,4,6],[-5,1,7],[4,1,6],[11,3,5],[-4,6,6]])
    circle(x,y,r,vert(y-r,2*r,WHITE,'#b5f7ff'),'#85d6ea',.9);
  g.translate(0,-7);g.rotate(.092*Math.sin(t*3.8));
  shape('M-10 -3 Q-11 -11 -4 -12 Q5 -13 3 -4 Q8 -1 13 -5 Q14 6 3 8 Q-9 9 -10 -3Z',vert(-13,21,'#fff6a6','#ffda41','#efa02d'),ink,1.8);
  poly([-9,-7,-15,-5,-10,-3],'#ff8440',ink,1.25);
  circle(-6,-8,1.5,ink);ellipse(2,2,4.2,2.6,'#fff69b');
  g.restore();
  if(!save.settings.flash)return;
  for(let j=0;j<4;j++){
    const f=(t*.4+j*.41)%1,sign=j%2?-1:1,x=sign*(61+Math.sin(f*3.14)*13),y=15-53*f-(front?7:0);
    const r=(j%3+4)*Math.sin(f*Math.PI);
    if(r<.3)continue;
    circle(x,y,r,'#87fbff46','#c9fcff',1.1);circle(x-r*.31,y-r*.34,r*.23,WHITE);
  }
}
function packStraps24(cy,k,t){
  g.save();g.translate(0,cy);g.scale(k,k);
  candyMirrors20(()=>{
    shape('M28 -17 Q35 -11 32 7',null,'#352063',8.8);
    shape('M28 -17 Q35 -11 32 7',null,'#ff9ecf',5.3);
    round20(27,-6,9,7,2,'#ffeb94','#99565e',1.3);
  });
  g.translate(32,4);g.rotate(.24*Math.sin(4*t));
  line([0,0,0,9],'#ffe49e',2);starPin(0,11,7,'#ffe168','#78366c');g.restore();
}
function littlePack24(x,y,k,t){
  const ink='#362064',lemon='#ffdd6d',cream='#fff4c3';
  g.save();g.translate(x,y);g.scale(k,k);
  g.lineCap=g.lineJoin='round';
  shape('M-11 -19 C-14 -36 14 -36 11 -19',null,ink,8);
  shape('M-11 -19 C-14 -36 14 -36 11 -19',null,'#ff8abc',4);
  candyMirrors20(()=>{
    g.translate(25,-5);g.rotate(.12*Math.sin(t*4.3));
    shape('M0 2 Q8 -11 24 -11 Q22 -4 14 0 Q21 -1 19 3 Q16 7 8 8 Q13 8 11 12 Q6 15 -2 11Z',vert(-12,26,WHITE,'#c2fbff','#91b7ff'),ink,2.4);
    line([3,4,13,-3],'#8bcbee',1.8);
  });
  round20(-31,-22,62,46,14,vert(-23,48,'#ffc6d5','#fa80b7','#8242b3'),ink,3);
  round20(-24,-16,48,35,10,vert(-17,38,'#935aca','#48358e','#675dfb'),ink,2);
  shape('M-29 -8 Q-29 -23 -18 -23 L18 -23 Q29 -23 29 -8 L13 -3 Q0 1 -13 -3Z',vert(-24,21,'#fff4cd','#ffb6ca','#f37cc1'),ink,2);
  shape('M-25 -9 Q0 2 25 -9',null,cream,1.65);
  for(const j of [-1,1]){
    circle(j*17,7,2.6,lemon);glint7(j*19,-13,4.5,WHITE,.2);
    line([j*21,16,j*14,19],cream,1.8);
  }
  g.rotate(.07*Math.sin(t*4.2));
  starPin(0,0,17,vert(-14,28,cream,lemon,'#ff933e'),ink);
  circle(-3.8,-1,1.45,ink);circle(3.8,-1,1.45,ink);
  shape('M-1.6 2 Q0 4 1.6 2',null,ink,1.35);
  glint7(-3,-8,3.3,WHITE,.3);g.restore();
}
function crownArt24(x,y,size,t){
  const ink='#532453',gold='#ffdc66',cream='#fff9cb';
  g.save();g.translate(x,y);g.scale(size/116,size/116);
  g.lineCap=g.lineJoin='round';
  const light=vert(-40,53,cream,'#ffde6e','#f19437','#ec672a');
  const jewel=vert(-24,27,WHITE,'#7efffd','#28aae5','#673cb6');
  candyMirrors20(()=>{
    shape('M10 0 Q24 -15 26 -31 Q37 -27 40 -8 L30 5Z',vert(-31,38,'#fbb5ff','#9b4ac3','#60298c'),ink,2.8);
    shape('M34 -5 Q39 -20 57 -22 Q56 -14 50 -10 Q56 -8 52 -4 Q47 1 37 1Z',vert(-22,24,cream,WHITE,'#ddc1ff'),ink,2.5);
    shape('M37 -4 Q45 -8 51 -16',null,gold,1.9);
  });
  shape('M-36 9 L-45 -25 L-26 -13 L-19 -30 L-9 -17 L0 -41 L9 -17 L19 -30 L26 -13 L45 -25 L36 9Z',light,ink,3);
  shape('M-36 1 Q0 -9 36 1 L38 11 Q0 3 -38 11Z',vert(-4,16,cream,gold,'#f19047'),ink,2.3);
  candyMirrors20(()=>{
    circle(44,-26,5.3,gold,ink,1.9);circle(43,-27,2,cream);
    circle(22,-7,5,'#ff5d97','#a63860',1.4);
    circle(21,-8,1.8,cream);
    for(let i=0;i<3;i++)circle(14+i*9,2+i,2.45,cream);
  });
  poly([0,-30,15,-11,0,7,-15,-11],gold,ink,2.7);
  poly([0,-25,11,-11,0,3,-11,-11],jewel,'#a95575',1.5);
  poly([0,-25,11,-11,0,-9],WHITE);
  glint7(-3,-10,6,cream,.21);
  starPin(0,-40,10,gold,ink);starPin(0,-40,5.4,cream);
  if(save.settings.flash)glint7(39,-21,5+3*Math.sin(t*4),WHITE,.18);
  g.restore();
}
// 按进化层级展开翅膀和藏书塔。书页始终留在角色背后，靠近单词墙时主动收起。
function bookTower24(swing){
  const ink='#332052',gold='#ffe294';
  round20(-18,-40,36,43,5,vert(-40,43,'#a373d5','#46318b','#2d1c60'),ink,3);
  for(let i=-1;i<=1;i++){
    const x=10*i;
    g.save();g.translate(x,0);
    shape('M-3 -16 L-3 -29 Q0 -36 3 -29 L3 -16Z',vert(-32,16,'#fffac8','#ffa960'));
    rect(-3,-12,6,8,i?'#f989bf':'#87e3ff');
    rect(-3,-10,6,1.6,gold);g.restore();
  }
  shape('M-19 -38 Q-16 -55 0 -62 Q16 -55 19 -38Z',vert(-62,25,'#ffabe6','#b34ad5','#6735af'),ink,2.6);
  shape('M-9 -39 Q-8 -53 0 -62 Q8 -53 9 -39',null,gold,1.8);
  for(const y of [-38,-14,0])line([-19,y,19,y],gold,3.1);
  starPin(0,-62,8.8,gold,ink);glint7(-3,-65,5+swing*1.5,WHITE,.24);
}
function bookWings24(e,phase,front){
  const q=walls[0],near=front||!q||q.resolved||q.preview?0:clamp(1-q.z/CONFIG.sky22.fold,0,1);
  const swing=save.settings.flash?Math.sin(phase*.42):0,ink='#332052',gold='#ffe391';
  g.save();g.translate(0,-13);g.scale(1-.32*near,1-.2*near);
  candyMirrors20(sign=>{
    g.rotate(.032*swing);
    shape('M0 1 Q43 -42 129 -44 L117 -5 Q57 -15 0 15Z',vert(-44,61,'#df79f4','#6b3aa4','#43297c'),ink,3.8);
    shape('M1 -2 Q42 -48 124 -53 L113 -13 Q54 -18 1 8Z',vert(-53,64,'#fffdeb','#ffe69f','#e99f60'),gold,2);
    shape('M4 0 Q45 -29 114 -20 M10 -8 Q42 -37 118 -28',null,'#d98564',2);
    g.save();g.translate(0,-6);g.rotate(-.046*swing);
    shape('M0 2 Q36 -51 118 -54 L109 -21 Q54 -25 0 2Z',vert(-54,56,'#fffef0','#ffde9d','#e797b0'),ink,2.3);
    shape('M5 -3 Q50 -42 107 -36',null,'#e19b70',1.8);g.restore();
    g.save();g.translate(89,-45+3*swing);g.rotate(.096);
    bookTower24(swing);g.restore();
    g.save();g.translate(99,-11);g.rotate(.13*swing);
    poly([-6,0,6,0,6,23,0,17,-6,23],'#f05587',ink,1.9);
    starPin(0,7,4,gold);g.restore();
    if(save.settings.flash){
      glint7(117,-70+6*swing,6.2+swing*2,WHITE,-.12);
      if(e.at>=20)glint7(61,-82+4*swing,6.1-swing*1.5,gold,.17);
    }
  });
  circle(0,1,11,ink,gold,2);starPin(0,0,8,gold);g.restore();
}

function honorIcon23(id,a,ink,on){
  const m=on?'#fff9da':'#919abb',mid=on?'#856bc1':'#454f6e';
  g.lineCap=g.lineJoin='round';
  if(id==='sprout23'){
    shape('M0 19 Q4 3 -7 -6 Q-24 -4 -24 -18 Q-4 -21 -3 -6',a,ink,2);
    shape('M0 6 Q-2 -17 23 -22 Q27 0 1 3',a,ink,2);
    shape('M-12 16 Q0 8 12 16 L8 21 L-8 21Z',mid,a,2);
    line([0,12,1,-1,12,-12],m,2.2);line([-5,-4,-15,-11],m,2.1);
  }else if(id==='frost23'){
    for(let k=0;k<6;k++){
      line([0,0,0,-25],a,3.6);line([-7,-18,0,-12,7,-18],a,3.6);g.rotate(TAU/6);
    }
    circle(0,0,6,a,ink,1.5);circle(0,0,3,m);
  }else if(id==='gem23'){
    poly([-25,-6,-14,-17,14,-17,25,-6,0,21],a,m,2);
    poly([-25,-6,-10,-6,0,21],mid);poly([25,-6,10,-6,0,21],mid);
    poly([-10,-6,0,-17,10,-6],m);
    line([-14,-17,-10,-6,0,21,10,-6,14,-17],m,1.9);line([-23,-6,23,-6],ink,1.7);
  }else if(id==='sage23'){
    shape('M0 20 Q-8 12 -24 14 L-24 -6 Q-8 -9 0 0 Q8 -9 24 -6 L24 14 Q7 12 0 20Z',a);
    line([0,1,0,19],ink,2.4);for(const side of [-1,1])for(let k=0;k<2;k++)line([5*side,4+6*k,18*side,1+6*k],ink,2);
    starPin(0,-14,11,m);circle(-15,-15,2,a);circle(15,-15,2,a);
  }else if(id==='orbit23'){
    g.rotate(-.48);circle(0,0,16,vert(-16,32,m,a,mid),ink,1.6);
    ellipse(0,0,27,7,null,a,3);line([-11,6,10,6],m,1.8);starPin(20,-13,4,m);
  }else{
    for(const k of [-1,1]){poly([k*3,10,k*16,2,k*26,-9,k*23,7,k*8,19],a);line([k*10,13,k*22,2],m,2)}
    starPin(0,-6,21,a,ink);starPin(0,-6,13,m);circle(0,-6,4,mid);circle(0,19,3,m);
  }
}
// 小邮差的水手帽，背面跑动时仍能看到带有火漆星章的信封。
function postCap23(x,y,size,t){
  const ink='#171c50',gold='#ffe484',faint='#fff6dc';
  g.save();g.translate(x,y);g.scale(size/112,size/112);g.lineJoin=g.lineCap='round';
  g.rotate(-.055);g.translate(0,2);
  shape('M-40 2 Q-62 -12 -41 -26 Q-31 -34 -8 -33 Q17 -40 41 -25 Q61 -13 41 1Z',vert(-34,38,'#b9fffb','#3ad5e0','#1477a0'),ink,3.8);
  shape('M-43 -18 Q-28 -31 -7 -29',null,WHITE,3);
  shape('M-38 -8 Q-1 -16 38 -8 L34 9 Q0 0 -36 9Z',vert(-10,23,'#284480','#142056'),ink,3.1);
  shape('M-40 2 Q0 -8 40 2 Q61 17 32 17 L-35 17 Q-58 16 -40 2Z',vert(-2,23,'#86f6df','#1469a6','#0c366c'),ink,3.1);
  shape('M-39 4 Q0 -4 39 4',null,gold,3.2);
  for(const j of [-1,1]){
    g.save();g.scale(j,1);g.translate(37,-8);g.rotate(.085*Math.sin(t*5.2));
    shape('M0 1 Q6 -14 21 -17 Q22 -11 15 -7 Q21 -6 18 -2 Q11 4 0 4Z',faint,ink,2.8);
    circle(0,1,5,gold,ink,2);g.restore();
  }
  g.translate(0,-11);g.rotate(.14);
  round20(-17,-10,34,22,4,faint,ink,2.4);
  line([-16,-8,0,3,16,-8],'#c46a39',2.3);circle(0,2,6.3,'#f2505e',ink,1.6);starPin(0,2,4.3,gold);
  g.restore();
}
function scholar23(s){
  rect(-37,-25,74,48,vert(-18,41,'#8c5ce2','#413594','#171c64'));
  for(const j of [-1,1]){
    g.save();g.scale(j,1);
    shape('M9 8 Q21 -10 36 -15 L37 -7 Q17 -1 9 8Z','#a09dff');
    shape('M7 10 Q24 7 33 1',null,s.accentColor,2.4);
    starPin(23,1,4.5,WHITE);circle(29,-4,1.5,s.accentColor);g.restore();
  }
  poly([0,-13,13,0,0,13,-13,0],s.accentColor,'#20183e',2);
  poly([0,-9,9,0,0,9,-9,0],vert(-10,20,'#c8ffff','#6dd4fb','#673fd1'));
  starPin(0,0,6,WHITE);
}
// 月光图书馆。金顶藏书塔分三层，前景书架、灯光与星空由固定种子生成。
function library23(s,w,h,vx,base,hero){
  const r=seedRandom(2307),unit=Math.min(w,base*2.15,h*.97),ink='#161535',gold='#ffdb92';
  g.save();rect(0,0,w,h,vert(0,base,s.skyTop,'#3b286e','#a25a9b',s.skyBottom));
  stars(w,base,Math.ceil(w*base/1350),r);
  const moonX=hero?vx:vx+w*.223,moonY=base*.402,moonR=unit*.112;
  haze(moonX,moonY,moonR*2.45,'#ffc88470');
  for(const f of [1.25,1.43])circle(moonX,moonY,moonR*f,null,'#ffdfb755',Math.max(1,moonR*.014));
  circle(moonX,moonY,moonR,vert(moonY-moonR,2*moonR,'#fffde1','#ffecb6','#ffb070'),'#ffffce',moonR*.032);
  for(let i=0;i<13;i++){
    const ang=r()*TAU,rad=r()*.75*moonR;
    circle(moonX+Math.cos(ang)*rad,moonY+Math.sin(ang)*rad,moonR*(.028+.11*r()),'#fb9e762f');
  }
  for(let i=0;i<18;i++){
    const x=r()*w,y=base*(.12+r()*.7);
    glint7(x,y,(r()*.008+.004)*unit,i%2?gold:WHITE,.25);
  }
  rect(0,base,w,h-base,vert(base,h-base,'#663771','#251846','#100d30','#120e29'));
  function tower(x,y,k,detail){
    g.save();g.translate(x,y);g.scale(k,k);
    const dark=detail?'#201741':'#513365',metal=detail?'#b66e77':'#965384',window=detail?'#ffdf92':'#d9829f';
    rect(-30,-69,60,99,dark);rect(-33,-72,66,5,metal);rect(-34,-75,68,3,gold);
    shape('M-31 -75 C-29 -107 -8 -98 0 -121 C8 -98 29 -107 31 -75Z',vert(-120,49,detail?'#6bffe5':'#feae9c',detail?'#28529f':'#914b80',dark),dark,2);
    line([0,-128,0,-112],gold,1.6);starPin(0,-126,5,gold);
    for(let u=-2;u<=2;u++){
      const cx=u*11.1;
      g.save();g.translate(cx,0);
      shape('M-4 -36 L-4 -59 Q0 -71 4 -59 L4 -36Z',vert(-63,29,window,metal));
      if(detail){
        line([0,-61,0,-36],dark,1.6);line([-4,-48,4,-48],dark,1.6);
        shape('M0 -75 Q0 -93 '+(-cx*.69)+' -106',null,'#e5b572',1.6);
      }
      g.restore();
    }
    rect(-33,-33,66,3,metal);
    if(detail){
      rect(-34,-33,68,1.4,gold);
      for(let xx=-24;xx<=24;xx+=8)rect(xx-2,-23,4,16,window);
    }
    g.restore();
  }
  for(let i=0;i<20;i++)tower((i+r()*.51)*w/18,base+5,(.14+r()*.19)*base/129,false);
  for(const side of [-1,1]){
    for(const [dx,h0] of [[.135,.48],[.325,.73],[.419,.57]])tower(vx+side*dx*w,base+4,(side===1&&dx===.325?.44:h0)*base/129,true);
  }
  haze(vx,base,unit*.19,'#ffdf9f88');
  // 两侧拱形书廊，分格绘制书脊，留空跑道中央。
  const depth=Math.min(w*.14,unit*.207);
  for(const sign of [-1,1]){
    g.save();g.translate(sign<0?0:w,0);g.scale(-sign,1);const height=base+depth*.62;
    rect(0,0,depth,height,ink);
    for(let row=0;row<6;row++){
      const d=height/6,y=d*(row+1);
      rect(0,y-d,depth,d,vert(y-d,d,'#161336','#32245e'));
      for(let x=0;x<depth*.93;){
        const ww=depth*(.038+.052*r()),hh=d*(.43+.49*r());
        rect(x,y-hh,ww,hh,['#345484','#893f70','#606daa','#a06473','#459290'][Math.floor(5*r())]);
        rect(x,y-hh*.72,ww,Math.max(.5,d*.03),'#f7c393b5');x+=ww+depth*.014;
      }
      rect(0,y-d*.08,depth,d*.085,'#75415e');rect(0,y-d*.08,depth,d*.025,'#fcbf85');
    }
    rect(depth*.93,0,depth*.09,height,'#2e204c');rect(depth*.98,0,depth*.026,height,gold);
    const tx=depth*1.19,ty=base*.51,rr=depth*.092;
    line([depth,.08*base,tx,.15*base,tx,ty],gold,Math.max(.8,rr*.104));
    haze(tx,ty,rr*4.3,'#ff995788');
    poly([tx,ty-rr*2,tx+rr,ty,tx,ty+rr*2,tx-rr,ty],vert(ty-2*rr,rr*4,WHITE,'#fff579','#fd884d'),gold,1.4);
    g.restore();
  }
  // 远处塔身沉入薄雾。水中碎光压低亮度，避免干扰前景的选项。
  if(!hero){
    const rim=base+Math.min(depth*.31,base*.126),band=Math.min(h-rim,unit*.16);
    rect(0,base-2,w,band+rim-base+2,vert(base-2,band+rim-base+2,'#77408200','#603567dc','#472456','#40224e00'));
    for(let i=0;i<130;i++){
      const x=r()*w,f=r()**2,l=unit*(.003+.042*r())*(.5+f*.6);
      rect(x,rim+f*band,l,.55+f*.5,col(i%3?'#ffdcb9':'#9efeff',(.14+.34*r())*(1-f)));
    }
  }
  g.restore();
}
function pages23(){
  if(!save.settings.flash)return;
  g.save();
  for(let i=0;i<9;i++){
    const k=(i*.618+time*.056)%1,x=W*(i%2?.185:.814)+Math.sin(i*23+k*3.7)*W*.069;
    const y=H*(.68-.61*k),u=Math.min(W,H)*.013*(.67+.54*Math.sin(i*3.22+time*.64));
    g.save();g.translate(x,y);g.scale(u,u);g.rotate(.34*Math.sin(time*1.3+i));g.globalAlpha*=Math.sin(k*Math.PI)*.9;
    for(const side of [-1,1])poly([0,0,side,-.39+.36*Math.sin(i+time*2),side,.51,0,.85],side===1?'#ffd69a':'#fff9d8','#e8aa85',.1);
    g.restore();
  }
  g.restore();
}
// 琉璃星帆与原载具共用旋转轴。接近单词墙时收帆，确保选项清晰。
function starSail23(e,phase,front){
  const q=walls[0],near=front||!q||q.resolved||q.preview?0:clamp(1-q.z/CONFIG.sky22.fold,0,1);
  const wing=save.settings.flash?Math.sin(phase*.32):0,b=e.b,gold='#ffe391',a=e.a;
  g.save();g.translate(0,-11);g.scale(1-.31*near,1-.1*near);
  for(const side of [-1,1]){
    g.save();g.scale(side,1);g.translate(21,-7);g.rotate(wing*.056);
    const fill=vert(-85,100,'#f7ffff','#68faff','#828cf8','#ab58ef');
    shape('M0 -4 L41 -42 L101 -82 L77 -31 L56 -19 L84 -27 L61 -5 L25 6Z',fill,'#352356',4);
    poly([20,-13,42,-41,99,-80,58,-31],a);
    poly([58,-31,99,-80,74,-35,39,-12],b);
    line([1,-4,35,-16,48,-37,100,-81],gold,3);
    line([27,-3,49,-11,74,-19],WHITE,2);
    starPin(52,-31,10,gold,'#442864');starPin(52,-31,5,WHITE);
    glint7(89,-80,5.2+1.5*wing,WHITE,.1);
    g.restore();
  }
  g.restore();
}

function landscape(s,w,h,vx,base,hero){
  if(s.id==='luna23')return library23(s,w,h,vx,base,hero);
  if(s.biome21!=null)return landscape21(s,w,h,vx,base,hero);
  const r=seedRandom(3461);
  if(s.decor==='city'){city(w,h,vx,base,hero,r);return}
  const desert=s.decor==='heat',snow=s.decor==='snow',orbit=s.decor==='stars';
  rect(0,0,w,h,vert(0,h,s.skyTop,s.skyBottom,'#02071c'));
  stars(w,base,Math.floor(w*base/1500),r);
  if(snow||desert){
    if(desert)sun(vx,base-h*.17,h*.155,true);
    else{
      for(let i=0;i<180;i++){
        let x=i*w/180,y=base*(.47+.19*Math.sin(i*.048));
        rect(x,y-h*.23,w/180+1,h*.23,vert(y-h*.23,h*.23,'#49ffd500','#4cfec742','#80ffeb99'));
      }
      circle(vx,base*.52,h*.073,'#edffff');haze(vx,base*.52,h*.16,'#bafffd73');
    }
    for(let n=0;n<3;n++){
      const a=base+n*h*.03,m=h*(.26-.046*n);
      for(let x=-m;x<w;x+=m*.64){
        let y=a-m*(.36+r()*.66),mid=x+m*.54;
        if(desert){
          g.fillStyle=['#bc5347','#832f48','#462044'][n];g.beginPath();g.moveTo(x,a);g.quadraticCurveTo(mid,y,x+1.5*m,a);g.fill();
        }else{
          poly([x,a,mid,y,x+m,a],['#94b7d4','#587ea7','#26436f'][n]);
          poly([mid,y,mid+m*.09,mix(y,a,.66),x+m,a],'#39608d');
          poly([mid,y,mid+m*.15,mix(y,a,.33),mid+m*.02,mix(y,a,.23),mid-m*.11,mix(y,a,.32)],'#eff9ff');
        }
      }
    }
  }else if(orbit){
    const rad=w*1.12,y=base+rad-h*.08;
    glow('#1aafff',36);circle(vx,y,rad,vert(y-rad,h*.3,'#77bfff','#394ec4','#131039','#060422'),'#94fbff',4);unglow();
    let x=vx+h*.12;circle(x,base*.51,h*.098,vert(base*.51-h*.098,h*.196,'#ffd2ff','#7947b8','#1f1845'));
    g.save();g.translate(x,base*.51);g.rotate(-.3);g.scale(1,.19);circle(0,0,h*.145,null,'#dfbcff',5);g.restore();
  }else{
    haze(vx,0,h*.75,'#008797aa');
    for(let i=0;i<13;i++)poly([w*r(),0,vx+10,base,vx-120,base],'#6bfbf907');
    for(let i=1;i<=6;i++){let radius=i*i*h*.034;circle(vx,base,radius,null,'#061529',radius*.08);circle(vx,base,radius*.96,null,'#22ffdc80',2)}
    for(let i=0;i<70;i++){const x=w*r(),y=base*r(),u=h*(.003+r()*.01);ellipse(x,y,u,u*.38,'#0c2241');poly([x-u,y,x-1.6*u,y-u*.44,x-1.6*u,y+u*.44],'#0c2241')}
  }
}
function weather(s){
  const r=seedRandom(743);
  for(let i=0;i<68;i++){
    const x0=r()*W,y0=r()*H,u=.7+r()*2.5;
    if(s.decor==='snow')circle(x0+8*Math.sin(i+time),(y0+time*u*20)%H,u,'#eeffffb5');
    if(s.decor==='bubbles')circle(x0+7*Math.sin(i+time),H-(y0+time*u*15)%H,u*2,null,'#7eebff88');
    if(s.decor==='heat')rect((x0+time*55)%W,H*.3+y0*.6,14*u,1,'#ffb45655');
    if(s.decor==='stars')rect(x0,y0,u,u,col('#fffaff',.43+.42*Math.sin(i+time*2)));
    if(s.decor==='city'&&i%2===0)rect(x0,(y0+time*12*u)%H,u*.55,u*1.45,col(i%3?'#89dfff':'#ff60b0',.46+.37*Math.sin(time*2+i)));
  }
}
// 主菜单插画的桥面、分隔线和液态霓虹反射共用同一消失点。
function highway(s,vx,b){
  const r=seedRandom(98),u=H/820,neon=s.accent,hot=s.decor==='city'?'#ff268a':s.lineColor;
  const xy=(a,t)=>[vx+a*H*t,b+(H-b)*t];
  rect(0,b,W,H-b,vert(b,H-b,s.trackColor,'#151334','#090b25'));
  function lane(a,l,r0,r1,c){poly([...xy(a,r0),...xy(a+l,r0),...xy(a+l,r1),...xy(a,r1)],c)}
  for(let i=0;i<245;i++){
    const a=(r()-.5)*4.7,p=r(),to=Math.min(1,p+r()*.53);
    lane(a,r()*.03,p,to,col(i%2?s.lineColor:'#6650f6',r()*.14));
  }
  for(const a of [-2.25,-1.55,-.84,-.32,.31,.88,1.52,2.2]){
    lane(a,.008,.01,1,'#040621');
    lane(a+.009,.003,.01,1,'#6861c8aa');
  }
  for(let n=1;n<=14;n++){
    const t=(n/14)**3;line([0,b+(H-b)*t,W,b+(H-b)*t],'#06081caa',.6+t*2);
  }
  for(const side of [-1,1]){
    const c=side>0?hot:neon;
    for(const a of [.53,1.03,1.44]){
      const k=a*side;
      lane(k,.076,0,1,col(c,.12));glow(c,12);lane(k,.015,0,1,c);unglow();
      lane(k+.005,.005,0,1,WHITE);
      if(a===.53)for(let i=0;i<7;i++){const t=(i/7)**2;lane(k*.74,.034,t,t+.065*Math.sqrt(t),'#cbddffbf')}
    }
    for(let i=0;i<200;i++){
      let f=r()**1.8,px=vx+side*(.05+r()*1.5)*H*f,y=b+(H-b)*f;
      rect(px,y,r()*53*u*f,1+f,col(i%3?c:WHITE,r()*.36));
    }
    const end=side<0?0:W,dx=Math.abs(end-vx);
    poly([vx,b,end,b-dx*.11,end,b+dx*.22],'#070c27');
    for(let i=0;i<22;i++){
      const f=(i/22)**2,x=vx+(end-vx)*f;
      rect(x,b-dx*.128*f,Math.max(1,f*12*u),dx*.35*f,'#242151');
    }
    for(const a of [-.105,-.065,.15,.19]){
      const tone=a<0?hot:neon;
      glow(tone,8);poly([vx,b,end,b+dx*a,end,b+dx*(a+.012)],tone);unglow();
      line([vx,b,end,b+dx*(a+.004)],'#ffeaff',1.25*u);
    }
    for(let i=0;i<9;i++){
      let f=(i/9)**2,x=vx+(end-vx)*f,y=b+dx*f*.04,len=dx*f*.054;
      for(let j=0;j<2;j++){
        const xx=x+side*j*len*.5;
        line([xx,y-len*.62,xx-side*len*.42,y,xx,y+len*.62],col(neon,.91),Math.max(.5,len*.16));
      }
    }
  }
  haze(vx,b,H*.128,'#ff7dc991');
  for(let i=0;i<65;i++){
    const a=r()*W,f=.06+r()*.94,x=vx+(a-vx)*f,y=b+(H-b)*(f*.84+r()*.16);
    const c=i%2?neon:hot;
    poly([x,y,x+(x-vx)*.24,y+(y-b)*.24,x+.007*H,y+.001*H],col(c,.2+r()*.54));
  }
}
// 路桥下方的远景只绘制一次。远山、楼群和水下岩壁延伸至画布下沿。
function belowHorizon(s,y){
  const r=seedRandom(8301),h=H-y,hot=s.decor==='heat',ice=s.decor==='snow';
  if(s.decor==='city'){
    rect(0,y-H*.049,W,h+H*.049,vert(y-H*.049,h,'#4145bd00','#27175cd4','#04061dfd'));
    haze(W*.5,y,H*.26,'#fc459560');
    for(let i=0;i<460;i++){
      const x=r()*W,k=r()**1.6,z=y+k*h;
      const a=i%3===0?'#ec5bb1':'#45aeff';
      rect(x,z,(.6+r()*4)*(1+k),.8+k*1.5,col(a,(1-k)*.72));
    }
    return;
  }
  if(hot||ice){
    const colors=ice?['#83b5d2','#5085ad','#244a71','#10294c']:['#db704d','#b8464d','#692346','#240f31'];
    rect(0,y+H*.027,W,h,vert(y,h,...colors));
    for(let i=0;i<6;i++){
      const a=y+H*(.049+i*.042),tone=ice?(i%2?'#ade6f2':'#39729e'):(i%2?'#ff9b56':'#631937');
      g.beginPath();g.moveTo(0,a);
      for(let k=0;k<=48;k++){
        const xx=W*k/48,v=Math.sin(k*.23+i)*H*.017;
        g.lineTo(xx,a+v+Math.sin(.36*k+i*.52)*H*.028);
      }
      g.lineTo(W,H);g.lineTo(0,H);g.fillStyle=col(tone,.23);g.fill();
    }
    for(let i=0;i<240;i++){
      const f=r(),x=r()*W,yy=y+H*.075+f*h;
      rect(x,yy,r()*49*f+2,Math.max(.65,1.8*f),col(ice?'#e5ffff':'#ffc370',r()*.38));
    }
  }else if(s.decor==='stars'){
    // 薄薄的云带在弧形地平线下，不能覆盖行星的光圈。
    g.save();g.beginPath();g.arc(W/2,y+W*1.12-H*.08,W*1.12,0,TAU);g.clip();
    for(let j=0;j<55;j++){
      const x=r()*W,u=r(),yy=y+u*H*.4;
      ellipse(x,yy,H*.1*r(),H*.012*r(),col('#a5b4ff',(1-u)*.14));
      for(let k=0;k<9;k++)rect(x+(r()-.5)*65,yy+(r()-.5)*14,1+r()*3,1.3,col('#ffcc86',.12+.6*r()));
    }
    g.restore();
  }else{
    for(const side of [-1,1])for(let i=0;i<26;i++){
      const k=r(),x=side===1?W*(.62+.45*k):W*(.38-.45*k),a=y+H*(.035+r()*.25),b=H*(.015+r()*.06);
      poly([x-b,H,x-b,a+b,x,a,x+b*.73,a+b*.4,x+b,H],'#02172a');
      poly([x,a,x+b*.72,a+b*.3,x+b,H,x+b*.32,a+b*1.5],'#0b3c4b');
    }
  }
}
// 霓虹楼体用少量离屏纹理反复取样。移动时只更新投影坐标，不反复生成窗灯。
const facades=[];
function facade(index){
  if(facades[index])return facades[index];
  const old=g,tex=document.createElement('canvas');tex.width=108;tex.height=768;
  g=tex.getContext('2d');
  const r=seedRandom(2009+index*877),a=['#4fd4ff','#fb48a9','#ba6cff','#51eeff'][index%4];
  rect(0,42,108,726,vert(42,640,'#28256a','#100e36','#04071d'));rect(0,42,35,726,'#0c1136');
  rect(10,35,66,7,'#222355');rect(37,18,10,24,'#1a1b48');rect(42,4,2,33,'#413b7c');rect(41,3,4,4,'#ff598c');
  for(let j=46;j<757;j+=10){
    if(r()<.14){rect(0,j,108,7,'#05082380');continue}
    for(let k=0;k<11;k++)if(r()<.62)rect(3+k*9.55,j,5+r()*3,3+r()*3,col(k<4?a:'#9295ff',.12+r()*.61));
  }
  rect(0,42,108,2,a);rect(32,42,2,234,col(a,.64));rect(105,42,3,188,col(a,.55));
  for(let i=0;i<3;i++)rect(0,59+i*6,108,2,col(a,.89));
  if(index%2){
    const y=94+index*7;
    glow(a,7);box(5,y,24,79,'#0a103b',a,3,2);unglow();
    for(let i=0;i<4;i++)line([11,y+9+i*17,17,y+15+i*17,23,y+9+i*17],a,2.5);
  }
  rect(0,175,108,593,vert(175,430,'#04092300','#06061fba','#050617'));
  g=old;facades[index]=tex;return tex;
}
// 街区固定在跑道外的世界坐标上。带灯列车每隔一段时间从桥下经过。
function cityMotion(){
  const period=F.blockEvery,off=run.meters%period,first=Math.floor(run.meters/period);
  for(let i=Math.ceil(D.far/period);i>=1;i--){
    const z=i*period-off;
    if(z<2)continue;
    for(const j of [-1,1]){
      const r=seedRandom(Math.imul(first+i+1,189773)+j*97491);
      const p=project(j*(D.half+3+r()*7),0,z),unit=p.scale;
      const width=(3.9+r()*5)*unit,top=horizonY+unit*(1.7-r()*7.3);
      if(p.x>W+width||p.x<-width)continue;
      g.save();g.globalAlpha=.96*clamp((D.far-z)/54,0,1);
      g.translate(p.x,top);g.scale(j,1);
      g.drawImage(facade(Math.floor(r()*8)),0,-width*.39,width,width*768/108);
      g.restore();
    }
  }
  const y=horizonY+H*.074,u=H/760;
  rect(0,y,W,11*u,'#0b0f2b');rect(0,y+3*u,W,1.4*u,'#676aff');
  rect(0,y+11*u,W,1.7*u,'#ec45bb99');
  for(let i=0;i<10;i++)rect(W*i/9,y+9*u,9*u,H*.4,'#0e0c2a');
  const k=(time+1.6)%F.trainPeriod/F.trainTime;
  if(k<1){
    const front=-12+(W+445*u)*k;
    for(let i=0;i<5;i++){
      const x=front-(i+1)*83*u;
      box(x,y-14*u,81*u,13*u,'#3a3272','#db89ff',3*u,1);
      for(let j=0;j<8;j++)rect(x+(j*9+4)*u,y-11*u,7*u,5*u,j%3?'#ffbb6f':'#ffecb2');
      rect(x,y-4*u,81*u,1.4*u,'#ff5a97');
    }
    haze(front,y-4*u,24*u,'#ffeebbc6');
    rect(front-160*u,y-4*u,160*u,2*u,gradient(front-160*u,0,front,0,['#f95cab00','#ffddc1']));
  }
  rect(0,horizonY-H*.2,W,H,vert(horizonY-H*.2,H*.72,'#060b2100','#0c0b304f','#070722c9'));
}
function outerWorld(s){
  if(s.decor==='city'){cityMotion();return}
  const ice=s.decor==='snow',sand=s.decor==='heat',space=s.decor==='stars';
  const step=F.blockEvery,offset=run.meters%step;
  for(let i=Math.floor(D.far/step);i>0;i--){
    const z=step*i-offset,k=i+Math.floor(run.meters/step);
    if(z<2)continue;
    for(const j of [-1,1]){
      const r=seedRandom(Math.imul(k+1,17881)+8931*j),p=roadPoint(j*(D.half+3+r()*8),0,z);
      const size=p.scale*(.8+r()*1.2),height=(3.5+r()*4.4)*size;
      if(p.x>W+size*4||p.x<-size*4)continue;
      g.save();g.globalAlpha=clamp((D.far-z)/45,0,1);
      g.translate(p.x,p.y);g.scale(j,1);
      if(ice||sand){
        const c=ice?'#538db2':'#913450',lit=ice?'#b3f6ff':'#fd9855',shade=ice?'#34527b':'#571f3b',u=size;
        const t=-height*.45;
        poly([0,H,0,t+u*.6,u,t,3*u,t+u*.18,4*u,H],c);
        poly([0,t+u*.6,u,t,1.3*u,H,0,H],shade);
        poly([0,t+u*.6,u,t,3*u,t+u*.18,1.1*u,t+u*.29],lit);
        if(ice)poly([0,t+u*.6,u,t,.32*u,t+u*1.5],lit);
        else for(let n=0;n<5;n++)rect(1.2*u,t+u*(.62+n*.33),1.89*u,u*.063,'#f2754a87');
      }else if(space){
        g.translate(0,-height*.28);g.rotate(.33+Math.sin(time*.54+i)*.12);
        const v=size*.62;
        for(const sign of [-1,1]){
          rect(v*.5*sign,-v*.49,2*v*sign,v,'#394692');
          for(let n=1;n<6;n++)rect(sign*(.5+n*.39)*v,-v*.48,.035*v,v,'#9f9bdc');
          rect(sign*v*.5,0,v*2*sign,1,'#b798ec');
        }
        box(-v*.53,-v*.6,1.06*v,v*1.2,'#e5deff','#826bbb',v*.26);circle(0,0,.22*v,'#513479');
      }else{
        g.translate(0,-height*.32);const u=size*.64;
        for(let n=-2;n<=2;n++){
          const x=u*n*.31;
          line([x,0,x+Math.sin(time+n)*u*.4,u,x+Math.cos(time+n)*u*.33,1.9*u],'#7df8ff75',Math.max(1,u*.04));
        }
        g.beginPath();g.arc(0,0,u,Math.PI,TAU);g.fillStyle=vert(-u,u,'#50acc0','#8afff991');g.fill();
        haze(0,0,u*2,'#74e9ff42');
      }
      g.restore();
    }
  }
}
function backdrop(hero=false){
  const portrait=W<H*.92,vx=hero?W*(portrait?.62:.735):W*.5,base=hero?H*(portrait?.402:.565):horizonY;
  if(hero){
    if(!menuCache)menuCache=buffer(()=>{landscape(scene(),W,H,vx,base,true);highway(scene(),vx,base)});
    stamp(menuCache);
  }else{
    if(!sceneCache)sceneCache=buffer(()=>{landscape(scene(),W,H,vx,base,false);if(scene().biome21==null)belowHorizon(scene(),base)},Math.min(dpr,1.25));
    stamp(sceneCache);
  }
  weather(scene());
}
function project(x,y,z){
  const scale=C.focal/z;
  return {x:W/2+(x-camX)*scale,y:horizonY+(C.camY-y)*scale,scale};
}
// 同一世界位置只用一种投影。竖屏的纵深适配同时作用于路面、栏杆、墙脚和跑者。
function roadPoint(x,y,z){
  // 屏幕越窄，容纳四面墙所需的相机距离越大。将额外的纵深留在近景，远景仍汇聚到地平线。
  const flat=Math.min(C.flatLimit,groundStretch);
  const groundY=-C.camY*((flat-1)+(groundStretch-flat)*playerZ/z);
  return project(x,y+groundY,z);
}
function worldQuad(x1,x2,z1,z2,y,c){
  const a=roadPoint(x1,y,z1),b=roadPoint(x2,y,z1),d=roadPoint(x1,y,z2),e=roadPoint(x2,y,z2);
  poly([a.x,a.y,b.x,b.y,e.x,e.y,d.x,d.y],c);
}
// 贴地光带沿跑道路缘逐段投影，地面反射与护栏同步移动。
// 路面的装饰同样按真实里程投影，窄屏下逐段贴合弯曲的近景投影。
// 由 roadPoint 给出可视近端距离，避免竖屏裁掉路肩；道路本身不改碰撞边界。
function floorNear20(){
  const b= Math.min(C.flatLimit,groundStretch),a=(H-horizonY)/(C.focal*C.camY);
  return (b+Math.sqrt(b*b+4*a*(groundStretch-b)*playerZ))/(2*a);
}
function roadInks20(){
  const s=scene(),t=comboTier();
  if(!t&&s.biome21!=null)return [s.accent,s.lineColor];
  return t?palette7():s.decor==='city'?['#00ecff','#ff459e']:
      s.decor==='stars'?[s.accent,'#69ddff']:s.decor==='snow'?['#5ecaff','#75ffd4']:
      s.decor==='bubbles'?['#56acff',s.accent]:['#ff817c',s.accent];
}
// 桥外的弧形导光柱，灯箱高度、颜色和倒影都由该段的编号决定。
function pylons20(near,inks,mirror){
  const pitch=CONFIG.candyArt.lightSpacing,base=Math.floor(run.meters/pitch),q=paintBudget13.ratio;
  for(let i=8;i>0;i--){
    const z=i*pitch-run.meters%pitch,index=base+i;
    if(z<near*.7)continue;
    const tall=index%3===1,high=tall?5.8:2.38;
    for(const side of [-1,1]){
      const light=inks[side===1?1:0],p=roadPoint(side*8.11,0,z),u=p.scale;
      if(p.x<-2*u||p.x>W+2*u)continue;
      g.save();g.translate(p.x,p.y);g.scale(side*u,u);
      g.globalAlpha=clamp((112-z)/42,0,1)*clamp((z-near*.7)/(near*.2),0,1);
      if(mirror){
        // 湿润桥面上打散的霓虹立柱倒影，越远越模糊。
        g.globalAlpha*=.56;
        const l=high*(1+.073*Math.cos(index)),spec=vert(0,l,col(light,.93),col(light,.3),col(light,0));
        poly([0,0,-1.08,l,-2.05,l,-.55,0],spec);
        poly([-.1,0,-1.23,.91*l,-1.68,.91*l,-.36,0],vert(0,l,col(WHITE,.86),col(light,0)));
        if(u>12&&q>.68){
          const r=seedRandom(932+index*26+side);
          for(let j=0;j<12;j++){
            const y=.12+r()*.85,xx=-.22-y*1.05;
            rect(xx-.8*r(),y*l,.48+r()*.78,.018+.066*r(),col(j%3?light:WHITE,.72-y*.67));
          }
        }
      }else{
        g.lineCap='round';g.lineJoin='round';
        const outline='#060f30';
        poly([.07,0,.06,-1.02,.21,-1.32,.8,-1.35,1,0],vert(-1.4,1.4,'#7e83c2','#343573','#141c48'),outline,.058);
        line([.14,-.05,.14,-.8,.38,-1.22,.71,-1.22],light,.086);
        if(tall){
          // 带厚度的双层护翼。光源不伸入判题四列。
          const d='M.28 -1 L.54 -4.28 Q.56 -4.65 1.01 -5.06 L2.61 -6.05 L3.88 -6.05 L2 -4.62 Q1.61 -4.32 1.46 -3.84 L.94 -1Z';
          shape(d,gradient(0,0,2,0,['#435188','#18214f','#152051']),outline,.11);
          shape('M.48 -1.06 L.79 -4.17 Q.84 -4.53 1.23 -4.83 L2.77 -5.85 L3.02 -5.85 L1.47 -4.66 Q1.05 -4.33 1 -4.09Z',light);
          shape('M.38 -2.52 L.55 -4.27 Q.65 -4.67 1.09 -5.06 L2.6 -6 L3.76 -6',null,col(WHITE,.69),.048);
          shape('M1.25 -3.98 Q1.39 -4.51 2.03 -4.81 L3.41 -5.84 L2.08 -4.56Z',light);
          for(let k=0;k<3;k++){
            const y=-2.42-.34*k,x=.79+k*.064;
            line([x-.13,y,x+.02,y-.17,x+.16,y],k===0?WHITE:light,.09);
          }
        }
        const h=tall?3.68:high;
        shape('M-.34 -.32 L-.4 -1.41 Q-.38 -1.77 -.12 -1.98 L.32 -2.34 L.43 -2.22 L.21 -1.55 L.25 -.18Z','#101a46',outline,.08);
        poly([-.27,-1.14,-.28,-h+.12,-.1,-h,.15,-h,.14,-1.16],vert(-h,h-1,WHITE,light,col(light,.48)),outline,.05);
        line([-.18,-1.36,-.18,-h+.15],WHITE,.077);
        if(u>9&&q>.68)haze(-.24,-h+.26,1.44,col(light,.44));
        if(u>20&&q>.86){
          glint7(-.14,-h+.19,.32,WHITE,.2);
          rect(-1.37,-h+.18,2.4,.03,gradient(-1.37,0,1,0,[col(light,0),WHITE,col(light,0)]));
        }
      }
      g.restore();
    }
  }
}
function track(){
  const s=scene(),near=floorNear20(),off=run.meters%D.segment,tier=baseTier22(),inks=roadInks20();
  const shade=tier?['','#112757','#073637','#320e2a','#332957','#0a1a48','#31123c'][tier]:s.trackColor;
  const sky=scene().decor==='city'&&!tier?'#db6ad9':s.skyBottom;
  if(s.biome21==null&&(!tier||s.decor!=='city'))outerWorld(s);
  if(tier>=3)gates7();
  pylons20(near,inks,false);
  const nodes=[Infinity,D.far*2,D.far];
  for(let i=Math.floor(D.far/D.segment)+1;i>=0;i--){
    const z=i*D.segment-off;
    if(z>near&&z<D.far)nodes.push(z);
  }
  nodes.push(near);
  const points=nodes.map(z=>roadPoint(0,0,z)),last=points.length-1;
  // 每一条光带使用同一组投影顶点，保持屏幕旋转和弯曲路段边缘吻合。
  function strip(x1,x2,y,c){
    g.beginPath();
    for(const p of points)g.lineTo(p.x+x1*p.scale,p.y-y*p.scale);
    for(let k=last;k>=0;k--){const p=points[k];g.lineTo(p.x+x2*p.scale,p.y-y*p.scale)}
    g.closePath();g.fillStyle=c;g.fill();
  }
  const h=H-horizonY;
  strip(-D.half,D.half,0,vert(horizonY,h,sky,shade,shade,'#080e2d'));
  g.save();g.clip();
  // 循环铺板保留窄的亮面与阴面，减少阅读区域的明暗跳动。
  for(let i=last-1;i>=2;i--){
    const far=nodes[i],z=nodes[i+1],n=Math.floor((run.meters+z+.01)/D.segment);
    if(z>95)continue;
    worldQuad(-8.25,8.25,z,far,0,n%2?'#4d74d408':'#02061c12');
    if(z>near&&z<64){
      const size=.028;
      worldQuad(-8.25,8.25,z,z+size,0,'#04071986');
      worldQuad(-8.25,8.25,z+size,z+.055,0,'#a8d0ff38');
    }
    for(const x of [-3.6,0,3.6]){
      const end=Math.min(far,z+D.mark);
      worldQuad(x-.022,x+.022,z,end,0,col(s.lineColor,x?.6:.85));
    }
    if(z>near&&n%3===0&&z<58){
      for(const j of [-1,1])for(let mark=0;mark<2;mark++){
        const trig=[[0,1.56],[-.66,.75],[-.66,.32],[0,.96],[.66,.32],[.66,.75]];
        poly(trig.flatMap(([dx,dz])=>{const p=roadPoint(j*5.53+dx,0,z+dz+mark*1.05);return [p.x,p.y]}),col(inks[j===1?1:0],mark?.4:.25));
      }
    }
  }
  for(const side of [-1,1]){
    const color=inks[side===1?1:0],x=side*D.half;
    for(const [w,a] of [[4.85,.05],[2.43,.06],[1.07,.14],[.68,.16],[.39,.31]]){
      strip(x,x-side*w,0,vert(horizonY,h,col(color,.025),col(color,a),col(color,.68*a)));
    }
    const fz=roadPoint(side*5.8,0,near).x;
    rect(0,horizonY,W,h,gradient(fz-W*.28,0,fz+W*.28,0,[col(color,0),col(color,.125),col(color,0)]));
    for(const [x,width] of [[2.04,.022],[4.03,.014],[6.62,.03],[7.13,.084]]){
      strip(side*x,side*(x+width),0,col(color,x>5?.58:.18));
    }
    // 桥面中央保留大块素色空间，最亮的导向灯集中在外侧。
    strip(side*7.26,side*7.84,0,'#080b279a');
    strip(side*7.23,side*7.26,0,col(WHITE,.56));
    strip(side*7.83,side*7.87,0,col(color,.85));
  }
  pylons20(near,inks,true);g.restore();
  for(const side of [-1,1]){
    const x=side*D.half,light=inks[side>0?1:0];
    function rail(y1,y2,c){
      g.beginPath();for(const p of points)g.lineTo(p.x+p.scale*x,p.y-y1*p.scale);
      for(let k=last;k>=0;k--){const p=points[k];g.lineTo(p.x+p.scale*x,p.y-y2*p.scale)}
      g.closePath();g.fillStyle=c;g.fill();
    }
    rail(0,1.01,'#0a1240ed');rail(.23,.72,col(light,.16));
    rail(0,.16,light);rail(.045,.109,WHITE);rail(.86,.97,light);rail(.901,.955,WHITE);
    strip(x,x+side*.31,1.01,'#566291');
    strip(x+side*.18,x+side*.25,1.011,light);
    for(let i=last-1;i>=2;i--){
      const far=nodes[i],z=nodes[i+1],n=Math.floor((run.meters+z+.01)/D.segment);
      if(z>88)continue;
      const a=roadPoint(x,.24,z),b=roadPoint(x,.72,z),c=roadPoint(x,.72,far),d=roadPoint(x,.24,far);
      poly([a.x,a.y,b.x,b.y,c.x,c.y,d.x,d.y],n%2?'#080922aa':col(light,.19));
      line([a.x,a.y,b.x,b.y],light,Math.max(1,.046*a.scale));
      if(z>near&&z<58){
        const zz=z+.8;
        for(let j=0;j<3;j++){
          const n0=zz+.47*j;worldQuad(side*7.39,side*7.7,n0,n0+.23,0,col(j===2?WHITE:light,.89));
        }
      }
    }
  }
  const mist=Math.max(H*.077,(roadPoint(0,0,D.far).y-horizonY)*1.5);
  rect(0,horizonY-mist,W,2*mist,vert(horizonY-mist,mist*2,col(sky,0),col(sky,.53),col(sky,0)));
}

// ==================== ⑤ 原创角色。局部坐标以脚底为原点，正面和背面共用骨架 ====================
const shapeCache=new Map();
function shape(d,fill,stroke=null,weight=2){
  let p=shapeCache.get(d);
  if(!p){p=new Path2D(d);shapeCache.set(d,p)}
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.lineWidth=weight;g.strokeStyle=stroke;g.stroke(p)}
}
function starPin(x,y,r,ink,edge=null){
  const pts=[];
  for(let i=0;i<10;i++){
    const rad=i%2?r*.56:r,angle=i*Math.PI/5-Math.PI/2;
    pts.push(x+rad*Math.cos(angle),y+rad*Math.sin(angle));
  }
  poly(pts,ink,edge,r*.15);
}
function pearly(x,y,r,colors){
  const f=g.createRadialGradient(x,y,r*.04,x,y,r);
  colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
}
// 常常的蹼、短翅和围巾分开摆动。头戴式耳机和背包上的星星是前后视角的识别标志。
// 软糖常常。头部、翅膀和脚蹼在各自支点运动，贴纸、反光和表情跟随局部坐标。
function candyMirrors20(fn){
  for(const sign of [-1,1]){g.save();g.scale(sign,1);fn(sign);g.restore()}
}
function tuft20(front){
  const ink='#112054';
  shape('M-36 -44 Q-24 -54 -12 -52 Q-20 -59 -25 -56 C-22 -65 -8 -66 1 -58 C-2 -64 2 -70 10 -70 Q8 -65 11 -60 Q18 -67 27 -61 Q18 -58 19 -51 Q32 -50 39 -42Z',vert(-71,23,'#4887d5','#2963ae','#234486'),ink,2.6);
  shape('M-22 -59 Q-13 -66 -1 -55 Q-11 -61 -22 -59M3 -61 Q2 -67 7 -68 Q5 -64 7 -62','#aadfff');
}
function candyEyes20(){
  const ink='#16204a',t=time,cycle=t%CONFIG.candyArt.blink;
  const blink=clamp(1-Math.min(Math.abs(cycle-2.83),Math.abs(cycle-3.12))/.093,0,1);
  const dx=Math.sin(t*1.12)*.92,dy=Math.sin(t*.9)*.43;
  candyMirrors20(sign=>{
    g.translate(25,1);
    // 环境蓝光与蜜桃色的小腮红。
    ellipse(10,11.6,10.5,5.65,pearly(9,11.7,10.6,['#ff8595','#ffabb1','#ffbdbc']));
    for(let i=0;i<3;i++)line([6+i*3.7,10,4.9+i*3.7,12.9],'#fff0d8',1.26);
    shape('M-8 -20 Q-3 -24.8 3 -22.1',null,'#606296',1.75);
    if(blink>.84){shape('M-9 -2 Q-1 -11 9 -3',null,ink,3.6);return}
    g.translate(dx*sign,-5+dy);g.scale(1,1-.93*blink);
    ellipse(0,.7,11.25,14.45,'#fff');
    ellipse(0,0,10.65,13.8,ink);
    shape('M-9 -6 Q-1 -19 9 -8 Q12 -12 12 -10 Q11 -6 9 -5Z',ink);
    ellipse(-.25,1,8.95,11.8,vert(-10,23,'#171634','#1a2866','#2869cc','#51d7fa'));
    ellipse(-.16,-.6,7.2,9.65,'#10183b');
    shape('M-7 6 Q-.6 12 6 7 Q-.45 16 -7 6','#9de8ff');
    ellipse(-3.3*sign,-6.6,4,4.55,WHITE);circle(4.7*sign,-1.25,1.9,WHITE);
    glint7(sign*2.3,7.4,2.35,'#fff9da',-.1);
  });
}
function candyHead20(front,suit){
  const ink='#101e51';
  tuft20(front);
  const contour='M-60 -8 C-58 -38 -37 -58 -1 -58 C32 -58 55 -43 60 -11 C66 26 42 45 1 44 C-42 45 -66 26 -60 -8Z';
  shape(contour,pearly(-15,-44,92,suit?[WHITE,suit.bodyColor,suit.glowColor,'#121638']:['#5b95e1','#315da2','#1c366e','#0d1b48']),ink,3.4);
  shape('M-56 -20 C-49 -42 -37 -52 -9 -55 Q-45 -46 -56 -20','#a4eaff');
  shape('M26 -50 Q50 -42 55 -19 Q45 -39 26 -50','#78d9ff');
  if(front){
    shape('M-51 4 C-52 -27 -25 -45 -7 -29 Q0 -21 7 -29 C31 -48 55 -18 51 7 C50 30 29 41 1 42 Q-52 41 -51 4Z',vert(-35,78,'#daf6ff','#ffffff','#fffdf5','#ceddfd'),'#345195',1.1);
    shape('M-40 -21 Q-24 -39 -8 -27 Q-24 -35 -40 -21M39 -21 Q25 -40 8 -27 Q26 -35 39 -21','#fff');
    candyEyes20();
    // 微张的笑嘴，嘴型会随呼吸节奏变化。
    g.save();g.translate(0,7);g.scale(.97,1+.065*Math.sin(time*4.5));
    shape('M-10 -.5 Q-1 -6 10 -.5 C9 4 6 10 .3 10 C-4.7 10 -9 5 -10 -.5Z',vert(-1,12,'#6e2442','#df4953','#ffab49'),'#924236',1.4);
    shape('M-5 6 Q-1 2 5 6 Q1 11 -5 6','#ff96a0');
    shape('M-11 -.5 C-9 -5 -3 -7 .5 -7.3 C5 -7 9 -4 11 -.5 Q11 2 0 1.4 Q-10 2 -11 -.5Z',vert(-6,9,'#ffe977','#ffbc2b','#ff7e28'),'#b7532c',1.5);
    ellipse(-2.4,-4.7,3.7,1.25,'#fffac9');g.restore();
  }else{
    shape('M-56 4 Q-29 33 18 24 Q33 22 49 13 Q27 44 -19 34 Q-48 31 -56 4',vert(8,30,'#0e205200','#12235799','#4c50a3b5'));
    shape('M-54 6 Q-49 30 -21 36 Q-42 24 -43 6 M54 6 Q52 29 23 36 Q42 22 42 6','#d5ebfe');
    shape('M-33 -21 Q-22 -34 7 -33 Q-18 -38 -33 -21','#79b8f492');
    ellipse(-35,-16,3.8,2.15,'#99d9ff91');
    // 后脑勺绒毛上的小星群。
    glint7(30,-12,4.1,'#9bcefc',.3);circle(23,-6,1.55,'#9bcefc');
    glint7(-32,8,3.05,'#8f99df',-.1);
  }
  // 厚软垫耳机，金色小星是从正面、背面都能认出的队标。
  const band='M-61 -7 C-59 -71 56 -79 61 -6';
  shape(band,null,ink,9.2);shape(band,null,vert(-58,47,'#c4fff8','#4adcee','#0abbdf','#1885d1'),5.2);
  shape('M-50 -30 Q-37 -53 -7 -54',null,'#aefff5',1.75);
  candyMirrors20(sign=>{
    g.translate(56,1);g.rotate(-.12);
    ellipse(0,0,12.2,21,ink);
    ellipse(1,-.8,10.6,18.5,vert(-20,39,'#cbfbff','#57c5ec','#3170cd','#4252a0'));
    ellipse(3.25,.4,8.6,15.8,'#0c3979');
    ellipse(3.8,-1.25,7.7,13.8,vert(-16,26,'#cefffe','#62f6ef','#11bce2','#2878d5'));
    ellipse(5,-1,5.35,10.4,vert(-12,19,'#1678c4','#123578'));
    if(sign===1){
      g.save();g.translate(4,-1);g.scale(.87,1.12);g.rotate(-.25);
      starPin(0,0,7.7,'#ffcb36','#fff6ab');g.restore();
    }else{
      for(let j=-1;j<=1;j++){const n=j?2.6:5.2;line([5+2.7*j,-1-n,5+2.7*j,n-1],'#9cfff4',1.8)}
    }
    ellipse(3.5,-14.7,3.65,1.35,WHITE);
  });
}
function candyScarf20(front,s,lean){
  const t=time,wind=Math.sin(t*(front?4.6:8)+s*.56),flow=Math.cos(t*4.48);
  g.save();g.translate(-33,-65);g.rotate(wind*.08+lean*.27-.1);
  g.scale(front?.95:.85,1);
  g.save();g.rotate(.07*flow);
  shape('M4 0 C-19 10 -31 -2 -45 12 C-52 17 -62 21 -70 17 L-65 24 L-70 28 C-44 35 -37 12 -27 16 Q-9 21 4 10Z',vert(4,23,'#ff5477','#c91b59','#ff4565'),'#802354',2.3);
  shape('M-54 16 L-49 26 L-45 24 L-50 14Z','#ffbb71');g.restore();
  g.rotate(.11*wind);
  shape('M7 -6 C-25 -18 -34 -1 -55 -15 Q-72 -26 -82 -20 L-76 -16 L-83 -10 C-61 -11 -61 12 -34 8 C-20 6 -17 14 6 9Z',vert(-21,34,'#ff8c87','#ff405f','#eb1650','#b41663'),'#831746',2.5);
  shape('M-77 -20 C-62 -22 -62 -10 -42 -8 Q-57 -5 -66 -15Z','#ffb6a3');
  shape('M-55 -14 Q-60 -9 -62 -3 L-58 0 Q-55 -8 -51 -12Z','#ffcc64');g.restore();
}
function candyPack20(){
  const ink='#091d49';
  candyMirrors20(()=>{shape('M17 -70 L25 -60 L26 -33 Q34 -28 34 -36 L34 -65Z','#2dd4da',ink,2.5)});
  shape('M-28 -36 Q-30 -64 -19 -66 Q0 -72 19 -66 Q30 -63 28 -36 Q27 -23 17 -22 Q-2 -18 -17 -22 Q-27 -23 -28 -36Z',vert(-67,48,'#86fdfa','#1abeca','#346abe','#273a91'),ink,3);
  shape('M-25 -48 Q-22 -64 -16 -63 L17 -63 Q24 -61 24 -50 Q0 -40 -25 -48Z','#c3fff8');
  circle(0,-43,19,'#10376c','#4fecf3',2.2);
  circle(0,-43,15.5,pearly(0,-48,20,['#95e9ed','#5266de','#30258d']),'#101d46',1.9);
  g.save();g.translate(0,-43);g.rotate(.115*Math.sin(time*5));
  starPin(0,0,13,'#ffcd31','#fff3a2');
  circle(-3,-.9,1.3,'#6f4224');circle(3,-.9,1.3,'#6f4224');
  shape('M-1 2 Q0 3 1 2',null,'#6f4224',1.1);
  shape('M-12 -7 Q-6 -15 3 -13',null,WHITE,1.8);g.restore();
}
function penguin(c,front,s,step,lean,glide){
  const ink='#101e50',t=time,happy=front&&!mode.show;
  const wave=happy?Math.sin(t*6.7)*.17:0;
  const joy=clamp(1-((mode.feedback?.q?.age??1)/.48),0,1);
  const bounce=glide?0:front?Math.sin(t*3.9)*1.8:Math.abs(s)*4+Math.sin(joy*Math.PI)*2.7;
  g.save();
  if(!glide)candyMirrors20(sign=>{
    const lift=Math.max(0,step*sign),up=front?4*lift:12*lift;
    g.translate(20+Math.abs(s)*2.7,(front?-8:-10)-up);g.rotate(.09-lift*.46);
    shape('M-15 2 Q-16 -14 -1 -13 C4 -13 16 -10 18 -4 C28 -1 25 9 16 10 Q3 14 -10 10 Q-15 8 -15 2Z',vert(-11,22,'#fff592','#ffc236','#ff9b24','#f46131'),'#6f3043',2.35);
    shape('M5 -7 Q13 -7 17 2 Q11 -3 5 -2Z','#ffeb93');
    if(!front&&step*sign>.18){ellipse(3,3,7.6,3.8,'#f57037');for(let i=0;i<3;i++)ellipse(1+5*i,-3.5,1.8,1.55,'#f57037')}
  });
  g.translate(0,-bounce);g.rotate(lean*.82+s*.027);
  candyScarf20(front,s,lean);
  candyMirrors20(sign=>{
    g.translate(35,-66);g.rotate(glide?-.78+sign*glide.weight*.36:front?(sign>0?-1.26+wave:.02+.18*s):s*sign*.64-.35-.55*joy);
    shape('M-9 -4 Q-2 -19 16 -7 C30 1 46 26 35 32 Q24 39 2 21 Q-10 9 -9 -4Z',
      c.suit?vert(-10,43,c.accentColor,c.bodyColor,c.glowColor):vert(-10,43,'#5378cc','#28478d','#142358'),ink,3);
    shape('M8 -8 Q29 -1 36 22 Q26 5 8 -8',sign===1?'#6addff':'#c093f8');
    shape('M21 27 Q33 30 36 21 Q40 37 21 27','#b0d4ff');
  });
  shape('M-48 -54 C-46 -89 -21 -88 0 -88 Q44 -90 49 -52 C55 -13 30 -9 0 -9 Q-56 -9 -48 -54Z',
    pearly(-22,-70,61,c.suit?[WHITE,c.bodyColor,c.glowColor,'#151441']:['#4082cf','#254389','#162c60','#0f2049']),ink,3);
  if(front){
    shape('M-38 -37 C-39 -75 37 -81 41 -39 C42 -20 27 -12 2 -12 Q-39 -12 -38 -37Z',pearly(6,-46,38,['#fffefd','#fff7ee','#deebfc','#adc9ee']));
    shape('M-30 -29 Q-12 -11 15 -18 Q-12 -13 -30 -29','#d4e8fa');
  }else{
    shape('M-13 -19 Q-9 -25 0 -25 Q11 -27 14 -17 Q3 -5 -13 -19','#5a81c1',ink,1.7);
    if(c.wing?.id!=='pack24')candyPack20();
  }
  g.save();g.translate(0,-106);g.rotate(-s*.047-lean*.38+(front?.025*Math.sin(t*2.2):0));candyHead20(front,c.suit);
  if(c.suit?.id==='clean24')foam24(t,front);g.restore();
  // 围巾在下颌之前，托起圆脸，同时不遮住背包上的表情。
  shape('M-45 -74 Q-3 -58 45 -74 Q54 -65 43 -57 Q10 -45 -39 -55 Q-55 -60 -45 -74Z',c.suit?vert(-75,26,WHITE,c.accentColor,c.glowColor):vert(-75,26,'#ff8c8b','#ff3e57','#ed1746','#a20d43'),'#841d4b',2.35);
  shape('M-40 -70 Q-4 -57 42 -70',null,'#ff9a89',2.4);
  if(front){
    circle(-28,-60,8.35,'#ffa534','#9b3654',1.8);
    starPin(-28,-60,7,'#ffde5e','#fffbd2');
    glint7(37,-62,3.9,'#ffe4c3',.25);
  }
  g.restore();
}

// 双丸子头吉他手与薄荷长发键盘手。奔跑时乐器背在身后，商店中展示正面服饰。
function bandRunner(c,front,s,step,lean,glide){
  const rose=c.headShape==='guitar',ink='#21163e',a=c.accentColor,b=c.bodyColor;
  const hair=c.suit?[WHITE,b,c.glowColor]:rose?['#ffbf99','#ff7193','#b6377d']:['#c3fdef','#51d2cc','#3c63ac'];
  const coat=c.suit?c.glowColor:rose?'#a73161':'#254078',skin='#ffe6d9';
  g.save();g.translate(0,-Math.abs(s)*3);g.rotate(lean+s*.025);
  if(!rose){
    g.save();g.translate(0,-109);g.rotate(.12*s-lean);
    shape('M-36 -9 Q-41 24 -49 84 L-31 68 L-34 85 L12 73 L29 88 L25 73 L47 78 Q34 40 36 -2Z',vert(0,84,...hair),ink,2.6);
    for(let j=-1;j<2;j++)line([j*20,4,j*24,54,j*25,68],hair[1],3);
    g.restore();
  }
  for(const j of [-1,1]){
    if(!glide){
      const foot=-6-16*Math.max(0,step*j),dx=j*13+s*5;
      line([j*10,-51,j*15,-32+j*s*6,dx,foot],ink,14);
      line([j*10,-51,j*15,-32+j*s*6,dx,foot],skin,9.5);
      line([j*14,-31+j*s*6,dx,foot],coat,11);
      line([dx-4,foot-2,dx+j*7,foot-2],ink,12);
      line([dx-4,foot,dx+j*7,foot],a,5);
    }
    const hand=glide?-78+12*j*glide.weight:-67+13*j*s,reach=glide?57:39;
    const arm=[j*19,-81,j*(glide?38:31),glide?-74:-64-7*j*s,j*reach,hand];
    line(arm,ink,15);line(arm,b,11);circle(j*reach,hand,5.7,skin,ink,1.8);
  }
  poly([-18,-61,18,-61,30,-38,0,-35,-30,-38],coat,ink,2.5);
  for(let i=-2;i<=2;i++)line([i*8,-58,i*11,-40],b,1.7);
  line([-25,-42,0,-40,26,-42],a,2.4);
  shape('M-22 -82 L-12 -94 L12 -94 L22 -82 L18 -65 L24 -55 Q0 -49 -24 -55 L-18 -65Z',
    vert(-95,42,WHITE,rose?'#ffe5ed':'#d4f0ff','#9488c2'),ink,2.5);
  poly([-21,-86,21,-86,0,-64],coat,ink,1.4);
  line([-13,-84,0,-71,13,-84],a,2.3);
  starPin(0,-68,7,rose?'#ffb51c':'#14bfc4',ink);
  g.save();g.translate(0,-115);g.rotate(-s*.07);
  if(rose)for(const j of [-1,1]){
    g.save();g.scale(j,1);g.rotate(s*j*.09);
    circle(36,-22,16,hair[2],ink,2.5);circle(36,-25,12,b);
    line([30,-30,36,-33,43,-31],hair[0],2.4);
    poly([34,-15,45,-8,47,11,39,6,34,15,28,-6],a,ink,1.6);
    g.restore();
  }
  shape('M-39 4 C-50 -57 38 -62 40 -4 L43 22 L30 18 L30 28 Q1 38 -24 26 L-37 30 L-34 16 L-44 21Z',vert(-43,83,...hair),ink,2.5);
  if(front){
    ellipse(0,4,32,28,skin);
    for(const j of [-1,1]){
      const x=j*16,iris=rose?'#af4788':'#2372b0';
      ellipse(x+4*j,14,6.8,3,'#ffafaf');
      ellipse(x,4,6.9,9,ink);ellipse(x,6,5.4,6.4,iris);circle(x,7,2.8,ink);
      line([x-7*j,0,x,-5,x+10*j,-6],ink,2);
      circle(x-2,0,2.6,WHITE);circle(x+3,8,1.4,WHITE);
    }
    shape('M-5 16 Q0 18 5 16 Q0 25 -5 16','#ff8298','#9f485a',1.1);
    shape(rose?'M-35 12 Q-44 -31 0 -37 Q39 -35 36 13 L28 -6 Q8 -7 4 -17 L6 -6 Q-15 -7 -20 -19 L-19 -6 L-29 -4Z':
      'M-35 17 Q-51 -34 4 -39 Q43 -37 34 15 L28 -8 L21 -4 L23 -15 L-2 -4 L5 -15 L-12 -7 L-27 -6Z',
      vert(-37,46,...hair),ink,1.6);
  }else{
    shape('M-34 -13 Q-46 9 -27 24 L-29 14 Q0 37 22 18 L30 25 Q43 3 35 -12',vert(-14,50,...hair));
    for(let i=-2;i<=2;i++)line([i*14,-6,i*13,8,i*11+2,20-Math.abs(i)*3],hair[2],1.5);
  }
  shape('M-29 -19 Q-12 -34 17 -26 L10 -22 Q-11 -26 -20 -16 L-21 -20Z',hair[0]);
  if(!rose){
    shape('M-37 -23 Q-26 -52 16 -51 L39 -35 L37 -21 Q-9 -35 -37 -23Z',vert(-51,31,'#5870b4','#212353'),ink,2.5);
    line([-30,-26,7,-30,35,-24],a,2.4);
    circle(25,-32,5,'#ffba65');
  }
  starPin(rose?-30:31,-10,9,a,ink);
  g.restore();
  g.save();g.translate(front?-15:0,0);g.rotate(front?.14:0);
  if(rose){
    g.translate(-13,-53);g.rotate(-.78+s*.04);
    box(1,-5,65,10,'#61416c',ink,2,2);line([1,-1,66,-1],a,2);
    box(58,-7,15,14,b,ink,3,2);
    shape('M9 -11 Q6 -20 -5 -14 C-22 -22 -31 -1 -22 7 C-16 23 -3 14 3 13 Q13 19 14 6 L12 -8Z','#ff5084',ink,2.6);
    circle(-6,1,8,'#641f4c','#ffdc94',2);line([-14,0,14,0],WHITE,1.5);
  }else{
    g.translate(0,-61);g.rotate(-.44+s*.05);
    box(-33,-11,66,22,'#232652',ink,3,2);rect(-29,-6,52,14,WHITE);
    for(let i=1;i<10;i++){rect(-29+i*5,-5,.7,13,ink);if(i%3)rect(-30+i*5,-6,3,8,ink)}
    rect(25,-6,4,9,b);line([-25,-8,-1,-8],b,1.4);
  }
  g.restore();g.restore();
}
// 方块伙伴采用三面立方体，跑动时四肢分别前后摆动。
function blockRunner(c,front,s,step,lean,glide){
  const fox=c.headShape==='fox',ink='#171339',b=c.bodyColor,a=c.accentColor;
  const light=fox?'#ffd291':'#e6caff',dark=fox?'#bd432f':'#5c399c';
  function cube(x,y,w,h,fill,top=light,side=dark,d=6){
    poly([x,y,x+d,y-d,x+w+d,y-d,x+w,y],top,ink,1.35);
    poly([x+w,y,x+w+d,y-d,x+w+d,y+h-d,x+w,y+h],side,ink,1.35);
    rect(x,y,w,h,fill);g.strokeStyle=ink;g.lineWidth=1.8;g.strokeRect(x,y,w,h);
  }
  g.translate(-3,-Math.abs(s)*4);g.rotate(lean+s*.018);
  for(const j of [-1,1]){
    const x=j*15-10,h=28-13*Math.max(0,j*step);
    if(!glide){cube(x,-37,18,h,b);cube(x-2,-38+h,22,10,'#323051');rect(x,-32+h,19,3,a)}
    g.save();g.translate(j*32,-73);g.rotate(glide?-j*1.24+glide.weight*.22:j*.18+s*.54);
    cube(-9,0,16,29,b);cube(-10,23,18,12,light);g.restore();
  }
  cube(-27,-77,54,46,b);cube(-21,-67,42,30,front?'#fff6e0':dark,light,dark,3);
  if(!front){
    g.save();g.translate(2,-42);g.rotate(s*.34);
    if(fox){cube(-7,-10,17,18,b);cube(4,-22,19,19,b);cube(13,-38,18,17,'#fff3de')}
    else cube(-11,-3,22,15,'#ffdef2');
    g.restore();
  }else starPin(0,-51,11,a,dark);
  cube(-31,-81,62,13,fox?'#098ca1':'#ec408c','#fff4b4');
  g.save();g.translate(0,-74);g.rotate(-s*.046);
  for(const j of [-1,1]){
    const x=j*24-10,top=fox?-67:-86;
    cube(x,top,20,fox?23:45,b);rect(x+4,top+5,12,fox?15:29,front?'#ff93a8':dark);
    if(fox)cube(x+(j<0?0:10),top-7,10,10,ink);
    else rect(x,top+8,20,4,a);
  }
  cube(-39,-49,78,48,b,light,dark,8);
  if(front){
    for(const j of [-1,1]){
      const x=j*21;rect(x-5,-33,10,16,ink);rect(x-4,-32,4,5,WHITE);
      rect(x-5,-20,9,3,fox?'#7c5840':'#473a89');rect(x-6,-15,13,5,'#ff9a9f');
      if(fox)rect(j<0?-38:25,-10,13,8,'#fff1db');
    }
    cube(-13,-18,26,17,'#fff3df','#ffefdc','#b87698',3);
    rect(-6,-18,12,6,ink);line([0,-11,0,-7,5,-7],ink,2);
  }else{
    rect(-37,-47,74,7,light);rect(-37,-7,74,5,dark);
    for(const j of [-1,1]){rect(j*28-4,-20,9,10,dark);rect(j*20-4,-14,9,10,dark)}
    if(!fox)starPin(4,-26,14,'#fff0ac','#7758bd');
  }
  g.restore();
}
// 皮肤用衣片裁剪纹样，不覆盖五官。换装时主体毛色和配件的配色一起变化。
const clothPath21=new Path2D('M-32 -16 Q0 -6 32 -16 L33 6 Q31 18 0 18 Q-31 18 -33 6Z');
function textile21(s){
  if(s.id==='clean24')return cleanCoat24(s);
  if(s.id==='memoir23')return scholar23(s);
  const p=s.pattern,a=s.accentColor,b=s.bodyColor,d=s.glowColor;
  rect(-40,-21,80,45,vert(-18,38,d,b,b,d));
  g.lineJoin=g.lineCap='round';
  if(p===0){
    for(let k=-2;k<=2;k++)for(let j=-1;j<=1;j++)circle(k*16+(j?6:0),12*j,3.6,a,WHITE,.7);
    shape('M0 10 Q-17 -2 -8 -7 Q-4 -10 0 -5 Q6 -11 10 -5 Q14 0 0 10Z',a,d,1.7);
  }else if(p===1){
    for(let j=-2;j<=2;j++)line([j*25-12,17,j*25+10,-18],col(a,.54),6);
    poly([1,-15,12,-15,3,-2,11,-3,-8,15,-2,3,-10,3],a,d,1.7);
  }else if(p===2){
    line([-36,-3,36,-3],a,2);line([-36,3,36,3],a,2);
    circle(0,0,13,d,a,1.5);circle(0,0,9,null,b,1);circle(0,0,5,a);
    g.save();g.rotate(time*2);circle(0,0,2,WHITE);line([5,-6,8,-10],WHITE,2);g.restore();
    if(s.id!=='suit21_2')for(const j of [-1,1])starPin(23*j,0,6,WHITE);
  }else if(p===3){
    for(const j of [-1,1]){
      for(let n=0;n<3;n++)poly([j*9,2+n*3,j*31,-13+n*7,j*26,-6+n*7],a);
    }
    poly([0,-14,11,-2,0,13,-11,-2],a,d,2);poly([0,-10,5,-3,0,4,-5,-3],WHITE);
  }else if(p===4){
    for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++)circle(j*16+(i?7:0),10*i,4.4,null,a,2);
    circle(0,0,10,a,d,1.3);
    for(let i=0;i<3;i++){g.rotate(TAU/6);line([0,-7,0,7],d,2)}
  }else if(p===5){
    for(let i=-3;i<=3;i++){
      line([i*12,-20,i*12,20],col(a,.62),4);line([-36,i*12,36,i*12],col(a,.74),4);
    }
    poly([0,-14,11,-2,0,12,-11,-2],d,a,2);starPin(0,-1,6,WHITE);
  }else if(p===6){
    for(const j of [-1,1]){
      line([j*23,-20,j*22,16],d,7);round20(j*16-8,-5,16,14,3,d,a,1.4);
      rect(j*16-7,-4,14,4,a);circle(j*16,2,1.4,WHITE);
    }
    line([0,-15,0,18],a,3);rect(-2,-8,4,6,WHITE);
  }else{
    for(let i=0;i<4;i++)for(let j=-3;j<=3;j++)circle(j*12+(i%2)*6,11-i*8,7,i%2?b:d,a,1.4);
    for(let j=-1;j<=1;j++)glint7(j*18,Math.sin(j+time)*4,4+Math.cos(time+j),WHITE,j);
  }
}
function coat21(s){
  g.save();g.lineWidth=3;g.strokeStyle='#22224d';g.stroke(clothPath21);g.clip(clothPath21);
  textile21(s);
  shape('M-35 -16 Q0 -4 35 -16',null,s.accentColor,5);
  shape('M-34 8 Q0 21 34 8',null,'#ffffff85',2);
  g.restore();
}
function shirt21(s,x,y,w){
  const ink='#100e39';g.save();g.translate(x,y);g.scale(w/92,w/92);
  const path='M-14 -29 L-31 -24 L-45 -4 L-29 5 L-24 0 L-24 27 Q0 32 24 27 L24 0 L29 5 L45 -4 L31 -24 L14 -29 Q-1 -15 -14 -29Z';
  shape(path,vert(-30,61,s.accentColor,s.bodyColor,s.glowColor),ink,3);
  g.save();g.translate(0,3);g.scale(.68,1);coat21(s);g.restore();
  shape('M-14 -28 Q0 -13 14 -28',null,s.glowColor,6);
  shape('M-14 -28 Q0 -13 14 -28',null,s.accentColor,3);
  for(const j of [-1,1])line([j*42,-7,j*29,0],s.accentColor,4);
  line([-22,24,0,26,22,24],s.accentColor,3);g.restore();
}
// 统一角色坐标，有限数量的装备在画布上直接跟随角色，不生成常驻粒子。
function actor(c,x,y,h,front,phase,moving=true,lean=0,glide=null){
  g.save();g.translate(x,y);g.scale(h/168,h/168);g.lineJoin=g.lineCap='round';
  const stride=moving?Math.sin(phase):0,step=moving?Math.cos(phase):0;
  const pet=c.pet21!=null,peng=c.headShape==='penguin',band=['guitar','keys'].includes(c.headShape);
  const sway=lean*.86+stride*.024,dy=Math.abs(stride)*3;
  const starBag24=c.wing?.id==='pack24';
  if(c.wing&&!starBag24){g.save();g.rotate(sway);accessory21(c.wing,0,-67-dy,210,front,time);g.restore()}
  g.save();
  if(pet)petRunner21(c,front,stride,step,lean,glide);
  else if(peng)penguin(c,front,stride,step,lean,glide);
  else if(band)bandRunner(c,front,stride,step,lean,glide);
  else blockRunner(c,front,stride,step,lean,glide);
  g.restore();
  g.save();g.translate(0,-dy);g.rotate(sway);
  if(c.suit){
    g.save();g.translate(0,band?-52:peng?-35:pet?-40:-53);
    g.scale(band?.58:peng?1.06:pet?.92:.79,band?.67:peng?.98:pet?.8:.9);
    coat21(c.suit);g.restore();
  }
  // 书包跟随躯干，背面盖在衣服上。正面只画肩带，保留角色和衣服的细节。
  if(starBag24){
    const k=peng?1:band?.69:pet?.89:.8,cy=peng?-38:band?-55:pet?-42:-51;
    if(front)packStraps24(cy,k,time);
    else littlePack24(0,cy,k,time);
  }
  if(c.hat){
    const y=peng?-158:band?-154:pet?-151:-132;
    g.save();g.translate(0,y);g.rotate(-stride*.05+.025*Math.sin(time*2));accessory21(c.hat,0,0,peng?89:band?69:75,front,time);g.restore();
  }
  g.restore();
  if(c.buddy){
    const angle=front?0:(mode.buddyTurn21||0)*Math.PI;
    const xx=Math.cos(angle)*(88+3*Math.sin(time*2)),yy=-120-87*Math.sin(angle)+Math.sin(time*3.7)*5;
    haze(xx,yy,30,col(c.buddy.ink21,.2));accessory21(c.buddy,xx,yy,46,front,time);
  }
  g.restore();
}








function heroRunner(c,x,y,scale,t){
  g.save();g.translate(x,y);g.scale(scale,scale);
  const a=c.accentColor,accent=c.glowColor;
  g.save();g.translate(0,151);g.scale(1,.15);haze(0,0,172,col(accent,.54));g.restore();
  ellipse(0,154,104,10,'#081338b3');ellipse(0,152,77,8,'#030c2bc7');
  const masc=c.headShape==='penguin',u=t%CONFIG.candyArt.wave;
  const hop=masc&&u<.59?Math.sin(u/.59*Math.PI)**1.2:0;
  const wobble=.035*Math.sin(t*2.8)+.062*hop;
  g.save();g.translate(0,150-hop*14);g.rotate(wobble);
  g.scale(1+.018*Math.sin(t*3.3),1-.014*Math.sin(t*3.3));
  actor(c,0,0,c.hat?263:masc?292:296,true,masc?.44+Math.sin(t*3.7)*.18:.68+Math.sin(t*3.7)*.26,true,masc?-.025:.085);g.restore();
  const p=[[148,-93,11],[-158,-69,8],[-120,-125,5],[151,-8,6],[-148,93,7],[112,117,8],[-116,97,3]];
  for(const [xx,yy,r]of p){
    const x0=xx+3*Math.sin(t*1.8+yy),y0=yy+6*Math.sin(t*2.3+xx),rad=r*(1+.15*Math.sin(t*5+xx));
    if(save.settings.flash)haze(x0,y0,r*2.82,col(xx<0?a:GOLD,.43));
    glint7(x0,y0,1.49*rad,xx<0?'#baffff':'#fff1aa',.17);
  }
  g.restore();
}
function backRunner(c,x,y,height,phase,moving=true,aim=null){
  ellipse(x,y+1,height*.26,height*.045,'#03031abd');
  actor(c,x,y,height,false,phase,moving,moving?clamp(run.vx/R.strafe,-1,1)*F.lean:0);
  if(aim!==null){
    g.save();g.translate(x+height*.11,y-height*.67);g.rotate(aim);
    glow(c.accentColor,6);line([0,0,0,-height*.46],c.accentColor,3);
    starPin(0,-height*.46,6,GOLD);unglow();g.restore();
  }
}
// 留存最近一小段真实运动轨迹，转向后尾光会沿经过的位置自然拐弯。
function sampleTrail(){
  const list=mode.wake??=[];
  if(!list.length||run.meters-list[0].m>=.12){
    list.unshift({x:run.x,m:run.meters,phase:run.phase});if(list.length>38)list.pop();
  }
}
// 冰刀沿地面侧蹬，再抬离冰面收回。左右脚相差半周期，身体移向承重脚。
// 鞋和冰痕读取同一相位，只改局部绘图坐标，不写入跑者位置或速度。
function skateFoot29(cfg,phase,side){
  const t=(phase/(TAU*cfg.beats)+(side===1?.5:0))%1;
  const u=clamp(t<.21?t/.21:(.5-t)/.29,0,1),extend=u*u*(3-2*u);
  const lift=Math.sin(Math.PI*clamp((t-.22)/.27,0,1))**2;
  return {t,extend,lift,x:side*(17+cfg.reach*extend-4*Math.max(0,-Math.sin(TAU*t)))};
}
function iceTrail29(p,h,e){
  const cfg=e.skate29,list=mode.wake||[],size=h/168,len=h*(.93+.24*(mode.boost||0));
  const a=e.a,b=e.b;
  g.save();g.translate(p.x,p.y);g.lineCap='round';
  g.save();g.scale(1,.21);haze(0,0,h*.53,col(b,.52));g.restore();
  for(const side of [-1,1]){
    const mark=skateFoot29(cfg,run.phase,side);
    let x=mark.x*size,y=0;
    // 抬起冰刀时留出断口。距离与实际位移使用同一条历史轨迹，转弯不拉直。
    for(let j=0;j<list.length;j++){
      const last=list[j],t=(run.meters-last.m)/4.4;
      if(t>1)break;
      const foot=skateFoot29(cfg,last.phase??run.phase,side);
      const xx=(last.x-run.x)*p.scale+foot.x*size*(1+.55*t),yy=t*len;
      const opacity=(1-t)*clamp(1-foot.lift*4,0,1);
      if(opacity>0&&yy>y){
        const stroke=[x,y,xx,yy];
        line(stroke,col(b,.24*opacity),h*.085);
        line(stroke,col(a,.69*opacity),h*.034);
        line(stroke,col(WHITE,opacity),Math.max(1.2,h*.012));
      }
      x=xx;y=yy;
    }
    if(!save.settings.flash||mark.t>.37)continue;
    const spark=seedRandom(side<0?912:709);
    for(let i=0;i<14;i++){
      const u=(mark.t-spark()*.18)/.19;
      if(u<0||u>1)continue;
      const dx=side*(.11+.35*spark()),xx=mark.x*size+dx*u*h;
      const yy=(.19*u-Math.sin(u*Math.PI)*(.06+.16*spark()))*h;
      line([xx,yy,xx+dx*.12*h,yy-2],col(i%3?a:WHITE,1-u),h*(.009+.013*spark()));
    }
  }
  g.restore();
}
function trail(c,x,y,h){
  const active22=EV[comboTier()],tier=active22.legacy,power=mode.speedFraction||.6;
  const a=tier?active22.a:c.accentColor,second=tier?active22.b:c.glowColor;
  const length=h*(.41+power*.31+tier*.061),width=h*.115;
  g.save();
  g.translate(x,y);
  const list=mode.wake||[];
  const spot=(t,side)=>{
    const old=list[Math.min(list.length-1,Math.floor(t*(14+power*15)))];
    return [(old?old.x-run.x:0)*C.focal/playerZ+width*side*(1+t*.74),length*t];
  };
  g.save();g.scale(1,.21);haze(0,0,h*.54,col(second,.49));g.restore();
  if(tier>=3){
    ellipse(0,-2,h*.46,h*.057,col(a,.22));
    g.save();g.scale(1,.21);circle(0,0,h*.44,null,a,3);g.restore();
  }
  for(const side of [-1,1]){
    const left=[],right=[];
    for(let i=0;i<=18;i++){
      const t=i/18,[u,v]=spot(t,side),w=(1-t)*h*(.018+tier*.006);
      left.push(u-w,v);right.unshift(u+w,v);
    }
    if(tier)glow(a,6);
    poly([...left,...right],vert(0,length,col(a,.97),col(second,.48),col(a,0)));unglow();
  }
  const r=seedRandom(337);
  for(let i=0;i<20+tier*3;i++){
    const t=(r()+run.meters*.095)%1,j=i%2?1:-1,[u,v]=spot(t,j),dx=(r()-.5)*h*(.13+t*.43);
    const k=u+dx,d=h*(.013+.017*r()),color=i%3?a:second;
    g.save();g.globalAlpha*=1-t;
    if(c.trailEffect==='bolts')starPin(k,v,d*1.5,color);
    else if(c.trailEffect==='ice')poly([k,v-d*2,k-d,v,k,v+d*2,k+d,v],color);
    else if(c.trailEffect==='fire')rect(k,v,d*1.5,d*1.5,color);
    else if(c.trailEffect==='wisp')circle(k,v,d,null,color,1.2);
    else poly([k,v,k+d*.6,v,k+dx*.24,v+d*3],i%5?a:'#ff6588');
    g.restore();
  }
  // 同一落脚相位触发短促火花和脚步声，无需维护额外粒子列表。
  const beat=run.phase/Math.PI,progress=beat%1;
  if(beat>=1&&progress<.76){
    const sign=Math.floor(beat)%2?1:-1;
    for(let i=0;i<7;i++){
      const px=width*sign+progress*(r()-.5)*h*.75,py=-Math.sin(progress*4)*h*.12*r();
      line([px,py,px+progress*5,py+3],col(i%2?a:WHITE,.85-progress),1.7);
    }
  }
  g.restore();
}
function runnerHeight(p){
  const original=Math.min(H*.25,Math.max(p.scale*R.playerHeight,Math.min(H*.208,W*.38)));
  if(W>=H)return original;
  return Math.min(original,(R.centers[1]-R.centers[0])*p.scale*CONFIG.mobile29.portraitLanes);
}
function paintPlayer(){
  const p=runnerFoot(),h=runnerHeight(p),c=avatar(),q=walls[0],tier=comboTier();
  g.save();
  if(q&&!q.resolved&&!q.preview){
    const overlap=wallBounds(q,0).bottom-(p.y-h);
    g.globalAlpha=1-.7*clamp(overlap/(h*.47),0,1);
  }
  const grade=growth();
  const scale=(mode.evo?.left>0?.64+.36*Math.min(1,(1-mode.evo.left/CONFIG.morphTime)*3.2)+.128*Math.sin(mode.evo.left/CONFIG.morphTime*Math.PI):1)*(1-.062*(mode.boost||0));
  if(EV[tier].skate29)iceTrail29(p,h*scale,EV[tier]);
  else{slipstream7(p,h,EV[tier].legacy);trail(c,p.x,p.y,h);wake22(p,h,tier)}
  if(tier>=3||grade){
    g.save();g.translate(p.x,p.y-h*.48);g.scale(.9,1.15);
    haze(0,0,h*.69,col(tier?EV[tier].a:c.glowColor,.29+.06*grade));
    g.restore();
  }
  const trailId=save.settings.trail;
  if(trailId&&CONFIG.trails[trailId]&&trailOpen(trailId))drawRibbon(trailId,p.x,p.y,h,false);
  if(mode.evo?.left>0){
    ignition13(p,h,tier);
    const t=1-mode.evo.left/CONFIG.morphTime,ink=EV[tier].a;
    g.save();g.translate(p.x,p.y-h*.4);g.globalAlpha*=1-t;
    if(save.settings.flash)haze(0,0,h*.8,col(ink,.54));flareRide(t,h,ink);
    for(let k=0;k<12;k++){const a=k*TAU/12+t,r=h*(.3+t*.8);starPin(Math.cos(a)*r,Math.sin(a)*r,h*.036,ink)}
    g.scale(1,.65);circle(0,0,h*(.28+t*.85),null,ink,4);g.restore();
  }
  if(tier||mode.boost){
    g.save();g.globalAlpha*=.12;
    const offset=clamp(run.vx/R.strafe,-1,1)*h*.24;
    if(Math.abs(offset)>2||mode.boost)ride(c,p.x-offset,p.y+h*.13,h*.96,run.phase-.6,tier);
    g.restore();
  }
  if(tier)ride(c,p.x,p.y,h*scale,run.phase,tier);
  else{g.save();g.translate(p.x,p.y);g.rotate(.135*clamp(run.vx/R.strafe,-1,1));g.scale(1+.039*(mode.boost||0),1-.058*(mode.boost||0));backRunner(c,0,0,h*scale,run.phase);g.restore()}
  if(grade){
    for(let i=0;i<grade;i++){
      const t=(i-(grade-1)*.5)*.48;
      starPin(p.x+Math.sin(t)*h*.48,p.y-h*(1.09-.12*Math.abs(t))+Math.sin(time*3+i)*2,h*.044,[CYAN,GOLD,PINK][i],WHITE);
    }
  }
  g.restore();
}
function runnerFoot(){return roadPoint(run.x,0,playerZ)}
// q.z 是离跑者的剩余米数，转到相机坐标只加一次 playerZ。绘制、引导线和点选共用边界。
function wallBounds(q,i){
  const p=roadPoint(R.centers[i],0,playerZ+q.z);
  const w=R.wallWidth*p.scale,h=R.wallHeight*p.scale;
  return {x:p.x-w/2,y:p.y-h,w,h,cx:p.x,bottom:p.y,scale:p.scale};
}
function wallOpacity(q){
  const t=clamp((q.lead-q.z)/R.fadeMeters,0,1);
  const fadeIn=t*t*(3-2*t);
  if(!q.resolved)return fadeIn;
  // 穿过后墙继续随路面移出视野，避免越过相机时反向放大。
  const hold=q.chosen>=0&&q.chosen!==q.correct?R.impactTime:0;
  return (q.skipOpacity??fadeIn)*clamp(1-(q.age-hold)/R.fadeSeconds,0,1)*clamp(1+q.z/(playerZ*.25),0,1);
}
// 同组采用统一字号。先按最长答案量宽，长词再单独压缩字宽。
function wallFont(q){
  const {w,h,scale}=wallBounds(q,0),latin=q.labels.every(t=>/^[a-z]+$/i.test(t));
  const face=latin?NUM:FONT,limit=w-Math.min(w*.12,22);
  const size=Math.min(42,R.wordSize*scale,h*.395);
  font(size,700,face);
  const widest=Math.max(...q.labels.map(v=>g.measureText(v).width));
  return {face,limit,size:Math.min(size,Math.max(Math.min(15,size),size*limit/(widest*(latin?.83:1))))};
}
function wall(q,i,style,labels){
  if(q.hidden.includes(i)&&!q.resolved)return;
  const selected=!q.resolved&&getChoice(q)===i,ok=q.resolved&&q.correct===i,bad=q.resolved&&q.chosen===i&&!ok;
  if(ok&&q.chosen===i)return;
  const panel=wallBounds(q,i),{w,h}=panel;
  let x=panel.x,y=panel.y;
  const hot=hover==='wall'+i&&!q.resolved&&getChoice(q)<0;
  const edge=ok?GOOD:bad?PINK:selected?GOLD:hot?WHITE:scene().accent;
  g.save();
  g.globalAlpha=style.opacity;
  if(plaque20(q,i,panel,edge,selected,style.opacity,style,labels)){g.restore();return}
  if(q.resolved){
    if(!ok)g.globalAlpha*=Math.max(0,1-q.age/(bad?R.feedback:R.feedback*.38));
    if(bad&&save.settings.shake)x+=Math.sin(q.age*63)*6;
  }else{
    // 触屏只沿上下扩大热区，中心随墙移动，水平方向不会选中相邻墙。
    const touchH=touchDevice?Math.max(h,R.touchHeight):h;
    area('wall'+i,'选择 '+q.labels[i],x,y+(h-touchH)/2,w,touchH,()=>aimWall(i));
  }
  const strong=selected||ok||bad;
  const tint=ok?'#07533d':bad?'#791535':selected?'#573040':'#11446b';
  const foot=y+h,trim=clamp(h*.052,1.25,7),bright=strong?WHITE:edge;
  const side=panel.cx>W/2?-1:1,thick=clamp(h*.063,1,8);
  // 从墙脚投射一片光，不镜像文字。发光边框不会改变真实的判定范围。
  const dy=Math.min(.54*h,64),dx=(panel.cx-W*.5)*dy/Math.max(1,foot-horizonY);
  const reflection=vert(foot,dy,col(edge,strong?.36:.23),col(edge,.07),col(edge,0));
  poly([x,foot,x+w,foot,x+w*1.1+dx,foot+dy,x-w*.1+dx,foot+dy],reflection);
  for(const j of [0,1]){
    const left=x+j*w;
    poly([left-trim*.6,foot,left+trim*.6,foot,left+dx+(j-.5)*w*.21,foot+dy],col(edge,strong?.29:.19));
  }
  const b=Math.min(w*.061,h*.089),z=side*thick;
  box(x+z,y-thick*.4,w,h,'#050d23',col(edge,.49),b,1);
  if(strong||w>56)glow(col(edge,strong?.79:.48),strong?13:6);
  box(x,y,w,h,vert(y,h,tint,'#070e27fc',tint),edge,b,strong?2.4:1.35);
  unglow();
  // 玻璃斜面、内侧描线及边角的独立发光片。
  if(w>40){
    const inset=Math.min(5,w*.034);
    box(x+inset,y+inset,w-2*inset,h-2*inset,null,col(edge,strong?.54:.31),b*.68,.9);
    poly([x+inset,y+b,x+b,y+inset,x+w*.86,y+inset,x+inset,y+h*.32],col(edge,.099));
    if(w>78){
      for(let k=1;k<6;k++){
        const v=y+h*k/6;
        line([x+inset,v,x+w-inset,v],col(edge,.05),.9);
      }
      for(const j of [-1,1]){
        const u=x+w*.5+j*w*.494;
        line([u,y+h*.27,u,y+h*.73],col(edge,.46),Math.max(1,trim*.48));
      }
    }
    line([x,y+b*1.95,x,y+b,x+b,y,x+w*.193,y],bright,Math.max(1.25,trim*.49));
    line([x+w,foot-b*1.95,x+w,foot-b,x+w-b,foot,x+w*.807,foot],bright,Math.max(1.25,trim*.49));
  }
  rect(x+b,foot-trim,w-2*b,trim,strong?edge:col(edge,.65));
  if(!q.resolved&&w>48)facet13(x,y,w,h,b,edge,selected);
  if(strong){
    const pos=.5+.34*Math.sin(time*5.4);
    rect(x+w*(pos-.1),foot-trim,w*.2,Math.max(1,trim*.56),WHITE);
    line([x+w*.3,y,x+w*.7,y],edge,Math.max(2,trim*.56));
  }
  if(selected){
    const size=clamp(w*.096,4.7,12),cx=x+w*.5,yy=y-4+Math.sin(time*5)*1.7;
    poly([cx-size,yy-size,cx+size,yy-size,cx,yy],GOLD,'#734821',1);
  }
  if(ok&&q.chosen>=0){
    const r=clamp(w*.089,8,15),cx=x+w*.5;
    circle(cx,y-r-4,r,GOOD,'#085442',1.2);icon('check',cx,y-r-4,1.38*r,'#04293d');
  }
  if(bad){
    // 裂纹集中在两角，避开中央文字。关闭镜头抖动时面板也保持稳定。
    for(let j=0;j<2;j++){
      const ax=j?x+w:x,ay=j?foot:y,ux=j?-w:w,uy=j?-h:h;
      line([ax,ay,ax+ux*.22,ay+uy*.13,ax+ux*.19,ay+uy*.19,ax+ux*.36,ay+uy*.31],'#ff849aaa',1.25);
      line([ax+ux*.22,ay+uy*.13,ax+ux*.31,ay+uy*.08,ax+ux*.36,ay+uy*.13],'#ffbdc478',1);
    }
  }
  // 将四个词作为最后一层绘制，贴近碰撞点时仍能看清。
  const alpha=g.globalAlpha;
  labels.push(()=>{
    g.save();g.globalAlpha=alpha*(q.revealed||q.resolved||q.z<=F.readDistance?1:clamp((q.elapsed-CONFIG.recallTime+.48)/.48,0,1));
    font(style.size,700,style.face);g.textAlign='center';g.textBaseline='middle';
    const text=q.labels[i],tx=x+w*.5,ty=y+h*.5;
    const foot=runnerFoot(),height=runnerHeight(foot);
    if(!q.resolved&&y+h>foot.y-height*(baseTier22()>=4?1.55:1.12)&&Math.abs(foot.x-tx)<w*.5+height*(baseTier22()>=4?1.26:.69)){
      box(x+1,y+1,w-2,h-2,selected?'#322037ec':'#061029eb',edge,b,selected?2.2:1.1);
      g.lineJoin='round';g.lineWidth=Math.max(3,style.size*.19);g.strokeStyle='#07112b';
      g.strokeText(text,tx,ty,style.limit);
    }
    g.fillStyle=bad?'#ffd8e4':strong?edge:WHITE;g.fillText(text,tx,ty,style.limit);
    g.restore();
  });
  g.restore();
}
// 命中点用屏幕比例记录，过墙后不再追逐已经离开镜头的平面。
function impactWave(){
  const q=mode.feedback?.q;
  if(!q?.impact||q.age>=F.shockTime)return;
  const right=q.correct===q.chosen,t=q.age/F.shockTime;
  const {x,y,r}=q.impact,k=r*Math.min(W,H),tint=right?GOOD:PINK;
  const rad=k*(.28+1.32*(1-(1-t)**3));
  g.save();g.translate(x*W,y*H);g.globalAlpha=(1-t)**1.6;
  if(save.settings.flash)haze(0,0,rad*1.5,col(tint,.43));
  if(right){
    g.lineWidth=2+3*(1-t);g.strokeStyle=col(tint,.8);
    for(let i=0;i<6;i++){
      const start=i*TAU/6+.5*t;
      g.beginPath();g.arc(0,0,rad,start,start+.88);g.stroke();
    }
    circle(0,0,rad*.79,null,'#cefff5a6',1.2);
    g.translate(0,k*.65);g.scale(1,.18);circle(0,0,rad*1.46,null,tint,6);
  }
  g.restore();
}
function drawShards(){
  for(const p of particles){
    const u=p.size;
    g.save();g.translate(p.x,p.y);g.globalAlpha=Math.min(1,p.life*2.3);
    if(p.streak)line([0,0,-p.vx*.047,-p.vy*.047],col(p.color,.65),.28*u);
    g.rotate(p.angle);
    poly([-u,-u*.33,u*.84,-.1*u,u*.31,u*.92,-u*.26,u*.4],p.color);
    poly([-u,-u*.33,u*.84,-.1*u,-u*.26,u*.4],'#ffffff78');
    line([-u,-u*.33,u*.84,-.1*u],'#ffffffce',.95);g.restore();
  }
}
// 视差沿用实跑距离。列车、桥与路灯按路程驶入视野，画面装饰不产生碰撞。
function passage13(){
  const {sector,trainPeriod,weather}=CONFIG.journey,m=run.meters,t=baseTier22(),decor=scene().decor;
  const [a,b]=palette7(),city=decor==='city'&&!t;
  if(city){
    const z=70-(m%trainPeriod)*.2;
    if(z>4){
      const p=roadPoint(0,6.9,z),s=p.scale,xx=(m%trainPeriod)*.92-156;
      g.save();g.globalAlpha=clamp((z-4)/7,0,.94)*clamp((70-z)/3,0,1);
      g.translate(p.x,p.y);g.scale(s,s);g.rotate(-.046);
      rect(-160,0,320,.74,'#10113a');line([-160,0,160,0],b,.08);line([-160,.55,160,.55],a,.075);
      for(const sign of [-1,1]){
        poly([sign*10,.62,sign*15,.62,sign*13,3,sign*13,40,sign*11.6,40,sign*11.6,3],'#171038');
        line([sign*11,.9,sign*12.1,3.2,sign*12.1,40],'#6744a1',.16);
      }
      for(let i=0;i<7;i++){
        const x=xx-i*10;
        if(Math.abs(x*s)>W*.7+180)continue;
        g.save();g.translate(x,0);
        shape('M-5 -.22 L-5 -1.73 Q-5 -2.32 -4 -2.32 L2 -2.32 Q3.2 -2.32 5 -.74 L4 -.22Z',vert(-2.32,2.18,'#cfddff','#6867ad','#191f48','#e26999'),'#080e29',.1);
        rect(-4.8,-1.96,7.9,.97,'#061439');
        for(let k=0;k<6;k++)rect(-4.58+k*1.25,-1.88,.91,.64,k%3?'#6adeff':'#e2f3ff');
        line([-4.7,-.69,4.45,-.69],b,.15);if(i===0)haze(4.4,-.63,1.95,'#fff8c7');g.restore();
      }
      g.restore();
    }
    const base=Math.floor(m/sector);
    for(let n=7;n>=0;n--){
      const z=100-(m%sector)+n*7;if(z>102||z<3)continue;
      const p=roadPoint(0,0,z),s=p.scale;
      g.save();g.translate(p.x,p.y);g.scale(s,s);
      g.globalAlpha=clamp((102-z)/24,0,1)*clamp((z-3)/4,0,1);
      const light=(base+n)%2?a:b;
      for(const sign of [-1,1]){
        g.save();g.scale(sign,1);
        line([9,1,9,-7,6.4,-10,0,-10],'#0d132d',1.05);
        line([8.7,0,8.7,-6.9,6.2,-9.69,0,-9.69],light,.105);
        line([8.97,-5.55,8.97,-7,6.44,-9.92,4.79,-9.92],WHITE,.093);
        for(let j=0;j<3;j++)line([7.16+.38*j,-9.65+.43*j,6.85+.38*j,-9.29+.43*j],light,.22);
        g.restore();
      }
      g.restore();
    }
  }
  const r=seedRandom(271);
  g.save();
  for(let j=0;j<weather*paintBudget13.ratio;j++){
    const u=r(),v=r(),depth=.2+r()*.8;
    const x=((u+1.5+Math.sin(time*.48+j)*.027-camX*.012*depth)%1)*W;
    const y=((v+time*.087*depth+m*.00085)%1)*H;
    if(city)line([x,y,x-depth*2,y+depth*13],col('#acccff',.27*depth),.9);
    else if(t===6||decor==='heat'){const size=.5+depth*2;circle(x,H-y,size,col('#ffdd81',.68*depth));if(j%6===0)haze(x,H-y,size*6,'#ff602865')}
    else if(decor==='bubbles')circle(x,H-y,depth*5,null,'#89fcff81',1);
    else if(decor==='snow'||t===4)circle(x,y,depth*1.66,'#ffffff8a');
  }
  g.restore();
}
function surface13(){
  const [a,b]=roadInks20(),near=floorNear20(),gq=paintBudget13.ratio;
  g.save();g.globalCompositeOperation='lighter';
  // 梯形反光投到地面，锁定某面墙时增加琥珀光晕。倒影不写文字，避免视觉上多出四个答案。
  const q=walls[0];if(q&&!q.preview&&q.z>0&&q.z<38){
    const z=playerZ+q.z,opacity=clamp((38-q.z)/14,0,1),sel=getChoice(q);
    const p=roadPoint(0,0,z),h=Math.max(6,p.scale*1.12);
    for(let i=0;i<R.centers.length;i++){
      if(q.hidden?.includes(i))continue;
      const center=R.centers[i],x=p.x+center*p.scale,width=p.scale*R.wallWidth;
      const c=i===sel?GOLD:scene().accent;
      poly([x-.49*width,p.y,x+.49*width,p.y,x+.52*width,p.y+h,x-.52*width,p.y+h],vert(p.y,h,col(c,opacity*(sel===i?.4:.21)),col(c,0)));
      if(gq>.68){
        g.save();g.translate(x,p.y);g.scale(1,.33);haze(0,0,width*.78,col(c,opacity*.48));g.restore();
      }
    }
  }
  const r=seedRandom(18590);
  for(let i=0;i<80*gq;i++){
    const side=i%2?1:-1,c=side===1?b:a;
    const z=near+((r()*32-run.meters%32+32)%32),xx=side*(3.86+r()*3.97);
    const pos=roadPoint(xx,0,z);
    const size=pos.scale*(.025+.51*r()),height=.41+r()*1.48,alpha=.042+.17*r();
    if(pos.y>H||pos.x<0||pos.x>W)continue;
    rect(pos.x-size*.5,pos.y,size,height,col(i%4?c:WHITE,alpha));
  }
  g.restore();
}

// 收低背景反差，确保玻璃、文字和选中标记最后绘制。
function focus13(){
  const q=walls[0];if(!q||q.preview)return;
  const k=q.resolved?Math.max(0,1-q.age*3.5):clamp(q.elapsed*2.8,0,1);
  if(k<=0)return;
  const v=k*CONFIG.journey.focus;
  rect(0,0,W,H,vert(0,H,col('#070b21',v*.39),col('#06081c',v),col('#030621',v*.87),col('#04051c',v*.28)));
}
function facet13(x,y,w,h,b,c,selected){
  // 倒角的反光限于面板上下缘，中央留给文字。
  g.save();g.translate(x,y);
  const u=w*(.14+.72*(.5+.5*Math.sin(time*1.42+x*.004)));
  poly([b,2,w-b,2,w-b*1.5,h*.067,b*1.4,h*.067],gradient(0,0,w,0,[col(c,.06),col(WHITE,.44),col(c,.04)]));
  line([u-w*.105,2,u+w*.105,2],col(WHITE,.7),1.3);
  if(selected){
    const r=h*.082;
    for(const s of [-1,1]){
      const xx=w*(.5+s*.43);line([xx,h*.5-r,xx-s*r*.54,h*.5,xx,h*.5+r],WHITE,1.75);
    }
  }
  g.restore();
}
// 正确选择的星星飞入背包。巩固阶段另有两颗伴星；计算式动画不创建常驻实体。
function transfer13(){
  const q=mode.feedback?.q;if(!q?.impact||q.chosen!==q.correct||!save.settings.flash)return;
  const u=q.age/CONFIG.journey.starFlight;if(u>=1)return;
  const p=runnerFoot(),h=runnerHeight(p),x=q.impact.x*W,y=q.impact.y*H,tx=p.x,ty=p.y-h*.35;
  for(let j=0;j<(q.starEarned?3:1);j++){
    const k=clamp((u-j*.085)*1.3,0,1);if(!k||k===1)continue;
    const xy=t=>[mix(x,tx,t)+Math.sin(Math.PI*t)*h*(j===1?-.55:j===2?.63:.33),mix(y,ty,t)-Math.sin(Math.PI*t)*h*(1.12-j*.18)];
    for(let n=5;n>0;n--){
      const [sx,sy]=xy(Math.max(0,k-n*.032));circle(sx,sy,(6-n)*.89,col(GOLD,.68-n*.12));
    }
    const [sx,sy]=xy(k);
    haze(sx,sy,h*.29,'#ffbe327d');g.save();g.translate(sx,sy);g.rotate(k*TAU);
    starPin(0,0,clamp(h*.098,7,19),GOLD,WHITE);g.restore();
  }
}

// 慢设备只降低远景的采样率。实际尺寸与投影、碰撞坐标和所有文字仍使用同一个坐标系。
const paintBudget13={ratio:1,last:0,slow:0,fast:0,screen:null};
function pace13(now){
  const p=paintBudget13,o=CONFIG.paint13;
  const elapsed=now-p.last;p.last=now;
  if(gameState!=='RUN'&&!mode.show||document.hidden||elapsed>240||elapsed<=0){
    p.slow=p.fast=0;return;
  }
  if(elapsed>o.slow){
    p.slow++;p.fast=0;
    if(p.slow>=o.window){p.ratio=Math.max(o.min,p.ratio-o.step);p.slow=0}
  }else{
    p.slow=Math.max(0,p.slow-1);
    p.fast=elapsed<o.fast?p.fast+1:0;
    if(p.fast>o.recover){p.ratio=Math.min(1,p.ratio+o.step);p.fast=0}
  }
}

// 海、空、星海不再绘制桥面、护栏和道路投影。装饰按世界距离向镜头掠过，
// 与答题墙共用同一消失点和镜头，不参与碰撞。静景只有当前一张离屏缓存。
let plate22=null;
function cloud22(x,y,sx,sy,light,shade){
  g.save();g.translate(x,y);g.scale(sx,sy);
  shape('M-1 .09 Q-1 -.26 -.73 -.29 Q-.62 -.66 -.35 -.57 C-.16 -1.15 .29 -1.18 .44 -.63 Q.72 -.72 .77 -.28 Q1 -.24 1 .07 Q.8 .5 .48 .32 Q.16 .55 -.2 .41 Q-.52 .53 -.64 .27 Q-.94 .37 -1 .09Z',vert(-1,1.44,light,light,shade));
  shape('M-.95 .06 Q-.67 -.08 -.57 .11 Q-.34 -.25 -.04 .08 Q.34 -.22 .52 -.06 Q.88 -.16 .99 .06 Q.82 .47 .46 .3 Q.13 .55 -.26 .37 Q-.49 .48 -.65 .25 Q-.89 .3 -.95 .06Z',col(shade,.47));
  g.restore();
}
function cloudPalette22(e){
  return e.ride22==='dragon'?['#0d174a','#226985','#f9eabb','#72e2da','#105677','#fffbdc','#4cb6b2']:
    e.legacy===6?['#200d47','#aa3770','#ffdb73','#f99668','#461443','#fff9bd','#ea685c']:
    e.ride22==='butterfly'?['#472888','#ea83c0','#ffefbf','#f3b6e2','#7749bc','#fff9f9','#f09ad4']:
    ['#0d42a1','#38aff5','#ffecae','#bde9ff','#3268c1','#fffdf5','#92ccff'];
}
function realmPlate22(e){
  const r=seedRandom(2819+e.at),m=Math.min(W,H),v=horizonY,h=H;
  if(e.realm==='sea'){
    const deep=e.ride22==='whale';
    rect(0,0,W,h,vert(0,h,...(deep?['#128fb8','#1054a0','#202b78','#110e54','#090c37']:['#45ecdd','#168dbc','#07518e','#112d77','#0a1447'])));
    // 从水底仰看的波面。高光弧线逐层收窄至深处的消失点。
    haze(W*.34,-.02*h,m*.58,deep?'#6fc9ffa8':'#eaffffbd');
    for(let k=0;k<190;k++){
      const t=r(),x=r()*W,y=h*.173*t,len=(.012+r()*.146)*W*(1-t*.64);
      ribbon7(x-len,y,x,y-h*(.017+r()*.058)*(1-t*.73),x+len,y+3,m*(.003+r()*.019),'#afffff',(.17+r()*.51)*(1-t*.85));
    }
    for(let i=0;i<3;i++)for(const s of [-1,1]){
      const pts=[0,H],step=W*.032;
      g.save();if(s>0){g.translate(W,0);g.scale(-1,1)}
      const top=(.29+.138*i)*H;
      for(let j=0;j<=18;j++){
        const x=step*j,y=top+H*(r()*.119+.124*Math.sin(3+j*.23)+.19*j/18);
        pts.push(x,y,x+step*.56,y-7);
        if(j%3===0)ellipse(x,y,step*.75,step*.18,['#236fa1','#14528c','#182b6c'][i]);
      }
      pts.push(W*.59,H);
      poly(pts,vert(top,H-top,['#196495','#103c78','#131e57'][i],'#07113c'));g.restore();
    }
    // 近处海床上的折光纹，中央保持低反差。
    for(let j=0;j<220;j++){
      const x=r()*W,y=H*(.52+r()*.53),s=m*(.012+r()*.091);
      ribbon7(x-s,y,x,y-s*.44,x+s,y,s*.19,'#22fff0',r()*.16);
    }
    for(let i=0;i<320;i++)circle(W*r(),h*r(),r()*1.7,col('#b1fff6',r()*.5));
  }else if(e.realm==='air'){
    const [top,mid,sun,water,deep,cloud,base]=cloudPalette22(e);
    rect(0,0,W,H,vert(0,H,top,mid,sun,water,deep,deep,top));
    const x=W*.736,y=v*.72,d=m*.093;
    haze(x,y,d*4,'#fff6c99e');circle(x,y,d,vert(y-d,d*2,'#fffef0',sun));
    for(let j=0;j<54;j++){
      const x=W*r(),y=v*(.33+r()*.91);
      ribbon7(x-W*.08,y,x,y-r()*H*.026,x+W*.15,y-2,r()*m*.018,cloud,r()*.6);
    }
    for(let i=0;i<5;i++){
      const scale=.073+.028*i,n=Math.ceil(1/scale);
      g.globalAlpha=.53+i*.102;
      for(let j=0;j<=n;j++){
        const u=(j+r()*.37)/n,x=W*u,y=v+H*(.065+.114*i-.112*Math.abs(u-.5)*2);
        cloud22(x,y+r()*H*.064,W*scale*(1+r()*.33),H*scale*(.36+.46*r()),cloud,i<3?base:deep);
      }
    }g.globalAlpha=1;
    rect(0,v,W,H-v,vert(v,H-v,col(top,0),col(top,.08),col(top,.35),col(top,.75)));
  }else{
    const royal=e.ride22==='royal',ice=e.ride22==='ufo';
    rect(0,0,W,H,vert(0,H,'#060724',royal?'#411562':'#2a135b','#0e1853','#040826'));
    // 斜向星云、分层星团、恒星光芒。只在场景切换时预绘。
    for(let j=0;j<44;j++){
      const u=r(),x=W*u,y=H*(.47-.44*u+.21*(r()-.5));
      haze(x,y,(.07+r()*.22)*m,col(j%3===0?e.a:j%3===1?'#7f45ec':e.b,.05+r()*.145));
    }
    for(let i=0;i<1250;i++){
      const x=r()*W,y=r()*H,s=r()**5*1.6+.35;
      circle(x,y,s,col(i%5?WHITE:e.a,.2+.8*r()));
      if(i%59===0)glint7(x,y,3+5*r(),i%3?WHITE:e.a,.09);
    }
    if(royal){
      // 螺旋星系的旋臂向核发光。
      g.save();g.translate(W*.215,v*.64);g.rotate(-.48);g.scale(1,.41);
      const radius=m*.215;
      for(let i=0;i<1500;i++){
        const u=r(),d=radius*u,k=u*5+i%3*TAU/3+r()*.49;
        circle(Math.cos(k)*d,Math.sin(k)*d,.45+1.9*r(),col(i%2?e.a:'#ffd4ef',.77-.57*u));
      }
      haze(0,0,radius*.67,'#ffe692dd');haze(0,0,radius*.3,WHITE);g.restore();
    }else{
      const x=W*.167,y=v*.74,rad=m*(ice?.097:.126);
      haze(x,y,rad*2.1,col(e.b,.33));
      circle(x,y,rad,pearly(x-rad*.69,y-rad*.62,rad*1.91,[WHITE,ice?'#cdffff':'#ffb679',ice?'#3694ca':'#894079','#2d1c52','#090d2e']));
      g.save();g.translate(x,y);g.rotate(-.41);g.scale(1,.22);
      for(let j=0;j<6;j++){g.beginPath();g.arc(0,0,rad*(1.26+j*.071),-.22,Math.PI+.22);g.strokeStyle=col(j%2?e.a:WHITE,.37+r()*.5);g.lineWidth=rad*.038;g.stroke()}g.restore();
    }
    // 行星弧面位于玩家下方，保留真正的星空纵深。
    const rad=Math.max(H*1.28,W*1.04),x=W*.6,y=H*.626+rad;
    const band=g.createRadialGradient(x,y,rad-m*.46,x,y,rad+m*.07);
    ['#080d32','#172267','#1544a3','#4098db','#aeffff','#52c3ff35','#489dff00'].forEach((c,i)=>band.addColorStop([0,.48,.76,.846,.866,.9,1][i],c));
    rect(0,0,W,H,band);
    g.save();g.beginPath();g.arc(x,y,rad-m*.016,0,TAU);g.clip();
    for(let j=0;j<180;j++){
      const xx=r()*W,yy=H*(.63+r()*.42),sz=m*(.025+r()*.17);
      ribbon7(xx-sz,yy+7,xx,yy-sz*.26,xx+sz,yy,sz*.12,WHITE,.08+r()*.26);
    }g.restore();
  }
}
function shoal22(e,m,z){
  // 鱼群有前后层次，尾鳍绕尾柄摆动；水母有独立的收缩周期。
  const deep=e.ride22==='whale',r=seedRandom(714);
  if(deep)whale7(W*(.8+.052*Math.sin(time*.42)),H*.203,m*.315,time);
  for(let j=0;j<2;j++)for(let k=0;k<7;k++){
    const dir=j?1:-1,bob=Math.sin(time*2+k*1.7+j);
    const x=W*(.5+dir*(.226+.27*r()+.044*Math.sin(time*.61+4*j))),y=H*(.17+.19*r()+.02*bob);
    const size=m*(.008+.014*r());
    g.save();g.translate(x,y);g.scale(-dir*size,size);g.rotate(bob*.09);
    const body=j?'#ffb353':'#5cf7eb';
    poly([-.66,0,-1.55-.23*bob,-.57,-1.45,.57],body);
    ellipse(0,0,1,.47,body);ellipse(-.32,0,.13,.43,'#fff9e7');circle(.51,-.07,.11,'#1a355a');g.restore();
  }
  if(!save.settings.flash)return;
  g.save();g.globalCompositeOperation='lighter';
  for(let j=0;j<10;j++){
    const x=r()*W+Math.sin(time*.43+j)*m*.04,sz=m*(.016+.063*r()),sway=m*(r()-.58)*.72;
    poly([x,0,x+sz,0,x+sz*2.95+sway,H*.8,x+sway-sz,H*.8],vert(0,H*.8,'#bffaff28','#95eefa0d','#80eaff00'));
  }g.restore();
}
function reef22(n,t,side){
  const a=n%2?'#ff799a':'#fcaa55',b=n%2?'#ad327d':'#dd5774';
  g.lineCap='round';g.lineJoin='round';
  if(n%3===0){
    g.translate(.4,-4.1+.38*Math.sin(t+n));g.scale(1.2,1.1+.11*Math.sin(3*t+n));
    for(let j=-2;j<=2;j++){
      g.save();g.translate(j*.35,.2);g.rotate(.17*Math.sin(3*t+j));shape('M0 0 Q-.36 .67 -.1 1.25 T-.04 2.37',null,'#8dfaffaf',.066);g.restore();
    }
    shape('M-1.17 .39 Q-1.17 -1.16 0 -1.22 Q1.17 -1.16 1.17 .39 Q.67 .15 0 .37 Q-.84 .16 -1.17 .39Z',vert(-1.28,1.7,'#e7ffff','#d880ffa1','#5bceffb3'),'#acfaff',.045);
    ellipse(-.42,-.73,.29,.115,'#ffffffcf');return;
  }
  ellipse(1,.58,2.3,1.22,'#133963');ellipse(.5,.15,1.42,.66,'#145180');
  for(let i=0;i<5;i++){
    g.save();g.translate(.5+i*.45,.48);g.rotate(.2*Math.sin(t*1.7+i+n)+i*.13);
    g.scale(.86,.65+.31*(1+Math.sin(i*7+n)));
    shape('M0 0 Q-.47 -1 -.2 -1.87 Q.04 -2.67 -.3 -3.8 Q.61 -3.05 .28 -1.95 Q-.06 -1.11 .47 0Z',i%2?'#21d9ad':'#159ba6');g.restore();
  }
  g.save();g.rotate(.071*Math.sin(t*1.3+n));g.scale(.84,n%3===1?.95:1.34);
  for(const trail of [[0,0,.05,-1.51,-.26,-2.07,-.22,-2.8],[0,-.75,-.75,-1.06,-.77,-1.67],[0,-1.6,.69,-1.93,.81,-2.69],[.63,-1.91,1.21,-2.13,1.27,-2.42],[-.25,-2.1,-.74,-2.56]]){
    line(trail,b,.24);line(trail,a,.147);circle(trail.at(-2),trail.at(-1),.083,'#fff1ab')
  }g.restore();
}
function airMark22(e,n,t,s){
  const [,mid,,,deep,light,base]=cloudPalette22(e);
  if(n%3===1){
    g.translate(1.8,-2.2+Math.cos(n+t*.65)*.22);
    if(e.ride22==='dragon'){
      g.scale(.8,.8);
      for(let k=0;k<3;k++){
        g.save();g.translate(0,-1.4*k);g.scale(1-k*.14,1);
        rect(-.85,-1.2,1.7,1.44,'#68233e');
        for(let j=0;j<3;j++)rect(-.66+j*.5,-.91,.31,.61,'#fff1a2');
        shape('M-2 -1.39 Q-1 -1.03 0 -2.35 Q1 -1.03 2 -1.39 L1.4 -.92 L-1.4 -.92Z','#222450',GOLD,.057);g.restore();
      }
      line([0,-4.9,0,-5.8],GOLD,.097);
    }else{
      g.rotate(.073*Math.sin(n+t));g.scale(.89,.89);
      shape('M-.36 0 C-.36 -.92 -1.66 -1.57 -1.66 -2.79 C-1.66 -5.13 1.66 -5.13 1.66 -2.79 C1.66 -1.53 .36 -.92 .36 0Z',vert(-4.6,4.6,'#fff4ac',s<0?'#ff725c':'#f063ba','#ab3373'));
      shape('M-.14 -.04 C-.13 -1.24 -1.81 -3.62 0 -4.54 C1.81 -3.62 .13 -1.24 .14 -.04Z','#fff4c3');
      line([-.32,-.16,-.27,.55,.27,.55,.32,-.16],'#72355b',.053);rect(-.4,.44,.8,.48,'#9b4650');starPin(0,-2.54,.51,'#ff9166');
    }
  }else{
    g.translate(1.9,Math.sin(.62*t+n)*.32+.65);
    cloud22(0,0,3.25,1.65,light,base);cloud22(2.7,-.22,2.33,1.5,light,base);
    if(n%4===2)cloud22(.83,1.02,3.23,1.32,base,deep);
  }
}
function asteroid22(n,t,s){
  g.translate(.62,-1.7+Math.sin(n+t*.51)*2.7);
  if(n%4===0){
    g.rotate(.33*Math.sin(t*.54+n));
    for(const side of [-1,1]){
      rect(side>0?.48:-2.46,-.42,1.98,.84,'#696edf');
      for(let j=0;j<5;j++)rect(side*(.63+.367*j)-.142,-.35,.284,.7,'#1f336e');
    }
    box(-.61,-.62,1.22,1.24,'#fff4bf','#d77d45',.14,.082);circle(0,0,.36,'#162661',WHITE,.056);
    line([0,-.62,.23,-1.26],WHITE,.1);circle(.23,-1.26,.16,'#ff5777');return;
  }
  g.rotate(t*.24+n*4);const scale=.57+(n%5)*.163;g.scale(scale,scale);
  const rock=[-1.3,-.1,-.79,-1.13,.25,-1.39,1.22,-.66,1.29,.42,.41,1.17,-.61,.81];
  poly(rock,vert(-1.25,2.43,'#dcdbff','#665b97','#21184f'),'#413265',.055);
  poly([-1.3,-.1,-.37,-.57,.63,-.34,.35,.49,-.61,.81],'#4b4586');poly([.63,-.34,1.22,-.66,1.29,.42,.41,1.17],'#242654');
  ellipse(-.24,-.78,.27,.17,'#655691');ellipse(-.61,.1,.26,.21,'#353265');
}
function floatPath22(e){
  const near=floorNear20(),pitch=CONFIG.sky22.spacing,t=time,meters=run.meters;
  const m=Math.min(W,H),quality=paintBudget13.ratio;
  // 两边的海草、云朵与行星按照绝对里程编号，随透视连续靠近。
  for(let k=CONFIG.sky22.layers;k>0;k--){
    const z=k*pitch-meters%pitch,n=Math.floor(meters/pitch)+k;
    if(z<near*.66)continue;
    for(const side of [-1,1]){
      const idx=n*2+(side===1?1:0),x=side*(9.18+.77*(idx%5)),p=roadPoint(x,0,z),u=p.scale;
      if(p.x<-3*u||p.x>W+3*u)continue;
      g.save();g.translate(p.x,p.y);g.scale(side*u,u);
      g.globalAlpha=clamp((pitch*CONFIG.sky22.layers-z)/34,0,.96)*clamp((z-near*.66)/4,0,1);
      if(e.realm==='sea')reef22(idx,t,side);
      else if(e.realm==='air')airMark22(e,idx,t,side);
      else asteroid22(idx,t,side);
      g.restore();
    }
  }
  // 只有柔光引导线和掠过脚下的微光。没有硬质路面、中央车道线或护栏。
  const [a,b]=palette7(),air=e.realm==='air',sea=e.realm==='sea',stars=e.realm==='space';
  const q=walls[0],focus=q&&!q.resolved&&q.z<32;
  g.save();g.globalAlpha=focus?.67:.92;
  for(const side of [-1,1]){
    const c=side<0?a:b;
    const pt=[],inside=[];
    for(let i=0;i<=32;i++){
      const z=near/(.011+i/32),s=roadPoint(side*7.4,0,z),d=Math.sin(2.4*i/10+time*.77+side);
      pt.push(s.x+s.scale*.23*d,s.y);
      inside.unshift(s.x-side*s.scale*(1.46+.26*d),s.y)
    }
    poly(pt.concat(inside),vert(horizonY,H-horizonY,col(c,.024),col(c,.175),col(c,.02)));
    line(pt,col(air?WHITE:c,air?.67:.38),Math.max(1,m*.0024));
  }
  const r=seedRandom(701);
  for(let j=0;j<CONFIG.sky22.drift*quality;j++){
    const side=j%2?1:-1,x=side*(1.61+11*r()),z=near+(r()*57-meters%57+57)%57,high=r()*(sea?1.6:stars?5:.4);
    const p=roadPoint(x,high,z),f=roadPoint(x+.05*Math.sin(t+j),high,z+(air?5.7:stars?2.46:.71));
    const alpha=clamp((55-z)/29,0,.71)*clamp((z-near)*.46,0,1);
    const color=j%4===0?a:j%3?WHITE:b;
    if(p.x<0||p.x>W)continue;
    if(sea&&j%2===0){const size=p.scale*.076;circle(p.x,p.y,size,null,col(WHITE,alpha),1);continue}
    line([p.x,p.y,f.x,f.y],col(color,alpha*(air?.56:.87)),Math.max(.6,p.scale*(air?.043:.019)));
    if(stars&&j%4===0)glint7(p.x,p.y,p.scale*.109,col(WHITE,alpha),.38);
  }
  if(stars){
    for(let k=4;k>=1;k--){
      const z=k*24-meters%24;if(z<near)continue;
      const center=roadPoint(0,2,z);
      g.save();g.translate(center.x,center.y);g.rotate((k+Math.floor(meters/24))*.43+t*.093);
      g.globalAlpha*=clamp((z-near)*.24,0,.73)*clamp((96-z)/34,0,1);
      const rad=center.scale*9.6;
      for(let i=0;i<6;i++){
        g.rotate(TAU/6);
        g.beginPath();g.arc(0,0,rad,0,.61);g.lineWidth=1.65;g.strokeStyle=col(i%2?b:a,.72);g.stroke();
        starPin(rad,0,clamp(rad*.022,1.7,10),i%2?a:b);
      }g.restore();
    }
  }
  g.restore();
}
function world22(){
  const e=EV[comboTier()];
  if(!e.realm){skyline7();skyShow22();passage13();track();road7();surface13();rush7();focus13();return}
  if(!plate22||plate22.w!==W||plate22.h!==H||plate22.at!==e.at){
    plate22={w:W,h:H,at:e.at,img:buffer(()=>realmPlate22(e),Math.min(dpr,1.24))};
  }
  stamp(plate22.img);
  if(e.realm==='sea')shoal22(e,Math.min(W,H));
  skyShow22();floatPath22(e);
  if(e.realm==='space')rush7();
  if(e.realm==='air'){
    const r=seedRandom(905);
    for(let j=0;j<12;j++){
      const x=W*((r()+time*.029)%1),y=H*(.168+r()*.132+.015*Math.sin(.58*time+j));
      const d=Math.min(W,H)*(.006+r()*.012),k=d*(.3+.38*Math.sin(j*4+time*4.2));
      line([x-d,y-k,x-d*.42,y-k*.85,x,y,x+d*.42,y-k*.85,x+d,y-k],'#2f245da8',1.9);
    }
  }
  focus13();
}
// 跨环境时仅缓存一张不含字符、题干或答案的远景。用圆形扩散揭开新环境。
function journey22(){
  const fx=mode.evo,e=EV[comboTier()],prev=EV[fx?.from??(fx?.tier-1)];
  if(!fx||!prev||prev.realm===e.realm||!save.settings.flash||fx.left<=CONFIG.morphTime-CONFIG.sky22.portal){world22();return}
  const u=clamp((CONFIG.morphTime-fx.left)/CONFIG.sky22.portal,0,1);
  if(!fx.from22){
    const original=run;
    try{
      run={...run,combo:prev.at};
      fx.from22=buffer(()=>world22(),Math.min(1,dpr)*paintBudget13.ratio);
    }finally{run=original}
  }
  stamp(fx.from22);
  const rad=Math.hypot(W*.53,H-horizonY)*(u*u*(3-2*u));
  g.save();g.beginPath();g.arc(W/2,horizonY,rad,0,TAU);g.clip();world22();g.restore();
  g.save();g.globalAlpha*=Math.sin(u*Math.PI);
  circle(W/2,horizonY,rad,null,col(e.a,.3),11);circle(W/2,horizonY,rad,null,WHITE,2);
  for(let k=0;k<22;k++){
    const theta=TAU*k/22+u*.31;
    glint7(W/2+rad*Math.cos(theta),horizonY+rad*Math.sin(theta),Math.min(H,W)*.019,k%2?e.a:WHITE,theta);
  }
  g.restore();
}


function surroundings13(){
  const p=paintBudget13,sc=Math.min(1.25,dpr)*p.ratio;
  const renderWorld=journey22;
  if(sc>=dpr-.05){renderWorld();return}
  const canvas=p.screen??=document.createElement('canvas'),w=Math.round(W*sc),h=Math.round(H*sc);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const old=g;
  try{
    g=canvas.getContext('2d',{alpha:false});g.setTransform(w/W,0,0,h/H,0,0);
    renderWorld();
  }finally{g=old}
  stamp(canvas);
}

function paintRoad(){
  surroundings13();bossScene20();
  const drawList=[{z:playerZ,draw:paintPlayer}],labels=[];
  for(const q of walls){
    if(q.preview>0)continue;
    if(q.letterRun?.active){drawLetterRoad24(q,drawList,labels);continue}
    const opacity=wallOpacity(q);
    if(q.resolved&&opacity<=0)continue;
    const chosen=getChoice(q);
    if(!q.resolved&&chosen>=0){
      const start=runnerFoot(),end=wallBounds(q,chosen),dx=Math.min(19,start.scale*.18);
      g.save();g.globalAlpha=opacity;
      poly([start.x-dx,start.y,start.x+dx,start.y,end.cx+3,end.bottom,end.cx-3,end.bottom],
        vert(end.bottom,Math.max(1,start.y-end.bottom),'#ffd15a99','#ffd15a22'));
      g.restore();
    }
    const style={...wallFont(q),opacity};
    for(let i=0;i<q.labels.length;i++)drawList.push({z:playerZ+q.z,draw:()=>wall(q,i,style,labels)});
  }
  drawList.sort((a,b)=>b.z-a.z).forEach(o=>o.draw());
  impactWave();impact7();transfer13();
  labels.forEach(draw=>draw());
}

// ==================== ⑥ 界面。图形与文字均绘于 Canvas，透明原生按钮提供焦点、点击和读屏名称 ====================
function area(id,name,x,y,w,h,action,disabled=false){
  if(y+h<=0||y>=H||w<=0||h<=0)return;
  hitAreas.push({id,name,x,y,w,h,action,disabled});
}
function syncControls(){
  const keep=new Set();
  for(const a of hitAreas){
    keep.add(a.id);let el=buttons.get(a.id);
    if(!el&&a.range){
      el=document.createElement('input');el.type='range';el.id=a.id;el.min=0;el.max=100;el.step=1;
      el.addEventListener('input',()=>el.action(Number(el.value)));
      el.addEventListener('change',()=>{
        if(a.id==='effects')effect('lock');
          else if(a.id==='voice')cheerWord(WORDS[0]);
        else if(mixer&&save.settings.sound&&save.settings.music){
          [57,64,73].forEach((n,i)=>voice(mixer.music,audio.currentTime+i*.072,freq(n),.56,.11,'triangle'));
        }
      });
      controls.append(el);buttons.set(a.id,el);
    }else if(!el){
      el=document.createElement('button');el.type='button';el.id=a.id;
      if(el.id.startsWith('box23_tip'))bindMemoryTip29(el);
      el.addEventListener('pointerenter',()=>hover=el.id);
      el.addEventListener('pointerleave',()=>{if(hover===el.id)hover=''});
      // 墙会在按下与松开之间移动。按下就锁定选项，键盘和辅助技术仍走 click。
      const wallButton=a.id.startsWith('coin243_')||a.id.startsWith('wall')||/^key[A-Z]$|^fall[0-9]+$/.test(a.id);
      const immediate=wallButton||/^box23_key[a-z]$/.test(a.id)||a.id==='previewHold20'||a.id==='previewRead20'||a.id==='cardTimer'||a.id==='cardRead'||a.id==='cardExample25'||a.id==='previewExample25';
      if(a.id==='boost'){
        el.addEventListener('pointerdown',e=>{
          if(gameState!=='RUN'||boostPointer!==null||e.button!==0)return;
          boostPointer=e.pointerId;el.setPointerCapture(e.pointerId);unlockAudio();
        });
        el.addEventListener('lostpointercapture',release);
        el.addEventListener('contextmenu',e=>e.preventDefault());
      }
      if(immediate)el.addEventListener('pointerdown',e=>{
        if(e.button===0){unlockAudio();el.action?.()}
      });
      // 有些触屏在滑动刚结束时会抑制下一次 click。商品只在同一次轻触松手时试穿或查看，
      // 不提前响应按下，也不让随后合成的 click 再打开一次。购买仍须点单独的确认按钮。
      let shopTouch=null;
      if(products21.has(a.id)){
        el.addEventListener('pointerdown',e=>{
          shopTouch=gameState==='SHOP'&&e.pointerType==='touch'&&e.isPrimary?
            {id:e.pointerId,x:e.clientX,y:e.clientY}:null;
        });
        el.addEventListener('pointercancel',()=>{shopTouch=null});
        el.addEventListener('pointerup',e=>{
          const t=shopTouch;shopTouch=null;
          if(!t||t.id!==e.pointerId||gameState!=='SHOP'||mode.unlock29||mode.rules21)return;
          // 弹窗可能在浏览器派发 click 前覆盖原卡片。记在商店状态里，避免同一轻触随即点到遮罩或按钮。
          mode.shopTouch29=true;
          if(moved||Math.hypot(e.clientX-t.x,e.clientY-t.y)>6||document.elementFromPoint(e.clientX,e.clientY)!==el)return;
          el.blur();el.action?.();
        });
      }
      el.addEventListener('click',e=>{
        if(gameState==='SHOP'&&mode.shopTouch29&&e.detail){mode.shopTouch29=false;return}
        if(immediate)el.blur();
        if(!moved&&(!immediate||!e.detail)){
          if(el.id!=='sound'&&el.id!=='retrySound29')unlockAudio();
          el.blur();el.action?.();
        }
      });
      controls.append(el);buttons.set(a.id,el);
    }
    if(a.range&&Number(el.value)!==save.settings[a.id])el.value=save.settings[a.id];
    const bounds=[a.x,a.y,a.w,a.h].map(Math.round).join(',');
    if(el.bounds!==bounds){
      el.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+a.w+'px;height:'+a.h+'px';el.bounds=bounds;
    }
    if(el.getAttribute('aria-label')!==a.name){
        if(!a.id.startsWith('wall')&&!a.id.startsWith('coin243_')&&!a.id.startsWith('box23_tip'))el.title=a.name;
      el.setAttribute('aria-label',a.name);
    }
    if(a.example25&&el.getAttribute('aria-description')!==a.example25)el.setAttribute('aria-description',a.example25);
    if(a.id==='box23_tip'&&el.getAttribute('aria-expanded')!==String(a.tipOpen29)){
      el.setAttribute('aria-expanded',String(a.tipOpen29));el.setAttribute('aria-keyshortcuts','T');
    }
    el.action=a.action;if(el.disabled!==a.disabled)el.disabled=a.disabled;
  }
  for(const [key,el] of buttons)if(!keep.has(key)){
    if(key==='boost')boostPointer=null;
    el.remove();buttons.delete(key);
  }
}
function icon(name,x,y,size,c=WHITE){
  g.save();g.translate(x,y);g.scale(size/24,size/24);g.lineCap='round';g.lineJoin='round';
  const seg=(a,l=2)=>line(a,c,l);
  if(name==='play')poly([-7,-9,9,0,-7,9],c,c,2);
  if(name==='pause'){rect(-7,-8,5,16,c);rect(2,-8,5,16,c)}
  if(name==='back')seg([7,0,-8,0,-1,-7,-8,0,-1,7],2.4);
  if(name==='down')seg([-6,-3,0,3,6,-3],2.5);
  if(name==='check')seg([-8,0,-2,6,8,-6],2.8);
  if(name==='pin'){circle(0,-3,7,null,c,2);circle(0,-3,2.3,c);seg([-6,1,0,10,6,1])}
  if(name==='shirt')poly([-5,-9,-10,-6,-12,-1,-7,1,-6,-1,-6,9,6,9,6,-1,7,1,12,-1,10,-6,5,-9,2,-6,-2,-6],null,c,2);
  if(name==='book'){for(const s of [-1,1])seg([0,-6,s*4,-8,s*10,-8,s*10,7,s*5,7,0,9,0,-6],1.9)}
  if(name==='full'||name==='exit')for(const i of [-1,1])for(const j of [-1,1]){
    const k=name==='full'?9:4;seg([i*(13-k),j*k,i*k,j*k,i*k,j*(13-k)],2.1);
  }
  if(name==='mute'||name==='sound'){
    poly([-10,-3,-6,-3,0,-8,0,8,-6,3,-10,3],null,c,2);
    if(name==='sound')for(const r of [5,9]){g.beginPath();g.arc(0,0,r,-.78,.78);g.strokeStyle=c;g.lineWidth=2;g.stroke()}
    else{seg([4,-3,10,3]);seg([4,3,10,-3])}
  }
  if(name==='coin'){
    circle(0,0,10,'#f99724','#ffdf65',2);circle(0,0,7,'#ffbe33','#cc781d',1.2);
    poly([0,-6,4,0,0,6,-4,0],'#fff5a6');
  }
  if(name==='heart')poly([0,9,-10,0,-10,-6,-7,-9,-3,-9,0,-6,3,-9,7,-9,10,-6,10,0],c);
  if(name==='chev')for(const j of [-5,4])poly([j-6,-8,j,-8,j+6,0,j,8,j-6,8,j,0],c);
  g.restore();
}
function square(id,name,sym,cx,cy,size,action){
  box(cx-size/2,cy-size/2,size,size,hover===id?'#263b63':'#0a0f2fcc',hover===id?CYAN:'#637098ac',6);
  icon(sym,cx,cy,size*.54);area(id,name,cx-size/2,cy-size/2,size,size,action);
}
// 导航组件用 Canvas 一次绘制，透明的原生控件继续承接键盘和触摸。
function round20(x,y,w,h,r,fill,stroke=null,l=1){
  if(h<=0||w<=0)return;
  r=Math.min(w*.5,h*.5,r);g.beginPath();
  g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
  g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.lineWidth=l;g.strokeStyle=stroke;g.stroke()}
}
function actionButton(id,name,x,y,w,h,fn,primary=true,sym=''){
  const hot=hover===id,big=id==='start',r=Math.min(22,h*.37);
  const ink=primary?'#152056':WHITE;
  if(primary){
    round20(x,y+h*.079,w,h,r,big?'#bd5023':'#2463bc','#10173c',2);
    round20(x,y,w,h,r,big?vert(y,h,hot?'#fffadd':'#ffef8f','#ffcb41','#ff9b35'):vert(y,h,hot?'#d0ffff':'#8cfff8','#54ecff','#28beff'),big?'#fff2ac':'#beffff',1.8);
    round20(x+5,y+4,w-10,h*.39,r-2,'#ffffff29');
    ellipse(x+r*.84,y+7,h*.104,2,'#ffffffa6');
  }else round20(x,y,w,h,r,hot?'#36477f':'#1a2452','#667cb1',1.3);
  const size=Math.min(big?27:20,h*.422,(w-16)/(name.length+(sym?1.6:.1)));
  if(sym)icon(sym,x+w/2-name.length*size*.5-size*.34,y+h*.5,size*.97,ink);
  label(name,x+w/2+(sym?size*.58:0),y+h*.51,size,ink,'center',860,w*.86);
  area(id,name,x,y,w,h,fn);
}
function menuGem20(kind,x,y,k){
  g.save();g.translate(x,y);g.scale(k,k);g.lineJoin='round';g.lineCap='round';
  const navy='#1e2653',shine='#fff5df';
  if(kind==='chapter'){
    g.rotate(-.12);
    poly([-20,-12,-8,-16,6,-11,20,-16,20,12,7,17,-7,12,-20,17],'#8ff5ce',navy,2.4);
    poly([-8,-14,6,-10,6,15,-8,11],'#44c4b9');
    line([-14,6,-8,1,-3,4,8,-4],'#307a98',2.5);
    shape('M8 5Q-9 -11 5 -19Q17 -23 18 -12Q19 -5 8 5Z','#ff5078',navy,2);
    circle(9,-11,4,'#ffefbd');
  }else if(kind==='hub'){
    g.rotate(.09);
    round20(-20,-12,40,30,5,'#568bff',navy,2);
    shape('M0 15 Q-6 10 -18 12 L-18 -14 Q-7 -16 0 -10 Q8 -16 18 -14 L18 12 Q7 10 0 15Z','#fff4db',navy,2.2);
    line([0,-10,0,13],'#c39174',1.9);
    for(const i of [-1,1])for(let k=0;k<3;k++)line([5*i,k*5-5,13*i,k*5-7],'#8291dc',1.75);
    poly([7,-13,12,-14,12,2,9,-1,7,2],'#ff6689');
  }else if(kind==='shop'){
    g.rotate(-.12);
    shape('M-16 -7 L16 -7 L20 16 Q0 21 -20 16Z','#fa83b3',navy,2);
    shape('M-8 -4 Q-8 -24 0 -20 Q8 -23 8 -4',null,navy,6);
    shape('M-8 -4 Q-8 -24 0 -20 Q8 -23 8 -4',null,'#ffdc86',3.3);
    starPin(0,6,9,'#ffdf67','#d27c47');
  }else{
    ellipse(0,13,22,6,'#5dd7ff');ellipse(0,10,20,5,'#eefcff');
    round20(-14,-5,28,18,3,'#ffdf95',navy,2);
    shape('M-21 -4 L0 -21 L21 -4 L16 0 L0 -11 L-16 0Z','#ff6f62',navy,2);
    round20(-5,0,10,13,4,'#835185',navy,1.6);
    circle(8,5,3,shine,navy,1.5);starPin(-14,-14,5,'#ffd76f');
  }
  g.restore();
}
function nav20(id,name,x,y,w,h,fn,dot=false){
  const hot=id===hover;
  round20(x,y+3,w,h,14,'#080e35');
  round20(x,y,w,h,14,vert(y,h,hot?'#4e5894':'#2e3a73','#182451'),hot?CYAN:'#6073ac',1.15);
  menuGem20(id,x+w/2,y+h*.37,Math.min(.93,h/84,w/63)*(hot?1.08:1));
  if(dot)circle(x+w-9,y+8,4.5,'#ff5487',WHITE);
  label(name,x+w/2,y+h*.781,Math.min(16,h*.215),WHITE,'center',730,w-5);
  area(id,name,x,y,w,h,fn);
}
// 共同的星空。远山、星云、云层、湖面和光带只在尺寸或主题变化时重建。
function sky20(night=false){
  const r=seedRandom(2087),m=W<H*.94,s=Math.min(W,H),base=H*(m?.548:.70);
  rect(0,0,W,H,vert(0,base,night?'#050a2c':'#101343',night?'#102a69':'#34338d',night?'#255c95':'#8353cf',night?'#459ccc':'#ff8bb8','#ffdbb2'));
  stars(W,base*.84,Math.round(W*base/1290),r);
  const cx=W*(m?.65:.8),cy=base*.41,rad=Math.min(s*.136,base*.225);
  haze(cx,cy,rad*2.83,night?'#58efc363':'#ffd6a679');
  g.save();g.translate(cx,cy);g.rotate(-.31);
  const ring=()=>{g.beginPath();g.ellipse(0,0,rad*1.87,rad*.32,0,0,TAU);g.strokeStyle='#ffd7f52b';g.lineWidth=rad*.09;g.stroke()};
  ring();
  circle(0,0,rad,vert(-rad,rad*2,night?'#c1ffff':'#fff5b7',night?'#75cffc':'#ffb4a5',night?'#5f81d1':'#df6ca8'));
  g.save();g.beginPath();g.arc(0,0,rad,0,TAU);g.clip();
  for(let i=0;i<18;i++){const a=r()*rad*2-rad;round20(r()*rad-rad*1.4,a,rad*(.35+r()*2),r()*rad*.066,5,'#fff3df26')}
  g.restore();g.beginPath();g.ellipse(0,0,rad*1.87,rad*.32,0,0,Math.PI);g.strokeStyle='#ffe1d9cf';g.lineWidth=rad*.072;g.stroke();
  circle(rad*1.8,rad*.04,rad*.061,'#fffbd7');g.restore();
  for(let n=0;n<4;n++){
    const x=W*(.23+.28*n),y=base*(.52+n*.065);
    for(let j=0;j<21;j++){
      const dx=(r()-.5)*s*.55,ry=s*.012+r()*s*.025;
      ellipse(x+dx,y-ry*.125+Math.abs(dx)*.04,ry*2,ry,'#ffccdd16');
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<15;i++){
    const x=(i-1+r())*W/12,b=base+j*5,w=s*(.11+r()*.17),h=s*((j===0?.084:.04)+r()*(.22-.064*j));
    const top=b-h,c=['#7c6fd1','#5253ae','#362c83'][j];
    poly([x-w,b,x,top,x+w*1.46,b],c);
    poly([x,top,x+w*1.46,b,x+w*.15,b,x+w*.32,b-h*.35],['#6458b0','#443598','#27276f'][j]);
    poly([x-w*.41,top+h*.41,x,top,x+w*.55,top+h*.38,x+w*.16,top+h*.28,x+w*.06,top+h*.45,x-w*.15,top+h*.27],['#f2cff9','#b9adf5','#807dda'][j]);
  }
  rect(0,base,W,H-base,vert(base,H-base,night?'#389ec2':'#c683ed','#5554c3','#1b2564','#0f123b'));
  for(let i=0;i<300;i++){
    const y=base+(H-base)*r(),x=W*r(),hot=Math.abs(x-cx)<s*r()*.24;
    round20(x,y,4+s*.1*r(),1+r()*2,2,hot?'#ffdda869':'#cdf6ff20');
  }
  for(let side of [-1,1])for(let j=0;j<20;j++){
    const x=side>0?W-s*r()*.25:s*r()*.15,y=base+s*r()*.29,hh=(.02+r()*.09)*s;
    for(let i=0;i<3;i++)poly([x,y-hh+i*hh*.22,x+(i+1)*hh*.11,y-hh*.48+i*hh*.24,x-(i+1)*hh*.11,y-hh*.48+i*hh*.24],'#282869');
  }
  rect(0,H*.7,W,H*.3,vert(H*.7,H*.3,'#0e0f4200','#101135bf'));
}
function shimmer20(){
  const r=seedRandom(273);
  for(let i=0;i<34;i++){
    const x=r()*W,y=r()*H*.82,f=Math.pow(.5+.5*Math.sin(i*7+time*2),4),l=(3+6*r())*f;
    if(l<1)continue;
    poly([x-l*.74,y,x-l*.15,y-l*.16,x,y-l*1.32,x+l*.15,y-l*.16,x+l*.74,y,x+l*.15,y+l*.16,x,y+l*1.32,x-l*.15,y+l*.16],i%2?'#fff4c5':'#b3faff');
  }
  for(let i=0;i<3;i++){
    const t=(time*.16+i*.33)%1,x=W*(.35+(i*.433)%1-t*.46),y=H*(-.16+t*.52);
    if(t>.81)continue;
    const l=Math.min(147,W*.15);
    poly([x,y,x+l,y-l*.54,x+3,y+2],gradient(x,y,x+l,y-l*.54,['#ffe6bbfa','#ffc7d300']));
    starPin(x,y,3,'#fff6d5');
  }
}
function skyBackdrop20(night=false){
  const id=[W,H,dpr,night].join('/');
  if(mode.sky20?.key!==id)mode.sky20={key:id,layer:buffer(()=>sky20(night))};
  stamp(mode.sky20.layer);shimmer20();
}

function wallet(end,y,s=1){
  const w=Math.min(W*.29,(109+Math.max(0,fmt(save.coins).length-1)*11)*s),h=40*s,x=end-w;
  box(x,y-h/2,w,h,'#0b1031de','#65709b9e',6);
  icon('coin',x+s*21,y,22*s);const showUnit=w>130||save.coins<1000;if(showUnit)label('金币',x+s*40,y,13*s,'#d2d7ee','left',600);
  label(fmt(save.coins),end-s*12,y,19*s,GOLD,'right',850,w-s*(showUnit?80:48));return x;
}
function brand(x,y,size){
  g.save();g.translate(x,y);g.scale(size,size);g.transform(1,0,-.18,1,0,0);
  poly([0,-12,10,-12,19,3,28,-12,38,-12,22,13,13,13],CYAN);
  poly([15,-12,24,-12,19,-4],PINK);poly([-8,-10,-3,-10,1,-4,-14,-4,-2,-6],CYAN);
  label('VOCAB',47,1,21,WHITE,'left',950,90,NUM);label('RUNNER',127,1,21,CYAN,'left',950,94,NUM);g.restore();
}
function title(x,y,scale){
  g.save();g.translate(x,y);g.scale(scale,scale);g.transform(1,0,-.16,1,0,0);
  g.lineJoin='round';
  for(let i=0;i<6;i++){
    const dx=[-26,-54,-33,368,354,325][i],dy=[-17,1,26,44,52,58][i];
    poly([dx,dy,dx+62,dy-4,dx+59,dy+1,dx+12,dy+2],i%2?PINK:CYAN);
  }
  const words=['单词','疾跑'];font(100,1000);g.textAlign='left';g.textBaseline='middle';
  for(let i=0;i<2;i++){
    const xx=i*204;
    for(let j=9;j>=0;j-=3){
      g.strokeStyle=j===9?'#100e36':j===6?'#6d33ad':j===3?'#272275':i?'#2cefff':'#f9fbff';
      g.lineWidth=j===9?11:j?7:3.5;
      g.strokeText(words[i],xx-j*.23,j);g.fillStyle=j?g.strokeStyle:vert(-44,96,...(i?['#87ffff','#1cf6ff','#0bb8fc']:['#ffffff','#ffffff','#c4d8ff']));
      g.fillText(words[i],xx-j*.23,j);
    }
  }
  g.restore();
}
function masteryBar(x,y,w,small=false){
  const n=deck().length,done=counts().done;
  label('已掌握',x,y,small?12:14,DIM,'left',600);
  label(done+' / '+n,x+w,y,small?13:15,CYAN,'right',750,w-(small?42:50));
  const learning=counts().learning,tight=W<950&&(H>=520||W<550),dy=tight?19:24;
  rect(x,y+dy/2-1,w,3,'#404975');
  if(n&&learning)rect(x,y+dy/2-1,w*(done+learning)/n,3,'#a095f1');
  if(n&&done)rect(x,y+dy/2-1,w*done/n,3,CYAN);
  label('学习中',x,y+dy,12,DIM,'left',600);
  label(String(learning),x+w,y+dy,13,'#d6c6ff','right',750,w-43);
}
function slim(id,name,x,y,w,h,fn,on=false,disabled=false,c=CYAN){
  const hot=hover===id&&!disabled;
  box(x,y,w,h,on?col(c,.17):hot?'#27356a':'#0d1334e8',on||hot?c:'#526491',Math.min(7,h*.18),1.2);
  label(name,x+w/2,y+h/2,Math.min(17,h*.41),disabled?'#8491af':on?c:WHITE,'center',750,w-10);
  area(id,name,x,y,w,h,fn,disabled);
}
// 首页主按钮只负责出发和接续。每日推荐路线仍可从左上角的今日进度进入。
function startLabel28(s){
  if(s.rest)return '查看补测时间';
  if(s.rescueQuiz)return '错词冲刺 · 恢复爱心';
  if(s.rescue&&s.fullNeed>s.rescue)return '宝箱已满 · 再消 '+fmt(s.needed)+' 词';
  if(s.rescue)return '消 '+fmt(s.needed)+' 词 · 恢复爱心';
  if(s.block)return '去消词 · 还需 '+fmt(s.needed)+' 词';
  if(noRoute201())return '恢复章节';
  const trip=savedTrip24();
  if(trip&&canGo24())return (save.settings.chapter?'继续冒险':'继续奔跑')+(trip.combo?' · '+fmt(trip.combo)+' 连击':'');
  if(save.settings.chapter)return save.checkpoint14||s.spent||save.guard24.grace241?'继续冒险':save.settings.stage?'继续闯关':'开始冒险';
  if(counts().ready)return s.spent||save.guard24.grace241?'继续奔跑':'开始奔跑';
  if(selectReview28(s,false))return '复习跑酷';
  return dueWords().length?'到期复习':counts().fast<deck().length?'提示拼写':'查看成果';
}
function play28(){
  if(guardGate24())return;
  if(noRoute201())return restoreRoute201();
  backToAdventure24();
}
function menu(){
  if(mode.rest27)return restView27();
  if(mode.pages25?.length)return displayPage25();  if(mode.home20)return island20();
  if(mode.show)return showcase7();
  if(mode.career)return careerScreen();
  if(mode.hub)return studyHub();
  const mobile=W<H*.94,compact=H<520,barScale=mobile?clamp(W/480,.76,1.04):clamp(H/780,.76,1.17);
  if(save.pinScene21){
    const s=products21.get(save.currentScene);
    if(!menuCache)menuCache=buffer(()=>landscape(s,W,H,W*(mobile?.52:.69),H*(mobile?.5:.73),true),Math.min(dpr,1.3));
    stamp(menuCache);shimmer20();
    rect(0,0,W,H,vert(0,H,'#12134038','#0e10342a','#0a123674'));
  }else skyBackdrop20();
  const margin=mobile?Math.min(24,W*.038):W*.043,top=mobile?clamp(H*.047,25,42):clamp(H*.067,23,62);
  if(!mobile)rect(0,0,W*.78,H,gradient(0,0,W*.78,0,['#0b0e34ea','#141447cf','#18184a9c','#1e195600']));
  else rect(0,H*.44,W,H*.56,vert(H*.44,H*.56,'#0b0b2900','#161949f5','#0b1234'));
  const w=mobile?Math.min(W-32,490):Math.min(W*.411,H*.76,550),x=mobile?(W-w)/2:Math.min(W*.15,(W*.55-w)*.56);
  const b=mobile?Math.min(H*.075,70):Math.min(H*.09,77),dh=b*.694,space=b*.181,navH=b*1.116;
  const y=mobile?H-(dh+space+b+space*2+navH+b*.64):H*.535;
  const yGoal=y-b*.6,heroTop=mobile?top+Math.min(H*.173,W*.34):H*.21,heroBottom=mobile?yGoal-b*(H>610?1.11:.69):H*.89;
  const u=Math.min((heroBottom-heroTop)/337,mobile?W/374:W/884,1.95);
  const hx=W*(mobile?.515:.731),hy=(heroTop+heroBottom)*.5;
  g.save();g.translate(hx,hy);g.scale(u,u);
  haze(0,40,201,'#6decff4c');
  ellipse(0,156,147,30,'#1715579a');
  ellipse(0,153,147,28,'#8070e9');
  ellipse(0,149,146,26,'#56ccff');
  ellipse(0,145,147,26,vert(119,52,'#b6feff','#8092ff','#e2faff'));
  ellipse(0,145,125,20,'#5c7acf');
  for(let p=0;p<7;p++){const a=time*.31+p*TAU/7;starPin(Math.cos(a)*136,148+Math.sin(a)*23,3.6,'#ffffbc')}
  for(let k=0;k<6;k++){
    const a=(k*1.047+time*.11),xx=158*Math.cos(a),yy=130*Math.sin(a);
    starPin(xx,yy,7+3*Math.sin(time*2+k),k%2?'#ffdb67':'#dcfcff','#9d6dc8');
  }
  g.restore();
  heroRunner(avatar(),hx,hy,u,time);
  const chang22=avatar().id==='runner_default';
  area('petMenu20',chang22?'和常常打招呼':'和跑者打招呼',hx-u*112,hy-u*128,u*224,u*273,()=>{effect('pet');mode.hello20=time+(chang22?CONFIG.sky22.hello:1.45)});
  if(mode.hello20>time){
    const t=Math.min(1.45,mode.hello20-time);
    if(chang22){
      const bw=clamp(158*u,120,175),bh=clamp(37*u,31,44),xx=clamp(hx-u*108-bw*.6,12,W-bw-12),yy=clamp(hy-u*90-bh,10,H-bh-10);
      g.save();g.globalAlpha*=clamp(t*4,0,1);
      round20(xx,yy,bw,bh,bh*.47,'#fffdf1','#92faff',2);
      poly([xx+bw*.69,yy+bh-2,xx+bw*.8,yy+bh+9,xx+bw*.78,yy+bh-2],'#fffdf1');
      label('我是常常，一起跑呀！',xx+bw*.5,yy+bh*.53,bh*.42,'#36234f','center',850,bw-14);
      g.restore();
    }
    for(let i=0;i<3;i++)icon('heart',hx+u*(54+20*i),hy-u*(93+33*(1.45-t)+Math.sin(i*5)*8),u*(12+t*7),'#ff6188');
  }
  if(!mobile&&W>=975)brand(margin+6,top,barScale);
  let end=W-margin;
  const iconSize=Math.max(33,40*barScale);
  if(!mobile&&document.fullscreenEnabled){
    square('full','切换全屏',document.fullscreenElement?'exit':'full',end-iconSize/2,top,iconSize,async()=>{
      try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){notify('浏览器未允许全屏')}
    });end-=iconSize+10;
  }
  soundButton29(end-iconSize/2,top,iconSize);
  const walletX=wallet(end-iconSize-9,top,barScale);
  playerChips(margin,top,walletX-8,barScale,mobile);
  const scale=mobile?Math.min(.93,W/560,H/1160):w/436;
  const ty=mobile?top+Math.min(H*.09,W*.165):H*.26;
  title(mobile?(W-402*scale)/2:x+w*.037,ty,scale);
  if(!mobile){
    const side=ty+b*1.37;
    label(touchDevice?(W>H?'按住屏幕左侧或右侧移动':'推荐横屏游玩'):'1–4 选墙    A / D 移动    按住 ↑ 加速',x+w*.5,side,Math.max(11,Math.min(b*.255,18)),'#ecebff','center',680,w);
  }
  const goal=today(),fg=Math.min(1,goal.ids.length/L.daily),protect=guardStatus24(),d=protect.count,bank=banks().find(a=>a[0]===save.settings.deck);
  const chapter=save.settings.chapter,cp=save.checkpoint14;
  const status=noRoute201()?'全部章节已跳过':chapter?(cp?'继续 '+stageInfo(cp.i).tag:'章节 '+selected14().tag):'无尽模式';
  const main=startLabel28(protect);
  const startY=y+dh+space,shopY=startY+b+space*1.45;
  const size=Math.min(17,b*.279,w/20);
  label(protect.spent||fg===1?'今日已学  '+fmt(goal.ids.length)+' 词':'今日目标  '+goal.ids.length+' / '+L.daily+' 词',x+3,yGoal,size,WHITE,'left',750,w*.51);
  homeChest23(x,yGoal-b*.045,w,b,size,d);
  area('daily20','今日冒险',x,yGoal-b*.29,w*.5,b*.64,()=>nextDaily20());
  round20(x,yGoal+b*.252,w,6,3,'#8487c566');
  if(fg)round20(x,yGoal+b*.252,w*fg,6,3,GOOD);
  round20(x,y,w,dh,dh*.33,hover==='deck'?'#334074':'#161d4be8',deckOpen||hover==='deck'?CYAN:'#7682bd',1.35);
  icon('book',x+dh*.55,y+dh*.5,dh*.46,CYAN);
  label(chapter&&save.settings.skipped201.length?'自选章节':bank[1],x+dh,y+dh*.51,Math.min(17,dh*.42),WHITE,'left',710,w*.42);
  label(fmt(deck().length)+' 词',x+w-dh,y+dh*.51,Math.min(16,dh*.39),'#c7d2ff','right',640,w*.32);
  icon('down',x+w-dh*.5,y+dh*.5,dh*.48,DIM);
  actionButton('start',main,x,startY,w,b,play28,true,'play');
  const gap=Math.min(12,w*.022),cell=(w+gap)/4;
  [['chapter','章节地图',()=>openCareer('map')],['hub','学习中心',()=>openHub(),!!d],['shop','星旅商店',()=>shopOpen21()],['home20','星空家园',openIsland20,save.home20.peak>(save.settings.lastHome20||0)||today().fresh.length>(save.day.skySeen253||0)]].forEach(([id,name,fn,dot],i)=>nav20(id,name,x+cell*i,shopY,cell-gap,navH,fn,dot));
  const foot=shopY+navH+b*.345;
  label(status+(protect.spent?' · 复习达标':''),x+2,foot,Math.min(b*.246,15),protect.spent?GOOD:'#bccaf2','left',670,w*.47);
  label(noRoute201()?'从词表恢复':counts().fast?'掌握 '+counts().done+'  ·  待验 '+(counts().fast-counts().done):'已掌握  '+counts().done+' / '+fmt(deck().length),x+w,foot,Math.min(b*.246,15),'#c0ecff','right',700,w*.52);
  const tw=clamp(W*.136,92,156),th=clamp(b*.6,30,45);
  const tx=mobile?W-tw-margin:hx-tw/2,tt=mobile?Math.max(ty+scale*72,hy+u*102):Math.min(H-th-7,H*.923);
  slim('tour',chang22?'常常的进化  ›':'进化预演  ›',tx,tt,tw,th,()=>preview7(0),true,false,GOLD);
  if(app29&&!deckOpen&&!mode.voiceDialog)appButton29(mobile,margin,tt,th,x,foot);
  if(mobile&&(H>610||touchDevice))label(touchDevice?(W>H?'按住屏幕左侧或右侧移动':'推荐横屏游玩'):'点选单词墙，按住 ↑ 加速',W/2,yGoal-b*.58,Math.min(15,b*.24),'#ecf5ff','center',660,w*.86);


  if(deckOpen)drawPicker26();
  else area('deck','选择词库，'+bank[1],x,y,w,dh,()=>{mode.bookMetrics26=null;deckOpen=true});
}
// 将离线状态收进首页一个小按钮，学习、跑酷和暂停时一律隐藏。
function appButton29(mobile,margin,y,h,left,foot){
  const info=app29.status(),w=mobile?clamp(W*.31,100,138):clamp(W*.19,110,164);
  const x=mobile?margin:left,yt=mobile?y:Math.max(y,foot+9);
  const ht=Math.min(h,H-yt-4),cy=yt+ht/2,r=Math.min(ht*.33,12);
  const ink=info.attention?GOLD:info.ready?GOOD:CYAN;
  round20(x,yt,w,ht,Math.min(12,ht*.42),hover==='app29open'?'#223a62':'#0c1843ed',col(ink,.65),1.3);
  const cx=x+r+8;
  g.save();g.lineWidth=2;g.lineCap='round';g.lineJoin='round';
  circle(cx,cy,r*.86,col(ink,.11),col(ink,.32),1.4);
  g.strokeStyle=ink;g.beginPath();
  g.arc(cx,cy,r*.86,-Math.PI/2,-Math.PI/2+TAU*(info.ready?1:Math.max(.05,info.portion)));g.stroke();
  g.translate(cx,cy);g.scale(r/10,r/10);g.beginPath();
  if(info.ready&&!info.attention){g.moveTo(-4,0);g.lineTo(-1,3);g.lineTo(4,-3)}
  else{g.moveTo(0,-4);g.lineTo(0,3);g.moveTo(-3,0);g.lineTo(0,3);g.lineTo(3,0)}
  g.stroke();g.restore();
  label(info.label,x+(w+r+7)/2,cy+.3,clamp(ht*.42,11,16),ink,'center',750,w-r*2-18);
  area('app29open',info.label+' · 安装、离线与分享',x,yt,w,ht,()=>{
    clearInput();stopWord();app29.open(prepareReload29);
  });
}
// 只有首页允许重启。第二个窗口可能刚刚保存了更多的学习记录。
// 旧窗口没有未保存的改动时，核验新记录，允许重读。绝不把旧快照写回去。
function prepareReload29(){
  if(gameState!=='MENU'||recordFault256||directoryFault256)return false;
  try{
    const raw=localStorage.getItem(slotKey(currentPlayer.id));
    if(raw===diskImage256)return persist([]);
    if(!canSave||!raw||!diskImage256||liveIndex20?.owner!==save||
       packSave(save,liveIndex20.dirty)!==diskImage256)return false;
    if(!directory256(localStorage.getItem(dirKey)).some(p=>p.id===currentPlayer.id))return false;
    parseRecord256(raw);
    return true;
  }catch{return false}
}
// 选库只改变练习范围。原有章节断点、宝箱排期与同一个词的学习履历都不重置。
function chooseBook26(id){
  const s=save.settings;
  if(id==='course'){
    if(!s.chapter)s.freeDeck14=s.deck;
    s.chapter=true;s.deck='all';
  }else if(banks().some(([key])=>key===id)){
    s.chapter=false;s.freeDeck14=s.deck=id;
  }else return;
  deckOpen=false;catalog=null;mode.bookMetrics26=null;
  persist([]);
}
function bookMetrics26(){
  // 每次展开只扫描一次，后续帧直接画缓存的数字。
  return mode.bookMetrics26??=new Map(banks().map(([id,name],i)=>{
    const rows=deck(id,false);
    return [id,{name,key:'d'+i,total:rows.length,done:rows.reduce((n,v)=>n+Number(v.mastered),0)}];
  }));
}
function drawPicker26(){
  const cfg=CONFIG.books26,stats=bookMetrics26(),s=save.settings;
  const small=W<540,flat=H<464,gap=flat?6:small?9:12,pad=flat?10:small?14:23;
  const ow=Math.min(W-(small?16:36),686),w=ow-pad*2,x=(W-w)*.5;
  const cols=!small&&flat?3:2,rows=6/cols;
  const width=(w-gap*(cols-1))/cols,cap=flat?38:small?59:68;
  const routeH=flat?40:small?50:56,strip=flat?36:small?42:46;
  const fixed=2*pad+cap+routeH+strip+(rows+1)*gap,cell=Math.max(32,Math.min(small?89:94,(H-fixed-18)/rows));
  const oh=fixed+rows*cell,top=(H-oh)*.5,y=top+pad;
  const active=s.chapter?'course':s.deck;
  const close=()=>{deckOpen=false;mode.bookMetrics26=null};
  hitAreas=[];rect(0,0,W,H,'#03061cba');
  area('dismiss','收起词库',0,0,W,H,close);
  const outer=x-pad;
  round20(outer,top,ow,oh,21,vert(top,oh,'#1d2c57','#0d1634'),'#647eae',1.4);
  round20(x,y+2,4,flat?21:25,2,CYAN);
  label('选择词库',x+13,y+(flat?13:15),flat?18:small?21:24,WHITE,'left',850,w*.42);
  const size=Math.min(40,cap-2),rx=x+w-size/2,cy=y+size/2;
  circle(rx,cy,size*.42,hover==='close26'?'#485687':'#30416a');
  for(const k of [-1,1])line([rx-5,cy-5*k,rx+5,cy+5*k],WHITE,2);
  area('close26','关闭词库选择',rx-size/2,y,size,size,close);
  if(!flat)label('已掌握 / 总词数   ·   相同单词共享进度',x+1,y+(small?41:46),small?12:14,'#b7cdef','left',610,w-size-4);
  const linkW=Math.min(126,w*.36),linkX=x+w-size-gap-linkW;
  const currentName=s.chapter?'当前':cfg.short[s.deck]||'当前';
  label(currentName+'词表  ›',linkX+linkW-3,cy,small?13:15,CYAN,'right',750,linkW-2);
  area('words26','查看当前词库的词表',linkX,y,linkW,size,()=>{close();openHub('words')});
  const routeY=y+cap,routeW=w-Math.min(182,w*.386)-gap;
  function row(key,title,left,yy,ww,hh,fn,on=false,accent=CYAN,sz=16){
    const hot=hover===key;
    round20(left,yy,ww,hh,Math.min(12,hh*.24),on?'#194667':hot?'#283e71':'#182749',on||hot?accent:'#405783',on?1.8:1);
    label(title,left+ww/2,yy+hh*.5,sz,on?accent:WHITE,'center',735,ww-10);
    area(key,title,left,yy,ww,hh,fn);
  }
  row('course26',(s.chapter?'✓  ':'')+'托福章节闯关',x,routeY,routeW,routeH,()=>chooseBook26('course'),s.chapter,CYAN,small?15:17);
  row('bookLink201','章节管理  ›',x+routeW+gap,routeY,w-routeW-gap,routeH,()=>{close();openCareer('map');openBook201()},false,CYAN,small?14:16);
  const first=routeY+routeH+gap,order=cols===3?['cet4','cet6','all','sat','gre','core']:cfg.main;
  order.forEach((code,i)=>{
    const {name,key,total,done}=stats.get(code),on=code===active,hot=hover===key;
    const xx=x+(i%cols)*(width+gap),yy=first+Math.floor(i/cols)*(cell+gap);
    const ink=cfg.colors[cfg.main.indexOf(code)],inset=Math.min(16,width*.07),tx=xx+inset,inner=width-inset*2;
    const high=cell>=63,short=cell<44;
    round20(xx,yy,width,cell,Math.min(cell*.21,14),vert(yy,cell,on?'#264672':hot?'#2e4272':'#22355d','#172549'),on||hot?ink:'#405685',on?2.2:1);
    const mark=on?Math.min(19,cell*.29):0;
    if(on){
      circle(xx+width-inset-mark/2,yy+cell*.31,mark/2,ink);
      icon('check',xx+width-inset-mark/2,yy+cell*.31,mark*.76,'#132344');
    }
    const head=short?cfg.short[code]:width<156&&code.startsWith('cet')?name.slice(2):name;
    label(head,tx,yy+cell*(short?.5:high?.31:.29),short?14:high?width>185?20:17:16,ink,'left',820,short?inner*.48:inner-mark-3);
    const count=fmt(done)+' / '+fmt(total);
    if(short)label(fmt(total)+' 词',xx+width-inset-mark,yy+cell*.5,12,DIM,'right',640,inner*.48-mark);
    else label(count,tx,yy+cell*(high?.626:.72),high?15:13,'#e0eaff','left',650,inner);
    if(high){
      const bar=yy+cell*.835;
      round20(tx,bar,inner,4,2,'#435880');
      if(done)round20(tx,bar,Math.max(3,inner*done/total),4,2,ink);
    }
    area(key,name+'，已掌握 '+done+' / '+total+' 词',xx,yy,width,cell,()=>chooseBook26(code));
  });
  const other=[...stats.keys()].filter(id=>!cfg.main.includes(id)),width2=(w+gap)/other.length;
  const txt={'v.':'动词','n.':'名词','adj.':'形容词',demo:'入门',user:'自建'};
  other.forEach((id,i)=>{
    const {name,key}=stats.get(id);
    row(key,width2<110?txt[id]:name,x+i*width2,first+rows*(cell+gap),width2-gap,strip,()=>chooseBook26(id),id===active,CYAN,width2<86?13:15);
  });
}


function openHub(tab='train'){
  enter('MENU');mode.hub=tab;
}
// 学习中心在 MENU 内切换页签，共用一个滚动窗口。
// 按本地自然日划分明天至第七天，避免夏令时跨日多算或漏算。
function calendar13(){
  const now=Date.now(),stats=counts(),today=dayNumber();
  const memo=mode.planMemo13;
  if(memo&&memo.stats===stats&&memo.today===today&&memo.now<=now&&now<memo.refresh)return memo;
  const dt=new Date(now),cut=Array.from({length:8},(_,i)=>+new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()+i+1));
  const days=cut.slice(0,7).map(ts=>({ts,count:0,weak:0,first:Infinity}));
  const r={today,stats,now,days,due:[],weak:[],old:[],week:0,month:0,manual:0,graduated:0,scheduled:0,later:0,next:Infinity,refresh:cut[0]};
  for(const w of deck()){
    if(w.manual253)r.manual++;
    if(sealed27(w))r.graduated++;
    if(w.weekProof||w.monthProof)r.week++;
    if(w.monthProof)r.month++;
    const at=recallKey(w);
    if(!at)continue;
    r.scheduled++;
    if(at<=now){
      r.due.push(w);
      if(w.pending)r.weak.push(w);
      const last=seenAt20(w),week=last&&last+7*86400000;
      if(week&&now>=week)r.old.push(w);
      else if(week)r.refresh=Math.min(r.refresh,week);
    }else{
      r.next=Math.min(r.next,at);r.refresh=Math.min(r.refresh,at);
      if(at<cut[0])r.later++;
      else if(at<cut[7]){
        const bucket=days[cut.findIndex(t=>at<t)-1];
        bucket.count++;if(w.pending)bucket.weak++;
        bucket.first=Math.min(bucket.first,at);
      }
    }
  }
  mode.planMemo13=r;return r;
}
function planTime13(ts,date=false){
  const t=new Date(ts);
  return (date?(t.getMonth()+1)+'/'+t.getDate()+'  ':'')+String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');
}
// V27 学习计划。速度取这个玩家的首次跨周验证，跳过章节、手动标熟、重复通过不增加速度。
// 按日历天统计，包含没有练习的日子。今天还没结束，不把半天当作一整天来预测。
function finishRange27(words,day,blocked){
  const cfg=CONFIG.forecast27,week=cfg.week,now=Date.now();
  let done=0,manual=0,near=0,prior=0,first=0,last=0,floorDays=0;
  const days=new Set();
  for(const w of words){
    if(w.mastered){done++;if(w.manual253)manual++}
    else{
      // 末批词仍需等候验证。已排到未来的七日验证不能早于其截止日。
      const lag=w.lv23>=2?Math.max(0,Math.ceil(((w.recallAt||0)-now)/DAY23)):0;
      const until=w.lv23===3?lag+(w.repair23?M23.delays[3]:0):w.lv23===2?lag+M23.delays[3]:M23.delays[2]+M23.delays[3];
      floorDays=Math.max(floorDays,until);
    }
    const stamp=w.certDay27;
    if(!Number.isInteger(stamp)||stamp<=0||stamp>day)continue;
    if(!first||stamp<first)first=stamp;
    if(stamp>last)last=stamp;
    const age=day-stamp;
    if(!age||age>2*week)continue;
    days.add(stamp);
    if(age>week)prior++;else near++;
  }
  const total=words.length,left=total-done,base={total,done,manual,near,prior,first,last,left};
  if(!total)return {...base,caption:'暂无单词'};
  if(!left)return {...base,caption:'已全部掌握',complete:true};
  if(blocked)return {...base,caption:'先巩固到期词'};
  if(!first)return {...base,caption:'等待首次七日验证'};
  if(day-last>week)return {...base,caption:'近期缺少记录'};
  if(day-first<2*week)return {...base,caption:'再记录 '+(2*week-day+first)+' 天'};
  if(!near||!prior||days.size<cfg.minDays||prior+near<cfg.minWords)
    return {...base,caption:'记录还不够'};
  // 上周、上上周分别作为假定节奏，只给月份范围。无须依赖当前设备时区的 UTC 偏移。
  const minDays=Math.max(floorDays,Math.ceil(left*week/Math.max(near,prior)));
  const maxDays=Math.max(floorDays,Math.ceil(left*week/Math.min(near,prior)));
  const ym=days=>{
    const d=new Date((day+days)*DAY23);
    return d.getUTCFullYear()+'.'+String(d.getUTCMonth()+1).padStart(2,'0');
  };
  const limit=Math.round(cfg.years*365.25),early=ym(minDays),late=ym(maxDays);
  const caption=minDays>limit?'按现速超 '+cfg.years+' 年':maxDays>limit?early+' 或更晚':
    early===late?'约 '+early:early+' – '+late;
  return {...base,caption,minDays,maxDays};
}
function forecastData27(){
  const day=dayNumber(),stats=counts(),s=guardStatus24();
  const memo=mode.forecast27;
  const block=!!(s.block||s.totalDue>=G24.stop);
  if(memo?.stats===stats&&memo.day===day&&memo.block===block&&memo.owner===save)return memo;
  const selected=save.settings.chapter&&save.settings.skipped201.length?'partial':save.settings.deck;
  const ids=[...new Set([selected,...CONFIG.books26.main])];
  const rows=ids.map(id=>{
    const i=CONFIG.books26.main.indexOf(id);
    const title=id==='partial'?'自选章节':CONFIG.books26.short[id]||banks().find(x=>x[0]===id)?.[1]||'当前词库';
    const list=id==='partial'?deck():deck(id,false);
    return {id,title,color:CONFIG.books26.colors[i]||CYAN,...finishRange27(list,day,block)};
  });
  return mode.forecast27={day,owner:save,stats,block,rows};
}
function forecastPage27(x,top,w,view){
  const {rows,block}=forecastData27(),cfg=CONFIG.forecast27,small=w<460,cols=w>=660?2:1;
  const cw=(w+12)/cols,bw=cw-12,row=small?85:92,head=66;
  const bottom=head+row*Math.ceil(rows.length/cols);
  scrollPanel(x,top,w,view,bottom+106,base=>{
    label('预计全部掌握时间',x+2,base+18,small?18:21,WHITE,'left',850,w*.64);
    label('按月估算',x+w-2,base+18,14,CYAN,'right',720,w*.34);
    label(block?'积压较多，完成当前复习后再估算':'对照前两周首次通过七日验证的词数',x+2,base+45,14,block?GOLD:DIM,'left',650,w-4);
    rows.forEach((r,i)=>{
      const l=x+1+cw*(i%cols),y=base+head+Math.floor(i/cols)*row,h=row-9;
      if(y+h<top||y>top+view)return;
      const pad=l+12,right=l+bw-14,inner=right-pad;
      const c=r.color,p=r.total?r.done/r.total:0;
      round20(l,y,bw-2,h,13,i===0?vert(y,h,'#1a3d5a','#142447'):'#111f40',i===0?'#438299':'#30436d');
      label(r.title+(i===0?' · 当前':''),pad,y+h*.28,small?15:17,i===0?c:WHITE,'left',770,inner*.44);
      const outcome=r.complete?GOOD:r.minDays?GOLD:DIM;
      label(r.caption,right,y+h*.28,small?15:16,outcome,'right',780,inner*.55);
      label(fmt(r.done)+' / '+fmt(r.total),pad,y+h*.61,small?13:14,WHITE,'left',665,inner*.45);
      label('前两周 '+fmt(r.prior)+' → '+fmt(r.near)+' 词',right,y+h*.61,13,DIM,'right',610,inner*.53);
      round20(pad,y+h-12,inner,5,3,'#2a395c');
      if(p)round20(pad,y+h-12,Math.max(3,inner*p),5,3,c);
    });
    const a=cfg.week*2+' 天内，至少 '+cfg.minDays+' 天共通过 '+cfg.minWords+' 词';
    [a,'两周都有记录才估算，休息日也计算在内','手动标熟计入进度，不计入速度','各库共享进度，预计用时不能直接相加'].forEach((s,i)=>
      label(s,x+3,base+bottom+13+23*i,small?13:14,DIM,'left',630,w-6));
  });
}
// 计划页可选词池与宝箱实际可抽集合一致。未解锁、续测、排队时使用全账号入口，避免静默换题。
function planPool27(){
  const r=calendar13(),s=guardStatus24(),z=save.mem23.batch;
  const memo=mode.planPool27;
  if(memo?.r===r&&memo.s===s&&memo.batch===z)return memo;
  const group=new Set(s.list),ready=r.due.filter(w=>group.has(w));
  const pool={due:ready,weak:r.weak.filter(w=>group.has(w)),old:r.old.filter(w=>group.has(w))};
  const saved=resumable27(z,r.today)&&(
    ((z.index||z.phase||z.retried)&&boxResume24(z.ids,z.index,null))||
    (z.index>=z.ids.length&&z.wrongIds24?.length&&(!z.retrying24||z.retryIndex24<z.retryIds24?.length))
  );
  const global=s.block||!!saved||ready.length===0;
  return mode.planPool27={r,s,batch:z,pool,global,saved:!!saved};
}
function activePlanScope27(pool){
  const chosen=mode.planPool13;
  return pool[chosen]?.length?chosen:'due';
}
function beginPlan27(){
  const data=planPool27(),scope=activePlanScope27(data.pool);
  if(data.global)return openChest23();
  const pool=data.pool[scope];
  if(!pool.length)return notify('这组词已更新，请重新选择');
  train('due',new Set(pool.map(w=>w.id)));
}
function planReviewCard27(x,y,w,data){
  const {r,s,pool,saved,global}=data;
  const title=save.settings.chapter&&save.settings.skipped201.length?'自选章节':banks().find(b=>b[0]===save.settings.deck)?.[1]||'当前词库';
  const left=x+14,right=x+w-14,inner=w-28,small=w<460,btn=Math.min(208,inner*.43);
  const scope=activePlanScope27(pool);
  const any=!!(s.ready||s.queuedReady||saved||s.block);
  const h=global?98:150;
  round20(x+1,y,w-2,h,14,vert(y,h,'#16314c','#121f40'),'#3e5984');
  label(title,left,y+21,14,CYAN,'left',710,inner*.47);
  label('今天稍后 '+fmt(r.later)+' 词',right,y+21,14,DIM,'right',650,inner*.52);
  const message=global?(r.due.length?fmt(r.due.length)+' 词到期':r.scheduled?'暂无到期词':'尚未排期'):'本轮 '+fmt(pool.due.length)+' 词可练';
  label(message,left,y+51,small?18:21,WHITE,'left',820,inner-btn-8);
  const tail=global?(saved?'继续上次练习':s.block?'先完成全库复习':any?'可复习其他词库':Number.isFinite(r.next)?'下次 '+planTime13(r.next,true):'先去认识新词'):'共到期 '+fmt(r.due.length)+' 词';
  label(tail,left,y+78,13,DIM,'left',615,inner-btn-5);
  if(any)actionButton('beginPlan13',global?(saved?'继续上组':'全库宝箱'):budget27().spent?'再练一组':'复习 '+Math.min(M23.batch,pool[scope].length)+' 词',right-btn,y+39,btn,43,beginPlan27);
  else slim('goTrain27','去训练',right-btn,y+39,btn,43,()=>openHub('train'),true);
  if(!global){
    const cw=(inner+7)/3;
    [['due','全部'],['weak','错词'],['old','隔周']].forEach(([id,txt],i)=>{
      const c=pool[id].length;
      slim('plan13'+id,txt+' '+fmt(c),left+i*cw,y+96,cw-7,42,()=>{mode.planPool13=id},id===scope,!c);
    });
  }
  return h;
}
function planCalendar27(x,y,w,r){
  const pad=x+14,right=x+w-14,inner=w-28,cell=inner/7,axis=y+105;
  const max=Math.max(1,...r.days.map(b=>b.count));
  const first=r.days.findIndex(b=>b.count),sel=mode.planDay13??Math.max(0,first);
  round20(x+1,y,w-2,178,14,'#0e1834ee','#34486f');
  label('本库未来七天',pad,y+20,16,WHITE,'left',760,inner*.53);
  label('共 '+fmt(r.days.reduce((sum,d)=>sum+d.count,0))+' 词',right,y+20,14,DIM,'right',640,inner*.45);
  r.days.forEach((b,i)=>{
    const d=new Date(b.ts),dx=pad+cell*i,cx=dx+cell/2,on=i===sel;
    if(on)round20(dx+1,y+36,cell-2,98,7,'#173753','#469eb7');
    const h=b.count?Math.max(5,b.count/max*43):2;
    const color=on?CYAN:b.count?'#779eea':'#42567a';
    const bw=Math.min(38,cell*.54);
    rect(cx-bw/2,axis-h,bw,h,vert(axis-h,h,color,col(color,.47)));
    label(String(b.count),cx,axis-h-12,14,on?WHITE:b.count?DIM:'#90b0db','center',760,cell-4);
    const date=(d.getMonth()+1)+'/'+d.getDate();
    label(date,cx,y+120,w<460?12:14,on?CYAN:DIM,'center',640,cell-2);
    area('calendar13day'+i,date+' 复习 '+b.count+' 词',dx,y+34,cell,103,()=>mode.planDay13=i);
  });
  const b=r.days[sel],d=new Date(b.ts),full=(d.getMonth()+1)+' 月 '+d.getDate()+' 日';
  label(full,pad,y+156,14,CYAN,'left',760,inner*.31);
  label(b.count?'首批 '+planTime13(b.first)+'   ·   错词 '+fmt(b.weak):'暂无安排',right,y+156,14,DIM,'right',620,inner*.67);
}
function planProof27(x,y,w,r){
  const row=w<430?2:4,cw=(w+8)/row;
  label('本库的记忆进展',x+2,y+12,16,WHITE,'left',780,w-4);
  [['通过七日',r.week,GOOD],['通过三十日',r.month,GOLD],['自动毕业',r.graduated,CYAN],['手动标熟',r.manual,'#c8b4ff']].forEach(([txt,num,c],i)=>{
    const l=x+1+(i%row)*cw,ty=y+34+Math.floor(i/row)*72;
    round20(l,ty,cw-10,64,10,col(c,.08),col(c,.4));
    label(txt,l+11,ty+18,13,c,'left',640,cw-26);
    label(fmt(num)+' 词',l+11,ty+43,20,WHITE,'left',850,cw-26);
  });
}
function planBudget27(x,y,w,s){
  const status=budget27(),list=CONFIG.reviewBudget27.choices;
  const ink=status.spent?GOOD:CYAN,inner=w-28,left=x+14,right=x+w-14;
  const small=w<460,cw=(inner+6)/list.length,ratio=clamp(status.usedMs/status.limitMs,0,1);
  const used=Math.floor(status.usedMs/1000);
  const elapsed=Math.floor(used/60)+' 分 '+String(used%60).padStart(2,'0')+' 秒';
  round20(x+1,y,w-2,177,14,vert(y,177,'#183449','#142344'),'#436581');
  label('每日复习目标',left,y+21,small?16:18,WHITE,'left',810,inner*.55);
  label('本账号 · 分钟',right,y+21,14,DIM,'right',660,inner*.44);
  list.forEach((n,i)=>{
    const active=status.minutes===n;
    slim('minutes27_'+n,String(n),left+i*cw,y+41,cw-6,42,()=>setBudget27(n),active,false,CYAN);
    const hit=hitAreas[hitAreas.length-1];
    if(hit?.id==='minutes27_'+n)hit.name=(active?'已选择':'设为')+'每天复习 '+n+' 分钟';
  });
  label('今日 '+elapsed,left,y+105,small?14:16,WHITE,'left',735,inner*.53);
  label(status.spent?'今日已达标':'约可练 '+fmt(status.remaining)+' 题',right,y+105,small?14:16,ink,'right',765,inner*.45);
  round20(left,y+120,inner,6,3,'#314669');
  if(ratio)round20(left,y+120,Math.max(3,inner*ratio),6,3,ink);
  const pool=roadPool29(s,false),[main,review]=rhythm28(s,pool);
  const msg=s.rest?guardTime24(s.nextAt):s.block?recoveryText29(s):
    afterUnlock29()?'已解锁冒险 · 先跑 '+(CONFIG.weave28.returnGap-save.guard24.road241)+' 道主线':
    pool.word?'本库可练 '+fmt(pool.load)+' 词 · 每 '+main+' 道主线穿插 '+review+' 道复习':
    s.soon?'10 分钟内另有 '+fmt(s.soon)+' 词到期，跑酷照常':
    s.totalDue?'全库到期 '+fmt(s.totalDue)+' 词 · 可在宝箱单独练习':'达标后可以休息，也可以继续跑';
  label(msg,left,y+150,small?13:15,DIM,'left',630,inner);
}
function planPanel13(x,top,w,view){
  const forecast=!!mode.showForecast27;
  const tabs=['今日复习','完成预测'],half=(w-8)/2;
  tabs.forEach((text,i)=>slim(i?'forecast27':'todayPlan27',text,x+i*(half+8),top+3,half,40,()=>{
    mode.showForecast27=!!i;scrollYGame=maxScroll=0;
    say(i?'完成预测，按前两周首次通过七日验证的词数估算':'今日复习，所有词库共用复习时长');
  },i===Number(forecast)));
  top+=54;view-=54;
  if(forecast)return forecastPage27(x,top,w,view);
  const data=planPool27(),{s,r}=data;
  const reviewHeight=data.global?98:150,side=w>650;
  const wide=(w-12)/2,chartStart=side?189:201+reviewHeight;
  const proof=chartStart+192,contentHeight=proof+(w<430?184:108);
  scrollPanel(x,top,w,view,contentHeight,base=>{
    planBudget27(x,base+1,side?wide:w,s);
    planReviewCard27(side?x+wide+12:x,base+(side?1:190),side?wide:w,data);
    planCalendar27(x,base+chartStart,w,r);
    planProof27(x,base+proof,w,r);
  });
}
function studyHub(){
  veil();backButton();
  const w=Math.min(W-36,814),x=(W-w)/2,small=W<600,headY=H<500?25:45;
  label('学习中心',small?65:98,headY,small?19:26,WHITE,'left',850);
  wallet(W-(small?15:36),headY,small?.8:1);
  const navY=headY+35,top=navY+47,view=H-top-18;
  const tabs=[['train','训练'],['plan13',W<367?'计划':'学习计划'],['words','词表'],['stats',W<367?'记录':'学习记录'],['help','玩法']];
  tabs.forEach(([id,n],i)=>{
    const tw=w/tabs.length,tx=x+i*tw,active=mode.hub===id;
    rect(tx,navY,tw,36,active?'#16405d':'#101838');
    label(n,tx+tw/2,navY+18,small?14:16,active?CYAN:DIM);
    if(active)rect(tx,navY+35,tw,2,CYAN);
    area(id==='plan13'?'planTab13':'tab'+(i>1?i-1:i),n,tx,navY,tw,37,()=>openHub(id));
  });
  if(mode.mix20)return compare20(x,top,w,view);
  if(mode.hub==='plan13')return planPanel13(x,top,w,view);
  const list=deck(),st=save.stats,d=today(),tab=mode.hub;
  const nDue=guardStatus24().count,nWrong=mistakes().length;
  const filtered=Number.isInteger(mode.filterLv23)?(mode.byLevel23??=list.filter(w=>w.lv23===mode.filterLv23)):mode.filter==='fast'?(mode.fastList201??=list.filter(known201)):mode.filter==='pending'?(mode.missed23??=list.filter(w=>w.pending).sort((a,b)=>b.last-a.last)):mode.filter==='due'?dueWords():list;
  const lineH=128;
  const len=tab==='train'?830:tab==='words'?95+filtered.length*lineH:tab==='help'?2318:1056;
  scrolling(top,view,len);
  clipped(x,top,w,view,()=>{
    const start=hitAreas.length,base=top-scrollYGame;
    const textRow=(t,z,right='',shade=WHITE)=>{
      label(t,x+4,base+z,16,shade,'left',700,w*.63);
      if(right)label(right,x+w-4,base+z,15,CYAN,'right',730,w*.35);
    };
    if(tab==='words'&&Number.isInteger(mode.filterLv23))textRow('Lv.'+mode.filterLv23+' '+L.stages[mode.filterLv23]+'  ·  '+fmt(filtered.length)+' 词',22,'浏览不改排期');
    else textRow((save.settings.chapter&&save.settings.skipped201.length?'自选章节':banks().find(b=>b[0]===save.settings.deck)[1])+'   ·   '+list.length+' 词',22,'已掌握 '+counts().done);
    if(tab==='help'){
      const guide=[
        ['跑酷操作',touchDevice?'按住左半屏向左跑，按住右半屏向右跑，也可点字母或单词墙。':'按 1–4 或点选单词墙，按 A / D 或拖动横移。','按住 ↑ 或触屏加速，双向连对三次可进次日验证。','站位直接判定，S 跳过，空格暂停，R 重开。'],
        ['闯关与补给','目标词独立答对 60% / 80% / 全部，获一至三星。','能量耗尽扣一心，剩余爱心和能量跨关保留。','爱心用完，消最多 '+P.rescue+' 词恢复 '+P.reviveHearts+' 心。没词可消就练错词。'],
        ['连击进化','主线独立答对 +'+P.correct+' 能量、连击 +1，答错 −'+P.wrong+' 并断连。','跳过 −'+P.pass+'，初见和辅助答对不回能。常规上限 '+P.regularMax+'。','Q 减速   E 排除   F 护盾   C 双倍金币'],
        ['跑道补给','插入的复习墙答错 −'+P.reviewWrong+'，跳过 −'+P.reviewPass+'，保留连击。','跑道消词每天每词首次 +'+P.clear+' 能量。宝箱里练习不耗能。','低能量拼词挑战，正确率达 '+pct(T.good)+' 补 '+T.low+'，达 '+pct(T.excellent)+' 补 '+T.high+'。'],
        ['跑道事件','连续独立命中三面事件墙可开宝箱。','镜像切换题目方向，极速和冻结改变节奏。','遗忘风暴和记忆救援优先复习薄弱词。'],
        ['入门测评','在训练页分批抽测未学词，先选词义，再反向选英文。','双向认出后可拼写确认，跳过初学，保留次日和七日验证。','答错不计正式错词。抽测结果只代表参加过的样本。'],
        ['学习计划','每天默认目标 15 分钟。宝箱答题和复习墙计时。','暂停和阅读反馈不计时。复习达标后仍可继续跑。','完成预测比较前两周首次掌握的词数，手动标熟不计速度。'],
        ['熟词候选','同词双向独立答对三次，当天最高 Lv.2。','加速需覆盖半程，两次之间答过 10 个不同词。','看过答案先练习，普通复习间隔 10 分钟也可计次。'],
        ['长期记忆','24 小时后拼写，隔 7 天再验升至掌握，再隔 30 天验证。','再隔 90、180、365 天验证后毕业，易忘词先加练一轮。','点开释义重计间隔，Lv.5 只等 10 分钟。浏览目录不影响。'],
        ['手动标熟','拼写答对后，在反馈卡勾选「很熟悉」可移入永久记忆。','标熟不增加答对次数，不算跨日验证。点开词卡可恢复复习。','跑酷看当前词库的进度，宝箱复习所有词库。'],
        ['常常的记忆保卫战','所有词库共用宝箱。本轮最多 100 词，新到期的词排队。','每组最多 10 词。卡片不限时，复习跑酷不掉爱心。','答错、查看答案或修改后，等 10 分钟再补测。'],
        ['边跑边复习','本库可练词越多，主线之间的复习墙越多。','最近 5 题有 2 题没能快速独立答对，就多练旧词。','认义题可直接消词。快速回忆仍需回宝箱正式验证。'],
        ['错词回访','消词时反复答错的词优先回到跑道。','先选英文，答对后隔至少 6 道主线再选词义。','双向独立答对就结束回访。保留连击，拼写照常。'],
        ['消词奖励','每词每天只奖励一次。一天消 30、50 词有额外宝箱。','今日消满 30 词，可在宝箱里选旧词畅跑，练习不计分。','满箱后首次清空得清洁小企鹅，连续清空七天得小书包。'],
        ['记忆收藏','每组消除六成、八成、全部可开普通、稀有、传说宝箱。','累计 1,000 词获得记忆守护者勋章，5,000 词解锁星空图书馆。','累计 10,000 词领取永恒记忆王冠。可在星旅商店查看。'],

        ['导入词表','在词表页导入本地 JSON 数组，按英文去重。','每项填写 word、meaning、phonetic、pos、example。','单词只用英文字母，例句须含原词，最多 400 词。']
      ];
      guide.forEach(([title,...lines],i)=>{
        const y=base+63+i*139;
        label(title,x+6,y,18,CYAN,'left',800);
        lines.forEach((s,j)=>label(s,x+6,y+31+27*j,15,WHITE,'left',550,w-14));
      });
      slim('template','下载导入示例',x+3,base+1841,Math.min(w-6,220),42,()=>{
        const a=document.createElement('a'),{id,...sample}=WORDS[0];
        const u=URL.createObjectURL(new Blob([JSON.stringify([sample],null,2)],{type:'application/json'}));
        a.href=u;a.download='vocab-sample.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
      },true);
    }else if(tab==='train'){
      const exercises=[
        ['due','记忆宝箱',nDue?'本轮 · '+nDue+' 词':guardStatus24().queuedReady?'下一组可练习':'查看验证安排',GOLD,false],
        ['placement20','入门测评',placementLabel26(),CYAN,false],
        ['mistake','错词复习',nWrong+' 词',GOLD,!nWrong],
        ['spell','提示拼写',counts().review+' 词待巩固',GOOD,false],
        ['typing','字母拼词',T.seconds+' 秒',PINK,false],
        ['full','背词冲刺',Math.min(list.length-counts().fast,S.count)+' 词  ·  两轮机会',CYAN,false],
        ['listen','听音选义','听英文，选释义',GOOD,false],
        ['hearSpell','听音辨词','听英文，选拼写',CYAN,false],
        ['audio','朗读与播报','选择音色 · 试听',GOLD,false],
        ['mix20','易混对照','两词对比 · 练一练','#b6a3ff',false],
      ];
      exercises.forEach(([id,title,meta,c,off],i)=>{
        if(!['audio','due'].includes(id)&&list.length===counts().fast)off=true;
        const y=base+46+i*60,hot=hover==='train'+id&&!off;
        box(x+1,y,w-2,51,hot?'#27355f':'#111a38ee',hot?c:'#424d76',6);
        rect(x+4,y+10,3,31,off?'#454d74':c);
        label(title,x+22,y+26,17,off?'#a2aacc':WHITE,'left',750);
        label(meta,x+w-47,y+26,14,off?'#95a2c5':c,'right',600,w*.47);
        if(!off)icon('chev',x+w-23,y+26,14,c);
        area('train'+id,title,x,y,w,51,()=>id==='placement20'?placement20():id==='mix20'?launchPair20():id==='audio'?openVoice():id==='due'?openChest23():train(id),off);
      });
      textRow('今日任务',673,'每项 +'+L.taskReward+' 金币');
      goals(d).forEach(([name,n,goal],i)=>{
        const y=base+711+i*33;
        label(name,x+4,y,14,DIM,'left');
        rect(x+83,y-2,w-176,5,'#344162');
        rect(x+83,y-2,(w-176)*(goal?Math.min(n/goal,1):0),5,GOOD);
        label(goal?Math.min(n,goal)+' / '+goal:'休整',x+w-7,y,14,n>=goal?GOOD:WHITE,'right');
      });
    }else if(tab==='words'){
      const bw=(w-24)/5;
      [['all','全部'],['pending','错词'],['due','到期'],['import',small?'导入':'导入 JSON'],['fast','熟悉+']].forEach(([id,n],i)=>{
        slim('list'+i,n,x+(bw+6)*i,base+44,bw,36,()=>{
          if(id==='import'){document.getElementById('wordFile').click();return}
          mode.filter=id;mode.filterLv23=mode.byLevel23=null;scrollYGame=0;
        },!Number.isInteger(mode.filterLv23)&&(mode.filter||'all')===id);
      });
      if(!filtered.length)label('暂无相关单词',W/2,base+143,17,DIM);
      const startRow=Math.max(0,Math.floor((scrollYGame-94)/lineH));
      for(let i=startRow;i<Math.min(filtered.length,startRow+Math.ceil(view/lineH)+2);i++){
        const word=filtered[i];
        const y=base+94+i*lineH;if(y+lineH<top||y>H)continue;
        const remaining=recallKey(word)-Date.now();
        const due=!recallKey(word)?'未安排':remaining<=0?'已到期':remaining<3600000?Math.ceil(remaining/60000)+' 分钟后':remaining<86400000?Math.ceil(remaining/3600000)+' 小时后':Math.ceil(remaining/86400000)+' 天后';
        hubRow25(word,x,y,w,lineH,small,due,remaining);










        rect(x,y+lineH-2,w,1,'#343c62');
      }
    }else{
      report23(x,base,w,list,textRow);
      const values=[
        ['累计获得',fmt(save.totalEarned)+' 金币'],
        ['最远里程',fmt(st.recordMeters)+' m'],['最高连击',st.bestCombo+' 次'],
        ['平均答题时间',st.decisions?(st.decisionMs/st.decisions/1000).toFixed(2)+' 秒':'暂无记录'],
        ['累计改选 / 跳过',st.changes+' / '+st.skips],
        ['今日有效词数',d.ids.length+' 词'],
        ['每分钟练习词数',d.milliseconds>0?(d.ids.length*60000/d.milliseconds).toFixed(1)+' 词':'暂无记录']];
      values.forEach(([title,n],i)=>textRow(title,731+i*31,n,DIM));
      textRow('勋章收藏',960,Object.keys(save.medals).length+' / '+CONFIG.medals.length);
      slim('medalsFromHub','查看勋章与连击进化',x+3,base+988,w-6,50,()=>openCareer('medals'),true,false,GOLD);
    }
    for(const a of hitAreas.slice(start)){
      const end=Math.min(a.y+a.h,top+view);a.y=Math.max(top,a.y);a.h=end-a.y;
    }
    hitAreas=hitAreas.filter(a=>a.h>0);
  });
}
// 导入数据只作为纯文本渲染。逐项检查后再一次性合入，重复词保留原学习记录。
function importWords(data){
  if(!Array.isArray(data)||!data.length||data.length>L.maxImport)throw Error('需要 1 至 '+L.maxImport+' 条词目的 JSON 数组');
  const added=[],existing=new Set(save.custom.map(w=>w.word));
  for(const [i,row] of data.entries()){
    const bad=()=>{throw Error('第 '+(i+1)+' 条的单词、音标、词性、释义或例句格式有误')};
    if(!row||!['word','meaning','phonetic','pos','example'].every(k=>typeof row[k]==='string'&&row[k].trim()))bad();
    const word=row.word.trim().toLowerCase(),meaning=row.meaning.trim(),pos=row.pos.trim(),example=row.example.trim(),phonetic=row.phonetic.trim();
    if(!/^[a-z]{1,22}$/.test(word)||meaning.length>16||pos.length>8||phonetic.length>60||example.length>110||!new RegExp('\\b'+word+'\\b','i').test(example))bad();
    if(existing.has(word))continue;
    existing.add(word);added.push({id:'user_'+word,word,meaning,pos,example,phonetic});
  }
  if(existing.size>L.maxImport)throw Error('自定义词库最多容纳 '+L.maxImport+' 词');
  if(!added.length)throw Error('这些词已经导入');
  const prior=save.settings.deck,previousChapter=save.settings.chapter;
  save.custom.push(...added);
  vocab.push(...added.map(w=>({...w,hold24:0,paid24:0,lv23:0,peak23:0,proof23:0,dirs23:0,fastDir23:0,hot23:0,lapses23:0,repair23:false,fast201:0,correct:0,wrong:0,streak:0,mastered:false,neverShown:true,level:0,
    due:0,interval:0,firstDay:0,lastDay:0,last:0,spellDay:0,pending:false,confused:null,ms:0,changes:0,skips:0,timed:0})));
  indexWords(vocab.slice(-added.length));save.settings.chapter=false;save.settings.deck='user';persist();
  if(!canSave){
    save.custom.splice(-added.length);vocab.splice(-added.length);byId.clear();byPos.clear();byPrefix.clear();indexWords(vocab);save.settings.deck=prior;save.settings.chapter=previousChapter;persist();
    throw Error('浏览器未能保存本次导入');
  }
  return added.length;
}
document.getElementById('wordFile').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>1000000)throw Error('文件超过 1 MB');
    const owner=currentPlayer.id,content=await file.text();
    if(gameState!=='MENU'||owner!==currentPlayer.id)return;
    const n=importWords(JSON.parse(content.replace(/^\uFEFF/,'')));
    openHub('words');notify('已导入 '+n+' 词');
  }catch(err){notify(err instanceof SyntaxError?'JSON 格式有误':err.message,4)}
  e.target.value='';
});
function veil(){
  backdrop();rect(0,0,W,H,vert(0,H,'#070b22e8','#0b0c30d6','#05071afc'));
}
function backButton(){
  const sz=H<500?32:42;
  square('back','返回主菜单','back',W<600?35:56,H<500?25:45,sz,()=>enter('MENU'));
}
function pauseButton(){
  const n=W<570||H<500?32:42;
  if(gameState==='REVIEW'){
    const cx=W-n/2-15,cy=n/2+13;
    square('pause','暂停菜单','menu',cx,cy,n,pause);
    for(let i=-1;i<=1;i++)line([cx-n*.22,cy+i*n*.15,cx+n*.22,cy+i*n*.15],WHITE,2);
    return;
  }
  square('pause','暂停','pause',W-n/2-15,n/2+13,n,pause);
}
// 义项在构建时已合并。读音表只提供发音和用法，不再次添加同一义项的另一种翻译。
// 同一词性有多种读音时，按具体语义和词形选择，不用本题的录音猜测。
function readingForSense29(w,p,m){
  const rs=readings25(w);
  if(!rs||!m)return 0;
  const k=m.replace(/[（(].*?[）)]/g,'').trim();
  switch(w.word){
    case 'lead':return /^(铅|铅笔芯)$/.test(k)?1:0;
    case 'bow':return /弓|蝴蝶结/.test(k)?1:0;
    case 'bass':return /鲈鱼/.test(k)?1:0;
    case 'polish':return /波兰/.test(k)?1:0;
    case 'tear':return /泪/.test(k)?0:1;
    case 'row':return /争吵|吵闹|争执/.test(k)?1:0;
    case 'read':return /读过|过去式|过去分词/.test(m)?1:0;
    case 'recount':return p==='n.'?2:/计数|数票|计票|重数/.test(k)?1:0;
    case 'wind':return p==='v.'&&!/喘/.test(m)?1:0;
    case 'wound':return /缠绕|发条|过去式/.test(m)?1:0;
    case 'sewer':return /缝纫/.test(m)?1:0;
    case 'conglomerate':return p==='v.'?0:1;
    case 'buffet':return /猛击|冲击/.test(k)?0:1;
    case 'close':return p==='adj.'||p==='adv.'?1:0;
  }
  const i=rs.findIndex(([,pos])=>pos.split(/\s*\/\s*/).includes(p));
  return i<0?0:i;
}
// 先把本题词性的其他意思排在一起，同形异读的意思始终单列。
function previewSenses29(w){
  const rs=typeof w.id==='number'&&readings25(w);
  const groups=new Map([[w.pos,[]]]),extra=new Map();
  for(const [p,m] of senses25(w)){
    const index=rs?readingForSense29(w,p,m):0,table=index?extra:groups;
    const title=index?p+' '+rs[index][0]:p;
    if(!table.has(title))table.set(title,[]);
    table.get(title).push(m);
  }
  return [...groups,...extra].filter(([,items])=>items.length);
}
// 优先整组换行，单组过长时在义项间断开，续行带上词性。只在更换词或旋屏时测量。
function senseLines29(groups,width,size){
  const lines=[];let line='';
  font(size,640);
  for(const [pos,items] of groups){
    const prefix=pos+'  ',group=prefix+items.join('、');
    if(line&&!pos.includes('/')&&g.measureText(line+'     '+group).width<=width){line+='     '+group;continue}
    if(line)lines.push(line);
    line='';
    for(const item of items){
      const next=line?line+'、'+item:prefix+item;
      if(line&&g.measureText(next).width>width){lines.push(line);line=prefix+item}
      else line=next;
      if(g.measureText(line).width>width){
        // 专业义项的括注和异读音标较长。换行显示，以免小屏上整行压成极小的字。
        const split=tipWrap29(item,Math.max(38,width-g.measureText(prefix).width-1),size);
        if(split.length>1){lines.push(prefix+split.shift());line=split.join('')}
      }
    }
  }
  if(line)lines.push(line);
  return lines;
}
function previewLayout29(q,word){
  const last=q.layout29;
  if(last?.word===word&&last.W===W&&last.H===H)return last;
  const wide=W>=485,compact=H<440,pad=wide?23:14;
  const w=Math.min(662,W-(compact&&wide?112:24)),body=w-2*pad;
  const cap=H-(W-w>=110?20:Math.min(112,Math.floor(H*.22)));
  const groups=previewSenses29(word);
  let out;
  for(let n=0;n<=14;n++){
    const scale=Math.min(1,wide?1:.95,cap/379)*(1-.036*n);
    const sz=(base,min)=>Math.max(min,Math.round(base*scale));
    const wordSize=sz(51,25),hint=sz(16,12),ipa=sz(20,13),main=sz(33,18);
    const sub=sz(18,12),ex=sz(18,12),lines=senseLines29(groups,body,sub);
    const bh=sz(52,36),side=clamp(sz(48,40),speech25.minTap,speech25.tap);
    // 采用与 exampleText 相同的空格和单词宽度，长句优先增高卡片。
    font(ex,600);
    let rows=1,line=0;
    const span=body-16-side-speech25.gap,space=g.measureText(' ').width;
    for(const token of (word.example||'').split(' ')){
      const u=g.measureText(token).width;
      if(line&&line+space+u>span){rows++;line=0}
      line+=u+(line?space:0);
    }
    const exampleH=word.example?Math.max(side,Math.ceil(ex*(1.15+1.46*(rows-1)))):0;
    const gap=sz(15,5),subH=lines.length*Math.round(sub*1.41);
    const top=hint*1.55,wordY=top+hint*.91+wordSize*.61,ipaY=wordY+wordSize*.72+ipa*.83;
    const mainY=ipaY+ipa*.97+main*.85,subY=mainY+main*.71+(lines.length?gap*.18:0);
    const exY=subY+subH+gap*1.31+exampleH/2;
    const by=exY+exampleH/2+gap*1.4,h=Math.ceil(by+bh+gap*1.48);
    out={W,H,w,word,pad,body,wordSize,hint,ipa,main,sub,ex,lines,exampleH,bh,top,wordY,ipaY,mainY,subY,exY,by,h};
    if(h<=cap)break;
  }
  return q.layout29=out;
}
function promptCard(q){
  const word=q.study||q.w,hold=!!q.hold20,d=previewLayout29(q,word);
  const {w,h,pad,body,bh}=d,x=(W-w)/2,y=(H-h)/2,mid=W/2,by=y+d.by;
  rect(0,0,W,H,'#070a26b8');
  round20(x,y,w,h,24,vert(y,h,'#252e6a','#141c49','#11183a'),'#779cef',1.8);
  label(q.letterRun?'同色一组，沿同一跑道收集':'初见练习 · 不计连击',mid,y+d.top,d.hint,CYAN,'center',730,body);
  previewWord254(q,word,y+d.wordY,d.wordSize,w);
  label(word.pos+'    '+word.phonetic,mid,y+d.ipaY,d.ipa,DIM,'center',630,body);
  label(word.meaning,mid,y+d.mainY,d.main,GOLD,'center',820,body);
  d.lines.forEach((s,i)=>label(s,mid,y+d.subY+(i+.5)*Math.round(d.sub*1.41),d.sub,'#deebff','center',640,body));
  if(word.example){
    const active=isReading25(word,'example'),ey=y+d.exY;
    round20(x+pad,ey-d.exampleH/2-4,body,d.exampleH+8,13,active?'#10365d':'#0b153c92',active?'#3dc8d9':'#364d81');
    exampleLine25(word,'previewExample25',mid,ey,body-16,d.exampleH,d.ex);
  }
  const gap=w<400?6:9,cw=(body-2*gap)/3;
  slim('previewHold20',hold?'恢复计时':'暂停阅读',x+pad,by,cw,bh,()=>{q.hold20=!q.hold20},hold);
  const id=wordClipId(word),ok=eligibleClip(id,true)||hasLocal25();
  slim('previewRead20',ok?'重听单词':'暂无录音',x+pad+cw+gap,by,cw,bh,()=>{
    if(walls[0]!==q||!q.preview)return;
    q.hold20=true;unlockAudio(true);
    if(!eligibleClip(id,true)&&hasLocal25())lineAudio25(word,null,word.word,'word');
    else cheerWord(word,true);
  },true,!ok);
  actionButton('preview',q.letterRun?'去收集':'去答题',x+pad+2*(cw+gap),by,cw,bh,()=>leavePreview29(q));
  const track=body-8;
  round20(x+pad+4,y+h-9,track,3,2,'#374776');
  round20(x+pad+4,y+h-9,track*clamp(q.preview/R.preview,0,1),3,2,hold?GOLD:CYAN);
}

// 横屏时把两侧留给拇指，技能、加速和跳过排在中间。全部坐标相对刘海安全区。
const actionPad29=()=>W<600?12:22;
const actionHeight29=()=>H<500?36:48;
function actionBar29(){
  if(!touchDevice||W<=H||!canSteer29())return null;
  const c=CONFIG.mobile29,left=clamp(Math.round(W*c.barInset),52,104);
  const h=clamp(Math.round(H*.114),40,50),y=H-h-clamp(Math.round(H*.031),8,22);
  const boost=Math.min(105,Math.round(W*.14)),action=Math.min(98,Math.round(W*.14));
  const boostX=W-left-boost,actionX=boostX-c.gap-action;
  return {left,h,y,boost,boostX,action,actionX};
}
// 箭头只是画在两侧的引导光效，不创建透明按钮，也不拦截半屏触控。
function drawMoveHint29(){
  const left=mode.moveHint29;
  if(!(left>0)||!canSteer29()||walls[0]?.resolved)return;
  const c=CONFIG.mobile29.hint,t=c.seconds-left;
  const pulse=save.settings.flash ? .5-.5*Math.cos(TAU*t*c.pulses/c.seconds) : .72;
  const alpha=Math.min(1,t/c.fade,left/c.fade);
  const size=clamp(Math.min(W,H)*.041,c.minSize,c.maxSize),edge=clamp(W*c.side,3.15*size,5.6*size);
  const cy=Math.min(H*c.level,runnerFoot().y-2.4*size);
  for(const dir of [-1,1]){
    const x=dir<0?edge:W-edge,ink=dir<0?'#57edff':'#ff80c4';
    g.save();g.translate(x,cy);
    g.globalAlpha=alpha;
    haze(0,0,size*4.15,'#030a2cf2');
    g.save();g.scale(dir*size,size);
    g.translate(.44*(pulse-.5),-.43);
    g.lineCap=g.lineJoin='round';
    g.globalAlpha=alpha*(.54+.46*pulse);
    const stroke=[-.98,0,.91,0,.12,-.78,.91,0,.12,.78];
    line(stroke,'#071334',.59);
    glow(ink,9);line(stroke,ink,.43);unglow();line(stroke,WHITE,.22);
    g.restore();
    glow('#020929',5);
    const caption=dir<0?'按住左移':'按住右移';
    font(size,800);g.textAlign='center';g.textBaseline='middle';
    g.strokeStyle='#071337';g.lineWidth=3;g.lineJoin='round';
    g.strokeText(caption,0,1.22*size);unglow();
    g.fillStyle=WHITE;g.fillText(caption,0,1.22*size);
    g.restore();
  }
}
function boostButton(){
  if(!touchDevice||mode.warning>0)return;
  const bar=actionBar29(),pad=actionPad29(),h=bar?.h??actionHeight29(),w=bar?.boost??Math.min(105,W*.235);
  const active=boosting(),x=bar?.boostX??(W-w-pad),y=bar?.y??(H-h-pad);
  if(active)glow(CYAN,11);
  box(x,y,w,h,active?CYAN:'#0a2344ed',active?WHITE:CYAN,8,1.5);unglow();
  label(active?'↑  ×'+(walls[0]?.letterRun?.active?CONFIG.letterRun.boost:R.boost):'↑ 加速',x+w/2,y+h/2,Math.min(18,h*.4),active?'#062038':CYAN,'center',850,w-10);
  area('boost','按住加速，松开恢复常速',x,y,w,h,()=>{});
}
function skillStrip(){
  const review=!!walls[0]?.review24;
  const active=CONFIG.skills.filter(([id])=>!(review&&mainSkill28(id))&&(run.skills[id]||run[id]&&id!=='cut'));
  const bar=actionBar29(),pad=bar?.left??actionPad29(),h=bar?.h??(touchDevice?actionHeight29():H<500?30:36),y=bar?.y??(H-pad-h);
  const boostSpace=bar?bar.boost+CONFIG.mobile29.gap:touchDevice?Math.min(105,W*.235)+10:0;
  const bw=bar?.action??Math.min(98,W*.213),free=W-2*pad-bw-8-boostSpace;
  const wrap=bar?free<active.length*44:Math.min(free,W*.48-pad)<active.length*57;
  const w=Math.min(wrap?W-2*pad:bar?free:Math.min(free,W*.48-pad),active.length*105);
  active.forEach(([id,name,each,key],i)=>{
    const left=run[id],t=left?typeof left==='boolean'?'生效':Math.ceil(left)+'s':'×'+run.skills[id];
    const cell=w/active.length;
    slim('skill'+id,(touchDevice||W<580?'':key+' ')+name+' '+t,pad+i*cell,wrap?y-h-CONFIG.mobile29.rowGap:y,cell-5,h,()=>useSkill(id),true,!!left,id==='shield'?GOOD:CYAN);
  });
  const cost=review?(walls[0]?.insert24?P.reviewPass:0):P.pass;
  slim('skip',(touchDevice?'':'S ')+'跳过'+(cost?' −'+cost:''),W-pad-bw-boostSpace,y,bw,h,skipWall);
}
function promptY20(){
  return H<520?(W<550?104:Math.max(32,H*.127)):W<950?Math.max(127,H*.164):Math.max(73,H*.15);
}
function missionY20(){return promptY20()+(H<520?41:53)}
function hud(){
  const short=H<520,small=W<950,m=small?13:26,y=short?24:33;
  rect(0,0,W,short?94:139,vert(0,short?94:139,'#060822ef','#070d2aaa','#0a0d3100'));
  const risk=run.score<=(walls[0]?.insert24?P.reviewWrong:P.wrong);
  label(run.race24?run.race24.fun?'旧词畅跑':'已消 '+run.race24.b.cleared24+' 词':fmt(run.score)+' 能量',m,y,small||short?22:30,run.race24?WHITE:risk?PINK:run.score>P.regularMax?CYAN:WHITE,'left',900,small?110:162,NUM);
  masteryBar(m,y+(small?(short?20:22):short?26:34),small?Math.min(124,W*.38):148,true);
  pauseButton();
  const right=W-(small||short?64:86);
  for(let i=0;i<Math.max(R.hearts,run.hearts);i++)icon('heart',right-i*(small?20:29),y,small?18:24,i<run.hearts?PINK:'#454465');
  const centered=small&&(!short||W<550);
  label(Math.floor(run.meters)+' m',centered?W*.46:right,y+(centered?0:short?30:35),small||short?16:20,WHITE,centered?'center':'right',800,centered?W*.23:105);
  if(!run.race24&&save.guard20){starPin(m+(small?96:142),y+2,8,GOLD)}
  const tier=comboTier(),e=EV[tier];
  if(run.combo){const compact=small||short,xx=compact?W-14:right-71;
    tierDial(tier,xx,y+(short?W<550?26:54:34),short&&W>=550?W*.23:small?Math.min(W*.46,156):Math.min(162,xx-W/2-Math.min(W*.405,450)/2-24),compact)}
  const q=walls[0];
  if(!q?.letterRun?.active)paintMission(short,small);
  if(q?.preview>0){promptCard(q);return}
  if(q?.letterRun?.active){letterHud24(q);drawMoveHint29();return}
  if(q){
    // 从出题到过墙只有一个题干。音标、词性和例句留在学习卡上。

    if(q.hear20&&(audioError||brokenClips.has(wordClipId(q.w))||!save.settings.sound||!save.settings.voice))q.hear20=false;
    const t=q.resolved?q.w.word+'  ·  '+q.w.meaning:q.hear20?(q.replay20?'查看单词':'再听一次'):q.prompt;
    const narrow=small&&(!short||W<550);
    const ww=Math.min(narrow?W-32:W*(short?.41:.405),450);
    const yy=promptY20();
    const height=(short?44:64)+(q.resolved?(short?14:18):0);
    const shade=q.resolved?q.chosen===q.correct?GOOD:q.chosen<0?GOLD:PINK:scene().accent;
    const top=yy-height/2;
    const left=(W-ww)/2;box(left,top,ww,height,vert(top,height,'#191f46','#090f29','#090e2b'),col(shade,.73),9,1.35);
    round20(left+4,top+3,ww-8,height*.34,9,'#d5edff0a');
    label(t,W/2,yy-(q.resolved?height*.142:0),short?24:narrow?30:35,WHITE,'center',820,ww-24);
    if(q.hear20&&!q.resolved){
      icon('sound',left+ww*.16,yy,height*.42,CYAN);
      area('ear20',t,left,top,ww,height,()=>hearAgain20(q));
    }
    if(q.resolved)label(mode.feedback?.label||'',W/2,yy+height*.267,short?12:15,shade,'center',650,ww-20);
    else{
      rect((W-ww)/2+7,top+height-2,(ww-14)*clamp(q.z/q.lead,0,1),2,shade);
      skillStrip();
    }
  }
  boostButton();
  drawMoveHint29();
  if(mode.warning>0){
    rect(0,0,W,H,'#090824ac');
    label('拼词挑战 · 赚点分',W/2,H*.47,36+Math.sin(time*9)*2,CYAN,'center',850,W-25);
    label(Math.ceil(mode.warning),W/2,H*.58,36,WHITE);
  }
}
// 拼词舞台保持独立的平面坐标，光环与星轨取当前角色的主题色。
// 字母拼词的远景只在进场或旋转屏幕时重绘。把最亮的星球和云带放到操作区外沿。
function orbitBackdrop20(base){
  const rnd=seedRandom(34304),m=Math.min(W,base),top=typingTop();
  rect(0,0,W,H,vert(0,base,'#080e29','#111449','#211849','#09225a'));
  haze(W*.08,base*.49,m*.53,'#92389e58');
  haze(W*.87,base*.77,m*.63,'#295cef64');
  g.save();g.translate(W*.44,base*.47);g.rotate(-.32);
  for(let j=0;j<45;j++){
    const x=(rnd()-.5)*W*1.6,y=(rnd()-.5)*m*.24;
    haze(x,y,m*(.041+rnd()*.17),j%3?'#7f5eff0f':'#ff759c0f');
  }
  g.restore();
  stars(W,base,Math.ceil(W*base/1980),seedRandom(393));
  // 薄暮星和卫星。背面星环被行星遮挡，前半环带有透光的冰蓝色边缘。
  const r=m*.119;
  g.save();g.translate(W-r*.57,base*.61);g.rotate(-.38);
  haze(0,0,r*1.9,'#5ed6ff29');
  const orbit=(start,end,color,sw)=>{g.beginPath();g.ellipse(0,0,1.74*r,.315*r,0,start,end);g.strokeStyle=color;g.lineWidth=sw;g.stroke()};
  orbit(Math.PI,TAU,'#5c66ad',r*.13);
  circle(0,0,r,vert(-r,2*r,'#82c7e6','#4772c4','#2e358b','#1d1c56'),'#90edff73',1.1);
  g.save();g.clip();
  for(let i=0;i<16;i++)rect(-r,(rnd()*2-1)*r,2*r,(rnd()*.083+.012)*r,i%3?'#e5faff11':'#1f398023');
  circle(r*.44,r*.38,r*1.09,'#190f543f');
  g.restore();
  orbit(0,Math.PI,'#312e7c',r*.19);orbit(0,Math.PI,'#869ee3',r*.105);
  orbit(0,Math.PI,'#d0edff',1.3);
  g.restore();
  circle(W-r*2.12,base*.62-r*.67,r*.135,'#7370cb','#c4dfff',.7);
  // 地平线上的晨光和星际平台
  const rr=Math.max(W*1.23,m*1.55),cy=base+rr-m*.131,x=W*.5;
  const curve=(off,c,sw)=>{g.beginPath();g.arc(x,cy,rr+off,Math.PI,TAU);g.strokeStyle=c;g.lineWidth=sw;g.stroke()};
  for(let j=1;j<=9;j++)curve(m*j*.006,'#55a5ff10',m*.012);
  circle(x,cy,rr,vert(cy-rr,m*.17,'#58aaff','#3553b4','#1d2c7d','#0b1541'));
  curve(0,'#a9fbff',2);curve(-m*.007,'#60dfff9c',1);
  g.save();g.beginPath();g.arc(x,cy,rr,0,TAU);g.clip();
  for(let j=0;j<92;j++){
    const dx=(rnd()-.5)*W*1.2,yy=cy-Math.sqrt(rr**2-dx*dx)+rnd()*.127*m;
    ellipse(x+dx,yy,5+rnd()*m*.096,.8+rnd()*m*.006,'#c9dcff21');
  }
  g.restore();
  haze(W*.27,cy-rr+W*.021,m*.18,'#69f6ff64');
  rect(0,0,W,top*.99,vert(0,top,'#070e29','#080e2999','#070e2900'));
  rect(0,base,W,H-base,'#070d29');
}
function orbitGlyph20(l){
  const bad=mode.errorUntil>time&&l.char===mode.errorKey;
  const c=bad?'#ff728a':'#63f2ff',x=l.x,y=l.y;
  const first=typingTop(),a=clamp((y-first)/35,0,1);
  // 尾光从球体背后向上延伸。在标题附近缩回去，避免盖住拼写提示。
  if(a>.08){
    const h=49*a;
    poly([x-17,y-9,x-7,y-12-h,x+7,y-12-h,x+17,y-9],vert(y-h-12,h,'#6199ff00',col(c,.26)));
    line([x-9,y-15,x-9,y-15-16*a],col(c,.43),1.3);
    line([x+6,y-17,x+6,y-17-26*a],col(c,.29),1.15);
  }
  haze(x,y,35,col(c,.26));
  circle(x,y+2,22,'#070b2c');
  circle(x,y,21,bad?vert(y-21,42,'#db4866','#672151','#42204c'):vert(y-21,42,'#4f95e7','#183888','#1e2173','#384bac'),c,1.7);
  circle(x,y,18,null,'#bef9ff43',1);
  g.beginPath();g.arc(x,y,17.6,3.84,4.83);g.lineWidth=2.1;g.strokeStyle='#e1ffffbc';g.stroke();
  circle(x+11,y+11,1.3,'#a4fbff');
  label(l.char,x,y+2,25,'#08114f','center',900);
  label(l.char,x,y+.3,25,WHITE,'center',900);
}
function orbitSpelling20(top){
  const chars=mode.spell.toUpperCase(),n=chars.length;
  const step=Math.min(34,(W-22)/n,top*.255),center=top*.71;
  for(let i=0;i<n;i++){
    const x=W*.5+(i-(n-1)*.5)*step,filled=i<mode.index,hot=i===mode.index;
    if(filled)label(chars[i],x,center,step*.79,mode.wait?GOOD:WHITE,'center',880);
    round20(x-step*.34,center+step*.41,step*.68,hot?3.5:2,1,filled?GOOD:hot?GOLD:'#bccbe6a6');
    if(hot)circle(x,center+step*.035,step*.074,GOLD);
  }
}

function typingStage(base){
  const a=avatar(),c=a.accentColor;
  rect(0,0,W,H,'#030415');
  if(!mode.stars||mode.stars.width!==Math.ceil(W)||mode.stars.height!==Math.ceil(H)){
    mode.stars=buffer(()=>orbitBackdrop20(base),1);
  }
  stamp(mode.stars);
  const r=seedRandom(644);
  for(let i=0;i<36;i++){
    const x=r()*W,p=(r()+time*.087)%1;
    rect(x,p*base,r()+.7,1.5+r()*5,col(i%2?c:WHITE,.42*Math.sin(p*Math.PI)));
  }
  const u=Math.min(1,W/620);
  g.save();g.translate(W/2,base);g.scale(1,.135);
  haze(0,0,u*350,col(a.glowColor,.44));
  for(let i=0;i<3;i++){
    const k=(time*.6+i/3)%1;
    circle(0,0,43+165*u*k,null,col(c,.75*(1-k)),3);
  }
  g.restore();
  line([0,base,W,base],gradient(0,0,W,0,['#171e48',c,'#171e48']),2);
}
function drawTyping(){
  const base=typingBase();
  typingStage(base);
  drawStarCannon();drawStarShots();
  for(const b of bullets){
    if(letters.some(l=>Math.abs(l.x-b.tx)<40&&Math.abs(l.y-b.ty)<44))continue;
    g.save();g.globalAlpha=.8-.52*b.elapsed/b.span;box(b.tx-18,b.ty-18,36,36,'#24314f',GOLD,6);label(b.ch,b.tx,b.ty+1,22,GOLD,'center',850);g.restore();
  }
  for(const l of letters){
    orbitGlyph20(l);
    area('fall'+letters.indexOf(l),l.char,l.x-22,l.y-22,44,44,()=>fire(l.char));
  }

  const sm=W<580;
  label('字母拼词',16,28,sm?17:23,CYAN,'left',850);
  const remaining=Math.max(0,T.seconds-time),dial=remaining<6?PINK:CYAN;
  const xc=W<442?W*.398:W*.5;
  round20(xc-29,11,58,31,15,'#202d59',col(dial,.56),1);
  label(Math.ceil(remaining)+' s',xc,27,17,WHITE);
  rect(0,0,W*remaining/T.seconds,2.5,dial);
  label('命中 '+mode.hits+'  /  漏掉 '+mode.misses,W-61,28,sm?12:17,DIM,'right',700,W*.29);
  pauseButton();
  const top=typingTop();
  label(mode.word.meaning,W/2,Math.max(51,top*.46),Math.min(25,top*.18),WHITE,'center',800,W-40);
  orbitSpelling20(top);
  if(touchDevice){
    const u=Math.min(W/10,(H-base-10)/3),h=(H-base-9)/3;
    ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((row,j)=>[...row].forEach((ch,i)=>{
      const x=(W-row.length*u)/2+i*u,y=base+5+j*h;
      const c=mode.errorUntil>time&&mode.errorKey===ch?PINK:mode.litUntil>time&&mode.lastKey===ch?CYAN:null;
      box(x+1,y,u-2,h-3,c?col(c,.3):'#141c3a',c||'#464f80',4);label(ch,x+u/2,y+h*.5,Math.min(18,h*.5),c||WHITE);
      area('key'+ch,ch,x,y,u,h,()=>fire(ch));
    }));
  }else label('正确率  '+pct(accuracy()),W/2,H-20,15,CYAN);
}

// 速记与测验共用页眉、时间显示。例句按词换行，并保留目标词的高亮。
// 例句中常见的复数、过去式、进行时及带连字符的词也能标亮。
function exampleForms(w){
  const k=spellForm(w),tail=k.slice(-1),base=k.slice(0,-1),forms=new Set([k,k+'s',k+'es',k+'ed',k+'ing',k+'er',k+'est']);
  if(tail==='e')for(const v of ['d','r','st'])forms.add(k+v);
  if(tail==='e')forms.add(base+'ing');
  if(tail==='y')for(const v of ['ies','ied','ier','iest'])forms.add(base+v);
  for(const v of ['ed','ing','er','est'])forms.add(k+tail+v);
  if(k.endsWith('um'))forms.add(k.slice(0,-2)+'a');
  if(k.endsWith('us'))forms.add(k.slice(0,-2)+'i');
  return forms;
}
function exampleText(w,x,y,max,size,center=true,blockHeight=0){
  const forms=exampleForms(w);
  const tokens=w.example.split(' '),rows=[];let row=[],len=0;
  font(size,600);const space=g.measureText(' ').width;
  for(const token of tokens){
    const n=g.measureText(token).width;
    if(len+n+space>max&&row.length){rows.push([row,len]);row=[];len=0}
    row.push([token,n]);len+=n+(row.length>1?space:0);
  }
  rows.push([row,len]);
  // 速记卡按实际行数排版，让长例句和易混词在窄屏上也有间隔。
  if(blockHeight){
    const total=size*(1.15+1.46*(rows.length-1));
    if(size>6&&(total>blockHeight||rows.some(row=>row[1]>max))){
      return exampleText(w,x,y,max,size-1,center,blockHeight);
    }
    y-=size*.73*(rows.length-1);
  }
  rows.forEach(([words,width],j)=>{
    let xx=x-(center?width*.5:0);
    for(const [word,n] of words){
      const norm=word.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      const hi=forms.has(norm.replace(/[^a-z]/g,''))||norm.split(/[^a-z]+/).some(s=>forms.has(s));
      label(word,xx,y+size*1.46*j,size,hi?CYAN:DIM,'left',600);
      xx+=n+space;
    }
  });
}
function clockText(t){let v=Math.ceil(Math.max(0,t));return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')}
function sprintHeader(quiz){
  veil();pauseButton();
  const count=quiz?sprint.test.length:sprint.cards.length;
  const t=quiz?mode.clock:(count-mode.index)*mode.duration-mode.elapsed;
  const y=H<500?28:38,small=W<560;
  label(({repair20:'易混回访',set20:'今日新词',listen:'听音选义',hearSpell:'听音辨词',spell:'提示拼写',due:'到期复习',gate:'章节挑战',revive:'复活挑战',mistake:'错词复习'}[sprint.kind]||(quiz?'默写检测':'背词冲刺'))+'  ·  第 '+sprint.round+' 轮',small?14:34,y,small?15:21,WHITE,'left',750,W*.41);
  label((mode.index+1)+' / '+count,W*.54,y,small?16:20,CYAN);
  if(sprint.kind==='due')label('不限时',W-(small?65:84),y,small?14:17,GOOD,'right',680);
  else label(clockText(t),W-(small?61:84),y,small?16:21,t<10?PINK:WHITE,'right',700);
}
function reviewControls(w,width,cy,r,height){
  const held=mode.reviewHeld,playing=isReading25(w,'word'),ink=held?GOLD:CYAN;
  const gap=Math.min(34,width*.045),bw=Math.min(126,width/2-r-gap-12);
  const bh=clamp(height*.117,36,48),pad=Math.max(0,(46-bh)/2);
  const id=wordClipId(w),local=save.settings.narrator==='device'&&chosenVoice&&window.SpeechSynthesisUtterance;
  const synthetic=!local&&voicePack[id]&&!recorded8(id);
  const available=local||voicePack[id]&&!brokenClips.has(id);
  const caption=!available?'暂无读音':synthetic?'听合成音':mode.reviewPlayed?'重播':!save.settings.sound||!save.settings.voice?'试听':'朗读';
  function control(key,side,title,symbol,color,action,active,description,disabled=false){
    const cx=W/2+side*(r+gap+bw/2),x=cx-bw/2,y=cy-bh/2,hot=hover===key&&!disabled;
    const c=disabled?'#8491af':color,sz=Math.min(17,bh*.415,(bw-12)/(title.length+1.7));
    const ix=cx-(title.length+.43)*sz/2;
    box(x,y,bw,bh,col(c,active?.17:hot?.13:.055),col(c,hot||active?1:.61),8,1.3);
    if(active&&symbol==='sound'){
      for(let j=-2;j<=2;j++){
        const h=sz*(.18+.41*Math.abs(Math.sin(performance.now()*.012+j*1.2)));
        line([ix+j*sz*.245,cy-h,ix+j*sz*.245,cy+h],c,2.3);
      }
    }else icon(symbol,ix,cy,sz*1.25,c);
    label(title,cx+sz*.85,cy,sz,disabled?c:active?c:WHITE,'center',740,bw-2*sz);
    area(key,description,x,y-pad,bw,bh+pad*2,action,disabled);
  }
  control('cardTimer',-1,held?'继续':'暂停',held?'play':'pause',ink,toggleCardTimer,held,held?'继续计时':'暂停计时');
  control('cardRead',1,caption,available?'sound':'mute',CYAN,readCard,playing,caption+' '+w.word,!available);
  circle(W/2,cy,r,null,'#263661',4);
  g.beginPath();g.arc(W/2,cy,r,-Math.PI*.5,TAU*(1-mode.elapsed/mode.duration)-Math.PI*.5);
  g.lineWidth=4;g.strokeStyle=ink;g.stroke();
  label(Math.ceil(mode.duration-mode.elapsed),W/2,cy,r*.89,held?ink:WHITE);
}
function drawReview(){
  sprintHeader(false);
  const w=sprint.cards[mode.index],short=H<545;
  const width=Math.min(W-32,710),x=(W-width)/2,height=Math.min(545,H-(short?92:162)),y=(H-height)/2+12;
  box(x,y,width,height,'#0b1133f7','#5965ad',14);
  const r=Math.min(height*.076,37),cy=y+height*.122;
  reviewControls(w,width,cy,r,height);
  label(w.word,W/2,y+height*.297,Math.min(57,height*.12),WHITE,'center',850,width-26);
  label(w.phonetic,W/2,y+height*.417,Math.min(22,height*.061),DIM,'center',600,width-40);
  label(w.pos+'  '+w.meaning,W/2,y+height*.53,Math.min(32,height*.075),CYAN,'center',750,width-36);
  const mixed=height>355&&byId.get(w.confused);
  const exampleSize=Math.min(W<550?16:20,height*.05);
  exampleLine25(w,'cardExample25',W/2,y+height*(mixed?.665:.69),width-42,height*(mixed?.158:.195),exampleSize);
  if(mixed)label('易混  '+mixed.word+'  ·  '+mixed.meaning,W/2,y+height*.774,14,GOLD,'center',650,width-34);
  const bh=Math.min(height*.134,58),bw=Math.min(width-46,318);
  actionButton('next','记住了，下一个',(W-bw)/2,y+height*.88-bh*.5,bw,bh,skipCard);
  if(sprint.last&&mode.index===0){
    const q=sprint.last;
    if(time<R.feedback){
      hitAreas=[];
      rect(0,0,W,H,'#06081afe');
      label(sprint.label,W/2,H*.32,25,PINK);
      label(q.w.word,W/2,H*.46,36,WHITE,'center',800,W-36);
      label(q.w.meaning,W/2,H*.56,25,GOOD,'center',750,W-36);
    }else label(q.w.word+'   '+q.w.meaning,W/2,y+height+(H-y-height)*.52,short?12:16,GOOD,'center',700,width);
  }
}
function drawSpelling(){
  const {w,mask}=mode.question,show=mode.wait>0,miss=mode.chosen===-1;
  label(w.meaning,W/2,H*.212,Math.min(37,H*.08),WHITE,'center',850,W-46);
  const clue=clue20(w),small=Math.min(17,H*.043);
  label(w.pos+'   ·   '+mask.length+' 个字母   ·   只填空格',W/2,H*.292,small,'#c1d5ff','center',680,W-30);
  if(show){
    const detail=miss?(mode.typed?'你拼成了  '+fillSpell241(mask,mode.typed):'记住这个词，下次再试'):'拼写正确';
    label(w.word,W/2,H*.4,Math.min(38,H*.079),miss?PINK:GOOD,'center',840,W-42);
    label(detail,W/2,H*.496,small,miss?PINK:GOOD,'center',650,W-40);
  }else{
    drawSpellCells241(mask,mode.typed,W/2,H*.399,W-26,Math.min(47,H*.098),H*.104);
    const cue=mode.spellNote241||(mode.alt20?mode.alt20+' 也符合释义，换个词试试，不扣分':clue||spellCue241(mask,mode.typed));
    label(cue,W/2,H*.499,small,mode.spellNote241?GOLD:mode.alt20?GOOD:'#c6d5ff','center',650,W-26);
  }
  const u=Math.min(53,(W-10)/10,H*.103),y=H*.56;
  ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((row,j)=>[...row].forEach((ch,i)=>{
    const x=(W-row.length*u)/2+i*u;
    slim('spell'+ch,ch,x+1,y+j*u,u-3,u-3,()=>spellingKey(ch),false,show);
  }));
  const bw=Math.min(139,(W-36)/3),bh=Math.min(43,H*.092);
  ['Backspace','pass','Enter'].forEach((id,i)=>slim('spell'+id,['退格','忘记了','提交'][i],W/2-1.5*bw+(bw*i),y+3*u+6,bw-5,bh,()=>i===1?answerQuiz(-1):spellingKey(id),i===2,show||i===0&&!mode.typed||i===2&&mode.typed.length!==blankCount241(mask)));
}
function drawQuiz(){
  if(sprint.kind==='placement20')return drawPlace27();
  sprintHeader(true);
  if(sprint.kind==='due'&&mode.wait)return recallFeedback();
  if(isSpelling())return drawSpelling();
  const q=mode.question,small=W<560,short=H<540;
  const w=Math.min(W-36,660),x=(W-w)/2,bh=Math.min(85,H*.116),gap=small?10:17,bw=(w-gap)/2;
  label((mode.textOnly?'文字练习   ·   ':'')+'已答对 '+mode.correct+' 题   ·   '+passNeed()+' 题通过',W/2,H*.22,short?14:18,DIM,'center',650,W-22);
  if(q.audio&&!mode.wait){
    const bw=Math.min(w,242),bh=Math.min(H*.126,67);
    slim('replay','重播单词',W/2-bw/2,H*.34-bh/2,bw,bh,readQuestion,true);
    icon('sound',W/2-bw*.32,H*.34,22,CYAN);
  }else label(mode.wait&&q.audio?q.w.word+' · '+q.w.meaning:q.prompt,W/2,H*.34,Math.min(54,H*.105),WHITE,'center',850,w);
  q.labels.forEach((t,i)=>{
    const xx=x+(i%2)*(bw+gap),yy=H*.48+Math.floor(i/2)*(bh+gap),chosen=mode.chosen===i,show=mode.wait>0;
    const ok=show&&q.correct===i,hi=hover==='choice'+i;
    const edge=ok?GOOD:chosen?PINK:hi?CYAN:'#616ea6';
    box(xx,yy,bw,bh,ok?'#0d4842':chosen?'#601c39':hi?'#233269':'#141a41',edge,8,1.5);
    label('ABCD'[i],xx+bw*.13,yy+bh/2,Math.min(18,bh*.38),edge);
    label(t,xx+bw*.56,yy+bh/2,Math.min(22,bh*.45),WHITE,'center',750,bw*.72);
    area('choice'+i,t,xx,yy,bw,bh,()=>answerQuiz(i),show);
  });
  if(mode.wait>0){
    const ok=mode.chosen===q.correct;
    label((ok?'正确  ·  ':'答错了  ·  ')+q.w.meaning,W/2,H*.85,Math.min(24,H*.054),ok?GOOD:PINK);
  }
}
function scrolling(y,h,len){
  maxScroll=Math.max(0,len-h);scrollYGame=clamp(scrollYGame,0,maxScroll);
  if(maxScroll>0){rect(W-6,y,3,h,'#27294f');rect(W-6,y+scrollYGame/len*h,3,h*h/len,CYAN)}
}
// 商店的场景缩略图不会动，离屏图可在不同尺寸之间复用。
const viewTiles=new Map();
function sceneTile(s){
  if(viewTiles.has(s.id))return viewTiles.get(s.id);
  const tile=document.createElement('canvas'),old=g;
  tile.width=340;tile.height=200;g=tile.getContext('2d');
  landscape(s,340,200,170,135,false);
  poly([163,135,177,135,328,200,12,200],s.trackColor,s.accent,3);
  for(const side of [-1,1]){
    line([170,135,170+side*134,200],s.lineColor,1.3);
    for(let i=0;i<5;i++){
      const f=(i/5)**2;
      const x=170+side*63*f,y=135+65*f;
      line([x,y,x+side*9*f,y+10*f],s.lineColor,1.5);
    }
  }
  g=old;viewTiles.set(s.id,tile);return tile;
}
// 章节商店。点击卡片试穿并说明获取条件，只有「购买并装备」会扣款。
function browse21(c,slot='',wanted=null){
  mode.shelf21=c;mode.cat21=slot;mode.messageEnd21=0;mode.bought21=undefined;
  mode.unlock29=null;mode.hints29=new Map();
  mode.progress21=c>=0?progress21(c):null;
  const goods=c===-3?honors23:c===-2?[...products21.values()].filter(has21):c===-1?classic21:shelves21[c];
  if(c===-2)goods.sort((a,b)=>Number(on21(b))-Number(on21(a)));
  mode.goods21=goods;
  mode.visible21=goods.filter(i=>!slot||i.slot21===slot);
  if(!wanted&&mode.visible21.some(i=>i.id===save.goal21))wanted=save.goal21;
  mode.preview21=mode.visible21.find(i=>i.id===wanted)||mode.visible21.find(i=>i.slot21==='cast'&&!has21(i))||mode.visible21[0];
  mode.seekGoal21=!!wanted;
  mode.reverse21=mode.preview21?.id==='pack24';
  scrollYGame=maxScroll=0;toastLeft=0;
}
function shopOpen21(c=selected14().chapter,wanted=null){
  // 商店可以从地图、装扮和结算进入。挂起结算数据，返回时不再发奖或重播音效。
  const source={tab:mode.career,chapter:mode.chapter,region:mode.region,scroll:scrollYGame};
  if(gameState==='GAMEOVER'){
    source.result=run;source.sprint=sprint;
    enter('MENU');
  }
  enter('SHOP');mode.origin21=source;browse21(c,'',wanted);
}
function shopExit21(){
  const origin=mode.origin21;
  if(origin?.result){
    run=origin.result;sprint=origin.sprint;
    enter('GAMEOVER',{time:1,mode:{},walls:[],particles:[],letters:[],bullets:[],flash:0,shake:0,toast:'',toastLeft:0});
    scrollYGame=origin.scroll;
  }else{
    enter('MENU');
    if(origin?.tab){
      openCareer(origin.tab);
      if(origin.tab==='map')showArea14(origin.chapter,origin.region);
      scrollYGame=origin.scroll;
    }
  }
}
function chooseProduct21(it){
  if(mode.preview21!==it&&(mode.preview21?.id==='pack24'||it.id==='pack24'))mode.reverse21=it.id==='pack24';
  mode.preview21=it;mode.messageEnd21=0;mode.bought21=undefined;effect('tap');
  mode.unlock29=shopHint29(it);
  if(mode.unlock29)say(it.name+'，'+mode.unlock29.text);
}
// 卡片悬停、读屏和点击共用一份说明。门槛与价格取自购买判定，避免章节大小变化时显示旧数字。
function shopHint29(it){
  if(has21(it))return null;
  const lock=gate21(it,it.chapter21===mode.shelf21?mode.progress21:undefined);
  const gap=it.price-save.coins;
  if(!lock&&gap<=0)return null;
  const chapter='第 '+(it.chapter21+1)+' 章';
  let now=lock?lock.now:save.coins,need=lock?lock.need:it.price,unit='金币',goal='攒够 '+fmt(need)+' 金币',tip='跑酷答对、首次过关和记忆宝箱都能赚金币。';
  if(it.stat23){
    // 连续任务按历史最佳发奖。中断后须用当前连续天数计算距离目标还有几天。
    const daily=it.stat23==='boxes23',t=save.guard24,m=save.mem23;
    if(daily||it.stat23==='cleanDays24'){
      const best=now;
      now=dayNumber()-(daily?m.day:t.cleanDay)<=1?(daily?m.days:t.clean):0;
      unit='天';goal='连续 '+need+' 天'+(daily?'完成记忆宝箱':'清空到期复习词');
      tip='最佳 '+best+' 天 · '+(daily?'每天完成一组并至少消除一词。':'每天消词至宝箱和排队区都清空。');
    }else if(it.stat23==='emptied24'){
      unit='次';goal='宝箱满 '+fmt(G24.full)+' 词后清空 '+need+' 次';
      tip=t.fullOnce?'已满过箱，清空宝箱和排队区即可。':'满箱后，清空宝箱和排队区。';
    }else if(it.stat23==='cleared24'){
      unit='词';goal='累计消除 '+fmt(need)+' 词';tip='同一词每天只计一次，跨天可再计。';
    }else{
      unit='词';goal=fmt(need)+' 个词通过'+(it.stat23==='week23'?'七日':'三十日')+'验证';
      tip='在宝箱完成到期验证，每词只计一次。';
    }
  }else if(lock){
    const k=it.gate21;
    if(k===4){
      unit='颗';goal='在'+chapter+'收集 '+fmt(need)+' 颗星';
      tip='从章节地图闯关，每关取最高星级，最多 3 颗。';
    }else if(k===2||k===5){
      unit='位';goal='击败'+chapter+'的'+(k===2?'区域首领':'章节首领');
      tip=k===2?'在章节地图通关任一区域的首领关。':'在章节地图通关本章最后的章节首领关。';
    }else{
      unit='关';goal='在'+chapter+(k===0?'首次通关任意 1 关':'累计通关 '+fmt(need)+' 关');
      tip='在章节地图过关，重复通关和跳章不计。';
    }
  }
  const done=({天:'已连续',颗:'已收集',位:'已击败',关:'已通关',金币:'已有'}[unit]||'已完成')+' '+fmt(now)+' / '+fmt(need)+' '+unit;
  const left='还差 '+fmt(need-now)+' '+unit;
  const cost=it.stat23?'达标自动赠送，无需金币':lock?'解锁后需 '+fmt(it.price)+' 金币 · '+(gap>0?'还差 '+fmt(gap)+' 金币':'金币已够'):it.chapter21<0?'经典商品 · 攒够金币即可购买':'章节条件已达成 · 攒够金币即可购买';
  return {locked:!!lock,goal,done,left,tip,cost,now,need,ratio:now/need,showCoins:gap>0,text:goal+'，'+done+'，'+left+'。'+tip+cost};
}
function thumb21(it){
  // 小图按角色、皮肤或配件编号惰性缓存，试穿区保留实时动画。
  const cache=mode.thumbs21??=new Map();
  if(cache.has(it.id))return cache.get(it.id);
  const img=document.createElement('canvas'),old=g;
  img.width=224;img.height=152;g=img.getContext('2d');
  try{
    g.translate(112,76);g.lineCap=g.lineJoin='round';
    if(it.slot21==='cast')actor(it,0,65,128,true,.65,false);
    else if(it.id==='libraryRide24'){
      g.translate(0,49);g.scale(.8,.8);bookWings24({at:20},.8,true);
    }
    else if(it.slot21==='ride'){
      g.translate(0,53);g.scale(.78,.78);starSail23({at:20,a:'#aafff9',b:'#9d68ed'},.8,true);
    }
    else if(it.slot21==='skin')shirt21(it,0,0,163);
    else accessory21(it,0,0,it.slot21==='buddy'?119:it.slot21==='hat'?158:201,true,0);
  }finally{g=old}
  if(cache.size>=36)cache.delete(cache.keys().next().value);
  cache.set(it.id,img);return img;
}
function lockIcon21(x,y,s,ink){
  g.save();g.translate(x,y);g.scale(s/18,s/18);
  g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.arc(0,-2,4.1,Math.PI,TAU);g.stroke();
  round20(-6,-2,12,9,2,ink);circle(0,1.8,1.3,'#22214c');g.restore();
}
function slotHue21(it){return it.ink21||it.accentColor||it.accent||CYAN}
function itemHint29(it){
  if(has21(it))return null;
  if(!mode.hints29.has(it))mode.hints29.set(it,shopHint29(it));
  return mode.hints29.get(it);
}
function button21(id,name,x,y,w,h,fn,on=false,dim=false){
  const hot=hover===id;
  const bg=on?vert(y,h,'#89fff3','#38d5ff'):hot?'#393f83':dim?'#11183b':'#1d2655';
  round20(x,y,w,h,Math.min(12,h*.34),bg,on?'#b3fff6':hot?'#7cb2ef':'#434e83',on?1.7:1);
  label(name,x+w/2,y+h*.53,Math.min(16,h*.45),on?'#12214b':dim?'#9eaad7':WHITE,'center',780,w-5);
  area(id,name,x,y,w,h,fn);
}
function itemCard21(it,x,y,w,h){
  const own=has21(it),using=on21(it),selected=it===mode.preview21,hot=hover===it.id;
  // 同一货架的门槛进度固定，避免每帧重复格式化所有商品的提示文本。
  const hint=itemHint29(it),locked=hint?.locked,hue=slotHue21(it);
  const b=Math.min(15,w*.12),small=w<122;
  round20(x,y,w,h,b,selected?'#194474':hot?'#2c326b':'#151c42',selected?CYAN:hot?'#919dff':'#394576',selected?2.4:1.1);
  const foot=clamp(h*.325,40,55),ah=h-foot,mid=x+w*.5;
  g.save();round20(x+2,y+2,w-4,ah-2,b,'#13193a');g.clip();
  if(it.slot21==='scene')g.drawImage(sceneTile(it),x,y,w,ah);
  else{
    rect(x,y,w,ah,vert(y,ah,col(hue,.15),col(hue,.04)));
    haze(mid,y+ah*.6,ah*.79,col(hue,.25));
    for(let i=0;i<4;i++)glint7(x+w*[.14,.84,.25,.76][i],y+ah*[.6,.24,.25,.78][i],i%2?2:3,col(WHITE,.52),i);
    const ww=Math.min(w-3,ah*1.49);
    g.drawImage(thumb21(it),mid-ww/2,y+(ah-ww*152/224)/2,ww,ww*152/224);
  }
  g.restore();
  if(locked||own){
    const cx=x+14,cy=y+14,ink=using?GOOD:own?CYAN:'#d0d8f5';
    circle(cx,cy,10,'#0a133cd9',col(ink,.45));
    if(locked)lockIcon21(cx,cy,15,ink);else icon('check',cx,cy,13,ink);
  }
  if(!own&&mode.origin21?.result?.newStock21?.includes(it.id)){
    round20(x+5,y+5,26,19,7,GOLD);label('新',x+18,y+15,13,'#321c4c','center',900);
  }
  if(it.id===save.goal21){circle(x+w-14,y+14,10,'#1e164c');icon('heart',x+w-14,y+14,14,PINK)}
  label(it.name,mid,y+ah+foot*.29,small?13:16,WHITE,'center',780,w-9);
  const price=fmt(it.price),ty=y+ah+foot*.71;
  if(!own&&it.stat23)label('记忆限定',mid,ty,small?12:14,'#f7cc8e','center',730,w-8);
  else if(!own){
    const sz=small?12:14; font(sz,760,NUM);const ww=g.measureText(price).width;
    icon('coin',mid-ww/2-4,ty,sz+2);label(price,mid+8,ty,sz,GOLD,'center',760,w-22,NUM);
  }else label(using?'已装备':it.slot21==='scene'&&save.currentScene===it.id?'无尽模式':'已拥有',mid,ty,small?12:14,using?GOOD:DIM,'center',710,w-8);
  area(it.id,'预览'+slots21[it.slot21]+' '+it.name+'，'+(own?'已拥有':hint?(locked?'未解锁，':'金币不足，')+hint.text:price+' 金币'),x,y,w,h,()=>chooseProduct21(it));
}
function podium21(x,y,w,h,it,mini){
  const actual=it.slot21==='scene',a=slotHue21(it),c=mode.shelf21;
  const s=actual?it:save.pinScene21||c<0?products21.get(save.currentScene):biomes21[c*2];
  const middle=x+w*.5,doll=dress21(it);
  g.save();round20(x,y,w,h,Math.min(w*.08,20),'#151939');g.clip();
  // 展台用独立的背景画布，避免实时缩略图改动主游戏的相机、音轨或场景缓存。
  const k=s.id+'-'+Math.round(w)+'-'+Math.round(h);
  if(mode.display21?.k!==k){
    const old=g,img=document.createElement('canvas'),r=Math.min(dpr,1.6);
    img.width=Math.ceil(w*r);img.height=Math.ceil(h*r);g=img.getContext('2d');g.scale(r,r);
    try{landscape(s,w,h,w*.5,h*.63,false)}finally{g=old}
    mode.display21={k,img};
  }
  g.drawImage(mode.display21.img,x,y,w,h);
  rect(x,y,w,h,vert(y,h,'#080e2e6b','#080d2510',actual?'#080f3238':'#0f143a95','#0c1238ed'));
  const foot=y+h*(mini?.81:.845),u=Math.min(w*(mini?.65:.7),h*(mini?.61:.68))*(actual?.44:doll.hat?.924:1);
  const rad=Math.min(w*.395,u*.62);
  const t=mode.bought21===undefined?1:clamp((time-mode.bought21)/.85,0,1);
  if(!actual)haze(middle,foot-u*.53,u*.77,col(a,.26));
  ellipse(middle,foot+4,rad,rad*.125,'#080c29');
  ellipse(middle,foot+2,rad,rad*.127,col(a,.84));ellipse(middle,foot,rad*.985,rad*.114,'#3b4286');
  ellipse(middle,foot,rad*.86,rad*.089,'#1b1a4d');ellipse(middle,foot,rad*.67,rad*.055,'#080e30');
  const front=!mode.reverse21;
  if(it.slot21==='ride')ride(doll,middle,foot,u*.83,time*6,tierOf(20),front);
  else actor(doll,middle,foot-u*.055*Math.sin(Math.PI*t),u,front,front?.58+.17*Math.sin(time*3):time*7,true,0);
  if(save.settings.flash)for(let j=0;j<10;j++){
    const f=j/10,xx=middle+(j%2?1:-1)*rad*(.64+.28*Math.sin(j*11+time)*.6+.26*f),yy=foot-u*((f+time*.07)%1);
    glint7(xx,yy,(2+Math.sin(time*3+j))*Math.min(1.65,w/240),j%3?WHITE:GOLD,.24);
  }
  if(t<1)for(let j=0;j<22;j++){
    const f=TAU*j/22,r=u*t*(.5+(j%3)*.19);
    starPin(middle+r*Math.cos(f),foot-u*.51+r*Math.sin(f),u*.038*(1-t),j%2?GOLD:WHITE);
  }
  g.restore();round20(x,y,w,h,Math.min(w*.08,20),null,col(a,.53),1.6);
  const compact=mini||h<195||w<221,turn=compact?43:62,bh=compact?27:33;
  if(!actual)button21('turn21',front?'背面':'正面',x+w-turn-7,y+7,turn,bh,()=>{mode.reverse21=!mode.reverse21;effect('tap')});
  if(!has21(it)){
    const heart=save.goal21===it.id;
    square('goal21',heart?'取消心愿':'设为心愿','heart',x+8+bh*.5,y+7+bh*.5,bh,()=>{save.goal21=heart?null:it.id;persist();effect('tap');mode.notice21=heart?'已取消心愿':'心愿已保存，结算时查看进度';mode.messageEnd21=time+2});
    icon('heart',x+8+bh*.5,y+7+bh*.5,bh*.56,heart?PINK:'#cdd6f9');
  }
  if(!mini&&h>=208){
    const text=actual?'场景预览':it.slot21==='ride'?'随连击进化生效':mode.reverse21?'跑步预览':'试穿预览';
    label(text,middle,y+h-17,13,'#d3e2ff','center',650,w-20);
  }
}
function shopDetail21(x,y,w,h,mini){
  const it=mode.preview21;
  if(!it){
    round20(x,y,w,h,17,'#12183c','#394978');
    label('还没有这类收藏',x+w/2,y+h*.44,18,WHITE);
    label('挑选其他分类或章节看看',x+w/2,y+h*.62,14,DIM);return;
  }
  const own=has21(it),using=on21(it),cost=it.price,shortfall=cost-save.coins,hint=itemHint29(it),locked=hint?.locked;
  const small=mini||h<385;
  const span=mini?Math.min(w*.47,h*1.22):w,bot=mini?0:Math.min(173,Math.max(106,h*.342));
  const galleryH=mini?h:h-bot;
  round20(x,y,w,h,18,'#131b42','#414e87',1.25);
  podium21(x+1,y+1,span-2,galleryH-2,it,mini);
  const lx=mini?x+span+8:x+12,ww=mini?w-span-16:w-24,cy=mini?y:y+galleryH,ht=mini?h:bot,mid=lx+ww/2;
  const bh=Math.min(51,ht*.31),by=y+h-bh-(small?7:12);
  const ry=by-cy;
  const ok=it.slot21==='scene'?'全程场景':it.slot21==='cast'?'角色':slots21[it.slot21];
  label(slots21[it.slot21]+'   ·   '+it.name,mid,cy+ry*.24,small?16:21,WHITE,'center',850,ww);
  let msg=using?ok+'已装备':own?it.slot21==='scene'?'可用于章节和无尽模式':'已拥有，可随时换装':locked?hint.done:shortfall>0?'还差 '+fmt(shortfall)+' 金币':it.slot21==='scene'?'装备后用于章节和无尽模式':'购买后立即装备';
  if(own&&it.slot21==='ride')msg=(using?'已装备':'已拥有')+(it.id==='libraryRide24'?' · 进化时展开星书':' · 进化时展开星帆');
  if(time<mode.messageEnd21)msg=mode.notice21;
  label(msg,mid,cy+ry*.63,small?12:15,own?GOOD:locked?'#cbd0f7':GOLD,'center',680,ww);
  const fill=locked?hint.ratio:cost&&!own?Math.min(1,save.coins/cost):1;
  round20(lx,cy+ry*.84,ww,4,2,'#303c69');if(fill>0)round20(lx,cy+ry*.84,Math.max(3,ww*fill),4,2,own?GOOD:locked?'#a29bff':GOLD);
  const canReset=it.slot21==='cast'&&it.id===CHARACTERS[0].id;
  if(using){
    if(canReset)slim('apply21','初始形象',lx,by,ww,bh,()=>{},false,true);
    else button21('apply21',it.slot21==='scene'?'恢复章节原景':it.slot21==='cast'?'换回常常':'卸下'+slots21[it.slot21],lx,by,ww,bh,()=>remove21(it));
  }else if(own)actionButton('apply21',it.slot21==='scene'?'设为全程场景':'装备'+ok,lx,by,ww,bh,()=>wear(it));
  else if(locked||shortfall>0){
    button21('apply21',locked?'查看解锁条件':'金币不足 · 查看详情',lx,by,ww,bh,()=>chooseProduct21(it));
  }else actionButton('apply21',fmt(cost)+'  购买并装备',lx,by,ww,bh,()=>{if(mode.preview21===it&&!has21(it))wear(it)});
}
// 仅拦截弹层打开时的操作，关闭后仍停留在原货架位置，并保留刚选中的试穿效果。
function shopUnlock29(q){
  hitAreas=[];maxScroll=0;
  const it=mode.preview21,close=()=>{mode.unlock29=null};
  rect(0,0,W,H,'#040822c9');
  area('unlockShade29','关闭说明',0,0,W,H,close);
  const w=Math.min(W-24,436),h=Math.min(H-18,356),x=(W-w)/2,y=(H-h)/2;
  area('unlockInfo29',it.name+'，'+q.text,x,y,w,h,()=>{},true);
  const p=Math.min(w*.057,24),l=x+p,v=w-2*p,mid=W/2,ink=q.locked?CYAN:GOLD;
  round20(x,y,w,h,22,vert(y,h,'#263d78','#121a42'),'#7798e8',1.6);
  const th=h*.18,tw=th*1.44,ty=y+h*.052;
  round20(l,ty,tw,th,11,'#131e49','#586ca1');
  g.save();g.clip();
  g.drawImage(it.slot21==='scene'?sceneTile(it):thumb21(it),l,ty,tw,th);g.restore();
  const tx=l+tw+13,room=v-tw-13;
  label(slots21[it.slot21]+'   ·   '+(q.locked?'解锁条件':'金币不足'),tx,y+h*.096,Math.min(14,h*.047),ink,'left',760,room);
  label(it.name,tx,y+h*.181,Math.min(23,h*.073),WHITE,'left',860,room);
  round20(l,y+h*.271,v,h*.368,13,'#0c153aab','#485f9c');
  const a=l+12,b=v-24,s=Math.min(16,w*.046,h*.054);
  label(q.goal,a,y+h*.338,Math.min(20,h*.063),WHITE,'left',820,b);
  label(q.done,a,y+h*.428,s,'#d7e3ff','left',720,b*.58);
  label(q.left,a+b,y+h*.428,s,ink,'right',820,b*.41);
  round20(a,y+h*.485,b,6,3,'#344974');
  if(q.ratio>0)round20(a,y+h*.485,Math.max(4,b*q.ratio),6,3,ink);
  label(q.tip,a,y+h*.568,Math.min(14,h*.05),DIM,'left',630,b);
  label(q.cost,mid,y+h*.716,s,it.stat23?GOOD:GOLD,'center',750,v);
  const by=y+h*.804,bh=h*.137,gap=10,bw=q.showCoins?(v-gap)/2:v;
  if(q.showCoins)actionButton('unlockCoins29','怎样赚金币',l,by,bw,bh,()=>{close();mode.rules21=true},false);
  actionButton('unlockClose29','知道了',l+v-bw,by,bw,bh,close);
}
function shopHelp21(){
  hitAreas=[];maxScroll=0;
  rect(0,0,W,H,'#040722dc');
  area('closeShopShade21','关闭',0,0,W,H,()=>mode.rules21=false);
  const w=Math.min(W-26,510),h=Math.min(H-18,436),x=(W-w)*.5,y=(H-h)*.5;
  round20(x,y,w,h,20,vert(y,h,'#22346c','#101836'),'#87a3ff',1.6);
  label('怎样赚金币',W/2,y+h*.097,Math.min(23,h*.066),GOLD,'center',860);
  const d=today(),b=pay21,ct=b.miniLimit;
  const tips=[
    ['跑酷命中','每词当天首次独立命中 +'+P.coins+'–'+Math.round(P.coins*P.cap)+'，可用双倍。PERFECT 另加 '+CONFIG.quest20.perfectBonus+'。'],
    ['巩固旧词','当日首次普通消词 +'+G24.reviewCoins+'。重玩已通关卡和重复命中不发币。'],
    ['首次过关','普通关 +'+CONFIG.map.prize+'，区域首领 +'+b.guardian+'，章节首领 +'+b.final+'。首次三星另加 '+b.three+'。'],
    ['记忆宝箱','次日、七日、三十日通过验证，每词分别 +'+b.recall.join(' / ')+'。'],
    ['每日任务','达标后独立答对领 '+L.taskReward+' 金币，今天已领 '+d.paid.length+' / 3 项。'],
    ['小游戏','每天各奖前 '+ct+' 次达标。冲刺已领 '+(d.sprint21||0)+' 次，拼词已领 '+(d.typing21||0)+' 次。']
  ];
  const small=w<416;
  tips.forEach(([a,z],i)=>{
    const yy=y+h*(.184+i*.112);
    label(a,x+19,yy,Math.min(15,h*.044),CYAN,'left',730,w-38);
    label(z,x+19,yy+h*.052,small?13:15,WHITE,'left',600,w-38);
  });
  actionButton('closeShop21','明白了',x+w*.25,y+h*.86,w*.5,h*.105,()=>mode.rules21=false);
}
function shop(){
  if(mode.shelf21==null)browse21(selected14().chapter);
  const date=dayNumber();
  if(mode.hintCoins29!==save.coins||mode.hintDay29!==date){
    mode.hints29.clear();mode.hintCoins29=save.coins;mode.hintDay29=date;
    if(mode.unlock29)mode.unlock29=itemHint29(mode.preview21);
  }
  const mini=W<470||W<H*.90,short=H<520,margin=mini?Math.max(9,W*.027):Math.max(16,W*.034);
  const width=Math.min(W-margin*2,1210),x=(W-width)*.5,end=x+width,navY=short?47:mini?58:71,navH=short?32:mini?36:43;
  const c=mode.shelf21,side=short?31:mini?36:41,cy=navY*.49;
  rect(0,0,W,H,vert(0,H,'#101738','#111330','#090f26'));
  haze(W*.26,H*.16,W*.53,'#513ba54d');haze(W*.9,H*.57,W*.51,'#0f5da336');
  const r=seedRandom(307);
  for(let i=0;i<54;i++){const a=r()*W,b=r()*H;circle(a,b,r()*1.5,col('#b5e9ff',.08+.13*r()))}
  square('back',mode.origin21?.result?'返回结算页':mode.origin21?.tab?'返回上一页':'返回主菜单','back',x+side/2,cy,side,shopExit21);
  label('星旅商店',x+side+10,cy,short?18:mini?20:27,WHITE,'left',860,width*.29);
  const cashW=Math.min(width*.31,Math.max(mini?82:116,fmt(save.coins).length*(mini?9:12)+44));
  const cash=end-cashW;
  round20(cash,cy-side*.46,cashW,side*.92,side*.4,'#101434','#8376ac',1.4);
  icon('coin',cash+side*.45,cy,side*.53);label(fmt(save.coins),end-11,cy,mini?16:19,GOLD,'right',830,cashW-side*.77-10,NUM);
  area('cash21','金币余额 '+fmt(save.coins)+'，查看获取方式',cash,cy-side*.5,cashW,side,()=>mode.rules21=true);
  const helpW=mini?Math.min(77,width*.20):91;
  button21('rules21','赚金币',cash-8-helpW,cy-side*.46,helpW,side*.92,()=>mode.rules21=true);
  if(save.goal21&&W>830){
    const a=products21.get(save.goal21);
    if(a){
      const ll=x+196,ww=cash-helpW-22-ll;
      const st=goalLabel21();
      icon('heart',ll+9,cy,16,PINK);label(st,ll+25,cy,14,'#ffd3f3','left',680,ww-30);
      area('want21','查看心愿 '+a.name,ll,cy-side/2,ww,side,()=>browse21(a.chapter21,'',a.id));
    }
  }
  const nav=shelves23,gap=mini?2:6,unit=(width-gap*(nav.length-1))/(nav.length+(mini?1.35:0));
  let nx=x;
  for(const k of nav){
    const broad=mini&&k<0,u=broad?unit*1.45:unit;
    const text=k===-3?'限定':k===-2?'我的':k===-1?'经典':width>=810?'第 '+(k+1)+' 章':String(k+1);
    button21('shelf21_'+k,text,nx,navY,u,navH,()=>{browse21(k);effect('tap')},k===c);
    if(k>=0)hitAreas[hitAreas.length-1].name='第 '+(k+1)+' 章 '+CONFIG.chapterNames[k];
    if(save.goal21&&products21.get(save.goal21)?.chapter21===k)icon('heart',nx+u-5,navY+5,10,PINK);
    nx+=u+gap;
  }
  const sY=navY+navH,sh=short?30:mini?37:49,top=sY+sh,available=H-top-(short?6:13);
  const title=c===-3?'记忆限定  ·  达标即赠':c===-2?'我的收藏':c===-1?'经典精选':'第 '+(c+1)+' 章  ·  '+CONFIG.chapterNames[c];
  const goods=mode.goods21,num=goods.filter(has21).length;
  label(title,x+2,sY+sh*.52,short?15:mini?16:20,WHITE,'left',820,width*.55);
  label(c===-2?'已拥有 '+num+' 件':'已拥有 '+num+' / '+goods.length,end-2,sY+sh*.52,mini?13:15,CYAN,'right',690,width*.36);
  if(c>=0&&width>710){
    const p=mode.progress21;
    label('本章已过 '+p.cleared+' / '+p.all+' 关     '+p.stars+' ★',x+width*.53,sY+sh*.52,14,DIM,'center',690,width*.42);
  }
  const gutter=short?10:16,leftW=mini?width:Math.min(415,width*.359);
  const previewH=mini?Math.min(238,Math.max(104,available*.314)):available-3;
  shopDetail21(x,top,leftW,previewH,mini);
  const rx=mini?x:x+leftW+gutter,rw=end-rx,ry=mini?top+previewH+8:top;
  const categories=['',...Object.keys(slots21)].filter(k=>!k||goods.some(i=>i.slot21===k));
  const cell=(rw+4)/categories.length,fh=short?31:mini?36:40;
  categories.forEach((k,i)=>button21('filter21_'+(k||'all'),slots21[k]||'全部',rx+i*cell,ry,cell-4,fh,()=>browse21(c,k),k===mode.cat21));
  const gt=ry+fh+9,gv=Math.max(10,H-gt-(short?5:10)),list=mode.visible21;
  const gap2=mini||short?7:10,cols=clamp(Math.floor((rw+gap2)/(mini||short?112:135)),mini?3:2,5);
  const pitch=(rw+gap2)/cols,cw=pitch-gap2,ch=clamp(cw*1.055,104,short?133:165);
  const height=ch+gap2,rows=Math.ceil(list.length/cols);
  if(mode.seekGoal21){mode.seekGoal21=false;scrollYGame=Math.floor(list.indexOf(mode.preview21)/cols)*height}
  scrollPanel(rx,gt,rw,gv,rows*height+2,base=>{
    const start=Math.floor(scrollYGame/height)*cols;
    for(let i=start;i<Math.min(list.length,start+(Math.ceil(gv/height)+1)*cols);i++){
      const yy=base+Math.floor(i/cols)*height+2;
      if(yy<gt+gv&&yy+ch>gt)itemCard21(list[i],rx+(i%cols)*pitch+1,yy,cw-2,ch);
    }
  });
  if(mode.unlock29)shopUnlock29(mode.unlock29);
  else if(mode.rules21)shopHelp21();
}







































function restart(){
  if(run?.training==='rescue29'||mode.danger==='rescue29')return play28();
  if(run?.training==='box23')return openChest23();
  if(run?.stage)return startLevel(run.stage.i,true);
  const kind=run?.training;
  if(sprint?.kind==='placement20')return placement20();
  if(kind==='repair20'||kind==='set20')return nextDaily20();
  if(kind==='due'){if(dueWords().length)train('due');else start()}
  else if(kind&&kind!=='mistake')train(kind);
  else if(kind&&sprint?.test?.length)train('mistake',sprint.test);
  else start();
}
// 滑轨由 Canvas 绘制，透明原生 range 承接触屏、键盘和读屏操作。
function mixSlider(key,title,x,y,w,h){
  const v=save.settings[key],left=x+Math.min(100,w*.29),width=w-(left-x)-49;
  const el=buttons.get(key),color=save.settings.sound&&v?CYAN:DIM;
  label(title,x,y,Math.min(16,h*.44),WHITE,'left',650);
  rect(left,y-2,width,4,'#414775');rect(left,y-2,width*v/100,4,color);
  const px=left+width*v/100;circle(px,y,7,color,'#101634',2);
  if(el&&document.activeElement===el)circle(px,y,10,null,WHITE,1.5);
  label(v+'%',x+w,y,14,color,'right',750);
  hitAreas.push({id:key,range:true,name:title,x:left-8,y:y-h/2,w:width+16,h,action:value=>{
    save.settings[key]=value;
    if(key==='voice'&&!value)stopWord();
    if(value>0)save.settings.sound=true;
    unlockAudio();updateMix();persist([]);
  }});
}
function needsWake29(){
  return save.settings.sound&&touchDevice&&(!audio||audioError||primeAudio29||audio.state!=='running');
}
function soundButton29(x,y,size){
  const start=needsWake29();
  square('sound',start?'点按播放声音':save.settings.sound?'全部静音':'开启声音',save.settings.sound?'sound':'mute',x,y,size,toggleSound);
  if(start)circle(x+size*.33,y-size*.32,3.6,CYAN,'#081332',1);
}
function retrySound29(reset=true){
  if(reset&&audio)discardAudio29();
  const s=save.settings;
  if(!s.music&&!s.effects&&!s.voice){s.music=A.music;s.effects=A.effects;s.voice=A.voice}
  s.sound=true;unlockAudio(true);updateMix();persist([]);
  if(!audio||!mixer)return;
  if(s.effects)effect('lock');
  else if(s.voice)cheerWord({word:'Go!',call:true},true);
  else voice(mixer.music,audio.currentTime+.02,660,.28,.12);
}
function toggleSound(){
  // 首次点击亮着的喇叭必须能听到反馈，不能在同一手势中又把刚开的声音静音。
  if(needsWake29()||!save.settings.sound)return retrySound29(false);
  save.settings.sound=!save.settings.sound;
  stopAudio(true);audioIdle29();updateMix();persist([]);
}
function pauseScreen(){
  if(sprint?.kind==='placement20')return pausePlace27();
  veil();
  const w=Math.min(456,W-30),x=(W-w)/2,h=Math.min(H*.94,502),y=(H-h)/2;
  const pad=Math.min(25,w*.055),l=x+pad,r=w-pad*2,bh=Math.min(h*.119,52),gap=10;
  const s=save.settings;
  box(x,y,w,h,'#0b1234f7','#455b90',14,1.5);
  const side=Math.min(39,h*.11),headerY=y+h*(touchDevice?.09:.11);
  label('已暂停',l,headerY,Math.min(32,h*.08),WHITE,'left',850);
  soundButton29(l+r-side/2,headerY,side);
  if(touchDevice&&s.sound){
    const bw=Math.min(108,r*.36);
    slim('retrySound29','恢复声音',l+r-side-10-bw,headerY-side/2,bw,side,retrySound29,true);
  }
  label(fmt(run.score)+' 能量    '+Math.floor(run.meters)+' m',l,y+h*.201,Math.min(16,h*.046),CYAN,'left',650,r*.5);
  slim('narrator','朗读与播报',l+r*.55,y+h*.159,r*.45,h*.082,openVoice);
  rect(l,y+h*.26,r,1,'#344570');
  mixSlider('music','背景音乐',l,y+h*.305,r,h*.088);
  mixSlider('effects','游戏音效',l,y+h*.394,r,h*.088);
  mixSlider('voice','单词朗读',l,y+h*.483,r,h*.088);
  const cell=(r-gap)/2;
  for(const [j,k,n] of [[0,'shake','镜头抖动'],[1,'flash','强闪光']]){
    slim(k,n+(s[k]?'　开':'　关'),l+j*(cell+gap),y+h*.543,cell,bh*.87,()=>{
      s[k]=!s[k];persist([]);effect('tap');
    },s[k]);
  }
  actionButton('resume','继续',l,y+h*.692,r,bh,resume,true,'play');
  slim('restart','重新开始',l,y+h*.84,cell,bh*.9,restart);
  slim('main','返回主菜单',l+cell+gap,y+h*.84,cell,bh*.9,()=>enter('MENU'));
}
function gameover(){
  veil();const narrow=W<580,short=H<525,w=Math.min(W-38,760),x=(W-w)/2;
  skyBackdrop20(true);
  rect(0,0,W,H,vert(0,H,'#0d0e36b9','#0c1638e3','#090f2be8'));
  round20(x-9,H*.147,w+18,H*.15,18,'#151e4bc4','#5f78ac',1.1);
  const homeW=Math.min(w*.2,104);
  slim('home20','词汇星空',x+w-homeW,H*.091-Math.min(20,H*.043),homeW,Math.min(40,H*.086),()=>openSky253(),true,false,GOLD);
  if(run.stage?.kind==='lesson')slim('resultStory25',narrow?'阅读':'读短文',x,H*.091-Math.min(20,H*.043),homeW,Math.min(40,H*.086),()=>openStory25(storyAt25(run.stage)),true,false,CYAN);
  if(run.stars20>0&&H>450){
    for(let i=0;i<3;i++){
      const u=Math.min(1,Math.max(.3,(time-i*.1)*4)),r=H*.016*(1+.26*Math.sin(Math.PI*u));
      starPin(W/2+(i-1)*r*2.9,H*.034,r,i<run.stars20?GOLD:'#45558d','#362456');
    }
  }
  const titleY=H*.092;
  label(run.result||(run.complete?'本词库已全部掌握':run.finished?'本轮学习完成':'本局结算'),W*.5,titleY,Math.min(39,H*.068),run.complete?GOOD:WHITE,'center',900,w-homeW*2-14);
  const rows=run.stage?[['独立命中',sizeForStars20().join(' / ')],['里程',Math.floor(run.meters)+' m'],['跳过',run.skips+' 次'],['最高连击',run.bestCombo]]:
    run.training==='due'?[['提示拼写',run.probes],['拼对',run.recalled],['正确率',run.probes?pct(run.recalled/run.probes):'—'],['仍待复习',dueWords().length]]:
    run.typing?[['命中',run.typing.hits],['失误',run.typing.misses],['正确率',pct(run.typing.acc)],['完成拼词',run.typing.done]]:
    run.training?[['新掌握',run.newMastered.size],['练习词数',run.seen.size],['正确率',run.answers?pct(run.right/run.answers):'—'],['待巩固',run.mistakes.size]]:
    [['剩余能量',fmt(run.score)],['里程',Math.floor(run.meters)+' m'],['正确率',run.answers?pct(run.right/run.answers):'—'],['最高连击',run.bestCombo]];
  rows.forEach(([k,v],i)=>{
    const xx=x+w*(i+.5)/4;
    label(k,xx,H*.192,short?12:15,DIM);
    label(v,xx,H*.256,Math.min(narrow?21:30,H*.057),WHITE,'center',850,w/4-7);
  });
  const goal21=goalLabel21();
  const split21=run.stagePrize21&&(!goal21||W>=720)?'（含过关奖励 '+run.stagePrize21+'）':'    ';
  const earnings21='本次 +'+fmt(run.earned)+split21+'金币 '+fmt(save.coins);
  label(earnings21+(goal21?'    ♥ '+goal21:'    累计 '+fmt(save.totalEarned)),W*.5,H*.334,short?14:17,GOLD,'center',750,w);
  if(goal21)area('goalResult21','查看心愿商品',x,H*.301,w,H*.06,()=>{const it=products21.get(save.goal21);shopOpen21(it.chapter21,it.id)});
  const n20=run.newMastered.size;
  const daily28='今日已学 '+fmt(today().ids.length)+' 词';
  const review28=run.cleared28?'跑酷消词 '+fmt(run.cleared28)+' 次':daily28;
  const extra20=run.stage?'准确率 '+(run.answers?pct(run.right/run.answers):'—')+'    '+review28+(run.fastWins201?'    速通候选 '+run.fastWins201:'    剩余能量 '+run.score):
    run.gold20?'金星 × '+run.gold20+(save.guard20?'   连击保护已就绪':''):'新掌握 '+n20+'    成功复习 '+run.reviewed.size+'    '+review28;
  label(extra20,W/2,H*.395,short?12:15,GOOD,'center',670,w);

  const words=[...new Set([...run.mistakes.values(),...(run.missing14||[])])],top=H*.505,bottom=H*.817,rh=narrow?127:91;
  const nextDue=counts().nextDue,waitForReview=run.finished&&!counts().ready&&counts().fast<deck().length;
  label((run.missing14?.length?'错词与漏答  ':'本局错词  ')+words.length,x,top-H*.042,short?14:18,CYAN,'left');
  const wins=run.awards.map(id=>CONFIG.medals.find(m=>m[0]===id)?.[1]);
  if(run.reward)wins.unshift(run.reward);
  if(run.opened21)wins.push('商店新品 '+run.opened21+' 件 ›');
  if(wins.length)label('解锁  '+wins.join(' · '),x+w,top-H*.042,short?13:16,GOLD,'right',750,w*.65);
  if(run.opened21)area('newGoods21','查看本章新品',x+w*.4,top-H*.074,w*.6,H*.069,()=>{shopOpen21(run.stage.chapter,run.newStock21[0])});
  line([x,top-3,x+w,top-3],'#536287');
  scrollPanel(x,top,w,bottom-top,rh*words.length,base=>{

    if(!words.length){
      if(run.stage){mapTotals14(x,top,w,bottom-top);return}
      if(nextDue&&(waitForReview||run.training==='due')){
        const next=new Date(nextDue.due);
        const when=(next.getMonth()+1)+' 月 '+next.getDate()+' 日 '+String(next.getHours()).padStart(2,'0')+':'+String(next.getMinutes()).padStart(2,'0');
        label('下次复习  '+when,W/2,H*.619,18,CYAN,'center',750,w);
        label('跨天提示拼写，检验长期记忆',W/2,H*.691,15,DIM,'center',550,w);
      }else label('本局没有错词',W/2,(top+bottom)/2,17,DIM);
    }
    words.forEach((word,i)=>{
      const y=base+rh*i;if(y>bottom||y+rh<top)return;
      label(word.word+'   '+word.meaning,x+4,y+23,18,WHITE,'left',750,w-10);
      const sw=speech25.tap;
      area('resultWord25_'+i,'查看词卡 '+word.word,x,y,w-sw-8,rh,()=>openWord25(word));
      exampleText(word,x+4,y+(rh+34)*.5,w-sw-18,narrow?15:16,false,rh-41);
      exampleButton25(word,'resultExample25_'+i,x+w-sw/2-4,y+(rh+34)*.5,sw);
      rect(x,y+rh-1,w,1,'#424d78');
    });
  });
  const h=Math.min(54,H*.102),bw=(w-14)/(words.some(practice201)?3:2),by=H*.906-h/2;
  slim('main',run.stage?'章节地图':'返回主菜单',x,by,bw,h,()=>{const stage=run.stage;enter('MENU');if(stage)openCareer('map')});
  if(words.some(practice201))slim('again','复习错词',x+bw+7,by,bw,h,()=>train('mistake',words),true,false,GOLD);
  if(guardStatus24().rest){actionButton('restart','补测时间',x+w-bw,by,bw,h,restNow27);return}
  if(guardStatus24().block){actionButton('restart',guardStatus24().rescueQuiz?'错词冲刺':'去消词',x+w-bw,by,bw,h,guardGate24);return}
  const go=run.nextLevel!=null;
  if(run.daily20&&!guardStatus24().spent&&today().ids.length<L.daily&&(!run.stage||go)&&!(today().fresh.length>=quota23()&&!dueWords().length)){
    actionButton('restart','继续冒险',x+w-bw,by,bw,h,()=>nextDaily20(run.stage?run.combo:run.dailyCarry20));return;
  }
  if(run.daily20&&!run.stage){
    if(canGo24())actionButton('restart','继续跑酷',x+w-bw,by,bw,h,play28);
    else actionButton('restart','完成',x+w-bw,by,bw,h,()=>enter('MENU'));
    return;
  }
  if(!go&&(run.training==='due'||waitForReview&&dueWords().length)){
    const due=dueWords().length;
    actionButton('restart',due?'下一组':'返回跑道',x+w-bw,by,bw,h,due?()=>train('due'):start);return;
  }
  if(run.finished&&counts().fast===deck().length){actionButton('restart','查看熟词',x+w-bw,by,bw,h,()=>{openHub('words');mode.filter='fast'});return}
  actionButton('restart',go?'下一关':waitForReview?'提示拼写':run.training?'再练一次':'重新开始',x+w-bw,by,bw,h,go?()=>startLevel(run.nextLevel,false,run.combo):waitForReview?()=>train('spell'):restart);
}
// ==================== ⑦ 输入、尺寸与唯一的主循环 ====================
const touchDevice=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
let moved=false,swipe=null;
function resize(){
  const oldW=W,oldH=H;
  const field=field29.getBoundingClientRect();left29=field.left;top29=field.top;
  W=Math.round(field.width);H=Math.round(field.height);dpr=Math.min(window.devicePixelRatio||1,CONFIG.dprLimit,Math.max(1,Math.sqrt(CONFIG.journey.limitPixels/Math.max(1,W*H))));
  if(W<=0||H<=0)return;
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  horizonY=H*C.horizon;
  // 按最大跟拍偏移一次性取景，保证四面墙到达时仍在屏内。不再单独挪动或放大墙。
  const halfRow=Math.max(...R.centers.map(Math.abs))+R.wallWidth/2;
  const halfView=Math.max(1,W/2-R.wallInset);
  // 小竖屏给两行技能键留出脚下空间。始终预留，使用技能或切题时跑道不会忽上忽下。
  const footer=actionPad29()+2*actionHeight29()+CONFIG.mobile29.rowGap+CONFIG.mobile29.footGap;
  const ground=touchDevice&&W<H?Math.max(horizonY+H*.3,Math.min(H*C.ground,H-footer)):H*C.ground;
  playerZ=Math.max(C.focal*C.camY/(ground-horizonY),C.focal*(halfRow+D.sideLimit*C.follow)/halfView);
  groundStretch=(ground-horizonY)*playerZ/(C.focal*C.camY);
  if(oldW&&oldH){
    for(const p of [...bullets,...(paused?.bullets||[])]){
      p.ox*=W/oldW;p.oy*=H/oldH;p.tx*=W/oldW;p.ty*=H/oldH;p.angle=Math.atan2(p.tx-p.ox,p.oy-p.ty);
    }
    for(const p of [...letters,...bullets,...(paused?.letters||[]),...(paused?.bullets||[]),...(mode.rings||[]),...(paused?.mode.rings||[])]){
      p.x=clamp(p.x*W/oldW,22,W-22);p.y=clamp(p.y*H/oldH,p.char?typingTop():24,typingBase()-(p.char?24:5));
    }
  }
  sceneCache=menuCache=null;clearInput();render();
}
function keydown(e){
  if(app29?.opened())return;
  if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;if(pages25()){studyKeys25(e);return}
  if(mode.editName){if(e.code==='Escape')closeName();else if(e.key==='Enter'){e.preventDefault();submitName()}return}
  if(gameState==='MENU'&&mode.rest27){if(e.code==='Escape')enter('MENU');return}
  if(gameState==='MENU'&&mode.home20){if(e.code==='Escape')enter('MENU');return}
  if(gameState==='MENU'&&mode.show){if(e.code==='Escape'){mode.show=null;stopWord()}else if(e.code==='ArrowLeft'||e.code==='ArrowRight')preview7((mode.show.tier+(e.code==='ArrowLeft'?EV.length-1:1))%EV.length);return}
  if(mode.voiceDialog){if(e.code==='Escape')closeVoice();return}
  if(gameState==='SHOP'){
    if(mode.unlock29){if(e.code==='Escape')mode.unlock29=null;return}
    if(mode.rules21){if(e.code==='Escape')mode.rules21=false;return}
    if(e.code==='Escape'){shopExit21();return}
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      e.preventDefault();const order=shelves23;
      browse21(order[(order.indexOf(mode.shelf21)+(e.code==='ArrowLeft'?order.length-1:1))%order.length]);return;
    }
    if(e.code==='ArrowDown'||e.code==='ArrowUp'){e.preventDefault();scrollYGame=clamp(scrollYGame+(e.code==='ArrowDown'?65:-65),0,maxScroll);return}
  }
  if(gameState==='MENU'&&mode.career){
    if(e.code==='Escape'){if(mode.ask201)mode.ask201=false;else if(mode.book14)showArea14(mode.chapter,mode.region);else if(mode.inspect!=null)mode.inspect=null;else enter('MENU')}
    if(mode.book14&&!mode.ask201&&['PageUp','PageDown','Home','End'].includes(e.code)){
      e.preventDefault();const last=atlas14.worlds[mode.chapter].areas.length-1;
      mode.seek201=e.code==='Home'?0:e.code==='End'?last:clamp(mode.region+(e.code==='PageDown'?1:-1),0,last);
    }
    if(e.code==='ArrowDown'||e.code==='ArrowUp'){scrollYGame=clamp(scrollYGame+(e.code==='ArrowDown'?60:-60),0,maxScroll);e.preventDefault()}
    return;
  }
  const code=e.code||'';unlockAudio();
  if(gameState==='QUIZ'&&mode.box23)return chestKey23(e);
  if(e.target?.type==='range'&&code.startsWith('Arrow'))return;
  if(code==='Space'||code.startsWith('Arrow'))e.preventDefault();
  if(e.repeat)return;
  moved=false;
  if(gameState==='REVIEW'&&(code==='Space'||code==='KeyP')){
    e.preventDefault();
    if(code==='Space')toggleCardTimer();else readCard();
    return;
  }
  if(code==='Space'||code==='Escape'){
    if(gameState==='PAUSED')resume();
    else if(active(gameState))pause();
    else if(code==='Escape'){if(deckOpen)deckOpen=false;else if(gameState!=='MENU'||mode.hub)enter('MENU')}
    return;
  }
  if(gameState==='TYPING'&&(/^[A-Za-z]$/.test(e.key)||/^Key[A-Z]$/.test(code))){e.preventDefault();fire(/^[A-Za-z]$/.test(e.key)?e.key:code.slice(-1));return}
  if(gameState==='QUIZ'&&isSpelling()){
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
    if(/^Key[A-Z]$/.test(code))spellingKey(code.slice(-1));
    else if(/^[a-z]$/i.test(e.key))spellingKey(e.key.toUpperCase());
    else if(code==='Enter'||code==='NumpadEnter'||code==='Backspace'){e.preventDefault();spellingKey(code==='NumpadEnter'?'Enter':code)}
    return;
  }
  if(code==='KeyR'&&gameState!=='MENU'&&gameState!=='SHOP'){restart();return}
  if(gameState==='QUIZ'){
    if(code==='KeyP'&&mode.question?.audio&&!mode.wait){readQuestion();return}
    const idx=['KeyA','KeyB','KeyC','KeyD'].indexOf(code);
    if(idx!==-1)answerQuiz(idx);else if(/^Digit[1-4]$/.test(code))answerQuiz(+code.slice(-1)-1);
  }else if(gameState==='RUN'){
    if(code==='KeyP'&&walls[0]?.preview>0)buttons.get('previewRead20')?.action?.();
    else if(code==='KeyP'&&walls[0]?.letterRun?.active)callLetter24(walls[0]);
    else if(code==='KeyP'&&walls[0]?.hear20)hearAgain20(walls[0]);
    else if(code==='ArrowUp')keys.add(code);
    else if(/^Digit[1-4]$/.test(code)||/^Numpad[1-4]$/.test(code))aimWall(+code.slice(-1)-1);
    else if(code==='KeyS'||code==='ArrowDown')skipWall();
    else if(code==='Enter'&&walls[0]?.preview)leavePreview29(walls[0]);
    else if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){
      mode.auto=null;keys.add(code);letterKey24(walls[0],code==='KeyA'||code==='ArrowLeft'?-1:1);
    }
    else{const skill=CONFIG.skills.find(([id,n,e,k])=>code==='Key'+k);if(skill)useSkill(skill[0])}
  }
  else if(e.target?.tagName!=='BUTTON'&&code==='Enter'){
    if(gameState==='MENU'&&!deckOpen&&!mode.hub)buttons.get('start')?.action?.();else if(gameState==='REVIEW')skipCard();else if(gameState==='GAMEOVER')restart();
  }else if(maxScroll&&['ArrowDown','ArrowUp'].includes(code))scrollYGame=clamp(scrollYGame+(code==='ArrowDown'?56:-56),0,maxScroll);
}
window.addEventListener('keydown',keydown);
window.addEventListener('keyup',e=>keys.delete(e.code));
// 有的移动浏览器只承认触摸结束或点击为媒体激活。捕获阶段重试，避免控件换页后丢失松手事件。
function wakeGesture29(e){
  if(!e.isTrusted||app29?.opened()||!canWake29()||e.target?.id==='sound'||e.target?.id==='retrySound29')return;
  if(!audio||primeAudio29||audioError||audio.state!=='running')unlockAudio(!!speaking?.manual);
}
for(const name of ['pointerup','touchend','click'])window.addEventListener(name,wakeGesture29,{capture:true,passive:true});
window.addEventListener('pointerdown',e=>{if(e.target===input25||app29?.opened())return;
  const tip=feedbackResult29();
  if(tip?.tipOpen29&&!e.target?.id?.startsWith('box23_tip')&&!['box23_audio','box23_familiar'].includes(e.target?.id))closeMemoryTip29(tip);
  if(gameState==='SHOP')mode.shopTouch29=false;
  moved=false;if(e.target?.id!=='sound'&&e.target?.id!=='retrySound29')unlockAudio();
  if(maxScroll>0)swipe={y:e.clientY,start:scrollYGame};
  if(e.target===canvas&&!finger&&canSteer29()){
    mode.auto=null;canvas.setPointerCapture(e.pointerId);
    finger={id:e.pointerId,dir:e.clientX-left29<W/2?-1:1,x0:e.clientX,player0:run.x,target:run.x,drag:false};
  }
});
// 真正离开窗口时没有下一次 pointermove，悬停卡也应及时收起。固定和键盘阅读不受影响。
document.documentElement.addEventListener('pointerleave',e=>{
  if(e.pointerType!=='mouse')return;
  const r=feedbackResult29();
  if(!r)return;
  if(r.tipOpen29==='hover')r.tipOpen29='';
  r.tipDismiss29=false;
});
window.addEventListener('pointermove',e=>{
  if(gameState==='QUIZ')tipHover29(e);
  if(swipe){const delta=swipe.y-e.clientY;if(Math.abs(delta)>6)moved=true;if(moved)scrollYGame=clamp(swipe.start+delta,0,maxScroll)}
  if(!finger||finger.id!==e.pointerId)return;
  const dx=e.clientX-finger.x0;
  if(Math.abs(dx)>6)finger.drag=true;
  if(finger.drag)finger.target=clamp(finger.player0+dx*2*D.sideLimit/Math.min(W*.82,680),-D.sideLimit,D.sideLimit);
});
function release(e){
  if(boostPointer===e.pointerId)boostPointer=null;
  if(e.type!=='lostpointercapture')swipe=null;
  if(finger?.id===e.pointerId)finger=null;
}
canvas.addEventListener('lostpointercapture',release);
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
window.addEventListener('wheel',e=>{if(maxScroll)scrollYGame=clamp(scrollYGame+e.deltaY,0,maxScroll)},{passive:true});
window.addEventListener('resize',resize);window.addEventListener('blur',()=>{clearInput();if(active(gameState))pause()});
function wakePage29(){
  if(!audio||!canWake29()||app29?.opened())return;
  primeAudio29=true;unlockAudio(!!speaking?.manual);
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearInput();if(active(gameState))pause();stopAudio(true);audioIdle29()}
  else wakePage29();
  lastFrame=performance.now();
});
window.addEventListener('pagehide',()=>{clearInput();persist();stopAudio(true);audioIdle29()});
window.addEventListener('pageshow',e=>{if(e.persisted)wakePage29()});
window.addEventListener('focus',()=>{if(audio&&(primeAudio29||audio.state!=='running'))wakePage29()});
function update(dt){
  if(gameState==='PAUSED')return;
  if(mode.pages25?.some(a=>a.kind==='sky253')){time+=dt;updateFX(dt);return}  if(gameState==='REVIEW'&&mode.reviewHeld||gameState==='RUN'&&walls[0]?.preview>0&&walls[0]?.hold20){updateFX(dt);return}
  trackBudget27(dt);time+=dt;updateFX(dt);progressTimers(dt);
  if(active(gameState)&&run){run.elapsed+=dt;today().milliseconds+=dt*1000}
  switch(gameState){
    case 'RUN':updateRun(dt);break;
    case 'TYPING':updateTyping(dt);break;
    case 'REVIEW':if(cardVisible()){mode.elapsed+=dt;if(mode.elapsed>=mode.duration)skipCard()}break;
    case 'QUIZ':updateQuiz(dt);break;
  }
}
function render(){
  hitAreas=[];g.save();rect(0,0,W,H,'#07081e');
  if(shake>0&&save.settings.shake)g.translate(rnd(-1,1)*shake*20,rnd(-1,1)*shake*16);
  if(mode.pages25?.length)displayPage25();else switch(gameState){
    case 'MENU':menu();break;
    case 'SHOP':shop();break;
    case 'RUN':paintRoad();hud();break;
    case 'REVIEW':drawReview();break;
    case 'QUIZ':if(mode.box23)drawChest23();else drawQuiz();break;
    case 'TYPING':drawTyping();break;
    case 'PAUSED':pauseScreen();break;
    case 'GAMEOVER':gameover();break;
  }
  drawShards();showUnlock();
  if(mode.voiceDialog)voiceScreen();
  g.restore();
  if(flash>0&&save.settings.flash){
    if(gameState!=='TYPING')rect(0,0,W,H,col('#ff1840',flash*.96));
    g.strokeStyle=col(PINK,flash/F.flash);g.lineWidth=16;g.strokeRect(0,0,W,H);
  }
  if(toastLeft>0&&!mode.voiceDialog&&!mode.editName){
    const w=Math.min(W-22,395),y=gameState==='RUN'?H*.865:H*.59;
    box((W-w)/2,y-23,w,46,'#081731f5',CYAN,8);
    label(toast,W/2,y,18,WHITE,'center',750,w-20);
  }
  if(!canSave)label(warning256(),W/2,H-12,13,GOLD,'center',650,W-12);
  syncControls();
}
function frame(now){
  if(app29?.opened()){lastFrame=now;requestAnimationFrame(frame);return}
  pace13(now);
  const dt=clamp((now-lastFrame)/1000,0,CONFIG.frameLimit);lastFrame=now;
  lag+=dt;
  while(lag>=CONFIG.step){lag-=CONFIG.step;update(CONFIG.step)}
  audioFrame();render();requestAnimationFrame(frame);
}
// ==================== 本机账号、勋章收藏、连击图鉴、关卡地图 ====================
function openCareer(tab){
  deckOpen=false;const sel=selected14();mode={career:tab,chapter:sel.chapter,region:sel.region};
  scrollYGame=maxScroll=0;
  if(tab==='medals'&&save.unseen.length){save.unseen=[];persist()}
}
function badgeById(id){return CONFIG.medals.find(m=>m[0]===id&&save.medals[id])}
function emblem(m,x,y,d,on=true){
  const a=on?m[6]:'#667595',deep=on?'#141b39':'#151e36';
  g.save();g.translate(x,y);g.scale(d/100,d/100);
  const ring=r=>Array.from({length:12},(_,i)=>[Math.sin(i*TAU/12)*r,-Math.cos(i*TAU/12)*r]).flat();
  for(const s of [-1,1])poly([0,18,s*27,12,s*36,51,s*19,44,s*8,56],on?col(a,.6):'#414968',deep,2);
  poly(ring(46),vert(-46,92,a,deep,a),deep,3);poly(ring(39),deep,a,1.9);
  circle(0,0,32,col(a,.14),col(a,.52),1.4);
  for(const s of [-1,1])for(let i=0;i<3;i++)circle(s*(37-i*i*1.4),i*10-4,1.5,a);
  if(on){glow(a,5);starPin(1,-36,5,WHITE);unglow()}
  const sym=m[5];
  if(sym==='shield24'){guardianIcon24(a,deep,on);g.restore();return}
  if(sym.endsWith('23')){honorIcon23(sym,a,deep,on);g.restore();return}
  if(sym==='star')starPin(0,0,24,a);
  else if(sym==='crown')poly([-25,-14,-12,-3,0,-23,12,-3,25,-14,18,14,-18,14],a);
  else if(sym==='rocket'){
    g.rotate(.59);poly([0,-27,12,-9,10,6,18,17,6,13,0,25,-6,13,-18,17,-10,6,-12,-9],a);circle(0,-6,5,deep);
  }else if(sym==='wing'){for(const s of [-1,1])poly([s*3,15,s*3,-7,s*27,-14,s*19,2],a);starPin(0,1,13,WHITE)}
  else if(['book','check'].includes(sym))icon(sym,0,0,45,a);
  else label(sym,0,1,33,a,'center',950,52,NUM);
  g.restore();
}
function playerChips(x,y,end,s,mobile){
  const left=x+(W>=975&&!mobile?250*s:0),w=Math.min(end-left,317*s),h=Math.max(32,40*s),gap=7;
  const pw=(w-gap)*.58,c=CONFIG.profiles.colors[currentPlayer.color]||CYAN;
  const m=badgeById(save.settings.badge);
  box(left,y-h/2,pw,h,'#0b1031ed',hover==='account'?c:'#536186',6);
  if(m)emblem(m,left+h*.5,y,h*.8);else{
    circle(left+h*.5,y,h*.31,col(c,.19),c);
    circle(left+h*.5,y-h*.08,h*.094,c);ellipse(left+h*.5,y+h*.125,h*.17,h*.085,c);
  }
  label(currentPlayer.name,left+h*.95,y,Math.min(16,h*.42),WHITE,'left',720,pw-h*1.12);
  area('account','本机账号 · '+currentPlayer.name,left,y-h/2,pw,h,()=>openCareer('players'));
  const l=left+pw+gap,bw=w-pw-gap;
  box(l,y-h/2,bw,h,'#0c1234ef',hover==='medals'?GOLD:'#70658c',6);
  emblem(CONFIG.medals[5],l+h*.49,y-1,h*.7);
  label('勋章',l+h*.92,y,Math.min(16,h*.41),GOLD,'left',750,bw-h*1.02);
  if(save.unseen.length)circle(l+bw-3,y-h/2+3,4,PINK,WHITE);
  area('medals','勋章与连击进化',l,y-h/2,bw,h,()=>openCareer('medals'));
}
function scrollPanel(x,y,w,h,len,fn){
  scrolling(y,h,len);
  const st=hitAreas.length;
  clipped(x-1,y,w+2,h,()=>fn(y-scrollYGame));
  for(const a of hitAreas.slice(st)){
    const end=Math.min(a.y+a.h,y+h);a.y=Math.max(y,a.y);a.h=end-a.y;
  }
  hitAreas=hitAreas.filter(a=>a.h>1);
}
function careerScreen(){
  veil();backButton();
  const tab=mode.career,small=W<610,w=Math.min(W-32,930),x=(W-w)/2,y=H<500?26:44;
  const items=[['players','本机账号'],['medals','勋章'],['evolve','连击进化'],['closet','装扮'],['map','章节']];
  label(items.find(a=>a[0]===tab)[1],small?66:98,y,small?20:26,WHITE,'left',850);
  const status=tab==='medals'?Object.keys(save.medals).length+' / '+CONFIG.medals.length+' 枚':tab==='evolve'?'最高 '+save.stats.bestCombo+' 连击':tab==='map'?save.stars.reduce((a,b)=>a+b,0)+' / '+3*stageCount()+' ★':currentPlayer.name;
  label(status,W-(small?18:42),y,small?15:18,GOLD,'right',750,W*.44);
  const tw=w/items.length,ty=y+(H<500?27:36),top=ty+53,view=H-top-16;
  items.forEach(([id,n],i)=>{
    const l=x+i*tw,on=id===tab;
    rect(l,ty,tw,38,on?'#183e5d':'#10183bda');if(on)rect(l,ty+36,tw,2,CYAN);
    label(n,l+tw/2,ty+19,small?14:17,on?CYAN:DIM,'center',730,tw-8);
    area('career'+id,n,l,ty,tw,38,()=>openCareer(id));
  });
  if(tab==='players')playersPage(x,top,w,view,small);
  if(tab==='medals')medalsPage(x,top,w,view,small);
  if(tab==='evolve')evoPage(x,top,w,view,small);
  if(tab==='closet')closetPage(x,top,w,view,small);
  if(tab==='map')mapPage(x,top,w,view,small);
  if(mode.editName)namePopup();
}
function playersPage(x,top,w,view,small){
  const r=small?82:92,cols=w<710?1:2,cw=(w+12)/cols;
  const list=[currentPlayer,...players.filter(p=>p.id!==currentPlayer.id)];
  scrollPanel(x,top,w,view,145+r*Math.ceil(list.length/cols),base=>{
    const bw=(w-24)/4;
    ['新建玩家','修改昵称',recordFault256&&failedSource256!==null?'导出原件':'导出备份','导入备份'].forEach((n,i)=>slim('playerAction'+i,n,x+i*(bw+8),base+4,bw,45,[()=>showNameEditor(),()=>showNameEditor(true),exportPlayer,()=>document.getElementById('playerFile').click()][i],i===0));
    label('免密码 · 进度保存在当前浏览器。换设备时请先导出备份。',x+2,base+75,15,DIM,'left',580,w-4);
    label(!canSave?warning256()+' · '+(directoryFault256?'请先导出':'可导入备份新建账号'):'点击切换玩家，导入备份会新建账号。',x+2,base+100,14,canSave?DIM:GOLD,'left',560,w-4);
    list.forEach((p,i)=>{
      const l=x+i%cols*cw,y=base+130+Math.floor(i/cols)*r,on=p===currentPlayer,ink=CONFIG.profiles.colors[p.color]||CYAN;
      if(y>H||y+r<top)return;
      const b=cw-12,h=r-11;
      box(l,y,b,h,on?'#10334c':'#111936ee',on?ink:'#495982',9,1.3);
      circle(l+40,y+h/2,24,col(ink,.14),ink,1.6);
      label([...p.name][0].toUpperCase(),l+40,y+h/2,20,ink,'center',800,36);
      label(p.name,l+80,y+h*.33,19,WHITE,'left',760,b-162);
      label('掌握 '+fmt(p.count||0)+'    勋章 '+(p.stars||0)+'    最高连击 '+(p.best||0),l+80,y+h*.7,14,DIM,'left',600,b-96);
      label(on?'当前玩家':'切换',l+b-14,y+h*.33,14,on?GOOD:CYAN,'right');
      area('slot'+p.id,'切换至 '+p.name,l,y,b,h,()=>switchPlayer(p),on);
    });
  });
}
function namePopup(){
  hitAreas=[];maxScroll=0;rect(0,0,W,H,'#010519ca');
  const w=Math.min(W-30,420),h=Math.min(256,H-16),x=(W-w)/2,y=(H-h)/2;
  box(x,y,w,h,'#101938',CYAN,12);label(mode.editName==='rename'?'修改昵称':'新建本机玩家',x+23,y+h*.16,22,WHITE,'left',800);
  const ui=document.getElementById('playerName');
  Object.assign(ui.style,{left:x+22+'px',top:y+h*.29+'px',width:w-44+'px',height:h*.21+'px'});
  label(mode.nameError||'昵称最多 12 个字符，无需密码',x+23,y+h*.6,14,mode.nameError?PINK:DIM,'left',650,w-46);
  slim('cancelName','取消',x+22,y+h*.72,w*.32,h*.19,closeName);
  actionButton('saveName','保存',x+w*.40,y+h*.72,w*.60-22,h*.19,submitName);
}
function medalsPage(x,top,w,view,small){
  const cols=w>830?3:w>548?2:1,cw=(w+12)/cols,r=small?123:139;
  scrollPanel(x,top,w,view,43+Math.ceil(CONFIG.medals.length/cols)*r,base=>{
    label('点亮后可佩戴一枚',x+2,base+16,15,DIM,'left',600,w-125);
    slim('honorLink23','记忆限定',x+w-109,base,109,34,()=>shopOpen21(-3),true,false,GOLD);
    CONFIG.medals.forEach((m,i)=>{
      const l=x+i%cols*cw,y=base+42+Math.floor(i/cols)*r,b=cw-12,h=r-12;
      if(y>H||y+h<top)return;
      const id=m[0],val=merit[m[2]],goal=medalGoal(m),on=save.medals[id],used=save.settings.badge===id,c=on?m[6]:'#9aafcf';
      box(l,y,b,h,used?'#183657':'#101937ed',used?c:on?col(c,.6):'#38496b',8,used?2:1);
      if(on)haze(l+44,y+h*.43,46,col(c,.23));
      emblem(m,l+44,y+h*.42,69,on>0);
      label(m[1],l+87,y+h*.24,19,on?c:WHITE,'left',820,b-98);
      label(m[4],l+87,y+h*.49,14,DIM,'left',600,b-97);
      const d=new Date(on||0);
      label(on?d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate():fmt(Math.min(val,goal))+' / '+fmt(goal),l+87,y+h*.72,14,on?GOOD:CYAN,'left',700,b-146);
      label(on?used?'已佩戴':'佩戴':'',l+b-12,y+h*.72,13,c,'right',750);
      rect(l+15,y+h-12,b-30,3,'#304065');rect(l+15,y+h-12,(b-30)*(on?1:Math.min(1,val/goal)),3,on?c:CYAN);
      area('medal'+id,m[1]+' '+m[4],l,y,b,h,()=>{save.settings.badge=used?'':id;persist([]);effect('tap')},!on);
    });
  });
}
function evoPage(x,top,w,view,small){
  const cols=w>710?3:w>495?2:1,cw=(w+12)/cols,r=small?222:cols===3?clamp((view-45)/2,205,245):236;
  scrollPanel(x,top,w,view,48+r*Math.ceil(EV.length/cols),base=>{
    label('共 '+EV.length+' 种形态  ·  独立命中进化，跳过或辅助保留连击。',x,base+16,15,DIM,'left',630,w);
    EV.forEach((e,i)=>{
      const l=x+i%cols*cw,y=base+43+Math.floor(i/cols)*r,b=cw-12,h=r-12;
      if(y>H||y+h<top)return;
      const on=save.stats.bestCombo>=e.at;
      box(l,y,b,h,vert(y,h,'#101837','#141a39','#0e152e'),on?e.a:'#455176',9);
      clipped(l+2,y+2,b-4,h-4,()=>{
        const mid=l+b*.5,foot=y+h*.682;
        haze(mid,y+h*.43,h*.51,col(e.b,.38));
        for(let j=-3;j<=3;j++)line([mid+j*15,y+h*.51,mid+j*54,foot+9],col(e.a,.17));
        ellipse(mid,foot,b*.28,6,col(e.a,.2));ride(avatar(),mid,foot,Math.min(b*.497,h*(e.legacy>3?.46:.495)),time*6,i,true);
        rect(l,y+h*.74,b,h*.26,'#0b122ef2');
        label(e.gear+'   /   '+e.env,mid,y+h*.81,14,WHITE,'center',680,b-14);
        label(e.sound,mid,y+h*.928,13,DIM,'center',650,b-14);
      });
      label(e.name,l+14,y+21,17,WHITE,'left',820,b*.57);
      label(i?e.at+' 连击':'起步',l+b-15,y+21,15,e.a,'right',800);
      if(on)icon('check',l+23,y+48,18,e.a);
      area('ride'+i,'试听 '+e.name,l,y,b,h,()=>{stopWord();effect('evolve',i);if(i&&save.settings.calls)cheerWord({word:e.call,call:true})});
    });
  });
}

function closetPage(x,top,w,view,small){
  const cols=w>=650?2:1,cw=(w+12)/cols,r=95;
  scrollPanel(x,top,w,view,48+r*Math.ceil(CONFIG.trails.length/cols),base=>{
    label('击败各章首个首领可解锁专属拖尾',x,base+16,15,DIM,'left',620,w-112);
    slim('inventory21','我的收藏',x+w-103,base+1,103,33,()=>shopOpen21(-2),true);
    CONFIG.trails.forEach(([n,c],i)=>{
      const l=x+i%cols*cw,y=base+43+Math.floor(i/cols)*r,b=cw-12,on=trailOpen(i),used=(save.settings.trail||0)===i;
      box(l,y,b,r-12,used?'#152e4b':'#101832ee',used?c:'#43557c',8);
      drawRibbon(i,l+57,y+40,69,true);
      label(n,l+113,y+28,18,on?c:WHITE,'left',750);
      label(used?'使用中':on?'点击装备':'第 '+i+' 章 · 击破首领',l+113,y+56,14,used?GOOD:DIM,'left');
      if(used)icon('check',l+b-27,y+41,22,c);
      area('trail'+i,n,l,y,b,r-12,()=>{save.settings.trail=i;persist([]);effect('tap')},!on);
    });
  });
}
// 三项进度均以全部内置词条为分母，章节星级只表示跑酷表现。
function mapTotals14(x,y,w,h){
  const gap=w<480?6:12,b=(w-2*gap)/3;
  const s=Math.min(h,80),yy=y+(h-s)/2;
  [['已探索',merit.explored14,CYAN],['已掌握',merit.built,GOOD],['隔月记得',merit.retained14,GOLD]].forEach(([name,n,c],i)=>{
    const l=x+i*(b+gap),pad=Math.min(14,b*.087);
    box(l+1,yy+2,b-2,s-4,'#101c3a',col(c,.33),6);
    label(name,l+pad,yy+s*.27,Math.min(15,s*.24),c,'left',700,b-2*pad);
    label(fmt(n)+' / '+fmt(WORDS.length),l+pad,yy+s*.574,Math.min(w<480?14:19,s*.27),WHITE,'left',820,b-2*pad);
    rect(l+pad,yy+s*.82,b-2*pad,3,'#324467');
    if(n)rect(l+pad,yy+s*.82,(b-2*pad)*n/WORDS.length,3,c);
  });
}
function showArea14(chapter,region){
  const world=atlas14.worlds[chapter],now=selected14();
  mode.chapter=chapter;
  mode.region=clamp(region??(now.chapter===chapter?now.region:0),0,world.areas.length-1);
  mode.ask201=mode.book14=false;scrollYGame=0;stopWord();
}
// 章节词表按可见行绘制。整章连续滚动，也可按区快速定位。跳过与恢复始终作用于整章。
function openBook201(){
  mode.book14=true;mode.seek201=mode.region;mode.ask201=false;scrollYGame=0;toastLeft=0;
}
function confirmChapter201(world){
  const c=world.chapter,restore=skipped201(c),ink=restore?GOOD:GOLD;
  const w=Math.min(W-28,465),h=Math.min(H-18,242),x=(W-w)/2,y=(H-h)/2;
  const count=fmt(world.end-world.begin),bw=(w-46)/2;
  hitAreas=[];maxScroll=0;rect(0,0,W,H,'#04071dd6');
  area('cancelShade201','取消',0,0,W,H,()=>mode.ask201=false);
  round20(x,y,w,h,19,vert(y,h,'#1d305b','#0f1638'),col(ink,.8),1.5);
  label((restore?'恢复':'跳过')+'第 '+(c+1)+' 章 · '+CONFIG.chapterNames[c]+'？',W/2,y+h*.19,Math.min(23,w*.062),ink,'center',840,w-26);
  const info=restore?'本章 '+count+' 个词将重新加入学习路线。':'主线跳过本章 '+count+' 个词，已学词仍按时复习。';
  label(info,W/2,y+h*.405,16,WHITE,'center',670,w-28);
  label(restore?'已有星级、学习记录和断点会继续保留。':'保留星级和断点，不计掌握。可在本章词表恢复。',W/2,y+h*.55,14,DIM,'center',600,w-24);
  const by=y+h*.707,bh=h*.19;
  slim('cancelChapter201','取消',x+18,by,bw,bh,()=>mode.ask201=false);
  actionButton('confirmChapter201',restore?'确认恢复':'确认跳过',x+w-18-bw,by,bw,bh,()=>changeChapter201(c));
}
function atlasBook14(x,top,w,view){
  const c=mode.chapter,world=atlas14.worlds[c],count=world.end-world.begin,off=skipped201(c);
  const small=w<510,short=view<300,row=small?70:54,bw=Math.min(119,w*.284),bw2=Math.min(94,w*.215);
  const h=short?33:40,head=h*2+18,y=top+5,ry=y+h+7;
  const per=CONFIG.map.batch*CONFIG.map.per,limit=world.areas.length-1;
  if(mode.seek201!=null){scrollYGame=mode.seek201*per*row;mode.seek201=null}
  else if(mode.row201&&mode.row201!==row)scrollYGame*=row/mode.row201;
  mode.row201=row;
  const itemsY=top+head,areaH=Math.max(1,view-head);
  const first=clamp(Math.floor(scrollYGame/row),0,count-1);
  const region=mode.region=clamp(Math.floor(first/per),0,limit);
  const jump=n=>{mode.seek201=clamp(n,0,limit)};
  const space=w-bw-bw2-16;
  label('第 '+(c+1)+' 章'+(small?'':'  ·  '+CONFIG.chapterNames[c]),x+2,y+h*.28,small?16:20,WHITE,'left',810,space);
  label((off?'已跳过  ·  ':'共 ')+fmt(count)+' 词',x+2,y+h*.82,small?12:14,off?GOLD:DIM,'left',650,space);
  slim('areaBack','回地图',x+w-bw-bw2-8,y,bw2,h,()=>showArea14(c,region));
  slim('skipChapter201',off?'恢复本章':'跳过本章',x+w-bw,y,bw,h,()=>{mode.ask201=true;toastLeft=0},true,false,off?GOOD:GOLD);
  const arrow=44,barX=x+arrow+10,barW=w-2*(arrow+10);
  slim('bookPrev201','‹',x,ry,arrow,h,()=>jump(region-1),false,region===0);
  slim('bookNext201','›',x+w-arrow,ry,arrow,h,()=>jump(region+1),false,region===limit);
  const curr=world.areas[region];
  label('第 '+(region+1)+' / '+(limit+1)+' 区',barX,ry+h*.35,small?13:15,CYAN,'left',760,barW*.47);
  label((curr.begin-world.begin+1)+' – '+(curr.end-world.begin)+' 词',barX+barW,ry+h*.35,small?12:14,DIM,'right',650,barW*.5);
  const pitch=barW/(limit+1);
  for(let k=0;k<=limit;k++){
    const sx=barX+k*pitch;
    round20(sx,ry+h*.785,pitch-2,4,2,k===region?CYAN:k<region?'#42779a':'#36426c');
    area('jumpArea201_'+k,'第 '+(k+1)+' 区',sx,ry,pitch,h,()=>jump(k));
  }
  scrollPanel(x,itemsY,w,areaH,row*count,base=>{
    const start=Math.floor(scrollYGame/row),end=Math.min(count,start+Math.ceil(areaH/row)+1);
    for(let i=start;i<end;i++){
      const y=base+i*row,word=byId.get(syllabus14[world.begin+i]),seen=explored14(word),fast=known201(word);

      const shade=fast||word.monthProof?GOLD:word.mastered?GOOD:seen?CYAN:DIM;
      const state=word.pending?'待巩固':seen?'Lv.'+word.lv23+' '+L.stages[word.lv23]:'未作答';
      const num=i+1,tx=small?48:69;
      rect(x,y+2,w,row-4,i%2?'#0f1836ef':'#172547ed');
      if(i%per===0)rect(x,y,w,2,CYAN);
      else if(i%CONFIG.map.batch===0)rect(x,y,w,1,'#46658f');
      chapterRow25(word,num,state,shade,x,y,w,row,small);



    }
  });
  if(mode.ask201)confirmChapter201(world);
}























function mapPage(x,top,w,view,small){
  const chapter=mode.chapter,world=atlas14.worlds[chapter],region=mode.region||0,section=world.areas[region];
  if(mode.book14)return atlasBook14(x,top,w,view);
  const tiny=w<480,cols=tiny?3:w<730?4:6,gap=tiny?6:10,cw=(w+gap)/cols;
  const hero=tiny?83:92,progress=tiny?67:74,levels=section.levels,rows=Math.ceil(levels.length/cols);
  const offset=hero+progress+111;
  const pitch=clamp(Math.floor((view-offset-103)/rows),66,tiny?79:82);
  const bottom=offset+rows*pitch,legacy=save.history14.reduce((n,v)=>n+v,0);
  const current=frontier14(),point201=save.parked201[chapter]||save.checkpoint14,resume=point201?.i;
  if(mode.progress14?.merit!==merit||mode.progress14?.chapter!==chapter){
    let seen=0,done=0;
    for(let i=world.begin;i<world.end;i++){const word=byId.get(syllabus14[i]);if(explored14(word))seen++;if(word.mastered)done++}
    mode.progress14={chapter,merit,seen,done};
  }
  const color=SCENES[CONFIG.map.scenes[chapter]].accent,stats=mode.progress14;
  scrollPanel(x,top,w,view,bottom+(legacy?140:103),base=>{
    const scene=SCENES[CONFIG.map.scenes[chapter]];
    box(x+1,base+1,w-2,hero-2,'#101a38',col(color,.67),9);
    clipped(x+w*.4,base+3,w*.6-3,hero-6,()=>{
      g.drawImage(sceneTile(scene),x+w*.4,base+2,w*.6,hero);
      rect(x+w*.4,base+1,w*.6,hero,gradient(x+w*.4,0,x+w,0,['#101a38','#101a38ae','#07112999']));
    });
    const pad=tiny?12:18,btn=Math.min(190,w*.36),right=x+w-pad;
    label('第 '+(chapter+1)+' 章   /   '+(skipped201(chapter)?'已跳过':CONFIG.map.themes[chapter]),x+pad,base+hero*.21,tiny?12:14,color,'left',700,w-btn-pad*3);
    label(CONFIG.chapterNames[chapter],x+pad,base+hero*.5,tiny?21:26,WHITE,'left',850,w-btn-pad*3);
    label('已探索 '+stats.seen+' / '+(world.end-world.begin)+'    掌握 '+stats.done,x+pad,base+hero*.81,tiny?12:14,DIM,'left',650,w-btn-pad*3);
    if(w>580&&typeof drawBoss20==='function')drawBoss20(chapter+1,x+w*.515,base+hero*.48,hero*1.1,0,false);
    const init=stageInfo(resume??current),has=save.stars.every(Boolean);
    const here=init.chapter===chapter&&init.region===region;
    if(skipped201(chapter))actionButton('journeyPlay','查看词表',right-btn,base+hero*.5-22,btn,44,openBook201);
    else
    actionButton('journeyPlay',!here?'回到 '+init.tag:resume!=null?'继续 '+init.tag:has?'重温首领':current?'前往 '+init.tag:'开始冒险',right-btn,base+hero*.5-22,btn,44,()=>here?startLevel(init.i):showArea14(init.chapter,init.region));
    mapTotals14(x,base+hero+3,w,progress);
    const head=base+hero+progress+10;
    for(let k=0;k<atlas14.worlds.length;k++){
      const width=(w+6)/atlas14.worlds.length;
      slim('zone'+k,(k+1)+(skipped201(k)&&w>=640?' · 已跳过':''),x+k*width,head,width-6,37,()=>showArea14(k),k===chapter,false,skipped201(k)?GOLD:k===chapter?color:CYAN);
      if(skipped201(k))rect(x+k*width+6,head+33,width-18,2,GOLD);
      if(skipped201(k)&&hitAreas[hitAreas.length-1]?.id==='zone'+k)hitAreas[hitAreas.length-1].name='第 '+(k+1)+' 章，已跳过';
    }
    const y=head+46,h=39;
    slim('areaPrev','‹',x,y,40,h,()=>showArea14(chapter,region-1),false,region===0);
    slim('areaNext','›',x+w-40,y,40,h,()=>showArea14(chapter,region+1),false,region+1>=world.areas.length);
    const bw=Math.min(120,(w-99)/3);
    slim('areaWords','本章词表',x+w-47-bw,y,bw,h,openBook201,true,false,CYAN);
    slim('areaReader25',tiny?'阅读':'本节阅读',x+w-53-bw*2,y,bw,h,()=>openAreaStory25(section,selected14()),true,false,GOOD);
    slim('lookup25','查词',x+47,y,bw,h,openFind25);
    if(w>595)label('区域 '+(region+1)+' / '+world.areas.length,x+52+bw,y+h/2,15,WHITE,'left',730,w-112-3*bw);
    for(const [j,t]of levels.entries()){
      const tx=x+j%cols*cw,ty=base+offset+Math.floor(j/cols)*pitch,b=cw-gap,bh=pitch-8,on=unlocked(t.i),best=starsAt(t.i);
      if(ty+bh<top||ty>top+view)continue;
      const active=resume===t.i&&on||t.i===current&&on&&!best;
      const c=t.boss?GOLD:t.kind==='review'?GOOD:CYAN;
      box(tx,ty,b,bh,active?col(c,.16):best?'#162947':'#0e1632',active?c:best?col(c,.46):'#36446a',7,active?2:1);
      if(active)rect(tx+10,ty,b-20,2,c);
      const title=t.kind==='lesson'?'第 '+(j+1)+' 关':t.boss?CONFIG.guardians20[t.chapter][0]:t.name;
      label(title,tx+b/2,ty+bh*.285,small?15:17,t.boss||on?c:DIM,'center',800,b-8);
      const meta=skipped201(chapter)?'已跳过':resume===t.i?'继续 '+point201.count+'/'+point201.queue.length:
        t.kind==='lesson'?'10 词':t.boss?'护盾 '+(t.kind==='final'?CONFIG.map.worldArmor:CONFIG.map.armor):t.size+' 题';
      label(meta,tx+b/2,ty+bh*.57,13,on?WHITE:'#8799c0','center',650,b-8);
      if(on||best)for(let k=0;k<3;k++)starPin(tx+b/2+(k-1)*17,ty+bh*.817,6,k<best?GOLD:'#465b7b');
      else{
        const cx=tx+b/2,cy=ty+bh*.82;circle(cx,cy-2,3.5,null,'#617697',1.4);rect(cx-5,cy-1,10,6,'#617697');
      }
      area('level'+t.i,'挑战 '+t.tag+' '+title,tx,ty,b,bh,()=>startLevel(t.i),!on);
    }
    const yy=base+bottom;
    label('新词都要作答。独立命中 60% / 80% / 全部，得一至三星。',x+2,yy+12,14,DIM,'left',620,w-5);
    label('打开“本章词表”可跳过或恢复整章，跳过不会增加掌握数。',x+2,yy+35,14,DIM,'left',620,w-5);
    const third21=(w-14)/3;
    slim('due14','学习计划',x,yy+54,third21,44,()=>openHub('plan13'),true,false,GOOD);
    slim('shopChapter21','本章商店',x+third21+7,yy+54,third21,44,()=>shopOpen21(chapter),true,false,GOLD);
    slim('infinite','无尽模式',x+(third21+7)*2,yy+54,third21,44,freeRun14);


    if(legacy)label('旧版挑战保留 '+legacy+' ★ 和已获得的拖尾',x,yy+120,14,GOLD,'left',630,w);
  });
}
function phoenixSky(){
  const r=seedRandom(803),x=W*.72,y=H*.219,u=Math.min(W,H)*.143;
  rect(0,0,W,H,vert(0,H*.72,'#0a0829','#411447','#a32c65','#ff9655','#54165a','#0b0725'));
  for(let j=0;j<64;j++){
    const y1=r()*H*.5;
    ribbon7(-W*.2,y1+H*.18,W*.49,y1-H*.27,W*1.3,y1+H*.075,H*(.017+r()*.115),j%3?'#ff5761':'#facf66',.062);
  }
  stars7(6);haze(x,y,u*2.7,'#ff9330ef');
  circle(x,y,u,pearly(x-u*.3,y-u*.3,2*u,['#130824','#371132','#8f223e']),'#fff2ad',u*.024);
  for(let n=0;n<6;n++)circle(x,y,u*(1.14+n*.083),null,n===2?'#fff4bab0':'#fff6ad55',n===2?2:1);
  for(let n=0;n<80;n++){
    const a=n/80*TAU,v=Math.sin(a),w=Math.cos(a);
    line([x+u*1.23*v,y+u*1.23*w,x+u*(n%5?1.28:1.5)*v,y+u*(n%5?1.28:1.5)*w],'#fff2ad96',1.25);
  }
  for(let j=0;j<4;j++){
    for(let k=0;k<34;k++){
      const xx=W*k/33,yy=H*(.4+.052*j-.21*Math.abs(xx/W-.5)-r()*.075),w=W*(.032+r()*.071);
      poly([xx-w,H*.72,xx-w*.44,yy+H*.08,xx,yy,xx+w*.45,yy+H*.12,xx+w,H*.72],vert(yy,H*.33,['#b14570','#7b2554','#451644','#1c0d31'][j],'#080724'));
      line([xx-w*.44,yy+H*.08,xx,yy,xx+w*.24,yy+H*.065],'#ffbd6c77',1);
    }
  }
}
function phoenix13(c,phase,front,lean){
  const book24=c.ride23?.id==='libraryRide24';
  const flap=Math.sin(time*4.6),ink=(book24?'#352060':c.ride23?'#211b53':'#300b32'),gold=(book24?'#ffdf98':c.ride23?'#affffc':'#ffe794');
  const q=walls[0],fold=q&&!q.preview&&!q.resolved?clamp((runnerFoot().y-wallBounds(q,0).bottom)/Math.max(1,runnerHeight(runnerFoot()))*-.88+1.39,0,1):0;
  const open=EV[mode.evo?.tier]?.at===100?clamp((1-mode.evo.left/CONFIG.morphTime)*2.35,0,1):1;
  const span=Math.min(1,W/Math.max(1,Math.min(H*.25,W*.38)*2.45));
  haze(0,-65,132,(book24?'#ffa8dd66':c.ride23?'#60c3ff6b':'#ff3f506b'));
  for(let k=-2;k<=2;k++){
    g.save();g.translate(k*6,-42);g.rotate(-k*.23+.11*Math.sin(time*5+k));
    g.scale(.94,1-.15*Math.abs(k));shape('M0 0 Q-31 44 -2 136 Q30 67 0 0Z',vert(0,136,(book24?'#fff1ac':c.ride23?'#d3ffff':'#ffeab9'),(book24?'#ffb2ba':c.ride23?'#7deaff':'#ff6e38'),(book24?'#a563ff74':c.ride23?'#ae5dff74':'#ff246674'),(book24?'#ce6cff00':c.ride23?'#867aff00':'#ff862700')));
    shape('M0 7 Q-14 46 0 97 Q14 45 0 7Z',vert(0,105,'#fffed7',(book24?'#ffd47699':c.ride23?'#93fdff99':'#fff08099'),(book24?'#eb63ff00':c.ride23?'#00aaff00':'#ff513a00')));g.restore();
  }
  for(const sign of [-1,1]){
    g.save();g.scale(sign*span,1);g.translate(11,-63);g.rotate((1-open)*1.07+flap*.102+fold*.85);g.scale(1-.29*fold,1-.32*fold);
    shape('M0 -12 Q64 -80 102 -60 L177 -116 Q132 1 49 20 L7 9Z',vert(-99,146,gold,(book24?'#ac55ba':c.ride23?'#795fea':'#ff3755'),ink),ink,3);
    for(let j=0;j<8;j++){
      g.save();g.translate(12+j*6,-j*5);
      g.rotate(.91-j*.18+Math.cos(j*.54+time*4.6)*.074);
      g.scale(.6+j*.066,1);
      shape('M0 0 Q52 -18 92 -8 Q128 -9 160 -42 Q122 14 76 16 Q28 19 0 0Z',gradient(0,0,159,-17,[(book24?'#4e247f':c.ride23?'#3e207c':'#6f1451'),(book24?'#a045bf':c.ride23?'#7a49f3':'#ed2248'),(book24?'#e27fc0':c.ride23?'#57b8f4':'#ff773c'),gold,'#fffef2']),(book24?'#f7a2ab':c.ride23?'#adefff':'#ffb856'),1.45);
      shape('M33 3 Q112 8 151 -33 Q117 6 65 8Z',(book24?'#fff6d1':c.ride23?'#e8fffb':'#fff0ad'));
      g.restore();
    }
    shape('M0 -15 Q47 -69 87 -59 L135 -82 L100 -43 L70 -35 L85 -27 L44 0 L63 6 L21 23Z',vert(-73,94,'#fffbc9',(book24?'#ffc15f':c.ride23?'#9ceaff':'#ffbe3f'),(book24?'#d464b0':c.ride23?'#9c7bff':'#ed3353'),(book24?'#491780':c.ride23?'#4d227c':'#71133a')),gold,3);
    shape('M22 -13 L54 -44 L95 -53 L72 -41 L55 -38 L66 -32 L35 -9 L45 -8 L16 10Z',ink);
    if(book24){g.translate(80,-20);g.rotate(-.12);g.scale(.79,.79);bookTower24(flap)}else starPin(62,-37,11,gold);g.restore();
  }
  actor(c,0,-38,114,front,phase,false,lean*.17);
  if(!c.hat){shape('M-40 -145 L-26 -158 L-19 -146 L0 -182 L19 -146 L26 -158 L40 -145 L30 -135 Q0 -142 -30 -135Z',vert(-181,49,'#ffffe3',gold,'#f47736'),ink,3);
  starPin(0,-149,14,'#ff3353','#fff6ba')}
  shape('M-53 -57 Q-13 -55 0 -44 Q13 -55 53 -57 L30 -23 L0 -4 L-30 -23Z',vert(-57,53,(book24?'#ffd780':c.ride23?'#bceaff':'#ffdb54'),(book24?'#b555c8':c.ride23?'#7565ec':'#e93246'),(book24?'#3e1c7b':c.ride23?'#1f1657':'#641038')),ink,3);
  starPin(0,-35,19,'#fffdd3','#ffa124');
}
// 引擎点亮、展翼、光环消散三个阶段共用同一计时器。
function ignition13(p,h,tier){
  if(!save.settings.flash)return;
  const t=1-mode.evo.left/CONFIG.morphTime,c=EV[tier].a,b=EV[tier].b;
  g.save();g.translate(p.x,p.y-h*.55);g.globalCompositeOperation='lighter';
  g.globalAlpha*=Math.sin(t*Math.PI);
  for(let j=0;j<3;j++){
    const a=t*TAU*(j%2?1:-1),r=h*(.37+.58*t+j*.085);
    for(let k=0;k<4;k++){
      g.beginPath();g.arc(0,0,r,a+k*TAU/4,a+k*TAU/4+1.23);
      g.strokeStyle=j%2?b:c;g.lineWidth=j===2?1:3;g.stroke();
    }
  }
  const random=seedRandom(980);
  for(let k=0;k<25;k++){
    const v=(random()+t)%1,x=(random()-.5)*h*1.65;
    rect(x,h*(.86-v*2.1),1.4,h*.18*random(),col(c,Math.sin(v*Math.PI)));
  }
  g.restore();
}


// 星旅进化。全部在 168 高的角色坐标中作画，不接触跑速或碰撞盒。
// 翼展随单词墙接近而收拢，帽饰与背饰继续使用玩家的穿搭。
function ride22(e,c,phase,front,mirror,plume,lean){
  const {a,b,ride22:id}=e,t=time,ink='#201a4d',milk='#fffbea',gold='#ffdf73',wave=Math.sin(t*3.2);
  const q=walls[0],near=front||!q||q.resolved||q.preview?0:clamp(1-q.z/CONFIG.sky22.fold,0,1);
  const open=front||!mode.evo?1:clamp((1-mode.evo.left/CONFIG.morphTime)*2.5,0,1);
  const span=(1-.32*near)*(.42+.58*open);
  const shell=vert(-70,77,WHITE,a,b,ink);
  function gem(x,y,r){
    circle(x,y,r,pearly(x-r*.3,y-r*.4,r*1.35,[WHITE,a,b,ink]),gold,2);
    glint7(x-r*.24,y-r*.27,r*.55,WHITE,.16);
  }
  function rider(size,base){
    actor(c,0,base,size,front,phase,false,lean*.09);
    if(c.hat)return;
    g.save();g.translate(0,base);g.scale(size/168,size/168);
    if(id==='bee'||id==='butterfly'){
      mirror(()=>{
        g.rotate(.045*Math.sin(phase*.54));
        line([18,-143,27,-169,43,-174],ink,6);
        circle(43,-174,10,id==='bee'?gold:a,ink,3);circle(40,-177,3,WHITE);
      });
    }else if(id==='ufo'){
      circle(0,-106,69,'#53efff14',a,3);
      shape('M-58 -127 Q-47 -161 -6 -166',null,WHITE,6);
      g.save();g.translate(0,-174);g.scale(1,.24);
      circle(0,0,50,null,gold,13);circle(0,0,50,null,milk,4);g.restore();
    }else if(id==='dragon'||id==='royal'){
      shape('M-46 -152 L-25 -140 L-13 -158 L0 -177 L15 -154 L25 -140 L46 -152 L35 -124 Q0 -133 -35 -124Z',vert(-175,55,milk,gold,'#ef8542'),ink,3);
      gem(0,-146,12);
    }else{
      mirror(()=>{
        circle(53,-105,16,b,ink,3);circle(53,-105,12,a,milk,3);
        if(id==='whale')shape('M42 -111 Q46 -151 78 -153 Q82 -127 61 -112Z',shell,ink,3);
        else starPin(53,-105,9,WHITE);
      });
    }
    g.restore();
  }
  function wheel(x,y,w,h){
    box(x-w/2,y-h/2,w,h,'#171530',ink,6,3);
    for(let k=0;k<5;k++){
      const v=y-h/2+3+(k*(h-7)/5+t*85)%(h-7);
      line([x-w*.36,v,x,v+3,x+w*.36,v],'#596195',2.2);
    }
    line([x,y-h*.37,x,y+h*.4],a,2);
  }
  if(id==='soda'){
    // 半透明观察舱、双侧推进器和星形驾驶台。
    bubble22(0,-88,74,a,WHITE);
    mirror(()=>{
      line([0,-39,36,-78,60,-78],ink,10);line([0,-39,36,-78,60,-78],milk,5);
      box(46,-84,20,12,b,ink,5,3);
      for(let k=0;k<3;k++)bubble22(60+k*9,-10-((t*44+20*k)%77),4+k*2,a,b);
    });
    rider(135,-24);
    shape('M-61 -58 Q0 -33 61 -58 Q55 -3 0 -4 Q-55 -3 -61 -58Z',shell,ink,4);
    line([-44,-37,0,-29,44,-37],WHITE,3);
    mirror(()=>{shape('M15 -19 Q43 -47 60 -38 L48 -28 L59 -24 Q44 -6 20 -10Z',milk,b,2);gem(29,-10,12)});
    starPin(0,-22,11,gold,ink);
    mirror(()=>{circle(50,-23,14,ink,WHITE,2);g.translate(50,-23);g.rotate(t*9);starPin(0,0,12,a)});
  }else if(id==='bee'){
    // 蜜蜂卡丁车，独立轮胎和透明翅片。
    mirror(()=>{
      wheel(56,-22,30,45);
      g.save();g.translate(42,-50);g.rotate(.17*Math.sin(t*12));
      shape('M0 0 C13 -48 65 -62 52 -28 Q41 -7 0 0Z',vert(-53,55,milk,'#8bfff6ce','#7ebfffad'),ink,3);
      line([8,-6,40,-35],WHITE,2.6);g.restore();
      plume(31,-16,8,31);
    });
    rider(113,-51);
    shape('M-70 -48 Q-65 -68 -37 -65 L0 -56 L37 -65 Q65 -68 70 -48 L53 -19 Q0 0 -53 -19Z',vert(-69,62,milk,a,b,'#bb4d35'),ink,4);
    mirror(()=>{
      shape('M20 -58 L36 -62 L25 -15 L10 -12Z',ink);
      box(40,-50,22,15,ink,milk,7,2);box(44,-46,14,7,'#ff5574',null,3);
    });
    starPin(0,-37,15,milk,'#a66021');
  }else if(id==='butterfly'){
    // 三片蝶翼围绕肩胛振动，翼上的眼斑与触角同色。
    mirror(()=>{
      g.translate(12,-63);g.rotate(.1*wave+near*.51);g.scale(span*(.85+.15*Math.sin(t*5.8)),1-.19*near);
      shape('M0 12 C25 -85 130 -115 139 -87 Q146 -41 89 -6 C140 10 98 64 58 48 Q17 37 0 12Z',
        gradient(0,10,118,-54,[ink,b,'#fb71c8',a,milk]),ink,4);
      shape('M13 6 Q44 -61 124 -83 Q79 -16 13 6Z','#61279b',milk,2.5);
      shape('M21 7 Q55 -14 90 6 Q78 59 21 7Z','#692597',milk,2.5);
      shape('M15 2 Q46 -37 92 -51 Q64 -20 15 2Z',a);
      starPin(64,16,13,gold,milk);
      for(let i=0;i<4;i++)circle(122-i*8,-63+i*12,3.2,milk);
      shape('M24 5 Q51 38 76 75 Q59 34 60 22Z',b);glint7(76,75,10,gold,.2);
    });
    rider(127,-24);
    shape('M-41 -35 Q0 -28 41 -35 L0 1Z',shell,ink,3);gem(0,-22,13);
  }else if(id==='whale'){
    // 云鲸浮沉，尾鳍按飞行方向翻转。正面展示笑脸，背面展示星纹。
    g.translate(0,wave*3);
    mirror(()=>{
      g.save();g.translate(51,-39);g.rotate(.16*wave);g.scale(span,1);
      shape('M0 -10 Q48 -5 93 -36 Q68 24 3 12Z',vert(-38,55,milk,a,b),ink,3.2);
      line([23,2,53,-6,70,-15],milk,3);g.restore();
    });
    rider(112,-53);
    shape('M-77 -37 C-84 -91 84 -91 77 -37 Q75 3 0 4 Q-75 3 -77 -37Z',vert(-72,75,WHITE,a,'#3085ff',b),ink,3.7);
    shape('M-72 -25 Q0 -9 72 -25 Q55 5 0 4 Q-55 5 -72 -25Z',milk,ink,2);
    mirror(()=>{
      for(let j=0;j<4;j++)circle(17+j*10,-57+2*j,1.8+j*.5,WHITE);
      if(front){circle(37,-35,6,ink);circle(35,-37,2,WHITE);ellipse(49,-29,8,3.2,'#ff94bb')}
      else starPin(51,-35,6,WHITE);
    });
    if(front)shape('M-10 -34 Q0 -24 10 -34',null,ink,3);
    else{
      g.translate(0,-26);g.scale(1,.8+.19*wave);
      shape('M0 13 Q-27 17 -46 0 Q-32 42 0 37 Q32 42 46 0 Q27 17 0 13Z',shell,ink,3);
      starPin(0,19,10,WHITE);
    }
  }else if(id==='ufo'){
    g.translate(0,3*wave);g.rotate(-lean*.12);
    poly([-34,-27,-64,39,64,39,34,-27],vert(-27,66,col(a,.72),col(a,0)));
    circle(0,-73,79,'#7bd3fc29',a,2);
    rider(120,-42);
    shape('M-109 -34 Q-89 -64 -50 -65 Q0 -45 50 -65 Q89 -64 109 -34 Q106 -5 0 0 Q-106 -5 -109 -34Z',shell,ink,4);
    shape('M-108 -36 Q0 -2 108 -36 Q82 1 0 -3 Q-82 1 -108 -36Z',ink,a,3);
    for(let k=0;k<9;k++){
      const x=(k/9+t*.37)%1*Math.PI;circle(Math.cos(x)*98,-34+20*Math.sin(x),4.5,k%3?WHITE:gold);
    }
    gem(0,-36,14);
  }else if(id==='dragon'){
    // 青龙的尾巴由相邻鳞片组成，前后相位差形成连续摆动。
    for(let j=13;j>=0;j--){
      const x=Math.sin(t*4-j*.39)*(7+3*j),y=-34+7*j,r=24-j*1.45;
      circle(x,y,r,j%2?a:b,ink,2);starPin(x,y,r*.45,gold);
    }
    mirror(()=>{
      g.translate(30,-51);g.scale(span,1);g.rotate(.05*wave);
      shape('M0 20 Q31 -14 23 -58 L41 -40 L69 -92 L70 -47 L103 -66 L67 -14 L96 -17 L53 10Z',vert(-88,108,gold,a,b),ink,4);
      line([4,3,45,-24,66,-63],milk,3);
      shape('M13 -7 Q29 -40 60 -19 C93 8 121 -43 133 -12',null,gold,4);gem(133,-12,6);
      if(c.ride23?.id==='libraryRide24'){g.translate(74,-9);g.scale(.75,.75);bookTower24(wave)}
    });
    rider(110,-49);
    shape('M-54 -52 Q0 -95 54 -52 L45 -8 Q0 18 -45 -8Z',shell,ink,4);
    mirror(()=>{
      shape('M27 -41 Q44 -66 70 -54 L50 -27Z',milk,ink,3);
      line([26,-41,47,-69,55,-103],ink,10);line([46,-69,72,-87],ink,8);
      line([26,-41,47,-69,55,-103],gold,6);line([46,-69,72,-87],gold,5);
      if(front){circle(27,-29,7,ink);circle(26,-32,2.6,milk)}
      else line([15,-22,34,-30],gold,3);
    });
    if(front){ellipse(0,-9,30,13,milk);for(const sign of [-1,1])circle(11*sign,-12,2.4,ink)}
    else gem(0,-33,14);
  }else if(id==='royal'){
    // 星冕花车，转动的日轮、宝石扇羽和双层星轮。
    g.save();g.translate(0,-84);g.scale(span,span);g.rotate(t*.27);
    circle(0,0,86,'#ffc15422',gold,2);circle(0,0,77,null,a,1.5);
    for(let j=0;j<16;j++){g.rotate(TAU/16);glint7(0,-86,j%2?7:15,j%2?milk:gold,0)}g.restore();
    mirror(()=>{
      g.save();g.translate(30,-44);g.scale(span,1);g.rotate(.07*wave);
      for(let j=0;j<4;j++){
        g.rotate(.37);
        shape('M0 0 Q-24 -69 0 -128 Q24 -68 0 0Z',vert(-128,128,milk,a,b,'#6423a2'),ink,3);
        shape('M0 -110 L-9 -64 L0 -37 L9 -64Z',b,gold,2);glint7(0,-68,10,WHITE,0);
      }g.restore();
      if(c.ride23?.id==='libraryRide24'){
        g.save();g.translate(30+75*span,-45+wave*2);g.scale(.69*span,.72);g.rotate(.14);bookTower24(wave);g.restore();
      }
      g.translate(56,-18);g.rotate(t*3);circle(0,0,24,ink,gold,4);
      starPin(0,0,20,a);gem(0,0,9);
    });
    rider(119,-40);
    shape('M-68 -58 Q-34 -31 0 -51 Q34 -31 68 -58 L38 -12 L0 4 L-38 -12Z',vert(-60,64,milk,a,'#f8934e','#b94492'),ink,4);
    starPin(0,-31,25,milk,ink);gem(0,-30,13);
  }
}
function bubble22(x,y,r,a,b){
  circle(x,y,r,col(a,.13),a,Math.max(1,r*.082));
  g.beginPath();g.arc(x,y,r*.81,.35,1.92);g.strokeStyle=b;g.lineWidth=Math.max(.9,r*.105);g.stroke();
  ellipse(x-r*.34,y-r*.48,r*.26,r*.13,WHITE);circle(x+r*.1,y-r*.66,r*.085,WHITE);
}



// 特效只根据当前档位、里程和时钟求位置。没有常驻粒子队列，也不使用出题随机数。
function skyShow22(){
  const e=EV[comboTier()],id=e.ride22;
  if(!e.at)return;
  const {a,b}=e,t=time,m=run.meters,cfg=CONFIG.sky22,quality=paintBudget13.ratio;
  const reduced=!save.settings.flash,r=seedRandom(700+e.at),size=Math.min(W,H),q=walls[0];
  const read=q&&!q.resolved&&!q.preview?clamp(1-q.z/cfg.focus,0,1):0;
  g.save();g.globalAlpha*=(reduced?.38:1)*(1-read*.57);
  const opacity=g.globalAlpha;
  // 天幕用同一组波峰构建渐变丝带。新环境与商店购买的背景叠绘。
  if(id){
    const glow=vert(0,horizonY*1.6,col(b,.34),col(b,.13),col(a,.22),col(a,0));
    rect(0,0,W,horizonY*1.6,glow);
    if(id==='whale'||id==='dragon'||id==='royal'||id==='butterfly'){
      const n=quality<.8?24:52;
      for(let lane=0;lane<3;lane++){
        const edge=[],floor=[],color=lane===0?a:lane===1?b:'#fff8c5';
        for(let j=0;j<=n;j++){
          const u=j/n,y=H*(.162+.014*lane+.061*Math.cos(6.9*u+t*.49+lane*.44)+.033*Math.sin(11*u-t*.39+lane));
          edge.push(W*u,y);floor.unshift(W*u,y-H*(.045+.032*Math.sin(9*u+t*.35)));
        }
        poly(edge.concat(floor),col(color,.129));line(edge,col(color,.58),1.35);
      }
    }
    if(id==='ufo'||id==='royal'){
      const x=W*.812,y=H*.214,radius=size*.085;
      g.save();g.translate(x,y);g.rotate(-.36);
      const orbit=lo=>{g.save();g.scale(1,.21);for(let j=0;j<3;j++){
        g.beginPath();g.arc(0,0,radius*(1.39+.19*j),lo,lo+Math.PI);g.strokeStyle=j===1?WHITE:a;g.lineWidth=radius*(j===1?.1:.034);g.stroke()
      }g.restore()};
      orbit(Math.PI);circle(0,0,radius,pearly(-radius*.53,-radius*.57,1.67*radius,[WHITE,a,b,'#311166','#150e41']));orbit(0);
      glint7(-radius*.78,-radius*.61,radius*.21,WHITE,.12);g.restore();
    }

    if(id==='bee'){
      for(const side of [-1,1])for(let j=0;j<10;j++){
        const x=W*(.5+side*(.32+j%3*.074)),y=H*(.206+Math.floor(j/3)*.073+(j%3===1?.038:0));
        const points=[],v=size*.04;
        for(let i=0;i<6;i++)points.push(x+v*Math.cos(i*TAU/6),y+v*Math.sin(i*TAU/6));
        poly(points,col(a,.08+.065*Math.sin(j+t)),col(a,.62),1.5);
      }
    }
  }
  if(reduced){g.restore();return}
  // 屏幕两侧轻量的气泡、花瓣、流星与萤火。远处小而慢，近处更亮。
  const total=Math.ceil((id?cfg.sparks:cfg.sparks*.44)*quality);
  for(let j=0;j<total;j++){
    const deep=r()*.72+.28,s=j%2?1:-1,v=(r()+m*(.0016+deep*.0024)+t*.021)%1;
    const x=W*(.5+s*(.241+.29*r()+.029*Math.sin(t+7*v+j))),y=H*(.08+.56*(id==='butterfly'?v:1-v));
    const rad=(.4+.65*r())*deep*clamp(size/610,.69,1.45),c=j%3===0?a:j%3===1?b:WHITE;
    g.globalAlpha=opacity*Math.min(1,v*6,(1-v)*6)*(.53+.42*deep);
    if(id==='soda'||id==='whale')bubble22(x,y,rad*(id==='soda'?21:12),a,'#ff98de');
    else if(id==='butterfly'){
      g.save();g.translate(x,y);g.rotate(j+v*8);g.scale(rad,rad*(.37+.6*Math.abs(Math.sin(t*3+j))));
      shape('M-9 -5 Q-1 -9 9 0 Q1 8 -8 4 L-6 0Z',j%2?'#ffc6e6':'#fff8ee');g.restore();
    }else if(id==='ufo'||e.at===50||e.at===100){
      const dx=-s*rad*H*.108,dy=rad*H*.091;
      line([x+dx,y-dy,x,y],gradient(x+dx,y-dy,x,y,[col(c,0),c]),rad*2.3);
      glint7(x,y,rad*6,WHITE,.74*s);
    }else if(id==='dragon'){
      const w=11*rad;
      g.save();g.translate(x,y);g.scale(w,w);
      ellipse(0,0,.76,1,'#ff8353');ellipse(0,0,.48,.98,'#ffd264');rect(-.49,-1,.98,.21,'#753756');
      line([0,.9,0,1.6],GOLD,.17);g.restore();
    }else glint7(x,y,rad*(id==='royal'?12:6.5),c,j+t*.57);
  }
  // 进化瞬间只在两边绽放扇形星花，近墙时淡出。
  if(mode.evo&&quality>=.75){
    const age=1-mode.evo.left/CONFIG.morphTime;
    for(const sign of [-1,1]){
      const u=clamp((age-(sign>0?.17:.04))*1.28,0,1);
      if(!u||u>=1)continue;
      const x=W*(.5+.338*sign),y=H*(sign>0?.22:.29),d=size*.169*(1-(1-u)**3);
      g.globalAlpha=opacity*Math.sin(u*Math.PI);
      for(let k=0;k<cfg.bloom;k++){
        const angle=k*TAU/cfg.bloom,dx=Math.cos(angle)*d*(k%2?.72:1),dy=Math.sin(angle)*d*(k%2?.72:1);
        const xx=x+dx,yy=y+dy+u*u*size*.066;
        line([xx-dx*.27,yy-dy*.27,xx,yy],k%2?a:b,1.8);glint7(xx,yy,size*.009,WHITE,angle);
      }
    }
  }
  g.restore();
}
// 新形态特有的尾迹。以过去的位置计算弯曲，画在原角色和墙面文字下方。
function wake22(p,h,tier){
  const e=EV[tier],id=e.ride22;
  if(!id||!save.settings.flash)return;
  const w=mode.wake||[],length=Math.min(H-p.y+h*.26,h*.97),t=time;
  g.save();
  for(const side of [-1,1]){
    const left=[],right=[];
    for(let j=0;j<=16;j++){
      const u=j/16,past=w[Math.min(w.length-1,j*2)],dx=past?(past.x-run.x)*p.scale:0;
      const bend=Math.sin(7*u-t*5)*h*.044;
      const x=p.x+dx*.56+side*(.18+u*.49)*h+bend,y=p.y-h*.17+length*u;
      left.push(x,y);right.unshift(x+side*h*.08*(1-u),y);
      if(j%4===2)glint7(x,y,h*.042*(1-.48*u),j%8===2?e.a:WHITE,t+u);
    }
    poly(left.concat(right),vert(p.y-h*.17,length,col(e.a,.88),col(e.b,.47),col(e.a,0)));
  }
  g.restore();
}


function ride(c,x,y,h,phase,index,front=false){
  const original23=EV[index],book24=c.ride23?.id==='libraryRide24',e=c.ride23&&index?{...original23,a:book24?'#ffe695':'#aafff9',b:book24?'#af5ddd':'#9d68ed'}:original23,tier=e.legacy,a=e.a,b=e.b,ink='#081535',gold='#ffcd58',t=time;
  const lean=front?0:clamp((run?.vx||0)/R.strafe,-1,1);
  const lift=tier>3?8+Math.sin(t*4)*3:0;
  g.save();g.translate(x,y);g.scale(h/168,h/168);
  g.lineCap=g.lineJoin='round';
  ellipse(0,0,tier>2?71:37,7,'#030819be');
  g.translate(0,-lift);if(!e.skate29)g.rotate(lean*(tier>=3?.094:.16));
  if(book24&&index&&tier!==6)bookWings24(e,phase,front);
  else if(c.ride23&&index&&!book24)starSail23(e,phase,front);
  const mirror=fn=>{for(const s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}};
  const paint=vert(-86,88,WHITE,a,b,ink);
  function plume(x,y,w,len){
    const l=len*(1+.115*Math.sin(t*28+x));
    haze(x,y+9,w*2.65,col(b,.72));
    poly([x-w,y,x-w*.62,y+l*.6,x,y+l,x+w*.6,y+l*.54,x+w,y],vert(y,l,WHITE,a,col(b,.08)));
    poly([x-w*.55,y,x,y+l*.66,x+w*.55,y],WHITE);
  }
  function pilot(size,base,glide=null){
    actor(c,0,base,size,front,phase,false,0,glide);
    if(!tier||c.hat)return;
    g.save();g.translate(0,base);g.scale(size/168,size/168);
    const isBlock=c.headShape==='bunny'||c.headShape==='fox';
    g.translate(0,isBlock?8:0);
    if(e.skate29){
      mirror(()=>{poly([42,-118,60,-160,60,-143,75,-147,54,-109],a,ink,3);circle(52,-108,14,b,ink,3);starPin(52,-108,10,WHITE)});
    }else{
      const metal=vert(-175,70,'#ffffff',a,b,ink);
      shape('M-56 -122 Q-53 -171 -1 -173 Q52 -172 56 -122 Q30 -138 0 -135 Q-33 -138 -56 -122Z',metal,ink,3);
      shape('M-9 -171 L9 -171 L18 -134 L-18 -134 Z',tier===5?gold:WHITE,ink,2);
      if(tier===2){
        for(const s of [-1,1])for(let j=0;j<2;j++)line([s*(22+j*11),-159+j*5,s*(27+j*12),-145+j*3],ink,5);
        shape('M-60 -133 Q0 -148 60 -133 L47 -121 Q0 -130 -47 -121 Z',a,ink,3);
      }
      if(tier===3)poly([-45,-146,45,-146,34,-133,-34,-133],ink);
      if(tier===4)mirror(()=>{poly([41,-112,81,-137,72,-114,49,-100],WHITE,b,4);line([54,-110,71,-122],a,4)});
      mirror(()=>{circle(51,-110,13,b,ink,3);circle(51,-110,7,a,WHITE,2)});
      if(tier===5){
        circle(0,-122,61,'#ffe99010',gold,5);
        shape('M-40 -147 Q-24 -171 14 -164',null,WHITE,6);
        line([43,-160,56,-183],gold,4);circle(56,-183,6,WHITE,gold,3);
      }
      if(!front){line([-35,-102,0,-92,35,-102],a,7);starPin(0,-111,15,a,ink)}
    }
    g.restore();
  }
  if(e.ride22){ride22(e,c,phase,front,mirror,plume,lean);g.restore();return}
  if(!tier){pilot(164,0);g.restore();return}
  if(e.skate29){
    const cfg=e.skate29,weight=Math.sin(phase/cfg.beats),shift=cfg.shift*weight;
    const tilt=cfg.tilt*weight+lean*.09,knees=1-weight*weight;
    const tall=['guitar','keys','bunny','fox'].includes(c.headShape);
    const base=-9+4*knees;
    // 转向只倾斜上半身，承重冰刀保持贴地。屈膝和收腿均与身体重心同步。
    mirror(s=>{
      const foot=skateFoot29(cfg,phase,s),dx=s*foot.x,dy=-cfg.lift*foot.lift;
      const hip=(tall?39:25),anchor=11+s*(shift+tilt*hip);
      const leg=[anchor,base-hip,anchor*.6+dx*.4+5*knees,base-hip*.64+dy*.46,dx,dy-14];
      line(leg,ink,tall?14:18);line(leg,c.bodyColor,tall?10:14);
      g.translate(dx,dy);g.rotate(-foot.lift*.28);g.scale((tall?.75:.86)+.19*foot.extend,1);
      shape('M-15 -21 L6 -21 L12 -15 Q26 -12 21 -6 L-15 -6 Z',vert(-21,15,WHITE,a,b),ink,2.5);
      line([-12,-17,5,-17,9,-13],b,3);line([-9,-6,-9,-2,11,-2,11,-6],a,3);
      line([-18,-1,13,-1,23,-5],ink,5);line([-18,-1,13,-1,23,-5],WHITE,2.4);
    });
    g.save();g.translate(shift,base);g.rotate(tilt);g.scale(1,1-.025*knees);
    pilot(155,0,{weight});g.restore();
  }else if(tier===2){
// 浮板随重心左右压边，四角磁力喷口在地面投光。
    g.save();g.translate(0,-11+3*Math.sin(t*4));g.rotate(.105*Math.sin(t*2.7)-lean*.17);
    ellipse(0,5,64,6,'#98ff8e26');
    mirror(s=>{haze(45,2,31,'#98ff8e68');plume(44,0,6,16);line([40,-9,86,-1,111,-8],col(a,.36),2)});
    shape('M-76 -31 Q-23 -19 0 -26 Q42 -20 76 -31 L66 -8 L47 0 L-47 0 L-66 -8Z',vert(-31,32,'#f4ffec',a,'#066e70','#052538'),ink,4);
    shape('M-73 -26 L-57 -21 L-46 -12 L46 -12 L57 -21 L73 -26 L60 -6 L-60 -6Z',ink);
    line([-61,-15,-47,-7,47,-7,61,-15],a,3);line([-32,-7,32,-7],WHITE,1.7);
    pilot(136,-19);
    mirror(()=>{poly([34,-9,50,-37,74,-44,64,-26,52,-23,44,-9],paint,ink,2.8);starPin(48,-14,6,WHITE)});
    g.restore();
  }else if(tier===3){
    // 轻量电动摩托，独立轮胎、尾灯、可压弯的扰流板和两侧尾焰。
    g.save();g.rotate(lean*.15);
    box(-17,-62,34,65,'#050a1d','#6079b2',10,3);
    for(let j=0;j<7;j++){const y=-57+(j*8+t*78)%55;line([-12,y-4,0,y,12,y-4],'#38446a',2.6)}
    mirror(()=>{line([9,-17,37,-59,60,-74],ink,13);line([10,-18,38,-59,61,-74],a,5);
      poly([23,-35,50,-75,63,-73,46,-18],paint,ink,4);
      line([46,-71,60,-97,70,-98],ink,5);
      poly([56,-92,59,-106,81,-110,76,-99],b,ink,3);
      box(32,-37,18,23,ink,WHITE,6,2);plume(41,-16,7,35)});
    pilot(114,-52);
    shape('M-46 -68 L-13 -58 L0 -62 L13 -58 L46 -68 L35 -39 L16 -27 L-16 -27 L-35 -39Z',vert(-67,42,'#ffbca1',a,b,'#4a123e'),ink,4);
    shape('M-38 -55 L0 -47 L38 -55 L28 -40 L0 -35 L-28 -40Z',ink);
    glow(b,8);line([-32,-49,0,-41,32,-49],'#ff526b',7);unglow();line([-29,-49,0,-41,29,-49],WHITE,2.6);
    starPin(0,-57,8,gold,ink);
    g.restore();

  }else if(tier===4){
    mirror(()=>{
      poly([6,-105,119,-44,121,-29,18,-45],vert(-102,76,WHITE,a,b),ink,4);
      poly([78,-62,113,-45,112,-36,87,-43],WHITE);
      poly([106,-42,120,-61,122,-30,105,-33],a,ink,3);
      line([35,-72,95,-43],b,4);starPin(73,-56,8,WHITE);
    });
    pilot(99,-55);
    poly([-22,-64,0,-34,22,-64,57,-8,0,-19,-57,-8],paint,ink,4);
    mirror(()=>{box(15,-65,30,49,paint,ink,7,4);circle(30,-19,15,ink,WHITE,3);circle(30,-19,10,a);plume(30,-16,9,38)});
    poly([-9,-22,-5,-81,0,-91,6,-81,9,-22],a,ink,3);
  }else{
    if(tier===6){phoenix13(c,phase,front,lean);g.restore();return}
    mirror(()=>{
      poly([17,-68,43,-67,69,-10,46,-23,25,-14],b,ink,4);
      box(36,-96,23,71,vert(-96,68,gold,WHITE,'#7196d1'),ink,7,3);
      poly([36,-88,47,-113,59,-88],b,ink,3);plume(47,-26,9,48);
    });
    pilot(106,-48);
    shape('M-36 -65 Q0 -48 36 -65 L32 -28 L23 -13 L-23 -13 L-32 -28Z',vert(-65,57,WHITE,'#ffea91',b),ink,4);
    box(-27,-25,54,21,ink,a,6,4);starPin(0,-43,12,WHITE,'#a53b14');plume(0,-6,21,70);
  }
  g.restore();
}
function drawRibbon(i,x,y,h,preview){
  const a=CONFIG.trails[i]?.[1]||CYAN;
  g.save();g.translate(x,y);if(preview){g.rotate(-Math.PI/2);g.translate(0,-h*.5)}
  g.scale(h/100,h/100);
  for(let j=-2;j<=2;j++){
    const c=i===5?['#ff6688','#ffe36e','#70ffae','#50eaff','#b686ff'][j+2]:a;
    const path=[];
    for(let k=0;k<11;k++){
      const p=k/10,dx=Math.sin(time*6+p*7+j)*p*6;
      path.push(j*(6+p*4)+dx+(i===4?(k%2?6:-6):0),p*95);
    }
    line(path,vert(0,97,c,col(c,.5),col(c,.02)),i===5?5:2.5);
  }
  for(let j=0;j<8;j++){
    const t=(time*1.28+j*.147)%1,u=Math.sin(j*13+t*4)*27;
    if(i===6)circle(u,t*85,4+t*5,'#0b1237',a);
    else if(i===3)poly([u-4,t*88,u+4,t*88,u,t*88+21],j%2?GOLD:a);
    else starPin(u,t*88,2+t*2,j%2?a:WHITE);
  }
  g.restore();
}
// 悬浮地标按真实里程推进。只投影赛道外的轮廓，禁用强闪光时保留静态颜色。
function landscapeMarks(i,tint,second,fade){
  const f=CONFIG.flightFx;
  if(i<1||i>3)return;
  const near=C.focal*C.camY*groundStretch/(H-horizonY);
  for(let k=f.landmarks;k>0;k--){
    const z=k*f.spacing-run.meters%f.spacing+near;
    const index=k+Math.floor(run.meters/f.spacing);
    for(const side of [-1,1]){
      const p=roadPoint(side*(D.half+1.2),0,z),u=p.scale;
      if(p.x<-2*u||p.x>W+2*u)continue;
      const r=seedRandom(index*19+side*251);
      g.save();g.translate(p.x,p.y);g.scale(u*side,u);
      g.globalAlpha*=fade*clamp((f.landmarks*f.spacing+near-z)/31,0,1)*clamp((z-near)/f.fadeNear,0,1);
      if(i===1){
        for(let m=0;m<3;m++){
          const l=.5+m*1.55,h=2.7+r()*6;
          poly([l-1,1,l-1.3,-.54*h,l,-h,l+1.2,-.36*h,l+1.3,.4],vert(-h,h,WHITE,tint,second,'#17215f'),tint,.053);
          poly([l,-h,l+.13,-.19*h,l-1.3,-.54*h],col(WHITE,.54));
          poly([l,-h,l+1.2,-.36*h,l+.13,-.19*h],col(second,.69));
          line([l,-h,l-.17,-.22*h,l+1,-.1*h],WHITE,.047);
        }
      }
      if(i===2){
        for(let m=0;m<4;m++){
          const l=.3+m*2.4,h=3+r()*8,w=h*.22;
          for(let j=0;j<3;j++){
            const top=h*(.55+j*.23),width=w*(1-j*.19),bottom=top-h*.54;
            poly([l-width,-bottom,l,-top,l+width,-bottom],vert(-top,h*.52,'#3fbd8b','#126454','#07213a'));
            poly([l-width,-bottom,l,-top,l-width*.08,-top*.69],col(tint,.56));
          }
        }
      }
      if(i===3){
        const h=5.8+r()*2;
        poly([.3,.3,-.1,-h+1,.7,-h,2.45,-h,1.6,-h+1,2.1,.3],'#170f32',second,.1);
        for(let j=0;j<3;j++){
          const y=-h+.86+j;
          poly([.27,y+.62,.87,y,.98,y+.43,.33,y+1.01],j===1?WHITE:tint);
        }
        line([.38,-h+4.3,.64,-.2],tint,.14);
      }
      g.restore();
    }
  }
}
// 远景只在场景、尺寸或连击段位切换时重画；近景光带基于跑道的真实里程。
let sky7=null;
const palette7=()=>{const e=EV[comboTier()];return e.ride22?[e.a,e.b]:CONFIG.spectacle.colors[e.legacy]};
function ribbon7(x1,y1,cx,cy,x2,y2,width,c,fade,tip=.02){
  g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(cx,cy,x2,y2);
  g.quadraticCurveTo(cx,cy+width,x1,y1+tip*width);
  g.closePath();g.fillStyle=gradient(x1,y1,x2,y2,[col(c,0),col(c,fade),col(c,fade*.38)]);g.fill();
}
function glint7(x,y,r,c,t){
  g.save();g.translate(x,y);g.rotate(t);g.scale(r,r);
  poly([0,-1,.12,-.13,.66,0,.12,.12,0,1,-.12,.12,-.66,0,-.12,-.13],c);g.restore();
}
// 夜航座头鲸。弧形尾鳍、发光腹纹与星座斑点共用轮廓坐标。
function whale7(x,y,size,t,hero=false){
  const r=seedRandom(7489);
  g.save();g.translate(x,y+Math.sin(t*.82)*size*.027);g.scale(size/300,size/300);g.rotate(-.14+.05*Math.sin(t*.66));
  const blue='#49faff',pink='#ff69cb',navy='#19309d';
  g.globalAlpha*=hero?.93:.9;
  ribbon7(365,-86,250,54,79,25,14,pink,.67);
  ribbon7(412,-45,283,47,145,28,6,blue,.93);
  g.save();g.translate(206,5);g.rotate(.16*Math.sin(t*1.68));g.translate(-206,-5);
  shape('M179 14 Q218 22 234 -16 Q216 -55 205 -53 Q234 -61 251 -26 Q282 -47 313 -25 Q285 -27 265 -3 Q248 13 222 18 L189 38Z',vert(-48,92,'#ff83e6','#5745d9','#0965c3','#39ffff'),'#80ecff',1.1);
  shape('M227 3 Q234 1 245 -13 Q253 -4 268 -8 Q242 12 224 14Z','#63cfff');
  g.restore();
  shape('M62 14 Q127 57 194 80 Q142 83 87 57 L45 38Z',vert(10,75,navy,'#d857df','#ffd8f5'));
  shape('M-6 -7 C14 -33 89 -40 131 -23 C163 -14 173 15 222 5 Q227 14 203 26 C164 54 92 69 36 44 Q-16 22 -6 -7Z',
    vert(-38,100,'#dcffff','#2bdff7','#1478cf','#37289d','#a442ca','#ec84f3'),'#7effff',1.5);
  shape('M-5 4 Q20 22 64 15 Q119 58 204 24 Q100 85 24 39 Q2 26 -5 4Z',vert(5,50,'#638eff','#c2fbff','#63f3ff','#ae83ff'));
  shape('M-4 -6 Q58 -53 141 -16 Q73 -32 -4 -6Z','#aaffff');
  for(let j=0;j<5;j++){
    g.beginPath();g.moveTo(2+j*4,14+j*3);g.quadraticCurveTo(63,41+j*6,151+j*6,40-j*.68);g.strokeStyle='#463eae91';g.lineWidth=1.25;g.stroke();
  }
  shape('M119 -24 Q152 -33 170 -29 Q158 -23 158 -8Z',vert(-31,19,'#c6ffff','#298cfe'));
  shape('M75 16 Q124 40 171 91 Q130 91 92 62 Q54 29 75 16Z',vert(18,77,'#0a54ce','#4428ba','#49e5ff','#e0fdff'),'#85fbff',1);
  shape('M81 24 Q125 78 169 90 Q152 92 114 69Z','#80f6ff');
  for(let n=0;n<57;n++){
    const x=13+r()*137,y=-24+(x-71)**2*.003+r()*24;
    circle(x,y,r()*1.69+.31,col(WHITE,.36+r()*.55));
  }
  circle(33,7,4.1,'#061641','#4affff',1.3);circle(32,6,1.6,WHITE);
  for(let n=0;n<16;n++){const u=(r()+t*.12)%1;glint7(125+u*237,r()*94-42+Math.sin(6*u+n)*22,(1-u)*(3+r()*6),n%2?WHITE:blue,.15)}
  g.restore();
}
function stars7(tier){
  const r=seedRandom(971+tier);
  for(let i=0;i<230;i++){
    const x=r()*W,y=r()*H*.64,s=r();
    if(i%21===0)glint7(x,y,3+s*4,col(WHITE,.8),.1);
    else rect(x,y,1.7*s+.3,1.7*s+.3,col(WHITE,s*.76+.2));
  }
}
function skyPlate7(i){
  if(i===6)return phoenixSky();
  const [a,b]=CONFIG.spectacle.colors[i],r=seedRandom(171),h=horizonY;
  if(i===0){
    for(const side of [-1,1]){
      g.save();if(side===-1){g.translate(W,0);g.scale(-1,1)}
      ribbon7(-W*.08,H*.38,W*.26,H*.08,W*.39,H*.04,H*.085,side===1?a:b,.18);
      ribbon7(-W*.1,H*.34,W*.15,H*.12,W*.43,-H*.05,H*.045,side===1?a:b,.12);
      g.restore();
    }
    return;
  }
  const sky=[null,['#031038','#103c71','#16adbd','#97fcff','#4351ae','#0a1f60'],['#082837','#0c7368','#f59356','#ffe599','#2a9c6a','#09152d'],
  ['#100317','#310841','#9f0c4e','#ff7530','#5e1159','#090317'],['#180b56','#5944c6','#ff99bc','#ffcc85','#a258b4','#423a9a'],['#020317','#0e0a35','#2e155b','#112483','#0f1649','#020621']][i];
  rect(0,0,W,H,vert(0,H*.62,...sky));stars7(i);
  if(i<=2){
    if(i===1){
      for(let j=0;j<3;j++){
        for(let k=0;k<212;k++){
          const t=k/212,x=t*W,y=H*(.19+.06*Math.sin(7*t+j*2.8)+.045*Math.sin(t*14+j));
          const c=[a,'#74ff99','#eab7ff'][j],height=H*(.12+.11*r());
          rect(x,y-height,W/212+1,height,vert(y-height,height,col(c,0),col(c,.14),col(c,.36),col(c,0)));
        }
      }
    }else{
      circle(W*.5,H*.315,H*.113,'#fff9cd');
      for(let j=0;j<12;j++){
        const x=r()*W,y=H*(.19+r()*.17);ribbon7(x-188,y,x-70,y-r()*11,x+117,y-7,4+r()*11,'#ffda91',.72);
      }
    }
    for(let layer=0;layer<4;layer++){
      const top=H*(.118+layer*.072),base=H*(.53+layer*.044),w=W/24;
      for(let k=0;k<25;k++){
        const x=w*(k+r()*.46),yy=top+H*(.13*r()+.19*(1-Math.abs(.5-x/W)*2)**2);
        const half=w*(1.8+r()*2.3);
        const rock=i===1?['#616ad7','#3259b5','#14428a','#061e4b'][layer]:['#599989','#277870','#115755','#073438'][layer];
        poly([x-half,base,x,yy,x+half,base],vert(yy,base-yy,rock,'#051535'));
        poly([x,yy,x-half,base,x-half*.36,yy+(base-yy)*.59,x-half*.15,yy+(base-yy)*.38,x-half*.05,yy+(base-yy)*.42],col(a,.24));
        if(i===1)poly([x,yy,x-half*.35,yy+(base-yy)*.35,x-half*.07,yy+(base-yy)*.19,x+half*.06,yy+(base-yy)*.24,x+half*.13,yy+(base-yy)*.19,x+half*.25,yy+(base-yy)*.25],layer<2?'#bcfcff':'#6bc7ed');
      }
    }
    if(i===2)for(let j=0;j<95;j++){
      const x=r()*W,y=H*(.42+r()*.26),s=H*(.11+r()*.25)*Math.abs(x/W-.5)*2;
      for(let k=0;k<4;k++){const w=s*(k+1)*.058,py=y-s+k*s*.2;poly([x,py,x-w,py+s*.46,x+w,py+s*.46],'#052b36')}
    }
  }else if(i===4){
    circle(W*.76,h*.82,H*.144,'#fff4bd');
    for(let j=0;j<7;j++){
      const base=h*(.75+.229*j),n=25,rr=H*(.06+j*.009);
      const c=['#ffecdc','#ffb8d4','#f093d3','#ce7fcb','#8c63c1','#5043a3','#35267e'][j];
      for(let k=-1;k<n+1;k++){
        const x=k*W/n,y=base+H*.023*Math.sin(k*.7+j*7)+r()*rr*.33,rx=rr*(.52+r()*.59);
        ellipse(x,y,rx*1.64,rx,vert(y-rx,rx*2,j<3?'#fff4dc':'#ffb4d6',c,c));
      }
      rect(0,base+rr*.5,W,H*.24,vert(base+rr*.5,H*.2,c,col(c,0)));
    }
  }else if(i===5){
    for(let n=0;n<80;n++){
      const y=r()*H*.54,x=r()*W;
      ribbon7(x-W*.41,y+H*.2,x,y-H*.05,x+W*.45,y-H*.17,H*.1*r(),n%4?'#913dff':'#fd4591',.065);
    }
    stars7(i);
    const R=Math.max(W*1.06,H*.96),cy=h+R;
    const f=g.createRadialGradient(W/2,cy,R-H*.32,W/2,cy,R+H*.09);
    [[0,'#06072f'],[.46,'#10165b'],[.68,'#1477c5'],[.755,'#7adeff'],[.77,'#fffcea'],[.805,'#3eafff99'],[1,'#295cff00']].forEach(([v,c])=>f.addColorStop(v,c));
    rect(0,h-H*.16,W,H,f);
    const radius=Math.min(W*.137,H*.148);
    g.save();g.translate(W*.185,H*.247);g.rotate(-.37);
    const rings=(angle)=>{for(let j=0;j<16;j++){
      g.beginPath();g.ellipse(0,0,radius*(1.21+j*.063),radius*(.187+j*.01),0,angle,angle+Math.PI);
      g.strokeStyle=col(j%4?'#ffdaa3':'#bd90ff',j%6===0?.96:.38);
      g.lineWidth=radius*(j%4?.018:.042);g.stroke()
    }};
    rings(Math.PI);circle(0,0,radius,pearly(radius*.47,-radius*.77,radius*1.78,['#fff8c1','#ff9854','#dc3b7c','#4f2375','#090b3a']));
    g.beginPath();g.arc(0,0,radius,0,TAU);g.clip();
    for(let k=0;k<40;k++){const y=radius*(k/20-1);ribbon7(-radius,y,0,y+radius*.32,radius,y,radius*r()*.053,WHITE,.23)}
    g.restore();
    g.save();g.translate(W*.185,H*.247);g.rotate(-.37);rings(0);g.restore();
  }
}
function skyline7(){
  if(scene().id==='luna23'){backdrop();pages23();return}
  if(scene().biome21!=null){backdrop();motion21(scene());return}
  const i=baseTier22();
  if(!i||scene().decor!=='city')backdrop();
  if(!sky7||sky7.i!==i||sky7.w!==W||sky7.h!==H)sky7={i,w:W,h:H,img:buffer(()=>skyPlate7(i),Math.min(1.3,dpr))};
  g.save();
  if(i&&scene().decor!=='city')g.globalAlpha=.6;
  stamp(sky7.img);g.restore();
  if(!i&&scene().decor==='city'){
    const u=.5+.5*Math.sin(time*.15);
    whale7(W*(.806-.067*u),H*.195,Math.min(W*.199,H*.368),time);
  }
  if(i>=1&&i<=3)landscapeMarks(i,...palette7(),.89);
  if(i===4)whale7(W*.752,H*.29,Math.min(W*.218,H*.48),time);
  if(i===1||i===2){
    const r=seedRandom(859);
    for(let n=0;n<60;n++){
      const u=(r()+run.meters*.008)%1,v=r(),x=W*(.5+(n%2?1:-1)*(.15+.4*v))+Math.sin(time+n)*9;
      const y=H*(i===1?u*.78:.64-u*.51);
      if(i===1)glint7(x,y,1+r()*3,col(WHITE,.8),n+u);
      else{const size=r()*1.8+1;circle(x,y,size*2.2,'#adff4729');circle(x,y,size,'#fdfd8b')}
    }
  }
}
// 纵向光轨与拱门共用投影和里程，后进入视野的结构逐段遮挡远景。
function gates7(){
  const rank=baseTier22(),[a,b]=palette7(),tunnel=rank===3,portal=rank>=5;
  const spacing=tunnel?7.75:portal?20:rank===4?34:26;
  const base=Math.floor(run.meters/spacing);
  for(let k=Math.floor(133/spacing);k>0;k--){
    const z=k*spacing-run.meters%spacing;
    if(z<2.3)continue;
    const p=roadPoint(0,0,z),u=p.scale;
    if(p.y>H+u*7)continue;
    const f=clamp((132-z)/37,0,1)*clamp((z-2.3)/3,0,1);
    const color=(k+base)%2?b:a;
    g.save();g.translate(p.x,p.y);g.scale(u,u);
    g.globalAlpha=f;
    if(tunnel||portal){
      if(z<88){
        const ring=[-9.2,0,-9.2,-6.1,-6,-9.3,6,-9.3,9.2,-6.1,9.2,0];
        line(ring,portal?'#141336':'#220924',.94);
        line(ring,col(color,.23),.57);line(ring,color,.147);line(ring,WHITE,.041);
        for(const side of [-1,1])for(let d=0;d<4;d++)
          line([side*(6.3+d*.65),-8.96+d*.65,side*(6.65+d*.65),-8.61+d*.65],WHITE,.26);
      }
    }else if(rank===0||rank===4){
      for(const side of [-1,1]){
        g.save();g.scale(side,1);
        const tint=side===1?b:a;
        poly([8.35,.2,8.35,-4.6,10.2,-7.7,12.5,-7.7,10,-3.9,10,.2],'#0c1033',col(tint,.85),.07);
        line([8.67,0,8.67,-4.51,10.4,-7.32,12.1,-7.32],col(tint,.25),.59);
        line([8.67,0,8.67,-4.51,10.4,-7.32,12.1,-7.32],tint,.181);
        line([8.67,0,8.67,-4.51,10.4,-7.32,12.1,-7.32],WHITE,.048);
        for(let j=0;j<4;j++){const yy=1.15+j*.7;poly([8.93,-yy,9.28,-yy-.3,9.64,-yy,9.64,-yy-.35,9.28,-yy-.68,8.93,-yy-.35],j%2?tint:WHITE)}
        g.restore();
      }
    }
    g.restore();
  }
}
function road7(){
  const [a,b]=roadInks20(),r=seedRandom(2058),near=floorNear20(),q=paintBudget13.ratio;
  g.save();g.globalCompositeOperation='lighter';
  for(let k=0;k<CONFIG.candyArt.waterLines*q;k++){
    const side=k%2?1:-1,x=side*(1.49+6.38*Math.sqrt(r())),c=side===1?b:a;
    const z=near-14+(r()*60-run.meters%60+60)%60,far=z+.67+r()*16;
    const lineWidth=.018+r()*.105,alpha=.022+r()*.104;
    if(far<=near)continue;
    worldQuad(x,x+lineWidth,Math.max(z,near),far,.002,col(k%7?c:WHITE,alpha));
  }
  g.restore();
}

// 角色的光翼与尾迹只读运动快照，不改角色坐标和碰撞。
function slipstream7(p,h,tier){
  const [a,b]=palette7(),boost=mode.boost||0,list=mode.wake||[];
  g.save();g.translate(p.x,p.y);g.globalCompositeOperation='lighter';
  const speed=mode.speedFraction||.6;
  const len=Math.max(H-p.y+8,h*(1.02+.25*boost)),seed=seedRandom(347);
  for(const side of [-1,1]){
    const c=tier===5?a:side>0?b:a,offset=h*side*[.122,.15,.07,.27,.215,.24,.23][tier];
    const dx=t=>{
      const past=list[Math.min(list.length-1,Math.floor(t*32))];
      const bend=past?(past.x-run.x)*p.scale:0;
      return offset*(1+t*.67)+bend*.65+side*h*t*t*(.21+boost*.28);
    };
    for(const [width,alpha]of [[.119,.17],[.071,.31],[.028,.85],[.006,1]]){
      const left=[],right=[];
      for(let n=0;n<=15;n++){
        const t=n/15,x=dx(t),w=h*width*(1+.5*boost)*(1-t*.83)*(tier===5?1.45:1);
        left.push(x-w,t*len);right.unshift(x+w,t*len);
      }
      const fill=width<.01?WHITE:c;
      poly([...left,...right],vert(0,len,col(fill,alpha),col(fill,alpha*.83),col(fill,.02)));
    }
    for(let j=0;j<13;j++){
      const t=(seed()+run.meters*.072)%1,xx=dx(t)+side*(seed()-.3)*h*(.1+t*.38);
      poly([xx,t*len,xx+side*2,t*len,xx+side*len*.096,t*len+h*(.095+speed*.18)],col(j%3===0?WHITE:c,1-t));
    }
    if(tier===5){
      g.save();g.scale(side*h,h);g.translate(0,-.38);
      for(let j=0;j<3;j++){
        const k=1-.24*j;
        poly([.2,.08+j*.059,k*.99,-.58+j*.31,k*.76,-.12+j*.24,.38,.17+j*.074],gradient(.24,0,.93,0,[col(a,.21),col(b,.78),WHITE]),col(a,.93),.012);
        line([.28,.08+j*.059,k*.97,-.56+j*.31],WHITE,.014);
      }
      g.restore();
    }
  }
  if(tier===5){
    const end=h*(.85+.11*Math.sin(run.phase*3));
    poly([-.145*h,-.064*h,.145*h,-.064*h,0,end],vert(0,end,WHITE,'#ffcb58','#ff510000'));
    poly([-.08*h,0,.08*h,0,0,end*.72],WHITE);
  }
  g.restore();
}
function rush7(){
  const tier=baseTier22(),boost=mode.boost||0,[a,b]=palette7(),s=seedRandom(447);
  const cx=W/2,cy=horizonY,force=.13+boost*.7+.075*tier;
  if(!save.settings.flash)return;
  g.save();g.globalCompositeOperation='lighter';
  for(let j=0;j<CONFIG.spectacle.speedLines;j++){
    const side=j%2?1:-1,dx=side*W*(.51+s()*.47),dy=(s()-.31)*H*1.47;
    const u=(s()+run.meters*.019)%1,t=.32+u*u*.84,edge=t+(.03+s()*.32)*force;
    if(Math.abs(t*dx)<W*.32&&Math.abs(t*dy)<H*.49)continue;
    const w=(.5+s()*2.1)*force,c=j%9===0?WHITE:side===1?b:a;
    poly([cx+t*dx,cy+t*dy,cx+edge*dx,cy+edge*dy-w,cx+edge*dx,cy+edge*dy+w],col(c,Math.min(.87,force*(1-u)*1.45)));
  }
  for(const side of [-1,1]){
    const x=side===-1?0:W,w=W*.16*side,c=side===1?a:b;
    rect(x,0,w,H,gradient(x,0,x+w,0,[col(c,force*.18),col(c,0)]));
  }
  g.restore();
}
function impact7(){
  const q=mode.feedback?.q;
  if(!q?.impact||q.chosen!==q.correct||q.age>F.shockTime||!save.settings.flash)return;
  const t=q.age/F.shockTime,k=1-(1-t)**3,rank=!!q.starEarned,ink=rank?GOLD:'#51ffd3';
  const {x,y,r}=q.impact,u=r*Math.min(W,H),amount=CONFIG.candyArt.rays;
  g.save();g.translate(x*W,y*H);g.globalCompositeOperation='lighter';
  g.globalAlpha*=(1-t)**1.7;
  const seed=seedRandom(647);
  for(let i=0;i<amount;i++){
    const angle=i*TAU/amount+t*.23,inner=u*(.07+k*.85),outer=inner+u*(.2+seed()*1.43)*(.54+.46*k);
    g.save();g.rotate(angle);
    const thick=u*(.011+seed()*.067);
    poly([inner,-thick,outer,0,inner,thick],gradient(inner,0,outer,0,[col(WHITE,.02),col(i%4?ink:WHITE,.84),col(ink,0)]));
    if(i%3===0)glint7(outer,0,thick*2.4+u*.034,WHITE,-angle+.36);
    g.restore();
  }
  g.restore();
  // 两面切割的小星晶沿弹道飞出，旋转时用横向缩放表现厚度。轨迹完全由命中时刻计算。
  const n=CONFIG.candyArt.drops,rng=seedRandom(334);
  g.save();g.translate(x*W,y*H);g.globalAlpha*=1-t*t;
  for(let i=0;i<n;i++){
    const angle=(i+.5)*TAU/n,rad=u*(.37+k*(.9+rng()*.91)),size=u*(.08+.09*rng())*(1-.45*t);
    const xx=rad*Math.cos(angle),yy=rad*Math.sin(angle)*.84-u*.54*Math.sin(t*Math.PI)+u*.55*t*t;
    g.save();g.translate(xx,yy);g.rotate(angle+4*t);g.scale(size*(.35+Math.abs(Math.cos(angle+t*8))*.85),size);
    if(i%4===1){
      starPin(0,0,1.18,'#ffca36','#fffebf');
    }else{
      poly([-1,.2,-.17,-1.4,.9,-.24,.25,1.6],ink,'#f0ffff',.124);
      poly([-1,.2,-.17,-1.4,.04,.1],'#fbfff5');
      poly([.04,.1,.9,-.24,.25,1.6],rank?'#f78445':'#08aece');
    }
    g.restore();
  }
  g.restore();
}



function preview7(index=0){
  mode.show={tier:index,begin:time,from:mode.show?.tier??0};
  stopWord();if(index){effect('evolve',index);if(save.settings.calls)cheerWord({word:EV[index].call,call:true,afterWord:true})}
}
function showcase7(){
  const state=mode.show;
  if(time-state.begin>=CONFIG.spectacle.tourSeconds)preview7((state.tier+1)%EV.length);
  const i=mode.show.tier,e=EV[i],age=time-mode.show.begin;
  const before={run,mode,camX},sway=Math.sin(time*1.52);
  // 菜单的独立渲染快照不会初始化一局游戏，也不会写入词表或金币。
  try{
    run={x:sway*1.9,phase:time*12,vx:Math.cos(time*1.52)*3,meters:time*24,combo:e.at,speed:18,stage:null};
    camX=run.x*C.follow;mode={speedFraction:1.25,boost:.66,wake:Array.from({length:34},(_,k)=>({x:Math.sin((time-k*.013)*1.52)*1.9}))};
    if(age<CONFIG.morphTime&&before.mode.show.from!==i){
      const show=before.mode.show;mode.evo=show.morph??={tier:i,from:show.from};mode.evo.left=CONFIG.morphTime-age;
    }else before.mode.show.morph=null;
    paintRoad();
  }finally{({run,mode,camX}=before)}
  const compact=W<540,y=Math.min(H*.135,86),w=Math.min(W*.58,355),h=H<430?59:78;
  rect(0,0,W,y+h,vert(0,y+h,'#030626de','#040a26af','#06082600'));
  square('tourBack','返回首页','back',32,34,40,()=>{mode.show=null;stopWord();effect('tap')});
  label(e.name,W/2,y-h*.12,compact?24:32,WHITE,'center',900,w);
  label((e.at?e.at+' 连击':'起跑')+'  ·  '+(i?e.env:scene().name),W/2,y+h*.31,15,e.a,'center',700,w);
  const x=W*.5,foot=H-32;
  rect(0,H-88,W,88,vert(H-88,88,'#04072200','#050923fa'));
  const step=Math.min(40,(W-110)/EV.length);
  for(let k=0;k<EV.length;k++){
    const u=x+(k-(EV.length-1)/2)*step;
    circle(u,foot,5,k===i?e.a:'#47496b',k===i?WHITE:'#68719c',1);
    if(i===k)circle(u,foot,10,null,e.a,1.5);
    area('tour'+k,EV[k].name,u-step/2,foot-21,step,42,()=>preview7(k));
  }
  for(let j of [-1,1]){
    const u=x+j*(step*EV.length*.5+25);
    g.save();g.translate(u,foot);g.scale(j,1);icon('chev',0,0,23,WHITE);g.restore();
    area(j<0?'tourPrev':'tourNext',j<0?'上一阶段':'下一阶段',u-20,foot-22,40,44,()=>preview7((i+EV.length+j)%EV.length));
  }
}
function tierDial(tier,x,y,maxW,short){
  const e=EV[tier],next=EV[tier+1],value=next?(run.combo-e.at)/(next.at-e.at):1;
  const color=tier?e.a:GOLD,w=Math.max(1,Math.min(maxW,150)),sz=short?13:15;
  const n=next?run.combo+' / '+next.at:run.combo+'';
  label('连击 '+n+(tier?'  '+e.name:''),x,y,sz,color,'right',780,w);
  const base=y+sz*.68;
  rect(x-w,base,w,2.6,'#384471');
  rect(x-w,base,w*clamp(value,0,1),2.6,color);
  if(value>0)rect(x-w*(1-value)-1,base-1,2,4.5,WHITE);
}
function flareRide(t,h,c){
  if(!save.settings.flash)return;
  const fade=Math.sin(t*Math.PI);
  g.save();
  g.globalAlpha*=fade;
  for(let i=0;i<CONFIG.flightFx.shards;i++){
    const theta=TAU*i/CONFIG.flightFx.shards+t*.46,rad=h*(.14+.86*t),tail=h*(.07+.12*fade);
    g.save();g.rotate(theta);
    poly([rad,0,rad+tail,-h*.029,rad+tail*.77,h*.026],i%3?c:WHITE);
    g.restore();
  }
  g.scale(1,.35);
  for(let j=0;j<2;j++){
    g.beginPath();g.arc(0,0,h*(.38+.53*t),t*4+Math.PI*j,t*4+Math.PI*j+2.33);g.strokeStyle=WHITE;g.lineWidth=2.7;g.stroke();
  }
  g.restore();
}
function paintMission(short,small){
  const t=run.stage,evt=run.event,evo=mode.evo;
  if(!t&&!evt&&!evo&&!run.race24&&!walls[0]?.review24)return;
  let txt=t?t.tag+'  '+(t.kind==='lesson'?'':t.name+'  ')+Math.min(run.stageCount+1,t.size)+' / '+t.size+(t.boss?'   护盾 '+run.armor:''):'';
  if(t?.boss)txt=CONFIG.guardians20[t.chapter][0]+'  ·  '+(run.armor?'护盾 '+run.armor:'已破盾')+'   '+Math.min(run.stageCount+1,t.size)+'/'+t.size;
  if(evt)txt=CONFIG.events[evt.id]+'   '+(CONFIG.eventLength-evt.left+1)+' / '+CONFIG.eventLength;
  if(walls[0]?.review24)txt=walls[0].missRoad29?'错词回访 · 保留连击':walls[0].quick29?'快速回忆 · 保留连击':run.race24?.fun?'旧词畅跑 · 自由练习':run.race24?'复习跑酷   '+(run.race24.b.index+1)+' / '+run.race24.b.count:'复习墙 · 保留连击';
  if(evo)txt='进化  ·  '+EV[evo.tier].name;
  const y=missionY20();
  const w=Math.min(W*.655,t?.boss?280:206),c=evo?EV[evo.tier].a:evt||t?.boss?GOLD:CYAN;
  box((W-w)/2,y-12,w,25,'#0c1437ec',col(c,.6),5);
  label(txt,W/2,y,14,c,'center',770,w-8);
  if(t?.boss&&!evo){
    for(let i=0;i<run.shieldMax14;i++)rect((W-w)/2+(w/run.shieldMax14)*i,y+14,w/run.shieldMax14-2,4,i<run.armor?GOLD:'#3a4276');
  }
}
// 听力与命中奖励走同一条朗读通道。
function readQuestion(){
  if(gameState!=='QUIZ'||mode.wait)return;
  const q=mode.question,s=save.settings;
  unlockAudio();findVoice();
  const local=s.narrator==='device'&&chosenVoice&&window.SpeechSynthesisUtterance;
  q.audio=!!(audio&&s.sound&&s.voice&&!audioError&&(local||eligibleClip(wordClipId(q.w))));
  mode.textOnly=!q.audio;
  if(q.audio){say('听单词，选择正确选项');cheerWord(q.w)}
  else{stopWord();q.prompt=q.en?q.w.word:q.w.meaning}
}
function openVoice(){
  mode.voiceDialog=true;findVoice();stopWord();mode.credits=false;
  mode.samples=[...new Set([run?.lastSpoken?.word,'adapt','adopt','investigate','absorb','retain'].filter(Boolean))].map(w=>run?.lastSpoken?.word===w?run.lastSpoken:WORDS[bySpelling.get(w)-1]).filter(Boolean);
  mode.sampleAt=0;mode.callSample=0;voiceStatus.word='';
}
function closeVoice(){mode.voiceDialog=false;stopWord();persist()}
function previewWord(asCall=false){
  const s=save.settings;
  // 试听只播放这一次，不改玩家之前保存的静音、音量和连击开关。
  unlockAudio(true);updateMix();
  if(asCall===true){
    mode.callSample=mode.callSample%(EV.length-1)+1;
    cheerWord({word:EV[mode.callSample].call,call:true},true);
  }else cheerWord(mode.samples[mode.sampleAt],true);
}
function voiceScreen(){
  hitAreas=[];maxScroll=0;
  rect(0,0,W,H,'#030620e2');
  const s=save.settings,w=Math.min(W-24,500),x=(W-w)/2,h=Math.min(H-16,494),y=(H-h)/2,l=x+18,b=w-36,m=W/2,half=(b-8)/2;
  box(x,y,w,h,'#0b1434','#5f88b6',10);
  label(mode.credits?'发音来源':'朗读与播报',l,y+h*.068,Math.min(21,h*.061),WHITE,'left',850);
  if(mode.credits){
    const rows=['真人单词  ·  MALD Word Items  ·  7,619 词','Benjamin V. Tucker, 2019  ·  CC BY-NC 4.0','Wikimedia Commons  ·  331 词','Dvortygirl, 2006–2007  ·  CC BY 2.0','SWAC eng-wcp-us  ·  Nicolas Vion, 2007','SWAC  ·  Mary Maury / WimsEdu  ·  244 词','Judith Franck  ·  1 词  ·  同上均为 CC BY 3.0 US','Emmanuel Revah  ·  23 词  ·  CC BY 2.0 FR','真人口号  ·  Jeffrey M. Smith','Kenney Voiceover Pack #1  ·  CC0','合成补全  ·  Microsoft Zira  /  Kokoro','例句合成  ·  Kokoro  /  Piper LJ Speech','录音经裁剪、响度调整和转码，限非商业使用'];
    rows.forEach((t,i)=>label(t,l,y+h*(.142+i*.055),Math.min(15,h*.039),[0,2,5,8,10].includes(i)?CYAN:DIM,'left',650,b));
    actionButton('voiceBack','返回',l,y+h*.858,b,h*.107,()=>mode.credits=false);return;
  }
  slim('sources','来源',l+b-65,y+h*.024,65,h*.087,()=>{stopWord();mode.credits=true});
  const r=h*.095,third=(b-12)/3;
  for(const [i,kind]of ['human','complete','device'].entries()){
    slim('voiceKind'+i,['只播真人','合成补全','本机英语'][i],l+(third+6)*i,y+h*.14,third,r,()=>{
      s.narrator=kind;persist([]);voiceStatus.word='';previewWord();
    },s.narrator===kind,kind==='device'&&!chosenVoice);
  }
  const sample=mode.samples[mode.sampleAt],call=speaking?.word.call?speaking.word.word:'';
  if(s.narrator==='device'&&chosenVoice){
    slim('voiceCycle',chosenVoice.name+'  ›',l,y+h*.25,b,r*.84,()=>{
      if(!voiceOptions.length)return;
      s.voiceName=voiceOptions[(voiceOptions.indexOf(chosenVoice)+1)%voiceOptions.length].name;
      findVoice();persist([]);voiceStatus.word='';previewWord();
    },false,voiceOptions.length<2);
  }else label(voiceCaption27(s.narrator==='human'),m,y+h*.286,Math.min(h*.043,14),DIM,'center',600,b);
  const used=voiceStatus.word===sample.word?voiceStatus.source:sourceName(sample);
  label(call||sample.word,m,y+h*.39,Math.min(29,h*.063),WHITE,'center',850,b);
  label(call?'真人男声  ·  '+EV[mode.callSample].at+' 连击':(sample===run?.lastSpoken?'上次答对  ·  ':'')+used+'  ·  '+sample.meaning,m,y+h*.457,Math.min(15,h*.041),call?GOLD:CYAN,'center',600,b);
  const unvoiced=s.narrator==='human'&&!eligibleClip(wordClipId(sample));
  slim('voiceTest',unvoiced?'暂无录音':speaking&&!call?'重播单词':'试听单词',l,y+h*.51,half,r,()=>previewWord(),true,unvoiced);
  slim('voiceNext','换一个词  ›',l+half+8,y+h*.51,half,r,()=>{mode.sampleAt=(mode.sampleAt+1)%mode.samples.length;previewWord()});
  slim('voiceSlow',s.voiceSlow?'慢速':'原速',l,y+h*.627,third,r,()=>{s.voiceSlow=!s.voiceSlow;persist([]);previewWord()},s.voiceSlow);
  slim('repeatWord',s.repeatWord?'读两遍':'读一遍',l+third+6,y+h*.627,third,r,()=>{s.repeatWord=!s.repeatWord;persist([]);previewWord()},s.repeatWord);
  slim('voiceCall','播报 '+(s.calls?'开':'关'),l+2*(third+6),y+h*.627,third,r,()=>{s.calls=!s.calls;stopWord();persist()},s.calls,false,GOLD);
  A.presets20.forEach(([title,music,effects,voice,calls],i)=>{
    const active=s.sound&&s.music===music&&s.effects===effects&&s.voice===voice&&s.calls===calls;
    slim('mix20'+i,title,l+(third+6)*i,y+h*.744,third,r,()=>{
      Object.assign(s,{music,effects,voice,calls,sound:true});stopWord();unlockAudio();updateMix();persist([]);effect('tap');
    },active);
  });
  slim('callTest',mode.callSample?'下一句  ·  '+EV[mode.callSample%(EV.length-1)+1].call:'试听真人口号',l,y+h*.86,half,h*.105,()=>previewWord(true),true,false,GOLD);
  actionButton('closeVoice','完成',l+half+8,y+h*.86,half,h*.105,closeVoice);
}
// V20 每日路线。与章节共用一份学习记录，复习批次不占用原有的章节断点。
function nextDaily20(carry=0){
  if(guardGate24())return;
  if((savedTrip24()||save.guard24.grace241)&&canGo24())return backToAdventure24();
  if(noRoute201())return restoreRoute201();
  const seen=new Set(today().ids),remaining=L.daily-seen.size,limit=Math.min(remaining,S.count);
  const policy=guardStatus24();
  if(policy.spent||remaining<=0)return start(typeof carry==='number'?carry:0);
  if(!policy.ready&&policy.queuedReady&&policy.totalDue>=G24.warn)return autoChest27();
  const due=policy.list.slice().sort(priority27);
  const trouble=deck().filter(w=>!retired201(w)&&!seen.has(w.id)&&(w.pending||w.confused)&&!memoryDue(w))
    .sort((a,b)=>+!!b.confused-+!!a.confused||b.wrong-a.wrong);
  // 到期检测优先。预留一组位置给混淆辨析与新词，积压超过一天的量则先清理到期词。
  const batch=CONFIG.quest20,backlog=due.length>=L.daily||today().fresh.length>=quota23();
  if(due.length&&(backlog||today().reviews.length<reviewGoal23()-(trouble.length?batch.fix:0))){
    const count=backlog?limit:Math.min(limit,reviewGoal23()-today().reviews.length-(trouble.length?batch.fix:0));
    autoChest27(new Set(due.slice(0,count).map(w=>w.id)));
  }else if(trouble.length&&today().reviews.length<reviewGoal23()){
    const cards=trouble.slice(0,Math.min(limit,batch.fix));initSession('repair20');
    sprint={kind:'repair20',round:1,cards,test:cards,last:null};enter('QUIZ');
  }else if(today().fresh.length>=quota23()&&!save.checkpoint14){
    const cards=shuffle(deck().filter(w=>!seen.has(w.id)&&practice201(w)&&explored14(w)&&Date.now()-seenAt20(w)>=M23.retryMinutes*60000)).slice(0,limit);
    if(!cards.length){openHub('plan13');notify('今日巩固已完成，可从章节地图继续闯关');return}
    initSession('repair20');sprint={kind:'repair20',round:1,cards,test:cards,last:null};enter('QUIZ');
  }else if(save.settings.chapter&&(frontier201(save.stars,save.settings,false)>=0||save.checkpoint14)){

    const i=save.checkpoint14?.i??frontier14(),t=stageInfo(i),quota=quota23()-today().fresh.length;
    const fresh=t.kind==='lesson'?lessonWords14(t).filter(w=>!retired201(w)&&!explored14(w)):[];
    // 小于一整关的推荐量，在旁路先学下一关的部分新词。主线的词表、星级、连击和断点不变。
    if(!save.checkpoint14&&quota>0&&quota<fresh.length){
      const cards=fresh.slice(0,Math.min(quota,limit,guardStatus24().ready?guardStatus24().quota||1:limit));
      initSession('set20');sprint={kind:'set20',round:1,cards,test:shuffle(cards),last:null};enter('REVIEW');
    }else startLevel(i,false,typeof carry==='number'?carry:0);
  }else{
    const fresh=pool().filter(w=>!seen.has(w.id));
    const cards=(fresh.length?shuffle(fresh):due.length?due:[]).slice(0,Math.min(limit,quota23()-today().fresh.length));
    if(!cards.length){enter('MENU');notify('今天的路线已完成');return}
    if(!fresh.length&&due.length)autoChest27(new Set(cards.map(w=>w.id)));
    else{initSession('set20');sprint={kind:'set20',round:1,cards,test:shuffle(cards),last:null};enter('REVIEW')}
  }
  if(run){run.daily20=true;run.dailyCarry20=Number(carry)||0;persist()}
}
// ==================== V27 · 入门测评 ====================
// 只抽没有学习或查看痕迹的词。两轮选择题不即时揭秘，拼写前也不展示词表。
// 与跑酷共用 QUIZ 和按钮，整个测评没有比赛 run，不调用 record、countDay 或通关奖励。
function placeDeck27(){
  return save.settings.chapter?'course':save.settings.deck;
}
function placeName27(){
  return save.settings.chapter?'主线章节':banks().find(t=>t[0]===save.settings.deck)?.[1]||'当前词库';
}
function placePrevious27(){
  const p=save.placement20,k=placeDeck27();
  return p?.byDeck27?.[k]||((p?.key27||p?.deck26||'all')===k?p:null);
}
function placementLabel26(){
  const p=placePrevious27();
  if(p?.samples&&Array.isArray(p.ids))return '上次双向认出 '+p.ids.length+' / '+p.samples;
  return '双向抽测 · 不计分';
}
function untouchedPlace27(w){
  return w.neverShown===true&&!retired201(w)&&!touched253(w)&&!recallKey(w)&&!w.manual253&&
    !w.skips&&!w.pending&&!w.confused&&!w.last&&!w.look20&&!w.hot23&&!w.peak23&&!w.proof23&&
    !w.dirs23&&!w.fast201&&!w.axes20&&!w.lapses23&&!w.repair23&&!w.paid24&&!w.streak&&
    !w.firstDay&&!w.lastDay&&!w.spellDay&&!w.weekProof&&!w.monthProof;
}
function placeBand27(w){
  const n=spellForm(w).length,c=CONFIG.placement27;
  return n<=c.short?0:n<=c.medium?1:2;
}
// 摸底记录仅用于抽样，最多保留 12 小组。只取同一范围内各词第一次的双向辨认结果。
// 每组从各层轮流抽取，估算时再按各层在初始未学池中的实际词数加权。
function placeStratum27(w){return save.settings.chapter?chapterOf201.get(w.id):placeBand27(w)}
function surveyPlace27(list){
  const c=CONFIG.placement27,d=dayNumber(),prior=placePrevious27()?.survey27;
  const scope=save.settings.chapter?'course/'+save.settings.skipped201.slice().sort().join('.'):
    save.settings.deck==='user'?'user/'+list.map(w=>w.id).join('.'):save.settings.deck;
  const eligible=list.filter(untouchedPlace27),pop=Array(save.settings.chapter?atlas14.worlds.length:3).fill(0);
  for(const w of eligible)pop[placeStratum27(w)]++;
  const empty=()=>({scope,day:d,pop,rows:[]});
  if(!prior||prior.scope!==scope||!Number.isInteger(prior.day)||d<prior.day||d-prior.day>=c.window||
    !Array.isArray(prior.rows)||prior.rows.length>=c.maxSample||!Array.isArray(prior.pop)||
    prior.pop.length!==pop.length||prior.pop.some(n=>!Number.isSafeInteger(n)||n<0||n>list.length))return empty();
  const seen=new Set(),members=new Set(list.map(w=>w.id)),rows=[];
  for(const row of prior.rows){
    if(!Array.isArray(row)||row.length!==2||!members.has(row[0])||seen.has(row[0])||
        !Number.isInteger(row[1])||row[1]<0||row[1]>3)return empty();
    seen.add(row[0]);rows.push(row.slice());
  }
  if(!eligible.some(w=>!seen.has(w.id)))return empty();
  return {scope,day:prior.day,pop:prior.pop.slice(),rows};
}
function estimatePlace27(survey){
  const c=CONFIG.placement27,n=survey.rows.length,groups=survey.pop.map(size=>({size,pass:0,n:0}));
  for(const [id,mask] of survey.rows){
    const w=byId.get(id),g=w&&groups[placeStratum27(w)];
    if(!g)continue;
    g.n++;if(mask===3)g.pass++;
  }
  const total=groups.reduce((v,g)=>v+g.size,0),pass=groups.reduce((v,g)=>v+g.pass,0);
  const base={n,total,pass};
  if(n===total)return {...base,text:'已抽完 '+fmt(n)+' 词 · 双向认出 '+fmt(pass)+' 词'};
  if(total<c.minSample)return {...base,text:'累计抽测 '+n+' / '+total+' 词 · 双向认出 '+pass+' 词'};
  if(n<c.minSample||groups.some(g=>g.n<Math.min(c.minBand,g.size))){
    return {...base,text:'已抽 '+n+' 词 · 满 '+c.minSample+' 词且各组足够后估算'};
  }
  // 这只是未学池的粗略辨认量，不声称是正式考试成绩，也不替未测的词发掌握证书。
  const raw=groups.reduce((v,g)=>v+(g.n?g.size*g.pass/g.n:0),0);
  const rounding=total>=1000?100:total>=100?10:1;
  const estimate=clamp(Math.round(raw/rounding)*rounding,pass,total-(n-pass));
  const text='抽测 '+n+' 词 · 起始未学池约能认出 '+fmt(estimate)+' / '+fmt(total);
  return {...base,estimate,text};
}
function samplePlace27(list){
  // 主线按选中的章节分层，其他词库按拼写长度分层。轮流抽样，余量由未抽完的层补齐。
  const groups=new Map();
  for(const w of list){
    if(!untouchedPlace27(w))continue;
    const k=placeStratum27(w);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(w);
  }
  const sample=[],bins=shuffle([...groups.values()]).map(shuffle);
  while(sample.length<CONFIG.books26.samples){
    const prior=sample.length;
    for(const group of bins){
      if(group.length)sample.push(group.pop());
      if(sample.length>=CONFIG.books26.samples)break;
    }
    if(sample.length===prior)break;
  }
  return shuffle(sample);
}
function placement20(){
  if(guardGate24())return;
  const list=deck(),survey27=surveyPlace27(list),seen=new Set(survey27.rows.map(row=>row[0]));
  const cards=samplePlace27(list.filter(w=>!seen.has(w.id))).slice(0,CONFIG.placement27.maxSample-seen.size);
  if(!cards.length){
    if(sprint?.kind==='placement20')openHub('train');
    return notify('当前范围没有未学词，可去宝箱复习已学词');
  }
  // 第一轮和第二轮同序，让每个词两次出现之间都隔开其余样本。
  const scope27=new Set(list.filter(w=>!recallKey(w)&&!retired201(w)&&!cards.includes(w)).map(w=>w.id));
  run=null;
  sprint={kind:'placement20',round:1,cards,test:[...cards,...cards],scope27,survey27,marks27:cards.map(()=>0),
    spell27:[],promoted27:[],key27:placeDeck27(),name27:placeName27(),last:null};
  enter('QUIZ');
}
function nextPlace27(){
  mode.clock=Infinity;mode.wait=0;mode.chosen=null;mode.typed='';mode.alt20='';mode.spellNote241='';mode.edits20=0;
  const i=mode.index,s=sprint,n=s.cards.length;
  if(mode.phase27==='spell'){
    if(i>=s.spell27.length)return placeReport27();
    const w=s.spell27[i],form=spellForm(w);
    // 比宝箱少一重提示。单字母词不预填，其他只给首字母。
    const mask=form.length>1?form[0]+'_'.repeat(form.length-1):'_';
    mode.question={w,mask,correct:0,en:false};
    say('拼写确认，'+w.meaning+'，'+w.pos+'，'+spellCue241(mask,'')+'。'+clue20(w));
    return;
  }
  if(i>=s.test.length)return scorePlace27();
  mode.phase27='choose';
  const q=mode.question=question(s.test[i],i<n,'place27');
  say('入门测评第 '+(i+1)+' 题，'+q.prompt+'。'+q.labels.join('，')+'。也可以选不确定。');
}
function scorePlace27(){
  const s=sprint,n=s.cards.length,marks=s.marks27;
  s.spell27=s.cards.filter((w,i)=>marks[i]===3);
  const ids=s.spell27.map(w=>w.id),key=s.key27,prev=placePrevious27();
  const best=prev?.best27||{n:prev?.samples||0,hits:prev?.ids?.length||0};
  const entry={at:Date.now(),ids,samples:n,key27:key,deck26:save.settings.deck,
    meaning27:marks.filter(v=>v&1).length,english27:marks.filter(v=>v&2).length,confirmed27:[],
    best27:best.n&&best.hits*n>=ids.length*best.n?best:{n,hits:ids.length}};
  const old=save.placement20,byDeck27={...old?.byDeck27};
  const survey=s.survey27;
  for(const [i,w] of s.cards.entries())survey.rows.push([w.id,marks[i]]);
  entry.survey27=survey;s.estimate27=estimatePlace27(survey);
  if(old&&!old.byDeck27)byDeck27[old.deck26||'all']={at:old.at,ids:old.ids,samples:old.samples};
  byDeck27[key]=entry;
  save.placement20={...entry,byDeck27};persist([]);
  s.entry27=entry;mode.question=null;mode.wait=0;
  if(!ids.length)return placeReport27();
  mode.phase27='confirm';
  say('双向认出 '+ids.length+' / '+n+' 词。可继续拼写确认，也可只看报告。');
}
function startSpellPlace27(){
  if(mode.phase27!=='confirm')return;
  mode.phase27='spell';mode.index=0;nextPlace27();
}
function placeReport27(){
  mode.phase27='report';mode.wait=0;mode.question=null;
  say('入门测评完成。双向认出 '+sprint.spell27.length+' 词，'+sprint.promoted27.length+' 词进入次日验证。');
}
function promotePlace27(w){
  // 提交时再次检查身份和排期。只给 Lv2 的辨认证据，次日、七日和长期证据全部留给真实验证。
  if(sprint.key27!==placeDeck27()||w!==byId.get(w.id)||!untouchedPlace27(w))return false;
  const now=Date.now();
  w.neverShown=false;w.proof23=M23.hits;w.dirs23=3;w.last=now;
  // 只有独立拼写成功记一次词条作答。次日回忆按旧词处理，不把它算成新学。
  w.correct=1;w.firstDay=w.lastDay=dayNumber();
  stage23(w,2);dueIn23(w,now);
  sprint.promoted27.push(w.id);
  sprint.entry27.confirmed27.push(w.id);
  persist([w]);return true;
}
function answerPlace27(i){
  if(gameState!=='QUIZ'||mode.wait>0||!mode.question)return;
  const s=sprint,q=mode.question,n=s.cards.length;
  if(mode.phase27==='choose'){
    if(i===q.correct)s.marks27[mode.index%n]|=q.en?1:2;
    mode.chosen=i;mode.wait=CONFIG.placement27.pickHold;effect('tap');
    return;
  }
  if(mode.phase27!=='spell')return;
  const ok=i===q.correct&&fillSpell241(q.mask,mode.typed)===spellForm(q.w);
  mode.chosen=ok?0:-1;mode.wait=CONFIG.placement27.spellHold;
  mode.placed27=ok&&promotePlace27(q.w);
  effect(ok?'right':i===-1&&!mode.typed?'tap':'wrong');
  say(q.w.word+'，'+q.w.meaning+'。'+(mode.placed27?'次日验证':'继续正常学习'));
}
function updatePlace27(dt){
  if(mode.wait<=0)return;
  mode.wait=Math.max(0,mode.wait-dt);
  if(mode.wait===0){mode.index++;nextPlace27()}
}
function pausePlace27(){
  veil();
  const w=Math.min(390,W-28),x=(W-w)/2,h=Math.min(278,H-22),y=(H-h)/2;
  round20(x,y,w,h,18,'#121b41','#5069a8',1.4);
  label('测评已暂停',W/2,y+h*.18,22,WHITE);
  label('已通过的拼写会保留，退出后从头抽测。',W/2,y+h*.35,14,DIM,'center',600,w-22);
  slim('resume','继续测评',x+20,y+h*.48,w-40,h*.18,resume,true);
  slim('main','退出测评',x+20,y+h*.72,w-40,h*.18,()=>openHub('train'));
}
function drawPlace27(){
  veil();
  const s=sprint,phase=mode.phase27,q=mode.question,n=s.cards.length;
  const spell=phase==='spell',compact=H<485,sz=compact?34:41;
  const width=Math.min(W-28,686),x=(W-width)/2,top=compact?8:clamp(H*.054,14,49);
  const header=top+sz/2,ink=spell?GOLD:CYAN;
  label(spell?'拼写确认':'入门测评',x,header,compact?16:20,WHITE,'left',820,width*.31);
  if(q){
    const total=spell?s.spell27.length:s.test.length;
    label((mode.index+1)+' / '+total,W/2,header,compact?15:19,ink);
    square('pause','暂停测评','pause',x+width-sz*.5,header,sz,pause);
    slim('exitPlace27','退出',x+width-sz-58,top,51,sz,()=>openHub('train'));
    rect(x,top+sz+7,width,3,'#2b3e71');
    rect(x,top+sz+7,width*(mode.index+(mode.wait>0?1:0))/total,3,ink);
  }else{
    label(s.name27,x+width,header,compact?15:18,CYAN,'right',730,width*.55);
  }
  const a=top+sz+14,h=Math.min(660,H-a-(compact?7:18)),y=a+(H-a-h)*.31;
  if(spell)return drawPlaceSpell27(x,width,y,h);
  if(!q)return drawPlaceReport27(x,width,y,h);
  const tall=W<490&&h>373,rows=tall?4:2,gap=Math.min(13,h*.023);
  const bw=tall?width:(width-gap)/2,bh=(h*.48-(rows-1)*gap)/rows;
  label(s.name27+'  ·  '+n+' 词双向抽测  ·  不计分',W/2,y+h*.07,Math.min(16,h*.055),DIM,'center',650,width);
  label(q.prompt,W/2,y+h*.22,Math.min(46,h*.12),WHITE,'center',850,width-4);
  const held=mode.wait>0;
  q.labels.forEach((t,i)=>{
    const xx=x+(tall?0:i%2)*(bw+gap),yy=y+h*.34+(tall?i:Math.floor(i/2))*(bh+gap);
    const id='choice'+i,hot=mode.chosen===i||hover===id,r=Math.min(16,bh*.268,bw*.089),cx=xx+8+r;
    round20(xx,yy,bw,bh,Math.min(15,bh*.24),hot?'#233970':'#111f49',hot?CYAN:'#556ba1',1.4);
    circle(cx,yy+bh/2,r,hot?'#5fe4fe':'#273d76');
    label('ABCD'[i],cx,yy+bh/2,r*1.08,hot?'#0a173b':'#c8dcff');
    const left=cx+r+6;
    label(t,(left+xx+bw-9)/2,yy+bh/2,Math.min(22,bh*.4),WHITE,'center',710,xx+bw-9-left);
    area(id,'ABCD'[i]+'  '+t,xx,yy,bw,bh,()=>answerQuiz(i),held);
  });
  const bw2=Math.min(width,224),bh2=Math.min(48,h*.14);
  slim('passPlace27','不确定',W/2-bw2/2,y+h*.92-bh2/2,bw2,bh2,()=>answerQuiz(-1),held&&mode.chosen===-1,held);
}
function drawPlaceSpell27(x,width,y,h){
  const q=mode.question,w=q.w,show=mode.wait>0;
  const kh=Math.min(69,h*.134),kw=Math.min(65,(W-6)/10),start=y+h-4*kh;
  const card=start-y;
  label(show?w.word:w.meaning,W/2,y+card*.17,Math.min(34,card*.22),show?(mode.placed27?GOOD:GOLD):WHITE,'center',840,width);
  if(show){
    label(w.meaning,W/2,y+card*.48,Math.min(23,card*.171),WHITE,'center',770,width);
    label(mode.placed27?'已安排次日验证':'保留正常学习路线',W/2,y+card*.78,Math.min(17,card*.14),DIM);
  }else{
    drawSpellCells241(q.mask,mode.typed,W/2,y+card*.51,width,48,Math.min(56,card*.22));
    const cue=mode.spellNote241||(mode.alt20?'也符合释义，请换个词试试':clue20(w)||spellCue241(q.mask,mode.typed));
    label(w.pos+'  ·  '+cue,W/2,y+card*.84,Math.min(16,card*.13),mode.spellNote241?GOLD:DIM,'center',650,width);
  }
  ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].forEach((row,j)=>[...row].forEach((ch,i)=>{
    const xx=(W-row.length*kw)/2+i*kw;
    slim('spell'+ch,ch,xx+1,start+j*kh,kw-2,kh-3,()=>spellingKey(ch),false,show);
  }));
  const bw=Math.min(166,width/3);
  ['Backspace','pass','Enter'].forEach((id,i)=>{
    const off=show||i===0&&!mode.typed||i===2&&mode.typed.length!==blankCount241(q.mask);
    slim('spell'+id,['退格','跳过','提交'][i],W/2+(i-1.5)*bw+2,start+3*kh,bw-4,kh-2,()=>i===1?answerQuiz(-1):spellingKey(id),i===2,off);
  });
}
function drawPlaceReport27(x,width,y,h){
  const s=sprint,p=s.entry27,n=p.samples,ok=p.ids.length,canSpell=mode.phase27==='confirm';
  const small=H<490,a=Math.min(17,h*.055),r=Math.min(20,h*.065),best=p.best27;
  label('双向认出  '+ok+' / '+n+' 词',W/2,y+h*.084,Math.min(32,h*.089),WHITE,'center',850,width);
  label('仅代表这组样本  ·  本库最佳 '+best.hits+' / '+best.n,W/2,y+h*.173,a,DIM,'center',650,width);
  const byLen=[[0,0],[0,0],[0,0]],c=CONFIG.placement27;
  s.cards.forEach((w,i)=>{const b=byLen[placeBand27(w)];b[1]++;if(s.marks27[i]===3)b[0]++});
  const names=['≤ '+c.short+' 个字母',c.short+1+'–'+c.medium+' 个字母','≥ '+(c.medium+1)+' 个字母'];
  const dx=width/3;
  byLen.forEach(([v,total],i)=>{
    const left=x+i*dx+3,bw=dx-6;
    round20(left,y+h*.24,bw,h*.205,10,'#142554','#49639b',1.25);
    label(names[i],left+bw/2,y+h*.296,a,DIM,'center',650,bw-5);
    label(total?v+' / '+total:'未抽到',left+bw/2,y+h*.383,r,total?CYAN:DIM,'center',790,bw-5);
  });
  label('认出词义 '+p.meaning27+' / '+n+'   ·   认出英文 '+p.english27+' / '+n,W/2,y+h*.497,r,WHITE,'center',700,width);
  label(s.estimate27.text,W/2,y+h*.576,a,CYAN,'center',680,width);
  const next=canSpell?'继续拼写，确认这 '+ok+' 个词':s.promoted27.length?'已安排 '+s.promoted27.length+' 个词进入 Lv2 次日验证':'本轮没有新词进入次日验证';
  const desc=canSpell?'拼对可跳过初学，仍需通过次日和七日验证。':s.promoted27.length?'其余词照常学习，七日验证通过才算掌握。':
    p.meaning27<p.english27?'先练认义，把英文和例句联系起来。':p.meaning27>p.english27?'先练回想，试着看中文说出英文。':'按当前路线学习，遇到熟词可加速通过。';
  label(next,W/2,y+h*.669,r,GOLD,'center',780,width);
  label(desc,W/2,y+h*.761,a,DIM,'center',640,width);
  const gap=small?8:12,bw=(width-gap)/2,bh=Math.min(52,h*.15),by=y+h*.902-bh/2;
  slim('placeLater27',canSpell?'暂不拼写':'再测一组',x,by,bw,bh,canSpell?placeReport27:placement20);
  slim('placeNext27',canSpell?'开始拼写':'返回学习中心',x+bw+gap,by,bw,bh,canSpell?startSpellPlace27:()=>openHub('train'),true);
}

function noteGrade20(q,solo){
  if(!solo||(!q.intent20&&!q.boosted201))return;
  const delay=q.pickedAt||q.elapsed;
  if(!q.changes&&delay>0&&delay<=CONFIG.quest20.great){
    q.rank20=delay<=CONFIG.quest20.perfect?'PERFECT':'GREAT';
    q.extra20=q.rank20==='PERFECT'?CONFIG.quest20.perfectBonus:CONFIG.quest20.greatBonus;
    if(q.rank20==='PERFECT')mode.surge20=CONFIG.quest20.surge;
  }
}
function sizeForStars20(){
  const r=run;
  if(!r.stage)return [0,0];
  const need=r.needs20;
  let hits=0,total=0;
  for(const id of need){
    if(r.solo20.has(id))hits++;
    else if(retired201(byId.get(id)))continue;
    total++;
  }
  return [hits,total];
}
function bossPrompt20(q){
  if(!run.stage?.boss||!q.en)return;
  const chapter=route();
  if(chapter!==2&&chapter!==3&&!(chapter===6&&run.count%3===0))return;
  const s=save.settings;
  if(!audio||!s.sound||!s.voice||audioError||!eligibleClip(wordClipId(q.w)))return;
  q.hear20=true;q.en=true;q.earStart20=q.elapsed;
  cheerWord(q.w);
}
function hearAgain20(q){
  if(q.resolved||q.shown20)return;
  if(!q.hear20||q.replay20){q.shown20=true;q.hear20=false;q.aided=true;return}
  q.replay20=true;cheerWord(q.w);
}
// 浮动字牌由墙脚的投影坐标决定。读取距离变短时与玻璃面板合拢，整行只绘制一份文本。
function plaque20(q,i,panel,edge,selected,opacity,style,labels){
  if(q.resolved&&q.chosen===q.correct||q.hidden.includes(i)&&!q.resolved)return false;
  const gap=clamp(W*.009,3,10),spacing=panel.scale*(R.centers[1]-R.centers[0]);
  const approach=clamp(1-q.z/q.lead,0,1);
  const desired=Math.min((W-16)/4,Math.max(88+approach*26,W*(.109+.049*approach)),196);
  // 墙从远端就有可读的面板。底部始终由真实的世界坐标支撑，随纵深逐渐放大。
  if(spacing>=desired)return false;
  const scale=desired/spacing,dx=(i-1.5)*(desired-spacing);
  let cx=panel.cx+dx;
  const center=cx-(i-1.5)*desired;
  cx+=clamp(center,2*desired+5,W-2*desired-5)-center;
  const w=desired-gap,h=clamp(desired*.45,43,71);
  const u=clamp((scale-1)/.38,0,1),bh=mix(panel.h,h,u),bw=mix(panel.w,w,u);
  const minTop=missionY20()+23;
  const bottom=H<660&&W<550?Math.min(panel.bottom,H-(touchDevice?121:92)):panel.bottom;
  const yy=Math.max(bottom-bh*.5-u*Math.min(9,panel.h*.26),minTop+bh*.5),y=yy-bh*.5;
  const xf=mix(panel.cx,cx,u),left=xf-bw*.5;
  const bad=q.resolved&&q.chosen===i&&!selected;
  if(!q.resolved)area('wall'+i,'选择 '+q.labels[i],left,y,bw,bh,()=>aimWall(i));
  if(q.resolved&&i!==q.correct&&!bad)opacity*=.37;
  labels.push(()=>{
    g.save();g.globalAlpha=opacity;
    if(bad&&save.settings.shake)g.translate(Math.sin(q.age*61)*4,0);
    if(u>.04&&panel.bottom>yy+bh*.33){
      const p=panel.cx,v=panel.bottom;
      poly([p-panel.w*.48,v,p+panel.w*.48,v,xf+bw*.48,yy+bh*.36,xf-bw*.48,yy+bh*.36],col(edge,.18));
      line([p-panel.w*.46,v,xf-bw*.45,yy+bh*.4],col(edge,.62),1.4);
      line([p+panel.w*.46,v,xf+bw*.45,yy+bh*.4],col(edge,.62),1.4);
      circle(panel.cx,panel.bottom,2.25,edge);
    }
    round20(left,y+3,bw,bh,11,'#0a1537');
    round20(left,y,bw,bh,11,bad?'#83243f':q.resolved&&i===q.correct?'#075946':vert(y,bh,selected?'#744434':'#244779',selected?'#422033':'#111b43'),edge,selected?2.7:1.55);
    round20(left+4,y+3,bw-8,bh*.33,9,'#d8f4ff0d');
    round20(left+bw*.24,y+bh-3,bw*.52,3,1.5,selected?GOLD:col(edge,.73));
    for(const side of [-1,1]){
      const lx=xf+side*(bw*.5-3);
      line([lx,yy-bh*.12,lx,yy+bh*.12],col(edge,.68),1.7);
    }
    if(q.resolved&&i===q.correct){
      round20(left+3,y+3,bw-6,bh-6,9,null,GOOD,2);
      if(q.chosen>=0){circle(xf,y-4,9,GOOD);icon('check',xf,y-4,14,'#182747')}
    }
    if(selected)poly([xf-6,y-7,xf+6,y-7,xf,y-1],GOLD);
    const text=q.labels[i],han=/[\u4e00-\u9fff]/.test(text);
    const fs=Math.min(26,bh*.405,bw/(han?3.9:4.6));
    font(fs,780,han?FONT:NUM);
    const wrap=han&&text.length>4&&g.measureText(text).width>bw-10;
    if(wrap){
      const n=Math.ceil(text.length/2);
      label(text.slice(0,n),xf,yy-bh*.19,fs*.87,WHITE,'center',780,bw-9);
      label(text.slice(n),xf,yy+bh*.19,fs*.87,WHITE,'center',780,bw-9);
    }else{
      const size=Math.max(Math.min(fs,14),Math.min(fs,fs*(bw-10)/Math.max(1,g.measureText(text).width)));
      font(size,780,han?FONT:NUM);g.textAlign='center';g.textBaseline='middle';g.fillStyle=selected?GOLD:WHITE;
      g.fillText(text,xf,yy,bw-9);
    }
    g.restore();
  });
  return true;
}
function bossScene20(){
  if(!run.stage?.boss||typeof drawBoss20!=='function')return;
  const q=walls[0],life=run.armor,full=run.shieldMax14||1,hit=q?.boss20?Math.max(0,1-q.age/.58):0;
  const portrait=W<950&&H>=520,small=W<550;
  const size=portrait?Math.min(W*.135,H*.113):Math.min(H*.21,W*.164,224);
  const x=portrait?W*.079:W*.214,y=portrait?missionY20()+size*.06:Math.max(H*.218,98);
  
  g.save();
  const ink=CONFIG.guardians20[route()][1];
  haze(x,y,size*.71,col(ink,.29));
  drawBoss20(route()+1,x,y,size,hit,life===0);
  if(life)for(let i=0;i<full;i++){
    const a=Math.PI*.23+i*1.54*Math.PI/full,b=a+1.43*Math.PI/full;
    g.beginPath();g.arc(x,y,size*.513,a,b);g.strokeStyle=i<life?ink:'#2a3461';g.lineWidth=3;g.stroke();
  }
  if(hit){
    g.globalAlpha=hit;const r=size*(.36+(1-hit)*.46);
    circle(x,y,r,null,life?ink:GOLD,2.5);
    if(!life)for(let j=0;j<14;j++)starPin(x+Math.cos(j*2.4)*r,y+Math.sin(j*2.4)*r,size*.045,GOLD);
  }
  g.restore();
}

// ===== V20 七章守门精灵。坐标原点在精灵中心，单独旋转各支点，路径缓存只存固定轮廓。 =====
function drawBoss20(chapter,x,y,size,hit=0,broken=false){
  if(!(size>0))return;
  const id=clamp(Math.floor(chapter)||1,1,7),t=time+id*.29,u=size/208;
  const pulse=Math.sin(t*3.9),wave=Math.sin(t*2.87),attack=clamp(Number(hit)||0,0,1);
  const ink='#121741',white='#fff',gold='#ffca3c',aqua='#6af9ff';
  const side=candyMirrors20;
  const edge=(d,c,w=4)=>shape(d,c,ink,w);
  const redGold=()=>vert(-36,68,'#fffabe','#ffd346','#ff922a','#bd4948');
  // 眼神以眉线、眼睛、反光三层绘制。受击时闭眼，护盾破开后变笑眼。
  function eyes(dx,dy,w,h,c,style=0){
    side(sign=>{
      g.translate(dx,dy);g.scale(w/10,h/12);
      if(attack>.46||broken){
        const d=broken?'M-10 2 Q0 -13 10 2':'M8 -7 L-9 0 L8 7';
        shape(d,null,ink,8);shape(d,null,c,4);return;
      }
      if(style)g.rotate(-.26);
      ellipse(0,0,12,15,ink);
      ellipse(0,-.3,9,12,vert(-13,25,white,c,c));
      ellipse(-1,-1,5,8.5,ink);
      circle(-2*sign,-5,3.6,white);
      if(style)shape('M-12 -9 Q-4 -10 11 -15',null,ink,4);
    });
  }
  function jewel(cx,cy,scale,c,c2){
    g.save();g.translate(cx,cy);g.scale(scale,scale);
    poly([0,-16,12,0,0,16,-12,0],c,ink,3);
    poly([0,-13,0,1,-10,0],white);poly([10,0,-.4,1,-.4,13],c2);
    g.restore();
  }
  g.save();g.translate(x,y+u*(wave*2.2+attack*1.8));
  g.scale(u*(1+attack*.048),u*(1-attack*.07));g.rotate(.027*wave-.043*attack);
  g.lineJoin='round';g.lineCap='round';

  if(id===1){
    // 机械巨鲸。弯曲胸鳍、头顶小水花、带栅格的机械下颌。
    side(()=>{
      g.save();g.translate(47,9);g.rotate(.15*wave);
      edge('M-7 6 Q11 -17 45 -5 Q59 1 47 9 Q27 33 0 24Z',vert(-11,38,'#8dfffc','#37adff','#3b4fb3'));
      shape('M7 19 Q28 19 48 4 Q22 30 7 19','#9bfff2');
      line([27,1,27,8,35,6],gold,4);g.restore();
      g.save();g.translate(0,-37);g.rotate(.065*pulse);
      edge('M-2 4 Q4 -29 26 -24 Q39 -20 30 -11 Q13 -20 4 3Z',aqua,3.1);
      circle(37,-13+wave*2,4.8,aqua,ink,2.6);g.restore();
    });
    edge('M-67 1 C-65 -36 -44 -43 -3 -44 C44 -45 65 -31 67 0 C71 34 45 56 0 56 C-44 56 -71 35 -67 1Z',pearly(-23,-36,90,['#8df5fb','#30abee','#275dc8','#292770']),4.7);
    shape('M-49 -22 Q-36 -35 -9 -36',null,'#d9ffff',4.5);
    edge('M-60 12 Q0 38 60 12 C57 60 -57 62 -60 12Z',vert(16,34,white,'#d0f1ff','#6e8bd2'),3);
    side(()=>{
      line([15,28,14,44],'#789dd5',3);line([33,25,30,40],'#789dd5',3);
      g.save();g.translate(61,1);g.scale(.67,1);
      circle(0,0,20.5,'#254392',ink,4);circle(0,0,14,aqua,ink,3);circle(0,0,6,ink);g.restore();
      ellipse(42,13,8,3.2,'#ff929f');
      for(let i=0;i<3;i++)circle(28+i*7,-22+i*2,3-i*.53,'#acfaff');
    });
    eyes(33,-3,8,10,'#86fffe');
    jewel(0,-19,.85,gold,'#ec6e39');
    shape('M-9 9 Q0 17 9 9',null,ink,3.1);
  }else if(id===2){
    // 冰晶巨兽。棱镜角、厚毛领和前爪。
    side(()=>{
      g.save();g.translate(45,-8);g.rotate(.056*wave);
      edge('M-23 -8 L-1 -43 L6 -57 L19 -37 L20 -19 L42 -34 L40 -14 L31 0 L51 -4 L36 18 L-6 20Z',vert(-56,70,white,'#70faff','#4276ff','#8033c7'));
      poly([5,-52,8,-19,16,-36],white);
      poly([36,-26,15,1,34,-9],'#e0ffff');
      line([32,7,43,0,30,1],aqua,2.8);g.restore();
    });
    edge('M0 -43 Q36 -45 51 -31 L48 -20 L68 -7 L60 0 L80 14 L65 19 L73 32 L49 34 L36 45 L15 43 L0 59 L-15 43 L-36 45 L-49 34 L-73 32 L-65 19 L-80 14 L-60 0 L-68 -7 L-48 -20 L-51 -31 Q-36 -45 0 -43Z',vert(-43,101,white,'#d1faff','#8cbdeb','#7277ca'));
    side(()=>{
      edge('M17 -29 Q54 -62 60 -43 Q65 -29 42 -14Z',white,3.2);
      shape('M36 -31 Q56 -50 56 -37 Q55 -29 44 -26Z','#c399ef');
      g.save();g.translate(54,34);g.rotate(.09*wave);
      edge('M-16 6 Q-19 -14 -3 -17 Q19 -19 22 4 Q24 22 1 19 Q-15 20 -16 6Z',vert(-14,36,white,'#cde9ff','#91a7ff'));
      line([-5,11,-4,17],'#6471af',2.6);line([7,11,9,17],'#6471af',2.6);g.restore();
    });
    edge('M-46 0 Q-41 -38 0 -35 Q38 -38 46 0 L52 14 Q39 34 0 37 Q-39 34 -52 14Z',vert(-34,73,'#ecfeff','#95f2ff','#52b8f3','#2d73ce'),3.4);
    side(()=>{shape('M35 1 L50 -8 L45 2 L35 6 M38 10 L48 8 L40 17Z','#3578c4')});
    ellipse(0,19,25.5,15,white);
    eyes(24,0,8.2,10.8,'#5ff9ff',1);
    edge('M-8 14 Q-9 10 0 10 Q17 10 0 18Z',ink,3);
    shape('M-11 21 Q-6 26 0 19 Q6 26 11 21',null,ink,2.8);
    jewel(0,-25,1.25,'#73f8ff','#5051fa');
  }else if(id===3){
    // 沙海守卫。日轮和环形耳饰，搪瓷面具上的青金石。
    circle(0,-11,51,'#fc7838',ink,4);
    circle(0,-11,42,redGold(),ink,3);
    side(()=>{
      g.save();g.translate(58,0);g.rotate(.11*pulse);
      for(let i=0;i<3;i++){
        g.save();g.translate(4-i*3,i*16-17);g.rotate(i*.38-.25);
        edge('M-19 10 L-19 -1 Q10 5 40 -10 L33 10 Q10 22 -19 10Z',i===1?'#29dccd':redGold(),3.6);
        line([4,8,23,7,30,3],i===1?white:'#fff199',3);g.restore();
      }
      g.restore();
      edge('M26 -26 L60 -57 L58 -10 L50 22 L68 47 L29 43 L14 22Z',vert(-50,100,gold,'#fb8e28','#be473e','#eb8736'));
      poly([41,-27,55,-46,49,-19],'#643456');
      for(let j=0;j<3;j++){const k=j*3;line([41+k,16+j*9,49+k,12+j*9],'#216397',4)}
    });
    edge('M-46 -9 L-32 -30 L0 -44 L32 -30 L46 -9 L37 26 L13 37 L0 55 L-13 37 L-37 26Z',redGold());
    edge('M-36 -10 L0 -23 L36 -10 L29 20 L0 35 L-29 20Z',vert(-15,56,'#3689a2','#12375f','#41265f'),3.2);
    side(()=>{
      circle(44,0,12.3,gold,ink,3.2);circle(44,0,6.4,'#1fcac2',ink,2.2);
      edge('M-1 -15 L43 -30 L35 -15 L0 -4Z',gold,3);
    });
    eyes(19,6,7.8,9,aqua,1);
    jewel(0,-24,1.12,'#44f3f4','#13969b');
    poly([-8,20,0,18,8,20,0,27],'#ffb341');
    glint7(23,-44,7,'#fff',.15);
  }else if(id===4){
    // 深海章鱼。四对触手与吸盘绕各自轴点摆动。
    side(sign=>{
      for(let j=0;j<4;j++){
        g.save();g.translate(12+8*j,13-j*4);
        g.rotate((1.48-j*.55)+.15*Math.sin(t*3.3+j+sign));
        const ribbon='M-4 0 C6 -2 26 11 34 -4 C38 -10 37 -16 46 -17 C58 -18 60 4 43 12 Q16 27 -6 18Z';
        edge(ribbon,vert(-17,42,'#ffdbff','#ff83c1','#ef4eac','#6c258f'),3.6);
        shape('M26 4 Q41 3 42 -11',null,'#ffdded',3.8);
        for(let k=0;k<3;k++)circle(20+9*k,13-k*2.7,2.8,'#ffe484',ink,1.2);
        g.restore();
      }
    });
    edge('M-55 -10 C-56 -49 -31 -58 0 -58 C40 -58 59 -38 55 -6 C52 26 26 37 0 36 Q-59 37 -55 -10Z',pearly(-21,-44,79,['#ffc2ed','#ff6bcc','#db38ae','#8135b3']),4.6);
    side(()=>{
      ellipse(35,7,10,4.3,'#ffb9d5');
      circle(38,-29,4.3,'#ffb3dc');circle(45,-21,2.1,'#ffe2fa');
    });
    shape('M-29 -44 C-20 -50 -12 -50 -8 -48',null,white,4);
    eyes(24,-7,10.6,12.4,'#ffe16a');
    circle(0,11,11.6,'#ff99b4',ink,3.3);circle(0,12,6.1,'#732e73');
    starPin(0,-31,10,'#ffd445','#ffec99');
    glint7(12,-35,6,white,.3);
  }else if(id===5){
    // 风暴巨鹰。外翼和覆羽关节分离，喙下的羽领呈闪电状。
    side(()=>{
      g.save();g.translate(28,4);g.rotate(.16*wave);
      edge('M-7 -12 Q33 -22 69 -58 Q71 -32 61 -21 L73 -26 L52 1 L64 -1 Q48 23 18 21 L-10 26Z',vert(-51,78,white,'#b4ebff','#659fff','#453ca1'));
      shape('M-4 -5 L53 -34 L35 -12 L57 -19 L35 2 L43 2 L26 9 L-4 6Z',vert(-29,40,'#fdff9c','#ffd22e','#ff7d2e'),ink,3.4);
      poly([19,-13,45,-27,32,-16],white);
      g.restore();
    });
    edge('M-32 -3 L-42 28 L-20 25 L-28 48 L-3 38 L2 60 L17 41 L33 43 L26 22 L45 27 L31 -9Z',vert(0,59,'#31bef9','#3461ba','#362878'));
    shape('M2 16 L15 20 L6 27 L13 29 L-1 47 L-1 34 L-11 32Z',gold);
    edge('M-42 4 L-33 -12 L-42 -35 L-23 -34 L-34 -54 L-9 -45 L-3 -61 L10 -47 L28 -56 L27 -41 L42 -47 L34 -17 L44 4 L25 21 L0 29 L-25 21Z',vert(-55,84,white,white,'#b9f3ff','#59aef7'),4.4);
    side(()=>{
      edge('M4 -3 L39 -20 L45 -14 L35 6 L10 14Z','#17215a',2.1);
    });
    eyes(21,-1,7,8,gold,1);
    edge('M-12 6 L0 -3 L14 6 L2 25Z',redGold(),3.2);
    poly([0,1,-9,6,0,16],'#fff490');
    side(()=>{edge('M0 -6 L34 -32 L33 -22 L53 -29 L39 -11 L8 1Z',redGold(),2.8)});
    shape('M-15 -43 L4 -29 L10 -40 L18 -38 L4 -13Z','#3aa7ee');
  }else if(id===6){
    // 轨道巨舰。宽大的双翼、白色装甲与发光推进器。
    side(()=>{
      g.save();g.translate(48,-12);
      edge('M-22 11 L8 -43 L21 -45 L14 -12 L51 13 L53 30 L29 27 L16 37 L-22 25Z',vert(-43,79,white,'#bde8ff','#5c9cee','#393392'));
      shape('M11 -20 L16 -36 L10 -35 L-6 0 L34 16 L46 13Z','#ed405f');
      edge('M-11 -19 L8 -17 L26 3 L25 35 L-14 40Z',vert(-20,60,white,'#74ceff','#414dae'),3);
      circle(7,16,17,'#5063b4',ink,4);circle(7,16,11+wave,'#68eaff',ink,3);
      circle(7,16,6.5+pulse,white);
      line([38,18,48,22],aqua,2.3);
      g.restore();
    });
    edge('M-43 -2 L-24 -38 L-8 -53 L8 -53 L24 -38 L43 -2 L38 29 L10 54 L-10 54 L-38 29Z',vert(-51,103,white,'#cdecfc','#9eb4e0','#42418e'));
    edge('M-37 0 Q-32 -25 0 -26 Q32 -25 37 0 L19 19 L-19 19Z',vert(-27,47,'#6abaff','#1c3977','#0e1441'),3.5);
    shape('M-26 -9 Q-16 -21 5 -19',null,'#96eaff',3.6);
    eyes(16,0,6,8,aqua);
    edge('M-12 16 L0 7 L12 16 L6 41 L0 50 L-6 41Z',vert(8,42,'#ff8871','#f43761','#a92c67'),2.7);
    poly([-20,-32,-6,-48,6,-48,20,-32,0,-38],'#f33d64');
    side(()=>{line([18,24,28,14],'#38487d',3.1);line([21,30,31,20],'#38487d',3.1)});
    glint7(9,-42,6,white,.15);
  }else{
    // 遗忘之影。漂浮的鬼火、弧翼、星蚀王冠和一只会眨动的眼睛。
    side(sign=>{
      g.save();g.translate(31,0);g.rotate(.11*wave);
      edge('M-13 6 Q33 -14 61 -51 Q58 -26 47 -15 L67 -23 Q65 -2 51 5 L64 7 Q58 26 31 24 L36 39 Q5 34 0 23Z',vert(-45,87,'#fb68fa','#9b3adc','#462874','#141642'));
      shape('M3 12 Q39 3 54 -34 Q47 -10 32 1 L48 -3 L23 16Z','#ff73ec');
      shape('M28 20 Q55 13 55 6 Q47 20 28 20','#7a45df');g.restore();
      g.save();g.translate(69,35+7*Math.sin(t*3+sign));
      edge('M-10 6 Q-16 -2 -5 -18 Q-6 -9 5 -10 L10 -16 Q16 -6 9 6 Q1 16 -10 6Z','#9556ff',2.8);
      circle(0,3,4.7,'#ffd3ff');g.restore();
    });
    edge('M-41 -24 L-43 -53 L-21 -40 L0 -63 L21 -40 L43 -53 L41 -24 L54 -7 L39 16 L48 36 L31 36 L25 53 L10 42 L0 60 L-10 42 L-25 53 L-31 36 L-48 36 L-39 16 L-54 -7Z',vert(-60,120,'#ffbfed','#7f43f2','#5831a7','#211c58','#bc36d8'),4.4);
    edge('M-41 -5 L-28 -21 L0 -14 L28 -21 L41 -5 L30 16 L0 35 L-30 16Z','#18133e',2.4);
    side(()=>{shape('M4 -25 L36 -44 L30 -26Z',gold);circle(28,15,2.8,'#ff72ed')});
    jewel(0,-36,1.14,'#ffacf4','#e543de');
    g.save();g.scale(1,broken?.18:1-.82*attack);
    edge('M-31 0 Q0 -30 31 0 Q0 37 -31 0Z',white,3.6);
    circle(0,1,14,vert(-15,30,'#fb8dff','#d834c5','#7755ff'),ink,2);
    ellipse(0,0,6.7,12,ink);circle(-4,-5,4,white);g.restore();
    glint7(0,38,9,'#e7beff',.1);
  }
  g.restore();
}

// 企鹅星空家园。建筑按历史最高掌握数保留，主线、无尽、每日记录共用同一玩家的家园。
function openIsland20(){
  enter('MENU');mode.home20=true;mode.active20=-1;
  const n=save.home20.peak,previous=save.settings.lastHome20||0;
  const news=CONFIG.islands20.filter(([need])=>need>previous&&need<=n);
  if(news.length){mode.build20=time+2.8;mode.active20=CONFIG.islands20.indexOf(news.at(-1))}
  save.settings.lastHome20=n;persist([]);effect(news.length?'build':'home');
}
function floe20(){
  g.save();g.lineJoin='round';g.lineCap='round';
  const ink='#23448c';
  ellipse(0,129,265,25,'#0d195669');
  for(let j=0;j<5;j++)ellipse(0,129+j*4,211-j*21,16,'#1a42a12a');
  shape('M-312 -9 Q-311 48 -258 77 L-186 90 L-140 132 L-95 125 L-39 158 L21 135 L68 144 L139 102 L182 109 L226 80 Q300 74 315 -8Z',vert(-13,174,'#64bcff','#3672d5','#393e9d'),ink,3);
  shape('M-308 -3 L-259 77 L-180 90 L-233 32 L-137 80 L-140 132 L-95 125 L-53 66 L-39 158 L21 135 L62 70 L68 144 L105 66 L185 56 L182 109 L226 80 L239 37 L276 62 L305 20Z','#1ce4fd57');
  shape('M-224 42 L-172 105 L-145 119 L-171 47 L-72 75 L-88 127 L-36 79 L-26 138 L-4 125 L42 69 L96 114 L137 102 L181 53 L224 68 L238 20Z','#b6ffff54');
  shape('M-313 -8 C-315 -53 -168 -98 -69 -91 C45 -115 176 -90 207 -65 C304 -55 359 7 281 37 Q239 71 137 68 Q85 91 21 84 Q-39 98 -107 76 Q-189 74 -210 52 Q-300 44 -313 -8Z',vert(-83,164,'#7ab8ed','#d1f6ff','#73e5fc'),'#d9feff',6);
  shape('M-309 -15 C-283 -84 -76 -93 0 -87 C130 -101 267 -64 292 -30 Q338 20 227 46 Q178 61 102 54 Q43 79 -87 55 Q-191 57 -229 32 Q-317 18 -309 -15Z',vert(-87,142,'#d9efff','#edffff','#9cdcff'));
  shape('M-225 -4 Q-116 -59 -56 -27 Q6 -49 94 -17 Q163 -63 243 -21 Q227 34 124 16 Q53 5 14 45 L-28 48 Q-54 10 -121 22 Q-186 14 -225 -4Z','#70a8e148');
  shape('M-255 -12 Q-167 -40 -125 0 Q-93 21 -28 28 Q51 35 93 10 T192 -17',null,'#8cbcff',22);
  shape('M-255 -12 Q-167 -40 -125 0 Q-93 21 -28 28 Q51 35 93 10 T192 -17',null,'#e7fbff',16);
  for(let i=0;i<12;i++){
    const v=i*2.27,x=252*Math.cos(v),y=-15+51*Math.sin(v);
    g.save();g.translate(x,y);g.scale(.59,.59);
    ellipse(0,0,21,6,'#6d8cd688');
    for(let j=0;j<3;j++){
      const b=22-4*j,t=1-j*14;
      poly([-b,t,0,t-43,b,t],['#3a7baf','#47baa8','#73e6c0'][j],ink,2.4);
      poly([-b*.89,t-6,0,t-43,b*.87,t-6,4,t-16,-4,t-9,-7,t-14],'#f5fdff');
    }
    g.restore();
  }
  g.restore();
}
function cottage20(x,y,k,tint,library=false){
  g.save();g.translate(x,y);g.scale(k,k);g.lineJoin='round';
  const ink='#303864';
  ellipse(2,2,62,10,'#536bb94d');
  round20(-46,-56,92,57,7,vert(-53,54,'#f68956','#ffcf87'),ink,3);
  shape('M-46 -5L-46 -49L0 -90L41 -48L41 -5Z','#ffe4bc',ink,2.5);
  shape('M-60 -49 L-5 -100 L49 -90 L69 -45 L48 -39 L0 -79 L-51 -37Z',tint,ink,3);
  shape('M-60 -49L-5 -100L49 -90L57 -72L0 -90L-48 -45Z','#f5fdff',ink,2.5);
  round20(-11,-34,22,35,9,'#94557d',ink,2.5);circle(5,-16,2.2,GOLD);
  for(let j of [-1,1]){
    round20(j*27-8,-39,16,21,5,'#fff079',ink,2.5);line([j*27,-38,j*27,-19],'#c5726b',1.5);
    line([j*27-7,-29,j*27+7,-29],'#cc7a71',1.6);haze(j*27,-29,23,'#ffdc6966');
  }
  circle(0,-56,11,ink);if(library)icon('book',0,-56,15,WHITE);else starPin(0,-56,8,GOLD);
  for(let i=0;i<3;i++){
    const t=(time*.37+i/3)%1;
    circle(35+15*Math.sin(t*3),-89-49*t,3+t*10,col('#ffffff',.6*(1-t)));
  }
  g.restore();
}
function rocketPort20(x,y,k){
  g.save();g.translate(x,y);g.scale(k,k);const ink='#243775';
  ellipse(0,0,40,10,'#6591d9');
  round20(-34,-11,68,12,6,'#8c7cff',ink,2);
  for(let i of [-1,1])poly([i*14,-53,i*32,-22,i*32,-8,i*11,-18],'#ed498a',ink,2);
  shape('M-14 -12 Q-27 -75 0 -103 Q27 -75 14 -12Z',vert(-98,86,'#d0ffff','#fff9ed','#8fbeff'),ink,3);
  shape('M-15 -78 Q-12 -93 0 -103 Q11 -94 15 -78Z','#ff6872',ink,3);
  circle(0,-57,11,'#467ce9',ink,3);circle(-3,-60,4,'#c2f5fc');g.restore();
}
function homeLand20(n){
  floe20();
  const ink='#293974';
  if(n>=1000){for(let i=0;i<3;i++)cottage20(37+i*42,-60-i%2*11,.41,['#ff6180','#69aef5','#fead68'][i])}
  if(n>=500){
    g.save();g.translate(-55,-50);
    round20(-30,-46,60,56,8,'#99a9ed',ink,2.5);
    circle(0,-45,32,'#ffd461',ink,3);
    shape('M-34 -43 Q-34 -92 0 -84 Q36 -85 34 -43Z','#6f80e7',ink,3);
    line([-7,-52,-9,-74,-32,-104],'#414572',15);line([-7,-52,-9,-74,-32,-104],'#87eaff',9);
    ellipse(-32,-103,11,7,'#ff8e92');circle(0,-21,7,GOLD,ink,2);g.restore();
  }
  if(n>=3000)rocketPort20(238,-23,.79);
  if(n>=5000)rocketPort20(-247,-21,.72);
  if(n>=10){
    g.save();g.translate(-190,-14);ellipse(0,0,41,7,'#718fe5');
    poly([-24,0,-13,-113,13,-113,24,0],'#fff5d6',ink,3);
    poly([-17,-81,16,-68,18,-42,-19,-55],'#fa566b',ink,1.8);
    round20(-24,-143,48,33,6,'#ffcf65',ink,3);
    poly([-30,-142,0,-165,30,-142],'#f45676',ink,3);
    circle(0,-126,11,'#fffab5',ink,2);
    round20(-9,-26,18,26,6,'#65447c',ink,3);
    haze(0,-126,56,'#ffde7377');const l=130*Math.sin(time*.66);
    poly([0,-126,l,-165,l,-96],gradient(0,0,l,0,['#fff8b896','#fffeca00']));
    g.restore();
  }
  if(n>=50)cottage20(149,-1,.88,'#fc7087');
  if(n>=300)cottage20(-101,-7,.72,'#9c77ff',true);
  if(n>=100)heroRunner(CHARACTERS[0],96,8,.196,time+.5);
  if(n>=8000){cottage20(179,38,.42,'#6e98f6');cottage20(-180,24,.37,'#7cd7c8')}
  if(n>=10370){
    ellipse(0,-182,74,12,'#64f5ff44');circle(0,-182,36,vert(-217,70,'#b0fff3','#298cce','#5d44c9'),'#e0fbff',1.8);
    shape('M-30 -199L-21 -207L-7 -202L0 -192L-14 -185L-16 -170L-30 -177Z M6 -195L23 -204L32 -188L30 -175L20 -162L9 -175Z','#a9e888');
  }
  if(n>=2000){
    const z=time*.44;g.save();g.translate(252*Math.sin(z),-164+41*Math.cos(z));g.scale(Math.cos(z)>0?.7:-.7,.7);
    shape('M-31 -16L-15 -12L-6 -2L21 -4Q38 0 21 6L-19 6Z','#ffdb89',ink,3);
    poly([-7,-4,1,-28,10,-29,6,-4],'#ff776b',ink,2.8);circle(20,0,3,'#4682e9');g.restore();
  }
}
function island20(){
  const n=save.home20.peak,night=save.home20.night,levels=CONFIG.islands20;
  const index=levels.filter(([need])=>n>=need).length,small=W<600;
  const k=Math.min((W-13)/675,H/732,1.7),x=W*.5,y=H*.512+Math.sin(time*.98)*k*4;
  skyBackdrop20(night);
  const r=seedRandom(789);
  for(let i=0;i<64;i++){
    const t=(r()+time*.05)%1;circle(r()*W+Math.sin(time+i)*9,t*H,r()*2+.5,'#fffef589');
  }
  g.save();g.translate(x,y);g.scale(k,k);homeLand20(n);
  const h=mode.hug20>time?Math.sin((mode.hug20-time)*Math.PI)*17:0;
  heroRunner(CHARACTERS[0],6,-32-h,.494,time);
  if(h>0)for(let j=0;j<4;j++)icon('heart',20+j*15,-104-h*1.45+8*Math.cos(j*7),15,'#fa6589');
  if(mode.build20>time)for(let j=0;j<20;j++)starPin(Math.sin(j*37)*255,68-((time*87+j*49)%245),4+3*Math.cos(j),GOLD);
  g.restore();
  if(mode.greeting22>time){
    const width=Math.min(W*.56,233),by=Math.max(H*.264,y-158*k);
    g.save();g.globalAlpha*=clamp((mode.greeting22-time)*4,0,1);
    round20(x-width/2,by-17,width,34,16,'#fffdf1','#72edfa',1.6);
    label('常常陪你，慢慢学！',x,by+1,16,'#2f2458','center',850,width-14);
    g.restore()
  }
  area('pet20','摸摸常常',x-69*k,y-118*k,142*k,178*k,()=>{
    save.home20.pet++;mode.hug20=time+1;mode.greeting22=time+CONFIG.sky22.hello;effect('pet');persist([]);
  });
  backButton();
  const top=H<500?25:45,b=Math.min(42,H*.08);
  label('常常的星空家园',W*.5,top,Math.min(29,H*.059),WHITE,'center',900,W*.43);
  const sw=Math.min(W*.20,100);
  slim('skySwitch20',night?'看晚霞':'看星空',W-sw-12,top-b/2,sw,b,()=>{save.home20.night=!night;persist([]);effect('tap')},true,false,GOLD);
  homeSkyButton253(x,top,b,n,index,levels);

  const w=Math.min(W-24,686),left=x-w/2,bh=Math.min(H*.234,162),base=H-bh-Math.min(34,H*.033);
  round20(left,base,w,bh,20,vert(base,bh,'#242e61f9','#121a41fa'),'#889bde',1.4);
  const here=mode.active20<0?Math.min(levels.length-1,index):mode.active20;
  const [need,name]=levels[here],on=n>=need;
  const cell=(w-22)/levels.length,cy=base+bh*.72;
  label((on?'已点亮  ':'下一站  ')+name,x,base+bh*.202,Math.min(21,bh*.19),on?GOLD:WHITE,'center',850,w-22);
  label(on?'掌握 '+fmt(need)+' 词时建成':'再掌握 '+fmt(need-n)+' 词即可点亮',x,base+bh*.415,Math.min(16,bh*.142),DIM,'center',630,w-20);
  line([left+11+cell*.5,cy,left+w-11-cell*.5,cy],'#495585',3);
  for(let i=0;i<levels.length;i++){
    const xx=left+11+cell*(i+.5),lit=i<index,j=i===here,rr=Math.min(cell*.384,bh*.142);
    circle(xx,cy,rr,lit?'#b96833':'#212a54',j?WHITE:lit?GOLD:'#566292',j?2:1);
    starPin(xx,cy,rr*.82,lit?GOLD:j?CYAN:'#59679a');
    area('build20_'+i,levels[i][1]+' · '+levels[i][0]+' 词',xx-cell*.5,cy-bh*.223,cell,bh*.45,()=>{mode.active20=i;effect(lit?'build':'tap')});
  }
}
// ==================== V25 点读与跟读 ====================
// 单词、异读和整句共用朗读通道与同一个有界解码缓存。切题或退出时取消未完成的解码回调。
const speech25=CONFIG.speech25;
const readings25=w=>w&&Object.hasOwn(heteronyms25,w.word)?heteronyms25[w.word]:null;
const senses25=w=>w&&glossary25[w.id]||[];
const lookup25=w=>w&&typeof w.id==='number'?w.id:bySpelling.get(w?.word?.toLowerCase());
const hasLocal25=()=>!!(chosenVoice&&localSpeech&&window.SpeechSynthesisUtterance);
function media25(id){
  if(typeof id==='number')return voicePack[id];
  if(typeof id!=='string')return;
  return id[0]==='e'?examplesPack25[+id.slice(1)]:variantPack25[id];
}
function exampleID25(w){
  const index=lookup25(w);
  // 自建词条的例句可能和内置版本不同，严禁读出另一句话。
  if(index&&WORDS[index-1]?.example===w.example&&examplesPack25[index])return 'e'+index;
  return null;
}
function exampleReady25(w){return !!w?.example&&(!!exampleID25(w)||hasLocal25())}
function wordReady25(w){return !!(eligibleClip(wordClipId(w),true)||readings25(w)?.[0]?.[4]||hasLocal25())}
function isReading25(w,which){
  return speaking?.word===w&&(which==='example'?speaking.kind25==='example':
    typeof which==='number'?speaking.reading25===which:!speaking.kind25||speaking.kind25==='word'||speaking.reading25===0);
}
function sayWord25(w){
  unlockAudio(true);
  if(isReading25(w,'word'))return stopWord();
  if(readings25(w))return pronounce25(w,0);
  if(!eligibleClip(wordClipId(w),true)&&hasLocal25())return lineAudio25(w,null,w.word,'word');
  cheerWord(w,true);
}
function pronounce25(w,i){
  const item=readings25(w)?.[i];if(!item)return;
  unlockAudio(true);
  if(isReading25(w,i))return stopWord();
  // 单独的同形异音词不能交给系统自动猜；按该义项的指定音素点读。
  lineAudio25(w,item[4],null,'variant',i);
}
// 仅初见卡自动串读。复习、查词和短文保持手动点读，手动播放不改声音偏好。
function readPreview29(q,part='word'){
  if(gameState!=='RUN'||!q?.study||!q.preview||q!==walls[0]||document.hidden)return;
  const s=save.settings,w=q.study;
  if(!audio||!mixer||!s.sound||!s.voice||audioError)return;
  const sentence=exampleID25(w);
  if(part==='word'){
    if(sentence&&s.narrator!=='human')clipFor(sentence);
    // 自建词无内置录音时，优先使用设备上已安装的英语声音。
    if(!wordClipId(w)&&s.narrator!=='human'&&hasLocal25())return lineAudio25(w,null,w.word,'word',null,q);
    return cheerWord(w,false,q);
  }
  // 例句音轨为合成语音，尊重「只播真人」与总静音设置。
  if(!w.example||s.narrator==='human'||(!sentence&&!hasLocal25()))return;
  lineAudio25(w,sentence,w.example,'example',null,q);
}
function leavePreview29(q){
  if(gameState!=='RUN'||q!==walls[0]||!q?.study)return;
  q.preview=0;q.hold20=false;
  stopWord();
  // 正常由 startLetters24 接力重读。没有可收集字母的自建词直接进入题墙。
  if(!q.letterRun?.active)cheerWord(q.study);
}
// 播放中再点同一个喇叭即可停止，包括正在解码的请求。
function sayExample25(w){
  if(!w?.example)return;
  unlockAudio(true);
  if(isReading25(w,'example'))return stopWord();
  lineAudio25(w,exampleID25(w),w.example,'example');
}
// 短文整篇点读。短文没有单独打包音轨时，使用设备本地英语语音合成。
// 通过 storyNo25 绑定阅读页，切换短文或再次点击都能可靠停止当前播放。
function isStoryReading25(a){return !!a&&speaking?.kind25==='story'&&speaking.storyNo25===a.no}
// 整篇短文允许直接使用系统默认英语引擎。部分安卓浏览器在 voiceschanged 之前
// 不会返回 chosenVoice，但 SpeechSynthesisUtterance 仍然可以正常调用默认声音。
function storyReady25(){return !!(localSpeech&&window.SpeechSynthesisUtterance)}
function sayStory25(a){
  const text=stories25[a?.no]?.[1];
  if(!text)return;
  unlockAudio(true);
  if(isStoryReading25(a))return stopWord();
  const w={id:'story_'+a.no,word:stories25[a.no][0],example:text,storyNo25:a.no};
  lineAudio25(w,null,text,'story');
}
function lineAudio25(w,id,text,kind,which=null,card29=null){
  stopWord();
  if(document.hidden)return;
  if(!audio||!mixer){notify('声音暂不可用');return}
  const delay=card29&&kind==='example'?R.previewGap:speech25.tapDelay;
  const job=speaking={word:w,kind25:kind,reading25:which,storyNo25:w.storyNo25??null,route:'study25',started:false,
    at:performance.now(),when:audio.currentTime+delay,volume:(save.settings.voice||A.voice)/100,
    manual:!card29,card29,limit25:speech25.decodeMs,repeated:true};
  updateMix();
  const fallback=()=>{
    if(speaking!==job)return;
    if(text&&(hasLocal25()||(kind==='story'&&storyReady25())))return lineDevice25(job,text);
    if(job.manual)notify(text?'本机没有可用的离线英语语音':'此设备无法解码这段读音');
    finishWord(job);
  };
  if(!id)return fallback();
  clipFor(id).then(item=>{
    if(speaking!==job||job.route!=='study25')return;
    if(!item)return fallback();
    try{
      const buffer=save.settings.voiceSlow?(item.slow??=stretchWord(item.buffer)):item.buffer;
      if(speaking!==job)return;
      job.limit25=(buffer.duration+delay)*1000+speech25.marginMs;
      startBuffer8(job,buffer);
    }catch{fallback()}
  });
}
// 无内置音轨的自定义例句和无法解码 Ogg 的设备，只允许使用本机离线英语语音。
function lineDevice25(job,text){
  if(speaking!==job)return;
  const fail=()=>{
    if(speaking!==job)return;
    if(job.manual)notify('本机离线英语语音暂不可用');
    finishWord(job);
  };
  try{
    const u=job.utterance=new SpeechSynthesisUtterance(text);
    if(chosenVoice)u.voice=chosenVoice;
    u.lang=chosenVoice?.lang||'en-US';u.volume=job.volume;
    u.rate=save.settings.voiceSlow?speech25.slow:speech25.normal;
    job.at=performance.now();job.route='local25';job.limit25=speech25.decodeMs;
    u.onstart=()=>{
      if(speaking!==job)return;
      job.started=true;job.at=performance.now();
      job.limit25=Math.max(8000,text.length*150/u.rate+speech25.marginMs);
    };
    u.onend=()=>{if(speaking===job)finishWord(job)};u.onerror=fail;
    localSpeech.speak(u);
  }catch{fail()}
}
// 喇叭与例句一起排版。图标比点按区域略小，方便在平板上操作。
function exampleButton25(w,id,cx,cy,size,paper=false){
  const playing=isReading25(w,'example'),off=!exampleReady25(w),hot=hover===id&&!off;
  const ink=off?(paper?'#849399':'#8494b8'):paper?'#006961':CYAN;
  const r=size*.425;
  circle(cx,cy,r,playing?ink:paper?(hot?'#b9ede3':'#def7ed'):col(ink,hot?.22:.1),col(ink,playing?1:.55),1.4);
  if(playing){
    const side=size*.28;
    round20(cx-side/2,cy-side/2,side,side,side*.19,paper?WHITE:'#132350');
  }else icon(off?'mute':'sound',cx,cy,size*.48,ink);
  const start=hitAreas.length;
  area(id,off?'暂无例句读音':playing?'停止朗读例句':'朗读例句 · '+w.word,cx-size/2,cy-size/2,size,size,()=>{
    if(id==='box23_example')return chestAction23('example');
    // 有倒计时的学习卡沿用手动听单词的暂停逻辑，确保能听完再继续。
    if(id==='previewExample25'){
      const q=walls[0];
      if(!q?.preview||(q.study||q.w)!==w)return;
      q.hold20=true;
    }
    if(id==='cardExample25'){
      if(!cardVisible()||sprint.cards[mode.index]!==w)return;
      if(!mode.reviewHeld)toggleCardTimer();
    }
    sayExample25(w);
  },off);
  if(hitAreas.length>start)hitAreas[start].example25=w.example;
}
// 预留按钮宽度之后再给例句断行，短句与按钮作为一组居中。
function exampleLine25(w,id,cx,cy,width,height,size,center=true){
  if(!w.example)return;
  const side=clamp(height,speech25.minTap,speech25.tap),gap=speech25.gap;
  const max=width-side-gap;
  font(size,600);
  const span=Math.min(max,Math.ceil(g.measureText(w.example).width)+2);
  const left=center?cx-(span+side+gap)/2:cx;
  exampleText(w,center?left+span/2:left,cy,span,size,center,height);
  exampleButton25(w,id,left+span+gap+side/2,cy,side);
}
// 保持勾选前后的按钮位置。听读或标熟后仍由玩家自己决定何时进入下一题。
function markButton256(x,y,w,h,on){
  const r=Math.min(19,h*.39),hot=hover==='box23_familiar',ink=on?'#8dffe2':'#eff6ff';
  const title=w>=157?'很熟悉，不再考':'很熟悉',size=Math.min(20,h*.43,(w-17)/(title.length+1.4));
  const unit=size*.94,cx=x+w*.5,cy=y+h*.51;
  round20(x,y+h*.065,w,h,r,'#101542','#10163c',2);
  round20(x,y,w,h,r,on?'#164e55':hot?'#3e5595':'#23346b',on?'#6ff0c7':'#84a8e5',1.5);
  const left=cx-(title.length*size+unit*1.4)/2;
  round20(left,cy-unit*.5,unit,unit,unit*.25,on?ink:'#152858',ink,1.4);
  if(on)icon('check',left+unit*.5,cy,unit,'#0d4953');
  label(title,cx+unit*.7,cy,size,ink,'center',820,w-unit*1.4-10);
  chestHit23('familiar',on?'已勾选很熟悉，不再出题':'很熟悉，不再出题',x,y,w,h,on);
}
function chestButtons25(b,x,y,width,height,go,mark){
  const w=b.q.w,compact=width<375&&go;
  const req=b.index+1===b.count?(b.wrongIds24?.length&&b.round24===1?'错词再测':'查看结果'):'下一词';
  const names=[['audio',isReading25(w,'word')?'停止':compact?'单词':'听单词',false,!wordReady25(w)]];
  if(mark)names.push(['familiar']);
  names.push(['next',compact&&mark&&req.length>3?(req==='查看结果'?'结果':'再测'):req,!go,false]);
  if(go)names.push(['adventure',width<470?'冒险':'继续冒险',true,false]);
  const gap=clamp(width*.018,5,11),rest=width-(names.length-1)*gap;
  const ratios=mark?(go?(compact?[.19,.32,.29,.20]:[.2,.29,.265,.245]):[.27,.35,.38]):(go?[.29,.36,.35]:[.4,.6]);
  let at=x;
  names.forEach(([action,title,hot,off],i)=>{
    const bw=rest*ratios[i];
    if(action==='familiar')markButton256(at,y,bw,height,!!b.result.manual);
    else chestCTA23(action,title,at,y,bw,height,hot,off);
    at+=bw+gap;
  });
}

// ==================== V25 常常的随身读本 ====================
// 查词与阅读只覆盖菜单和结算页，不新开一局。逐层返回时恢复列表的位置。
const pages25=()=>mode.pages25?.at(-1);
const lessons25=atlas14.list.filter(t=>t.kind==='lesson');
const readerStyle25=CONFIG.reader25, input25=document.getElementById('find25');
const paper25='#fffbf2',dark25='#192d4d',mid25='#475e7a',teal25='#006965',gold25='#ffda83';
const entry25=new Map(syllabus14.map((id,j)=>[id,Math.floor(j/CONFIG.map.batch)]));
const storyAt25=t=>Math.floor(t.begin/CONFIG.map.batch);
const group25=t=>atlas14.worlds[t.chapter].areas[t.region].levels.filter(s=>s.kind==='lesson');
const cardTitle25=w=>readings25(w)?.length?'多音词':senses25(w).length?'多义词':'';
function changePage25(p,replace=false){
  if(!['MENU','GAMEOVER'].includes(gameState)&&!(gameState==='QUIZ'&&mode.box23?.page==='done'))return;
  stopWord();toastLeft=0;swipe=null;hover='';
  const stack=mode.pages25??=[],from=pages25();
  if(from)from.position=scrollYGame;else mode.basePosition25=[scrollYGame,maxScroll];
  if(replace&&from)stack.pop();
  if(p)stack.push(p);else stack.pop();
  const to=pages25();
  if(to){scrollYGame=to.position||0;maxScroll=0}
  else{[scrollYGame,maxScroll]=mode.basePosition25;delete mode.basePosition25;delete mode.pages25}
  if(to?.kind!=='search'){input25.blur();input25.hidden=true}
  else{input25.hidden=false;input25.value=to.query;positionSearch25();if(p)input25.focus({preventScroll:true})}
  say(to?.kind==='word'?to.w.word+' '+to.w.meaning:to?.kind==='story'?stories25[to.no][0]+'. '+stories25[to.no][1]:to?.kind==='search'?'查词':to?.kind==='sky253'?'我的词汇星空':to?'选择短文':'返回');
}
function closePage25(){changePage25(null)}
// 只在主动点开释义时记录查阅，翻目录或浏览短文不批量改变复习排期。
function consult25(w){
  if(!w||w.lookup25||!byId.has(w.id))return;
  const prev=w.look20;expose20(w);
  if(prev!==w.look20&&w.recallAt)persist([w]);
}
function openWord25(w){
  if(!w||pages25()?.w===w)return;
  consult25(w);changePage25({kind:'word',w});
}
function openStory25(no,replace=false){
  if(!stories25[no]){notify('暂时没有这一节的短文');return}
  const stage=lessons25[no],targets=lessonWords14(stage);
  changePage25({kind:'story',no,stage,targets,show:save.settings.highlight25!==false,chosen:null,visited:new Set()},replace);
}
function openAreaStory25(section,init){
  const items=section.levels.filter(s=>s.kind==='lesson');
  const t=items.find(s=>s.i===init.i)||items.find(s=>!starsAt(s.i))||items.at(-1);
  openStory25(storyAt25(t));
}
function studyKeys25(e){
  const a=pages25();
  if(a.kind==='sky253')return skyKeys253(e,a);
  if(e.code==='Escape'){e.preventDefault();closePage25();return}
  if(e.target===input25){
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();const w=results25(a)[0];if(w)openWord25(w)}
    return;
  }
  if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.code)){
    e.preventDefault();let v=e.code.startsWith('Page')?Math.max(64,H*.54):56;
    if(e.code==='ArrowUp'||e.code==='PageUp')v=-v;
    scrollYGame=clamp(e.code==='Home'?0:e.code==='End'?maxScroll:scrollYGame+v,0,maxScroll);return;
  }
  if(e.repeat)return;
  if(a.kind==='story'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){
    e.preventDefault();const n=a.no+(e.code==='ArrowRight'?1:-1);
    if(n>=0&&n<stories25.length)openStory25(n,true);return;
  }
  if(a.kind==='word'&&e.code==='KeyE')return sayExample25(a.w);
  if(a.kind==='word'&&e.code==='KeyP')return sayWord25(a.w);
  if(a.kind==='story'&&e.code==='KeyP'&&a.chosen)readTarget25(a,a.chosen);
}
function displayPage25(){
  const a=pages25();if(a.kind==='sky253')return drawSky253(a);
  skyBackdrop20(true);rect(0,0,W,H,vert(0,H,'#0d19437d','#131942a1','#060f34ce'));
  if(a.kind==='story')storyPage25(a);
  else if(a.kind==='index')indexPage25(a);
  else if(a.kind==='word')wordPage25(a);
  else if(a.kind==='search')search25(a);
}
function pageRect25(limit=readerStyle25.page){
  const compact=H<490,small=W<565,w=Math.min(limit,W-(small?24:54)),x=(W-w)/2;
  const pad=clamp(w*.054,16,40),top=compact?53:clamp(H*.092,62,85);
  const bottom=H-(compact?9:clamp(H*.035,15,32));
  return {compact,small,w,x,pad,top,bottom};
}
function top25(d,title,extra='',fn=null,back=closePage25){
  const {x,w,top,compact,small}=d,h=compact?36:42,cy=top/2,r=extra?Math.min(w*.32,Math.max(76,extra.length*14+26)):0;
  square('readBack25','返回','back',x+h/2,cy,h,back);
  label(title,x+h+14,cy,small?18:23,WHITE,'left',820,w-r-h-24);
  if(extra)slim('readTop25',extra,x+w-r,cy-h*.45,r,h*.9,fn,true,false,gold25);
}
function paperFrame25(x,y,w,h){
  round20(x,y+5,w,h,21,'#111e45','#172444',1);
  round20(x,y+2,w,h,21,'#dfcfae','#ffe3aa',1.5);
  round20(x,y,w,h,21,paper25,'#fffffa',1.4);
}
function soundKey25(id,title,x,y,size,playing,action,off=false){
  const c=off?'#a1b4ba':playing?'#08746b':'#cbf1e8',fg=playing||off?'#fff':'#036964';
  round20(x,y,size,size,size*.36,hover===id?'#91e6d3':c,playing?'#009580':'#82cfbe',1.1);
  icon(playing?'pause':'sound',x+size*.50,y+size*.5,size*.54,hover===id?'#00625c':fg);
  area(id,playing?'停止播放':title,x,y,size,size,action,off);
}
function sizeText25(s,size,weight,face=FONT){
  font(size,weight,face);return g.measureText(s).width;
}
function ellip25(s,width,sz,weight=600){
  if(width<10)return '';
  if(sizeText25(s,sz,weight)<=width)return s;
  let lo=0,hi=s.length;
  while(lo<hi){let m=Math.ceil((lo+hi)/2);if(g.measureText(s.slice(0,m)+'…').width>width)hi=m-1;else lo=m}
  return s.slice(0,lo)+'…';
}
function textLines25(s,max,size,weight=600){
  const parts=s.match(/[a-zA-Z0-9À-ž'’\-]+|./gu)||[];font(size,weight);
  const out=[];let line='';
  for(let t of parts){
    if(line&&g.measureText(line+t).width>max&&!/^[，；、。,.?!）]$/.test(t)){out.push(line.trim());line=''}
    line+=t;
  }
  if(line.trim())out.push(line.trim());return out;
}
function shortGloss25(w){
  const parts=[w.pos+' '+w.meaning];
  for(const [p,items] of previewSenses29(w)){
    if(p===w.pos)parts[0]+='、'+items.join('、');
    else parts.push(p+' '+items.join('、'));
  }
  return parts.join('   ');
}
function wordBadge25(w,x,y,size=12){
  const title=cardTitle25(w);if(!title)return 0;
  const badge=readings25(w)?'#ffdb88':'#74e7dc',bw=3*size+12;
  round20(x,y-10,bw,21,7,col(badge,.125),col(badge,.55),1);
  label(title,x+bw/2,y+.3,size,badge,'center',750);return bw+7;
}
function chapterRow25(w,num,state,shade,x,y,width,row,small){
  const tx=small?39:59,sx=x+tx,bw=cardTitle25(w)?55:0,sy=y+row*.289,available=width-tx-(small?80:107)-bw;
  if(hover==='cl25_'+w.id)rect(x,y+2,width,row-4,'#4ac9fc14');
  label(String(num),x+5,y+row*.5,small?11:13,'#9aafd6','left',650,tx-10);
  label(w.word,sx,sy,small?17:19,WHITE,'left',800,available-4);
  const end=sx+Math.min(available-4,sizeText25(w.word,small?17:19,800))+9;
  if(bw)wordBadge25(w,end,sy,small?11:12);
  if(!small&&x+width-124-end-bw>126)label(w.phonetic,end+bw+4,sy,14,'#a7bce3','left',570,x+width-124-end-bw);
  label(state+'  ›',x+width-8,sy,small?12:14,shade,'right',710,small?72:94);
  const all=shortGloss25(w),fs=small?14:15;
  label(ellip25(all,width-tx-11,fs,600),sx,y+row*.71,fs,DIM,'left',600,width-tx-10);
  area('cl25_'+w.id,w.word+'，'+all+'，查看词卡',x,y,width,row,()=>openWord25(w));
}
function hubRow25(word,x,y,w,lineH,small,due,remaining){
  const title=cardTitle25(word),badge=title?55:0,fs=small?17:19;
  if(hover==='wh25_'+word.id)rect(x,y,w,lineH-2,'#6cbbff12');
  const limit=w*.68-badge;
  label(word.word,x+4,y+18,fs,WHITE,'left',800,limit-5);
  if(title)wordBadge25(word,x+11+Math.min(limit-5,sizeText25(word.word,fs,800)),y+18,small?11:12);
  label('Lv.'+word.lv23+' '+L.stages[word.lv23]+'  ›',x+w-5,y+18,small?13:15,known201(word)?GOLD:word.mastered?GOOD:CYAN,'right',760,w*.31);
  const sz=small?14:15;
  label(ellip25(shortGloss25(word),w-9,sz,640),x+4,y+44,sz,'#c7eff5','left',640,w-8);
  label(word.phonetic,x+4,y+68,14,DIM,'left',570,w*.63);
  label(word.manual253?'已标熟 · 不再考':sealed27(word)?'已毕业':due,x+w-5,y+68,14,word.manual253?CYAN:remaining<=0&&word.due?GOLD:DIM,'right',640,w*.34);
  const other=byId.get(word.confused);
  const s=other?'易混  '+other.word+' · '+other.meaning:
    '答对 '+word.correct+'    答错 '+word.wrong+'    遗忘 '+word.lapses23+(word.timed?'    平均 '+(word.ms/word.timed/1000).toFixed(1)+' 秒':'');
  label(s,x+4,y+90,13,other?GOLD:'#9fb3d6','left',580,w-8);
  ability20(word,x+4,y+114,w-8);
  area('wh25_'+word.id,word.word+'，'+shortGloss25(word)+'，查看词卡',x,y,w,lineH,()=>openWord25(word));
}
function openFind25(){changePage25({kind:'search',query:''})}
function positionSearch25(){
  const {top,x,w}=pageRect25(720);
  input25.style.cssText='top:'+(top+top29)+'px;left:'+(x+left29)+'px;width:'+w+'px;height:46px';
}
input25.addEventListener('input',()=>{
  const a=pages25();if(a?.kind!=='search')return;
  a.query=input25.value;scrollYGame=0;
});
input25.addEventListener('pointerdown',e=>e.stopPropagation());
// 补充查阅词只用于点读，不参加抽题，不计入掌握数。
const extraLookup25=Object.entries(heteronyms25).filter(([,r])=>typeof r[0][4]==='string').map(([word,rs])=>({
  id:'extra_'+word,word,phonetic:rs[0][0],pos:rs[0][1],meaning:rs[0][2],example:'',lookup25:true
}));
function results25(a){
  const q=a.query.trim().toLowerCase();
  if(a.prev===q)return a.items;
  a.prev=q;
  if(!q)return a.items=['lead','bank','read','minute','tear','wind','bow','record','present','right','bear','watch'].map(k=>byId.get(bySpelling.get(k))||extraLookup25.find(w=>w.word===k)).filter(Boolean);
  const rows=[[],[],[],[]],zh=/[\u3400-\u9fff]/.test(q);
  for(const w of [...vocab,...extraLookup25.filter(v=>!bySpelling.has(v.word))]){
    const key=w.word.toLowerCase();
    if(key===q||w.meaning===q)rows[0].push(w);
    else if(key.startsWith(q)||w.meaning.startsWith(q))rows[1].push(w);
    else if(key.includes(q)||w.meaning.includes(q))rows[2].push(w);
    else if(zh&&(senses25(w).some(([p,m])=>m.includes(q))||readings25(w)?.some(s=>s[2].includes(q))))rows[3].push(w);
  }
  return a.items=rows.flat();
}
function search25(a){
  const d=pageRect25(720),{top,bottom,x,w,small}=d;top25(d,'查词 · 全部词库');
  positionSearch25();
  const data=results25(a),t=top+91,h=Math.max(28,bottom-t),rh=small?74:68;
  label(a.query.trim()?data.length+' 条结果':'试试这些多音词和多义词',x+4,top+69,14,DIM,'left',680,w-10);
  if(!data.length)label('没有找到，试试单词的开头或中文关键词',W/2,t+27,16,WHITE,'center',620,w-14);
  scrollPanel(x,t,w,h,rh*data.length,base=>{
    const first=Math.floor(scrollYGame/rh);
    for(let j=first;j<Math.min(data.length,first+Math.ceil(h/rh)+1);j++){
      const word=data[j],y=base+j*rh,n=entry25.get(word.id);
      round20(x,y+2,w,rh-4,10,'#17284be6','#425888');
      const source=CONFIG.books26.short[examFor26(word)]||(word.lookup25?'拓展词':'自建');
      chapterRow25(word,j+1,n==null?source:lessons25[n].tag,CYAN,x+2,y,w-4,rh,small);
    }
  });
}

// 词条详情依照实际字宽排版。所有读法都有自己的音轨，英文搭配与中文释义放在同一行组里。
function wordPage25(a){
  const d=pageRect25(720),{x,w,top,bottom,small,compact,pad}=d,word=a.w,rs=readings25(word)||[];
  const no=entry25.get(word.id),fromStory=mode.pages25.slice(0,-1).some(t=>t.kind==='story');
  top25(d,'单词卡',no!=null&&!fromStory?'本节阅读':'',()=>openStory25(no));
  const tx=x+pad,tw=w-2*pad,sz=small?16:18,lh=sz*1.46;
  const head=compact?85:108,exsz=small?17:20;
  const side=speech25.tap,exampleW=tw-25-side-speech25.gap;
  const lines=textLines25(word.example,exampleW,exsz,550),body=[];
  let len=10;
  function slot(height,draw){body.push({top:len,height,draw});len+=height}
  function subtitle(title){slot(35,y=>label(title,tx,y+17,14,teal25,'left',800,tw))}
  const tags=Array.from(examSets26).filter(([,set])=>set.has(word.id)).map(([code])=>CONFIG.books26.short[code]);
  if(inToefl26(word))tags.unshift('托福');
  if(tags.length)slot(38,y=>label(tags.join('   ·   '),tx,y+16,15,teal25,'left',760,tw));
  if(word.lv23===5&&!word.manual253)slot(55,y=>{
    const done=sealed27(word);
    label(auditCaption27(word),tx,y+21,14,teal25,'left',750,tw-(done?102:0));
    if(done)paperButton25('reopen27','再练一次',tx+tw-94,y,94,42,()=>reopen27(word));
  });
  if(word.manual253)slot(55,y=>{
    label('手动标记 · 永久记忆',tx,y+21,14,teal25,'left',750,tw-102);
    paperButton25('restore253','恢复复习',tx+tw-94,y,94,42,()=>restore253(word));
  });
  if(rs.length){
    subtitle('读音与用法');
    rs.forEach(([ipa,pos,meaning,example],i)=>{
      const ih=small?41:43,bw=tw-ih-33,definition=textLines25(pos+'  '+meaning,bw,sz,660);
      const uses=textLines25(example,bw,sz-1,530),hh=42+definition.length*lh+uses.length*(lh-1);
      slot(hh+8,y=>{
        const active=isReading25(word,i);
        round20(tx,y,tw,hh,14,active?'#d7f5ed':'#edf4ee',active?'#45baa8':'#d1e0d8');
        label((i+1)+'  '+ipa,tx+13,y+20,small?17:19,teal25,'left',760,bw);
        let yy=y+45;
        for(const ln of definition){label(ln,tx+13,yy,sz,dark25,'left',660,bw);yy+=lh}
        for(const ln of uses){label(ln,tx+13,yy,sz-1,mid25,'left',530,bw);yy+=lh-1}
        soundKey25('pronounce25_'+i,'读音 '+(i+1)+'，'+ipa+'，'+meaning,tx+tw-ih-10,y+(hh-ih)/2,ih,active,()=>pronounce25(word,i));
      });
    });
  }
  // 查词、章节和宝箱读同一套义项。绿色题义和补充义分行，绝不把别的义项标成答案。
  if(!word.lookup25){
    subtitle('本词考义');
    const rowH=Math.max(35,lh+10);
    slot(rowH+5,y=>{
      round20(tx,y,tw,rowH,11,'#d7f5ed','#79d4bf',1);
      label(word.pos+'   '+word.meaning,tx+12,y+rowH/2,sz+1,teal25,'left',790,tw-24);
    });
  }
  const groups=previewSenses29(word);
  if(groups.length&&(!rs.length||senses25(word).length)){
    subtitle('其他常用义');
    for(const [pos,items] of groups){
      const tag=pos.split(' ')[0],badge=clamp(sizeText25(tag,14,710)+19,43,72),rest=tw-badge-12;
      const chunks=textLines25((pos.includes('/')?pos.slice(tag.length).trim()+'  ':'')+items.join('；'),rest,sz,650);
      slot(Math.max(30,lh*chunks.length)+7,y=>{
        round20(tx,y+1,badge,25,8,'#e0eeed');
        label(tag,tx+badge*.5,y+13.5,14,teal25,'center',710,badge-7);
        chunks.forEach((ln,j)=>label(ln,tx+badge+12,y+13+j*lh,sz,dark25,'left',650,rest));
      });
    }
  }
  const lineH=exsz*1.51,exampleH=Math.max(side,lines.length*lineH),exH=48+exampleH;
  if(word.example)slot(exH+15,y=>{
    round20(tx,y+5,tw,exH,14,'#fff1cf','#efdeb3');
    const title=/[.!?]["”']?$/.test(word.example)?'例句':'常用搭配';
    label(title,tx+15,y+25,15,'#815216','left',800);
    if(typeof word.id==='number'&&word.id>WORDS.length){
      label(hasLocal25()?'本机英语点读':'点读需本机英语语音',tx+tw-14,y+25,13,'#855325','right',650,tw-108);
    }
    const cy=y+41+exampleH/2;
    exampleButton25(word,'wordExample25',tx+tw-10-side/2,cy,side,true);
    lines.forEach((s,i)=>{
      const y1=cy+(i-(lines.length-1)/2)*lineH;
      label(s,tx+15,y1,exsz,dark25,'left',550,exampleW);
      const ix=Array.from(s.matchAll(/[a-zA-ZçÇ]+(?:-[a-zA-ZçÇ]+)*/g)).find(m=>m[0].toLowerCase()===word.word.toLowerCase())?.index??-1;
      if(ix>=0){
        const a=sizeText25(s.slice(0,ix),exsz,550),z=sizeText25(s.slice(0,ix+word.word.length),exsz,550);
        if(z<=exampleW+1)rect(tx+15+a,y1+exsz*.59,Math.max(2,z-a),2,'#de9239');
      }
    });
  });
  len+=7;
  const all=Math.min(bottom-top,head+len+14),y=top+Math.max(0,(bottom-top-all)*.26);
  paperFrame25(x,y,w,all);
  const r=compact?42:50,wide=tw-r-14;
  label(word.word,tx,y+head*.343,small?30:39,dark25,'left',880,wide);
  const sub=word.phonetic+(rs.length?'   ·   '+rs.length+' 种读音':'');
  label(sub,tx,y+head*.737,small?15:18,teal25,'left',660,wide);
  soundKey25('wordVoice25','听单词 '+word.word,tx+tw-r,y+(head-r)/2,r,isReading25(word,'word'),()=>sayWord25(word),!wordReady25(word));
  rect(tx,y+head,tw,1,'#d6dcd6');
  const t=y+head+1,h=Math.max(24,all-head-15);
  scrollPanel(x+5,t,w-10,h,len,base=>{
    for(const b of body)if(base+b.top+b.height>=t&&base+b.top<=t+h)b.draw(base+b.top);
  });
}
function paperButton25(id,name,x,y,w,h,fn,on=false,sym='',off=false){
  const ink=off?'#849299':on?WHITE:teal25,sz=Math.min(15,h*.43,(w-10)/(name.length+(sym?1.67:0)));
  round20(x,y,w,h,Math.min(13,h*.38),off?'#e1e9e9':on?'#13756f':hover===id?'#bdece4':'#e4f3ed',off?'#d3dadd':'#91c7b9');
  if(sym)icon(sym,x+w/2-(name.length*.5+.36)*sz,y+h*.5,sz*1.12,ink);
  label(name,x+w/2+(sym?sz*.73:0),y+h*.51,sz,ink,'center',790,w-9);
  area(id,name,x,y,w,h,fn,off);
}
// 按正文原词匹配，保留连字符和变音字符。引号和标点跟词走，避免换行后悬在行首。
function storyLayout25(a,tw,fs){
  const key=tw+'_'+fs;
  if(a.layout?.key===key)return a.layout;
  const targets=new Map(a.targets.map(w=>[w.word.toLowerCase(),w]));
  const body=stories25[a.no][1],gap=sizeText25(' ',fs,520);
  const rows=[[]],found=new Set();let at=0,k=0;
  for(const piece of body.split(/\s+/)){
    const elems=[];let width=0,last=0;
    function add(s,w){
      if(!s)return;
      const weight=w?740:510,dx=sizeText25(s,fs,weight);
      elems.push({s,w,weight,dx,off:width,key:++k});width+=dx;
    }
    for(const m of piece.matchAll(/[a-zA-ZçÇ]+(?:-[a-zA-ZçÇ]+)*/g)){
      // 连字符词先整体匹配，再找本节专门学习的构词成分。
      const w=targets.get(m[0].toLowerCase())||m[0].toLowerCase().split('-').map(t=>targets.get(t)).find(Boolean);if(!w)continue;
      add(piece.slice(last,m.index),null);add(m[0],w);last=m.index+m[0].length;found.add(w.id);
    }
    add(piece.slice(last),null);
    if(at>0&&at+width>tw+.25){rows.push([]);at=0}
    const ratio=Math.min(1,tw/Math.max(width,1));
    for(const e of elems)rows.at(-1).push({...e,x:at+e.off*ratio,dx:e.dx*ratio,sz:fs*ratio});
    at+=width*ratio+gap;
  }
  return a.layout={key,rows,found};
}
function readTarget25(a,w){
  consult25(w);a.chosen=w;a.visited.add(w.id);
  const reading=storyAudio25[a.no]?.[w.word];
  if(reading!=null)pronounce25(w,reading);else sayWord25(w);
}
function storyPage25(a){
  const d=pageRect25(),{x,w,top,bottom,pad,small,compact}=d,stage=a.stage;
  const title=stories25[a.no][0],n=a.no;
  top25(d,'常常的随身读本','选短文',()=>changePage25({kind:'index',stage,no:n}));
  const navH=compact?42:54,avail=bottom-top-navH-(compact?6:12),tx=x+pad,tw=w-2*pad;
  const head=compact?67:small?94:113,foot=compact?61:small?88:83;
  let fs=small?readerStyle25.mobile:readerStyle25.text,lh=fs*readerStyle25.leading;
  let layout=storyLayout25(a,tw,fs),len=layout.rows.length*lh+17;
  const cardH=Math.max(head+foot+32,Math.min(avail,head+foot+len+Math.min(60,H*.055)));
  const y=top+Math.max(0,(avail-cardH)*.32),fy=y+cardH-foot;
  paperFrame25(x,y,w,cardH);
  const sz=compact?13:14,header=y+head*.29,tag='第 '+(stage.chapter+1)+' 章   /   '+(stage.region+1)+' 区   /   第 '+stage.n+' 关';
  label(tag,tx,header,sz,teal25,'left',750,tw-99);
  paperButton25('targetToggle25',a.show?'隐藏高亮':'显示高亮',tx+tw-88,header-16,88,32,()=>{a.show=!a.show;save.settings.highlight25=a.show;persist([])},a.show);
  const storySpeaker=compact?35:42;
  label(title,tx,y+head*.699,compact?23:small?26:33,dark25,'left',850,tw-storySpeaker-14);
  soundKey25('storyVoice25_'+n,'朗读短文',tx+tw-storySpeaker,y+head*.699-storySpeaker/2,storySpeaker,isStoryReading25(a),()=>sayStory25(a),!storyReady25());
  rect(tx,y+head,tw,1,'#dfdfd5');
  const bodyY=y+head+1,bh=fy-bodyY;
  scrollPanel(x+7,bodyY,w-14,bh,len,base=>{
    const start=base+Math.max(7,(bh-len)/2+7);
    for(let j=0;j<layout.rows.length;j++){
      const cy=start+(j+.5)*lh;
      if(cy+lh*.5<bodyY||cy-lh*.5>fy)continue;
      for(const e of layout.rows[j]){
        const id='target25_'+e.key,xx=tx+e.x,active=e.w&&a.chosen===e.w,mark=e.w&&(a.show||active||hover===id);
        if(mark){
          round20(xx-2,cy-fs*.685,e.dx+4,fs*1.415,5,active?'#ffdd8e':hover===id?'#a2e9dc':'#d7f4ed');
          rect(xx,cy+fs*.619,e.dx,1.4,active?'#ca8120':'#54b8a9');
        }
        label(e.s,xx,cy,e.sz,mark?(active?'#754919':teal25):dark25,'left',e.w&&!a.show&&!active?510:e.weight,e.dx+.2);
        if(e.w)area(id,'查词并点读 '+e.w.word,xx-2,cy-lh/2,e.dx+4,lh,()=>readTarget25(a,e.w));
      }
    }
  });
  rect(tx,fy,tw,1,'#d5dfd6');
  const cy=fy+foot*.5;
  if(a.chosen){
    const v=a.chosen,ri=storyAudio25[n]?.[v.word]??0,r=readings25(v)?.[ri],ss=compact?36:42;
    const available=tw-ss-78;
    soundKey25('readChosen25','朗读 '+v.word,tx,cy-ss/2,ss,r?isReading25(v,ri):isReading25(v,'word'),()=>readTarget25(a,v),!wordReady25(v));
    const xx=tx+ss+11,cs=compact?15:18;
    const detail=storyGloss25[n]?.[v.word]||(ri&&r?r[1]+' '+r[2]:v.pos+' '+v.meaning);
    const extra=available>270?'    '+(r?r[0]:v.phonetic):'';
    label(v.word+extra,xx,cy-(compact?11:13),cs,dark25,'left',800,available);
    label(ellip25(detail,available,14,650),xx,cy+(compact?10:13),14,teal25,'left',650,available);
    paperButton25('chosenDetail25','词卡',tx+tw-57,cy-19,57,38,()=>openWord25(v));
  }else{
    const headsize=compact?33:45;g.save();g.translate(tx+headsize*.5,cy+2);g.rotate(-.09);g.scale(headsize/120,headsize/120);candyHead20(true);g.restore();
    const lx=tx+headsize+10,width=tw-headsize-11;
    label(a.show?'点亮的单词都可以点读':'找找这一关学过的 10 个词',lx,cy-11,small?14:16,teal25,'left',820,width);
    label(a.show?'点一下，听读音、看释义。':'需要提示时，可以重新显示高亮。',lx,cy+12,small?13:14,mid25,'left',580,width);
  }
  const by=y+cardH+(compact?10:16),buttonW=Math.min(148,w*.292),h=navH-3;
  slim('storyPrev25','‹  上一篇',x,by,buttonW,h,()=>openStory25(n-1,true),false,n===0);
  slim('storyNext25','下一篇  ›',x+w-buttonW,by,buttonW,h,()=>openStory25(n+1,true),true,n===stories25.length-1);
  const pitch=Math.min((w-buttonW*2-19)/10,16),r=clamp(pitch*.28,1.6,4);
  for(let i=0;i<a.targets.length;i++)circle(W/2+(i-4.5)*pitch,by+h*.31,r,a.visited.has(a.targets[i].id)?'#90ffe1':'#516b93');
  label('已点读 '+a.visited.size+' / '+a.targets.length,W/2,by+h*.72,13,WHITE,'center',640,w-buttonW*2-9);
}

// 目录与跑酷地图同序，包含没有解锁的课文。自由阅读不会消耗机会或提前通关。
function indexPage25(a){
  const d=pageRect25(),{x,w,top,bottom,small,compact}=d,t=a.stage;
  top25(d,'选择短文','查词',openFind25);
  const world=atlas14.worlds[t.chapter],rows=group25(t),h=compact?35:41,ry=top+h+8;
  for(let j=0;j<atlas14.worlds.length;j++){
    const cw=(w+6)/7;
    slim('bookChap25_'+j,small?String(j+1):'第 '+(j+1)+' 章',x+j*cw,top,cw-6,h,()=>{a.stage=stageInfo(atlas14.worlds[j].first);scrollYGame=0},t.chapter===j);
  }
  const go=k=>{a.stage=stageInfo(world.areas[k].first);scrollYGame=0};
  slim('bookAreaPrev25','‹',x,ry,44,h,()=>go(t.region-1),false,t.region===0);
  slim('bookAreaNext25','›',x+w-44,ry,44,h,()=>go(t.region+1),false,t.region===world.areas.length-1);
  label(CONFIG.chapterNames[t.chapter]+'    '+(t.region+1)+' / '+world.areas.length+' 区',W/2,ry+h*.5,small?15:17,WHITE,'center',740,w-100);
  const y=ry+h+12,wh=bottom-y,rh=small?72:70;
  scrollPanel(x,y,w,wh,rows.length*rh,base=>{
    rows.forEach((s,j)=>{
      const n=storyAt25(s),rowY=base+j*rh;if(rowY+rh<y||rowY>bottom)return;
      const data=stories25[n],sel=n===a.no,bw=small?47:59,id='chapterStory25_'+n;
      round20(x+1,rowY+2,w-2,rh-6,13,sel?'#174965':hover===id?'#233966':'#18264c',sel?CYAN:'#455a89',1.3);
      label(String(j+1).padStart(2,'0'),x+bw/2,rowY+rh*.485,small?18:21,sel?CYAN:gold25,'center',820);
      const end=w-bw-33;
      label(data?.[0]||'整理中',x+bw,rowY+rh*.329,small?16:19,WHITE,'left',760,end);
      label(ellip25(lessonWords14(s).map(w=>w.word).join('  ·  '),end,14,530),x+bw,rowY+rh*.688,14,DIM,'left',530,end);
      label('›',x+w-17,rowY+rh*.46,22,sel?CYAN:DIM);
      area(id,'阅读 '+s.tag+' '+data?.[0],x,rowY,w,rh-3,()=>{closePage25();if(n!==a.no)openStory25(n,true)},!data);
    });
  });
}


// 十颗星构成一小节。线条是为十词教学重绘的星群剪影，坐标不用于天文观测。
// 路径可分叉、闭合。每个数字引用本节固定的单词序号。
const figures254=[
 ['天鹅座','03 54 19 40 34 28 50 36 66 45 83 52 97 69 42 53 30 73 66 08','0123456 9378'],
 ['猎户座','45 05 21 21 75 15 38 42 50 37 62 32 23 73 76 65 07 04 94 36','81029 13452 3675 47'],
 ['仙后座','04 20 14 40 26 63 39 42 50 23 62 45 72 68 85 39 96 08 46 04','012345678 49'],
 ['北斗七星','02 14 18 08 33 19 46 36 62 28 81 22 98 17 90 53 67 65 57 52','01234567893'],
 ['鲸鱼座','05 41 17 22 40 16 64 35 80 32 96 10 94 52 80 46 59 65 23 66','012345674 7890'],
 ['天琴座','13 11 35 05 49 23 31 38 48 56 66 72 92 51 77 36 65 21 35 67','01230 3456782 49'],
 ['飞马座','04 30 14 10 28 19 43 36 60 13 92 20 86 62 52 68 30 55 13 69','012345673 789 38'],
 ['天蝎座','06 23 20 04 38 21 49 42 62 63 80 67 96 55 93 35 75 26 07 49','012345678 29'],
 ['北冕座','04 10 08 33 18 50 33 63 51 65 66 59 80 47 89 32 96 09 53 41','012345678 495'],
 ['双子座','22 09 55 05 31 30 66 25 09 40 86 12 24 64 49 71 70 56 94 60','02 13 4235 62 27 83 39'],
 ['海豚座','04 69 19 53 36 50 52 32 70 08 95 23 76 41 62 58 42 70 12 33','01234563 6782 19'],
 ['狮子座','02 62 18 39 33 25 57 31 72 13 89 08 98 27 81 36 67 68 33 58','01234567 37890 29'],
 ['天鹰座','04 20 21 23 40 38 55 28 72 14 96 06 57 52 74 72 37 64 37 08','012345 3267 68 39'],
 ['天秤座','06 45 27 23 50 05 76 23 96 43 76 60 55 48 29 68 20 48 50 28','01234569780 19 93 56'],
 ['天龙座','08 51 21 69 38 53 24 35 34 13 57 06 78 21 67 43 83 61 98 34','01234567896'],
 ['天兔座','06 59 24 38 44 42 38 09 54 25 74 04 70 33 95 49 70 68 28 66','01234567890 26 19'],
 ['仙王座','12 30 32 16 52 03 71 19 93 34 84 68 57 61 31 67 21 50 53 38','0123456780 094 96'],
 ['南十字座','50 02 45 21 42 40 39 57 34 73 04 30 24 34 66 44 82 47 98 56','01234 562789'],
 ['金牛座','04 12 24 29 35 47 49 65 62 44 74 25 96 08 47 27 68 71 82 53','0123456 273 489'],
 ['双鱼座','05 25 22 07 38 22 16 41 30 56 53 67 67 44 76 24 96 33 92 55','01230 34567896'],
 ['长蛇座','04 13 27 06 33 26 13 32 26 52 44 69 60 46 75 29 94 40 87 61','01230 2456789'],
 ['武仙座','02 23 21 06 33 22 65 16 91 04 77 40 43 48 25 69 67 70 98 60','01234562 67 58 59'],
 ['仙女座','04 67 24 53 45 37 67 29 88 08 91 49 58 56 38 70 30 20 11 07','01234 3567 289'],
 ['摩羯座','02 15 25 27 47 33 70 23 96 05 85 34 73 57 53 68 33 58 16 39','01234567890 27'],
 ['白羊座','04 60 18 67 31 54 27 35 11 34 42 18 64 07 84 15 91 36 76 44','012340 3567897'],
 ['水瓶座','03 18 23 06 41 19 65 10 93 17 76 35 59 56 38 42 20 67 95 65','0123456 278 59'],
 ['天箭座','03 65 22 58 37 46 54 34 72 23 96 06 65 04 87 37 24 33 44 71','012345 65476 81 19'],
 ['天坛座','05 15 26 25 51 20 74 27 97 13 82 47 68 67 44 59 23 69 15 46','01234567890 27 35']
].map(([name,coords,paths])=>{
  const points=coords.split(' ').map((x,i,a)=>i%2?null:[+x,+a[i+1]]).filter(Boolean);
  const edges=[];for(const p of paths.split(' '))for(let i=1;i<p.length;i++){
    const u=+p[i-1],v=+p[i];if(!edges.some(([a,b])=>a===u&&b===v||a===v&&b===u))edges.push([u,v]);
  }
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
  return {name,edges,points:points.map(([u,v])=>[(u-x)/(Math.max(...xs)-x)-.5,(v-y)/(Math.max(...ys)-y)-.5])};
});

// 星空静态层。以可复现的多尺度噪声画银河尘带，缩小采样后只缓存当前分辨率。
// 纹理里的星尘是背景，真正的词星在独立的星图层中计算与拾取。
function dust254(){
  const w=~~clamp(W*.55,220,680),h=~~clamp(H*.55,180,480),cn=document.createElement('canvas');
  cn.width=w;cn.height=h;
  const c=cn.getContext('2d'),img=c.createImageData(w,h),pixels=img.data;
  const random=seedRandom(CONFIG.sky253.seed),field=Float32Array.from({length:65536},random);
  function n(x,y){
    const i=Math.floor(x),j=Math.floor(y),p=(j*256+i)&65535;
    let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);
    return (field[p]*(1-a)+field[(p+1)&65535]*a)*(1-b)+(field[(p+256)&65535]*(1-a)+field[(p+257)&65535]*a)*b;
  }
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
    const x=i/w,y=j/h,u=x*6.3,v=y*5,xx=x-.51;
    const warp=(n(u*.69,v*.68)-.5)*.19;
    const dist=y-.48+xx*.68+warp+Math.sin(x*8-1)*.039;
    const d=Math.abs(dist),wide=Math.exp(-7.9*d),belt=Math.exp(-19*d);
    const f=n(u*2,v*2)*.39+n(u*4.6,v*4.6)*.25+n(u*9.3,v*9.3)*.16+n(u*23,v*23)*.12+n(u*47,v*47)*.08;
    const billow=Math.max(.04,f*1.91-.49),cloud=wide*(.16+.84*billow)+belt*billow*billow*.85;
    const lane=Math.exp(-Math.abs(dist+f*.25-.126)*49)*.62;
    const cyan=(.5+.5*Math.cos(x*8+f+1)),a=cloud*(1-lane),glint=Math.pow(Math.max(0,billow-.54),2)*belt;
    const low=Math.exp(-Math.abs(y-.84)*12),z=(random()-.5)*4;
    const sky=Math.sin(y*2.8)*.75,edge=1-.24*xx*xx*4;
    pixels[k++]=(4+sky*14+a*(75-cyan*60)+glint*114+low*(74+53*xx)+z)*edge;
    pixels[k++]=(7+sky*31+a*(48+cyan*68)+glint*109+low*66+z)*edge;
    pixels[k++]=(26+sky*62+a*(99+cyan*25)+glint*95+low*84+z)*edge;
    pixels[k++]=255;
  }
  c.putImageData(img,0,0);g.drawImage(cn,0,0,W,H);
}
function flare254(x,y,r,c,alpha=1){
  g.save();g.globalAlpha*=alpha;
  const z=g.createRadialGradient(x,y,0,x,y,r*3.6);
  z.addColorStop(0,c);z.addColorStop(.11,col(c,.72));z.addColorStop(.33,col(c,.22));z.addColorStop(1,col(c,0));
  rect(x-r*3.6,y-r*3.6,r*7.2,r*7.2,z);
  poly([x,y-r*2.45,x+r*.13,y-r*.13,x+r*1.85,y,x+r*.13,y+r*.13,x,y+r*2.45,x-r*.13,y+r*.13,x-r*1.85,y,x-r*.13,y-r*.13],c);
  circle(x,y,r*.38,WHITE);g.restore();
}
function mountains254(rng){
  const coast=H*.853;
  // 雪峰用断续的迎光山脊，以及随纵深变蓝的三层山影。
  for(let j=0;j<3;j++){
    const pts=[-8,coast],ice=[],step=Math.max(4,W/(108-j*13));
    let old=0;
    for(let i=-1;i<W/step+2;i++){
      const x=i*step,t=x/W,s=.58+.41*Math.cos(6*t)+.22*Math.sin(27*t+j)+.13*Math.cos(t*41-j);
      const m=Math.min(H*.114,W*.12),height=m*(.13+Math.abs(s)*(.97-j*.23)+rng()*.22);
      const y=coast-height+j*m*.14;pts.push(x,y);
      if(i>=0&&old>y&&j<2)ice.push([x-step,old,x,y,x-step*.5,y+height*.15,x-step*.7,y+height*.3,x-step*.82,old+height*.13]);
      old=y;
    }
    pts.push(W+step,coast+H*.05,-8,coast+H*.05);
    poly(pts,['#515398','#263876','#142352'][j]);
    for(const face of ice)poly(face,j?'#8893d861':'#b6c6f2ad');
  }
  rect(0,coast,W,H-coast,vert(coast,H-coast,'#5886bd','#232e67','#091332','#040b24'));
  for(let i=0;i<510;i++){
    const x=W*rng(),y=coast+(H-coast)*rng(),b=Math.abs(x/W-.56);
    rect(x,y,1+rng()*W*.059,.4+rng()*.87,col(i%3?'#9dd9ff':'#233169',.11+rng()*.36*(1-b*1.5)));
  }
  for(const side of [-1,1]){
    g.save();g.translate(side===1?0:W,coast);g.scale(side,1);
    const m=Math.min(W*.37,410),k=Math.min(H*.086,m*.31);
    poly([0,-k*.87,m*.26,-k*.57,m*.4,-k*.19,m*.66,-k*.09,m,.17*k,m*.62,k*.235,m*.32,k*.435,0,k], '#101d46');
    for(let i=0;i<70;i++){
      const u=rng()*.7,x=u*m,y=(u-.71)*k,h=k*(.09+rng()*.77)*(1-u);
      for(let j=0;j<3;j++){const b=y-j*h*.23,d=h*(.184-j*.03);poly([x-d,b,x,b-h*.62,x+d,b],'#0d183b')}
    }
    g.restore();
  }
}
// 常常带着围巾和折射望远镜，在近景山坡仰望自己的星空。
function observer254(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);g.lineJoin=g.lineCap='round';
  poly([-450,-10,-98,-7,-40,-6,4,-4,61,-8,85,5,118,12,171,61,410,92,410,400,-450,400],'#080f2d');
  poly([-330,-16,-86,-11,-26,-15,44,-13,64,-9,85,5,32,-2,3,2,-30,-6,-82,-3],'#949ee0');
  ellipse(12,-10,59,5,'#172352');ellipse(-19,-13,17,5,'#ffa349');ellipse(8,-12,12,5,'#ffbc55');
  ellipse(-10,-39,29,28,'#13193c');
  ellipse(-3,-37,23,23,'#d3ebff');
  circle(-11,-70,32,'#13193b','#aac1ff',1.4);
  g.beginPath();g.ellipse(-9,-69,31,30,.25,3.22,5.61);g.strokeStyle='#7387ce';g.lineWidth=3;g.stroke();
  ellipse(-1,-66,20,23,'#e9f6ff');ellipse(10,-68,10,18,'#f5fcff');
  poly([15,-70,31,-65,17,-61],'#ffbc58');
  ellipse(6,-73,4.3,6.4,'#070e2c');circle(7,-76,1.65,WHITE);ellipse(-4,-60,6,3,'#ffa6b7');
  poly([-38,-52,-20,-49,14,-54,18,-46,-10,-39,-39,-42],'#ed586e','#ff8d94',1);
  poly([-35,-50,-53,-47,-72,-60,-86,-58,-79,-51,-86,-46,-67,-49,-50,-37,-33,-41],'#d94969');
  ellipse(-20,-33,11,14,'#283266');
  for(let i=-1;i<=1;i++)line([46,-73,46+i*20,-12],i?'#b5c6ea':'#7185b3',3);
  circle(46,-73,6,'#ffb664');
  g.translate(46,-79);g.rotate(-.55);
  round20(-26,-4,22,8,2,'#4e608f','#adc3f6');
  round20(-13,-8,50,16,3,vert(-8,16,'#ffeeb2','#fbb052','#a35843'),'#ffdc96',1);
  for(const i of [-10,26,34])round20(i,-10,i===34?8:4,20,2,'#253768','#c4dcff');
  ellipse(42,0,3,8,'#72fbff');flare254(43,-4,3,'#9effff');g.restore();
}
function night254(){
  dust254();const random=seedRandom(CONFIG.sky253.seed+2);
  const count=Math.round(clamp(W*H*.0046,1600,8000));
  for(let i=0;i<count;i++){
    const x=random()*W;
    let y=random()*H;
    if(i%2)y=H*(.49-(x/W-.5)*.68+(random()+random()-1)*.26);
    const c=['#fff2ce','#bde6ff','#ffffff','#adaaff'][i%4],m=random()**6;
    if(m>.98&&random()>.55)flare254(x,y,1.2+random()*2.2,c,.4+.36*random());
    else circle(x,y,.3+m*.8,col(c,.19+random()*.62));
  }
  mountains254(random);
  const k=Math.min(W/1160,H/830,1.23);
  observer254(Math.min(W*.112,177),H*.91,k);
  rect(0,0,W,H*.22,vert(0,H*.22,'#030922d9','#03092200'));
}
function motion254(){
  const t=time;
  for(let j=0;j<26;j++){
    const x=W*((j*37+3)%97)/97,y=H*((j*61+18)%81)/100;
    flare254(x,y,1.3+(j%5)*.48,'#d5e7ff',.38+.34*Math.sin(t*1.35+j));
  }
  const pass=(t+2.3)/CONFIG.sky253.meteor,u=pass%1;
  if(u>.28)return;
  const v=u/.28,xx=.7+(Math.floor(pass)*.352)%1*.45;
  const x=W*(xx-v*.56),y=H*(.085+v*.34),dx=Math.min(153,W*.13),dy=-dx*H*.34/(W*.56);
  g.save();g.globalAlpha=.86*Math.sin(Math.PI*v);
  line([x+dx,y+dy,x,y],gradient(x+dx,y+dy,x,y,['#92b8ff00','#9ee0ff80',WHITE]),1.45);
  flare254(x,y,2.8,'#b1efff');g.restore();
}

// ==================== V25.4 · 常常的星座图鉴 ====================
// 小节编号决定星区和轮廓，练习顺序只影响亮度。页面弹出时重算一次，换账号不共用记录。
const st254=CONFIG.sky253;
const lit254=w=>!!(w.mastered||w.manual253);
function sky253State(w){
  const i=w.manual253?4:lit254(w)?3:w.lv23>=3?2:touched253(w)?1:0;
  return {i,name:st254.names[i],color:st254.colors[i]};
}
function sky253Data(){
  let mastered=0,seen=0,full=0;
  const groups=lessons25.map((l,no)=>{
    const words=lessonWords14(l),states=words.map(sky253State);
    const done=states.filter(s=>s.i>=3).length,started=states.filter(s=>s.i>0).length,complete=done===words.length;
    mastered+=done;seen+=started;if(complete)full++;
    const slot=(no*367)%lessons25.length,seed=seedRandom(no*17291+st254.seed);
    const template=figures254[no%figures254.length],r=Math.sqrt((slot+.42)/lessons25.length);
    const angle=2.399963229728653*slot;
    // 同一家族的不同小节使用略有差异的星距和方位。初见与重访的图案完全一致。
    const a=no<figures254.length?0:(seed()-.5)*.36,co=Math.cos(a),si=Math.sin(a);
    const turn=([x,y])=>[co*x-si*y,si*x+co*y];
    const f={...template,points:template.points.map(p=>turn(p).map(v=>v/(co+Math.abs(si))))};
    // 以黄金角展开星区。旋转整个星团，词和词的相对关系保持不变。
    const u=r*Math.cos(angle),v=r*Math.sin(angle);
    const x=.5+.463*u+.064*v,y=.482+.388*v-.198*u;
    const last=Math.max(...words.map(w=>number(w.last)));
    const scale=.44+.144*seed(),hue=st254.inks[no%st254.inks.length];
    return {no,words,states,done,started,complete,f,x,y,last,scale,hue};
  });
  const ranked=groups.filter(b=>!b.complete).sort((a,b)=>b.done-a.done||b.started-a.started||b.last-a.last||a.no-b.no);
  const bright=groups.filter(b=>b.complete).sort((a,b)=>b.last-a.last||a.no-b.no);
  return {groups,mastered,seen,full,ranked,bright,total:syllabus14.length};
}
function openSky253(){
  if(pages25()?.kind==='sky253')return;
  const d=sky253Data(),latest=d.groups.reduce((a,b)=>b.last>a.last?b:a,d.groups[0]);
  const activeLesson=run?.stage?.kind==='lesson'&&gameState==='GAMEOVER'?storyAt25(run.stage):null;
  const best=d.ranked[0];
  const gift=mode.box23?.skyGift254;
  const no=gift??activeLesson??(latest.complete&&latest.last?latest.no:best?.started?best.no:d.bright[0]?.no??0);
  if(save.day)save.day.skySeen253=today().fresh.length;
  changePage25({kind:'sky253',d,no,at:time,zoom:1,cx:.5,cy:.5,map:false,show:false,position:0});
  effect(d.groups[no]?.complete?'letterEnd':'home');render();
}
function sky253Back(){
  const a=pages25();
  if(a?.map){a.map=false;a.at=time;a.layer=null;a.drag=null}
  else closePage25();
  render();
}
function focus254(a,no){
  const n=a.d.groups.length;
  a.map=false;a.drag=null;a.layer=null;a.no=(no+n)%n;a.at=time;
  const b=a.d.groups[a.no];
  a.cx=b.x;a.cy=b.y;
  effect(b.complete?'letterEnd':'tap');
  say(b.f.name+'，第 '+(a.no+1)+' 节，已掌握 '+b.done+' 词');
}
function tour254(a,done){
  const list=done?a.d.bright:a.d.ranked;if(!list.length)return;
  const i=list.findIndex(b=>b.no===a.no);
  focus254(a,list[(a.map||i<0)?0:(i+1)%list.length].no);
}
function toggleMap254(a){
  a.map=!a.map;a.at=time;a.layer=null;a.drag=null;effect('tap');
  if(a.map){const b=a.d.groups[a.no];a.zoom=1;a.cx=b.x;a.cy=b.y}
}
function skyKeys253(e,a){
  const k=e.code;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','Escape','Backspace','Equal','Minus','KeyM','KeyW'].includes(k))e.preventDefault();
  else return;
  if(k==='Escape'||k==='Backspace')return sky253Back();
  if(k==='KeyM')return toggleMap254(a);
  if(k==='KeyW'){a.show=!a.show;return}
  if(k==='Home'||k==='End')return focus254(a,k==='Home'?0:-1);
  if(k==='Equal'||k==='Minus'||k==='ArrowUp'||k==='ArrowDown'){
    if(!a.map)return tour254(a,k==='ArrowDown');
    return zoom254(a,k==='Equal'||k==='ArrowUp'?2:.5);
  }
  focus254(a,a.no+(k==='ArrowLeft'?-1:1));
}
function skyLayout254(){
  const short=H<500,thin=W<650,edge=clamp(W*.025,10,44),head=short?51:thin?66:80;
  const foot=short?52:thin?102:78,cy=(head+H-foot)*.5;
  const mh=H-head-foot,mw=W-2*edge;
  return {short,thin,edge,head,foot,cy,mh,mw};
}
function mapFrame254(a){
  const {edge,head,mw,mh}=skyLayout254();
  const w=mw*a.zoom,h=mh*a.zoom;
  const left=edge-clamp(w*a.cx-mw*.5,0,w-mw),top=head-clamp(h*a.cy-mh*.5,0,h-mh);
  return {w,h,left,top,edge,head,mw,mh};
}
function zoom254(a,by,x,y){
  const m=mapFrame254(a);
  if(x!=null){a.cx=clamp((x-m.left)/m.w,0,1);a.cy=clamp((y-m.top)/m.h,0,1)}
  a.zoom=clamp(a.zoom*by,1,st254.maxZoom);a.layer=null;
}
// 星图是单个 Canvas 命中面，缩放时只计算视口内的星座，不为一万颗星创建 DOM。
function mapPick254(a,x,y){
  const m=mapFrame254(a);let best=null,dist=Infinity;
  for(const b of a.d.groups){
    const dx=(x-m.left)/m.w-b.x,dy=(y-m.top)/m.h-b.y,d=dx*dx+dy*dy;
    if(d<dist){best=b;dist=d}
  }
  if(!best||Math.sqrt(dist)>.042)return;
  if(a.zoom===1&&Math.min(m.mw,m.mh)<490){a.no=best.no;zoom254(a,4,x,y)}
  else focus254(a,best.no);
}
window.addEventListener('pointerdown',e=>{
  const a=pages25();if(!a?.map||e.target!==canvas||a.drag||e.button!==0)return;
  const m=mapFrame254(a);
  if(e.clientY-top29<m.head||e.clientY-top29>m.head+m.mh)return;
  canvas.setPointerCapture(e.pointerId);
  a.drag={id:e.pointerId,x:e.clientX,y:e.clientY,m};
});
window.addEventListener('pointermove',e=>{
  const a=pages25(),p=a?.drag;if(p?.id!==e.pointerId||!a.map)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!p.moved&&Math.hypot(dx,dy)<7)return;
  p.moved=true;if(a.zoom===1)return;
  const m=p.m;
  a.cx=clamp((W*.5-m.left-dx)/m.w,0,1);a.cy=clamp((m.head+m.mh*.5-m.top-dy)/m.h,0,1);a.layer=null;
});
window.addEventListener('pointerup',e=>{
  const a=pages25(),p=a?.drag;if(!p||p.id!==e.pointerId)return;
  a.drag=null;
  // 触摸松开后浏览器还可能派发合成点击。等这一拍结束再显示星座内的词卡按钮。
  if(a.map&&!p.moved){
    const x=e.clientX-left29,y=e.clientY-top29;
    if(e.pointerType==='touch')requestAnimationFrame(()=>{if(pages25()===a&&a.map&&!a.drag)mapPick254(a,x,y)});
    else mapPick254(a,x,y);
  }
});
window.addEventListener('pointercancel',()=>{const a=pages25();if(a)a.drag=null});
window.addEventListener('wheel',e=>{
  const a=pages25();if(a?.map&&e.deltaY)zoom254(a,e.deltaY<0?1.4:1/1.4,e.clientX-left29,e.clientY-top29);
},{passive:true});
function smallMap254(a){
  const m=mapFrame254(a),r=1/Math.sqrt(a.d.groups.length);
  const far=a.zoom<1.8,wide=Math.min(m.w,m.h)*r>60,saturated=a.d.full>145;
  const tiny=Math.min(m.w,m.h)*r<31;
  clipped(m.edge,m.head,m.mw,m.mh,()=>{
    for(const b of a.d.groups){
      const sx=m.w*r*b.scale,sy=m.h*r*b.scale;
      const x=m.left+b.x*m.w,y=m.top+b.y*m.h;
      if(x<m.edge-sx||x>W-m.edge+sx||y<m.head-sy||y>m.head+m.mh+sy)continue;
      const p=b.f.points.map(([u,v])=>[x+u*sx,y+v*sy]);
      const ink=b.hue;
      if(b.complete)haze(x,y,Math.max(8,Math.min(sx,sy)*1.75),col(ink,saturated?.21:.4));
      for(const [i,j] of b.f.edges){
        const on=b.states[i].i>=3&&b.states[j].i>=3;
        if(on||wide||b.no===a.no){
          const c=b.complete?col(ink,far&&saturated?.6:.92):far?'#ffe6ae74':'#ffdf85bd';
          line([...p[i],...p[j]],on?c:'#bfdafe60',!on?.73:far?b.complete?.85:.57:wide?b.complete?1.6:1.1:.94);
        }
      }
      for(let i=0;i<p.length;i++){
        const s=b.states[i],[u,v]=p[i],mag=((b.no*751+i*341)%631)/631;
        const size=(tiny?.52:wide?1.48:.76)*(1+mag**4*.88);
        const c=s.i?s.color:['#bfdfff','#c5d0ff','#ebdeff','#c8eaff'][i%4];
        if(!s.i){
          g.globalAlpha=.29+mag*.52;
          if(tiny)rect(u-size*.55,v-size*.55,size*1.1,size*1.1,c);else circle(u,v,size,c);
          g.globalAlpha=1;
        }else if(b.complete&&(i===2||wide||!far&&i===7)){
          flare254(u,v,Math.min(wide?6:3.5,size*(wide?2.1:3.5)),ink);
        }else if(s.i>=3&&wide)flare254(u,v,Math.min(4,size*1.63),c);
        else circle(u,v,size*(b.complete?1.64:s.i>=3?1.32:1.19),b.complete?(i%3?ink:WHITE):c);
      }
    }
  });
}
function drawAll254(a,l){
  rect(0,l.head,W,l.mh,vert(l.head,l.mh,'#02072244','#02081d96','#03092183','#0207222f'));
  if(a.drag?.moved)smallMap254(a);
  else{
    if(!a.layer)a.layer=buffer(()=>smallMap254(a),Math.min(dpr,1.6));
    stamp(a.layer);
  }
  const b=a.d.groups[a.no],m=mapFrame254(a),x=m.left+m.w*b.x,y=m.top+m.h*b.y;
  if(x>=m.edge&&x<=W-m.edge&&y>=m.head&&y<=m.head+m.mh){
    const r=Math.max(13,Math.max(m.w,m.h)*.014);
    clipped(m.edge,m.head,m.mw,m.mh,()=>{
      circle(x,y,r+3*Math.sin(time*2.7),null,'#87ffff',1.4);
      for(const k of [-1,1])line([x+k*r,y,x+k*(r+7),y],'#b4ffff',1.5);
    });
  }
}
function skyBtn254(id,txt,x,y,w,h,fn,accent='#c5e6ff',hot=false){
  const on=hot||hover===id;
  round20(x,y,w,h,h*.5,on?'#284477ed':'#091531cc',col(accent,on?.92:.44),1.15);
  label(txt,x+w*.5,y+h*.5,Math.min(16,h*.41),accent,'center',740,w-16);
  area(id,txt,x,y,w,h,fn);
}
function skyNav254(a,l){
  const {short,thin,edge,head,foot}=l,d=a.d,b=d.groups[a.no],tiny=W<480;
  const s=short?35:42,cy=head*.5;
  square('skyBack253','返回','back',edge+s/2,cy,s,sky253Back);
  const tx=edge+s+(tiny?8:15),cw=Math.min(W*.25,118),rw=W-edge-cw;
  label('词汇星空',tx,cy-(tiny?10:0),short?18:tiny?17:23,WHITE,'left',820,tiny?rw-tx-5:W*.24);
  const summary='掌握 '+fmt(d.mastered)+' / '+fmt(d.total)+'   ·   点亮 '+fmt(d.full)+' 座';
  if(tiny)label(summary,tx,cy+12,12,'#c9dcfc','left',690,rw-tx-6);
  else label(summary,W*.535,cy,Math.min(17,H*.04),'#e0ecff','center',680,Math.min(W*.43,2*(rw-W*.535)-12));
  skyBtn254('skyToggle254',a.map?'看星座':'全天星图',rw,cy-s*.5,cw,s,()=>toggleMap254(a),'#9ef3ff',a.map);
  const row=short?36:42,bottom=H-(short?7:thin?11:16)-row;
  rect(0,H-foot-4,W,foot+4,vert(H-foot-4,foot+4,'#03071f00','#030924c9','#030921fa'));
  if(a.map){
    const iw=Math.min(W*.52,365),left=(W-iw)/2;
    skyBtn254('skyOut254','−',left,bottom,row,row,()=>zoom254(a,.5));
    skyBtn254('skyIn254','＋',left+iw-row,bottom,row,row,()=>zoom254(a,2));
    label('× '+Math.round(a.zoom*10)/10,W*.5,bottom+row/2,16,WHITE,'center',770,iw-2*row);
    const msg=a.zoom>1?'拖动星图，点选星座':Math.min(l.mw,l.mh)<490?'轻点星区放大，再点选星座':'轻点星座查看单词';
    if(thin&&!short)label(msg,W/2,bottom-24,14,WHITE,'center',650,W-16);
    else label(msg,edge,bottom+row/2,14,WHITE,'left',650,left-edge-12);
    const tw=Math.min(135,left-edge-8);
    skyBtn254('skyBest254',d.ranked.length?'快点亮了':'已点亮',W-edge-tw,bottom,tw,row,()=>tour254(a,!d.ranked.length),GOLD);
    return;
  }
  const slimRow=thin&&!short,total=Math.min(484,W*(slimRow?.94:.48)),left=(W-total)/2;
  const prevX=left,nextX=left+total-row;
  for(const sign of [-1,1]){
    const x=sign===-1?prevX:nextX,id=sign<0?'skyPrev254':'skyNext254',px=x+row/2,py=bottom+row/2;
    circle(px,py,row/2,hover===id?'#2a426a':'#101e40d9','#95c4fb8c',1.1);
    line([px-sign*3,py-7,px+sign*4,py,px-sign*3,py+7],'#e4f5ff',2);
    area(id,sign<0?'上一座':'下一座',x,bottom,row,row,()=>focus254(a,a.no+sign));
  }
  const msg=b.complete?'十颗星已全部点亮':'再掌握 '+(10-b.done)+' 词点亮整座';
  label(msg,W/2,bottom+row*.5,short?14:16,b.complete?GOLD:WHITE,'center',750,total-row*2-18);
  const sw=slimRow?Math.min(138,(W-2*edge-12)*.48):Math.min(135,left-edge-10);
  const yy=slimRow?bottom-row-5:bottom;
  skyBtn254('skyShow254',a.show?'隐藏单词':'显示单词',slimRow?W/2-sw-5:edge,yy,sw,row,()=>a.show=!a.show,'#c6e5ff',a.show);
  const onlyFull=!d.ranked.length;
  skyBtn254('skyBest254',onlyFull?'下一座':d.ranked[0]?.started?'快点亮了':'未点亮',slimRow?W/2+5:W-edge-sw,yy,sw,row,()=>tour254(a,onlyFull),GOLD);
  if(d.full){
    const areaX=tiny?tx:W*.535-Math.min(W*.215,193),areaW=tiny?rw-tx-6:Math.min(W*.43,386);
    area('skyBright254','查看已点亮的星座',areaX,cy-20,areaW,42,()=>tour254(a,true));
  }
}
function homeSkyButton253(x,top,b,n,index,levels){
  const w=Math.min(W-24,442),y=top+b*.79,h=b*.97,bw=Math.min(w*.36,126);
  round20(x-w*.5,y,w,h,h*.5,'#10183bee','#8e9bd3',1);
  label('掌握纪录  '+fmt(n)+' 词',x-w*.5+(w-bw)*.5,y+h*.5,Math.min(16,h*.44),WHITE,'center',730,w-bw-20);
  skyBtn254('skyHome253','词汇星空',x+w*.5-bw,y,bw,h,openSky253,GOLD,true);
}
function skyChestLink253(cx,y,w,h){
  const gift=mode.box23?.skyGift254,lit=gift!=null;
  const width=Math.min(w*.91,lit?272:170),height=Math.min(38,h*.099);
  const text=lit?'点亮了'+figures254[gift%figures254.length].name+'  ·  去看看':'查看词汇星空';
  skyBtn254('skyChest254',text,cx-width/2,y-height/2,width,height,openSky253,lit?GOLD:'#9deeff',lit);
}
// 仅在掌握度跨过门槛的那一题检查同节十个词。查词、回看星图均不发放奖励。
function rewardStar254(b,w,old){
  if(old>=4||!lit254(w)||!entry25.has(w.id))return;
  const no=entry25.get(w.id);
  if(!lessonWords14(lessons25[no]).every(lit254))return;
  b.skyGift254=no;
  b.result.progress253='点亮了'+figures254[no%figures254.length].name+'  ·  '+b.result.progress253;
}

// 选中星座。每颗星都有独立词卡。未掌握时仅保留星座的暗色参照线。
function detailLayout254(a,b,l){
  const {head,mh,short,thin}=l;
  const titleY=head+(short?6:thin?16:18),keyY=head+mh-(short?6:thin?15:14);
  const t=titleY+(short?34:thin?64:58),bottom=keyY-(short?26:thin?53:47);
  const height=Math.max(80,bottom-t),w=Math.min(W*.77,Math.max(height*1.71,W*.48),864);
  const ww=thin&&!short?W*.79:w,hh=Math.min(height,ww*1.02,525);
  const cy=(t+bottom)/2;
  const p=b.f.points.map(([dx,dy])=>[W/2+dx*ww,cy+dy*hh]);
  const hit=p.map(([x,y],i)=>{
    const gap=Math.min(...p.map(([u,v],j)=>i===j?Infinity:Math.max(Math.abs(u-x),Math.abs(v-y))));
    return Math.min(st254.hit,gap-1);
  });
  return {p,ww,hh,hit,cy,titleY,keyY};
}
function nearLegend254(b,y,short){
  const items=[0,1,2,3];if(b.states.some(s=>s.i===4))items.push(4);
  const sw=Math.min((W-18)/items.length,116),fs=Math.min(short?12:14,(sw-17)/4.1);
  const x0=W/2-items.length*sw/2;
  for(let j=0;j<items.length;j++){
    const i=items[j],ink=st254.colors[i],name=st254.names[i],left=x0+(j+.5)*sw-(name.length*fs+15)*.5;
    if(!i)circle(left+4,y,4,'#334770',ink,1.3);
    else flare254(left+4,y,i>=3?4.2:3.6,ink);
    label(name,left+16,y+.3,fs,'#e3ecff','left',640,sw-16);
  }
}
function detailTags254(b,m,l){
  const {p,keyY,titleY}=m,used=[],places=[];
  const fs=l.short?12:W<550?13:16,h=fs+9;
  font(fs,740,NUM);
  // 优先给长词找空白处，限制标签和热区的碰撞。
  const order=b.words.map((w,i)=>[i,g.measureText(w.word).width+15]).sort((a,b)=>b[1]-a[1]);
  for(const [i,ideal] of order){
    const [x,y]=p[i],w=Math.min(ideal,W*.306),gap=l.short?16:22;
    let best=Infinity,box;
    const candidates=[[0,gap+h/2],[0,-gap-h/2],[gap+w/2,0],[-gap-w/2,0],
      ...[-1,1].flatMap(sign=>[-1,1].flatMap(s=>[[sign*(w*.45),s*(gap+h/2)],[sign*(w*.3),s*(gap+h/2)]]))];
    for(let j=0;j<candidates.length;j++){
      const [dx,dy]=candidates[j];
      const cx=clamp(x+dx,w/2+4,W-w/2-4),cy=clamp(y+dy,titleY+17+h/2,keyY-12-h/2);
      const intersects=(u,v,r,s)=>Math.max(0,w*.5+r-Math.abs(cx-u))*Math.max(0,h*.5+s-Math.abs(cy-v));
      let cost=.8*j+Math.abs(x+dx-cx)+Math.abs(y+dy-cy);
      for(const [u,v]of p)cost+=intersects(u,v,13,13)*10;
      for(const o of used)cost+=intersects(o.cx,o.cy,o.w/2+2,h/2+1)*5;
      if(cost<best){best=cost;box={cx,cy,w,h}}
    }
    used.push(box);places[i]=box;
  }
  return places;
}
function constellation254(a,l){
  const b=a.d.groups[a.no],m=detailLayout254(a,b,l),{p,ww,hh,cy,titleY,keyY,hit}=m;
  const full=b.complete,short=l.short,thin=l.thin;
  const dt=save.settings.flash===false?5:Math.max(0,time-a.at);
  const tint=full?'#ffe59b':'#b0eaff',glow=full?'#ffaf50':'#76dcff';
  const n='第 '+fmt(b.no+1)+' 节',title=b.f.name;
  const th=short?17:thin?21:25;
  label(title,W*.5,titleY,th,full?'#ffe39a':WHITE,'center',850,W*.42);
  const gap=title.length*th*.51+(short?13:18);
  label(n,W/2-gap,titleY,short?12:15,'#c5d7fa','right',630,W/2-gap-9);
  label(full?'已点亮':b.done+' / '+b.words.length,W/2+gap,titleY,short?13:16,full?GOLD:CYAN,'left',730,W/2-gap-9);
  if(!short)label(full?'每颗星都是你掌握的单词':'点星星看词卡，掌握相邻的词就能连线',W/2,titleY+28,thin?13:14,'#cddcf8','center',640,W-22);
  g.save();
  g.lineCap='round';g.lineJoin='round';
  const elapsed=clamp(dt/st254.trace,0,1);
  for(let j=0;j<b.f.edges.length;j++){
    const [u,v]=b.f.edges[j],[x,y]=p[u],[xx,yy]=p[v],on=b.states[u].i>=3&&b.states[v].i>=3;
    g.setLineDash([3,6]);line([x,y,xx,yy],'#b7d5ff82',1.22);g.setLineDash([]);
    if(!on)continue;
    const f=clamp(elapsed*2.15-j/b.f.edges.length,0,1);
    if(f<=0)continue;
    const px=mix(x,xx,f),py=mix(y,yy,f),s=[x,y,px,py];
    for(const [width,opacity]of [[15,.055],[8,.11],[4,.22]])line(s,col(full?'#ffb650':'#f6c474',opacity),width);
    line(s,full?'#fff7d1':'#ffdf8f',full?2.5:1.8);
    if(f<1)flare254(px,py,6,WHITE);
    else if(full){
      const z=(time*.29+.36*j)%1;
      flare254(mix(x,xx,z),mix(y,yy,z),2.8,'#fff0b8',Math.sin(Math.PI*z));
    }
  }
  g.restore();
  const rr=clamp(Math.min(ww,hh)*.029,short?5.4:7.8,12.5);
  for(let i=0;i<p.length;i++){
    const [x,y]=p[i],w=b.words[i],s=b.states[i],c=s.color,id='skyStar253_'+w.id;
    const hot=hover===id||a.selectedId===w.id,r=rr*(hot?1.25:1)*(.95+.08*Math.sin(time*1.79+i*2.2));
    if(s.i>=3){
      const v=r*(full?1.45:1.08);
      haze(x,y,v*(full?5:3.2),col(glow,full?.48:.25));
      circle(x,y,v*1.27,null,col(c,.33),.9);
      flare254(x,y,v*1.08,c);
      if(full)flare254(x,y,v*.56,WHITE);
      if(s.i===4)circle(x,y,r*1.8,null,'#ffaadd',1.6);
    }else if(s.i){
      haze(x,y,r*2.6,col(c,.26));flare254(x,y,r*.77,c);
      circle(x,y,r*1.01,null,col(c,.77),1.25);
    }else{
      circle(x,y,r*1.03,'#101d42ce','#bdcdeaac',1.25);
      flare254(x,y,r*.39,c,.84);
    }
    if(hot)circle(x,y,r*(full?2.16:1.58),null,'#f1fcff',1.5);
    if(full&&dt<2){
      for(let j=0;j<5;j++){
        const f=clamp((dt-.4-i*.05)/1.1,0,1),t=j*TAU/5+i*2.5;
        const d=r*(1.6+f*4);if(f>0&&f<1)flare254(x+d*Math.cos(t),y+d*Math.sin(t),2.5,GOLD,Math.sin(f*Math.PI));
      }
    }
    const h=hit[i];
    area(id,w.word+' · '+s.name,x-h/2,y-h/2,h,h,()=>{a.selectedId=w.id;openWord25(w)});
  }
  if(a.show||a.selectedId||hover?.startsWith('skyStar253_')){
    const places=a.tags?.no===b.no?a.tags.boxes:detailTags254(b,m,l);
    a.tags={no:b.no,boxes:places};
    for(let i=0;i<p.length;i++){
      const w=b.words[i],s=b.states[i],id='skyStar253_'+w.id;
      if(!a.show&&hover!==id&&a.selectedId!==w.id)continue;
      const {cx,cy,w:width,h}=places[i];
      round20(cx-width/2,cy-h/2,width,h,h/2,'#07132cdd',col(s.color,.45),1);
      label(w.word,cx,cy+.3,h-9,s.i>=3?s.color:WHITE,'center',740,width-9,NUM);
    }
  }
  round20(Math.max(5,W*.5-296),keyY-14,Math.min(W-10,592),28,14,'#06122f96');
  nearLegend254(b,keyY,short);
}
function drawSky253(a){
  maxScroll=scrollYGame=0;
  if(a.dirty){
    a.d=sky253Data();a.dirty=false;a.layer=null;
  }
  const l=skyLayout254(),key=W+'x'+H+'@'+dpr;
  if(!a.bg||a.key!==key){
    a.key=key;a.layer=a.drag=a.tags=null;a.bg=buffer(night254,Math.min(dpr,1.55));
  }
  stamp(a.bg);motion254();
  if(a.map)drawAll254(a,l);else constellation254(a,l);
  skyNav254(a,l);
}


// 屏幕旋转或刘海安全区发生变化后，画布和所有触控区域使用同一个实际矩形。
persist();resize();
if(window.ResizeObserver)new ResizeObserver(()=>{
  const r=field29.getBoundingClientRect();
  if(Math.round(r.width)!==W||Math.round(r.height)!==H||r.left!==left29||r.top!==top29)resize();
}).observe(field29);
lastFrame=performance.now();requestAnimationFrame(frame);
document.getElementById('launch29')?.remove();
app29?.started();
