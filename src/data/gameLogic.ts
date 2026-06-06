// ==========================================
// GAME LOGIC - Customer, Bills, Scoring
// ==========================================

import {
  CUSTOMER_PROFILES,
  PRODUCTS,
  MONEY_DENOMINATIONS,
  PATIENCE_LEVELS,
  DIALOGS,
  AUTHENTIC_CLUES,
  COUNTERFEIT_CLUES,
  DECEPTIVE_COUNTERFEIT_CLUES,
  BILL_COLORS,
  getRandomItem,
  shuffleArray,
} from './gameData';
import type { PlayerProgress } from './storage';

export interface CartItem {
  name: string;
  price: number;
  quantity: number;
  emoji: string;
}

export interface BillClues {
  dilihat: string;
  diraba: string;
  diterawang: string;
}

export interface Bill {
  denomination: number;
  isAuthentic: boolean;
  isDeceptive: boolean; // passes one inspection method
  inspected: {
    dilihat: boolean;
    diraba: boolean;
    diterawang: boolean;
  };
  clues: BillClues;
  color: string;
  number: number;
}

export interface Customer {
  name: string;
  type: 'gen-z' | 'bapak' | 'ibu';
  patienceLevel: number;
  patienceLabel: string;
  patienceTime: number;
  dialog: string;
  items: CartItem[];
  total: number;
  payment: Bill[];
  hasCounterfeit: boolean;
  counterfeitIndices: number[];
}

// Calculate how many counterfeits and what probability based on day
function getCounterfeitConfig(day: number): { maxFakes: number; fakeRate: number } {
  if (day <= 4) return { maxFakes: 1, fakeRate: 0.15 };
  if (day <= 10) return { maxFakes: 2, fakeRate: 0.25 };
  if (day <= 16) return { maxFakes: 2, fakeRate: 0.35 };
  return { maxFakes: 3, fakeRate: 0.45 };
}

export function generateCustomer(progress: PlayerProgress): Customer {
  // Random profile
  const profile = getRandomItem(CUSTOMER_PROFILES);

  // Patience level distribution (weighted)
  const patienceRoll = Math.random();
  let patienceLevel: number;
  if (patienceRoll < 0.20) patienceLevel = 1;
  else if (patienceRoll < 0.45) patienceLevel = 2;
  else if (patienceRoll < 0.70) patienceLevel = 3;
  else if (patienceRoll < 0.88) patienceLevel = 4;
  else patienceLevel = 5;

  const patienceConfig = PATIENCE_LEVELS[patienceLevel - 1];
  const patienceTime = patienceConfig.baseTime + progress.upgrades.patienceBonus;

  // Get random dialog
  const dialogPool = DIALOGS[profile.type]?.[patienceLevel] || DIALOGS['gen-z'][2];
  const dialog = getRandomItem(dialogPool);

  // Generate shopping items (2-6 items)
  const numItems = Math.floor(Math.random() * 5) + 2;
  const availableProducts = PRODUCTS.slice(0, 30 + progress.upgrades.itemVariety * 5);
  const shuffled = shuffleArray(availableProducts);
  const selectedProducts = shuffled.slice(0, numItems);

  const items: CartItem[] = selectedProducts.map(p => ({
    name: p.name,
    price: p.price,
    quantity: Math.floor(Math.random() * 3) + 1,
    emoji: p.emoji,
  }));

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Generate payment bills
  const { maxFakes, fakeRate } = getCounterfeitConfig(progress.day);
  const payment = generatePayment(total, progress.day, maxFakes, fakeRate, progress.upgrades.clueEnhancer);
  const counterfeitIndices = payment
    .map((bill, idx) => (!bill.isAuthentic ? idx : -1))
    .filter(i => i !== -1);

  return {
    name: profile.name,
    type: profile.type,
    patienceLevel,
    patienceLabel: patienceConfig.label,
    patienceTime,
    dialog,
    items,
    total,
    payment,
    hasCounterfeit: counterfeitIndices.length > 0,
    counterfeitIndices,
  };
}

