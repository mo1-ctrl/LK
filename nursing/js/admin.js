// ===== NursingPro — js/admin.js =====
const Admin = {
  db: null, tab: 'dashboard',

  init(db) { this.db = db; },

  switch(tab) {
    this.tab = tab;
    document.querySelectorAll('.adm-sec').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.sb').forEach(b => b.classList.remove('active'));
    document.getElementById('adm-' + tab)?.classList.add('active');
    document.getElementById('sb-' + tab)?.classList.add('active');
    this['render_' + tab]?.();
  },

  render_dashboard() {
    const db = this.db;
    const students = db.users.filter(u => u.role === 'student');
    document.getElementById('adm-s-subjects').textContent  = db.subjects.length;
    document.getElementById('adm-s-lessons').textContent   = db.lessons.length;
    document.getElementById('adm-s-students').textContent  = students.length;
    document.getElementById('adm-s-results').textContent   = db.results.length;
  },

  render_content() {
    const tbody = document.getElementById('admLessonTbody');
    if (!this.db.lessons.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-muted)">لا توجد دروس بعد.</td></tr>';
      return;
    }
    tbody.innerHTML = this.db.lessons.map(l => {
      const subj = this.db.subjects.find(s => s.id === l.subjectId);
      const year = subj ? this.db.years.find(y => y.id === subj.yearId) : null;
      return `<tr>
        <td><strong>${l.title}</strong></td>
        <td>${subj?.title || '-'}</td>
        <td>${year?.title || '-'}</td>
        <td>${l.pdfFile ? `<span class="badge badge-blue">📄 ${l.pdfFile}</span>` : '<span class="text-muted">—</span>'}</td>
        <td>${l.quizFile ? `<span class="badge badge-green">✓ ${l.quizFile}</span>` : '<span class="badge badge-gray">لا يوجد</span>'}</td>
        <td>
          <div class="btn-row">
            <button class="btn btn-outline btn-sm" onclick="Admin.editLesson(${l.id})">تعديل</button>
            <button class="btn btn-danger" onclick="Admin.deleteLesson(${l.id})">حذف</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  },

  render_subjects() {
    const tbody = document.getElementById('admSubjectTbody');
    if (!this.db.subjects.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:2rem;color:var(--text-muted)">لا توجد مواد بعد.</td></tr>';
      return;
    }
    tbody.innerHTML = this.db.subjects.map(s => {
      const year  = this.db.years.find(y => y.id === s.yearId);
      const lcount = this.db.lessons.filter(l => l.subjectId === s.id).length;
      return `<tr>
        <td><strong>${s.icon} ${s.title}</strong></td>
        <td><span class="badge badge-blue">${year?.title || '-'}</span></td>
        <td>${lcount} درس</td>
        <td>
          <div class="btn-row">
            <button class="btn btn-outline btn-sm" onclick="Admin.editSubject(${s.id})">تعديل</button>
            <button class="btn btn-danger" onclick="Admin.deleteSubject(${s.id})">حذف</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  },

  render_students() {
    const students = this.db.users.filter(u => u.role === 'student');
    const tbody = document.getElementById('admStudentTbody');
    if (!students.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text-muted)">لا يوجد طلاب بعد.</td></tr>';
      return;
    }
    tbody.innerHTML = students.map(s => {
      const res = this.db.results.filter(r => r.userId === s.id);
      const avg = res.length ? Math.round(res.reduce((a,r)=>a+r.percent,0)/res.length) : '-';
      return `<tr>
        <td><strong>${s.name}</strong></td>
        <td>${s.email}</td>
        <td><span class="badge badge-blue">السنة ${s.year||1}</span></td>
        <td>${res.length} (متوسط: ${avg}${typeof avg==='number'?'%':''})</td>
        <td>
          <div class="btn-row">
            <span class="badge ${s.active?'badge-green':'badge-red'}">${s.active?'نشط':'موقوف'}</span>
            <button class="btn btn-sm ${s.active?'btn-danger':'btn-success'}" onclick="Admin.toggleStudent(${s.id})">${s.active?'إيقاف':'تفعيل'}</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  },

  // ── Sheets live view ───────────────────────────────────
  async render_sheets() {
    const el = document.getElementById('sheetsContent');
    el.innerHTML = `<div style="text-align:center;padding:2rem;color:var(--text-muted);">
      <div style="font-size:2rem;margin-bottom:8px;">⏳</div>جاري تحميل البيانات من Google Sheets...</div>`;

    try {
      const [resultsRaw, usersRaw] = await Promise.all([
        SheetsDB.loadResults(),
        SheetsDB.loadUsers()
      ]);

      const results = resultsRaw.slice(1); // skip header if any
      const users   = usersRaw.slice(1);

      el.innerHTML = `
        <div class="section-title" style="margin-bottom:1rem;">📊 نتائج الكويز — من Google Sheets</div>
        ${results.length === 0
          ? '<div class="empty-state"><div class="ei">📭</div><p>لا توجد نتائج بعد. ستظهر هنا بمجرد أداء أي طالب لكويز.</p></div>'
          : `<div class="card mb-3">
              <div class="tbl-wrap">
                <table>
                  <thead><tr>
                    <th>الطالب</th><th>البريد</th><th>الدرس</th>
                    <th>النتيجة</th><th>الحالة</th><th>صح</th><th>غلط</th><th>التاريخ</th><th>الوقت</th>
                  </tr></thead>
                  <tbody>
                    ${results.map((r,i) => `<tr>
                      <td><strong>${r[1]||'-'}</strong></td>
                      <td class="text-muted">${r[2]||'-'}</td>
                      <td>${r[3]||'-'}</td>
                      <td><strong>${r[4]||'-'}</strong></td>
                      <td><span class="badge ${(r[5]||'').includes('نجح')?'badge-green':'badge-red'}">${r[5]||'-'}</span></td>
                      <td style="color:var(--success);font-weight:700;">${r[6]||'-'}</td>
                      <td style="color:var(--danger);font-weight:700;">${r[7]||'-'}</td>
                      <td class="text-muted">${r[9]||'-'}</td>
                      <td class="text-muted">${r[10]||'-'}</td>
                    </tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </div>`
        }
        <div class="section-title" style="margin-bottom:1rem;">👥 الطلاب المسجلون — من Google Sheets</div>
        ${users.length === 0
          ? '<div class="empty-state"><div class="ei">📭</div><p>لا يوجد طلاب مسجلون بعد.</p></div>'
          : `<div class="card">
              <div class="tbl-wrap">
                <table>
                  <thead><tr><th>#</th><th>الاسم</th><th>البريد</th><th>الدور</th><th>السنة</th><th>تاريخ التسجيل</th></tr></thead>
                  <tbody>
                    ${users.map((u,i) => `<tr>
                      <td class="text-muted">${u[0]||i+1}</td>
                      <td><strong>${u[1]||'-'}</strong></td>
                      <td class="text-muted">${u[2]||'-'}</td>
                      <td><span class="badge badge-blue">${u[3]||'-'}</span></td>
                      <td><span class="badge badge-purple">السنة ${u[4]||'-'}</span></td>
                      <td class="text-muted">${u[5]||'-'}</td>
                    </tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </div>`
        }
        <div style="text-align:center;margin-top:1.5rem;">
          <button class="btn btn-outline btn-sm" onclick="Admin.render_sheets()">🔄 تحديث البيانات</button>
        </div>`;
    } catch(e) {
      el.innerHTML = `<div class="alert alert-danger">حدث خطأ أثناء تحميل البيانات من Google Sheets.<br>تأكد من إعداد الـ Script بشكل صحيح.</div>`;
    }
  },

  render_settings() {
    const s = this.db.settings;
    document.getElementById('setPName').value      = s.platformName   || '';
    document.getElementById('setOwner').value      = s.owner          || '';
    document.getElementById('setHeader').value     = s.headerText     || '';
    document.getElementById('setFooter').value     = s.footerText     || '';
    document.getElementById('setEmail').value      = s.contactEmail   || '';
    document.getElementById('setPhone').value      = s.contactPhone   || '';
    document.getElementById('setWhatsapp').value   = s.contactWhatsapp|| '';
    document.getElementById('setFacebook').value   = s.contactFacebook|| '';
    document.getElementById('setSoundOn').checked  = s.soundEnabled   !== false;
  },

  saveSettings() {
    const s = this.db.settings;
    s.platformName    = document.getElementById('setPName').value.trim()    || 'NursingPro';
    s.owner           = document.getElementById('setOwner').value.trim();
    s.headerText      = document.getElementById('setHeader').value.trim();
    s.footerText      = document.getElementById('setFooter').value.trim();
    s.contactEmail    = document.getElementById('setEmail').value.trim();
    s.contactPhone    = document.getElementById('setPhone').value.trim();
    s.contactWhatsapp = document.getElementById('setWhatsapp').value.trim();
    s.contactFacebook = document.getElementById('setFacebook').value.trim();
    s.soundEnabled    = document.getElementById('setSoundOn').checked;
    DB.save(this.db);
    Sounds.setEnabled(s.soundEnabled);
    App.applySettings();
    App.toast('تم حفظ الإعدادات!', 'success');
  },

  // ── Subjects ──────────────────────────────────────────
  openAddSubject() {
    document.getElementById('subjModalTitle').textContent = 'إضافة مادة';
    document.getElementById('fSubjYearId').value = '1';
    document.getElementById('fSubjTitle').value  = '';
    document.getElementById('fSubjIcon').value   = '📖';
    document.getElementById('fSubjDesc').value   = '';
    this._editingSubjectId = null;
    App.openModal('subjModal');
  },
  editSubject(id) {
    const s = this.db.subjects.find(x => x.id === id); if (!s) return;
    document.getElementById('subjModalTitle').textContent = 'تعديل مادة';
    document.getElementById('fSubjYearId').value = s.yearId;
    document.getElementById('fSubjTitle').value  = s.title;
    document.getElementById('fSubjIcon').value   = s.icon || '📖';
    document.getElementById('fSubjDesc').value   = s.description || '';
    this._editingSubjectId = id;
    App.openModal('subjModal');
  },
  saveSubject() {
    const yearId = parseInt(document.getElementById('fSubjYearId').value);
    const title  = document.getElementById('fSubjTitle').value.trim();
    const icon   = document.getElementById('fSubjIcon').value.trim() || '📖';
    const description = document.getElementById('fSubjDesc').value.trim();
    if (!title) { App.toast('اسم المادة مطلوب.', 'danger'); return; }
    if (this._editingSubjectId) {
      const idx = this.db.subjects.findIndex(x => x.id === this._editingSubjectId);
      if (idx !== -1) this.db.subjects[idx] = { ...this.db.subjects[idx], yearId, title, icon, description };
    } else {
      this.db.subjects.push({ id: this.db.nextSubjectId++, yearId, title, icon, description });
    }
    DB.save(this.db); App.closeModal('subjModal'); this.render_subjects();
    App.toast('تم حفظ المادة!', 'success');
  },
  deleteSubject(id) {
    if (!confirm('هل تريد حذف هذه المادة وكل دروسها؟')) return;
    this.db.subjects = this.db.subjects.filter(s => s.id !== id);
    this.db.lessons  = this.db.lessons.filter(l => l.subjectId !== id);
    DB.save(this.db); this.render_subjects();
    App.toast('تم حذف المادة.', 'success');
  },

  // ── Lessons ───────────────────────────────────────────
  openAddLesson() {
    document.getElementById('lessonModalTitle').textContent = 'إضافة درس';
    document.getElementById('fLessonSubject').innerHTML = this.db.subjects.map(s =>
      `<option value="${s.id}">${s.title} (${this.db.years.find(y=>y.id===s.yearId)?.title||''})</option>`
    ).join('');
    document.getElementById('fLessonTitle').value      = '';
    document.getElementById('fLessonDesc').value       = '';
    document.getElementById('fPdfName').value          = '';
    document.getElementById('fSummaryPdfName').value   = '';
    document.getElementById('fQuizName').value         = '';
    this._editingLessonId = null;
    App.openModal('lessonModal');
  },
  editLesson(id) {
    const l = this.db.lessons.find(x => x.id === id); if (!l) return;
    document.getElementById('lessonModalTitle').textContent = 'تعديل درس';
    document.getElementById('fLessonSubject').innerHTML = this.db.subjects.map(s =>
      `<option value="${s.id}" ${s.id===l.subjectId?'selected':''}>${s.title} (${this.db.years.find(y=>y.id===s.yearId)?.title||''})</option>`
    ).join('');
    document.getElementById('fLessonTitle').value      = l.title;
    document.getElementById('fLessonDesc').value       = l.description || '';
    document.getElementById('fPdfName').value          = l.pdfFile         || '';
    document.getElementById('fSummaryPdfName').value   = l.summaryPdfFile  || '';
    document.getElementById('fQuizName').value         = l.quizFile        || '';
    this._editingLessonId = id;
    App.openModal('lessonModal');
  },
  saveLesson() {
    const subjectId      = parseInt(document.getElementById('fLessonSubject').value);
    const title          = document.getElementById('fLessonTitle').value.trim();
    const description    = document.getElementById('fLessonDesc').value.trim();
    const pdfFile        = document.getElementById('fPdfName').value.trim();
    const summaryPdfFile = document.getElementById('fSummaryPdfName').value.trim();
    const quizFile       = document.getElementById('fQuizName').value.trim();
    if (!title) { App.toast('عنوان الدرس مطلوب.', 'danger'); return; }
    if (this._editingLessonId) {
      const idx = this.db.lessons.findIndex(x => x.id === this._editingLessonId);
      if (idx !== -1) this.db.lessons[idx] = { ...this.db.lessons[idx], subjectId, title, description, pdfFile, summaryPdfFile, quizFile };
    } else {
      this.db.lessons.push({ id: this.db.nextLessonId++, subjectId, title, description, pdfFile, summaryPdfFile, quizFile, images: [] });
    }
    DB.save(this.db); App.closeModal('lessonModal'); this.render_content();
    App.toast('تم حفظ الدرس!', 'success');
  },
  deleteLesson(id) {
    if (!confirm('هل تريد حذف هذا الدرس؟')) return;
    this.db.lessons = this.db.lessons.filter(l => l.id !== id);
    DB.save(this.db); this.render_content();
    App.toast('تم حذف الدرس.', 'success');
  },

  uploadQuizFile(input) {
    const file = input.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data.questions || !Array.isArray(data.questions)) throw new Error('Invalid');
        this.db.quizzes[file.name] = data;
        DB.save(this.db);
        App.toast(`تم رفع الكويز "${file.name}" — ${data.questions.length} سؤال`, 'success');
        const tag = document.getElementById('uploadedQuizName');
        if (tag) { tag.textContent = file.name; tag.style.display = 'inline-flex'; }
      } catch { App.toast('ملف JSON غير صالح. تحقق من التنسيق.', 'danger'); }
    };
    reader.readAsText(file);
  },

  toggleStudent(id) {
    const u = this.db.users.find(x => x.id === id); if (!u) return;
    u.active = !u.active; DB.save(this.db); this.render_students();
    App.toast(`تم ${u.active ? 'تفعيل' : 'إيقاف'} الطالب.`, 'success');
  }
};
