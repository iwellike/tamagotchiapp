// ╔══════════════════════════════════════════════════════════════════╗
// ║   🐾 TAMAGOTCHI PRO — Production-Grade React Native App         ║
// ║   Features: XP, Levels, Achievements, Shop, Mini-Games,         ║
// ║   Day/Night Cycle, Sickness, Evolution, Persistence             ║
// ╚══════════════════════════════════════════════════════════════════╝

import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Animated, Dimensions, Easing, Modal, Platform,
  ScrollView, StyleSheet, Text,
  TouchableOpacity, View, TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SW, height: SH } = Dimensions.get('window');
const STORAGE_KEY = 'tamagotchi_v4';

// ══════════════════════════════════════════════════════════
// 🎮 GAME CONSTANTS
// ══════════════════════════════════════════════════════════
const TICK_MS      = 7000;
const HUNGER_DECAY = 3;
const HAPPY_DECAY  = 2;
const ENERGY_DECAY = 1;
const HYGIENE_DECAY= 1;
const FEED_HUNGER  = 25;
const PLAY_HAPPY   = 20;
const PLAY_HUNGER  = 8;
const PLAY_ENERGY  = 12;
const SLEEP_ENERGY = 35;
const BATH_HYGIENE = 40;
const BATH_HAPPY   = 5;

// ══════════════════════════════════════════════════════════
// 🌟 EVOLUTION STAGES
// ══════════════════════════════════════════════════════════
const EVOLUTIONS = [
  { minXp:0,    stage:0, name:'Yumurta',   emoji:'🥚',  color:'#B0BEC5', desc:'Henüz doğmadı...' },
  { minXp:30,   stage:1, name:'Bebek',      emoji:'🐣',  color:'#A5D6A7', desc:'Yeni dünyaya geldi!' },
  { minXp:100,  stage:2, name:'Yavrukedi',  emoji:'🐱',  color:'#81D4FA', desc:'Meraklı ve oyuncu.' },
  { minXp:250,  stage:3, name:'Genç Kedi',  emoji:'😺',  color:'#CE93D8', desc:'Güçlenmeye başladı!' },
  { minXp:500,  stage:4, name:'Yetişkin',   emoji:'🐈',  color:'#FFCC80', desc:'Tam olgunlaştı.' },
  { minXp:900,  stage:5, name:'Usta Kedi',  emoji:'🐈‍⬛', color:'#EF9A9A', desc:'Efsanevi güç!' },
  { minXp:1500, stage:6, name:'Efsane 👑',  emoji:'🦁',  color:'#FFD54F', desc:'Maksimum evrim!' },
];

// ══════════════════════════════════════════════════════════
// 🏆 ACHIEVEMENTS (16 adet)
// ══════════════════════════════════════════════════════════
const ACHIEVEMENTS = [
  { id:'first_feed',    icon:'🍖', title:'Aşçı Çırak',         desc:'İlk kez besledin',                xpReward:20,  check:s=>s.totalFeeds>=1 },
  { id:'first_play',    icon:'🎮', title:'Oyun Başladı',        desc:'İlk kez oynadın',                 xpReward:20,  check:s=>s.totalPlays>=1 },
  { id:'first_bath',    icon:'🛁', title:'Temizlik Sevgisi',    desc:'İlk banyo yaptırdın',             xpReward:20,  check:s=>s.totalBaths>=1 },
  { id:'feed_10',       icon:'🍗', title:'Şef',                 desc:'10 kez besledin',                 xpReward:50,  check:s=>s.totalFeeds>=10 },
  { id:'feed_50',       icon:'🍳', title:'Michelin Yıldızı',    desc:'50 kez besledin',                 xpReward:150, check:s=>s.totalFeeds>=50 },
  { id:'play_10',       icon:'🕹️', title:'Oyuncu',              desc:'10 kez oynadın',                  xpReward:50,  check:s=>s.totalPlays>=10 },
  { id:'play_50',       icon:'🎯', title:'Pro Gamer',           desc:'50 kez oynadın',                  xpReward:150, check:s=>s.totalPlays>=50 },
  { id:'age_100',       icon:'⏰', title:'Hayatta Kalan',       desc:'100 tik geçirdin',                xpReward:100, check:s=>s.age>=100 },
  { id:'age_500',       icon:'🎂', title:'Asırlık',             desc:'500 tik hayatta kaldın',          xpReward:300, check:s=>s.age>=500 },
  { id:'happy_streak',  icon:'😍', title:'Mutlu Yuva',          desc:'Mutluluk 10 tik üst üste',       xpReward:80,  check:s=>s.maxHappyStreak>=10 },
  { id:'max_stats',     icon:'💯', title:'Mükemmel',            desc:'Tüm statlar aynı anda 90+',      xpReward:200, check:s=>s.hunger>=90&&s.happiness>=90&&s.energy>=90&&s.hygiene>=90 },
  { id:'evolution_3',   icon:'⭐', title:'Büyüme',              desc:"Evre 3'e evrimleşti",            xpReward:100, check:s=>s.xp>=250 },
  { id:'evolution_max', icon:'👑', title:'Efsane',              desc:'Maksimum evrimi tamamla',        xpReward:500, check:s=>s.xp>=1500 },
  { id:'coins_100',     icon:'💰', title:'Zengin',              desc:'100 coin topladın',              xpReward:60,  check:s=>s.totalCoinsEarned>=100 },
  { id:'shop_buy',      icon:'🛍️', title:'Alışveriş Gurusu',   desc:'İlk alışveriş',                  xpReward:30,  check:s=>s.totalPurchases>=1 },
  { id:'minigame_win',  icon:'🏅', title:'Mini Oyun Şampiyonu', desc:'Mini oyunu kazandın',            xpReward:50,  check:s=>s.miniGameWins>=1 },
];

// ══════════════════════════════════════════════════════════
// 🛒 SHOP ITEMS
// ══════════════════════════════════════════════════════════
const SHOP_ITEMS = [
  { id:'premium_food', icon:'🍣', name:'Premium Mama',       desc:'+40 tokluk',              price:15, type:'food',    value:40 },
  { id:'cake',         icon:'🎂', name:'Doğum Günü Pastası', desc:'+30 tokluk +20 mutluluk', price:25, type:'cake',    value:30 },
  { id:'toy_ball',     icon:'⚽', name:'Oyun Topu',          desc:'+35 mutluluk',            price:20, type:'toy',     value:35 },
  { id:'sparkle_toy',  icon:'✨', name:'Işıltılı Oyuncak',   desc:'+25 mutluluk +10 XP',    price:30, type:'sparkle', value:25 },
  { id:'energy_drink', icon:'⚡', name:'Enerji İçeceği',     desc:'+50 enerji',              price:20, type:'energy',  value:50 },
  { id:'bubble_bath',  icon:'🫧', name:'Köpüklü Banyo',      desc:'+60 temizlik',            price:18, type:'bath',    value:60 },
  { id:'xp_boost',     icon:'🌟', name:'XP Boost',           desc:'+50 XP anında',           price:40, type:'xp',      value:50 },
  { id:'coin_magnet',  icon:'🧲', name:'Coin Mıknatısı',     desc:'+30 coin',                price:25, type:'coins',   value:30 },
  { id:'medicine',     icon:'💊', name:'İlaç',               desc:'Hastalığı iyileştirir',   price:35, type:'medicine',value:0  },
];

