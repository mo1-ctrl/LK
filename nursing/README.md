# NursingPro — Nursing Education Platform
**Owner: RN/MohammedSalah**

---

## 🚀 How to Run
Open `index.html` directly in Chrome, Edge, or Firefox. No server needed.

---

## 🔑 Admin Login
- **Email:** admin@nursingpro.com
- **Password:** admin123

---

## 📁 File Structure
```
nursing/
├── index.html
├── css/style.css
├── js/
│   ├── app.js        ← Main logic
│   ├── admin.js      ← Admin panel
│   └── modules.js    ← Auth, Sounds, Quiz engine
├── data/db.js        ← Database (localStorage)
└── assets/
    ├── sounds/       ← Add your MP3 files here
    │   ├── correct.mp3
    │   ├── wrong.mp3
    │   ├── pass.mp3
    │   └── fail.mp3
    └── lessons/      ← Add PDF and JSON files here
        └── cardiovascular-quiz.json  ← Example quiz file
```

---

## 🔊 Adding Sounds
Place your MP3 files in `assets/sounds/` with these exact names:
| File | When it plays |
|------|--------------|
| correct.mp3 | Student picks right answer |
| wrong.mp3 | Student picks wrong answer |
| pass.mp3 | Student passes the quiz |
| fail.mp3 | Student fails the quiz |

> Without MP3 files, the platform auto-generates tones — no errors.

---

## 📄 Adding PDF Files
1. Put your PDF files inside `assets/lessons/`
2. Name them clearly, e.g.: `anatomy-cardiovascular.pdf`
3. In Admin Panel → Lessons → Add/Edit Lesson → enter the exact filename

---

## ✅ Adding Quiz Files
Each quiz is a `.json` file. Name it to match the lesson.

**Required format:**
```json
{
  "questions": [
    {
      "text": "Your question here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": 1,
      "explanation": "Why option B is correct..."
    }
  ]
}
```
- `"correct"` is the index: 0=A, 1=B, 2=C, 3=D
- `"explanation"` is shown to student after answering (required)

**To upload:** Admin Panel → Upload Files → select your JSON file

---

## 🗂 Suggested File Naming Convention
```
[subject]-[lesson]-lecture.pdf         → anatomy-cardiovascular-lecture.pdf
[subject]-[lesson]-summary.pdf         → anatomy-cardiovascular-summary.pdf
[subject]-[lesson]-quiz.json           → anatomy-cardiovascular-quiz.json
```

---

## 🏥 Platform Structure
```
Platform
└── Years (1, 2, 3, 4) — student chooses
    └── Subjects (e.g. Anatomy, Pharmacology)
        └── Lessons (e.g. The Cardiovascular System)
            ├── Lecture PDF (download/view)
            ├── Summary PDF (download/view)
            └── Quiz (MCQ with instant feedback + explanation)
```

---

## ⚙️ Admin Panel Features
- **Subjects** — add/edit/delete subjects per year
- **Lessons** — add/edit/delete lessons, link PDF and quiz filenames
- **Upload Files** — upload quiz JSON files directly from browser
- **Students** — view all registered students, activate/deactivate
- **Settings** — change platform name, header, footer, contact info (email, phone, WhatsApp, Facebook), enable/disable sounds

---
Built for RN/MohammedSalah — 2025
