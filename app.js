// Store Chart.js instances outside Alpine's reactive Proxy to avoid conflicts
let kategoriChartInstance = null;
let trenChartInstance = null;

const STORAGE_KEY = 'langitkas_demo_v1';
const CACHE_KEY = 'langitkas_sheet_cache_v1';
const CONFIG_KEY = 'langitkas_config_v1';

const DEFAULT_WALLETS = [
  { id: 'w-bca', name: 'BCA', initialBalance: 6500000, icon: 'landmark', color: '#38BDF8' },
  { id: 'w-tunai', name: 'Tunai', initialBalance: 850000, icon: 'banknote', color: '#34D399' },
  { id: 'w-gopay', name: 'E-Wallet', initialBalance: 450000, icon: 'smartphone', color: '#818CF8' }
];

const DEFAULT_CATEGORIES = [
  // Pengeluaran
  { id: 'c-makan', name: 'Makan & Minum', type: 'keluar', icon: 'utensils', color: '#38BDF8' },
  { id: 'c-belanja', name: 'Belanja Dapur', type: 'keluar', icon: 'shopping-bag', color: '#60A5FA' },
  { id: 'c-transport', name: 'Transportasi', type: 'keluar', icon: 'car', color: '#818CF8' },
  { id: 'c-tagihan', name: 'Tagihan & Listrik', type: 'keluar', icon: 'zap', color: '#F59E0B' },
  { id: 'c-kesehatan', name: 'Kesehatan', type: 'keluar', icon: 'heart-pulse', color: '#FB7185' },
  { id: 'c-hiburan', name: 'Hiburan & Jalan', type: 'keluar', icon: 'sparkles', color: '#A78BFA' },
  { id: 'c-rumah', name: 'Kebutuhan Rumah', type: 'keluar', icon: 'home', color: '#2DD4BF' },
  { id: 'c-lain-k', name: 'Lainnya', type: 'keluar', icon: 'tag', color: '#94A3B8' },
  // Pemasukan
  { id: 'c-gaji', name: 'Gaji Bulanan', type: 'masuk', icon: 'wallet', color: '#10B981' },
  { id: 'c-bonus', name: 'Bonus & THR', type: 'masuk', icon: 'gift', color: '#34D399' },
  { id: 'c-usaha', name: 'Hasil Usaha', type: 'masuk', icon: 'store', color: '#38BDF8' },
  { id: 'c-lain-m', name: 'Lainnya', type: 'masuk', icon: 'plus-circle', color: '#60A5FA' }
];

const DEFAULT_CATEGORY_BUDGETS = {
  'c-makan': 1200000,
  'c-belanja': 1500000,
  'c-transport': 500000,
  'c-tagihan': 800000
};

const DEFAULT_RECURRING = [
  { id: 'r-kos', name: 'Kos Bulanan', amount: 1500000, categoryId: 'c-rumah', walletId: 'w-bca', dueDay: 1, autoPost: true, active: true },
  { id: 'r-adobe', name: 'Langganan Adobe', amount: 159000, categoryId: 'c-tagihan', walletId: 'w-bca', dueDay: 15, autoPost: true, active: true },
  { id: 'r-gplay', name: 'Google Play', amount: 35000, categoryId: 'c-hiburan', walletId: 'w-gopay', dueDay: 28, autoPost: true, active: true }
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toISODate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function getMonthKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

function generateDemoTransactions() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  const makeDate = (monthOffset, day) => {
    const d = new Date(y, m + monthOffset, 1);
    const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, Math.min(maxDay, monthOffset === 0 ? now.getDate() : maxDay)));
    return toISODate(d);
  };

  return [
    // Bulan ini
    { id: 't-101', date: makeDate(0, 1), type: 'masuk', amount: 8500000, categoryId: 'c-gaji', walletId: 'w-bca', toWalletId: '', note: 'Gaji bulan ini' },
    { id: 't-102', date: makeDate(0, 2), type: 'keluar', amount: 650000, categoryId: 'c-tagihan', walletId: 'w-bca', toWalletId: '', note: 'Listrik & WiFi rumah' },
    { id: 't-103', date: makeDate(0, 3), type: 'keluar', amount: 420000, categoryId: 'c-belanja', walletId: 'w-bca', toWalletId: '', note: 'Belanja mingguan sayur & beras' },
    { id: 't-104', date: makeDate(0, 4), type: 'transfer', amount: 500000, categoryId: '', walletId: 'w-bca', toWalletId: 'w-gopay', note: 'Top up e-wallet bulanan' },
    { id: 't-105', date: makeDate(0, 5), type: 'keluar', amount: 115000, categoryId: 'c-makan', walletId: 'w-gopay', toWalletId: '', note: 'Makan siang berdua' },
    { id: 't-106', date: makeDate(0, 6), type: 'keluar', amount: 85000, categoryId: 'c-transport', walletId: 'w-tunai', toWalletId: '', note: 'Isi bensin motor' },
    { id: 't-107', date: makeDate(0, 8), type: 'keluar', amount: 185000, categoryId: 'c-rumah', walletId: 'w-bca', toWalletId: '', note: 'Sabun, tisu & keperluan dapur' },
    { id: 't-108', date: makeDate(0, 10), type: 'masuk', amount: 750000, categoryId: 'c-usaha', walletId: 'w-bca', toWalletId: '', note: 'Pesanan kue weekend' },
    { id: 't-109', date: makeDate(0, 12), type: 'keluar', amount: 145000, categoryId: 'c-kesehatan', walletId: 'w-tunai', toWalletId: '', note: 'Vitamin & obat ringan' },
    { id: 't-110', date: makeDate(0, 14), type: 'keluar', amount: 230000, categoryId: 'c-hiburan', walletId: 'w-gopay', toWalletId: '', note: 'Nonton & jajan sore' },
    { id: 't-111', date: makeDate(0, 16), type: 'keluar', amount: 310000, categoryId: 'c-belanja', walletId: 'w-bca', toWalletId: '', note: 'Buah & susu di minimarket' },
    { id: 't-112', date: makeDate(0, 18), type: 'keluar', amount: 95000, categoryId: 'c-makan', walletId: 'w-tunai', toWalletId: '', note: 'Sarapan & kopi pagi' },

    // 1 bulan lalu
    { id: 't-201', date: makeDate(-1, 1), type: 'masuk', amount: 8500000, categoryId: 'c-gaji', walletId: 'w-bca', toWalletId: '', note: 'Gaji bulan lalu' },
    { id: 't-202', date: makeDate(-1, 4), type: 'keluar', amount: 680000, categoryId: 'c-tagihan', walletId: 'w-bca', toWalletId: '', note: 'Listrik, air & WiFi' },
    { id: 't-203', date: makeDate(-1, 10), type: 'keluar', amount: 1450000, categoryId: 'c-belanja', walletId: 'w-bca', toWalletId: '', note: 'Belanja bulanan' },
    { id: 't-204', date: makeDate(-1, 15), type: 'keluar', amount: 720000, categoryId: 'c-makan', walletId: 'w-gopay', toWalletId: '', note: 'Makan di luar & jajan' },
    { id: 't-205', date: makeDate(-1, 20), type: 'keluar', amount: 350000, categoryId: 'c-transport', walletId: 'w-tunai', toWalletId: '', note: 'Bensin & parkir' },

    // 2 bulan lalu
    { id: 't-301', date: makeDate(-2, 1), type: 'masuk', amount: 8500000, categoryId: 'c-gaji', walletId: 'w-bca', toWalletId: '', note: 'Gaji' },
    { id: 't-302', date: makeDate(-2, 5), type: 'masuk', amount: 1200000, categoryId: 'c-bonus', walletId: 'w-bca', toWalletId: '', note: 'Insentif proyek' },
    { id: 't-303', date: makeDate(-2, 8), type: 'keluar', amount: 2600000, categoryId: 'c-belanja', walletId: 'w-bca', toWalletId: '', note: 'Belanja kebutuhan rumah' },
    { id: 't-304', date: makeDate(-2, 16), type: 'keluar', amount: 1150000, categoryId: 'c-hiburan', walletId: 'w-bca', toWalletId: '', note: 'Liburan singkat keluarga' },

    // 3 bulan lalu
    { id: 't-401', date: makeDate(-3, 1), type: 'masuk', amount: 8200000, categoryId: 'c-gaji', walletId: 'w-bca', toWalletId: '', note: 'Gaji' },
    { id: 't-402', date: makeDate(-3, 12), type: 'keluar', amount: 3100000, categoryId: 'c-belanja', walletId: 'w-bca', toWalletId: '', note: 'Belanja rumah tangga' },
    { id: 't-403', date: makeDate(-3, 21), type: 'keluar', amount: 640000, categoryId: 'c-tagihan', walletId: 'w-bca', toWalletId: '', note: 'Tagihan rutin' },

    // 4 bulan lalu
    { id: 't-501', date: makeDate(-4, 1), type: 'masuk', amount: 8200000, categoryId: 'c-gaji', walletId: 'w-bca', toWalletId: '', note: 'Gaji' },
    { id: 't-502', date: makeDate(-4, 9), type: 'keluar', amount: 2750000, categoryId: 'c-makan', walletId: 'w-bca', toWalletId: '', note: 'Konsumsi bulanan' },
    { id: 't-503', date: makeDate(-4, 18), type: 'keluar', amount: 900000, categoryId: 'c-kesehatan', walletId: 'w-tunai', toWalletId: '', note: 'Cek kesehatan rutin' },

    // 5 bulan lalu
    { id: 't-601', date: makeDate(-5, 1), type: 'masuk', amount: 8000000, categoryId: 'c-gaji', walletId: 'w-bca', toWalletId: '', note: 'Gaji' },
    { id: 't-602', date: makeDate(-5, 14), type: 'keluar', amount: 2950000, categoryId: 'c-belanja', walletId: 'w-bca', toWalletId: '', note: 'Belanja bulanan' }
  ];
}

