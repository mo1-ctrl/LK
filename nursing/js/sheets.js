// ===== NursingPro — js/sheets.js =====
// Google Sheets as the shared database backend

const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbxXM4dwBvvzFCnxMk0oX_QQ5NcSOasSPPyiJH46GNQVhiLoOcb6gvrISkHq54B5Zd0/exec';

const SheetsDB = {

  // ── Write a row to a sheet ──────────────────────────────
  async write(sheetName, row) {
    try {
      await fetch(SHEETS_URL, {
        method: 'POST',
        body: JSON.stringify({ sheet: sheetName, row })
      });
      return true;
    } catch (e) {
      console.warn('Sheets write error:', e);
      return false;
    }
  },

  // ── Read all rows from a sheet ──────────────────────────
  async read(sheetName) {
    try {
      const res = await fetch(`${SHEETS_URL}?sheet=${encodeURIComponent(sheetName)}`);
      const data = await res.json();
      return data.rows || [];
    } catch (e) {
      console.warn('Sheets read error:', e);
      return [];
    }
  },

  // ── Save student registration ───────────────────────────
  async saveUser(user) {
    return await this.write('Users', [
      user.id, user.name, user.email, user.role, user.year,
      new Date().toLocaleDateString('ar-EG')
    ]);
  },

  // ── Save quiz result ────────────────────────────────────
  async saveResult(result, studentName, lessonTitle) {
    return await this.write('Results', [
      result.id, studentName, result.email,
      lessonTitle, result.percent + '%',
      result.passed ? 'نجح ✓' : 'رسب ✗',
      result.correct, result.wrong, result.unanswered,
      new Date().toLocaleDateString('ar-EG'),
      new Date().toLocaleTimeString('ar-EG')
    ]);
  },

  // ── Load all results for admin ──────────────────────────
  async loadResults() {
    return await this.read('Results');
  },

  // ── Load all users for admin ────────────────────────────
  async loadUsers() {
    return await this.read('Users');
  }
};
