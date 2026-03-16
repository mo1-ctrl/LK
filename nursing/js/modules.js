// ===== NursingPro — js/modules.js =====

// ── AUTH ─────────────────────────────────────────────────
const Auth = {
  current: null,

  init(db) {
    const s = sessionStorage.getItem('np_user');
    if (s) {
      try {
        const u = JSON.parse(s);
        const f = db.users.find(x => x.id === u.id);
        if (f && f.active) { this.current = f; return true; }
      } catch {}
    }
    return false;
  },

  login(db, email, pass) {
    const u = db.users.find(x => x.email === email && x.password === pass);
    if (!u) return { ok: false, err: 'البريد أو كلمة المرور غلط.' };
    if (!u.active) return { ok: false, err: 'الحساب موقوف. تواصل مع الأدمن.' };
    this.current = u;
    sessionStorage.setItem('np_user', JSON.stringify({ id: u.id }));
    return { ok: true, user: u };
  },

  async register(db, name, email, pass, year) {
    if (!name.trim() || !email.trim() || !pass.trim())
      return { ok: false, err: 'كل الحقول مطلوبة.' };
    if (pass.length < 6)
      return { ok: false, err: 'كلمة المرور لازم تكون 6 أحرف على الأقل.' };
    if (db.users.find(u => u.email === email))
      return { ok: false, err: 'البريد الإلكتروني مسجّل بالفعل.' };

    const u = {
      id: db.nextUserId++,
      name: name.trim(), email: email.trim(),
      password: pass, role: 'student',
      active: true, year: parseInt(year) || 1
    };
    db.users.push(u);
    this.current = u;
    sessionStorage.setItem('np_user', JSON.stringify({ id: u.id }));
    SheetsDB.saveUser(u);
    return { ok: true, user: u };
  },

  logout() { this.current = null; sessionStorage.removeItem('np_user'); },
  isAdmin() { return this.current?.role === 'admin'; },
  isLoggedIn() { return !!this.current; }
};

// ── SOUNDS ───────────────────────────────────────────────
const Sounds = {
  ctx: null, enabled: true,
  init() { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} },
  resume() { if (this.ctx?.state === 'suspended') this.ctx.resume(); },
  async play(type) {
    if (!this.enabled) return;
    this.resume();
    try { const a = new Audio(`assets/sounds/${type}.mp3`); a.volume = 0.75; await a.play(); return; } catch {}
    if (!this.ctx) return;
    const cfg = {
      correct: { freqs:[523,659,784],      dur:0.14, type:'sine',     vol:0.4  },
      wrong:   { freqs:[220,196,174],      dur:0.18, type:'sawtooth', vol:0.28 },
      pass:    { freqs:[523,659,784,1047], dur:0.16, type:'sine',     vol:0.45 },
      fail:    { freqs:[392,349,311,277],  dur:0.22, type:'triangle', vol:0.28 }
    }[type];
    if (!cfg) return;
    cfg.freqs.forEach((f,i) => {
      const o=this.ctx.createOscillator(),g=this.ctx.createGain();
      o.connect(g);g.connect(this.ctx.destination);
      o.type=cfg.type;o.frequency.value=f;
      const t=this.ctx.currentTime+i*cfg.dur;
      g.gain.setValueAtTime(cfg.vol,t);
      g.gain.exponentialRampToValueAtTime(0.001,t+cfg.dur+0.05);
      o.start(t);o.stop(t+cfg.dur+0.1);
    });
  },
  correct(){ this.play('correct'); },
  wrong()  { this.play('wrong');   },
  pass()   { this.play('pass');    },
  fail()   { this.play('fail');    },
  setEnabled(v){ this.enabled=v; }
};

