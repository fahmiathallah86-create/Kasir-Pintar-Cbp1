import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';
import {
  CBP_FACTS,
  CUSTOMER_IMAGES,
  MONEY_IMAGES,
  PATIENCE_LEVELS,
  getRandomItem,
} from './data/gameData';
import {
  registerAccount,
  loginAccount,
  logout,
  getCurrentUser,
  createDefaultProgress,
  saveProgress,
  loadProgress,
  addToLeaderboard,
  getLeaderboard,
  getUpgradeCost,
} from './data/storage';
import type { PlayerProgress } from './data/storage';
import {
  generateCustomer,
  calculateScore,
  getDayCompletionMessage,
  getCounterfeitAlert,
} from './data/gameLogic';
import type { Customer } from './data/gameLogic';

// ==========================================
// AUDIO HELPER
// ==========================================
function useAudio() {
  const sounds = useRef<Record<string, HTMLAudioElement>>({});

  useEffect(() => {
    const soundFiles: Record<string, string> = {
      bgm: '/assets/bgm-main.mp3',
      correct: '/assets/sfx-correct.mp3',
      wrong: '/assets/sfx-wrong.mp3',
      click: '/assets/sfx-click.mp3',
      money: '/assets/sfx-money-inspect.mp3',
      enter: '/assets/sfx-customer-enter.mp3',
      timer: '/assets/sfx-timer-warning.mp3',
    };

    Object.entries(soundFiles).forEach(([key, src]) => {
      const audio = new Audio(src);
      audio.preload = 'auto';
      if (key === 'bgm') {
        audio.loop = true;
        audio.volume = 0.4;
      }
      sounds.current[key] = audio;
    });

    return () => {
      Object.values(sounds.current).forEach(a => { a.pause(); a.currentTime = 0; });
    };
  }, []);

  const play = useCallback((key: string) => {
    const audio = sounds.current[key];
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  }, []);

  const playBGM = useCallback((enabled: boolean) => {
    const bgm = sounds.current['bgm'];
    if (!bgm) return;
    if (enabled) {
      bgm.play().catch(() => {});
    } else {
      bgm.pause();
    }
  }, []);

  return { play, playBGM };
}

// ==========================================
// APP COMPONENT
// ==========================================
type Screen = 'login' | 'title' | 'playing' | 'daySummary' | 'gameOver' | 'leaderboard' | 'settings' | 'tutorial' | 'identifyFake';

