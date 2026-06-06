// ==========================================
// SUPERMARKET SIMULATOR RUPIAH - GAME DATA
// ==========================================

export interface Product {
  name: string;
  price: number;
  emoji: string;
}

export const PRODUCTS: Product[] = [
  { name: 'Beras 5kg', price: 50000, emoji: '🍚' },
  { name: 'Tepung Terigu', price: 20000, emoji: '🌾' },
  { name: 'Gula Pasir 1kg', price: 17000, emoji: '🍬' },
  { name: 'Minyak Goreng 1L', price: 18000, emoji: '🛢️' },
  { name: 'Mie Instan', price: 3000, emoji: '🍜' },
  { name: 'Sabun Mandi', price: 8000, emoji: '🧼' },
  { name: 'Susu UHT', price: 12000, emoji: '🥛' },
  { name: 'Telur 1kg', price: 28000, emoji: '🥚' },
  { name: 'Kopi Sachet', price: 15000, emoji: '☕' },
  { name: 'Teh Celup', price: 10000, emoji: '🍵' },
  { name: 'Roti Tawar', price: 14000, emoji: '🍞' },
  { name: 'Air Mineral', price: 5000, emoji: '💧' },
  { name: 'Deterjen', price: 25000, emoji: '🫧' },
  { name: 'Shampoo', price: 22000, emoji: '🧴' },
  { name: 'Pasta Gigi', price: 12000, emoji: '🦷' },
  { name: 'Sikat Gigi', price: 8000, emoji: '🪥' },
  { name: 'Tisu Toilet', price: 15000, emoji: '🧻' },
  { name: 'Kecap Manis', price: 11000, emoji: '🍶' },
  { name: 'Saus Sambal', price: 9000, emoji: '🌶️' },
  { name: 'Bumbu Instan', price: 5000, emoji: '🥘' },
  { name: 'Ikan Kaleng', price: 18000, emoji: '🐟' },
  { name: 'Sarden', price: 16000, emoji: '🐠' },
  { name: 'Biskuit', price: 8000, emoji: '🍪' },
  { name: 'Coklat', price: 12000, emoji: '🍫' },
  { name: 'Permen', price: 5000, emoji: '🍭' },
  { name: 'Kerupuk', price: 13000, emoji: '🥨' },
  { name: 'Sambal Botol', price: 7000, emoji: '🌶️' },
  { name: 'Mentega', price: 20000, emoji: '🧈' },
  { name: 'Keju', price: 25000, emoji: '🧀' },
  { name: 'Yogurt', price: 10000, emoji: '🥣' },
  { name: 'Jus Buah', price: 12000, emoji: '🧃' },
  { name: 'Snack', price: 8000, emoji: '🥠' },
  { name: 'Dodol', price: 18000, emoji: '🍮' },
  { name: 'Rendang Kaleng', price: 35000, emoji: '🥩' },
  { name: 'Sirup', price: 15000, emoji: '🥤' },
  { name: 'Kopi Bubuk', price: 35000, emoji: '☕' },
  { name: 'Teh Botol', price: 8000, emoji: '🧉' },
  { name: 'Kaldu Bubuk', price: 6000, emoji: '🍲' },
  { name: 'Margarin', price: 12000, emoji: '🧈' },
  { name: 'Sabun Cuci', price: 18000, emoji: '🧼' },
];

export interface CustomerProfile {
  name: string;
  type: 'gen-z' | 'bapak' | 'ibu';
}