function generatePayment(total: number, day: number, maxFakes: number, fakeRate: number, clueEnhancer: number): Bill[] {
  const bills: Bill[] = [];
  let remaining = total;

  // Generate payment bills (overpay possible for simplicity, we don't handle change in this game)
  // Just generate bills that approximately match or slightly exceed the total
  while (remaining > 0) {
    const availableDenoms = MONEY_DENOMINATIONS.filter(d => d <= remaining + 50000);
    if (availableDenoms.length === 0) break;
    const denom = getRandomItem(availableDenoms);
    bills.push(createBill(denom, true, false, clueEnhancer, bills.length + 1));
    remaining -= denom;
  }

  // If remaining > 0, add one more bill
  if (remaining > 0) {
    const minDenom = MONEY_DENOMINATIONS.find(d => d >= remaining);
    if (minDenom) {
      bills.push(createBill(minDenom, true, false, clueEnhancer, bills.length + 1));
    }
  }

  // Ensure at least 1 bill, max 5 bills
  const targetBillCount = Math.min(Math.max(bills.length, 1), 5);
  while (bills.length < targetBillCount) {
    const denom = getRandomItem(MONEY_DENOMINATIONS);
    bills.push(createBill(denom, true, false, clueEnhancer, bills.length + 1));
  }

  // Now decide which bills are counterfeit
  const numFakes = decideNumFakes(bills.length, day, maxFakes, fakeRate);
  const fakeIndices = shuffleArray(bills.map((_, i) => i)).slice(0, numFakes);

  // Determine if some counterfeits are deceptive (pass one method)
  const deceptiveChance = Math.min(0.1 + day * 0.02, 0.5);

  fakeIndices.forEach(idx => {
    const isDeceptive = Math.random() < deceptiveChance;
    bills[idx] = createBill(bills[idx].denomination, false, isDeceptive, clueEnhancer, idx + 1);
  });

  // Assign colors
  const shuffledColors = shuffleArray(BILL_COLORS);
  bills.forEach((bill, i) => {
    bill.color = shuffledColors[i % shuffledColors.length];
  });

  return bills;
}

function decideNumFakes(billCount: number, day: number, maxFakes: number, fakeRate: number): number {
  // For suspicious customers (level 5), higher chance of counterfeits
  let adjustedRate = fakeRate;

  // Random roll
  if (Math.random() > adjustedRate) return 0;

  // At least 1 fake if we passed the rate check
  const maxPossible = Math.min(maxFakes, billCount);
  if (maxPossible <= 1) return 1;

  // For later days, chance of multiple fakes
  if (day <= 4) return 1;
  if (Math.random() < 0.5 && maxPossible >= 2) {
    return Math.min(2, maxPossible);
  }
  return 1;
}

function createBill(denomination: number, isAuthentic: boolean, isDeceptive: boolean, clueEnhancer: number, number: number): Bill {
  const clues = generateClues(isAuthentic, isDeceptive, clueEnhancer);

  return {
    denomination,
    isAuthentic,
    isDeceptive,
    inspected: { dilihat: false, diraba: false, diterawang: false },
    clues,
    color: 'border-gray-400',
    number,
  };
}