// ══════════════════════════════════════════════════════════
// 😺 MOODS
// ══════════════════════════════════════════════════════════
const MOODS = {
  ecstatic: { label:'Coşkulu',  emoji:'🤩', cardBg:'#FFFDE7', accent:'#F9A825' },
  happy:    { label:'Mutlu',    emoji:'😸', cardBg:'#F9FBE7', accent:'#9CCC65' },
  neutral:  { label:'Normal',   emoji:'🐱', cardBg:'#E8F5E9', accent:'#66BB6A' },
  hungry:   { label:'Aç',       emoji:'😿', cardBg:'#FFF3E0', accent:'#FF7043' },
  dirty:    { label:'Kirli',    emoji:'🙀', cardBg:'#EFEBE9', accent:'#8D6E63' },
  sad:      { label:'Üzgün',    emoji:'😾', cardBg:'#E3F2FD', accent:'#5C6BC0' },
  tired:    { label:'Yorgun',   emoji:'😴', cardBg:'#EDE7F6', accent:'#AB47BC' },
  sleeping: { label:'Uyuyor',   emoji:'💤', cardBg:'#E8EAF6', accent:'#7986CB' },
  sick:     { label:'Hasta',    emoji:'🤒', cardBg:'#FCE4EC', accent:'#E91E63' },
  dead:     { label:'Öldü',     emoji:'💀', cardBg:'#ECEFF1', accent:'#607D8B' },
};

// ══════════════════════════════════════════════════════════
// 🌅 DAY/NIGHT
// ══════════════════════════════════════════════════════════
function getTimeOfDay() {
  const h = new Date().getHours();
  if (h>=6  && h<12) return { label:'Sabah',          emoji:'🌅', bonus:'hunger' };
  if (h>=12 && h<17) return { label:'Öğleden Sonra',  emoji:'☀️', bonus:'happy'  };
  if (h>=17 && h<21) return { label:'Akşam',          emoji:'🌆', bonus:'energy' };
  return                     { label:'Gece',           emoji:'🌙', bonus:'sleep'  };
}