export const CUSTOMER_PROFILES: CustomerProfile[] = [
  // Gen Z names
  { name: 'Budi', type: 'gen-z' },
  { name: 'Rina', type: 'gen-z' },
  { name: 'Fajar', type: 'gen-z' },
  { name: 'Putri', type: 'gen-z' },
  { name: 'Dimas', type: 'gen-z' },
  { name: 'Nabila', type: 'gen-z' },
  { name: 'Bayu', type: 'gen-z' },
  { name: 'Dewi', type: 'gen-z' },
  { name: 'Eko', type: 'gen-z' },
  { name: 'Fitri', type: 'gen-z' },
  { name: 'Galih', type: 'gen-z' },
  { name: 'Hana', type: 'gen-z' },
  { name: 'Nanda', type: 'gen-z' },
  { name: 'Okta', type: 'gen-z' },
  { name: 'Putra', type: 'gen-z' },
  { name: 'Qori', type: 'gen-z' },
  { name: 'Vina', type: 'gen-z' },
  { name: 'Xena', type: 'gen-z' },
  { name: 'Yoga', type: 'gen-z' },
  { name: 'Zara', type: 'gen-z' },
  { name: 'Lingga', type: 'gen-z' },
  { name: 'Mira', type: 'gen-z' },
  // Bapak names
  { name: 'Pak Surya', type: 'bapak' },
  { name: 'Pak Hadi', type: 'bapak' },
  { name: 'Om Dedi', type: 'bapak' },
  { name: 'Wawan', type: 'bapak' },
  { name: 'Pak Joko', type: 'bapak' },
  { name: 'Mas Tono', type: 'bapak' },
  { name: 'Bang Rizal', type: 'bapak' },
  { name: 'Kang Ujang', type: 'bapak' },
  { name: 'Pak Agus', type: 'bapak' },
  { name: 'Bapak Samsul', type: 'bapak' },
  { name: 'Udin', type: 'bapak' },
  { name: 'Indra', type: 'bapak' },
  // Ibu names
  { name: 'Bu Marni', type: 'ibu' },
  { name: 'Bu Susi', type: 'ibu' },
  { name: 'Ibu Rahma', type: 'ibu' },
  { name: 'Mbak Lilis', type: 'ibu' },
  { name: 'Kak Rina', type: 'ibu' },
  { name: 'Tante Wati', type: 'ibu' },
  { name: 'Ceu Yani', type: 'ibu' },
  { name: 'Teteh Mimi', type: 'ibu' },
  { name: 'Neng Sinta', type: 'ibu' },
  { name: 'Ibu Siti', type: 'ibu' },
  { name: 'Ibu Kartika', type: 'ibu' },
  { name: 'Tante Tika', type: 'ibu' },
];

export interface PatienceConfig {
  level: number;
  label: string;
  baseTime: number;
  color: string;
}

export const PATIENCE_LEVELS: PatienceConfig[] = [
  { level: 1, label: 'Sangat Sabar', baseTime: 80, color: 'bg-green-500' },
  { level: 2, label: 'Sabar', baseTime: 65, color: 'bg-lime-400' },
  { level: 3, label: 'Buru-buru', baseTime: 50, color: 'bg-yellow-400' },
  { level: 4, label: 'Sangat Buru-buru', baseTime: 35, color: 'bg-orange-500' },
  { level: 5, label: 'Mencurigakan', baseTime: 20, color: 'bg-red-600' },
];

