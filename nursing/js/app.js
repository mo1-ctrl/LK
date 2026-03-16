// ===== NursingPro — js/app.js =====
const App = {
  db: null,
  _currentYear: null,
  _currentSubject: null,
  _currentLesson: null,

  init() {
    this.db = DB.load();
    Sounds.init();
    Sounds.setEnabled(this.db.settings.soundEnabled !== false);
    this.applySettings();
    const restored = Auth.init(this.db);
    this.updateNav();
    if (restored) {
      if (Auth.isAdmin()) { Admin.init(this.db); Admin.switch('dashboard'); this.showPage('admin'); }
      else { this.renderHome(); this.showPage('home'); }
    } else {
      this.renderHome(); this.showPage('home');
    }
  },

  applySettings() {
    const s = this.db.settings;
    document.getElementById('sitePlatformName').textContent = s.platformName || 'NursingPro';
    document.getElementById('navBrand').textContent = s.platformName || 'NursingPro';
    document.getElementById('siteHeaderText').textContent = s.headerText || 'منصة التمريض التعليمية الكاملة';
    document.getElementById('siteFooterText').textContent = s.footerText || '© 2025 NursingPro — RN/MohammedSalah';
    const contacts = document.getElementById('footerContacts');
    const links = [];
    if (s.contactEmail)    links.push(`<a href="mailto:${s.contactEmail}">✉ ${s.contactEmail}</a>`);
    if (s.contactPhone)    links.push(`<a href="tel:${s.contactPhone}">📞 ${s.contactPhone}</a>`);
    if (s.contactWhatsapp) links.push(`<a href="https://wa.me/${s.contactWhatsapp.replace(/\D/g,'')}">💬 واتساب</a>`);
    if (s.contactFacebook) links.push(`<a href="${s.contactFacebook}" target="_blank">📘 فيسبوك</a>`);
    contacts.innerHTML = links.join('');
  },

  showPage(name) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + name)?.classList.add('active');
    window.scrollTo(0, 0);
  },

  updateNav() {
    const nav = document.getElementById('navActions');
    if (!Auth.isLoggedIn()) {
      nav.innerHTML = `
        <button class="nav-btn outline" onclick="App.showPage('login')">تسجيل الدخول</button>
        <button class="nav-btn solid" onclick="App.showPage('register')">إنشاء حساب</button>`;
    } else {
      nav.innerHTML = `
        <div class="user-chip">
          <div class="avatar">${Auth.current.name[0]}</div>
          ${Auth.current.name}
          ${Auth.isAdmin() ? '<span class="badge badge-amber" style="font-size:0.7rem;padding:2px 7px;margin-right:4px;">أدمن</span>' : ''}
        </div>
        <button class="nav-btn outline" onclick="App.logout()">خروج</button>`;
    }
  },

  renderHome() {
    const db = this.db;
    document.getElementById('homeStatSubjects').textContent = db.subjects.length;
    document.getElementById('homeStatLessons').textContent = db.lessons.length;
    document.getElementById('homeStatQuizzes').textContent = Object.keys(db.quizzes).length;
    const grid = document.getElementById('yearsGrid');
    grid.innerHTML = db.years.map(y => {
      const sc = db.subjects.filter(s => s.yearId === y.id).length;
      return `<div class="year-card" style="--yc:${y.color}" onclick="App.openYear(${y.id})">
        <div class="yi">${y.icon}</div>
        <h3>${y.title}</h3>
        <p>${y.subtitle}</p>
        <div class="yc">${sc} مادة</div>
      </div>`;
    }).join('');
  },

  openYear(yearId) {
    if (!Auth.isLoggedIn()) { this.showPage('login'); return; }
    const year = this.db.years.find(y => y.id === yearId); if (!year) return;
    this._currentYear = year;
    document.getElementById('yearPageTitle').textContent = year.title + ' — ' + year.subtitle;
    document.getElementById('bcYear').textContent = year.title;
    const subjects = this.db.subjects.filter(s => s.yearId === yearId);
    const grid = document.getElementById('subjectsGrid');
    if (!subjects.length) {
      grid.innerHTML = '<div class="empty-state"><div class="ei">📭</div><p>لا توجد مواد بعد.</p></div>';
    } else {
      grid.innerHTML = subjects.map(s => {
        const lc = this.db.lessons.filter(l => l.subjectId === s.id).length;
        return `<div class="subject-card" onclick="App.openSubject(${s.id})">
          <div class="sub-icon">${s.icon}</div>
          <h3>${s.title}</h3>
          <p>${s.description || ''}</p>
          <div style="margin-top:8px;"><span class="badge badge-blue">${lc} درس</span></div>
        </div>`;
      }).join('');
    }
    this.showPage('year');
  },

  openSubject(subjectId) {
    const subj = this.db.subjects.find(s => s.id === subjectId); if (!subj) return;
    this._currentSubject = subj;
    const year = this.db.years.find(y => y.id === subj.yearId);
    document.getElementById('subjPageTitle').textContent = subj.icon + ' ' + subj.title;
    document.getElementById('subjPageDesc').textContent = subj.description || '';
    document.getElementById('bcSubjYear').textContent = year?.title || '';
    document.getElementById('bcSubj').textContent = subj.title;
    const lessons = this.db.lessons.filter(l => l.subjectId === subjectId);
    const list = document.getElementById('lessonsList');
    if (!lessons.length) {
      list.innerHTML = '<div class="empty-state"><div class="ei">📭</div><p>لا توجد دروس بعد.</p></div>';
    } else {
      list.innerHTML = lessons.map(l => `
        <div class="lesson-card" onclick="App.openLesson(${l.id})">
          <div class="lesson-icon">📘</div>
          <div class="lesson-info">
            <h3>${l.title}</h3>
            <p>${l.description || ''}</p>
            <div class="lesson-tags">
              ${l.pdfFile        ? '<span class="badge badge-blue">📄 PDF المحاضرة</span>' : ''}
              ${l.summaryPdfFile ? '<span class="badge badge-purple">📋 PDF الملخص</span>' : ''}
              ${l.quizFile && this.db.quizzes[l.quizFile] ? '<span class="badge badge-green">✓ كويز</span>' : ''}
            </div>
          </div>
          <span style="color:var(--text-muted);font-size:1.2rem;">›</span>
        </div>`).join('');
    }
    this.showPage('subject');
  },

  openLesson(lessonId) {
    const lesson = this.db.lessons.find(l => l.id === lessonId); if (!lesson) return;
    this._currentLesson = lesson;
    const subj = this.db.subjects.find(s => s.id === lesson.subjectId);
    const year = subj ? this.db.years.find(y => y.id === subj.yearId) : null;
    document.getElementById('lessonTitle').textContent = lesson.title;
    document.getElementById('lessonDesc').textContent = lesson.description || '';
    document.getElementById('bcLessonYear').textContent = year?.title || '';
    document.getElementById('bcLessonSubj').textContent = subj?.title || '';
    document.getElementById('bcLesson').textContent = lesson.title;

    const hasPdf = !!lesson.pdfFile;
    const hasSummary = !!lesson.summaryPdfFile;
    const quizData = lesson.quizFile ? this.db.quizzes[lesson.quizFile] : null;

    document.getElementById('tabLecture').style.display = hasPdf ? '' : 'none';
    document.getElementById('tabSummary').style.display = hasSummary ? '' : 'none';
    document.getElementById('tabQuiz').style.display = quizData ? '' : 'none';

    if (hasPdf) {
      document.getElementById('pdfDownloadBtn').href = `assets/lessons/${lesson.pdfFile}`;
      document.getElementById('pdfFileName').textContent = lesson.pdfFile;
      document.getElementById('pdfViewBtn').href = `assets/lessons/${lesson.pdfFile}`;
    }
    if (hasSummary) {
      document.getElementById('summaryDownloadBtn').href = `assets/lessons/${lesson.summaryPdfFile}`;
      document.getElementById('summaryFileName').textContent = lesson.summaryPdfFile;
      document.getElementById('summaryViewBtn').href = `assets/lessons/${lesson.summaryPdfFile}`;
    }
    document.getElementById('quizAvailable').style.display = quizData ? '' : 'none';
    document.getElementById('quizUnavailable').style.display = quizData ? 'none' : '';
    if (quizData) document.getElementById('quizQCount').textContent = quizData.questions.length;

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    const firstTab = hasPdf ? 'tab-lecture' : hasSummary ? 'tab-summary' : 'tab-quiz';
    document.getElementById(firstTab + '-btn')?.classList.add('active');
    document.getElementById(firstTab + '-content')?.classList.add('active');
    this.showPage('lesson');
  },

  switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(tabId + '-btn')?.classList.add('active');
    document.getElementById(tabId + '-content')?.classList.add('active');
  },

  startQuiz() {
    const lesson = this._currentLesson; if (!lesson) return;
    const quizData = this.db.quizzes[lesson.quizFile]; if (!quizData) return;
    this.showPage('quiz');
    Quiz.start(quizData, lesson.title);
  },

  async showQuizResult(result) {
    const { percent, passed, correct, wrong, unanswered, questions, answers } = result;

    // Save locally
    const rec = {
      id: this.db.nextResultId++,
      userId: Auth.current.id,
      lessonId: this._currentLesson?.id,
      percent, passed, correct, wrong, unanswered,
      date: new Date().toLocaleDateString('ar-EG')
    };
    this.db.results.push(rec);
    DB.save(this.db);

    // ✅ Save to Google Sheets
    await SheetsDB.saveResult(
      { ...rec, email: Auth.current.email },
      Auth.current.name,
      this._currentLesson?.title || ''
    );

    // Render result page
    document.getElementById('rScore').textContent = percent + '%';
    document.getElementById('rVerdict').textContent = passed ? '🎉 أحسنت! لقد نجحت' : '📚 واصل المذاكرة — تقدر تعملها!';
    document.getElementById('rVerdict').className = 'r-verdict ' + (passed ? 'pass' : 'fail');
    document.getElementById('rCorrect').textContent = correct;
    document.getElementById('rWrong').textContent = wrong;
    document.getElementById('rUnanswered').textContent = unanswered;
    document.getElementById('rLesson').textContent = this._currentLesson?.title || '';

    if (passed) this.confetti();

    const letters = ['أ','ب','ج','د'];
    document.getElementById('reviewList').innerHTML = questions.map((q, i) => {
      const a = answers[i];
      return `<div class="quiz-question" style="padding:1.2rem;">
        <div class="quiz-q-num">س${i+1}</div>
        <div class="quiz-q-text" style="font-size:0.95rem;">${q.text}</div>
        ${a
          ? `<div class="${a.correct ? 'alert alert-success' : 'alert alert-danger'}" style="margin-top:8px;padding:7px 12px;font-size:0.85rem;font-weight:600;">${a.correct?'✓':'✗'} إجابتك: ${letters[a.sel]}) ${q.options[a.sel]}</div>`
          : '<div class="alert alert-danger" style="margin-top:8px;padding:7px 12px;">لم تُجب</div>'}
        ${!a?.correct ? `<div class="alert alert-info" style="margin-top:4px;padding:7px 12px;font-size:0.85rem;font-weight:600;">✓ الإجابة الصحيحة: ${letters[q.correct]}) ${q.options[q.correct]}</div>` : ''}
        ${q.explanation ? `<div class="explanation-box show"><div class="exp-label">💡 الشرح</div>${q.explanation}</div>` : ''}
      </div>`;
    }).join('');
    this.showPage('result');
  },

  confetti() {
    const c = document.createElement('div'); c.className = 'confetti-wrap'; document.body.appendChild(c);
    const colors = ['#f59e0b','#10b981','#2d7fd4','#ef4444','#8b5cf6','#ec4899'];
    for (let i = 0; i < 90; i++) {
      const p = document.createElement('div'); p.className = 'cp';
      p.style.cssText = `left:${Math.random()*100}%;background:${colors[Math.floor(Math.random()*colors.length)]};border-radius:${Math.random()>.5?'50%':'2px'};width:${6+Math.random()*8}px;height:${6+Math.random()*8}px;animation-duration:${2+Math.random()*2}s;animation-delay:${Math.random()}s;`;
      c.appendChild(p);
    }
    setTimeout(() => c.remove(), 4500);
  },

  async doLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const pass  = document.getElementById('loginPass').value;
    const r = Auth.login(this.db, email, pass);
    if (!r.ok) { this.showAlert('loginAlert', r.err, 'danger'); return; }
    this.updateNav();
    if (Auth.isAdmin()) { Admin.init(this.db); Admin.switch('dashboard'); this.showPage('admin'); }
    else { this.renderHome(); this.showPage('home'); }
  },

  async doRegister() {
    const name  = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pass  = document.getElementById('regPass').value;
    const year  = document.getElementById('regYear').value;
    const r = await Auth.register(this.db, name, email, pass, year);
    if (!r.ok) { this.showAlert('regAlert', r.err, 'danger'); return; }
    DB.save(this.db);
    this.updateNav();
    this.showAlert('regAlert', 'تم إنشاء الحساب بنجاح! أهلاً بك ' + name, 'success');
    setTimeout(() => { this.renderHome(); this.showPage('home'); }, 900);
  },

  logout() { Auth.logout(); this.updateNav(); this.renderHome(); this.showPage('home'); },

  goToDashboard() {
    if (Auth.isAdmin()) { Admin.switch('dashboard'); this.showPage('admin'); }
    else { this.renderHome(); this.showPage('home'); }
  },

  showAlert(id, msg, type) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
  },
  openModal(id)  { document.getElementById(id)?.classList.add('open');    },
  closeModal(id) { document.getElementById(id)?.classList.remove('open'); },
  toast(msg, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast ${type}`; el.textContent = msg;
    document.body.appendChild(el); setTimeout(() => el.remove(), 3000);
  }
};

window.addEventListener('load', () => App.init());
