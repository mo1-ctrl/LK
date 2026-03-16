// ===== NursingPro — data/db.js =====
const DB = {
  _key: 'nursingpro_db',

  defaults: {
    settings: {
      platformName: 'NursingPro',
      owner: 'RN/MohammedSalah',
      logoText: '🏥 NursingPro',
      headerText: 'Your Complete Nursing Study Platform',
      footerText: '© 2025 NursingPro — RN/MohammedSalah. All rights reserved.',
      contactEmail: '',
      contactPhone: '',
      contactWhatsapp: '',
      contactFacebook: '',
      primaryColor: '#0f4c81',
      soundEnabled: true
    },
    users: [
      { id: 1, name: 'RN/MohammedSalah', email: 'admin@nursingpro.com', password: 'admin123', role: 'admin', active: true },
      { id: 2, name: 'Sara Ahmed', email: 'sara@test.com', password: '123456', role: 'student', active: true, year: 1 }
    ],
    years: [
      { id: 1, title: 'Year 1', subtitle: 'Foundation of Nursing', icon: '🌱', color: '#2563a8' },
      { id: 2, title: 'Year 2', subtitle: 'Clinical Nursing Basics', icon: '📋', color: '#0891b2' },
      { id: 3, title: 'Year 3', subtitle: 'Advanced Patient Care', icon: '💉', color: '#7c3aed' },
      { id: 4, title: 'Year 4', subtitle: 'Specialization & Leadership', icon: '🎓', color: '#0f766e' }
    ],
    subjects: [
      { id: 1, yearId: 1, title: 'Anatomy & Physiology', icon: '🫀', description: 'Structure and function of the human body' },
      { id: 2, yearId: 1, title: 'Fundamentals of Nursing', icon: '🏥', description: 'Core nursing concepts and patient care basics' },
      { id: 3, yearId: 1, title: 'Medical Terminology', icon: '📖', description: 'Language of medicine and healthcare' },
      { id: 4, yearId: 2, title: 'Pharmacology', icon: '💊', description: 'Drugs, dosages, and patient safety' },
      { id: 5, yearId: 2, title: 'Medical-Surgical Nursing', icon: '🔬', description: 'Caring for adult patients pre and post surgery' },
      { id: 6, yearId: 3, title: 'Pediatric Nursing', icon: '👶', description: 'Care for infants, children and adolescents' },
      { id: 7, yearId: 4, title: 'Critical Care Nursing', icon: '🚨', description: 'ICU and emergency patient management' }
    ],
    lessons: [
      {
        id: 1,
        subjectId: 1,
        title: 'The Cardiovascular System',
        description: 'Heart structure, blood vessels, circulation and cardiac cycle',
        pdfFile: 'cardiovascular.pdf',
        summaryPdfFile: 'cardiovascular-summary.pdf',
        quizFile: 'cardiovascular-quiz.json',
        images: []
      },
      {
        id: 2,
        subjectId: 1,
        title: 'The Respiratory System',
        description: 'Lungs, airways, breathing mechanics and gas exchange',
        pdfFile: 'respiratory.pdf',
        summaryPdfFile: 'respiratory-summary.pdf',
        quizFile: 'respiratory-quiz.json',
        images: []
      },
      {
        id: 3,
        subjectId: 2,
        title: 'Vital Signs Assessment',
        description: 'Temperature, pulse, respiration, blood pressure measurement',
        pdfFile: 'vitalsigns.pdf',
        summaryPdfFile: 'vitalsigns-summary.pdf',
        quizFile: 'vitalsigns-quiz.json',
        images: []
      }
    ],
    // Quiz data — loaded from JSON files by admin upload
    // Format example for quiz JSON files:
    // { "lessonId": 1, "questions": [{ "text": "...", "options": ["A","B","C","D"], "correct": 0, "explanation": "..." }] }
    quizzes: {
      'cardiovascular-quiz.json': {
        lessonId: 1,
        questions: [
          { text: 'How many chambers does the human heart have?', options: ['2', '3', '4', '6'], correct: 2, explanation: 'The human heart has 4 chambers: right atrium, right ventricle, left atrium, and left ventricle. The right side handles deoxygenated blood; the left side handles oxygenated blood.' },
          { text: 'What is the normal resting heart rate for adults?', options: ['40–60 bpm', '60–100 bpm', '100–120 bpm', '120–160 bpm'], correct: 1, explanation: 'A normal resting heart rate for adults ranges from 60 to 100 beats per minute (bpm). Athletes may have lower rates around 40–60 bpm.' },
          { text: 'Which vessel carries oxygenated blood from the lungs to the heart?', options: ['Pulmonary artery', 'Aorta', 'Pulmonary vein', 'Superior vena cava'], correct: 2, explanation: 'The pulmonary veins carry oxygenated blood from the lungs back to the left atrium of the heart — the only veins in the body that carry oxygen-rich blood.' },
          { text: 'What does systolic blood pressure measure?', options: ['Pressure when heart relaxes', 'Pressure when heart contracts', 'Total blood volume', 'Heart rate per minute'], correct: 1, explanation: 'Systolic pressure is the top number in a blood pressure reading. It measures the pressure in arteries when the heart beats and pumps blood out.' }
        ]
      }
    },
    results: [],
    nextUserId: 3,
    nextSubjectId: 8,
    nextLessonId: 4,
    nextResultId: 1
  },

  load() {
    const saved = localStorage.getItem(this._key);
    if (saved) { try { return JSON.parse(saved); } catch { return JSON.parse(JSON.stringify(this.defaults)); } }
    const d = JSON.parse(JSON.stringify(this.defaults));
    this.save(d); return d;
  },
  save(data) { localStorage.setItem(this._key, JSON.stringify(data)); },
  reset() { const d = JSON.parse(JSON.stringify(this.defaults)); this.save(d); return d; }
};