export const CBP_FACTS: string[] = [
  'Uang Rupiah memiliki ciri keamanan yang dapat diperiksa dengan metode 3D: Dilihat, Diraba, dan Diterawang.',
  'Nomor seri yang buram dapat menjadi salah satu indikasi uang palsu.',
  'Merawat Rupiah dengan baik merupakan bentuk Cinta Rupiah.',
  'Uang kertas Rupiah terbuat dari bahan khusus, bukan kertas biasa.',
  'Watermark pada uang asli terlihat jelas saat diterawang terhadap cahaya.',
  'Benang pengaman (security thread) hanya ada pada uang asli.',
  'Uang palsu merugikan ekonomi negara dan masyarakat.',
  'Pahlawan pada uang Rupiah adalah tokoh berjasa bagi Indonesia.',
  'Uang Rupiah tahun emisi terbaru memiliki fitur keamanan lebih canggih.',
  'Jika menemukan uang palsu, segera lapor ke Bank Indonesia atau polisi.',
  'Tanda air (watermark) pada uang asli hanya terlihat saat diterawang.',
  'Uang palsu biasanya memiliki tekstur kertas yang berbeda dari uang asli.',
  'Cetakan timbul (intaglio) pada uang asli bisa diraba dengan jari.',
  'Uang Rupiah memiliki gambar saling isi yang sempurna pada uang asli.',
  'Membelanjakan uang palsu dikenakan sanksi pidana meski tidak sengaja.',
  'Microprinting pada uang asli terlihat jelas saat diperbesar.',
  'Uang Rupiah yang terbaru memiliki blind code untuk penyandang tuna netra.',
  'Perlindungan terhadap uang palsu adalah tanggung jawab bersama.',
  'Ciri keamanan uang Rupiah terdiri dari ciri visual, tactile, dan fitur lain.',
  'Uang asli memiliki hologram yang berubah-ubah saat dilihat dari sudut berbeda.',
  'UV light dapat digunakan untuk memeriksa uang di tempat gelap.',
  'Kertas uang Rupiah tidak mudah sobek karena terbuat dari katun.',
  'Mencetak uang palsu di Indonesia dikenakan hukuman penjara maksimal 15 tahun.',
  'Setiap lembar uang palsu yang beredar merugikan nilai ekonomi nasional.',
  'Cinta Rupiah berarti menjaga, menggunakan, dan mengenal uang Rupiah.',
  'Bangga Rupiah adalah sikap bangga menggunakan mata uang sendiri.',
  'Paham Rupiah berarti memahami nilai, fungsi, dan ciri keamanan uang.',
  'Uang Rupiah memiliki tanda tangan pejabat Bank Indonesia yang otentik.',
  'Tahun emisi pada uang menunjukkan kapan uang dicetak.',
  'Uang keluaran terbaru memiliki warna yang lebih cerah dan tajam.',
];