function generateClues(isAuthentic: boolean, isDeceptive: boolean, clueEnhancer: number): BillClues {
  if (isAuthentic) {
    return {
      dilihat: getRandomItem(AUTHENTIC_CLUES.dilihat),
      diraba: getRandomItem(AUTHENTIC_CLUES.diraba),
      diterawang: getRandomItem(AUTHENTIC_CLUES.diterawang),
    };
  }

  // For counterfeit: choose which method to fail (or all)
  if (isDeceptive) {
    // Pick one method that appears authentic, others are fake
    const deceptiveMethod = Math.floor(Math.random() * 3);
    const methods: ('dilihat' | 'diraba' | 'diterawang')[] = ['dilihat', 'diraba', 'diterawang'];

    const clues: BillClues = { dilihat: '', diraba: '', diterawang: '' };

    methods.forEach((method, i) => {
      if (i === deceptiveMethod) {
        // This method appears authentic
        clues[method] = getRandomItem(DECEPTIVE_COUNTERFEIT_CLUES[method]);
      } else {
        // This method shows counterfeit
        const pool = clueEnhancer > 0
          ? [...COUNTERFEIT_CLUES[method], ...COUNTERFEIT_CLUES[method]]
          : COUNTERFEIT_CLUES[method];
        clues[method] = getRandomItem(pool);
      }
    });

    return clues;
  }

  // Regular counterfeit - all methods show fake
  return {
    dilihat: getRandomItem(COUNTERFEIT_CLUES.dilihat),
    diraba: getRandomItem(COUNTERFEIT_CLUES.diraba),
    diterawang: getRandomItem(COUNTERFEIT_CLUES.diterawang),
  };
}

export function calculateScore(
  action: 'accept' | 'reject',
  customer: Customer,
  selectedFakeIndex: number | null
): { points: number; isCorrect: boolean; explanation: string } {
  if (action === 'accept') {
    if (customer.hasCounterfeit) {
      return {
        points: -100,
        isCorrect: false,
        explanation: `Kamu MENERIMA uang yang berisi uang palsu! Pelanggan ${customer.name} memberikan uang palsu. Poin -100.`,
      };
    } else {
      return {
        points: 50,
        isCorrect: true,
        explanation: `Benar! Semua uang dari ${customer.name} adalah ASLI. Poin +50.`,
      };
    }
  } else {
    // Reject
    if (!customer.hasCounterfeit) {
      return {
        points: -50,
        isCorrect: false,
        explanation: `Kamu MENOLAK uang asli dari ${customer.name}! Padahal semua uangnya asli. Poin -50.`,
      };
    }

    // Need to identify which bill is fake
    if (selectedFakeIndex !== null && customer.counterfeitIndices.includes(selectedFakeIndex)) {
      return {
        points: 100,
        isCorrect: true,
        explanation: `Benar! Uang #${selectedFakeIndex + 1} dari ${customer.name} adalah PALSU. Poin +100.`,
      };
    } else {
      return {
        points: -50,
        isCorrect: false,
        explanation: `Kamu MENOLAK uang dan mencoba menunjuk uang palsu, tapi pilihanmu salah! Poin -50.`,
      };
    }
  }
}

export function getDayCompletionMessage(day: number): string {
  const messages = [
    'Hari pertama selesai! Kerja bagus!',
    'Hari kedua selesai! Semangat terus!',
    'Hari ketiga! Kamu makin jago!',
    'Hari keempat! Stabil dan fokus!',
    'Hari kelima! Setengah minggu!',
    'Hari keenam! Luar biasa!',
    'Hari ketujuh! Seminggu penuh!',
  ];
  if (day <= messages.length) return messages[day - 1];
  return `Hari ke-${day} selesai! Kerja profesional!`;
}

export function getCounterfeitAlert(day: number): string | null {
  if (day === 5) return '⚠️ Peringatan: Uang palsu mulai banyak beredar di area ini. Hati-hati!';
  if (day === 11) return '⚠️ Peringatan Ditingkatkan: Uang palsu semakin canggih! Periksa lebih teliti!';
  if (day === 17) return '🔴 ALERT: Penyebaran uang palsu masif! Jangan sampai lolos!';
  if (day === 25) return '🔴 ALERT MAKSIMAL: Uang palsu sangat mirip asli! Gunakan semua metode 3D!';
  if (day > 30 && day % 5 === 0) return '🔴 LEVEL EXPERT: Uang palsu sangat sulit dikenali! Fokus penuh!';
  return null;
}
