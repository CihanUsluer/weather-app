import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE = 'https://api.openweathermap.org/data/2.5';
const GEO  = 'https://api.openweathermap.org/geo/1.0';

const getTheme = (id = 800, isNight = false) => {
  if (isNight) return { bg:['#0a0e1a','#0d1117','#111827'], card:'rgba(255,255,255,0.06)', border:'rgba(255,255,255,0.09)', accent:'#818cf8', accentBg:'rgba(129,140,248,0.12)', text:'#f1f5f9', sub:'rgba(241,245,249,0.45)' };
  if (id>=200&&id<300) return { bg:['#0f0c29','#1a1a3e','#16213e'], card:'rgba(255,255,255,0.07)', border:'rgba(250,204,21,0.18)', accent:'#fbbf24', accentBg:'rgba(251,191,36,0.1)', text:'#fef3c7', sub:'rgba(254,243,199,0.45)' };
  if (id>=300&&id<600) return { bg:['#0c1445','#163560','#0f4c75'], card:'rgba(255,255,255,0.08)', border:'rgba(96,165,250,0.18)', accent:'#60a5fa', accentBg:'rgba(96,165,250,0.1)', text:'#dbeafe', sub:'rgba(219,234,254,0.45)' };
  if (id>=600&&id<700) return { bg:['#dde8f5','#c8d8ec','#b8cce0'], card:'rgba(255,255,255,0.5)', border:'rgba(255,255,255,0.8)', accent:'#2563eb', accentBg:'rgba(37,99,235,0.08)', text:'#1e3a5f', sub:'rgba(30,58,95,0.5)' };
  if (id>=700&&id<800) return { bg:['#374151','#4b5563','#6b7280'], card:'rgba(255,255,255,0.1)', border:'rgba(255,255,255,0.15)', accent:'#e5e7eb', accentBg:'rgba(229,231,235,0.1)', text:'#f9fafb', sub:'rgba(249,250,251,0.5)' };
  if (id>800)  return { bg:['#1e3a5f','#2d5282','#3b6998'], card:'rgba(255,255,255,0.09)', border:'rgba(147,197,253,0.15)', accent:'#93c5fd', accentBg:'rgba(147,197,253,0.1)', text:'#eff6ff', sub:'rgba(239,246,255,0.5)' };
  return { bg:['#b45309','#d97706','#f59e0b'], card:'rgba(255,255,255,0.16)', border:'rgba(255,255,255,0.28)', accent:'#7c2d12', accentBg:'rgba(124,45,18,0.1)', text:'#1c0a00', sub:'rgba(28,10,0,0.5)' };
};

const getEmoji = (id=800, night=false) => {
  if (id>=200&&id<300) return '⛈️';
  if (id>=300&&id<400) return '🌦️';
  if (id>=500&&id<600) return '🌧️';
  if (id>=600&&id<700) return '❄️';
  if (id>=700&&id<800) return '🌫️';
  if (id===800) return night?'🌙':'☀️';
  if (id===801) return night?'🌙':'🌤️';
  if (id>=802) return '⛅';
  return '🌡️';
};

const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const cvt = (c, unit) => unit==='C' ? Math.round(c) : Math.round(c*9/5+32);
const glass = (t,extra={}) => ({ background:t.card, border:`1px solid ${t.border}`, backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)', borderRadius:20, ...extra });

const Spark = ({ data, color }) => {
  if (!data?.length) return null;
  const mn=Math.min(...data),mx=Math.max(...data),r=mx-mn||1;
  const W=280,H=56;
  const pts=data.map((v,i)=>[i/(data.length-1)*W, H-((v-mn)/r)*(H-12)-6]);
  const path=pts.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:'100%',height:56,overflow:'visible'}}>
      <defs><linearGradient id="sfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".3"/><stop offset="100%" stopColor={color} stopOpacity="0"/></linearGradient></defs>
      <path d={`${path}L${W},${H}L0,${H}Z`} fill="url(#sfill)"/>
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
};