function financeApp() {
  return {
    // Navigation & UI
    tab: 'home', // 'home' | 'history' | 'report' | 'budget' | 'settings'
    selectedMonth: getMonthKey(new Date()),
    hideBalance: false,
    toastMessage: '',
    toastTimer: null,

    // Modals / Sheets
    txSheetOpen: false,
    editingTxId: null,
    walletModalOpen: false,
    categoryModalOpen: false,
    budgetSheetOpen: false,
    budgetEditMode: 'category', // 'category' | 'monthly'
    editingBudgetCat: null,
    budgetInput: '',
    budgetApplyAsDefault: false,
    recurringModalOpen: false,
    guideModalOpen: false,
    copyingCode: false,

    // Filters on History tab
    searchQuery: '',
    filterType: 'all', // 'all' | 'masuk' | 'keluar' | 'transfer'
    filterWallet: 'all',

    // Report toggle
    reportTab: 'keluar', // 'keluar' | 'masuk'

    // Sync state
    isConnected: false,
    isSyncing: false,
    syncStatusText: '',
    syncError: '',
    demoBannerDismissed: false,
    apiForm: {
      gasUrl: '',
      pin: ''
    },

    // Data
    wallets: [],
    categories: [],
    categoryBudgets: {},
    monthlyBudgets: {},
    transactions: [],
    recurring: [],
    settings: {
      appName: 'LangitKas',
      greetingName: 'Keluarga',
      monthlyBudget: 5000000,
      lastSync: ''
    },

    // Transaction form
    form: {
      type: 'keluar',
      amount: '',
      date: toISODate(new Date()),
      categoryId: 'c-makan',
      walletId: 'w-bca',
      toWalletId: 'w-gopay',
      note: ''
    },

    // New wallet / category quick forms
    walletIconOptions: [
      { id: 'landmark', label: 'Bank' },
      { id: 'credit-card', label: 'Kartu' },
      { id: 'banknote', label: 'Tunai' },
      { id: 'smartphone', label: 'E-Wallet' },
      { id: 'wallet', label: 'Dompet' },
      { id: 'piggy-bank', label: 'Tabungan' },
      { id: 'coins', label: 'Koin' },
      { id: 'building-2', label: 'Instansi' }
    ],
    walletColorOptions: ['#38BDF8', '#34D399', '#818CF8', '#F59E0B', '#FB7185', '#2DD4BF'],
    newWalletName: '',
    newWalletBalance: '',
    newWalletIcon: 'landmark',
    newWalletColor: '#38BDF8',
    newCatName: '',
    newCatType: 'keluar',
    newCatColor: '#38BDF8',

    // Recurring form
    editingRecurringId: null,
    recurringForm: {
      name: '',
      amount: '',
      categoryId: 'c-tagihan',
      walletId: 'w-bca',
      dueDay: 1,
      autoPost: true,
      active: true
    },

    init() {
      this.loadConfig();
      this.loadFromStorage();
      this.refreshIcons();

      if (this.isConnected) {
        this.syncFromSheet(true);
      } else {
        this.processAutoRecurring(false);
      }

      this.$watch('tab', (value) => {
        this.refreshIcons();
        if (value === 'report') {
          this.$nextTick(() => this.renderCharts());
        }
      });

      this.$watch('selectedMonth', () => {
        if (this.tab === 'report') {
          this.$nextTick(() => this.renderCharts());
        }
        this.refreshIcons();
      });

      this.$watch('reportTab', () => {
        if (this.tab === 'report') {
          this.$nextTick(() => this.renderCharts());
        }
      });

      this.$watch('searchQuery', () => this.refreshIcons());
      this.$watch('filterType', () => this.refreshIcons());
      this.$watch('filterWallet', () => this.refreshIcons());
    },

    refreshIcons() {
      this.$nextTick(() => {
        if (window.lucide) {
          lucide.createIcons();
        }
      });
    },

    loadConfig() {
      try {
        const raw = localStorage.getItem(CONFIG_KEY);
        if (raw) {
          const cfg = JSON.parse(raw);
          this.apiForm.gasUrl = (cfg.gasUrl || '').trim();
          this.apiForm.pin = cfg.pin || '';
          this.isConnected = Boolean(this.apiForm.gasUrl);
        }
      } catch (e) {
        console.warn('Gagal memuat konfigurasi API.', e);
      }
    },

    saveConfig() {
      localStorage.setItem(CONFIG_KEY, JSON.stringify({
        gasUrl: this.apiForm.gasUrl.trim(),
        pin: this.apiForm.pin || ''
      }));
      this.isConnected = Boolean(this.apiForm.gasUrl.trim());
    },

    loadFromStorage() {
      const targetKey = this.isConnected ? CACHE_KEY : STORAGE_KEY;
      try {
        const raw = localStorage.getItem(targetKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.wallets = parsed.wallets?.length ? parsed.wallets : structuredClone(DEFAULT_WALLETS);
          this.categories = parsed.categories?.length ? parsed.categories : structuredClone(DEFAULT_CATEGORIES);
          this.categoryBudgets = parsed.categoryBudgets && typeof parsed.categoryBudgets === 'object'
            ? parsed.categoryBudgets
            : (this.isConnected ? {} : { ...DEFAULT_CATEGORY_BUDGETS });
          this.monthlyBudgets = parsed.monthlyBudgets && typeof parsed.monthlyBudgets === 'object'
            ? parsed.monthlyBudgets
            : {};
          this.transactions = Array.isArray(parsed.transactions) ? parsed.transactions : (this.isConnected ? [] : generateDemoTransactions());
          this.recurring = Array.isArray(parsed.recurring) ? parsed.recurring : (this.isConnected ? [] : structuredClone(DEFAULT_RECURRING));
          this.settings = { ...this.settings, ...(parsed.settings || {}) };
          return;
        }
      } catch (e) {
        console.warn('Gagal memuat data lokal.', e);
      }
      this.wallets = structuredClone(DEFAULT_WALLETS);
      this.categories = structuredClone(DEFAULT_CATEGORIES);
      this.categoryBudgets = this.isConnected ? {} : { ...DEFAULT_CATEGORY_BUDGETS };
      this.monthlyBudgets = {};
      this.transactions = this.isConnected ? [] : generateDemoTransactions();
      this.recurring = this.isConnected ? [] : structuredClone(DEFAULT_RECURRING);
      this.saveToStorage();
    },

    saveToStorage() {
      const targetKey = this.isConnected ? CACHE_KEY : STORAGE_KEY;
      const payload = {
        wallets: this.wallets,
        categories: this.categories,
        categoryBudgets: this.categoryBudgets,
        monthlyBudgets: this.monthlyBudgets,
        transactions: this.transactions,
        recurring: this.recurring,
        settings: this.settings
      };
      localStorage.setItem(targetKey, JSON.stringify(payload));
    },

    // ==================== GOOGLE APPS SCRIPT API ====================
    async apiCall(action, payload = {}) {
      const url = this.apiForm.gasUrl.trim();
      if (!url) throw new Error('URL Google Apps Script belum diisi.');

      // Pakai text/plain agar terhindar dari CORS preflight (OPTIONS) di Apps Script
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action,
          pin: this.apiForm.pin || '',
          payload
        })
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      if (!json.ok) {
        throw new Error(json.error || 'Terjadi kesalahan pada Apps Script.');
      }
      return json;
    },

    async syncFromSheet(silent = false) {
      if (!this.isConnected || this.isSyncing) return;
      this.isSyncing = true;
      this.syncError = '';
      this.syncStatusText = 'Sinkronisasi...';

      try {
        const res = await this.apiCall('getAll');
        const data = res.data || {};
        if (Array.isArray(data.wallets) && data.wallets.length > 0) {
          this.wallets = data.wallets;
        }
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          this.categories = data.categories;
        }
        this.transactions = Array.isArray(data.transactions) ? data.transactions : [];
        this.recurring = Array.isArray(data.recurring) ? data.recurring : [];
        if (data.settings) {
          this.settings.appName = data.settings.appName || this.settings.appName;
          this.settings.greetingName = data.settings.greetingName || this.settings.greetingName;
          this.settings.monthlyBudget = Number(data.settings.monthlyBudget) || this.settings.monthlyBudget;
          if (data.settings.monthlyBudgets && typeof data.settings.monthlyBudgets === 'object') {
            this.monthlyBudgets = data.settings.monthlyBudgets;
          }
        }
        this.settings.lastSync = data.syncedAt || new Date().toISOString();
        this.saveToStorage();
        this.syncStatusText = 'Tersinkron';

        // Cek & catat otomatis pengeluaran rutin yang sudah jatuh tempo bulan ini
        await this.processAutoRecurring(true);

        if (!silent) this.showToast('Data berhasil disinkronkan!');
        this.refreshIcons();
        if (this.tab === 'report') {
          this.$nextTick(() => this.renderCharts());
        }
      } catch (err) {
        this.syncError = err.message || 'Gagal terhubung ke Google Sheets.';
        this.syncStatusText = 'Gagal sync';
        if (!silent) this.showToast('Gagal sinkronisasi: ' + this.syncError);
        console.error('Sync error:', err);
      } finally {
        this.isSyncing = false;
      }
    },

    async pushToSheet(action, payload) {
      if (!this.isConnected) return;
      this.isSyncing = true;
      this.syncError = '';
      this.syncStatusText = 'Menyimpan...';
      try {
        const res = await this.apiCall(action, payload);
        if (res.syncedAt) {
          this.settings.lastSync = res.syncedAt;
          this.saveToStorage();
        }
        this.syncStatusText = 'Tersinkron';
      } catch (err) {
        this.syncError = err.message || 'Gagal menyimpan ke Google Sheets.';
        this.syncStatusText = 'Gagal sync';
        this.showToast('Gagal simpan ke Sheet: ' + this.syncError);
        console.error('Push error:', err);
      } finally {
        this.isSyncing = false;
      }
    },

    async connectAndSync() {
      const url = this.apiForm.gasUrl.trim();
      if (!url) {
        this.showToast('Tempel URL Web App terlebih dahulu');
        return;
      }
      if (url.includes('/macros/library/')) {
        this.syncError = 'Itu URL Library, bukan Web App. Deploy ulang dan pilih tipe "Web app" (format: .../macros/s/.../exec).';
        this.showToast('Salah tipe deployment (Library)');
        return;
      }
      if (!url.startsWith('https://script.google.com/macros/s/')) {
        this.syncError = 'Format URL tidak valid. Gunakan Web App URL dari Apps Script (https://script.google.com/macros/s/.../exec).';
        this.showToast('Format URL Web App tidak valid');
        return;
      }
      if (url.endsWith('/dev')) {
        this.syncError = 'Jangan pakai URL /dev (khusus mode test). Gunakan URL yang berakhiran /exec.';
        this.showToast('Gunakan URL yang berakhiran /exec');
        return;
      }
      this.saveConfig();
      await this.syncFromSheet(false);
    },

    dismissDemoBanner() {
      this.demoBannerDismissed = true;
    },

    disconnectSheet() {
      this.apiForm.gasUrl = '';
      this.apiForm.pin = '';
      this.saveConfig();
      this.syncError = '';
      this.syncStatusText = '';
      this.loadFromStorage();
      this.showToast('Kembali ke Mode Demo');
      this.refreshIcons();
      if (this.tab === 'report') {
        this.$nextTick(() => this.renderCharts());
      }
    },

    formatLastSync(iso) {
      if (!iso) return 'Belum pernah';
      const d = new Date(iso);
      if (isNaN(d)) return 'Belum pernah';
      return d.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    async copyAppsScriptCode() {
      this.copyingCode = true;
      try {
        const res = await fetch('./Code.gs');
        if (!res.ok) throw new Error('Gagal memuat Code.gs');
        const code = await res.text();
        await navigator.clipboard.writeText(code);
        this.showToast('Kode Code.gs disalin! Tinggal paste di Apps Script.');
      } catch (e) {
        this.showToast('Gagal menyalin otomatis. Buka file Code.gs di GitHub.');
        console.error(e);
      } finally {
        this.copyingCode = false;
      }
    },

    showToast(msg) {
      this.toastMessage = msg;
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastMessage = '';
      }, 2400);
    },

    // Formatting helpers
    formatRupiah(value) {
      const num = Number(value) || 0;
      const abs = Math.abs(num);
      const formatted = new Intl.NumberFormat('id-ID').format(abs);
      return `${num < 0 ? '-' : ''}Rp ${formatted}`;
    },

    formatCompact(value) {
      const num = Number(value) || 0;
      const abs = Math.abs(num);
      if (abs >= 1_000_000) {
        return `${(num / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1).replace('.', ',')} jt`;
      }
      if (abs >= 1_000) {
        return `${Math.round(num / 1_000)} rb`;
      }
      return String(num);
    },

    formatMonthLabel(monthKey) {
      if (!monthKey) return '';
      const [y, m] = monthKey.split('-').map(Number);
      const d = new Date(y, m - 1, 1);
      return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    },

    formatDateShort(iso) {
      if (!iso) return '';
      const [y, m, d] = iso.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      const today = toISODate(new Date());
      if (iso === today) return 'Hari ini';
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    },

    formatDateGroup(iso) {
      if (!iso) return '';
      const today = toISODate(new Date());
      const yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      const yesterday = toISODate(yesterdayDate);

      if (iso === today) return 'Hari ini';
      if (iso === yesterday) return 'Kemarin';
      const [y, m, d] = iso.split('-').map(Number);
      return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'long'
      });
    },

    shiftMonth(delta) {
      const [y, m] = this.selectedMonth.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      this.selectedMonth = getMonthKey(d);
    },

    // Lookups
    getCategory(id) {
      return this.categories.find((c) => c.id === id) || {
        id: 'unknown',
        name: 'Umum',
        icon: 'tag',
        color: '#94A3B8',
        type: 'keluar'
      };
    },

    getWallet(id) {
      return this.wallets.find((w) => w.id === id) || {
        id: 'unknown',
        name: 'Dompet',
        icon: 'wallet',
        color: '#38BDF8',
        initialBalance: 0
      };
    },

    getWalletBalance(walletId) {
      const wallet = this.wallets.find((w) => w.id === walletId);
      let balance = wallet ? Number(wallet.initialBalance) || 0 : 0;
      for (const tx of this.transactions) {
        const amt = Number(tx.amount) || 0;
        if (tx.type === 'masuk' && tx.walletId === walletId) balance += amt;
        if (tx.type === 'keluar' && tx.walletId === walletId) balance -= amt;
        if (tx.type === 'transfer') {
          if (tx.walletId === walletId) balance -= amt;
          if (tx.toWalletId === walletId) balance += amt;
        }
      }
      return balance;
    },

    get totalBalance() {
      return this.wallets.reduce((sum, w) => sum + this.getWalletBalance(w.id), 0);
    },

    get monthlyTransactions() {
      return this.transactions
        .filter((t) => (t.date || '').startsWith(this.selectedMonth))
        .sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
    },

    get monthIncome() {
      return this.monthlyTransactions
        .filter((t) => t.type === 'masuk')
        .reduce((s, t) => s + Number(t.amount || 0), 0);
    },

    get monthExpense() {
      return this.monthlyTransactions
        .filter((t) => t.type === 'keluar')
        .reduce((s, t) => s + Number(t.amount || 0), 0);
    },

    get monthNet() {
      return this.monthIncome - this.monthExpense;
    },

    get isCustomMonthlyBudget() {
      return Number(this.monthlyBudgets[this.selectedMonth]) > 0;
    },

    get activeMonthlyBudget() {
      const custom = Number(this.monthlyBudgets[this.selectedMonth]) || 0;
      return custom > 0 ? custom : (Number(this.settings.monthlyBudget) || 0);
    },

    get budgetPercent() {
      const b = this.activeMonthlyBudget;
      if (b <= 0) return 0;
      return Math.min(100, Math.round((this.monthExpense / b) * 100));
    },

    get monthlyBudgetRemaining() {
      return this.activeMonthlyBudget - this.monthExpense;
    },

    get categoryBudgetItems() {
      const expenseCats = this.categories.filter((c) => c.type === 'keluar');
      const spentByCat = {};
      for (const tx of this.monthlyTransactions) {
        if (tx.type === 'keluar') {
          spentByCat[tx.categoryId] = (spentByCat[tx.categoryId] || 0) + Number(tx.amount || 0);
        }
      }

      const recurringByCat = {};
      for (const r of this.recurringPlanForMonth) {
        recurringByCat[r.categoryId] = (recurringByCat[r.categoryId] || 0) + Number(r.amount || 0);
      }

      return expenseCats
        .map((cat) => {
          const manualBudget = Number(this.categoryBudgets[cat.id]) || 0;
          const recurringTotal = recurringByCat[cat.id] || 0;
          const budget = Math.max(manualBudget, recurringTotal);
          const isAutoFromRecurring = manualBudget === 0 && recurringTotal > 0;
          const spent = spentByCat[cat.id] || 0;
          const hasBudget = budget > 0;
          const rawPercent = hasBudget ? Math.round((spent / budget) * 100) : 0;
          const percent = Math.min(100, rawPercent);
          const remaining = budget - spent;
          return {
            id: cat.id,
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
            budget,
            manualBudget,
            recurringTotal,
            isAutoFromRecurring,
            spent,
            remaining,
            rawPercent,
            percent,
            hasBudget,
            isOver: hasBudget && spent > budget,
            isWarning: hasBudget && rawPercent >= 70 && spent <= budget
          };
        })
        .sort((a, b) => {
          if (a.hasBudget !== b.hasBudget) return a.hasBudget ? -1 : 1;
          if (a.hasBudget && b.hasBudget) return b.rawPercent - a.rawPercent;
          return b.spent - a.spent;
        });
    },

    get totalAllocatedCategoryBudget() {
      return this.categoryBudgetItems.reduce((sum, item) => sum + item.budget, 0);
    },

    get activeBudgetCount() {
      return this.categoryBudgetItems.filter((item) => item.hasBudget).length;
    },

    get overBudgetCount() {
      return this.categoryBudgetItems.filter((item) => item.isOver).length;
    },

    get recentTransactions() {
      return this.monthlyTransactions.slice(0, 6);
    },

    get filteredHistoryGroups() {
      const q = this.searchQuery.trim().toLowerCase();
      const filtered = this.monthlyTransactions.filter((t) => {
        if (this.filterType !== 'all' && t.type !== this.filterType) return false;
        if (this.filterWallet !== 'all') {
          if (t.walletId !== this.filterWallet && t.toWalletId !== this.filterWallet) return false;
        }
        if (q) {
          const catName = this.getCategory(t.categoryId).name.toLowerCase();
          const walletName = this.getWallet(t.walletId).name.toLowerCase();
          const note = (t.note || '').toLowerCase();
          if (!catName.includes(q) && !walletName.includes(q) && !note.includes(q)) return false;
        }
        return true;
      });

      const groups = {};
      for (const tx of filtered) {
        if (!groups[tx.date]) groups[tx.date] = [];
        groups[tx.date].push(tx);
      }

      return Object.keys(groups)
        .sort((a, b) => b.localeCompare(a))
        .map((date) => ({
          date,
          label: this.formatDateGroup(date),
          items: groups[date]
        }));
    },

    get availableCategoriesForForm() {
      return this.categories.filter((c) => c.type === this.form.type);
    },

    get categorySummary() {
      const type = this.reportTab;
      const relevant = this.monthlyTransactions.filter((t) => t.type === type);
      const total = relevant.reduce((s, t) => s + Number(t.amount || 0), 0);
      const map = {};

      for (const tx of relevant) {
        const key = tx.categoryId || 'unknown';
        if (!map[key]) {
          const cat = this.getCategory(key);
          map[key] = {
            id: key,
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
            amount: 0,
            count: 0
          };
        }
        map[key].amount += Number(tx.amount || 0);
        map[key].count += 1;
      }

      return Object.values(map)
        .sort((a, b) => b.amount - a.amount)
        .map((item) => ({
          ...item,
          percent: total > 0 ? Math.round((item.amount / total) * 100) : 0
        }));
    },

    // Charts
    renderCharts() {
      if (!window.Chart) return;
      this.renderKategoriChart();
      this.renderTrenChart();
    },

    renderKategoriChart() {
      const canvas = document.getElementById('kategoriChart');
      if (!canvas) return;
      const summary = this.categorySummary;

      if (kategoriChartInstance) {
        kategoriChartInstance.destroy();
        kategoriChartInstance = null;
      }

      if (!summary.length) return;

      kategoriChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: summary.map((s) => s.name),
          datasets: [{
            data: summary.map((s) => s.amount),
            backgroundColor: summary.map((s) => s.color),
            borderWidth: 2,
            borderColor: '#FFFFFF',
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1B3654',
              padding: 10,
              cornerRadius: 10,
              callbacks: {
                label: (ctx) => ` ${ctx.label}: ${this.formatRupiah(ctx.raw)}`
              }
            }
          }
        }
      });
    },

    renderTrenChart() {
      const canvas = document.getElementById('trenChart');
      if (!canvas) return;

      if (trenChartInstance) {
        trenChartInstance.destroy();
        trenChartInstance = null;
      }

      const [baseY, baseM] = this.selectedMonth.split('-').map(Number);
      const labels = [];
      const incomes = [];
      const expenses = [];

      for (let i = 5; i >= 0; i--) {
        const d = new Date(baseY, baseM - 1 - i, 1);
        const key = getMonthKey(d);
        labels.push(d.toLocaleDateString('id-ID', { month: 'short' }));

        const list = this.transactions.filter((t) => (t.date || '').startsWith(key));
        incomes.push(list.filter((t) => t.type === 'masuk').reduce((s, t) => s + Number(t.amount || 0), 0));
        expenses.push(list.filter((t) => t.type === 'keluar').reduce((s, t) => s + Number(t.amount || 0), 0));
      }

      trenChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Masuk',
              data: incomes,
              backgroundColor: '#5CC9A7',
              borderRadius: 6,
              maxBarThickness: 18
            },
            {
              label: 'Keluar',
              data: expenses,
              backgroundColor: '#67B8E8',
              borderRadius: 6,
              maxBarThickness: 18
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                usePointStyle: true,
                boxWidth: 8,
                color: '#4E6B8A',
                font: { family: 'Plus Jakarta Sans', size: 11, weight: '600' }
              }
            },
            tooltip: {
              backgroundColor: '#1B3654',
              padding: 10,
              cornerRadius: 10,
              callbacks: {
                label: (ctx) => ` ${ctx.dataset.label}: ${this.formatRupiah(ctx.raw)}`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#647F9C', font: { family: 'Plus Jakarta Sans', size: 11 } }
            },
            y: {
              beginAtZero: true,
              grid: { color: 'rgba(186, 222, 247, 0.35)' },
              ticks: {
                color: '#647F9C',
                font: { family: 'Plus Jakarta Sans', size: 10 },
                callback: (v) => this.formatCompact(v)
              }
            }
          }
        }
      });
    },

    // Transaction Modal Actions
    openNewTxSheet(defaultType = 'keluar') {
      this.editingTxId = null;
      const firstCat = this.categories.find((c) => c.type === defaultType);
      this.form = {
        type: defaultType,
        amount: '',
        date: toISODate(new Date()),
        categoryId: firstCat ? firstCat.id : '',
        walletId: this.wallets[0]?.id || '',
        toWalletId: this.wallets[1]?.id || this.wallets[0]?.id || '',
        note: ''
      };
      this.txSheetOpen = true;
      this.refreshIcons();
    },

    openEditTxSheet(tx) {
      this.editingTxId = tx.id;
      this.form = {
        type: tx.type,
        amount: String(tx.amount),
        date: tx.date,
        categoryId: tx.categoryId || '',
        walletId: tx.walletId || this.wallets[0]?.id || '',
        toWalletId: tx.toWalletId || this.wallets[1]?.id || '',
        note: tx.note || ''
      };
      this.txSheetOpen = true;
      this.refreshIcons();
    },

    setFormType(type) {
      this.form.type = type;
      if (type !== 'transfer') {
        const match = this.categories.find((c) => c.type === type);
        this.form.categoryId = match ? match.id : '';
      }
      this.refreshIcons();
    },

    saveTransaction() {
      const cleanAmount = Number(String(this.form.amount).replace(/[^\d]/g, ''));
      if (!cleanAmount || cleanAmount <= 0) {
        this.showToast('Masukkan nominal yang valid');
        return;
      }
      if (!this.form.walletId) {
        this.showToast('Pilih dompet terlebih dahulu');
        return;
      }
      if (this.form.type === 'transfer' && this.form.walletId === this.form.toWalletId) {
        this.showToast('Dompet tujuan harus berbeda');
        return;
      }

      const txPayload = {
        id: this.editingTxId || `t-${Date.now()}`,
        type: this.form.type,
        amount: cleanAmount,
        date: this.form.date || toISODate(new Date()),
        categoryId: this.form.type === 'transfer' ? '' : this.form.categoryId,
        walletId: this.form.walletId,
        toWalletId: this.form.type === 'transfer' ? this.form.toWalletId : '',
        note: this.form.note.trim()
      };

      if (this.editingTxId) {
        const idx = this.transactions.findIndex((t) => t.id === this.editingTxId);
        if (idx !== -1) this.transactions[idx] = txPayload;
        this.showToast('Transaksi diperbarui');
      } else {
        this.transactions.unshift(txPayload);
        this.selectedMonth = txPayload.date.slice(0, 7);
        this.showToast('Transaksi tersimpan');
      }

      this.saveToStorage();
      this.txSheetOpen = false;
      this.refreshIcons();
      if (this.tab === 'report') {
        this.$nextTick(() => this.renderCharts());
      }
      this.pushToSheet('saveTx', txPayload);
    },

    deleteTransaction() {
      if (!this.editingTxId) return;
      const deletedId = this.editingTxId;
      this.transactions = this.transactions.filter((t) => t.id !== deletedId);
      this.saveToStorage();
      this.txSheetOpen = false;
      this.showToast('Transaksi dihapus');
      this.refreshIcons();
      if (this.tab === 'report') {
        this.$nextTick(() => this.renderCharts());
      }
      this.pushToSheet('deleteTx', { id: deletedId });
    },

    // Wallet management
    addWallet() {
      const name = this.newWalletName.trim();
      if (!name) return;
      const initialBalance = Number(String(this.newWalletBalance).replace(/[^\d]/g, '')) || 0;
      const wallet = {
        id: `w-${Date.now()}`,
        name,
        initialBalance,
        icon: this.newWalletIcon || 'wallet',
        color: this.newWalletColor || '#38BDF8'
      };
      this.wallets.push(wallet);
      this.newWalletName = '';
      this.newWalletBalance = '';
      this.newWalletIcon = 'landmark';
      this.saveToStorage();
      this.showToast('Dompet ditambahkan');
      this.refreshIcons();
      this.pushToSheet('saveWallet', wallet);
    },

    removeWallet(id) {
      if (this.wallets.length <= 1) {
        this.showToast('Minimal harus ada 1 dompet');
        return;
      }
      this.wallets = this.wallets.filter((w) => w.id !== id);
      this.saveToStorage();
      this.showToast('Dompet dihapus');
      this.refreshIcons();
      this.pushToSheet('deleteWallet', { id });
    },

    // Category management
    addCategory() {
      const name = this.newCatName.trim();
      if (!name) return;
      const cat = {
        id: `c-${Date.now()}`,
        name,
        type: this.newCatType,
        icon: this.newCatType === 'masuk' ? 'plus-circle' : 'tag',
        color: this.newCatColor
      };
      this.categories.push(cat);
      this.newCatName = '';
      this.saveToStorage();
      this.showToast('Kategori ditambahkan');
      this.refreshIcons();
      this.pushToSheet('saveCategory', cat);
    },

    removeCategory(id) {
      this.categories = this.categories.filter((c) => c.id !== id);
      this.saveToStorage();
      this.showToast('Kategori dihapus');
      this.refreshIcons();
      this.pushToSheet('deleteCategory', { id });
    },

    // Budget management
    openMonthlyBudgetSheet() {
      this.budgetEditMode = 'monthly';
      this.editingBudgetCat = null;
      this.budgetInput = String(this.activeMonthlyBudget || 0);
      this.budgetApplyAsDefault = false;
      this.budgetSheetOpen = true;
      this.refreshIcons();
    },

    openCategoryBudgetSheet(cat) {
      this.budgetEditMode = 'category';
      this.editingBudgetCat = cat;
      const current = Number(this.categoryBudgets[cat.id]) || 0;
      this.budgetInput = current > 0 ? String(current) : '';
      this.budgetSheetOpen = true;
      this.refreshIcons();
    },

    saveBudgetSheet() {
      const amount = Number(String(this.budgetInput).replace(/[^\d]/g, '')) || 0;
      if (this.budgetEditMode === 'monthly') {
        if (amount > 0) {
          this.monthlyBudgets = { ...this.monthlyBudgets, [this.selectedMonth]: amount };
        }
        if (this.budgetApplyAsDefault) {
          this.settings.monthlyBudget = amount;
        }
        this.budgetSheetOpen = false;
        this.saveSettings();
        this.showToast(`Target ${this.formatMonthLabel(this.selectedMonth)} disimpan`);
        this.refreshIcons();
        return;
      }

      if (!this.editingBudgetCat) return;
      const catId = this.editingBudgetCat.id;
      if (amount > 0) {
        this.categoryBudgets = { ...this.categoryBudgets, [catId]: amount };
        this.showToast(`Anggaran ${this.editingBudgetCat.name} disimpan`);
      } else {
        const next = { ...this.categoryBudgets };
        delete next[catId];
        this.categoryBudgets = next;
        this.showToast(`Batas ${this.editingBudgetCat.name} dihapus`);
      }
      this.budgetSheetOpen = false;
      this.saveToStorage();
      this.refreshIcons();
    },

    clearMonthlyBudgetOverride() {
      const next = { ...this.monthlyBudgets };
      delete next[this.selectedMonth];
      this.monthlyBudgets = next;
      this.budgetSheetOpen = false;
      this.saveSettings();
      this.showToast(`Kembali ke target default untuk ${this.formatMonthLabel(this.selectedMonth)}`);
      this.refreshIcons();
    },

    clearCategoryBudget(catId) {
      const next = { ...this.categoryBudgets };
      delete next[catId];
      this.categoryBudgets = next;
      this.budgetSheetOpen = false;
      this.saveToStorage();
      this.showToast('Batas anggaran kategori dihapus');
      this.refreshIcons();
    },

    // ==================== PENGELUARAN RUTIN BULANAN ====================
    getDueDateForMonth(dueDay, monthKey) {
      const [y, m] = monthKey.split('-').map(Number);
      const maxDay = new Date(y, m, 0).getDate();
      const clampedDay = Math.min(Math.max(1, Number(dueDay) || 1), maxDay);
      return `${y}-${pad2(m)}-${pad2(clampedDay)}`;
    },

    getRecurringTxId(recId, monthKey) {
      return `rec-${recId}-${monthKey}`;
    },

    isRecurringPaidInMonth(recId, monthKey) {
      const txId = this.getRecurringTxId(recId, monthKey);
      return this.transactions.some((t) => t.id === txId);
    },

    get recurringPlanForMonth() {
      const today = new Date();
      const currentMonthKey = getMonthKey(today);
      const todayDay = today.getDate();

      return this.recurring
        .filter((r) => r.active !== false)
        .slice()
        .sort((a, b) => (Number(a.dueDay) || 1) - (Number(b.dueDay) || 1))
        .map((item) => {
          const dueDate = this.getDueDateForMonth(item.dueDay, this.selectedMonth);
          const actualDay = Number(dueDate.split('-')[2]);
          const isPaid = this.isRecurringPaidInMonth(item.id, this.selectedMonth);
          const isPastMonth = this.selectedMonth < currentMonthKey;
          const isDueOrPast = isPastMonth || (this.selectedMonth === currentMonthKey && actualDay <= todayDay);
          return {
            ...item,
            dueDate,
            actualDay,
            isPaid,
            isDueOrPast
          };
        });
    },

    get recurringMonthTotal() {
      return this.recurringPlanForMonth.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    },

    get recurringPaidCount() {
      return this.recurringPlanForMonth.filter((r) => r.isPaid).length;
    },

    get recurringActiveCount() {
      return this.recurring.filter((r) => r.active !== false).length;
    },

    async processAutoRecurring(syncRemote = false) {
      const today = new Date();
      const currentMonthKey = getMonthKey(today);
      const todayDay = today.getDate();
      const createdTxs = [];

      for (const item of this.recurring) {
        if (item.active === false || item.autoPost === false) continue;
        const dueDate = this.getDueDateForMonth(item.dueDay, currentMonthKey);
        const actualDay = Number(dueDate.split('-')[2]);
        if (actualDay > todayDay) continue;

        const txId = this.getRecurringTxId(item.id, currentMonthKey);
        if (this.transactions.some((t) => t.id === txId)) continue;

        const txPayload = {
          id: txId,
          type: 'keluar',
          amount: Number(item.amount) || 0,
          date: dueDate,
          categoryId: item.categoryId || this.expenseCategories[0]?.id || '',
          walletId: item.walletId || this.wallets[0]?.id || '',
          toWalletId: '',
          note: `${item.name} (Rutin tgl ${item.dueDay})`
        };
        this.transactions.unshift(txPayload);
        createdTxs.push(txPayload);
      }

      if (createdTxs.length > 0) {
        this.saveToStorage();
        this.refreshIcons();
        if (this.tab === 'report') {
          this.$nextTick(() => this.renderCharts());
        }
        this.showToast(`${createdTxs.length} pengeluaran rutin otomatis dicatat`);
        if (syncRemote && this.isConnected) {
          for (const tx of createdTxs) {
            await this.pushToSheet('saveTx', tx);
          }
        }
      }
    },

    recordRecurringNow(item, monthKey = this.selectedMonth) {
      const txId = this.getRecurringTxId(item.id, monthKey);
      if (this.transactions.some((t) => t.id === txId)) {
        this.showToast('Sudah tercatat di bulan ini');
        return;
      }
      const dueDate = this.getDueDateForMonth(item.dueDay, monthKey);
      const txPayload = {
        id: txId,
        type: 'keluar',
        amount: Number(item.amount) || 0,
        date: dueDate,
        categoryId: item.categoryId || this.expenseCategories[0]?.id || '',
        walletId: item.walletId || this.wallets[0]?.id || '',
        toWalletId: '',
        note: `${item.name} (Rutin tgl ${item.dueDay})`
      };
      this.transactions.unshift(txPayload);
      this.saveToStorage();
      this.showToast(`${item.name} dicatat!`);
      this.refreshIcons();
      if (this.tab === 'report') {
        this.$nextTick(() => this.renderCharts());
      }
      this.pushToSheet('saveTx', txPayload);
    },

    get expenseCategories() {
      return this.categories.filter((c) => c.type === 'keluar');
    },

    openRecurringModal() {
      this.resetRecurringForm();
      this.recurringModalOpen = true;
      this.refreshIcons();
    },

    resetRecurringForm() {
      this.editingRecurringId = null;
      this.recurringForm = {
        name: '',
        amount: '',
        categoryId: this.expenseCategories[0]?.id || 'c-tagihan',
        walletId: this.wallets[0]?.id || '',
        dueDay: 1,
        autoPost: true,
        active: true
      };
    },

    editRecurring(item) {
      this.editingRecurringId = item.id;
      this.recurringForm = {
        name: item.name || '',
        amount: String(item.amount || ''),
        categoryId: item.categoryId || this.expenseCategories[0]?.id || '',
        walletId: item.walletId || this.wallets[0]?.id || '',
        dueDay: Number(item.dueDay) || 1,
        autoPost: item.autoPost !== false,
        active: item.active !== false
      };
      this.refreshIcons();
    },

    saveRecurring() {
      const name = this.recurringForm.name.trim();
      const amount = Number(String(this.recurringForm.amount).replace(/[^\d]/g, ''));
      const dueDay = Math.min(31, Math.max(1, Number(this.recurringForm.dueDay) || 1));

      if (!name) {
        this.showToast('Masukkan nama pengeluaran rutin');
        return;
      }
      if (!amount || amount <= 0) {
        this.showToast('Masukkan nominal yang valid');
        return;
      }
      if (!this.recurringForm.walletId) {
        this.showToast('Pilih dompet penarikan');
        return;
      }

      const payload = {
        id: this.editingRecurringId || `r-${Date.now()}`,
        name,
        amount,
        categoryId: this.recurringForm.categoryId || this.expenseCategories[0]?.id || '',
        walletId: this.recurringForm.walletId,
        dueDay,
        autoPost: Boolean(this.recurringForm.autoPost),
        active: Boolean(this.recurringForm.active)
      };

      if (this.editingRecurringId) {
        const idx = this.recurring.findIndex((r) => r.id === this.editingRecurringId);
        if (idx !== -1) this.recurring[idx] = payload;
        this.showToast('Rencana rutin diperbarui');
      } else {
        this.recurring.push(payload);
        this.showToast('Rencana rutin ditambahkan');
      }

      this.saveToStorage();
      this.pushToSheet('saveRecurring', payload);
      this.resetRecurringForm();
      this.processAutoRecurring(true);
      this.refreshIcons();
    },

    toggleRecurringActive(item) {
      const idx = this.recurring.findIndex((r) => r.id === item.id);
      if (idx === -1) return;
      const updated = { ...this.recurring[idx], active: this.recurring[idx].active === false };
      this.recurring[idx] = updated;
      this.saveToStorage();
      this.pushToSheet('saveRecurring', updated);
      this.showToast(updated.active ? `${updated.name} diaktifkan` : `${updated.name} dijeda`);
      this.refreshIcons();
    },

    deleteRecurring(id) {
      this.recurring = this.recurring.filter((r) => r.id !== id);
      if (this.editingRecurringId === id) this.resetRecurringForm();
      this.saveToStorage();
      this.pushToSheet('deleteRecurring', { id });
      this.showToast('Rencana rutin dihapus');
      this.refreshIcons();
    },

    // Settings
    saveSettings() {
      this.settings.monthlyBudget = Number(String(this.settings.monthlyBudget).replace(/[^\d]/g, '')) || 0;
      this.saveToStorage();
      this.showToast('Pengaturan disimpan');
      this.pushToSheet('saveSettings', {
        appName: this.settings.appName,
        greetingName: this.settings.greetingName,
        monthlyBudget: this.settings.monthlyBudget,
        monthlyBudgets: this.monthlyBudgets
      });
    },

    exportCSV() {
      const headers = ['ID', 'Tanggal', 'Jenis', 'Nominal', 'Kategori', 'Dompet', 'Dompet Tujuan', 'Catatan'];
      const rows = this.transactions.map((t) => [
        t.id,
        t.date,
        t.type,
        t.amount,
        t.type === 'transfer' ? 'Transfer' : this.getCategory(t.categoryId).name,
        this.getWallet(t.walletId).name,
        t.toWalletId ? this.getWallet(t.toWalletId).name : '',
        `"${(t.note || '').replace(/"/g, '""')}"`
      ]);
      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `langitkas-${toISODate(new Date())}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      this.showToast('File CSV berhasil diunduh');
    },

    resetDemoData() {
      this.wallets = structuredClone(DEFAULT_WALLETS);
      this.categories = structuredClone(DEFAULT_CATEGORIES);
      this.categoryBudgets = { ...DEFAULT_CATEGORY_BUDGETS };
      this.transactions = generateDemoTransactions();
      this.recurring = structuredClone(DEFAULT_RECURRING);
      this.selectedMonth = getMonthKey(new Date());
      this.saveToStorage();
      this.processAutoRecurring(false);
      this.showToast('Data demo direset');
      this.refreshIcons();
      if (this.tab === 'report') {
        this.$nextTick(() => this.renderCharts());
      }
    }
  };
}
