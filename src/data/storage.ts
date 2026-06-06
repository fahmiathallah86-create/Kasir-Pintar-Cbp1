// ==========================================
// LOCAL STORAGE - Account, Save, Leaderboard
// ==========================================

export interface PlayerAccount {
  username: string;
  password: string; // simple btoa hash
}

export interface PlayerProgress {
  username: string;
  day: number;
  score: number;
  totalScore: number;
  mistakes: number;
  maxMistakes: number;
  streak: number;
  maxStreak: number;
  upgrades: {
    patienceBonus: number;
    itemVariety: number;
    clueEnhancer: number;
  };
  currentDayCustomers: number;
  totalCustomersServed: number;
  totalCounterfeitsCaught: number;
  isGameOver: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  day: number;
  counterfeitsCaught: number;
  date: string;
}

const ACCOUNTS_KEY = 'cbp_accounts';
const PROGRESS_KEY_PREFIX = 'cbp_progress_';
const LEADERBOARD_KEY = 'cbp_leaderboard';
const CURRENT_USER_KEY = 'cbp_current_user';

export function hashPassword(pw: string): string {
  return btoa(pw);
}

export function registerAccount(username: string, password: string): { success: boolean; message: string } {
  const accounts = getAccounts();
  if (accounts.find(a => a.username === username)) {
    return { success: false, message: 'Nama sudah terdaftar. Silakan login!' };
  }
  if (username.length < 3) {
    return { success: false, message: 'Nama minimal 3 karakter!' };
  }
  if (password.length < 4) {
    return { success: false, message: 'Kata sandi minimal 4 karakter!' };
  }
  accounts.push({ username, password: hashPassword(password) });
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  return { success: true, message: 'Akun berhasil dibuat!' };
}

export function loginAccount(username: string, password: string): { success: boolean; message: string } {
  const accounts = getAccounts();
  const account = accounts.find(a => a.username === username);
  if (!account) {
    return { success: false, message: 'Nama tidak ditemukan. Silakan daftar dulu!' };
  }
  if (account.password !== hashPassword(password)) {
    return { success: false, message: 'Kata sandi salah!' };
  }
  setCurrentUser(username);
  return { success: true, message: 'Login berhasil!' };
}

export function getAccounts(): PlayerAccount[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function setCurrentUser(username: string | null) {
  if (username) {
    localStorage.setItem(CURRENT_USER_KEY, username);
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function getCurrentUser(): string | null {
  return localStorage.getItem(CURRENT_USER_KEY);
}

export function logout() {
  setCurrentUser(null);
}

export function createDefaultProgress(username: string): PlayerProgress {
  return {
    username,
    day: 1,
    score: 0,
    totalScore: 0,
    mistakes: 0,
    maxMistakes: 15,
    streak: 0,
    maxStreak: 0,
    upgrades: {
      patienceBonus: 0,
      itemVariety: 0,
      clueEnhancer: 0,
    },
    currentDayCustomers: 0,
    totalCustomersServed: 0,
    totalCounterfeitsCaught: 0,
    isGameOver: false,
    soundEnabled: true,
    musicEnabled: true,
  };
}

export function saveProgress(progress: PlayerProgress) {
  localStorage.setItem(PROGRESS_KEY_PREFIX + progress.username, JSON.stringify(progress));
}

export function loadProgress(username: string): PlayerProgress | null {
  try {
    const data = localStorage.getItem(PROGRESS_KEY_PREFIX + username);
    if (data) {
      return JSON.parse(data) as PlayerProgress;
    }
  } catch {
    // ignore
  }
  return null;
}

export function resetProgress(username: string) {
  localStorage.removeItem(PROGRESS_KEY_PREFIX + username);
}

export function addToLeaderboard(entry: LeaderboardEntry) {
  const board = getLeaderboard();
  board.push(entry);
  board.sort((a, b) => b.score - a.score);
  // Keep top 20
  const trimmed = board.slice(0, 20);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(trimmed));
}

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    return JSON.parse(localStorage.getItem(LEADERBOARD_KEY) || '[]');
  } catch {
    return [];
  }
}

export function getUpgradeCost(type: string, level: number): number {
  const baseCosts: Record<string, number> = {
    patienceBonus: 500,
    itemVariety: 1000,
    clueEnhancer: 800,
  };
  return (baseCosts[type] || 500) * (level + 1);
}