export const DIALOGS: Record<string, Record<number, string[]>> = {
  'gen-z': {
    1: [
      'Halo kak! Aku belanja bulanan nih. Santai aja, diperiksa dulu uangnya ya! No fake fake club! 😎',
      'Halo kak! Saya mau bayar ini. Gausah buru-buru kok, aku sabar. Dicek dulu aja uangnya! ✌️',
      'Permisi kak! Aku beli ini ya. Diperiksa aja dulu uangnya, aku gak buru-buru kok! 👍',
    ],
    2: [
      'Halo kak, ini belanjaannya. Uangnya udah aku siapin, dicekin ya!',
      'Kak, mau bayar nih. Uangnya asli kok, tapi dicek aja dulu ya!',
      'Permisi kak, ini belanjaan aku. Tolong dicekin uangnya ya!',
    ],
    3: [
      'Kak, aku buru-buru nih! Cepetin ya diceknya, aku ada janji!',
      'Ini uangnya kak, aku buru-buru soalnya. Cepet dicek dong!',
      'Kak, tolong diceknya cepet ya. Aku lagi buru-buru nih!',
    ],
    4: [
      'Cepetan dong kak! Aku udah telat nih!',
      'Kok lama sih kak? Cepetin dicek uangnya! Aku buru-buru!',
      'Aduh kak, cepet dong! Orang lain juga antri kan?',
    ],
    5: [
      'Ini uangnya! Gausah dicek lama-lama, aku buru-buru!',
      'Cepet dong kak! Uang saya mahal-mahal ini, asli semua!',
      'Jangan dicurigai mulu, ini duit beneran! Cepet dicek!',
    ],
  },
  'bapak': {
    1: [
      'Permisi, nak. Ini belanjaan saya. Dicek pelan-pelan aja, bapak gak buru-buru.',
      'Nak, ini belanja bapak. Uangnya asli semua, tapi dicek aja dulu ya. Santai.',
      'Selamat siang, nak. Bapak belanja ini. Gausah buru-buru diceknya ya.',
    ],
    2: [
      'Nak, ini belanjaan saya. Tolong diperiksa baik-baik uang bapak ya.',
      'Permisi nak, bapak mau bayar ini. Uangnya sudah bapak siapkan.',
      'Nak, tolong dicek uang bapak ini ya. Bapak yakin asli semua.',
    ],
    3: [
      'Nak, bapak buru-buru nih. Cepetin diceknya ya, ada urusan.',
      'Ini uangnya nak. Bapak buru-buru, tolong diceknya cepet ya.',
      'Nak, diceknya cepet dong. Bapak ada janji soalnya.',
    ],
    4: [
      'Nak, cepetan dong! Bapak udah telat ini!',
      'Kok lama banget sih, nak? Cepetin! Bapak buru-buru!',
      'Ayo dong nak, diceknya cepet! Waktu bapak berharga!',
    ],
    5: [
      'Ini uangnya, gausah dicek lama-lama! Bapak buru-buru!',
      'Uang bapak mahal ini, asli semua! Cepet dicek!',
      'Jangan curiga mulu, nak! Ini duit beneran!',
    ],
  },
  'ibu': {
    1: [
      'Permisi dek, ibu belanja ini. Uangnya asli semua ya dek, ibu gak bohong. Dicek pelan-pelan aja.',
      'Dek, ibu mau bayar ini. Gausah buru-buru ya diceknya, ibu sabar kok.',
      'Selamat siang dek, ini belanjaan ibu. Diperiksa dulu ya uangnya, ibu santai aja.',
    ],
    2: [
      'Dek, ibu mau bayar ini. Tolong dicekin uangnya ya. Ibu yakin asli semua.',
      'Permisi dek, ini belanja ibu. Uangnya sudah ibu siapkan, dicekin ya.',
      'Dek, ibu beli ini ya. Uangnya tolong diperiksa dulu.',
    ],
    3: [
      'Dek, ibu buru-buru nih. Cepetin ya diceknya, ada yang nunggu di rumah.',
      'Ini uangnya dek. Ibu buru-buru, tolong diceknya cepet ya.',
      'Dek, diceknya cepet dong. Ibu harus cepet pulang soalnya.',
    ],
    4: [
      'Dek, cepetan dong! Ibu udah telat ini!',
      'Kok lama banget sih, dek? Cepetin! Ibu buru-buru!',
      'Ayo dong dek, diceknya cepet! Ibu masak ini di rumah!',
    ],
    5: [
      'Ini uangnya, gausah dicek lama-lama! Ibu buru-buru!',
      'Uang ibu mahal ini, asli semua! Cepet dicek!',
      'Jangan curiga mulu, dek! Ini duit beneran! Cepetan!',
    ],
  },
};

export const ANGRY_DIALOGS: Record<string, string[]> = {
  'gen-z': [
    'Hah? Kok ditolak sih kak? Aku gak tau itu uang palsu! 😤',
    'Serius kak? Uangku ditolak? Aku gak sadar itu palsu! 😢',
    'Lah, palsu? Aku juga gak tau kak, gak sengaja kok! 😭',
    'Kok gitu sih kak? Aku gak curiga itu palsu! 🤬',
  ],
  'bapak': [
    'Lho, kenapa ditolak nak? Bapak juga gak tau itu uang palsu!',
    'Nak, bapak gak sengaja kalau itu palsu. Bapak juga kaget!',
    'Waduh, ditolak? Maaf nak, bapak gak curiga itu palsu!',
    'Astagfirullah, palsu? Bapak gak tau nak, sungguh!',
  ],
  'ibu': [
    'Hah? Ditolak dek? Ibu gak tau itu uang palsu, sumpah!',
    'Dek, ibu gak sengaja ya. Ibu juga kaget kalau itu palsu!',
    'Waduh ditolak dek? Maaf, ibu gak curiga itu uang palsu!',
    'Astagfirullah palsu dek? Ibu gak tau, sungguh!',
  ],
};