// ══════════════════════════════════════════════════════════
// 🎲 MINI GAME
// ══════════════════════════════════════════════════════════
function MiniGameModal({ visible, onClose, onWin }) {
  const [target] = useState(()=>Math.floor(Math.random()*10)+1);
  const [guess,  setGuess] = useState('');
  const [hint,   setHint]  = useState('1-10 arası bir sayı tut!');
  const [tries,  setTries] = useState(3);
  const [done,   setDone]  = useState(false);
  const [won,    setWon]   = useState(false);

  const submit = () => {
    const n = parseInt(guess);
    if (isNaN(n)) { setHint('Lütfen bir sayı gir!'); return; }
    if (n === target) {
      setHint('🎉 Doğru! Kazandın!');
      setDone(true); setWon(true);
    } else {
      const left = tries - 1;
      setTries(left);
      if (left===0) { setHint(`❌ Kaybettin! Sayı ${target} idi.`); setDone(true); }
      else setHint(n<target ? `📈 Daha büyük! (${left} hak kaldı)` : `📉 Daha küçük! (${left} hak kaldı)`);
    }
    setGuess('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={mg.overlay}>
        <View style={mg.card}>
          <Text style={mg.title}>🎲 Mini Oyun</Text>
          <Text style={mg.sub}>1-10 arası sayıyı bul! (+30XP +10🪙)</Text>
          <Text style={mg.hint}>{hint}</Text>
          {!done && (
            <>
              <TextInput style={mg.input} keyboardType="number-pad"
                value={guess} onChangeText={setGuess}
                placeholder="Sayını gir..." placeholderTextColor="#B0BEC5" maxLength={2}/>
              <TouchableOpacity style={mg.btn} onPress={submit}>
                <Text style={mg.btnTxt}>Tahmin Et 🎯</Text>
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity
            style={[mg.btn, {backgroundColor: done&&won?'#4CAF50':'#607D8B', marginTop:6}]}
            onPress={()=>{ onClose(); if(won) onWin(); }}>
            <Text style={mg.btnTxt}>{done?(won?'🏆 Ödülü Al!':'😔 Kapat'):'Vazgeç'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
const mg = StyleSheet.create({
  overlay:{ flex:1, backgroundColor:'rgba(0,0,0,0.55)', justifyContent:'center', alignItems:'center' },
  card:   { backgroundColor:'#fff', borderRadius:28, padding:28, width:SW*0.82, alignItems:'center', gap:10 },
  title:  { fontSize:24, fontWeight:'900', color:'#263238' },
  sub:    { fontSize:13, color:'#78909C', fontWeight:'600', textAlign:'center' },
  hint:   { fontSize:16, color:'#455A64', fontWeight:'700', textAlign:'center', minHeight:28 },
  input:  { borderWidth:2, borderColor:'#B0BEC5', borderRadius:14, padding:12, fontSize:20,
             fontWeight:'800', color:'#263238', width:'100%', textAlign:'center' },
  btn:    { backgroundColor:'#5C6BC0', borderRadius:14, paddingVertical:14,
             paddingHorizontal:28, width:'100%', alignItems:'center' },
  btnTxt: { fontSize:15, fontWeight:'800', color:'#fff' },
});

// ══════════════════════════════════════════════════════════
// 🧩 SUB COMPONENTS
// ══════════════════════════════════════════════════════════
function StatBar({ label, value, color, icon }) {
  const anim = useRef(new Animated.Value(value)).current;
  useEffect(()=>{
    Animated.timing(anim,{toValue:value,duration:500,useNativeDriver:false,easing:Easing.out(Easing.cubic)}).start();
  },[value]);
  const clr = value>60?color:value>30?'#FFA726':'#EF5350';
  return (
    <View style={s.statRow}>
      <Text style={s.statIcon}>{icon}</Text>
      <Text style={s.statLabel}>{label}</Text>
      <View style={s.barTrack}>
        <Animated.View style={[s.barFill,{
          width:anim.interpolate({inputRange:[0,100],outputRange:['0%','100%']}),
          backgroundColor:clr,
        }]}/>
      </View>
      <Text style={[s.statNum,{color:clr}]}>{Math.round(value)}</Text>
    </View>
  );
}

function ActionBtn({ icon, label, color, onPress, disabled, coins }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => {
    Animated.sequence([
      Animated.timing(scale,{toValue:0.88,duration:80,useNativeDriver:true}),
      Animated.spring(scale,{toValue:1,useNativeDriver:true,bounciness:16}),
    ]).start();
    onPress();
  };
  return (
    <Animated.View style={[s.actionWrap,{transform:[{scale}]}]}>
      <TouchableOpacity onPress={press} disabled={disabled}
        style={[s.actionBtn,{backgroundColor:color,opacity:disabled?0.4:1}]}
        activeOpacity={0.85}>
        <Text style={s.actionIcon}>{icon}</Text>
        <Text style={s.actionLabel}>{label}</Text>
        {coins && <View style={s.coinBadge}><Text style={s.coinBadgeTxt}>+{coins}🪙</Text></View>}
      </TouchableOpacity>
    </Animated.View>
  );
}

function Particle({ emoji, onDone }) {
  const y   = useRef(new Animated.Value(0)).current;
  const op  = useRef(new Animated.Value(1)).current;
  const rot = useRef(new Animated.Value(0)).current;
  const x   = useRef((Math.random()-0.5)*120).current;
  useEffect(()=>{
    Animated.parallel([
      Animated.timing(y,  {toValue:-160,duration:1400,easing:Easing.out(Easing.quad),useNativeDriver:true}),
      Animated.timing(op, {toValue:0,   duration:1400,useNativeDriver:true}),
      Animated.timing(rot,{toValue:1,   duration:1400,useNativeDriver:true}),
    ]).start(onDone);
  },[]);
  const spin = rot.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']});
  return (
    <Animated.Text style={[s.particle,{transform:[{translateX:x},{translateY:y},{rotate:spin}],opacity:op}]}>
      {emoji}
    </Animated.Text>
  );
}

function Toast({ data, onDone }) {
  const slide = useRef(new Animated.Value(-220)).current;
  useEffect(()=>{
    Animated.sequence([
      Animated.spring(slide,{toValue:0,useNativeDriver:true,bounciness:14}),
      Animated.delay(2600),
      Animated.timing(slide,{toValue:-220,duration:350,useNativeDriver:true}),
    ]).start(onDone);
  },[]);
  return (
    <Animated.View style={[s.toast,{transform:[{translateY:slide}],backgroundColor:data.color||'#263238'}]}>
      <Text style={s.toastIcon}>{data.icon}</Text>
      <View style={{flex:1}}>
        <Text style={s.toastTag}>{data.tag||'BİLDİRİM'}</Text>
        <Text style={s.toastTitle}>{data.title}</Text>
        {data.sub?<Text style={s.toastSub}>{data.sub}</Text>:null}
      </View>
    </Animated.View>
  );
}

function EvolutionOverlay({ evo, onDone }) {
  const scale = useRef(new Animated.Value(0)).current;
  const op    = useRef(new Animated.Value(0)).current;
  const spin  = useRef(new Animated.Value(0)).current;
  useEffect(()=>{
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale,{toValue:1,useNativeDriver:true,bounciness:22}),
        Animated.timing(op,   {toValue:1,duration:400,useNativeDriver:true}),
        Animated.timing(spin, {toValue:1,duration:1000,useNativeDriver:true}),
      ]),
      Animated.delay(2200),
      Animated.timing(op,{toValue:0,duration:500,useNativeDriver:true}),
    ]).start(onDone);
  },[]);
  const rotate = spin.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']});
  return (
    <Animated.View style={[s.evoOverlay,{opacity:op}]}>
      <Animated.View style={[s.evoCard,{transform:[{scale}]}]}>
        <Animated.Text style={[s.evoEmoji,{transform:[{rotate}]}]}>{evo.emoji}</Animated.Text>
        <Text style={s.evoTitle}>EVRİM!</Text>
        <Text style={s.evoName}>{evo.name}</Text>
        <Text style={s.evoDesc}>{evo.desc}</Text>
        <View style={[s.evoBonusBadge,{backgroundColor:evo.color}]}>
          <Text style={s.evoBonusTxt}>+100 XP Bonusu! 🎁</Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

// ══════════════════════════════════════════════════════════
// 🐾 MAIN APP
// ══════════════════════════════════════════════════════════
const INIT = {
  petName:'Pamuk', hunger:60, happiness:60, energy:80, hygiene:75,
  age:0, xp:0, score:0, coins:10,
  totalFeeds:0, totalPlays:0, totalBaths:0, totalPurchases:0, miniGameWins:0,
  totalCoinsEarned:10, happyStreak:0, maxHappyStreak:0,
  unlockedAchievements:[], isDead:false, isSleeping:false, isSick:false, sickChance:0,
};

export default function App() {
  const [gs, setGs]             = useState(INIT);
  const [particles, setPart]    = useState([]);
  const [currentToast, setCT]   = useState(null);
  const [evoOverlay, setEvo]    = useState(null);
  const [tab, setTab]           = useState('home');
  const [showMG, setMG]         = useState(false);
  const [petAction, setPA]      = useState('idle');
  const [msg, setMsg]           = useState('Merhaba! Ben Pamuk 👋');
  const [nameEdit, setNE]       = useState(false);
  const [nameInput, setNI]      = useState('');

  const petBounce  = useRef(new Animated.Value(0)).current;
  const petShake   = useRef(new Animated.Value(0)).current;
  const petPulse   = useRef(new Animated.Value(1)).current;
  const prevEvo    = useRef(-1);
  const toastBusy  = useRef(false);
  const tqRef      = useRef([]);
  const pidRef     = useRef(0);

  // Idle pulse
  useEffect(()=>{
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(petPulse,{toValue:1.07,duration:950,useNativeDriver:true,easing:Easing.inOut(Easing.sin)}),
      Animated.timing(petPulse,{toValue:1.0, duration:950,useNativeDriver:true,easing:Easing.inOut(Easing.sin)}),
    ]));
    loop.start();
    return ()=>loop.stop();
  },[]);

  // Load
  useEffect(()=>{
    AsyncStorage.getItem(STORAGE_KEY).then(raw=>{
      if(raw){ try{ setGs(p=>({...INIT,...JSON.parse(raw)})); }catch{} }
    });
  },[]);

  // Save
  useEffect(()=>{ AsyncStorage.setItem(STORAGE_KEY,JSON.stringify(gs)); },[gs]);

  // TICK
  useEffect(()=>{
    if(gs.isDead) return;
    const id = setInterval(()=>{
      setGs(prev=>{
        if(prev.isDead) return prev;
        const sl  = prev.isSleeping;
        const tod = getTimeOfDay();
        let h  = Math.max(0, prev.hunger    - (sl?1:HUNGER_DECAY));
        let hp = Math.max(0, prev.happiness - (sl?0:HAPPY_DECAY+(prev.isSick?2:0)));
        let en = sl ? Math.min(100,prev.energy+SLEEP_ENERGY) : Math.max(0,prev.energy-ENERGY_DECAY);
        let hy = Math.max(0, prev.hygiene   - (sl?0:HYGIENE_DECAY));
        if(tod.bonus==='hunger'&&!sl) h  = Math.min(100,h+1);
        if(tod.bonus==='happy' &&!sl) hp = Math.min(100,hp+1);
        if(tod.bonus==='energy'&&!sl) en = Math.min(100,en+2);
        let isSick    = prev.isSick;
        let sickChance= prev.sickChance+(hy<20?3:hy<40?1:0);
        if(!isSick && sickChance>=30 && Math.random()<0.25){ isSick=true; sickChance=0; }
        if(isSick){ h=Math.max(0,h-5); hp=Math.max(0,hp-5); }
        const newAge  = prev.age+1;
        const coinGain= Math.floor((h+hp)/40)+(prev.maxHappyStreak>5?2:0);
        const newCoins= prev.coins+coinGain;
        const newXp   = prev.xp+2+(sl?0:1);
        const newScore= prev.score+Math.floor((h+hp+en+hy)/20);
        const tce     = prev.totalCoinsEarned+coinGain;
        const isHappy = h>=70&&hp>=70;
        const streak  = isHappy?prev.happyStreak+1:0;
        const maxStr  = Math.max(prev.maxHappyStreak,streak);
        const isDead  = h===0&&prev.hunger===0;
        const autoWake= sl&&en>=100;
        if(isDead)              setMsg('Pamuk çok aç oldu ve öldü... 💀');
        else if(isSick&&!prev.isSick) setMsg('Pamuk hasta oldu! Temizliğine dikkat! 🤒');
        else if(h<15)           setMsg('Pamuk çok aç... lütfen besle! 🍖😢');
        else if(hp<15)          setMsg('Pamuk mutsuz... onunla oyna! 🎮😢');
        else if(hy<15)          setMsg('Pamuk çok kirli! Banyo yaptır! 🛁');
        else if(en<10&&!sl)     setMsg('Pamuk yorgun... uyutmayı dene 💤');
        else if(autoWake)       setMsg('Pamuk uyandı! Dinlendi! ☀️');
        return {
          ...prev, hunger:h, happiness:hp, energy:en, hygiene:hy,
          age:newAge, xp:newXp, score:newScore, coins:newCoins,
          totalCoinsEarned:tce, happyStreak:streak, maxHappyStreak:maxStr,
          isDead, isSick, sickChance,
          isSleeping: autoWake?false:prev.isSleeping,
        };
      });
    }, TICK_MS);
    return ()=>clearInterval(id);
  },[gs.isDead]);

  // Achievements
  useEffect(()=>{
    const newOnes = ACHIEVEMENTS.filter(a=>!gs.unlockedAchievements.includes(a.id)&&a.check(gs));
    if(newOnes.length>0){
      setGs(p=>({
        ...p,
        unlockedAchievements:[...p.unlockedAchievements,...newOnes.map(a=>a.id)],
        xp:p.xp+newOnes.reduce((sum,a)=>sum+a.xpReward,0),
        score:p.score+newOnes.reduce((sum,a)=>sum+a.xpReward*3,0),
      }));
      newOnes.forEach(a=>pushToast({icon:a.icon,title:a.title,tag:'BAŞARIM AÇILDI!',sub:`+${a.xpReward} XP`,color:'#1B5E20'}));
    }
  },[gs.age,gs.totalFeeds,gs.totalPlays,gs.totalBaths,gs.miniGameWins,
     gs.maxHappyStreak,gs.xp,gs.hunger,gs.happiness,gs.energy,gs.hygiene,
     gs.totalCoinsEarned,gs.totalPurchases]);

  // Evolution
  useEffect(()=>{
    const cur = [...EVOLUTIONS].reverse().find(e=>gs.xp>=e.minXp);
    if(!cur) return;
    if(cur.stage>prevEvo.current && prevEvo.current>=0){
      setEvo(cur);
      setGs(p=>({...p,xp:p.xp+100}));
    }
    prevEvo.current = cur.stage;
  },[gs.xp]);

  function pushToast(data){
    tqRef.current.push(data);
    drainToasts();
  }
  function drainToasts(){
    if(toastBusy.current||tqRef.current.length===0) return;
    toastBusy.current=true;
    setCT(tqRef.current.shift());
  }
  function onToastDone(){ setCT(null); toastBusy.current=false; setTimeout(drainToasts,300); }

  function doBounce(){
    Animated.sequence([
      Animated.timing(petBounce,{toValue:-30,duration:140,useNativeDriver:true}),
      Animated.spring(petBounce,{toValue:0,useNativeDriver:true,bounciness:18}),
    ]).start();
  }
  function doShake(){
    Animated.sequence([
      Animated.timing(petShake,{toValue:-12,duration:55,useNativeDriver:true}),
      Animated.timing(petShake,{toValue: 12,duration:55,useNativeDriver:true}),
      Animated.timing(petShake,{toValue: -8,duration:50,useNativeDriver:true}),
      Animated.timing(petShake,{toValue:  0,duration:50,useNativeDriver:true}),
    ]).start();
  }
  function spawn(emojis){ setPart(p=>[...p,...emojis.map(e=>({id:pidRef.current++,emoji:e}))]); }
  function removePart(id){ setPart(p=>p.filter(x=>x.id!==id)); }
  function tempAction(a,ms=1500){ setPA(a); setTimeout(()=>setPA('idle'),ms); }

  // ── ACTIONS ──
  const feed = useCallback(()=>{
    if(gs.isDead||gs.isSleeping) return;
    if(gs.hunger>=100){ setMsg('Pamuk zaten tok! 🙅'); doShake(); return; }
    setGs(p=>({...p,hunger:Math.min(100,p.hunger+FEED_HUNGER),xp:p.xp+5,score:p.score+15,totalFeeds:p.totalFeeds+1,coins:p.coins+1,totalCoinsEarned:p.totalCoinsEarned+1}));
    setMsg('Pamuk yiyor... 😋 Nom nom nom!');
    tempAction('eating'); doBounce(); spawn(['🍗','⭐','✨','🌟']);
  },[gs.isDead,gs.isSleeping,gs.hunger]);

  const play = useCallback(()=>{
    if(gs.isDead||gs.isSleeping) return;
    if(gs.hunger<20){ setMsg('Önce yemek! 🍖'); doShake(); return; }
    if(gs.energy<10){ setMsg('Çok yorgun! 💤'); doShake(); return; }
    setGs(p=>({...p,happiness:Math.min(100,p.happiness+PLAY_HAPPY),hunger:Math.max(0,p.hunger-PLAY_HUNGER),energy:Math.max(0,p.energy-PLAY_ENERGY),xp:p.xp+8,score:p.score+25,totalPlays:p.totalPlays+1,coins:p.coins+2,totalCoinsEarned:p.totalCoinsEarned+2}));
    setMsg('Pamuk seninle oynuyor! 🎮');
    tempAction('playing'); doBounce(); spawn(['🎮','💫','🌈','❤️','🎊']);
  },[gs.isDead,gs.isSleeping,gs.hunger,gs.energy]);

  const bath = useCallback(()=>{
    if(gs.isDead||gs.isSleeping) return;
    if(gs.hygiene>=95){ setMsg('Pamuk zaten tertemiz! 🧼'); doShake(); return; }
    setGs(p=>({...p,hygiene:Math.min(100,p.hygiene+BATH_HYGIENE),happiness:Math.min(100,p.happiness+BATH_HAPPY),isSick:p.hygiene+BATH_HYGIENE>=60?false:p.isSick,xp:p.xp+6,score:p.score+18,totalBaths:p.totalBaths+1,coins:p.coins+1,totalCoinsEarned:p.totalCoinsEarned+1}));
    setMsg('Pamuk banyo yaptı! 🛁 Çıkır çıkır!');
    tempAction('bathing'); doBounce(); spawn(['🛁','🫧','💧','✨','🧼']);
  },[gs.isDead,gs.isSleeping,gs.hygiene]);

  const toggleSleep = useCallback(()=>{
    if(gs.isDead) return;
    if(gs.isSleeping){ setGs(p=>({...p,isSleeping:false})); setMsg('Pamuk uyandı! ☀️'); setPA('idle'); }
    else { setGs(p=>({...p,isSleeping:true})); setMsg('Pamuk uyuyor... 😴 Ssshhh!'); tempAction('sleeping',999999); }
  },[gs.isDead,gs.isSleeping]);

  const revive = useCallback(()=>{
    setGs({...INIT,petName:gs.petName});
    prevEvo.current=-1;
    setMsg('Pamuk yeniden doğdu! 🌱');
    setPA('idle');
    pushToast({icon:'🌱',title:'Yeniden Doğuş!',tag:'OYUN',sub:'Baştan başlıyorsun',color:'#2E7D32'});
  },[gs.petName]);

  const useItem = useCallback((item)=>{
    if(gs.isDead) return;
    if(gs.coins<item.price){ setMsg('Yeterli coin yok! 🪙'); doShake(); return; }
    setGs(p=>{
      let n={...p,coins:p.coins-item.price,totalPurchases:p.totalPurchases+1,xp:p.xp+3};
      if(item.type==='food')    n.hunger    =Math.min(100,p.hunger+item.value);
      if(item.type==='cake')   {n.hunger    =Math.min(100,p.hunger+item.value);n.happiness=Math.min(100,p.happiness+20);}
      if(item.type==='toy')     n.happiness =Math.min(100,p.happiness+item.value);
      if(item.type==='sparkle'){n.happiness =Math.min(100,p.happiness+item.value);n.xp+=10;}
      if(item.type==='energy')  n.energy    =Math.min(100,p.energy+item.value);
      if(item.type==='bath')    n.hygiene   =Math.min(100,p.hygiene+item.value);
      if(item.type==='xp')      n.xp       +=item.value;
      if(item.type==='coins')  {n.coins    +=item.value;n.totalCoinsEarned+=item.value;}
      if(item.type==='medicine')n.isSick    =false;
      return n;
    });
    setMsg(`${item.icon} ${item.name} kullanıldı!`);
    doBounce(); spawn([item.icon,'✨','⭐']);
    pushToast({icon:item.icon,title:item.name+' kullanıldı!',tag:'SHOP',color:'#4A148C'});
  },[gs.isDead,gs.coins]);

  const onMGWin = useCallback(()=>{
    setGs(p=>({...p,happiness:Math.min(100,p.happiness+25),xp:p.xp+30,score:p.score+80,coins:p.coins+10,totalCoinsEarned:p.totalCoinsEarned+10,miniGameWins:p.miniGameWins+1}));
    setMsg('Mini oyunu kazandın! 🏆');
    doBounce(); spawn(['🏆','🎉','⭐','💫','🌟']);
    pushToast({icon:'🏆',title:'Mini Oyun Kazanıldı!',tag:'OYUN',sub:'+30 XP  +10🪙',color:'#BF360C'});
  },[]);

  // Derived
  const evo     = useMemo(()=>[...EVOLUTIONS].reverse().find(e=>gs.xp>=e.minXp)||EVOLUTIONS[0],[gs.xp]);
  const nextEvo = useMemo(()=>EVOLUTIONS[evo.stage+1],[evo]);
  const evoPct  = useMemo(()=>nextEvo?(gs.xp-evo.minXp)/(nextEvo.minXp-evo.minXp):1,[gs.xp,evo,nextEvo]);
  const mood    = useMemo(()=>{
    if(gs.isDead)     return 'dead';
    if(gs.isSleeping) return 'sleeping';
    if(gs.isSick)     return 'sick';
    if(gs.hygiene<25) return 'dirty';
    if(gs.energy<20)  return 'tired';
    if(gs.hunger<25)  return 'hungry';
    if(gs.happiness<25)return 'sad';
    if(gs.hunger>=80&&gs.happiness>=80)return 'ecstatic';
    if(gs.hunger>=65&&gs.happiness>=65)return 'happy';
    return 'neutral';
  },[gs]);
  const moodObj = MOODS[mood];
  const petEmoji= useMemo(()=>{
    if(petAction==='eating')  return '😸';
    if(petAction==='playing') return '🙀';
    if(petAction==='bathing') return '🚿';
    if(petAction==='sleeping')return '😴';
    return evo.emoji;
  },[petAction,evo]);
  const tod = getTimeOfDay();
  const unlocked = gs.unlockedAchievements.length;

  // ── HOME TAB ──
  const HomeTab = ()=>(
    <>
      <View style={s.petArea}>
        <View style={s.particleBox} pointerEvents="none">
          {particles.map(p=><Particle key={p.id} emoji={p.emoji} onDone={()=>removePart(p.id)}/>)}
        </View>
        <Animated.View style={[s.petBubble,{
          borderColor:moodObj.accent,
          transform:[{translateY:petBounce},{translateX:petShake},{scale:petPulse}],
        }]}>
          <Text style={s.petEmojiTxt}>{petEmoji}</Text>
        </Animated.View>
        <View style={[s.moodPill,{backgroundColor:moodObj.accent}]}>
          <Text style={s.moodPillTxt}>{moodObj.emoji} {moodObj.label}</Text>
        </View>
      </View>

      <View style={[s.msgBox,{borderLeftColor:moodObj.accent}]}>
        <Text style={s.msgTxt}>{msg}</Text>
      </View>

      {gs.isSick&&(
        <View style={s.sickBanner}>
          <Text style={s.sickTxt}>🤒 Hasta! Mağazadan ilaç al veya banyo yaptır!</Text>
        </View>
      )}

      <View style={s.card}>
        <StatBar label="Tokluk"   value={gs.hunger}    color="#66BB6A" icon="🍖"/>
        <StatBar label="Mutluluk" value={gs.happiness} color="#AB47BC" icon="💛"/>
        <StatBar label="Enerji"   value={gs.energy}    color="#29B6F6" icon="⚡"/>
        <StatBar label="Temizlik" value={gs.hygiene}   color="#26C6DA" icon="🛁"/>
      </View>

      {gs.isDead ? (
        <TouchableOpacity style={s.reviveBtn} onPress={revive}>
          <Text style={s.reviveTxt}>🌱 Yeniden Doğur</Text>
        </TouchableOpacity>
      ):(
        <>
          <View style={s.btnRow}>
            <ActionBtn icon="🍖" label="Besle"  color="#FF7043" coins={1} onPress={feed}
              disabled={gs.hunger>=100||gs.isSleeping}/>
            <ActionBtn icon="🎮" label="Oyna"   color="#8E24AA" coins={2} onPress={play}
              disabled={gs.hunger<20||gs.energy<10||gs.isSleeping}/>
          </View>
          <View style={s.btnRow}>
            <ActionBtn icon="🛁" label="Banyo"  color="#0097A7" coins={1} onPress={bath}
              disabled={gs.hygiene>=95||gs.isSleeping}/>
            <ActionBtn icon={gs.isSleeping?'☀️':'💤'} label={gs.isSleeping?'Uyandır':'Uyut'}
              color={gs.isSleeping?'#F9A825':'#3949AB'} onPress={toggleSleep} disabled={false}/>
          </View>
          <TouchableOpacity style={[s.miniGameBtn,{backgroundColor:moodObj.accent}]} onPress={()=>setMG(true)}>
            <Text style={s.miniGameTxt}>🎲 Mini Oyun Oyna  · +30XP · +10🪙</Text>
          </TouchableOpacity>
        </>
      )}
    </>
  );

  // ── STATS TAB ──
  const StatsTab = ()=>(
    <View style={s.card}>
      <Text style={s.cardTitle}>📊 İstatistikler</Text>
      {[
        {icon:'🍖',label:'Toplam Besleme',    val:gs.totalFeeds},
        {icon:'🎮',label:'Toplam Oyun',       val:gs.totalPlays},
        {icon:'🛁',label:'Toplam Banyo',      val:gs.totalBaths},
        {icon:'🏆',label:'Mini Oyun Galibi',  val:gs.miniGameWins},
        {icon:'🔥',label:'Max Mutlu Seri',    val:gs.maxHappyStreak},
        {icon:'🪙',label:'Kazanılan Coin',    val:gs.totalCoinsEarned},
        {icon:'🛍️',label:'Alışveriş Sayısı', val:gs.totalPurchases},
        {icon:'⏰',label:'Yaş (tik)',         val:gs.age},
        {icon:'⭐',label:'Toplam XP',         val:gs.xp},
        {icon:'🏅',label:'Toplam Puan',       val:gs.score},
      ].map(item=>(
        <View key={item.label} style={s.statItem}>
          <Text style={s.siIcon}>{item.icon}</Text>
          <Text style={s.siLabel}>{item.label}</Text>
          <Text style={s.siVal}>{item.val.toLocaleString()}</Text>
        </View>
      ))}
    </View>
  );

  // ── SHOP TAB ──
  const ShopTab = ()=>(
    <View style={s.card}>
      <View style={s.shopHead}>
        <Text style={s.cardTitle}>🛒 Mağaza</Text>
        <View style={s.coinDisp}><Text style={s.coinDispTxt}>🪙 {gs.coins}</Text></View>
      </View>
      <Text style={s.shopSub}>Pamuk'un ihtiyaçlarını karşıla!</Text>
      {SHOP_ITEMS.map(item=>(
        <TouchableOpacity key={item.id}
          style={[s.shopItem,gs.coins<item.price&&{opacity:0.45}]}
          onPress={()=>useItem(item)}
          disabled={gs.coins<item.price||gs.isDead}>
          <Text style={s.shopIcon}>{item.icon}</Text>
          <View style={{flex:1}}>
            <Text style={s.shopName}>{item.name}</Text>
            <Text style={s.shopDesc}>{item.desc}</Text>
          </View>
          <View style={[s.priceTag,{backgroundColor:gs.coins>=item.price?'#FFA000':'#B0BEC5'}]}>
            <Text style={s.priceTxt}>🪙{item.price}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  // ── ACHIEVEMENTS TAB ──
  const AchTab = ()=>(
    <View style={s.card}>
      <View style={s.achHead}>
        <Text style={s.cardTitle}>🏆 Başarımlar</Text>
        <View style={s.achBadge}><Text style={s.achBadgeTxt}>{unlocked}/{ACHIEVEMENTS.length}</Text></View>
      </View>
      <View style={s.barTrack}>
        <View style={[s.barFill,{width:`${(unlocked/ACHIEVEMENTS.length)*100}%`,backgroundColor:'#FFB300'}]}/>
      </View>
      <Text style={s.achPct}>{Math.round((unlocked/ACHIEVEMENTS.length)*100)}% tamamlandı</Text>
      {ACHIEVEMENTS.map(a=>{
        const done = gs.unlockedAchievements.includes(a.id);
        return (
          <View key={a.id} style={[s.achRow,{opacity:done?1:0.38}]}>
            <Text style={s.achRowIcon}>{a.icon}</Text>
            <View style={{flex:1}}>
              <Text style={s.achRowTitle}>{a.title}</Text>
              <Text style={s.achRowDesc}>{a.desc}</Text>
            </View>
            <View style={[s.achXpB,{backgroundColor:done?'#4CAF50':'#B0BEC5'}]}>
              <Text style={s.achXpTxt}>+{a.xpReward}XP</Text>
            </View>
            {done&&<Text style={{fontSize:18,marginLeft:4}}>✅</Text>}
          </View>
        );
      })}
    </View>
  );

  return (
    <View style={[s.root,{backgroundColor:moodObj.cardBg}]}>
      <StatusBar style="dark"/>
      {evoOverlay&&<EvolutionOverlay evo={evoOverlay} onDone={()=>setEvo(null)}/>}
      {currentToast&&<Toast data={currentToast} onDone={onToastDone}/>}
      <MiniGameModal visible={showMG} onClose={()=>setMG(false)} onWin={onMGWin}/>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={s.header}>
          <View style={{flex:1}}>
            <TouchableOpacity onPress={()=>{setNE(true);setNI(gs.petName);}}>
              <Text style={s.petName}>{gs.petName} ✏️</Text>
            </TouchableOpacity>
            <Text style={s.petSub}>{evo.name} · {gs.age} tik · {tod.emoji} {tod.label}</Text>
          </View>
          <View style={s.headerRight}>
            <View style={s.coinBox}><Text style={s.coinTxt}>🪙 {gs.coins}</Text></View>
            <View style={s.scoreBox}>
              <Text style={s.scoreNum}>{gs.score.toLocaleString()}</Text>
              <Text style={s.scoreLbl}>PUAN</Text>
            </View>
          </View>
        </View>

        {/* EVO BAR */}
        <View style={s.evoRow}>
          <View style={[s.evoBadgeS,{backgroundColor:evo.color}]}>
            <Text style={s.evoBadgeSTxt}>{evo.emoji} {evo.name}</Text>
          </View>
          <View style={s.xpTrack}>
            <View style={[s.xpFill,{width:`${evoPct*100}%`,backgroundColor:evo.color}]}/>
          </View>
          {nextEvo?<Text style={s.xpLbl}>{gs.xp}/{nextEvo.minXp}</Text>:<Text style={s.xpLbl}>MAX ✨</Text>}
        </View>

        {/* TABS */}
        <View style={s.tabBar}>
          {[['home','🏠','Ana'],['stats','📊','Stats'],['shop','🛒','Shop'],['achievements','🏆','Başarım']].map(([key,icon,lbl])=>(
            <TouchableOpacity key={key} style={[s.tabBtn,tab===key&&s.tabBtnActive]} onPress={()=>setTab(key)}>
              <Text style={s.tabIcon}>{icon}</Text>
              <Text style={[s.tabLbl,{color:tab===key?'#263238':'#B0BEC5'}]}>{lbl}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab==='home'&&<HomeTab/>}
        {tab==='stats'&&<StatsTab/>}
        {tab==='shop'&&<ShopTab/>}
        {tab==='achievements'&&<AchTab/>}

        <View style={{height:48}}/>
      </ScrollView>

      {/* NAME MODAL */}
      <Modal visible={nameEdit} transparent animationType="fade" onRequestClose={()=>setNE(false)}>
        <View style={s.nameOverlay}>
          <View style={s.nameCard}>
            <Text style={s.nameTitle}>🐾 İsim Değiştir</Text>
            <TextInput style={s.nameInput} value={nameInput} onChangeText={setNI}
              maxLength={12} placeholder="Yeni isim..." placeholderTextColor="#B0BEC5" autoFocus/>
            <View style={{flexDirection:'row',gap:10}}>
              <TouchableOpacity style={[s.nameBtn,{backgroundColor:'#607D8B',flex:1}]} onPress={()=>setNE(false)}>
                <Text style={s.nameBtnTxt}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.nameBtn,{backgroundColor:'#4CAF50',flex:1}]} onPress={()=>{
                if(nameInput.trim()) setGs(p=>({...p,petName:nameInput.trim()}));
                setNE(false);
              }}>
                <Text style={s.nameBtnTxt}>Kaydet ✅</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// 🎨 STYLES
// ══════════════════════════════════════════════════════════
const s = StyleSheet.create({
  root:   {flex:1},
  scroll: {padding:20, paddingTop:Platform.OS==='ios'?64:44},

  header:     {flexDirection:'row',alignItems:'flex-start',marginBottom:12},
  petName:    {fontSize:26,fontWeight:'900',color:'#263238',letterSpacing:-0.5},
  petSub:     {fontSize:12,color:'#78909C',fontWeight:'600',marginTop:3},
  headerRight:{alignItems:'flex-end',gap:6},
  coinBox:    {backgroundColor:'rgba(255,179,0,0.18)',borderRadius:12,paddingHorizontal:12,paddingVertical:5},
  coinTxt:    {fontSize:14,fontWeight:'800',color:'#FF8F00'},
  scoreBox:   {backgroundColor:'rgba(0,0,0,0.07)',borderRadius:14,paddingHorizontal:14,paddingVertical:7,alignItems:'flex-end'},
  scoreNum:   {fontSize:20,fontWeight:'900',color:'#263238'},
  scoreLbl:   {fontSize:9,color:'#90A4AE',fontWeight:'800',letterSpacing:1.5},

  evoRow:      {flexDirection:'row',alignItems:'center',gap:8,marginBottom:14},
  evoBadgeS:   {borderRadius:20,paddingHorizontal:10,paddingVertical:5},
  evoBadgeSTxt:{fontSize:12,fontWeight:'800',color:'#fff'},
  xpTrack:    {flex:1,height:8,backgroundColor:'rgba(0,0,0,0.1)',borderRadius:4,overflow:'hidden'},
  xpFill:     {height:'100%',borderRadius:4},
  xpLbl:      {fontSize:10,fontWeight:'800',color:'#90A4AE',width:58,textAlign:'right'},

  tabBar:     {flexDirection:'row',backgroundColor:'rgba(0,0,0,0.07)',borderRadius:20,padding:4,marginBottom:16,gap:4},
  tabBtn:     {flex:1,alignItems:'center',paddingVertical:9,borderRadius:16,gap:2},
  tabBtnActive:{backgroundColor:'#fff',shadowColor:'#000',shadowOffset:{width:0,height:2},shadowOpacity:0.1,shadowRadius:6,elevation:3},
  tabIcon:    {fontSize:18},
  tabLbl:     {fontSize:9,fontWeight:'800'},

  petArea:    {alignItems:'center',marginBottom:16,position:'relative',paddingVertical:10},
  petBubble:  {width:170,height:170,borderRadius:85,backgroundColor:'rgba(255,255,255,0.82)',alignItems:'center',justifyContent:'center',shadowColor:'#000',shadowOffset:{width:0,height:10},shadowOpacity:0.15,shadowRadius:24,elevation:10,borderWidth:3},
  petEmojiTxt:{fontSize:90},
  moodPill:   {borderRadius:20,paddingHorizontal:18,paddingVertical:7,marginTop:10},
  moodPillTxt:{fontSize:13,fontWeight:'800',color:'#fff'},
  particleBox:{position:'absolute',width:'100%',height:'100%',alignItems:'center',justifyContent:'center'},
  particle:   {position:'absolute',fontSize:24},

  msgBox:     {backgroundColor:'rgba(255,255,255,0.88)',borderRadius:18,padding:14,marginBottom:14,borderLeftWidth:4,shadowColor:'#000',shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:8,elevation:3},
  msgTxt:     {fontSize:14,color:'#455A64',fontWeight:'600',lineHeight:20},

  sickBanner: {backgroundColor:'#FCE4EC',borderRadius:14,padding:12,marginBottom:12,borderLeftWidth:4,borderLeftColor:'#E91E63'},
  sickTxt:    {fontSize:13,fontWeight:'700',color:'#880E4F'},

  card:       {backgroundColor:'rgba(255,255,255,0.82)',borderRadius:22,padding:16,marginBottom:16,shadowColor:'#000',shadowOffset:{width:0,height:2},shadowOpacity:0.07,shadowRadius:10,elevation:3,gap:10},
  cardTitle:  {fontSize:16,fontWeight:'900',color:'#263238',marginBottom:4},

  statRow:    {flexDirection:'row',alignItems:'center',gap:8},
  statIcon:   {fontSize:16,width:22},
  statLabel:  {width:68,fontSize:12,fontWeight:'700',color:'#546E7A'},
  barTrack:   {flex:1,height:10,backgroundColor:'#ECEFF1',borderRadius:5,overflow:'hidden'},
  barFill:    {height:'100%',borderRadius:5},
  statNum:    {width:28,textAlign:'right',fontSize:11,fontWeight:'800'},

  btnRow:     {flexDirection:'row',gap:10,marginBottom:10},
  actionWrap: {flex:1},
  actionBtn:  {alignItems:'center',paddingVertical:16,borderRadius:22,shadowColor:'#000',shadowOffset:{width:0,height:6},shadowOpacity:0.18,shadowRadius:14,elevation:7,position:'relative'},
  actionIcon: {fontSize:28,marginBottom:4},
  actionLabel:{fontSize:13,fontWeight:'900',color:'#fff',letterSpacing:0.3},
  coinBadge:  {position:'absolute',top:6,right:8,backgroundColor:'rgba(255,255,255,0.25)',borderRadius:10,paddingHorizontal:6,paddingVertical:2},
  coinBadgeTxt:{fontSize:10,fontWeight:'800',color:'#fff'},

  reviveBtn:  {backgroundColor:'#4CAF50',borderRadius:22,padding:20,alignItems:'center',marginBottom:16,shadowColor:'#4CAF50',shadowOffset:{width:0,height:6},shadowOpacity:0.35,shadowRadius:14,elevation:7},
  reviveTxt:  {fontSize:17,fontWeight:'900',color:'#fff'},

  miniGameBtn:{borderRadius:18,paddingVertical:14,alignItems:'center',marginBottom:16,shadowColor:'#000',shadowOffset:{width:0,height:4},shadowOpacity:0.15,shadowRadius:10,elevation:5},
  miniGameTxt:{fontSize:13,fontWeight:'800',color:'#fff'},

  statItem:   {flexDirection:'row',alignItems:'center',paddingVertical:9,borderBottomWidth:1,borderBottomColor:'#F0F0F0'},
  siIcon:     {fontSize:20,width:30},
  siLabel:    {flex:1,fontSize:13,fontWeight:'700',color:'#546E7A'},
  siVal:      {fontSize:17,fontWeight:'900',color:'#263238'},

  shopHead:   {flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  shopSub:    {fontSize:12,color:'#90A4AE',fontWeight:'600',marginBottom:4},
  coinDisp:   {backgroundColor:'#FFF9C4',borderRadius:12,paddingHorizontal:12,paddingVertical:5},
  coinDispTxt:{fontSize:15,fontWeight:'900',color:'#F9A825'},
  shopItem:   {flexDirection:'row',alignItems:'center',gap:12,backgroundColor:'#FAFAFA',borderRadius:16,padding:12,borderWidth:1,borderColor:'#F0F0F0'},
  shopIcon:   {fontSize:30},
  shopName:   {fontSize:14,fontWeight:'800',color:'#263238'},
  shopDesc:   {fontSize:11,color:'#90A4AE',fontWeight:'600',marginTop:2},
  priceTag:   {borderRadius:12,paddingHorizontal:10,paddingVertical:6},
  priceTxt:   {fontSize:12,fontWeight:'900',color:'#fff'},

  achHead:    {flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  achBadge:   {backgroundColor:'#FFB300',borderRadius:12,paddingHorizontal:10,paddingVertical:3},
  achBadgeTxt:{fontSize:12,fontWeight:'800',color:'#fff'},
  achPct:     {fontSize:11,color:'#90A4AE',fontWeight:'700',marginBottom:4},
  achRow:     {flexDirection:'row',alignItems:'center',gap:10,paddingVertical:10,borderBottomWidth:1,borderBottomColor:'#F0F0F0'},
  achRowIcon: {fontSize:26},
  achRowTitle:{fontSize:14,fontWeight:'800',color:'#263238'},
  achRowDesc: {fontSize:11,color:'#90A4AE',marginTop:2},
  achXpB:     {borderRadius:10,paddingHorizontal:8,paddingVertical:4},
  achXpTxt:   {fontSize:10,fontWeight:'800',color:'#fff'},

  toast:      {position:'absolute',top:Platform.OS==='ios'?60:40,left:16,right:16,zIndex:999,borderRadius:22,padding:16,flexDirection:'row',alignItems:'center',gap:14,shadowColor:'#000',shadowOffset:{width:0,height:10},shadowOpacity:0.3,shadowRadius:24,elevation:14},
  toastIcon:  {fontSize:38},
  toastTag:   {fontSize:9,fontWeight:'900',color:'rgba(255,255,255,0.65)',letterSpacing:2},
  toastTitle: {fontSize:16,fontWeight:'900',color:'#fff',marginTop:2},
  toastSub:   {fontSize:11,color:'rgba(255,255,255,0.75)',marginTop:2},

  evoOverlay: {...StyleSheet.absoluteFillObject,backgroundColor:'rgba(0,0,0,0.65)',alignItems:'center',justifyContent:'center',zIndex:998},
  evoCard:    {backgroundColor:'#fff',borderRadius:32,padding:36,alignItems:'center',gap:10,shadowColor:'#000',shadowOffset:{width:0,height:20},shadowOpacity:0.3,shadowRadius:40,elevation:24},
  evoEmoji:   {fontSize:72},
  evoTitle:   {fontSize:20,fontWeight:'900',color:'#263238',letterSpacing:2},
  evoName:    {fontSize:28,fontWeight:'900',color:'#FF7043'},
  evoDesc:    {fontSize:14,color:'#78909C',fontWeight:'600',textAlign:'center'},
  evoBonusBadge:{borderRadius:20,paddingHorizontal:20,paddingVertical:8,marginTop:6},
  evoBonusTxt:{fontSize:14,fontWeight:'800',color:'#fff'},

  nameOverlay:{flex:1,backgroundColor:'rgba(0,0,0,0.5)',justifyContent:'center',alignItems:'center'},
  nameCard:   {backgroundColor:'#fff',borderRadius:28,padding:28,width:SW*0.82,gap:14},
  nameTitle:  {fontSize:20,fontWeight:'900',color:'#263238',textAlign:'center'},
  nameInput:  {borderWidth:2,borderColor:'#B0BEC5',borderRadius:16,padding:14,fontSize:18,fontWeight:'700',color:'#263238'},
  nameBtn:    {borderRadius:14,paddingVertical:14,alignItems:'center'},
  nameBtnTxt: {fontSize:15,fontWeight:'800',color:'#fff'},
});