function App() {
  // -- State --
  const [screen, setScreen] = useState<Screen>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [selectedBill, setSelectedBill] = useState<number | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [currentClue, setCurrentClue] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [resultData, setResultData] = useState<{ points: number; isCorrect: boolean; explanation: string } | null>(null);
  const [showFact, setShowFact] = useState(false);
  const [factText, setFactText] = useState('');
  const [, setScorePopup] = useState<{ points: number; show: boolean }>({ points: 0, show: false });
  const [dayAlert, setDayAlert] = useState<string | null>(null);
  const [identifyMode, setIdentifyMode] = useState(false);
  const [selectedFake, setSelectedFake] = useState<number | null>(null);
  const [streakPopup, setStreakPopup] = useState(false);
  const [animBillInspect, setAnimBillInspect] = useState<number | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { play, playBGM } = useAudio();

  // -- Check existing login --
  useEffect(() => {
    const user = getCurrentUser();
    if (user) {
      const saved = loadProgress(user);
      if (saved) {
        setProgress(saved);
        setScreen('title');
      } else {
        const newProg = createDefaultProgress(user);
        setProgress(newProg);
        setScreen('title');
      }
    }
  }, []);

  // -- Timer --
  useEffect(() => {
    if (screen === 'playing' && timeRemaining > 0 && !resultData && !identifyMode && !showFact) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Time's up - auto accept (wrong if counterfeit)
            clearInterval(timerRef.current!);
            handleTimeUp();
            return 0;
          }
          if (prev === 10) play('timer');
          return prev - 1;
        });
      }, 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [screen, timeRemaining, resultData, identifyMode, showFact]);

  // -- Handlers --
  const handleLogin = () => {
    play('click');
    const result = loginAccount(username, password);
    setMessage(result.message);
    if (result.success) {
      const saved = loadProgress(username);
      if (saved) {
        setProgress(saved);
      } else {
        const newProg = createDefaultProgress(username);
        saveProgress(newProg);
        setProgress(newProg);
      }
      setTimeout(() => { setMessage(''); setScreen('title'); }, 500);
    }
  };

  const handleRegister = () => {
    play('click');
    const result = registerAccount(username, password);
    setMessage(result.message);
    if (result.success) {
      const newProg = createDefaultProgress(username);
      saveProgress(newProg);
      setProgress(newProg);
      setTimeout(() => { setMessage(''); setScreen('title'); }, 500);
    }
  };

  const handleLogout = () => {
    play('click');
    logout();
    setProgress(null);
    setUsername('');
    setPassword('');
    setScreen('login');
    playBGM(false);
  };

  const startGame = () => {
    play('click');
    if (!progress) return;

    // Check if game over
    if (progress.isGameOver) {
      setScreen('gameOver');
      return;
    }

    // Day alert
    const alert = getCounterfeitAlert(progress.day);
    if (alert) setDayAlert(alert);

    setScreen('playing');
    spawnCustomer(progress);
    playBGM(progress.musicEnabled);
  };

  const spawnCustomer = (prog: PlayerProgress) => {
    play('enter');
    const cust = generateCustomer(prog);
    setCustomer(cust);
    setTimeRemaining(cust.patienceTime);
    setSelectedBill(null);
    setSelectedMethod(null);
    setCurrentClue('');
    setResultData(null);
    setShowFact(false);
    setIdentifyMode(false);
    setSelectedFake(null);
    setStreakPopup(false);
  };

  const handleTimeUp = () => {
    if (!progress || !customer) return;

    // Auto-accept when time runs out
    const result = calculateScore('accept', customer, null);
    setResultData(result);
    setScorePopup({ points: result.points, show: true });
    if (result.isCorrect) play('correct'); else play('wrong');

    // Update progress
    const newProg = { ...progress };
    newProg.score += result.points;
    newProg.totalScore += result.points;
    if (!result.isCorrect) {
      newProg.mistakes += 1;
      newProg.streak = 0;
    } else {
      newProg.streak += 1;
      if (newProg.streak > newProg.maxStreak) newProg.maxStreak = newProg.streak;
      if (newProg.streak % 5 === 0) {
        setStreakPopup(true);
        newProg.score += 200;
        newProg.totalScore += 200;
      }
    }
    newProg.currentDayCustomers += 1;
    newProg.totalCustomersServed += 1;
    if (result.points === 100) newProg.totalCounterfeitsCaught += 1;
    setProgress(newProg);
    saveProgress(newProg);
  };

  const handleBillSelect = (index: number) => {
    play('click');
    setSelectedBill(index);
    setSelectedMethod(null);
    setCurrentClue('');
  };

  const handleInspect = (method: string) => {
    if (selectedBill === null || !customer) return;
    play('money');
    setAnimBillInspect(selectedBill);
    setTimeout(() => setAnimBillInspect(null), 400);
    setSelectedMethod(method);
    const bill = customer.payment[selectedBill];
    setCurrentClue(bill.clues[method as keyof typeof bill.clues]);
    // Mark as inspected
    const updatedBills = [...customer.payment];
    updatedBills[selectedBill] = { ...bill, inspected: { ...bill.inspected, [method]: true } };
    setCustomer({ ...customer, payment: updatedBills });
  };

  const handleAccept = () => {
    play('click');
    if (!progress || !customer) return;

    // Clear timer
    if (timerRef.current) clearInterval(timerRef.current);

    const result = calculateScore('accept', customer, null);
    setResultData(result);
    setScorePopup({ points: result.points, show: true });
    if (result.isCorrect) play('correct'); else play('wrong');

    updateProgress(result);
  };

  const handleReject = () => {
    play('click');
    if (!customer) return;

    if (timerRef.current) clearInterval(timerRef.current);

    if (!customer.hasCounterfeit) {
      // No counterfeit, rejecting authentic = wrong
      const result = calculateScore('reject', customer, null);
      setResultData(result);
      setScorePopup({ points: result.points, show: true });
      play('wrong');
      updateProgress(result);
    } else {
      // Has counterfeit, ask player to identify which
      setIdentifyMode(true);
      setScreen('identifyFake');
    }
  };

  const handleIdentifyFake = (index: number) => {
    play('click');
    setSelectedFake(index);
  };

  const confirmFake = () => {
    if (selectedFake === null || !progress || !customer) return;
    play('click');

    const result = calculateScore('reject', customer, selectedFake);
    setResultData(result);
    setScorePopup({ points: result.points, show: true });
    if (result.isCorrect) play('correct'); else play('wrong');

    setIdentifyMode(false);
    setScreen('playing');
    updateProgress(result);
  };

  const updateProgress = (result: { points: number; isCorrect: boolean }) => {
    if (!progress || !customer) return;

    const newProg = { ...progress };
    newProg.score += result.points;
    newProg.totalScore += result.points;
    if (!result.isCorrect) {
      newProg.mistakes += 1;
      newProg.streak = 0;
    } else {
      newProg.streak += 1;
      if (newProg.streak > newProg.maxStreak) newProg.maxStreak = newProg.streak;
      if (newProg.streak % 5 === 0) {
        setStreakPopup(true);
        newProg.score += 200;
        newProg.totalScore += 200;
      }
    }
    newProg.currentDayCustomers += 1;
    newProg.totalCustomersServed += 1;
    if (result.points === 100) newProg.totalCounterfeitsCaught += 1;

    // Show fact
    const fact = getRandomItem(CBP_FACTS);
    setFactText(fact);
    setShowFact(true);

    // Check game over
    if (newProg.mistakes >= newProg.maxMistakes) {
      newProg.isGameOver = true;
      // Add to leaderboard
      addToLeaderboard({
        username: newProg.username,
        score: newProg.totalScore,
        day: newProg.day,
        counterfeitsCaught: newProg.totalCounterfeitsCaught,
        date: new Date().toLocaleDateString('id-ID'),
      });
    }

    setProgress(newProg);
    saveProgress(newProg);
  };

  const nextCustomer = () => {
    play('click');
    if (!progress) return;

    setResultData(null);
    setShowFact(false);
    setStreakPopup(false);
    setScorePopup({ points: 0, show: false });

    // Check if day is complete (12 customers)
    if (progress.currentDayCustomers >= 12) {
      // Day complete
      const newProg = { ...progress };
      newProg.day += 1;
      newProg.currentDayCustomers = 0;
      // Heal 1 mistake
      if (newProg.mistakes > 0) newProg.mistakes -= 1;
      setProgress(newProg);
      saveProgress(newProg);
      setScreen('daySummary');
      return;
    }

    // Check game over
    if (progress.isGameOver) {
      setScreen('gameOver');
      return;
    }

    // Next customer
    spawnCustomer(progress);
  };

  const continueNextDay = () => {
    play('click');
    setDayAlert(null);
    setScreen('playing');
    if (progress) spawnCustomer(progress);
  };

  const restartGame = () => {
    play('click');
    if (!progress) return;
    // Keep upgrades, reset everything else
    const newProg = createDefaultProgress(progress.username);
    newProg.upgrades = { ...progress.upgrades };
    newProg.soundEnabled = progress.soundEnabled;
    newProg.musicEnabled = progress.musicEnabled;
    setProgress(newProg);
    saveProgress(newProg);
    setScreen('title');
  };

  const buyUpgrade = (type: 'patienceBonus' | 'itemVariety' | 'clueEnhancer') => {
    play('click');
    if (!progress) return;

    const cost = getUpgradeCost(type, progress.upgrades[type]);
    if (progress.score < cost) return;

    const newProg = { ...progress };
    newProg.score -= cost;
    newProg.upgrades[type] += 1;
    setProgress(newProg);
    saveProgress(newProg);
  };

  const toggleSound = () => {
    play('click');
    if (!progress) return;
    const newProg = { ...progress, soundEnabled: !progress.soundEnabled };
    setProgress(newProg);
    saveProgress(newProg);
  };

  const toggleMusic = () => {
    play('click');
    if (!progress) return;
    const newProg = { ...progress, musicEnabled: !progress.musicEnabled };
    setProgress(newProg);
    saveProgress(newProg);
    playBGM(newProg.musicEnabled);
  };

  // -- RENDER --

  // ==================== LOGIN SCREEN ====================
  if (screen === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-500 to-red-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-fade-in">
          <div className="text-center mb-6">
            <img src="/assets/logo-game.png" alt="Kasir Cerdas CBP" className="w-32 h-32 mx-auto mb-2 object-contain" />
            <h1 className="text-xl font-bold text-red-600">Kasir Cerdas CBP</h1>
            <p className="text-gray-500 text-sm">Login untuk memulai</p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Nama"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
              onKeyDown={e => e.key === 'Enter' && (isRegister ? handleRegister() : handleLogin())}
            />
            <input
              type="password"
              placeholder="Kata Sandi"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
              onKeyDown={e => e.key === 'Enter' && (isRegister ? handleRegister() : handleLogin())}
            />

            {message && (
              <p className={`text-sm text-center ${message.includes('berhasil') ? 'text-green-600' : 'text-red-500'}`}>
                {message}
              </p>
            )}

            <button
              onClick={isRegister ? handleRegister : handleLogin}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-all active:scale-95"
            >
              {isRegister ? 'Daftar' : 'Masuk'}
            </button>

            <button
              onClick={() => { setIsRegister(!isRegister); setMessage(''); play('click'); }}
              className="w-full text-red-500 hover:text-red-700 text-sm font-medium py-2"
            >
              {isRegister ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== TITLE SCREEN ====================
  if (screen === 'title') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-500 to-red-700 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 opacity-20">
          <img src="/assets/bg-supermarket.jpg" alt="" className="w-full h-full object-cover" />
        </div>

        <div className="relative z-10 text-center animate-fade-in">
          <img src="/assets/logo-game.png" alt="Kasir Cerdas CBP" className="w-48 h-48 mx-auto mb-4 object-contain animate-bounce-slow" />

          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-6 w-full max-w-xs space-y-3">
            {progress && (
              <div className="bg-red-50 rounded-xl p-3 mb-4 text-sm">
                <p className="font-bold text-red-700">{progress.username}</p>
                <p className="text-gray-600">Hari {progress.day} | Skor: {progress.score}</p>
                <p className="text-gray-500 text-xs">Kesalahan: {progress.mistakes}/15</p>
              </div>
            )}

            <button onClick={startGame} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-all active:scale-95 text-lg shadow-lg">
              Mulai Kerja
            </button>
            <button onClick={() => { play('click'); setScreen('leaderboard'); }} className="w-full bg-amber-400 hover:bg-amber-500 text-white font-bold py-3 rounded-xl transition-all active:scale-95">
              Papan Peringkat
            </button>
            <button onClick={() => { play('click'); setScreen('settings'); }} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-all active:scale-95">
              Pengaturan
            </button>
            <button onClick={() => { play('click'); setScreen('tutorial'); }} className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 rounded-xl transition-all active:scale-95">
              Tutorial
            </button>
            <button onClick={handleLogout} className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 rounded-xl transition-all text-sm">
              Ganti Akun
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== TUTORIAL SCREEN ====================
  if (screen === 'tutorial') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-500 to-purple-700 p-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-purple-700 text-center mb-4">Tutorial</h2>

            <div className="space-y-4 text-sm">
              <div className="bg-purple-50 p-4 rounded-xl">
                <h3 className="font-bold text-purple-700 mb-2">1. Pelanggan Datang</h3>
                <p>Pelanggan akan datang dengan belanjaan. Lihat keranjang dan total belanja.</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl">
                <h3 className="font-bold text-blue-700 mb-2">2. Periksa Uang (Metode 3D)</h3>
                <p><strong>Dilihat:</strong> Periksa visual uang - nomor seri, warna, gambar.</p>
                <p><strong>Diraba:</strong> Rasakan tekstur - timbulan, kekasaran kertas.</p>
                <p><strong>Diterawang:</strong> Lihat watermark dan benang pengaman.</p>
              </div>
              <div className="bg-green-50 p-4 rounded-xl">
                <h3 className="font-bold text-green-700 mb-2">3. Terima atau Tolak</h3>
                <p>Jika uang ASLI → TERIMA. Jika PALSU → TOLAK dan tunjuk uang mana yang palsu.</p>
              </div>
              <div className="bg-red-50 p-4 rounded-xl">
                <h3 className="font-bold text-red-700 mb-2">4. Timer Kesabaran!</h3>
                <p>Setiap pelanggan punya timer. Jika habis, otomatis TERIMA (berbahaya jika ada palsu!).</p>
              </div>
              <div className="bg-amber-50 p-4 rounded-xl">
                <h3 className="font-bold text-amber-700 mb-2">5. Sistem Kesalahan</h3>
                <p>Maksimal 15 kesalahan. Jika penuh = DIPECAT! Setiap hari selesai, kesalahan berkurang 1.</p>
              </div>
            </div>

            <button onClick={() => { play('click'); setScreen('title'); }} className="w-full mt-6 bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 rounded-xl transition-all active:scale-95">
              Mengerti!
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== LEADERBOARD SCREEN ====================
  if (screen === 'leaderboard') {
    const board = getLeaderboard();
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-500 to-amber-700 p-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-amber-700 text-center mb-4">Papan Peringkat</h2>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {board.length === 0 && (
                <p className="text-center text-gray-500 py-8">Belum ada data. Mainkan dulu!</p>
              )}
              {board.map((entry, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl ${i < 3 ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i === 0 ? 'bg-yellow-400 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{entry.username}</p>
                    <p className="text-xs text-gray-500">Hari {entry.day} | {entry.counterfeitsCaught} palsu tertangkap</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-amber-700">{entry.score.toLocaleString('id-ID')}</p>
                    <p className="text-xs text-gray-400">{entry.date}</p>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={() => { play('click'); setScreen('title'); }} className="w-full mt-6 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all active:scale-95">
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== SETTINGS SCREEN ====================
  if (screen === 'settings') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-500 to-blue-700 p-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-blue-700 text-center mb-6">Pengaturan</h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between bg-blue-50 p-4 rounded-xl">
                <span className="font-medium">Efek Suara</span>
                <button
                  onClick={toggleSound}
                  className={`w-14 h-8 rounded-full transition-all ${progress?.soundEnabled ? 'bg-green-500' : 'bg-gray-300'} relative`}
                >
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-all ${progress?.soundEnabled ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between bg-blue-50 p-4 rounded-xl">
                <span className="font-medium">Musik Latar</span>
                <button
                  onClick={toggleMusic}
                  className={`w-14 h-8 rounded-full transition-all ${progress?.musicEnabled ? 'bg-green-500' : 'bg-gray-300'} relative`}
                >
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-all ${progress?.musicEnabled ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              {progress && (
                <div className="bg-gray-50 p-4 rounded-xl text-sm space-y-1">
                  <p className="font-bold text-gray-700">Statistik</p>
                  <p>Nama: {progress.username}</p>
                  <p>Hari: {progress.day}</p>
                  <p>Total Skor: {progress.totalScore.toLocaleString('id-ID')}</p>
                  <p>Pelanggan Dilayani: {progress.totalCustomersServed}</p>
                  <p>Palsu Tertangkap: {progress.totalCounterfeitsCaught}</p>
                  <p>Streak Terbaik: {progress.maxStreak}</p>
                </div>
              )}
            </div>

            <button onClick={() => { play('click'); setScreen('title'); }} className="w-full mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-all active:scale-95">
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== IDENTIFY FAKE SCREEN ====================
  if (screen === 'identifyFake' && customer && identifyMode) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-500 to-red-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-slide-up">
          <h2 className="text-xl font-bold text-red-700 text-center mb-2">Uang Ditolak!</h2>
          <p className="text-center text-gray-600 text-sm mb-4">
            Kamu menolak uang dari {customer.name}. Sekarang tunjuk uang mana yang PALSU:
          </p>

          <div className="grid grid-cols-3 gap-3 mb-6">
            {customer.payment.map((bill, i) => (
              <button
                key={i}
                onClick={() => handleIdentifyFake(i)}
                className={`relative p-2 rounded-xl border-2 transition-all active:scale-95 ${
                  selectedFake === i ? 'border-red-600 bg-red-100 ring-2 ring-red-400' : bill.color
                } ${bill.isAuthentic ? 'opacity-70' : ''}`}
              >
                <div className="text-xs font-bold mb-1">#{i + 1}</div>
                <img src={MONEY_IMAGES[bill.denomination]} alt={`Rp${bill.denomination}`} className="w-full h-12 object-cover rounded" />
                <div className="text-xs font-bold mt-1">Rp{bill.denomination.toLocaleString('id-ID')}</div>
              </button>
            ))}
          </div>

          <button
            onClick={confirmFake}
            disabled={selectedFake === null}
            className={`w-full font-bold py-3 rounded-xl transition-all active:scale-95 ${
              selectedFake !== null ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Konfirmasi Uang Palsu
          </button>
        </div>
      </div>
    );
  }

  // ==================== PLAYING SCREEN ====================
  if ((screen === 'playing' || screen === 'identifyFake') && customer && progress) {
    const patienceConfig = PATIENCE_LEVELS[customer.patienceLevel - 1];
    const patiencePercent = (timeRemaining / customer.patienceTime) * 100;
    const customerImg = CUSTOMER_IMAGES[customer.type];

    return (
      <div className="min-h-screen bg-gradient-to-b from-green-500 to-green-700 flex flex-col">
        {/* Top HUD */}
        <div className="bg-white/95 backdrop-blur p-3 shadow-lg z-20">
          <div className="flex justify-between items-center mb-2">
            <div className="text-sm">
              <span className="font-bold text-green-700">Hari {progress.day}</span>
              <span className="text-gray-400 mx-2">|</span>
              <span className="text-gray-600">{progress.currentDayCustomers + 1}/12</span>
            </div>
            <div className="text-sm font-bold text-amber-600">
              Skor: {progress.score.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-500 whitespace-nowrap">Kesalahan: {progress.mistakes}/15</div>
            <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  patiencePercent > 50 ? 'bg-green-500' : patiencePercent > 25 ? 'bg-yellow-400' : 'bg-red-600'
                }`}
                style={{ width: `${patiencePercent}%` }}
              />
            </div>
            <div className={`text-sm font-bold ${timeRemaining <= 10 ? 'text-red-600 animate-pulse' : 'text-gray-700'}`}>
              {timeRemaining}s
            </div>
          </div>
          {progress.streak > 0 && (
            <div className="text-center text-xs text-amber-600 font-bold mt-1">
              Streak: {progress.streak} 🔥
            </div>
          )}
        </div>

        {/* Day Alert */}
        {dayAlert && (
          <div className="bg-red-600 text-white text-center py-2 px-4 text-sm font-bold animate-pulse">
            {dayAlert}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-md mx-auto space-y-4">

            {/* Customer Section */}
            <div className="bg-white rounded-2xl p-4 shadow-lg">
              <div className="flex items-start gap-3">
                <img src={customerImg} alt={customer.name} className="w-20 h-20 object-contain" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-800">{customer.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${patienceConfig.color.replace('bg-', 'bg-opacity-20 text-').replace('500', '700').replace('400', '600').replace('600', '700')}`}>
                      {customer.patienceLabel}
                    </span>
                  </div>
                  <div className="bg-gray-100 rounded-xl p-3 text-sm text-gray-700 italic">
                    &ldquo;{customer.dialog}&rdquo;
                  </div>
                </div>
              </div>
            </div>

            {/* Shopping Cart */}
            <div className="bg-white rounded-2xl p-4 shadow-lg">
              <h3 className="font-bold text-gray-700 mb-2 flex items-center gap-2">
                <span className="text-lg">🛒</span> Keranjang Belanja
              </h3>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {customer.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{item.emoji} {item.name} x{item.quantity}</span>
                    <span className="font-medium">Rp{(item.price * item.quantity).toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>
              <div className="border-t mt-2 pt-2 flex justify-between font-bold text-red-600">
                <span>TOTAL</span>
                <span>Rp{customer.total.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {/* Payment Bills */}
            <div className="bg-white rounded-2xl p-4 shadow-lg">
              <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                <span className="text-lg">💵</span> Uang Diberikan
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {customer.payment.map((bill, i) => (
                  <button
                    key={i}
                    onClick={() => handleBillSelect(i)}
                    className={`relative p-2 rounded-xl border-2 transition-all active:scale-95 ${
                      selectedBill === i ? 'ring-2 ring-blue-500 shadow-lg scale-105' : ''
                    } ${bill.color} ${animBillInspect === i ? 'animate-flip' : ''}`}
                  >
                    <div className="text-xs font-bold mb-1">#{i + 1}</div>
                    <img src={MONEY_IMAGES[bill.denomination]} alt={`Rp${bill.denomination}`} className="w-full h-14 object-cover rounded mb-1" />
                    <div className="text-xs font-bold">Rp{bill.denomination.toLocaleString('id-ID')}</div>
                    {/* Inspection dots */}
                    <div className="flex justify-center gap-1 mt-1">
                      <div className={`w-2 h-2 rounded-full ${bill.inspected.dilihat ? 'bg-blue-500' : 'bg-gray-300'}`} />
                      <div className={`w-2 h-2 rounded-full ${bill.inspected.diraba ? 'bg-amber-500' : 'bg-gray-300'}`} />
                      <div className={`w-2 h-2 rounded-full ${bill.inspected.diterawang ? 'bg-green-500' : 'bg-gray-300'}`} />
                    </div>
                  </button>
                ))}
              </div>

              {/* Inspection Methods */}
              {selectedBill !== null && (
                <div className="mt-4 animate-slide-up">
                  <div className="flex gap-2 mb-3">
                    <button onClick={() => handleInspect('dilihat')} className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 ${selectedMethod === 'dilihat' ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'}`}>
                      👁️ Dilihat
                    </button>
                    <button onClick={() => handleInspect('diraba')} className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 ${selectedMethod === 'diraba' ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`}>
                      ✋ Diraba
                    </button>
                    <button onClick={() => handleInspect('diterawang')} className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 ${selectedMethod === 'diterawang' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                      🔦 Terawang
                    </button>
                  </div>

                  {currentClue && (
                    <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-3 text-sm animate-fade-in">
                      <p className="font-bold text-yellow-800 mb-1">
                        {selectedMethod === 'dilihat' ? '👁️ Hasil Dilihat:' : selectedMethod === 'diraba' ? '✋ Hasil Diraba:' : '🔦 Hasil Diterawang:'}
                      </p>
                      <p className="text-yellow-900">{currentClue}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button onClick={handleAccept} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg text-lg">
                ✅ Terima Uang
              </button>
              <button onClick={handleReject} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-lg text-lg">
                ❌ Tolak Uang
              </button>
            </div>
          </div>
        </div>

        {/* Result Popup */}
        {resultData && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-slide-up">
              <div className="text-center">
                {resultData.isCorrect ? (
                  <div className="text-6xl mb-2">✅</div>
                ) : (
                  <div className="text-6xl mb-2">❌</div>
                )}
                <h3 className={`text-xl font-bold ${resultData.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                  {resultData.isCorrect ? 'Benar!' : 'Salah!'}
                </h3>
                <p className={`text-2xl font-bold my-2 ${resultData.points >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {resultData.points > 0 ? '+' : ''}{resultData.points} poin
                </p>
                <p className="text-sm text-gray-600 mb-4">{resultData.explanation}</p>
              </div>
            </div>
          </div>
        )}

        {/* Streak Bonus */}
        {streakPopup && (
          <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none animate-fade-in">
            <div className="bg-amber-500 text-white px-6 py-4 rounded-2xl shadow-2xl animate-bounce-slow text-center">
              <div className="text-3xl font-bold">🔥 Streak Bonus!</div>
              <div className="text-xl">+200 poin</div>
            </div>
          </div>
        )}

        {/* CBP Fact Popup */}
        {showFact && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-slide-up">
              <div className="text-center">
                <div className="text-4xl mb-2">📚</div>
                <h3 className="text-lg font-bold text-blue-700 mb-2">Fakta CBP</h3>
                <div className="bg-blue-50 rounded-xl p-4 mb-4">
                  <p className="text-sm text-blue-900 italic">&ldquo;{factText}&rdquo;</p>
                </div>
                <button
                  onClick={nextCustomer}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 rounded-xl transition-all active:scale-95"
                >
                  Lanjut →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== DAY SUMMARY SCREEN ====================
  if (screen === 'daySummary' && progress) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-500 to-amber-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-fade-in text-center">
          <div className="text-5xl mb-2">🎉</div>
          <h2 className="text-2xl font-bold text-amber-700 mb-1">
            Hari {progress.day - 1} Selesai!
          </h2>
          <p className="text-gray-600 text-sm mb-4">{getDayCompletionMessage(progress.day - 1)}</p>

          <div className="bg-amber-50 rounded-xl p-4 mb-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Skor Hari Ini:</span>
              <span className="font-bold">{progress.score.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Skor:</span>
              <span className="font-bold">{progress.totalScore.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between">
              <span>Kesalahan:</span>
              <span className={`font-bold ${progress.mistakes >= 10 ? 'text-red-600' : 'text-gray-700'}`}>{progress.mistakes}/15</span>
            </div>
            {progress.mistakes > 0 && (
              <div className="text-green-600 text-xs text-center">
                ✓ Kesalahan berkurang 1 untuk hari baru
              </div>
            )}
          </div>

          {/* Upgrade Shop */}
          <h3 className="font-bold text-gray-700 mb-3">Toko Upgrade</h3>
          <div className="space-y-2 mb-4">
            <button
              onClick={() => buyUpgrade('patienceBonus')}
              className="w-full bg-blue-50 hover:bg-blue-100 border border-blue-200 p-3 rounded-xl flex items-center justify-between transition-all active:scale-95 text-left"
            >
              <div>
                <p className="font-bold text-sm text-blue-700">⏱️ Bonus Kesabaran</p>
                <p className="text-xs text-gray-500">+4 detik per level (Lv. {progress.upgrades.patienceBonus})</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-amber-600 text-sm">{getUpgradeCost('patienceBonus', progress.upgrades.patienceBonus)} poin</p>
              </div>
            </button>
            <button
              onClick={() => buyUpgrade('itemVariety')}
              className="w-full bg-purple-50 hover:bg-purple-100 border border-purple-200 p-3 rounded-xl flex items-center justify-between transition-all active:scale-95 text-left"
            >
              <div>
                <p className="font-bold text-sm text-purple-700">📦 Variasi Barang</p>
                <p className="text-xs text-gray-500">Lebih banyak barang (Lv. {progress.upgrades.itemVariety})</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-amber-600 text-sm">{getUpgradeCost('itemVariety', progress.upgrades.itemVariety)} poin</p>
              </div>
            </button>
            <button
              onClick={() => buyUpgrade('clueEnhancer')}
              className="w-full bg-green-50 hover:bg-green-100 border border-green-200 p-3 rounded-xl flex items-center justify-between transition-all active:scale-95 text-left"
            >
              <div>
                <p className="font-bold text-sm text-green-700">🔍 Peningkat Petunjuk</p>
                <p className="text-xs text-gray-500">Petunjuk lebih jelas (Lv. {progress.upgrades.clueEnhancer})</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-amber-600 text-sm">{getUpgradeCost('clueEnhancer', progress.upgrades.clueEnhancer)} poin</p>
              </div>
            </button>
          </div>

          <p className="text-xs text-gray-500 mb-3">Skor tersedia: {progress.score.toLocaleString('id-ID')}</p>

          <button onClick={continueNextDay} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition-all active:scale-95 text-lg shadow-lg">
            Lanjut Hari {progress.day} →
          </button>
        </div>
      </div>
    );
  }

  // ==================== GAME OVER SCREEN ====================
  if (screen === 'gameOver' && progress) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-600 to-red-800 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm animate-fade-in text-center">
          <div className="text-6xl mb-2">😢</div>
          <h2 className="text-2xl font-bold text-red-700 mb-2">Kamu Dipecat!</h2>
          <p className="text-gray-600 text-sm mb-4">Kesalahan sudah mencapai batas maksimal (15/15)</p>

          <div className="bg-red-50 rounded-xl p-4 mb-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Hari Bertahan:</span>
              <span className="font-bold">{progress.day}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Skor:</span>
              <span className="font-bold">{progress.totalScore.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between">
              <span>Pelanggan Dilayani:</span>
              <span className="font-bold">{progress.totalCustomersServed}</span>
            </div>
            <div className="flex justify-between">
              <span>Palsu Tertangkap:</span>
              <span className="font-bold">{progress.totalCounterfeitsCaught}</span>
            </div>
            <div className="flex justify-between">
              <span>Streak Terbaik:</span>
              <span className="font-bold">{progress.maxStreak}</span>
            </div>
          </div>

          <p className="text-xs text-gray-500 mb-4">
            Upgrade yang sudah dibeli akan tetap tersimpan. Kamu akan mulai ulang dari Hari 1.
          </p>

          <button onClick={restartGame} className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl transition-all active:scale-95 text-lg shadow-lg">
            🔄 Mulai Ulang dari Hari 1
          </button>
          <button onClick={() => { play('click'); setScreen('title'); }} className="w-full mt-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-3 rounded-xl transition-all">
            Kembali ke Menu
          </button>
        </div>
      </div>
    );
  }

  // Fallback
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-500">Memuat...</p>
        <button onClick={() => setScreen('login')} className="mt-4 text-blue-500 underline">
          Ke Login
        </button>
      </div>
    </div>
  );
}

export default App;