export const AUTHENTIC_CLUES = {
  dilihat: [
    'Nomor seri terlihat jelas dan tajam.',
    'Warna uang cerah dan tidak pudar.',
    'Gambar pahlawan terlihat sangat jelas dan detail.',
    'Cetakan warna sangat rapi tanpa cacat.',
    'Tanda tangan pejabat Bank Indonesia terlihat otentik.',
  ],
  diraba: [
    'Tekstur kasar terasa pada bagian tertentu.',
    'Cetakan terasa timbul (intaglio) saat diraba.',
    'Kertas terasa tebal dan berkualitas.',
    'Bisa merasakan relief gambar dengan jari.',
    'Permukaan uang tidak licin, ada teksturnya.',
  ],
  diterawang: [
    'Watermark terlihat sangat jelas.',
    'Benang pengaman (security thread) muncul sempurna.',
    'Gambar saling isi (see-through register) menyatu dengan sempurna.',
    'Watermark presiden terlihat jelas saat diterawang.',
    'Benang pengaman terlihat utuh dari ujung ke ujung.',
  ],
};

export const COUNTERFEIT_CLUES = {
  dilihat: [
    'Nomor seri tampak buram dan tidak tajam.',
    'Warna sedikit pudar dan tidak konsisten.',
    'Terdapat kejanggalan pada cetakan.',
    'Tinta terlihat kusam, tidak mengkilap.',
    'Gambar pahlawan terlihat kabur dan tidak detail.',
  ],
  diraba: [
    'Permukaan terlalu halus, tidak ada tekstur.',
    'Tidak terasa cetakan timbul (tidak ada intaglio).',
    'Kertas terlalu tipis dan mudah sobek.',
    'Permukaan licin seperti kertas HVS biasa.',
    'Tidak ada relief yang bisa diraba.',
  ],
  diterawang: [
    'Watermark tidak terlihat sama sekali.',
    'Benang pengaman hilang atau putus-putus.',
    'Gambar saling isi tidak menyatu dengan sempurna.',
    'Watermark terlihat samar atau tidak jelas.',
    'Benang pengaman tidak konsisten, terlihat dicetak.',
  ],
};

// Some counterfeits pass one method - these appear authentic
export const DECEPTIVE_COUNTERFEIT_CLUES = {
  dilihat: [
    'Nomor seri terlihat cukup jelas.',
    'Warna terlihat normal pada sekilas.',
    'Gambar pahlawan terlihat cukup jelas.',
  ],
  diraba: [
    'Tekstur terasa cukup kasar.',
    'Permukaan terasa seperti uang asli.',
    'Kertas terasa cukup tebal.',
  ],
  diterawang: [
    'Watermark terlihat tapi tidak terlalu jelas.',
    'Ada garis tipis yang mungkin benang pengaman.',
    'Gambar saling isi hampir menyatu.',
  ],
};

export const MONEY_DENOMINATIONS = [1000, 2000, 5000, 10000, 20000, 50000, 100000];

export const MONEY_IMAGES: Record<number, string> = {
  1000: '/assets/money-1000.jpg',
  2000: '/assets/money-2000.jpg',
  5000: '/assets/money-5000.jpg',
  10000: '/assets/money-10000.jpg',
  20000: '/assets/money-20000.jpg',
  50000: '/assets/money-50000.jpg',
  100000: '/assets/money-100000.jpg',
};

export const MONEY_COLORS: Record<number, string> = {
  1000: 'border-blue-400 bg-blue-50',
  2000: 'border-gray-400 bg-gray-50',
  5000: 'border-amber-600 bg-amber-50',
  10000: 'border-purple-400 bg-purple-50',
  20000: 'border-green-400 bg-green-50',
  50000: 'border-blue-600 bg-blue-100',
  100000: 'border-red-500 bg-red-50',
};

export const BILL_COLORS = [
  'border-red-500',
  'border-blue-500',
  'border-green-500',
  'border-yellow-500',
  'border-purple-500',
  'border-orange-500',
  'border-pink-500',
  'border-teal-500',
  'border-indigo-500',
  'border-cyan-500',
];

export const CUSTOMER_IMAGES: Record<string, string> = {
  'gen-z': '/assets/customer-gen-z.png',
  'bapak': '/assets/customer-bapak.png',
  'ibu': '/assets/customer-ibu.png',
};

export function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
