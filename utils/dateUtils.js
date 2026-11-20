/**
 * Institutional standard date utilities (Indian Standard Time - Asia/Kolkata)
 * Prevents UTC toISOString() 12AM-5:30AM rollover bugs.
 */

function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function getStartOfTodayIST() {
  const [year, month, day] = getTodayIST().split('-').map(Number);
  // IST midnight in UTC is previous day 18:30:00 UTC
  // 00:00:00 IST = (hour - 5.5) UTC
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function getStartOfMonthIST() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
}

function formatDateIST(date) {
  if (!date) return getTodayIST();
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(date));
}

module.exports = {
  getTodayIST,
  getStartOfTodayIST,
  getStartOfMonthIST,
  formatDateIST
};
