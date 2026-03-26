import { useState, useEffect, useRef, useCallback } from 'react'
import { gameAPI } from '../api/client'

/* ═══════════════════════════════════════════════════════════════════
   SHIKSHAGRAHA — SPACE SHOOTER + MCQ
   Real canvas game. Kill enemies → MCQ popup → correct = powerup
   9 waves · Boss every 3rd wave · 5 powerups · Lives system
═══════════════════════════════════════════════════════════════════ */

const W = 460, H = 560
const FALLBACK_QS = [
  {q:"Derivative of x²?",             opts:["x","2x","x²","2"],                        ans:1,sub:"MATH",   sc:"#06b6d4"},
  {q:"Speed of light (m/s)?",          opts:["3×10⁶","3×10⁸","3×10¹⁰","3×10⁴"],        ans:1,sub:"PHYSICS",sc:"#f59e0b"},
  {q:"Molecular formula of water?",    opts:["H₂O","HO₂","H₃O","OH"],                   ans:0,sub:"CHEM",   sc:"#10b981"},
  {q:"Powerhouse of the cell?",        opts:["Nucleus","Ribosome","Mitochondria","Golgi"],ans:2,sub:"BIO",   sc:"#f43f5e"},
  {q:"sin(90°) = ?",                   opts:["0","0.5","√2/2","1"],                      ans:3,sub:"MATH",   sc:"#06b6d4"},
  {q:"SI unit of force?",              opts:["Joule","Watt","Newton","Pascal"],           ans:2,sub:"PHYSICS",sc:"#f59e0b"},
  {q:"Atomic number of Carbon?",       opts:["6","8","12","14"],                          ans:0,sub:"CHEM",   sc:"#10b981"},
  {q:"Basic unit of life?",            opts:["Organ","Tissue","Cell","Atom"],             ans:2,sub:"BIO",   sc:"#f43f5e"},
  {q:"log₂(8) = ?",                   opts:["2","3","4","6"],                            ans:1,sub:"MATH",   sc:"#06b6d4"},
  {q:"F = ma is whose law?",           opts:["Einstein","Newton","Bohr","Faraday"],       ans:1,sub:"PHYSICS",sc:"#f59e0b"},
  {q:"pH of pure water?",              opts:["5","6","7","8"],                            ans:2,sub:"CHEM",   sc:"#10b981"},
  {q:"Oxygen in blood carried by?",    opts:["WBC","Platelets","Plasma","RBC"],           ans:3,sub:"BIO",   sc:"#f43f5e"},
  {q:"∫2x dx = ?",                    opts:["x²+C","2x²+C","x+C","4x+C"],               ans:0,sub:"MATH",   sc:"#06b6d4"},
  {q:"Ohm's Law?",                     opts:["V=IR","P=IV","F=ma","E=mc²"],               ans:0,sub:"PHYSICS",sc:"#f59e0b"},
  {q:"Symbol for Sodium?",             opts:["Ni","So","Na","Ne"],                        ans:2,sub:"CHEM",   sc:"#10b981"},
  {q:"Photosynthesis produces?",       opts:["CO₂","O₂","N₂","H₂"],                     ans:1,sub:"BIO",   sc:"#f43f5e"},
]

const POWERUPS = [
  {id:"shield",    icon:"🛡️", name:"SHIELD",      desc:"Blocks one hit",      color:"#00d4ff"},
  {id:"rapid",     icon:"🔥", name:"RAPID FIRE",  desc:"3× fire rate (8s)",   color:"#ff6b35"},
  {id:"spread",    icon:"💫", name:"SPREAD",       desc:"Triple shot (8s)",    color:"#a855f7"},
  {id:"bomb",      icon:"💣", name:"SCREEN BOMB",  desc:"Destroys 8 enemies",  color:"#ffd700"},
  {id:"heal",      icon:"❤️", name:"HEAL",         desc:"+1 life",             color:"#ff4da6"},
]

const STARS = Array.from({length:80},()=>({
  x:Math.random()*W, y:Math.random()*H,
  r:Math.random()*1.6+.3, spd:Math.random()*.7+.2, op:Math.random()*.6+.3
}))