// ── QUIZ ENGINE ──────────────────────────────────────────
const Quiz = {
  data:null, answers:{}, answered:{}, current:0,
  timeLeft:0, timer:null, lessonTitle:'',

  start(quizData, lessonTitle) {
    this.data=quizData; this.answers={}; this.answered={};
    this.current=0; this.lessonTitle=lessonTitle;
    this.timeLeft=quizData.questions.length*60;
    this.render(); this.startTimer();
  },

  render() {
    const qs=this.data.questions, total=qs.length;
    document.getElementById('quizTitle').textContent=this.lessonTitle+' — كويز';
    document.getElementById('progFill').style.width=((this.current+1)/total*100)+'%';
    this.renderDots();
    const q=qs[this.current];
    const letters=['أ','ب','ج','د'];
    const ans=this.answered[this.current];
    const locked=ans!==undefined;
    document.getElementById('quizBody').innerHTML=`
      <div class="quiz-question">
        <div class="quiz-q-num">سؤال ${this.current+1} من ${total}</div>
        <div class="quiz-q-text">${q.text}</div>
        <div class="quiz-options">
          ${q.options.map((o,i)=>{
            let cls='';
            if(locked){if(i===q.correct)cls='correct';else if(i===ans.sel&&i!==q.correct)cls='wrong';}
            else if(this.answers[this.current]===i)cls='selected';
            return `<button class="opt-btn ${cls}" onclick="Quiz.pick(${i})" ${locked?'disabled':''}><span class="opt-letter">${letters[i]}</span>${o}</button>`;
          }).join('')}
        </div>
        <div class="explanation-box ${locked?'show':''}" id="expBox">
          ${locked?`<div class="exp-label">💡 الشرح</div>${ans.exp||''}`:''}
        </div>
      </div>
      <div class="flex-between mt-2">
        <button class="btn btn-outline btn-sm" onclick="Quiz.prev()" ${this.current===0?'disabled':''}>→ السابق</button>
        <span class="text-muted" style="font-size:0.82rem;">${Object.keys(this.answered).length}/${total} أُجيب عليها</span>
        ${this.current<total-1
          ?`<button class="btn btn-primary btn-sm" onclick="Quiz.next()">التالي ←</button>`
          :`<button class="btn btn-success btn-sm" onclick="Quiz.submit()">تسليم الكويز ✓</button>`}
      </div>`;
  },

  pick(i) {
    if(this.answered[this.current]!==undefined)return;
    const q=this.data.questions[this.current];
    const isCorrect=i===q.correct;
    this.answers[this.current]=i;
    this.answered[this.current]={sel:i,correct:isCorrect,exp:q.explanation||''};
    if(isCorrect)Sounds.correct();else Sounds.wrong();
    this.render();
  },

  prev(){ if(this.current>0){this.current--;this.render();} },
  next(){ if(this.current<this.data.questions.length-1){this.current++;this.render();} },
  goTo(i){ this.current=i;this.render(); },

  renderDots() {
    const total=this.data.questions.length;
    document.getElementById('qDots').innerHTML=Array.from({length:total},(_,i)=>
      `<div class="q-dot ${this.answered[i]!==undefined?'done':''} ${i===this.current?'cur':''}" onclick="Quiz.goTo(${i})">${i+1}</div>`
    ).join('');
  },

  startTimer() {
    clearInterval(this.timer); this.updateTimer();
    this.timer=setInterval(()=>{
      this.timeLeft--;this.updateTimer();
      if(this.timeLeft<=0){clearInterval(this.timer);this.submit();}
    },1000);
  },

  updateTimer() {
    const m=String(Math.floor(this.timeLeft/60)).padStart(2,'0');
    const s=String(this.timeLeft%60).padStart(2,'0');
    const el=document.getElementById('timerDisplay');
    const pill=document.getElementById('timerPill');
    if(el)el.textContent=`${m}:${s}`;
    if(pill){pill.className='timer-pill';if(this.timeLeft<60)pill.classList.add('danger');else if(this.timeLeft<180)pill.classList.add('warn');}
  },

  submit() {
    clearInterval(this.timer);
    const qs=this.data.questions;
    let correct=0,wrong=0,unanswered=0;
    qs.forEach((q,i)=>{const a=this.answered[i];if(!a)unanswered++;else if(a.correct)correct++;else wrong++;});
    const total=qs.length,percent=Math.round(correct/total*100),passed=percent>=60;
    if(passed)Sounds.pass();else Sounds.fail();
    App.showQuizResult({correct,wrong,unanswered,percent,passed,total,answers:this.answered,questions:qs});
  }
};