/* ── SEARCH ── */
const SearchScreen = ({ onSelect, onBack }) => {
  const [q,setQ]=useState('');
  const [results,setResults]=useState([]);
  const [searching,setSrch]=useState(false);
  const inputRef=useRef(); const timer=useRef();
  useEffect(()=>{ inputRef.current?.focus(); },[]);
  const search=useCallback(async(val)=>{
    if(!val.trim()){setResults([]);return;}
    setSrch(true);
    try{ const {data}=await axios.get(`${GEO}/direct?q=${encodeURIComponent(val)}&limit=8&appid=${API_KEY}`); setResults(data); }
    catch{ setResults([]); }
    setSrch(false);
  },[]);
  const handleChange=(e)=>{ const v=e.target.value; setQ(v); clearTimeout(timer.current); timer.current=setTimeout(()=>search(v),400); };
  const T={ bg:['#0f0c29','#1a1744','#24243e'], card:'rgba(255,255,255,0.07)', border:'rgba(255,255,255,0.11)', text:'#e2e8f0', sub:'rgba(226,232,240,0.45)', accent:'#818cf8' };
  return (
    <div style={{minHeight:'100vh',background:`linear-gradient(145deg,${T.bg.join(',')})`,fontFamily:"'Outfit',sans-serif",color:T.text}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.15);border-radius:99px}
        input::placeholder{color:rgba(226,232,240,.3)}
        .cr:hover{background:rgba(255,255,255,.11)!important;transform:translateX(3px)}
      `}</style>
      <div style={{maxWidth:620,margin:'0 auto',padding:'clamp(28px,6vw,52px) clamp(16px,5vw,28px) 80px'}}>
        <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:32}}>
          <button onClick={onBack} style={{...glass(T,{width:42,height:42,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center'}),cursor:'pointer',color:T.text,fontSize:20,background:T.card}}>←</button>
          <div><h1 style={{fontSize:'clamp(20px,4vw,26px)',fontWeight:700,letterSpacing:'-0.03em'}}>Search</h1><p style={{fontSize:13,color:T.sub}}>Discover weather across the globe</p></div>
        </div>
        <div style={{position:'relative',marginBottom:28}}>
          <span style={{position:'absolute',left:18,top:'50%',transform:'translateY(-50%)',opacity:.4,fontSize:17}}>🔍</span>
          <input ref={inputRef} value={q} onChange={handleChange} placeholder="Search for any city..." style={{width:'100%',padding:'15px 48px 15px 50px',borderRadius:16,background:T.card,border:`1px solid ${T.border}`,color:T.text,fontSize:16,outline:'none',backdropFilter:'blur(24px)',fontFamily:'inherit'}}/>
          {searching&&<span style={{position:'absolute',right:18,top:'50%',transform:'translateY(-50%)',opacity:.5,fontSize:13}}>⏳</span>}
          {q&&!searching&&<button onClick={()=>{setQ('');setResults([]);}} style={{position:'absolute',right:16,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'rgba(226,232,240,.4)',cursor:'pointer',fontSize:18}}>✕</button>}
        </div>
        {results.length>0&&(
          <div>
            <p style={{fontSize:11,letterSpacing:'.12em',textTransform:'uppercase',color:T.sub,fontWeight:600,marginBottom:10}}>Results</p>
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {results.map((c,i)=>(
                <button key={i} className="cr" onClick={()=>onSelect({lat:c.lat,lon:c.lon,name:c.name,country:c.country})}
                  style={{display:'flex',alignItems:'center',gap:16,padding:'14px 18px',borderRadius:16,background:T.card,border:`1px solid ${T.border}`,color:T.text,cursor:'pointer',textAlign:'left',fontFamily:'inherit',transition:'all .2s',backdropFilter:'blur(20px)'}}>
                  <span style={{fontSize:26}}>🌍</span>
                  <div style={{flex:1}}><p style={{fontWeight:600,fontSize:16}}>{c.name}</p><p style={{fontSize:12,color:T.sub}}>{[c.state,c.country].filter(Boolean).join(', ')}</p></div>
                  <span style={{opacity:.3,fontSize:20}}>→</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {!q&&!results.length&&<div style={{textAlign:'center',paddingTop:60,color:T.sub}}><p style={{fontSize:52,marginBottom:14}}>🌍</p><p style={{fontSize:16,fontWeight:500,color:T.text,marginBottom:6}}>Search any city</p><p style={{fontSize:14}}>Type a city name to get started</p></div>}
        {q&&!searching&&!results.length&&<div style={{textAlign:'center',paddingTop:60,color:T.sub}}><p style={{fontSize:52,marginBottom:14}}>😕</p><p style={{fontSize:16,fontWeight:500,color:T.text}}>No cities found</p><p style={{fontSize:14,marginTop:6}}>Try a different spelling</p></div>}
      </div>
    </div>
  );
};

/* ── DETAIL ── */
const DetailScreen = ({ w, fc, t, isNight, unit, onBack }) => {
  const hourly=fc?.list?.slice(0,24)??[];
  const sparkData=hourly.map(h=>cvt(h.main.temp,unit));
  const u=unit==='C'?'°C':'°F';
  const cards=[
    {icon:'💧',label:'HUMIDITY',   val:`${w?.main?.humidity??'--'}%`,   sub:'Relative humidity', bar:w?.main?.humidity},
    {icon:'💨',label:'WIND',       val:`${w?.wind?.speed??'--'} m/s`,   sub:`${w?.wind?.deg??0}° direction`},
    {icon:'🌡️',label:'PRESSURE',  val:`${w?.main?.pressure??'--'} hPa`,sub:'Atmospheric', bar:Math.min(((w?.main?.pressure-950)/100)*100,100)},
    {icon:'👁️',label:'VISIBILITY',val:w?.visibility?`${(w.visibility/1000).toFixed(1)} km`:'--',sub:'Line of sight',bar:w?.visibility?(w.visibility/10000)*100:null},
    {icon:'🌡️',label:'FEELS LIKE',val:`${w?.main?.feels_like?cvt(w.main.feels_like,unit):'--'}${u}`,sub:'Apparent temp'},
    {icon:'☀️',label:'UV INDEX',  val:'3',sub:'Moderate',bar:30},
  ];
  return (
    <div style={{minHeight:'100vh',background:`linear-gradient(145deg,${t.bg.join(',')})`,fontFamily:"'Outfit',sans-serif",color:t.text}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap'); *{box-sizing:border-box;margin:0;padding:0}`}</style>
      <div style={{display:'flex',alignItems:'center',gap:16,padding:'clamp(28px,5vw,44px) clamp(16px,4vw,40px) 20px'}}>
        <button onClick={onBack} style={{...glass(t,{width:42,height:42,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center'}),cursor:'pointer',color:t.text,fontSize:20}}>←</button>
        <div><p style={{fontSize:12,letterSpacing:'.1em',textTransform:'uppercase',color:t.sub}}>Detailed View</p><p style={{fontSize:'clamp(15px,2.5vw,18px)',fontWeight:700}}>{w?.name}, {w?.sys?.country}</p></div>
      </div>
      <div style={{padding:'0 clamp(16px,4vw,40px) 60px',maxWidth:1100,margin:'0 auto'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:16,marginBottom:16}}>
          <div style={{...glass(t,{padding:'clamp(20px,3vw,32px)'})}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
              <div>
                <p style={{fontSize:'clamp(56px,8vw,82px)',fontWeight:200,lineHeight:1,letterSpacing:'-0.04em'}}>{w?.main?.temp?cvt(w.main.temp,unit):'--'}{u}</p>
                <p style={{fontSize:'clamp(16px,2.5vw,22px)',fontWeight:500,marginTop:8,textTransform:'capitalize',opacity:.85}}>{w?.weather?.[0]?.description}</p>
                <p style={{fontSize:13,color:t.sub,marginTop:6}}>H:{w?.main?.temp_max?cvt(w.main.temp_max,unit):'--'}{u} · L:{w?.main?.temp_min?cvt(w.main.temp_min,unit):'--'}{u}</p>
              </div>
              <span style={{fontSize:'clamp(56px,8vw,82px)',filter:'drop-shadow(0 8px 20px rgba(0,0,0,.2))'}}>{getEmoji(w?.weather?.[0]?.id,isNight)}</span>
            </div>
          </div>
          <div style={{...glass(t,{padding:'clamp(18px,2.5vw,28px)'})}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:10}}>
              <p style={{fontSize:11,letterSpacing:'.12em',textTransform:'uppercase',color:t.sub,fontWeight:600}}>Temperature Trend</p>
              <p style={{fontSize:12,color:t.sub}}>Next 24h</p>
            </div>
            <Spark data={sparkData} color={t.accent}/>
            <div style={{display:'flex',justifyContent:'space-between',marginTop:6}}>
              {[0,6,12,18,23].map(i=>hourly[i]&&<span key={i} style={{fontSize:11,color:t.sub}}>{new Date(hourly[i].dt*1000).getHours()}:00</span>)}
            </div>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12,marginBottom:14}}>
          {cards.map((c,i)=>(
            <div key={i} style={{...glass(t,{padding:'clamp(16px,2vw,24px)'})}}>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}><span>{c.icon}</span><span style={{fontSize:10,letterSpacing:'.1em',textTransform:'uppercase',color:t.sub,fontWeight:600}}>{c.label}</span></div>
              <p style={{fontSize:'clamp(20px,2.5vw,28px)',fontWeight:300,marginBottom:4}}>{c.val}</p>
              <p style={{fontSize:12,color:t.sub}}>{c.sub}</p>
              {c.bar!=null&&<div style={{marginTop:12,height:3,borderRadius:99,background:'rgba(255,255,255,.1)'}}><div style={{height:'100%',borderRadius:99,width:`${Math.min(c.bar,100)}%`,background:t.accent,transition:'width 1.2s ease'}}/></div>}
            </div>
          ))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:14}}>
          <div style={{...glass(t,{padding:'clamp(18px,2vw,28px)'})}}>
            <p style={{fontSize:11,letterSpacing:'.1em',textTransform:'uppercase',color:t.sub,fontWeight:600,marginBottom:18}}>☀️ SUN PATH</p>
            <div style={{display:'flex',justifyContent:'space-between'}}>
              {[['Sunrise',w?.sys?.sunrise],['Sunset',w?.sys?.sunset]].map(([label,ts],i)=>(
                <div key={i} style={{textAlign:i===1?'right':'left'}}>
                  <p style={{fontSize:12,color:t.sub,marginBottom:5}}>{label}</p>
                  <p style={{fontSize:'clamp(20px,2.5vw,28px)',fontWeight:300}}>{ts?new Date(ts*1000).toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'}):'--:--'}</p>
                </div>
              ))}
            </div>
          </div>
          <div style={{...glass(t,{padding:'clamp(18px,2vw,28px)'})}}>
            <p style={{fontSize:11,letterSpacing:'.1em',textTransform:'uppercase',color:t.sub,fontWeight:600,marginBottom:14}}>🌬️ AIR QUALITY</p>
            <div style={{display:'flex',alignItems:'flex-end',gap:10,marginBottom:8}}><p style={{fontSize:'clamp(32px,4vw,46px)',fontWeight:200,lineHeight:1}}>42</p><span style={{color:'#4ade80',fontWeight:600,fontSize:14,marginBottom:4}}>Good</span></div>
            <p style={{fontSize:12,color:t.sub,marginBottom:12}}>Air is clean and fresh today</p>
            <div style={{display:'flex',gap:3}}>{[['#4ade80'],['#facc15'],['#fb923c'],['#f87171'],['#c084fc']].map(([col],i)=><div key={i} style={{flex:1,height:4,borderRadius:99,background:col,opacity:i===0?1:.25}}/>)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── HOME ── */
export default function App() {
  const [screen,setScreen]=useState('home');
  const [loc,setLoc]=useState({lat:41.0082,lon:28.9784,name:'Istanbul',country:'TR'});
  const [weather,setW]=useState(null);
  const [forecast,setF]=useState(null);
  const [loading,setLoad]=useState(true);
  const [err,setErr]=useState(null);
  const [unit,setUnit]=useState('C'); // °C / °F

  useEffect(()=>{
    (async()=>{
      try{
        setLoad(true);setErr(null);
        const [w,f]=await Promise.all([
          axios.get(`${BASE}/weather?lat=${loc.lat}&lon=${loc.lon}&appid=${API_KEY}&units=metric`),
          axios.get(`${BASE}/forecast?lat=${loc.lat}&lon=${loc.lon}&appid=${API_KEY}&units=metric`),
        ]);
        setW(w.data);setF(f.data);
      }catch(e){setErr(e?.response?.data?.message||'Failed to load weather.');}
      finally{setLoad(false);}
    })();
  },[loc]);

  const isNight=weather?(()=>{const n=Date.now()/1000;return n<weather.sys.sunrise||n>weather.sys.sunset;})():false;
  const t=getTheme(weather?.weather?.[0]?.id??800,isNight);
  const u=unit==='C'?'°C':'°F';
  const wIcon=getEmoji(weather?.weather?.[0]?.id,isNight);
  const temp=weather?.main?.temp?cvt(weather.main.temp,unit):'--';
  const hi=weather?.main?.temp_max?cvt(weather.main.temp_max,unit):'--';
  const lo=weather?.main?.temp_min?cvt(weather.main.temp_min,unit):'--';
  const hourly=forecast?.list?.slice(0,8)??[];
  const daily=forecast?.list?.filter((_,i)=>i%8===0).slice(0,7)??[];
  const allT=daily.flatMap(d=>[cvt(d.main.temp_min,unit),cvt(d.main.temp_max,unit)]);
  const gMin=Math.min(...allT),gMax=Math.max(...allT);

  const handleSelect=(c)=>{setLoc(c);setScreen('home');};
  if(screen==='search') return <SearchScreen onSelect={handleSelect} onBack={()=>setScreen('home')}/>;
  if(screen==='detail') return <DetailScreen w={weather} fc={forecast} t={t} isNight={isNight} unit={unit} onBack={()=>setScreen('home')}/>;

  return (
    <div style={{minHeight:'100vh',background:`linear-gradient(145deg,${t.bg.join(',')})`,fontFamily:"'Outfit',sans-serif",color:t.text,transition:'background 1.2s ease'}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{height:3px;width:3px} ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.2);border-radius:99px}
        .hcard{transition:transform .15s} .hcard:hover{transform:translateY(-3px)}
        .dr{transition:background .15s} .dr:hover{background:rgba(255,255,255,.06)!important}
        .bh{transition:all .2s} .bh:hover{opacity:.82;transform:translateY(-1px)}
        @media(max-width:700px){
          .main-grid{grid-template-columns:1fr!important}
          .right-panel{position:static!important}
          .hero-temp{font-size:clamp(60px,18vw,100px)!important}
          .hero-icon{font-size:clamp(60px,18vw,100px)!important}
          .stat-grid{grid-template-columns:1fr 1fr!important}
          .bot-grid{grid-template-columns:1fr 1fr!important}
        }
        @media(max-width:480px){
          .stat-grid{grid-template-columns:1fr 1fr!important}
          .bot-grid{grid-template-columns:1fr!important}
          .hero-desc{font-size:18px!important}
        }
      `}</style>

      {/* TOP BAR */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'clamp(20px,4vw,36px) clamp(16px,4vw,40px) 0',flexWrap:'wrap',gap:12}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <span style={{fontSize:22}}>🌤️</span>
          <span style={{fontWeight:800,fontSize:'clamp(16px,2.5vw,20px)',letterSpacing:'-0.03em'}}>SkyFlow</span>
        </div>
        <button className="bh" onClick={()=>setScreen('search')} style={{display:'flex',alignItems:'center',gap:10,padding:'10px clamp(14px,2vw,22px)',borderRadius:50,background:t.card,border:`1px solid ${t.border}`,color:t.sub,cursor:'pointer',backdropFilter:'blur(20px)',fontFamily:'inherit',fontSize:'clamp(12px,1.5vw,14px)',fontWeight:500}}>
          <span>🔍</span><span>{loc.name}, {loc.country}</span><span style={{opacity:.35,marginLeft:4}}>✎</span>
        </button>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          {/* °C / °F Toggle */}
          <button onClick={()=>setUnit(u=>u==='C'?'F':'C')} className="bh" style={{display:'flex',alignItems:'center',background:t.card,border:`1px solid ${t.border}`,borderRadius:50,padding:'6px 6px',gap:2,cursor:'pointer',backdropFilter:'blur(16px)'}}>
            {['C','F'].map(u=>(
              <span key={u} style={{padding:'4px 10px',borderRadius:50,fontSize:13,fontWeight:700,background:unit===u?t.accent:'transparent',color:unit===u?(t.tag==='sunny'?'#fff':t.text):t.sub,transition:'all .2s',fontFamily:'inherit'}}>{u==='C'?'°C':'°F'}</span>
            ))}
          </button>
          <div style={{width:36,height:36,borderRadius:999,background:'linear-gradient(135deg,#6366f1,#8b5cf6)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:15,cursor:'pointer'}}>👤</div>
        </div>
      </div>

      <div style={{padding:'clamp(16px,3vw,28px) clamp(16px,4vw,40px) 60px',maxWidth:1200,margin:'0 auto'}}>

        {loading&&(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'62vh',gap:16}}>
            <span style={{fontSize:60}}>🌍</span>
            <p style={{opacity:.45,fontSize:16}}>Loading weather data...</p>
          </div>
        )}

        {err&&!loading&&(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'62vh',gap:12,textAlign:'center'}}>
            <span style={{fontSize:52}}>⚠️</span>
            <p style={{fontWeight:700,fontSize:20}}>Couldn't load weather</p>
            <p style={{color:t.sub,fontSize:14,maxWidth:300}}>{err}</p>
            <button className="bh" onClick={()=>setScreen('search')} style={{marginTop:16,padding:'13px 30px',borderRadius:50,background:'#6366f1',border:'none',color:'#fff',cursor:'pointer',fontFamily:'inherit',fontSize:15,fontWeight:600}}>Search a City</button>
          </div>
        )}

        {!loading&&!err&&weather&&(
          <div className="main-grid" style={{display:'grid',gridTemplateColumns:'1fr 300px',gap:20}}>

            {/* LEFT */}
            <div style={{display:'flex',flexDirection:'column',gap:16}}>

              {/* HERO */}
              <div style={{...glass(t,{padding:'clamp(20px,3vw,36px)',borderRadius:28})}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:12}}>
                  <div style={{flex:1,minWidth:160}}>
                    <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:14}}>
                      <span style={{fontSize:14}}>📍</span>
                      <p style={{fontSize:'clamp(13px,2vw,17px)',fontWeight:500,opacity:.9}}>{weather.name}, {weather.sys.country}</p>
                    </div>
                    <p className="hero-temp" style={{fontSize:'clamp(64px,12vw,100px)',fontWeight:200,lineHeight:1,letterSpacing:'-0.05em'}}>{temp}{u}</p>
                    <p className="hero-desc" style={{fontSize:'clamp(16px,2.5vw,26px)',fontWeight:600,marginTop:8,textTransform:'capitalize',opacity:.88}}>{weather.weather[0].description}</p>
                    <p style={{fontSize:13,color:t.sub,marginTop:6}}>{new Date().toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long'})}</p>
                  </div>
                  <span className="hero-icon" style={{fontSize:'clamp(64px,12vw,110px)',filter:'drop-shadow(0 12px 28px rgba(0,0,0,.18))',lineHeight:1}}>{wIcon}</span>
                </div>
                <div className="stat-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginTop:24}}>
                  {[
                    {ic:'🌡️',label:'FEELS LIKE',val:`${weather.main.feels_like?cvt(weather.main.feels_like,unit):'--'}${u}`},
                    {ic:'💧',label:'HUMIDITY',   val:`${weather.main.humidity}%`},
                    {ic:'💨',label:'WIND',        val:`${weather.wind.speed} m/s`},
                  ].map((s,i)=>(
                    <div key={i} style={{background:t.accentBg,borderRadius:14,padding:'clamp(10px,1.5vw,14px) clamp(12px,1.8vw,18px)',border:`1px solid ${t.border}`}}>
                      <p style={{fontSize:10,letterSpacing:'.1em',color:t.sub,marginBottom:5,fontWeight:600}}>{s.ic} {s.label}</p>
                      <p style={{fontSize:'clamp(16px,2vw,22px)',fontWeight:500}}>{s.val}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* HOURLY */}
              <div style={{...glass(t,{padding:'clamp(16px,2.5vw,24px) clamp(18px,3vw,28px)',borderRadius:24})}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
                  <p style={{fontSize:11,letterSpacing:'.12em',textTransform:'uppercase',color:t.sub,fontWeight:600}}>⏱ Hourly Forecast</p>
                  <button className="bh" onClick={()=>setScreen('detail')} style={{fontSize:13,color:t.accent,background:'none',border:'none',cursor:'pointer',fontFamily:'inherit',fontWeight:500}}>View all →</button>
                </div>
                <div style={{display:'flex',gap:8,overflowX:'auto',paddingBottom:4}}>
                  {hourly.map((h,i)=>{
                    const isNow=i===0;
                    return(
                      <div key={i} className="hcard" style={{flex:'0 0 auto',display:'flex',flexDirection:'column',alignItems:'center',gap:7,padding:'12px 16px',borderRadius:18,background:isNow?t.accent:t.accentBg,border:`1px solid ${isNow?'transparent':t.border}`,minWidth:70}}>
                        <p style={{fontSize:11,color:isNow?t.text:t.sub,fontWeight:isNow?600:400}}>{isNow?'Now':new Date(h.dt*1000).getHours()+':00'}</p>
                        <span style={{fontSize:24}}>{getEmoji(h.weather[0].id,isNight)}</span>
                        <p style={{fontSize:16,fontWeight:600}}>{cvt(h.main.temp,unit)}{u}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* BOTTOM ROW */}
              <div className="bot-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>
                {[
                  {ic:'🌅',label:'SUNRISE',     val:new Date(weather.sys.sunrise*1000).toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})},
                  {ic:'🌇',label:'SUNSET',      val:new Date(weather.sys.sunset*1000).toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})},
                  {ic:'👁️',label:'VISIBILITY', val:`${(weather.visibility/1000).toFixed(1)} km`},
                ].map((s,i)=>(
                  <div key={i} style={{...glass(t,{padding:'clamp(14px,2vw,20px)',borderRadius:18,display:'flex',alignItems:'center',gap:12})}}>
                    <span style={{fontSize:26}}>{s.ic}</span>
                    <div><p style={{fontSize:10,letterSpacing:'.1em',color:t.sub,fontWeight:600,marginBottom:4}}>{s.label}</p><p style={{fontSize:'clamp(14px,1.8vw,18px)',fontWeight:500}}>{s.val}</p></div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT: 7-Day */}
            <div className="right-panel" style={{...glass(t,{padding:'clamp(18px,2vw,24px)',borderRadius:24,height:'fit-content',position:'sticky',top:24})}}>
              <p style={{fontSize:11,letterSpacing:'.12em',textTransform:'uppercase',color:t.sub,fontWeight:600,marginBottom:16}}>📅 7-Day Forecast</p>
              <div style={{display:'flex',flexDirection:'column',gap:2}}>
                {daily.map((d,i)=>{
                  const dt=new Date(d.dt*1000);
                  const name=i===0?'Today':days[dt.getDay()];
                  const dHi=cvt(d.main.temp_max,unit),dLo=cvt(d.main.temp_min,unit);
                  const left=gMax===gMin?0:((dLo-gMin)/(gMax-gMin))*100;
                  const width=gMax===gMin?100:Math.max(((dHi-dLo)/(gMax-gMin))*100,8);
                  return(
                    <div key={i} className="dr" style={{display:'flex',alignItems:'center',gap:10,padding:'9px 8px',borderRadius:12}}>
                      <p style={{fontSize:13,width:40,fontWeight:i===0?700:400,opacity:i===0?1:.75}}>{name}</p>
                      <span style={{fontSize:18,width:24,textAlign:'center'}}>{getEmoji(d.weather[0].id,false)}</span>
                      <p style={{fontSize:11,color:t.sub,width:28,textAlign:'right'}}>{dLo}{u}</p>
                      <div style={{flex:1,height:4,borderRadius:99,background:'rgba(255,255,255,.1)',position:'relative'}}>
                        <div style={{position:'absolute',left:`${left}%`,width:`${width}%`,height:'100%',borderRadius:99,background:'linear-gradient(90deg,#60a5fa,#f59e0b)'}}/>
                      </div>
                      <p style={{fontSize:13,fontWeight:700,width:28}}>{dHi}{u}</p>
                    </div>
                  );
                })}
              </div>
              <button className="bh" onClick={()=>setScreen('detail')} style={{width:'100%',marginTop:18,padding:'13px',borderRadius:14,background:t.accentBg,border:`1px solid ${t.border}`,color:t.text,cursor:'pointer',fontFamily:'inherit',fontSize:14,fontWeight:600}}>
                Full Details →
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}