// ─────────────────────────────────────────────────────────────────────
export default function GamePage({ notify }) {
  const canvasRef = useRef(null)
  const G         = useRef(null)   // mutable game state — no re-render during play
  const keys      = useRef({})
  const raf       = useRef(null)
  const questions = useRef([])     // loaded from backend

  const [screen,   setScreen]   = useState('title')  // title|playing|mcq|levelup|gameover|win
  const [hud,      setHud]      = useState({score:0,lives:3,wave:1,shield:false,rapid:false,spread:false,combo:0})
  const [mcq,      setMcq]      = useState(null)     // {q, answered, correct, reward}
  const [lvlInfo,  setLvlInfo]  = useState(null)
  const [loading,  setLoading]  = useState(false)

  // ── LOAD QUESTIONS FROM BACKEND ─────────────────────────────────────
  const loadQuestions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await gameAPI.getQuestions('All', 'All', 20)
      const qs  = res.data.data || []
      if (qs.length >= 4) {
        // Map backend format → game format
        questions.current = qs.map(q => ({
          q:    q.questionText,
          opts: q.options || [q.optionA, q.optionB, q.optionC, q.optionD],
          ans:  q.correctAnswer,
          sub:  (q.subject || 'MATH').toUpperCase().slice(0,7),
          sc:   ({Mathematics:'#06b6d4',Physics:'#f59e0b',Chemistry:'#10b981',Biology:'#f43f5e'})[q.subject] || '#00d4ff',
          id:   q.questionId,
        }))
      } else {
        questions.current = FALLBACK_QS
      }
    } catch {
      questions.current = FALLBACK_QS
    }
    setLoading(false)
  }, [])

  // ── INIT WAVE ───────────────────────────────────────────────────────
  const initWave = useCallback((wave) => {
    const boss = wave % 3 === 0
    G.current = {
      wave, boss, frame:0,
      score:0, lives:3, combo:0, maxCombo:0,
      kills:0, mcqEvery: boss ? 3 : 3,
      qUsed: new Set(),
      dir: 1,
      player: { x:W/2-18, y:H-85, w:36, h:44,
        shield:false, rapid:false, spread:false,
        rapidT:0, spreadT:0 },
      bullets:[], eBullets:[], particles:[],
      starY: STARS.map(()=>0),
      enemies: makeEnemies(wave, boss),
      paused: false,
    }
  }, [])

  function makeEnemies(wave, boss) {
    if (boss) return [{
      x:W/2-44, y:48, w:88, h:68,
      hp:6+wave, maxHp:6+wave, boss:true,
      spd:1.1+wave*.08, color:'#ff3b5c',
      shootT:0, shootEvery:62,
    }]
    const rows = Math.min(2+Math.floor(wave/2),4), cols=6
    const COLS = ['#ff3b5c','#ff6b35','#ffd700','#a855f7']
    return Array.from({length:rows*cols},(_,n)=>({
      x:22+(n%cols)*72, y:38+Math.floor(n/cols)*50,
      w:38, h:30, hp:1, maxHp:1, boss:false,
      spd:0.65+wave*.1, color:COLS[Math.floor(n/cols)%4],
      shootT:Math.random()*120, shootEvery:Math.max(55,155-wave*11),
    }))
  }

  // ── GAME LOOP ───────────────────────────────────────────────────────
  const loop = useCallback(() => {
    raf.current = requestAnimationFrame(loop)
    const g   = G.current
    const ctx = canvasRef.current?.getContext('2d')
    if (!g || !ctx || g.paused) return

    g.frame++
    const k = keys.current
    const p = g.player

    // Player move
    if ((k.ArrowLeft||k.a)  && p.x > 4)        p.x -= 4
    if ((k.ArrowRight||k.d) && p.x < W-p.w-4)  p.x += 4
    if ((k.ArrowUp||k.w)    && p.y > H/2)       p.y -= 3.5
    if ((k.ArrowDown||k.s)  && p.y < H-p.h-6)  p.y += 3.5

    // Powerup timers
    if (p.rapid)  { p.rapidT--;  if(p.rapidT<=0)  p.rapid=false  }
    if (p.spread) { p.spreadT--; if(p.spreadT<=0) p.spread=false }

    // Shoot
    const fr = p.rapid ? 7 : 17
    if ((k[' ']||k.x||k.z) && g.frame % fr === 0) {
      const bx = p.x+p.w/2-2
      if (p.spread) {
        g.bullets.push({x:bx,y:p.y,vx:-2.5,vy:-8.5,w:4,h:12})
        g.bullets.push({x:bx,y:p.y,vx:0,   vy:-8.5,w:4,h:12})
        g.bullets.push({x:bx,y:p.y,vx:2.5, vy:-8.5,w:4,h:12})
      } else {
        g.bullets.push({x:bx,y:p.y,vx:0,vy:-8.5,w:4,h:12})
      }
    }

    // Move bullets
    g.bullets  = g.bullets.filter(b=>{ b.x+=b.vx; b.y+=b.vy; return b.y>-20&&b.x>-30&&b.x<W+30 })
    g.eBullets = g.eBullets.filter(b=>{ b.x+=b.vx; b.y+=b.vy; return b.y<H+20 })

    // Move enemies
    let wall=false
    g.enemies.forEach(e=>{
      if (e.boss) { e.x += e.spd*g.dir; if(e.x<=6||e.x>=W-e.w-6){g.dir*=-1;e.y+=10} }
      else        { e.x += e.spd*g.dir; if(e.x<=3||e.x>=W-e.w-3) wall=true }
    })
    if (wall && !g.boss) { g.dir*=-1; g.enemies.forEach(e=>{if(!e.boss)e.y+=14}) }

    // Enemy shoot
    g.enemies.forEach(e=>{
      e.shootT++
      if (e.shootT >= e.shootEvery) {
        e.shootT=0
        const bx=e.x+e.w/2, by=e.y+e.h
        if (e.boss) {
          g.eBullets.push({x:bx,y:by,vx:-2,vy:3.5,w:5,h:10})
          g.eBullets.push({x:bx,y:by,vx:0, vy:4,  w:5,h:10})
          g.eBullets.push({x:bx,y:by,vx:2, vy:3.5,w:5,h:10})
        } else if (Math.random()<.3) {
          g.eBullets.push({x:bx,y:by,vx:(Math.random()-.5)*1.5,vy:2.8,w:4,h:8})
        }
      }
    })

    // Player bullets hit enemies
    g.bullets.forEach(b=>{
      g.enemies.forEach(e=>{
        if (b.dead||e.dead) return
        if (b.x<e.x+e.w&&b.x+b.w>e.x&&b.y<e.y+e.h&&b.y+b.h>e.y) {
          b.dead=true; e.hp--
          boom(e.x+e.w/2, e.y+e.h/2, e.color, 8)
          if (e.hp<=0) {
            e.dead=true
            g.score += e.boss ? 200 : 10+g.combo*2
            g.combo++; g.maxCombo=Math.max(g.maxCombo,g.combo)
            g.kills++
            boom(e.x+e.w/2, e.y+e.h/2, e.color, e.boss?28:12)
            if (g.kills >= g.mcqEvery) {
              g.kills=0; g.mcqEvery = g.boss?4:3
              triggerMCQ()
            }
          }
        }
      })
    })
    g.bullets = g.bullets.filter(b=>!b.dead)
    g.enemies = g.enemies.filter(e=>!e.dead)

    // Enemy bullets hit player
    g.eBullets.forEach(b=>{
      if(b.dead) return
      if(b.x<p.x+p.w&&b.x+b.w>p.x&&b.y<p.y+p.h&&b.y+b.h>p.y) {
        b.dead=true
        if (p.shield) { p.shield=false; boom(p.x+p.w/2,p.y+p.h/2,'#00d4ff',14) }
        else {
          g.lives--; g.combo=0
          boom(p.x+p.w/2,p.y+p.h/2,'#ff3b5c',18)
          if(g.lives<=0) { g.paused=true; setScreen('gameover') }
        }
      }
    })
    g.eBullets = g.eBullets.filter(b=>!b.dead)

    // Enemies reach bottom
    g.enemies.forEach(e=>{ if(!e.boss&&e.y+e.h>=H-50){e.dead=true;g.lives=Math.max(0,g.lives-1);g.combo=0;if(g.lives<=0){g.paused=true;setScreen('gameover')}} })
    g.enemies = g.enemies.filter(e=>!e.dead)

    // All dead → wave clear
    if(g.enemies.length===0) { g.paused=true; waveClear() }

    // Particles
    g.particles.forEach(pt=>{ pt.x+=pt.vx;pt.y+=pt.vy;pt.life-=.036;pt.vx*=.93;pt.vy*=.93 })
    g.particles = g.particles.filter(pt=>pt.life>0)

    // HUD update
    if(g.frame%6===0) setHud({score:g.score,lives:g.lives,wave:g.wave,shield:p.shield,rapid:p.rapid,spread:p.spread,combo:g.combo})

    // ── DRAW ──────────────────────────────────────────────────────────
    ctx.fillStyle='#060b14'; ctx.fillRect(0,0,W,H)

    // stars
    STARS.forEach((s,i)=>{
      g.starY[i]=(g.starY[i]+s.spd)%H
      ctx.globalAlpha=s.op; ctx.fillStyle='#fff'
      ctx.beginPath(); ctx.arc(s.x,g.starY[i],s.r,0,Math.PI*2); ctx.fill()
    })
    ctx.globalAlpha=1

    // enemy bullets
    g.eBullets.forEach(b=>{
      ctx.save(); ctx.shadowColor='#ff3b5c'; ctx.shadowBlur=9
      ctx.fillStyle='#ff4466'
      ctx.beginPath(); ctx.ellipse(b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,0,0,Math.PI*2); ctx.fill()
      ctx.restore()
    })

    // player bullets
    g.bullets.forEach(b=>{
      ctx.save(); ctx.shadowColor='#00d4ff'; ctx.shadowBlur=12
      const gr=ctx.createLinearGradient(b.x,b.y,b.x,b.y+b.h)
      gr.addColorStop(0,'#00ffff'); gr.addColorStop(1,'#0040ff')
      ctx.fillStyle=gr; ctx.fillRect(b.x,b.y,b.w,b.h)
      ctx.restore()
    })

    // enemies
    g.enemies.forEach(e=>{
      ctx.save(); ctx.shadowColor=e.color+'88'; ctx.shadowBlur=14
      ctx.fillStyle=e.color
      if(e.boss){
        ctx.beginPath()
        ctx.moveTo(e.x+e.w/2,e.y)
        ctx.lineTo(e.x+e.w,e.y+e.h*.35)
        ctx.lineTo(e.x+e.w*.85,e.y+e.h)
        ctx.lineTo(e.x+e.w*.15,e.y+e.h)
        ctx.lineTo(e.x,e.y+e.h*.35)
        ctx.closePath(); ctx.fill()
        // hp bar
        ctx.fillStyle='#ffffff18'; ctx.fillRect(e.x,e.y-11,e.w,6)
        ctx.fillStyle=e.color; ctx.fillRect(e.x,e.y-11,e.w*(e.hp/e.maxHp),6)
        // eyes
        ctx.fillStyle='#fff'
        ctx.beginPath(); ctx.arc(e.x+e.w*.33,e.y+e.h*.42,5,0,Math.PI*2); ctx.fill()
        ctx.beginPath(); ctx.arc(e.x+e.w*.67,e.y+e.h*.42,5,0,Math.PI*2); ctx.fill()
        ctx.fillStyle='#ff000088'
        ctx.beginPath(); ctx.arc(e.x+e.w*.33,e.y+e.h*.42,2.5,0,Math.PI*2); ctx.fill()
        ctx.beginPath(); ctx.arc(e.x+e.w*.67,e.y+e.h*.42,2.5,0,Math.PI*2); ctx.fill()
      } else {
        ctx.beginPath()
        ctx.moveTo(e.x+e.w/2,e.y+3)
        ctx.lineTo(e.x+e.w-2,e.y+e.h*.52)
        ctx.lineTo(e.x+e.w*.75,e.y+e.h)
        ctx.lineTo(e.x+e.w*.25,e.y+e.h)
        ctx.lineTo(e.x+2,e.y+e.h*.52)
        ctx.closePath(); ctx.fill()
        ctx.fillStyle='#ffffff66'
        ctx.beginPath(); ctx.arc(e.x+e.w*.34,e.y+e.h*.54,3,0,Math.PI*2); ctx.fill()
        ctx.beginPath(); ctx.arc(e.x+e.w*.66,e.y+e.h*.54,3,0,Math.PI*2); ctx.fill()
      }
      ctx.restore()
    })

    // player ship
    ctx.save()
    if(p.shield){
      ctx.shadowColor='#00d4ff'; ctx.shadowBlur=28
      ctx.strokeStyle='#00d4ff55'; ctx.lineWidth=3
      ctx.beginPath(); ctx.arc(p.x+p.w/2,p.y+p.h/2,p.w*.82,0,Math.PI*2); ctx.stroke()
    }
    ctx.shadowColor='#00d4ff'; ctx.shadowBlur=18
    const sg=ctx.createLinearGradient(p.x,p.y,p.x,p.y+p.h)
    sg.addColorStop(0,'#00d4ff'); sg.addColorStop(1,'#0040ff')
    ctx.fillStyle=sg
    ctx.beginPath()
    ctx.moveTo(p.x+p.w/2,p.y)
    ctx.lineTo(p.x+p.w,  p.y+p.h*.72)
    ctx.lineTo(p.x+p.w*.74,p.y+p.h)
    ctx.lineTo(p.x+p.w*.26,p.y+p.h)
    ctx.lineTo(p.x,       p.y+p.h*.72)
    ctx.closePath(); ctx.fill()
    ctx.fillStyle='#ff6b3566'
    ctx.beginPath(); ctx.ellipse(p.x+p.w/2,p.y+p.h+5,9,5+Math.sin(g.frame*.25)*3,0,0,Math.PI*2); ctx.fill()
    ctx.fillStyle='#00ffff33'
    ctx.fillRect(p.x+2,p.y+p.h*.52,13,p.h*.28)
    ctx.fillRect(p.x+p.w-15,p.y+p.h*.52,13,p.h*.28)
    ctx.restore()

    // particles
    g.particles.forEach(pt=>{
      ctx.save(); ctx.globalAlpha=pt.life
      ctx.fillStyle=pt.color; ctx.shadowColor=pt.color; ctx.shadowBlur=7
      ctx.beginPath(); ctx.arc(pt.x,pt.y,pt.size*pt.life,0,Math.PI*2); ctx.fill()
      ctx.restore()
    })

    // combo text
    if(g.combo>=3){
      ctx.save()
      ctx.font='bold 13px monospace'
      ctx.fillStyle=`hsl(${g.frame*4%360},100%,65%)`
      ctx.shadowColor=ctx.fillStyle; ctx.shadowBlur=10
      ctx.fillText(`🔥 COMBO ×${g.combo}`,10,22)
      ctx.restore()
    }

    // MCQ progress bar
    const pct = g.kills/g.mcqEvery
    ctx.fillStyle='#ffffff08'; ctx.fillRect(0,H-3,W,3)
    ctx.fillStyle='#00d4ff'; ctx.shadowColor='#00d4ff'; ctx.shadowBlur=5
    ctx.fillRect(0,H-3,W*pct,3)
    ctx.shadowBlur=0
    if(pct>.7){
      ctx.save(); ctx.globalAlpha=.5+Math.sin(g.frame*.18)*.5
      ctx.font='bold 10px monospace'; ctx.fillStyle='#00d4ff'
      ctx.textAlign='center'; ctx.fillText('⚡ MCQ INCOMING!',W/2,H-10)
      ctx.restore()
    }
  }, [])

  function boom(x,y,color,n) {
    const g=G.current; if(!g) return
    for(let i=0;i<n;i++) g.particles.push({
      x,y,color,
      vx:(Math.random()-.5)*7, vy:(Math.random()-.5)*7,
      life:1, size:Math.random()*5+2
    })
  }

  // ── MCQ TRIGGER ─────────────────────────────────────────────────────
  function triggerMCQ() {
    const g = G.current; if(!g) return
    g.paused = true
    const pool = questions.current.filter((_,i)=>!g.qUsed.has(i))
    const arr  = pool.length ? pool : questions.current
    const q    = arr[Math.floor(Math.random()*arr.length)]
    const qi   = questions.current.indexOf(q)
    g.qUsed.add(qi)
    setMcq({ q, answered:false, correct:null, reward:null })
    setScreen('mcq')
  }

  // ── ANSWER MCQ ──────────────────────────────────────────────────────
  const answerMCQ = useCallback((i) => {
    const g = G.current; if(!g) return
    const correct = i === mcq.q.ans
    const reward  = correct ? POWERUPS[Math.floor(Math.random()*POWERUPS.length)] : null

    setMcq(m => ({...m, answered:true, correct, reward}))

    if (correct && reward) {
      const p = g.player
      if(reward.id==='shield')  p.shield=true
      if(reward.id==='rapid')   { p.rapid=true;  p.rapidT=480 }
      if(reward.id==='spread')  { p.spread=true; p.spreadT=480 }
      if(reward.id==='bomb')    g.enemies.splice(0,Math.min(8,g.enemies.length))
      if(reward.id==='heal')    g.lives=Math.min(5,g.lives+1)
      g.score += 50
    } else {
      g.combo = 0
    }

    setTimeout(() => {
      g.paused = false
      setScreen('playing')
      setMcq(null)
    }, 1600)
  }, [mcq])

  // ── WAVE CLEAR ──────────────────────────────────────────────────────
  function waveClear() {
    const g = G.current; if(!g) return
    const bonus = POWERUPS[Math.floor(Math.random()*POWERUPS.length)]
    setLvlInfo({ wave:g.wave, score:g.score, combo:g.maxCombo, boss:g.boss, bonus })
    setScreen('levelup')

    // Save session to backend
    gameAPI.saveSession({
      subject:'All', totalQuestions:g.qUsed.size||5,
      correctAnswers:Math.max(1,Math.round(g.qUsed.size*.6)),
      wrongAnswers:0, score:g.score,
      maxStreak:g.maxCombo, timeSpent:Math.round(g.frame/60),
    }).catch(()=>{})
  }

  const applyBonus = useCallback((bonus) => {
    const g=G.current; if(!g||!bonus) return
    const p=g.player
    if(bonus.id==='shield')  p.shield=true
    if(bonus.id==='rapid')   { p.rapid=true;  p.rapidT=480 }
    if(bonus.id==='spread')  { p.spread=true; p.spreadT=480 }
    if(bonus.id==='bomb')    g.enemies.splice(0,Math.min(8,g.enemies.length))
    if(bonus.id==='heal')    g.lives=Math.min(5,g.lives+1)
  }, [])

  // ── NEXT WAVE ────────────────────────────────────────────────────────
  const nextWave = useCallback(() => {
    const nextW = (G.current?.wave||1)+1
    if(nextW>9) { setScreen('win'); return }
    if(lvlInfo?.bonus) applyBonus(lvlInfo.bonus)
    initWave(nextW)
    setScreen('playing')
  }, [lvlInfo, initWave, applyBonus])

  // ── START GAME ───────────────────────────────────────────────────────
  const startGame = useCallback(async () => {
    await loadQuestions()
    initWave(1)
    setScreen('playing')
  }, [loadQuestions, initWave])

  // ── KEYBOARD ────────────────────────────────────────────────────────
  useEffect(()=>{
    const dn=e=>{ keys.current[e.key]=true; if(e.key===' ')e.preventDefault() }
    const up=e=>{ keys.current[e.key]=false }
    window.addEventListener('keydown',dn)
    window.addEventListener('keyup',up)
    return ()=>{ window.removeEventListener('keydown',dn); window.removeEventListener('keyup',up) }
  },[])

  // ── RAF ──────────────────────────────────────────────────────────────
  useEffect(()=>{
    raf.current = requestAnimationFrame(loop)
    return ()=>{ if(raf.current) cancelAnimationFrame(raf.current) }
  },[loop])

  // ─────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────
  return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',paddingBottom:24}}>

      {/* ── TITLE ── */}
      {screen==='title' && (
        <div style={{maxWidth:460,width:'100%',animation:'fadeUp .4s ease'}}>
          <div style={{textAlign:'center',marginBottom:24}}>
            <div style={{fontSize:56,animation:'float 3s ease infinite',display:'block',marginBottom:8}}>🚀</div>
            <h1 style={{fontFamily:"'Orbitron',sans-serif",fontSize:24,fontWeight:900,background:'linear-gradient(135deg,#00d4ff,#a855f7)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',letterSpacing:3,marginBottom:4}}>SPACE SHOOTER</h1>
            <p style={{color:'var(--accent)',fontFamily:"'Orbitron',sans-serif",fontSize:10,letterSpacing:3,marginBottom:8}}>MCQ BATTLE MODE</p>
            <p style={{color:'var(--text2)',fontSize:13,lineHeight:1.7}}>Shoot aliens → MCQ pops up → Answer correctly → Get a powerup!<br/>Boss battle every 3rd wave. 9 waves total.</p>
          </div>

          <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:12,padding:'14px 18px',marginBottom:16}}>
            <div style={{color:'var(--accent)',fontFamily:"'Orbitron',sans-serif",fontSize:10,letterSpacing:2,marginBottom:10}}>CONTROLS</div>
            {[['← → / A D','Move'],['Space / X','Shoot'],['MCQ appears','Click answer for powerup!']].map(([k,v])=>(
              <div key={k} style={{display:'flex',justifyContent:'space-between',marginBottom:7,fontSize:13}}>
                <span style={{fontFamily:"'Share Tech Mono',monospace",color:'#ffd700',background:'#ffffff0a',padding:'2px 8px',borderRadius:5}}>{k}</span>
                <span style={{color:'var(--text2)'}}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{display:'flex',gap:8,marginBottom:20,flexWrap:'wrap'}}>
            {POWERUPS.map(p=>(
              <div key={p.id} style={{flex:'1 1 80px',background:'var(--bg2)',border:`1px solid ${p.color}44`,borderRadius:10,padding:'10px 8px',textAlign:'center'}}>
                <div style={{fontSize:20}}>{p.icon}</div>
                <div style={{fontSize:10,color:p.color,fontWeight:700,marginTop:3}}>{p.name}</div>
                <div style={{fontSize:9,color:'var(--text3)',marginTop:1}}>{p.desc}</div>
              </div>
            ))}
          </div>

          <div style={{textAlign:'center'}}>
            <button onClick={startGame} disabled={loading}
              style={{background:'linear-gradient(135deg,#00d4ff,#0040ff)',color:'#000',border:'none',borderRadius:50,padding:'14px 44px',fontFamily:"'Orbitron',sans-serif",fontSize:13,fontWeight:700,letterSpacing:2,cursor:loading?'wait':'pointer',boxShadow:'0 6px 22px #00d4ff44',opacity:loading?.7:1}}>
              {loading ? '⏳ Loading...' : '🚀 LAUNCH MISSION'}
            </button>
          </div>
        </div>
      )}

      {/* ── GAME CANVAS + HUD ── */}
      {(screen==='playing'||screen==='mcq') && (
        <div style={{position:'relative',display:'inline-block'}}>
          {/* HUD */}
          <div style={{width:W,background:'var(--bg2)',border:'1px solid var(--border)',borderBottom:'none',borderRadius:'12px 12px 0 0',padding:'7px 14px',display:'flex',alignItems:'center',gap:12}}>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:13,fontWeight:700,color:'#ffd700'}}>⭐ {hud.score}</div>
            <div style={{display:'flex',gap:3}}>
              {Array.from({length:5}).map((_,i)=>(
                <span key={i} style={{fontSize:13,opacity:i<hud.lives?1:.15}}>❤️</span>
              ))}
            </div>
            <div style={{display:'flex',gap:6,alignItems:'center'}}>
              {hud.shield && <span style={{fontSize:10,color:'#00d4ff',fontWeight:700}}>🛡️</span>}
              {hud.rapid  && <span style={{fontSize:10,color:'#ff6b35',fontWeight:700}}>🔥</span>}
              {hud.spread && <span style={{fontSize:10,color:'#a855f7',fontWeight:700}}>💫</span>}
              {hud.combo>=3 && <span style={{fontSize:10,color:'#ff6b35',fontWeight:700}}>×{hud.combo}</span>}
            </div>
            <div style={{marginLeft:'auto',fontFamily:"'Orbitron',sans-serif",fontSize:10,color:'var(--text3)',letterSpacing:1.5}}>
              WAVE {hud.wave}{G.current?.boss?' 👹':''}
            </div>
          </div>

          {/* Canvas */}
          <canvas ref={canvasRef} width={W} height={H}
            style={{display:'block',border:'1px solid var(--border)',borderTop:'none',borderRadius:'0 0 12px 12px',cursor:'none'}}
          />

          {/* MCQ OVERLAY */}
          {screen==='mcq' && mcq && (
            <div style={{position:'absolute',inset:0,background:'rgba(6,11,20,.93)',display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'0 0 12px 12px',backdropFilter:'blur(5px)',zIndex:10}}>
              <div style={{width:'90%',maxWidth:390}}>

                {/* After answer */}
                {mcq.answered && mcq.correct && mcq.reward && (
                  <div style={{textAlign:'center',animation:'popIn .5s ease'}}>
                    <div style={{fontSize:64,display:'block',marginBottom:10}}>{mcq.reward.icon}</div>
                    <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:15,fontWeight:700,color:'#00ff88',letterSpacing:2,marginBottom:5}}>✅ CORRECT! +50 pts</div>
                    <div style={{fontSize:20,fontWeight:700,color:mcq.reward.color,marginBottom:4}}>{mcq.reward.name}</div>
                    <div style={{color:'var(--text2)',fontSize:13}}>{mcq.reward.desc}</div>
                  </div>
                )}
                {mcq.answered && !mcq.correct && (
                  <div style={{textAlign:'center',animation:'wrongShake .4s ease'}}>
                    <div style={{fontSize:60,display:'block',marginBottom:10}}>❌</div>
                    <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:15,fontWeight:700,color:'#ff3b5c',letterSpacing:2,marginBottom:5}}>WRONG! No powerup.</div>
                    <div style={{color:'var(--text2)',fontSize:13}}>Keep fighting!</div>
                  </div>
                )}

                {/* Question */}
                {!mcq.answered && (
                  <div style={{animation:'popIn .4s cubic-bezier(.34,1.56,.64,1)'}}>
                    <div style={{background:`${mcq.q.sc}18`,border:`1px solid ${mcq.q.sc}44`,borderRadius:'12px 12px 0 0',padding:'10px 16px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <span style={{fontFamily:"'Orbitron',sans-serif",fontSize:10,fontWeight:700,letterSpacing:2,color:mcq.q.sc}}>⚡ {mcq.q.sub} CHALLENGE</span>
                      <span style={{fontSize:11,color:'var(--text3)'}}>Answer for a powerup!</span>
                    </div>
                    <div style={{background:'var(--bg2)',border:`1px solid ${mcq.q.sc}22`,borderTop:'none',borderRadius:'0 0 12px 12px',padding:'18px 16px'}}>
                      <p style={{fontSize:16,fontWeight:600,color:'var(--text)',lineHeight:1.55,marginBottom:16}}>{mcq.q.q}</p>
                      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:9}}>
                        {mcq.q.opts.map((opt,i)=>(
                          <button key={i} onClick={()=>answerMCQ(i)}
                            style={{display:'flex',alignItems:'center',gap:9,padding:'11px 13px',background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:10,color:'var(--text)',cursor:'pointer',fontFamily:"'Rajdhani',sans-serif",fontSize:14,fontWeight:500,transition:'all .18s',textAlign:'left',width:'100%'}}
                            onMouseEnter={e=>{e.currentTarget.style.borderColor=mcq.q.sc;e.currentTarget.style.transform='translateY(-2px)'}}
                            onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.transform='translateY(0)'}}
                          >
                            <span style={{width:23,height:23,borderRadius:6,background:'var(--bg4)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'Share Tech Mono',monospace",fontSize:10,fontWeight:700,flexShrink:0,color:'var(--text3)'}}>
                              {['A','B','C','D'][i]}
                            </span>
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── LEVEL UP ── */}
      {screen==='levelup' && lvlInfo && (
        <div style={{maxWidth:440,width:'100%',animation:'popIn .5s cubic-bezier(.34,1.56,.64,1)'}}>
          <div style={{background:'var(--bg2)',border:`2px solid ${lvlInfo.boss?'#ffd70044':'#00d4ff44'}`,borderRadius:18,padding:'36px 32px',textAlign:'center',boxShadow:`0 0 50px ${lvlInfo.boss?'#ffd70022':'#00d4ff18'}`}}>
            <div style={{fontSize:62,display:'block',marginBottom:10}}>{lvlInfo.boss?'🏆':'⭐'}</div>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:11,letterSpacing:3,color:lvlInfo.boss?'#ffd700':'#00d4ff',marginBottom:6}}>{lvlInfo.boss?'⚔ BOSS DEFEATED!':'WAVE CLEARED!'}</div>
            <h2 style={{fontFamily:"'Orbitron',sans-serif",fontSize:20,fontWeight:900,color:'var(--text)',marginBottom:22}}>Wave {lvlInfo.wave} Complete!</h2>

            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:20}}>
              {[
                {icon:'⭐',label:'Score',  val:lvlInfo.score,          color:'#ffd700'},
                {icon:'🔥',label:'Combo',  val:`×${lvlInfo.combo}`,    color:'#ff6b35'},
                {icon:'🌊',label:'Next',   val:lvlInfo.wave+1>9?'🏆':lvlInfo.wave+1, color:'#00d4ff'},
              ].map(s=>(
                <div key={s.label} style={{background:'var(--bg3)',borderRadius:10,padding:12,border:'1px solid var(--border)'}}>
                  <div style={{fontSize:20}}>{s.icon}</div>
                  <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:18,fontWeight:700,color:s.color,marginTop:3}}>{s.val}</div>
                  <div style={{fontSize:9,color:'var(--text3)',letterSpacing:1.5,marginTop:2}}>{s.label}</div>
                </div>
              ))}
            </div>

            {lvlInfo.bonus && lvlInfo.wave<9 && (
              <div style={{background:'rgba(255,215,0,.05)',border:'1px solid rgba(255,215,0,.2)',borderRadius:10,padding:'12px 16px',marginBottom:20,display:'flex',alignItems:'center',gap:12,justifyContent:'center'}}>
                <span style={{fontSize:30}}>{lvlInfo.bonus.icon}</span>
                <div style={{textAlign:'left'}}>
                  <div style={{fontWeight:700,color:lvlInfo.bonus.color,fontSize:14}}>{lvlInfo.bonus.name}</div>
                  <div style={{fontSize:12,color:'var(--text2)'}}>Auto-applied to next wave!</div>
                </div>
              </div>
            )}

            <button onClick={nextWave}
              style={{background:'linear-gradient(135deg,#00d4ff,#0040ff)',color:'#000',border:'none',borderRadius:50,padding:'13px 38px',fontFamily:"'Orbitron',sans-serif",fontSize:13,fontWeight:700,letterSpacing:2,cursor:'pointer',boxShadow:'0 5px 18px #00d4ff44'}}>
              {lvlInfo.wave>=9?'🏆 FINAL BOSS':'🚀 NEXT WAVE →'}
            </button>
          </div>
        </div>
      )}

      {/* ── GAME OVER ── */}
      {screen==='gameover' && (
        <div style={{maxWidth:400,width:'100%',animation:'popIn .4s ease'}}>
          <div style={{background:'var(--bg2)',border:'2px solid rgba(255,59,92,.4)',borderRadius:18,padding:'36px 32px',textAlign:'center',boxShadow:'0 0 40px rgba(255,59,92,.15)'}}>
            <div style={{fontSize:66,display:'block',animation:'float 3s ease infinite',marginBottom:12}}>💀</div>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:26,fontWeight:900,color:'#ff3b5c',marginBottom:8}}>GAME OVER</div>
            <p style={{color:'var(--text2)',marginBottom:20}}>Destroyed on Wave {G.current?.wave}!</p>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:34,fontWeight:900,color:'#ffd700',marginBottom:22}}>{G.current?.score||0}</div>
            <button onClick={startGame}
              style={{background:'linear-gradient(135deg,#ff3b5c,#c01535)',color:'#fff',border:'none',borderRadius:50,padding:'13px 36px',fontFamily:"'Orbitron',sans-serif",fontSize:13,fontWeight:700,letterSpacing:2,cursor:'pointer'}}>
              🔄 TRY AGAIN
            </button>
          </div>
        </div>
      )}

      {/* ── WIN ── */}
      {screen==='win' && (
        <div style={{maxWidth:420,width:'100%',animation:'popIn .5s ease'}}>
          <div style={{background:'var(--bg2)',border:'2px solid rgba(255,215,0,.4)',borderRadius:18,padding:'36px 32px',textAlign:'center',boxShadow:'0 0 60px rgba(255,215,0,.15)'}}>
            <div style={{fontSize:68,display:'block',animation:'float 3s ease infinite',marginBottom:12}}>🏆</div>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:26,fontWeight:900,background:'linear-gradient(135deg,#ffd700,#ff6b35)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',marginBottom:8}}>YOU WIN!</div>
            <p style={{color:'var(--text2)',marginBottom:22}}>All 9 waves defeated. True Legend! 🎉</p>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:34,fontWeight:900,color:'#ffd700',marginBottom:22}}>{G.current?.score||0} pts</div>
            <button onClick={startGame}
              style={{background:'linear-gradient(135deg,#ffd700,#ff6b35)',color:'#000',border:'none',borderRadius:50,padding:'13px 36px',fontFamily:"'Orbitron',sans-serif",fontSize:13,fontWeight:700,letterSpacing:2,cursor:'pointer'}}>
              🚀 PLAY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
