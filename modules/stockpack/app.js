    (function () {
      'use strict';

      const STORAGE_KEY = 'stokpack_inventory_v1';

      const DEFAULT_DATA = {
        products: [
          { id: 'prd-1', code: 'BRG-001', name: 'Ikan Layang', size: '100-150 g', unit: 'MC', stdKg: 10, notes: 'Pelagis kecil standar packing 10 kg' },
          { id: 'prd-2', code: 'BRG-002', name: 'Cakalang', size: '1-2 kg', unit: 'MC', stdKg: 20, notes: 'Whole round beku 20 kg' },
          { id: 'prd-3', code: 'BRG-003', name: 'Tongkol', size: 'Up', unit: 'MC', stdKg: 10, notes: 'Hasil tangkapan armada' },
          { id: 'prd-4', code: 'BRG-004', name: 'Tenggiri', size: '2-3 kg', unit: 'MC', stdKg: 15, notes: 'Grade A / lokal' },
          { id: 'prd-5', code: 'BRG-005', name: 'Cumi-cumi', size: 'M / Grade A', unit: 'MC', stdKg: 10, notes: 'Packingan ekspor' },
          { id: 'prd-6', code: 'BRG-001', name: 'Ikan Layang', size: '150 Up', unit: 'MC', stdKg: 10, notes: 'Ukuran besar / grade A' }
        ],
        owners: [
          { id: 'own-1', code: 'PML-001', name: 'Milik Perusahaan', phone: '-', desc: 'Stok hasil produksi & pembelian internal', color: '#0284c7' },
          { id: 'own-2', code: 'PML-002', name: 'Koperasi', phone: '-', desc: 'Titipan stok dari anggota koperasi', color: '#059669' },
          { id: 'own-3', code: 'PML-003', name: 'Mitra / Titipan', phone: '-', desc: 'Jasa simpan cold storage pihak ketiga', color: '#d97706' },
          { id: 'own-4', code: 'PML-004', name: 'Armada Kapal', phone: '-', desc: 'Hasil tangkapan kapal / bagi hasil', color: '#7c3aed' }
        ],
        packings: [
          { id: 'pk-1', date: '2026-12-18', lot: 'LOT-2612-001', ownerId: 'own-1', product: 'Ikan Layang', size: '100-150 g', cartons: 120, kgPerCarton: 10, totalKg: 1200, location: 'CS-1 / Rak A1', notes: 'Produksi shift pagi, suhu -18°C' },
          { id: 'pk-2', date: '2026-12-19', lot: 'LOT-2612-002', ownerId: 'own-2', product: 'Cakalang', size: '1-2 kg', cartons: 85, kgPerCarton: 20, totalKg: 1700, location: 'CS-1 / Rak B2', notes: 'Setoran Koperasi Mina' },
          { id: 'pk-3', date: '2026-12-20', lot: 'LOT-2612-003', ownerId: 'own-4', product: 'Tongkol', size: 'Up', cartons: 95, kgPerCarton: 10, totalKg: 950, location: 'CS-2 / Rak C1', notes: 'Bongkaran Kapal 02' },
          { id: 'pk-4', date: '2026-12-22', lot: 'LOT-2612-004', ownerId: 'own-3', product: 'Tenggiri', size: '2-3 kg', cartons: 40, kgPerCarton: 15, totalKg: 600, location: 'CS-2 / Rak A3', notes: 'Titipan CV Samudra' },
          { id: 'pk-5', date: '2026-12-24', lot: 'LOT-2612-005', ownerId: 'own-1', product: 'Cumi-cumi', size: 'M / Grade A', cartons: 60, kgPerCarton: 10, totalKg: 600, location: 'CS-1 / Rak D1', notes: 'Packingan ekspor' },
          { id: 'pk-6', date: '2026-12-26', lot: 'LOT-2612-006', ownerId: 'own-2', product: 'Ikan Layang', size: '150 Up', cartons: 70, kgPerCarton: 10, totalKg: 700, location: 'CS-1 / Rak A2', notes: 'Batch segar minggu ke-4' }
        ],
        outbounds: [
          { id: 'out-1', date: '2026-12-21', docNo: 'SJ-2612-01', ownerId: 'own-1', productCode: 'BRG-001', product: 'Ikan Layang', size: '100-150 g', cartons: 45, kgPerCarton: 10, kg: 450, destination: 'Gudang Makassar', notes: 'Pengiriman truk box 01' },
          { id: 'out-2', date: '2026-12-23', docNo: 'SJ-2612-02', ownerId: 'own-2', productCode: 'BRG-002', product: 'Cakalang', size: '1-2 kg', cartons: 30, kgPerCarton: 20, kg: 600, destination: 'PT. Bahari Sejahtera', notes: 'Pengambilan bertahap' },
          { id: 'out-3', date: '2026-12-25', docNo: 'SJ-2612-03', ownerId: 'own-4', productCode: 'BRG-003', product: 'Tongkol', size: 'Up', cartons: 25, kgPerCarton: 10, kg: 250, destination: 'Pasar Grosir Maros', notes: 'Ambil pagi' }
        ]
      };

      const PAGE_META = {
        dashboard: { title: 'Ringkasan Stok', sub: 'Pantau hasil packingan, pengeluaran, rekapitulasi, dan pembagian per pemilik.' },
        packing: { title: 'Stok Hasil Packingan', sub: 'Catat barang masuk hasil packingan beserta kode barang, size, jumlah karton, berat bersih, dan pemilik.' },
        keluar: { title: 'Stok Keluar', sub: 'Catat pengeluaran barang per kode, nama barang & size sama seperti stok masuk.' },
        rekap: { title: 'Hasil Rekap', sub: 'Ringkasan masuk, keluar, dan sisa stok dengan filter tanggal, pemilik, ekspor CSV, dan cetak F4.' },
        pemilik: { title: 'Stok per Pemilik', sub: 'Pantau distribusi, perbandingan masuk-keluar, dan rincian stok aktif untuk setiap pemilik.' },
        master: { title: 'Master Data Barang & Pemilik', sub: 'Kelola standar data barang/ikan serta data pemilik stok.' }
      };

      let state = loadState();
      let activeTab = 'dashboard';
      let activeMasterTab = 'barang';
      let selectedOwnerCardId = 'all';
      let pendingConfirmAction = null;

      let ownerDoughnutChart = null;
      let productBarChart = null;
      let ownerCompareChart = null;

      // ---------- Utility ----------
      const numFmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
      function fmtKg(val) {
        const n = Number(val) || 0;
        const rounded = Math.round(n * 10) / 10;
        return numFmt.format((Object.is(rounded, -0) || Math.abs(rounded) < 0.05) ? 0 : rounded);
      }
      function fmtInt(val) {
        return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(val) || 0);
      }
      // Evaluator rumus ala Excel (aman tanpa eval): mendukung =7+7+8+9+4, +, -, *, /, (, ), koma desimal
      function evalMathFormula(raw) {
        if (typeof raw !== 'string') return null;
        let s = raw.trim();
        if (!s) return null;
        const hasLeadingEq = s.startsWith('=');
        if (hasLeadingEq) s = s.slice(1).trim();
        // Abaikan jika hanya angka biasa tanpa operator & tanpa awalan '='
        if (!hasLeadingEq && !/[+\-*/×÷x()]/.test(s.replace(/^-/, ''))) return null;
        s = s.replace(/\s+/g, '')
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/(\d)[xX](?=\d|\()/g, '$1*')
          .replace(/,/g, '.');
        if (!s || /[^0-9.+\-*/()]/.test(s)) return null;
        let i = 0;
        function parseExpr() {
          let val = parseTerm();
          while (i < s.length && (s[i] === '+' || s[i] === '-')) {
            const op = s[i++];
            const right = parseTerm();
            val = op === '+' ? val + right : val - right;
          }
          return val;
        }
        function parseTerm() {
          let val = parseFactor();
          while (i < s.length && (s[i] === '*' || s[i] === '/')) {
            const op = s[i++];
            const right = parseFactor();
            if (op === '/') {
              if (right === 0) throw new Error('div0');
              val = val / right;
            } else {
              val = val * right;
            }
          }
          return val;
        }
        function parseFactor() {
          if (i < s.length && (s[i] === '+' || s[i] === '-')) {
            const op = s[i++];
            const f = parseFactor();
            return op === '-' ? -f : f;
          }
          if (s[i] === '(') {
            i++;
            const val = parseExpr();
            if (s[i] !== ')') throw new Error('paren');
            i++;
            return val;
          }
          const start = i;
          let dotCount = 0;
          while (i < s.length && (/[0-9]/.test(s[i]) || (s[i] === '.' && ++dotCount <= 1))) i++;
          if (start === i) throw new Error('num');
          return parseFloat(s.slice(start, i));
        }
        try {
          const result = parseExpr();
          if (i !== s.length || !Number.isFinite(result)) return null;
          const rounded = Math.round(result * 10000) / 10000;
          return Object.is(rounded, -0) ? 0 : rounded;
        } catch (err) {
          return null;
        }
      }
      function applyFormulaToInput(el) {
        if (!el || !el.matches('input[data-formula="1"]')) return false;
        const val = evalMathFormula(el.value);
        if (val === null) return false;
        el.value = String(val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      }
      function todayISO() {
        const d = new Date();
        const off = d.getTimezoneOffset();
        const local = new Date(d.getTime() - off * 60000);
        return local.toISOString().slice(0, 10);
      }
      function fmtDate(iso) {
        if (!iso) return '-';
        const parts = iso.split('-');
        if (parts.length !== 3) return iso;
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      function getAuditActor() {
        return (typeof fbUser !== 'undefined' && fbUser && fbUser.email) ? fbUser.email : 'Lokal';
      }
      function fmtAuditTime(isoTs) {
        if (!isoTs) return '';
        const d = new Date(isoTs);
        if (Number.isNaN(d.getTime())) return '';
        const pad = n => String(n).padStart(2, '0');
        return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      }
      function renderAuditHint(item) {
        if (!item) return '';
        const isEdited = !!(item.updatedAt && item.updatedAt !== item.createdAt);
        const actor = isEdited ? (item.updatedBy || item.createdBy) : (item.createdBy || item.updatedBy);
        const ts = isEdited ? item.updatedAt : (item.createdAt || item.updatedAt);
        if (!actor && !ts) return '';
        const shortActor = actor ? String(actor).split('@')[0] : '';
        const label = isEdited ? 'Diedit' : 'Input';
        const timeStr = fmtAuditTime(ts);
        const fullTitle = `${label} oleh ${actor || '-'}${timeStr ? ' pada ' + timeStr : ''}`;
        return `<div class="text-[10px] text-slate-400 mt-0.5 truncate max-w-[200px]" title="${esc(fullTitle)}">${esc(label)}: ${esc(shortActor)}${timeStr ? ' • ' + timeStr : ''}</div>`;
      }
      function getStockAgeDays(dateIso) {
        if (!dateIso) return -1;
        const parts = String(dateIso).split('-').map(n => parseInt(n, 10));
        if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) return -1;
        const entry = new Date(parts[0], parts[1] - 1, parts[2]);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const diff = Math.floor((today - entry) / 86400000);
        return diff < 0 ? 0 : diff;
      }
      function renderFifoBadge(dateIso, remKg) {
        if (!(Number(remKg) > 0.001)) return '';
        const days = getStockAgeDays(dateIso);
        if (days < 0) return '';
        if (days >= 30) {
          return `<span class="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap" title="Stok sudah tersimpan ${days} hari — prioritaskan keluar (FIFO)">FIFO ${days} hr</span>`;
        }
        if (days >= 14) {
          return `<span class="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap" title="Stok sudah tersimpan ${days} hari">${days} hr</span>`;
        }
        return `<span class="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70 whitespace-nowrap" title="Stok baru tersimpan ${days} hari">${days} hr</span>`;
      }
      function esc(str) {
        return String(str ?? '').replace(/[&<>"']/g, s => ({
          '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[s]));
      }
      function uid(prefix) {
        return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
      }

      function cloneDefault() {
        return JSON.parse(JSON.stringify(DEFAULT_DATA));
      }

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return cloneDefault();
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed.owners) || !Array.isArray(parsed.packings) || !Array.isArray(parsed.outbounds)) {
            return cloneDefault();
          }
          parsed.owners = parsed.owners.map((o, idx) => ({
            code: o.code || `PML-${String(idx + 1).padStart(3, '0')}`,
            phone: o.phone || '',
            ...o
          }));
          if (!Array.isArray(parsed.products)) {
            const seen = new Set();
            const derived = [];
            parsed.packings.forEach(p => {
              const name = (p.product || '').trim();
              const key = name.toLowerCase();
              if (name && !seen.has(key)) {
                seen.add(key);
                derived.push({
                  id: uid('prd'),
                  code: `BRG-${String(derived.length + 1).padStart(3, '0')}`,
                  name,
                  size: p.size || '',
                  unit: 'MC',
                  stdKg: Number(p.kgPerCarton) || 0,
                  notes: ''
                });
              }
            });
            parsed.products = derived.length ? derived : JSON.parse(JSON.stringify(DEFAULT_DATA.products));
          }
          // Migrate legacy outbounds that referenced packingId (lot/batch)
          parsed.outbounds = parsed.outbounds.map(o => {
            if (o.ownerId && o.product) return o;
            const pk = parsed.packings.find(p => p.id === o.packingId);
            if (!pk) return o;
            const avgKg = (Number(o.cartons) > 0 && Number(o.kg) > 0)
              ? Math.round((Number(o.kg) / Number(o.cartons)) * 100) / 100
              : (Number(pk.kgPerCarton) || 0);
            return {
              ...o,
              ownerId: o.ownerId || pk.ownerId,
              productCode: o.productCode || pk.productCode || '',
              product: o.product || pk.product,
              size: o.size !== undefined ? o.size : (pk.size || ''),
              kgPerCarton: o.kgPerCarton || avgKg
            };
          });
          return parsed;
        } catch (e) {
          return cloneDefault();
        }
      }

      // ---------- Firebase Auth & Cloud Firestore Sync ----------
      const FIREBASE_CONFIG_KEY = 'stokpack_firebase_config_v1';
      const DEFAULT_FIREBASE_WORKSPACE = 'marindo-utama';
      const DEFAULT_FIREBASE_CONFIG = {
        apiKey: "AIzaSyB--g3Zl2wZ3hu2Vgd1Bi0kPEp5LbAQ3wQ",
        authDomain: "rekap-stok-b5cb9.firebaseapp.com",
        projectId: "rekap-stok-b5cb9",
        storageBucket: "rekap-stok-b5cb9.firebasestorage.app",
        messagingSenderId: "76923706726",
        appId: "1:76923706726:web:618a195fdfd7dff83f7ca7",
        measurementId: "G-WWBSZTL460"
      };
      let fbApp = null;
      let fbAuth = null;
      let fbDb = null;
      let fbUser = null;
      let fbUnsubSnapshot = null;
      let fbUnsubAuth = null;
      let fbPushTimer = null;
      let fbApplyingRemote = false;
      let fbWorkspaceId = DEFAULT_FIREBASE_WORKSPACE;
      let authMode = 'login'; // 'login' | 'register'
      const DEFAULT_REGISTER_SECURITY_CODE = 'Marindo888_';

      function loadFirebaseConfig() {
        try {
          const raw = localStorage.getItem(FIREBASE_CONFIG_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.disabled) {
              return null;
            }
            if (parsed && parsed.config && parsed.config.apiKey && parsed.config.projectId) {
              return parsed;
            }
          }
        } catch (e) {}
        return {
          workspaceId: DEFAULT_FIREBASE_WORKSPACE,
          config: DEFAULT_FIREBASE_CONFIG
        };
      }

      function parseFirebaseConfigInput(rawText) {
        let text = String(rawText || '').trim();
        if (!text) throw new Error('Tempel konfigurasi Firebase terlebih dahulu.');
        const braceStart = text.indexOf('{');
        const braceEnd = text.lastIndexOf('}');
        if (braceStart === -1 || braceEnd === -1 || braceEnd <= braceStart) {
          throw new Error('Format objek konfigurasi tidak ditemukan.');
        }
        const objStr = text.slice(braceStart, braceEnd + 1);
        try {
          return JSON.parse(objStr);
        } catch (_) {
          const normalized = objStr
            .replace(/(^|[^:])\/\/[^\n]*/g, '$1')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/([,{]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
            .replace(/'([^']*)'/g, '"$1"')
            .replace(/,\s*}/g, '}');
          return JSON.parse(normalized);
        }
      }

      function updateCloudUI(statusOverride = '') {
        const dot = document.getElementById('cloudStatusDot');
        const label = document.getElementById('cloudStatusLabel');
        const emailEl = document.getElementById('cloudUserEmail');
        const loginBtn = document.getElementById('openAuthModalBtn');
        const logoutBtn = document.getElementById('logoutCloudBtn');
        const syncRow = document.getElementById('cloudManualSyncRow');
        const noCfgNotice = document.getElementById('authNoConfigNotice');
        const gateDot = document.getElementById('gateStatusDot');
        const gateLabel = document.getElementById('gateStatusLabel');
        const hasCfg = Boolean(fbAuth && fbDb);

        if (noCfgNotice) noCfgNotice.classList.toggle('hidden', hasCfg);

        const pill = document.getElementById('cloudStatusPill');
        if (fbUser && hasCfg) {
          if (pill) {
            pill.className = 'w-full h-9 rounded-xl bg-emerald-400/15 border border-emerald-300/35 px-3 flex items-center justify-center gap-2 text-[11.5px] font-bold text-white transition';
            pill.title = `${fbUser.email || 'Akun Cloud'} · Workspace: ${fbWorkspaceId}`;
          }
          dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0';
          label.textContent = statusOverride || 'Cloud Sync';
          if (gateDot) gateDot.className = 'w-2 h-2 rounded-full bg-emerald-400 shrink-0';
          if (gateLabel) gateLabel.textContent = statusOverride || 'Cloud Sync';
          emailEl.textContent = fbUser.email || 'Akun Cloud';
          emailEl.classList.add('hidden');
          loginBtn.classList.add('hidden');
          logoutBtn.classList.remove('hidden');
          if (syncRow) syncRow.classList.remove('hidden');
        } else if (hasCfg) {
          if (pill) {
            pill.className = 'w-full h-9 rounded-xl bg-amber-400/15 border border-amber-300/30 px-3 flex items-center justify-center gap-2 text-[11.5px] font-bold text-amber-50 transition';
            pill.title = 'Firebase siap digunakan — silakan login';
          }
          dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-300 shrink-0';
          label.textContent = 'Firebase Siap';
          if (gateDot) gateDot.className = 'w-2 h-2 rounded-full bg-amber-300 shrink-0';
          if (gateLabel) gateLabel.textContent = 'Cloud Siap';
          emailEl.textContent = '';
          emailEl.classList.add('hidden');
          loginBtn.classList.remove('hidden');
          logoutBtn.classList.add('hidden');
          if (syncRow) syncRow.classList.add('hidden');
        } else {
          if (pill) {
            pill.className = 'w-full h-9 rounded-xl bg-slate-950/25 border border-white/15 px-3 flex items-center justify-center gap-2 text-[11.5px] font-bold text-sky-100 transition';
            pill.title = 'Mode Lokal';
          }
          dot.className = 'w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0';
          label.textContent = 'Mode Lokal';
          if (gateDot) gateDot.className = 'w-2 h-2 rounded-full bg-slate-300 shrink-0';
          if (gateLabel) gateLabel.textContent = 'Maros';
          emailEl.textContent = '';
          emailEl.classList.add('hidden');
          loginBtn.classList.remove('hidden');
          logoutBtn.classList.add('hidden');
          if (syncRow) syncRow.classList.add('hidden');
        }
      }

      function normalizeLoadedState(parsed) {
        if (!parsed || !Array.isArray(parsed.owners) || !Array.isArray(parsed.packings) || !Array.isArray(parsed.outbounds)) {
          return null;
        }
        parsed.owners = parsed.owners.map((o, idx) => ({
          code: o.code || `PML-${String(idx + 1).padStart(3, '0')}`,
          phone: o.phone || '',
          ...o
        }));
        if (!Array.isArray(parsed.products)) {
          parsed.products = JSON.parse(JSON.stringify(DEFAULT_DATA.products));
        }
        parsed.outbounds = parsed.outbounds.map(o => {
          if (o.ownerId && o.product) return o;
          const pk = parsed.packings.find(p => p.id === o.packingId);
          if (!pk) return o;
          const avgKg = (Number(o.cartons) > 0 && Number(o.kg) > 0)
            ? Math.round((Number(o.kg) / Number(o.cartons)) * 100) / 100
            : (Number(pk.kgPerCarton) || 0);
          return {
            ...o,
            ownerId: o.ownerId || pk.ownerId,
            productCode: o.productCode || pk.productCode || '',
            product: o.product || pk.product,
            size: o.size !== undefined ? o.size : (pk.size || ''),
            kgPerCarton: o.kgPerCarton || avgKg
          };
        });
        return parsed;
      }

      function getWorkspaceDocRef() {
        if (!fbDb) return null;
        const safeWs = String(fbWorkspaceId || 'marindo-utama').trim().replace(/[^a-zA-Z0-9_-]/g, '-') || 'marindo-utama';
        return fbDb.collection('stockpack_workspaces').doc(safeWs);
      }

      let lastCloudStateJson = '';
      async function pushStateToCloud(showSuccessToast = false) {
        if (!fbUser || !fbDb) return;
        const docRef = getWorkspaceDocRef();
        if (!docRef) return;
        try {
          lastCloudStateJson = JSON.stringify({
            owners: state.owners || [],
            products: state.products || [],
            packings: state.packings || [],
            outbounds: state.outbounds || []
          });
          updateCloudUI('Menyinkronkan...');
          await docRef.set({
            products: state.products || [],
            owners: state.owners || [],
            packings: state.packings || [],
            outbounds: state.outbounds || [],
            updatedAt: new Date().toISOString(),
            updatedBy: fbUser.email || fbUser.uid || 'user'
          });
          updateCloudUI('Cloud Sync');
          if (showSuccessToast) showToast('Data berhasil diunggah ke Firebase Cloud.');
        } catch (err) {
          console.error('Firestore push error:', err);
          updateCloudUI('Gagal Sync');
          if (showSuccessToast) showToast('Gagal upload ke Cloud: ' + (err.message || err.code), 'error');
        }
      }

      async function pullStateFromCloud(showSuccessToast = false) {
        if (!fbUser || !fbDb) return;
        const docRef = getWorkspaceDocRef();
        if (!docRef) return;
        try {
          const snap = await docRef.get();
          if (!snap.exists) {
            await pushStateToCloud(false);
            if (showSuccessToast) showToast('Workspace cloud baru dibuat dari data lokal.');
            return;
          }
          const normalized = normalizeLoadedState(snap.data());
          if (normalized) {
            fbApplyingRemote = true;
            state = normalized;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            selectedOwnerCardId = 'all';
            renderAll();
            fbApplyingRemote = false;
            if (showSuccessToast) showToast('Data terbaru berhasil ditarik dari Cloud.');
          }
        } catch (err) {
          console.error('Firestore pull error:', err);
          if (showSuccessToast) showToast('Gagal menarik data Cloud: ' + (err.message || err.code), 'error');
        }
      }

      function stopFirestoreListener() {
        if (typeof fbUnsubSnapshot === 'function') {
          fbUnsubSnapshot();
          fbUnsubSnapshot = null;
        }
      }

      function startFirestoreListener() {
        stopFirestoreListener();
        if (!fbUser || !fbDb) return;
        const docRef = getWorkspaceDocRef();
        if (!docRef) return;

        fbUnsubSnapshot = docRef.onSnapshot(snap => {
          if (snap.metadata && snap.metadata.hasPendingWrites) return;
          if (!snap.exists) {
            pushStateToCloud(false);
            return;
          }
          const normalized = normalizeLoadedState(snap.data());
          if (normalized) {
            const incomingJson = JSON.stringify({
              owners: normalized.owners || [],
              products: normalized.products || [],
              packings: normalized.packings || [],
              outbounds: normalized.outbounds || []
            });
            if (incomingJson === lastCloudStateJson) {
              updateCloudUI('Cloud Sync');
              return;
            }
            lastCloudStateJson = incomingJson;
            fbApplyingRemote = true;
            state = normalized;
            invalidateBalanceCache();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            renderAll();
            fbApplyingRemote = false;
            updateCloudUI('Cloud Sync');
          }
        }, err => {
          console.error('Firestore snapshot error:', err);
          updateCloudUI('Cek Rules/Koneksi');
          showToast('Koneksi Cloud terganggu: ' + (err.message || err.code), 'warning');
        });
      }

      function hideSplashScreen() {
        const splash = document.getElementById('appSplashScreen');
        if (!splash) return;
        splash.classList.add('splash-hidden');
      }

      // ---------- Auto Logout Setelah Tidak Aktif 10 Menit ----------
      const AUTO_LOGOUT_IDLE_MS = 10 * 60 * 1000;
      const LAST_ACTIVITY_KEY = 'stockpack_last_activity_ts';
      let idleCheckInterval = null;
      let lastActivityWriteTs = 0;
      let autoLogoutInProgress = false;
      let idleListenersBound = false;

      function getStoredLastActivity() {
        try {
          const val = parseInt(localStorage.getItem(LAST_ACTIVITY_KEY) || '0', 10);
          return Number.isFinite(val) && val > 0 ? val : 0;
        } catch (_) {
          return 0;
        }
      }

      function recordUserActivity(force = false) {
        if (!fbUser || autoLogoutInProgress) return;
        const now = Date.now();
        if (!force && (now - lastActivityWriteTs) < 1000) return;
        lastActivityWriteTs = now;
        try { localStorage.setItem(LAST_ACTIVITY_KEY, String(now)); } catch (_) {}
      }

      function clearStoredLastActivity() {
        lastActivityWriteTs = 0;
        try { localStorage.removeItem(LAST_ACTIVITY_KEY); } catch (_) {}
      }

      function closeAllAppModals() {
        ['ownerModal', 'productModal', 'authModal', 'firebaseConfigModal', 'dataModal', 'confirmModal', 'printPreviewModal'].forEach(id => {
          if (typeof closeModal === 'function') closeModal(id);
        });
      }

      async function performIdleAutoLogout() {
        if (autoLogoutInProgress) return;
        autoLogoutInProgress = true;
        stopIdleWatcher();
        clearStoredLastActivity();
        closeAllAppModals();
        try {
          if (fbAuth && fbUser) {
            await fbAuth.signOut();
          }
        } catch (err) {
          console.warn('Auto logout error:', err);
        } finally {
          stopFirestoreListener();
          fbUser = null;
          updateCloudUI();
          showLoginGate();
          const errBox = document.getElementById('gateErrorBox');
          if (errBox) {
            errBox.textContent = 'Sesi berakhir otomatis karena tidak ada aktivitas selama 10 menit. Silakan masuk kembali.';
            errBox.classList.remove('hidden');
          }
          showToast('Sesi berakhir (tidak aktif 10 menit). Silakan masuk kembali.', 'info');
          autoLogoutInProgress = false;
        }
      }

      function checkIdleAutoLogout() {
        if (!fbUser || autoLogoutInProgress) return;
        const last = getStoredLastActivity();
        if (last > 0 && (Date.now() - last) >= AUTO_LOGOUT_IDLE_MS) {
          performIdleAutoLogout();
        }
      }

      function bindIdleListenersOnce() {
        if (idleListenersBound) return;
        idleListenersBound = true;
        const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'touchmove', 'scroll', 'click', 'pointerdown'];
        events.forEach(ev => {
          document.addEventListener(ev, () => {
            if (!fbUser || autoLogoutInProgress) return;
            const last = getStoredLastActivity();
            if (last > 0 && (Date.now() - last) >= AUTO_LOGOUT_IDLE_MS) {
              performIdleAutoLogout();
              return;
            }
            recordUserActivity(false);
          }, { passive: true, capture: true });
        });
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) checkIdleAutoLogout();
        });
        window.addEventListener('focus', () => checkIdleAutoLogout());
      }

      function startIdleWatcher() {
        bindIdleListenersOnce();
        recordUserActivity(true);
        if (idleCheckInterval) clearInterval(idleCheckInterval);
        idleCheckInterval = setInterval(checkIdleAutoLogout, 15000);
      }

      function stopIdleWatcher() {
        if (idleCheckInterval) {
          clearInterval(idleCheckInterval);
          idleCheckInterval = null;
        }
      }

      let splashResolved = false;
      function resolveSplash(showGate) {
        if (splashResolved) return;
        splashResolved = true;
        if (showGate) {
          showLoginGate();
        } else {
          hideLoginGate();
        }
        requestAnimationFrame(() => hideSplashScreen());
      }

            // Debounced Lucide icon pass (prevents repeated full-DOM scans on rapid re-renders)
      let _lucideRaf = null;
      function scheduleLucideIcons() {
        if (typeof lucide === 'undefined' || typeof lucide.createIcons !== 'function') return;
        if (_lucideRaf !== null) return;
        _lucideRaf = requestAnimationFrame(() => {
          _lucideRaf = null;
          try { lucide.createIcons(); } catch (e) {}
        });
      }
      function initFirebaseFromSaved() {
        if (typeof firebase === 'undefined') {
          updateCloudUI();
          resolveSplash(false);
          return;
        }
        const saved = loadFirebaseConfig();
        if (!saved) {
          updateCloudUI();
          resolveSplash(true);
          return;
        }
        // Fallback so offline/slow connections never trap the user on the splash screen
        const splashFallback = setTimeout(() => {
          if (!splashResolved) {
            resolveSplash(!fbUser);
          }
        }, 4500);
        fbWorkspaceId = saved.workspaceId || 'marindo-utama';
        try {
          if (firebase.apps && firebase.apps.length > 0) {
            fbApp = firebase.apps[0];
          } else {
            fbApp = firebase.initializeApp(saved.config);
          }
          fbAuth = firebase.auth();
          fbDb = firebase.firestore();
          if (typeof fbUnsubAuth === 'function') {
            fbUnsubAuth();
            fbUnsubAuth = null;
          }
          fbUnsubAuth = fbAuth.onAuthStateChanged(user => {
            clearTimeout(splashFallback);
            if (user) {
              const prevLast = getStoredLastActivity();
              if (prevLast > 0 && (Date.now() - prevLast) >= AUTO_LOGOUT_IDLE_MS) {
                fbUser = user;
                resolveSplash(true);
                performIdleAutoLogout();
                return;
              }
              fbUser = user;
              updateCloudUI();
              startIdleWatcher();
              startFirestoreListener();
              closeModal('authModal');
              hideLoginGate();
              resolveSplash(false);
            } else {
              fbUser = null;
              stopIdleWatcher();
              clearStoredLastActivity();
              updateCloudUI();
              stopFirestoreListener();
              if (!pendingPortalSpAuth && window.self !== window.top) {
                try {
                  const pp = window.parent && window.parent.__MJM_PORTAL_AUTH_PAYLOAD__;
                  if (pp && (pp.email || pp.invEmail) && pp.password) {
                    pendingPortalSpAuth = { email: pp.email || pp.invEmail, password: pp.password };
                  }
                } catch (e) {}
              }
              if (pendingPortalSpAuth && !window.__MJM_SP_AUTO_TRIED__) {
                window.__MJM_SP_AUTO_TRIED__ = true;
                tryApplyPortalSpAuth(pendingPortalSpAuth);
              } else if (window.self !== window.top) {
                try {
                  const targetOrigin = (window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
                  window.parent.postMessage({ type: 'MJM_PORTAL_AUTH_REQUEST' }, targetOrigin);
                } catch (e) {}
              }
              showLoginGate();
              resolveSplash(true);
            }
          });
        } catch (err) {
          clearTimeout(splashFallback);
          console.error('Firebase init error:', err);
          fbApp = null; fbAuth = null; fbDb = null;
          updateCloudUI();
          resolveSplash(true);
          showToast('Konfigurasi Firebase tidak valid.', 'error');
        }
      }

      let gateMode = 'login';

      function showLoginGate() {
        try {
          if (window.self !== window.top && window.MJMBridge && window.MJMBridge.auth) {
            const sso = window.MJMBridge.auth.getSession();
            if (sso && sso.user) {
              hideLoginGate();
              return;
            }
          }
        } catch (e) {}
        const gate = document.getElementById('loginGate');
        if (!gate) return;
        const errBox = document.getElementById('gateErrorBox');
        if (errBox) errBox.classList.add('hidden');
        gate.classList.remove('gate-hidden');
        document.body.classList.add('login-locked');
        updateCloudUI();
        scheduleLucideIcons();
      }

      function hideLoginGate() {
        const gate = document.getElementById('loginGate');
        if (!gate) return;
        gate.classList.add('gate-hidden');
        document.body.classList.remove('login-locked');
      }

      // Auto-sync Firebase Auth session from Portal unified login (same-origin, in-memory only)
      let pendingPortalSpAuth = null;
      async function tryApplyPortalSpAuth(payload) {
        const data = payload || pendingPortalSpAuth;
        if (!data || !data.email || !data.password) return;
        pendingPortalSpAuth = data;
        if (!fbAuth || fbAuth.currentUser) return;
        try {
          await fbAuth.signInWithEmailAndPassword(data.email, data.password);
          pendingPortalSpAuth = null;
        } catch (err) {
          console.warn('[StockPack] Auto-login Firebase dari portal gagal:', (err && err.code) || err);
        }
      }
      window.addEventListener('message', function (evt) {
        if (!evt || evt.origin !== window.location.origin) return;
        const data = evt.data;
        if (!data || data.type !== 'MJM_PORTAL_AUTH_SYNC') return;
        const email = data.email || data.invEmail || '';
        if (!email || !data.password) return;
        tryApplyPortalSpAuth({ email, password: data.password });
      });
      // Request auth from portal if running inside iframe
      if (window.self !== window.top) {
        try {
          window.parent.postMessage({ type: 'MJM_PORTAL_AUTH_REQUEST' }, window.location.origin);
        } catch (e) {}
      }

      function setGateTab(mode) {
        gateMode = mode;
        const loginBtn = document.getElementById('gateTabLoginBtn');
        const regBtn = document.getElementById('gateTabRegisterBtn');
        const heading = document.getElementById('gateHeading');
        const sub = document.getElementById('gateSubheading');
        const submitSpan = document.querySelector('#gateSubmitBtn span');
        const forgotBtn = document.getElementById('gateForgotBtn');
        const secWrap = document.getElementById('gateSecurityCodeWrap');
        const secInput = document.getElementById('gateSecurityCode');
        const errBox = document.getElementById('gateErrorBox');
        if (errBox) errBox.classList.add('hidden');

        if (mode === 'login') {
          loginBtn.className = 'py-2 rounded-lg bg-white text-sky-700 shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer';
          regBtn.className = 'py-2 rounded-lg text-slate-600 hover:text-slate-900 transition flex items-center justify-center gap-1.5 cursor-pointer';
          heading.textContent = 'StockPack';
          sub.textContent = 'Packingan Dan Rekap';
          submitSpan.textContent = 'Masuk ke Aplikasi';
          forgotBtn.classList.remove('hidden');
          if (secWrap) secWrap.classList.add('hidden');
          if (secInput) { secInput.required = false; secInput.value = ''; }
        } else {
          regBtn.className = 'py-2 rounded-lg bg-white text-sky-700 shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer';
          loginBtn.className = 'py-2 rounded-lg text-slate-600 hover:text-slate-900 transition flex items-center justify-center gap-1.5 cursor-pointer';
          heading.textContent = 'Daftar Akun';
          sub.textContent = 'Buat akun Firebase untuk sinkronisasi cloud';
          submitSpan.textContent = 'Daftar & Masuk';
          forgotBtn.classList.add('hidden');
          if (secWrap) secWrap.classList.remove('hidden');
          if (secInput) secInput.required = true;
        }
        scheduleLucideIcons();
      }

      function setAuthTab(mode) {
        authMode = mode;
        const loginBtn = document.getElementById('authTabLoginBtn');
        const regBtn = document.getElementById('authTabRegisterBtn');
        const submitSpan = document.querySelector('#authSubmitBtn span');
        const forgotBtn = document.getElementById('authForgotBtn');
        const secWrap = document.getElementById('authSecurityCodeWrap');
        const secInput = document.getElementById('authSecurityCode');
        const errBox = document.getElementById('authErrorBox');
        errBox.classList.add('hidden');

        if (mode === 'login') {
          loginBtn.className = 'py-2 rounded-lg bg-white text-sky-800 shadow-sm transition';
          regBtn.className = 'py-2 rounded-lg text-slate-600 hover:text-slate-900 transition';
          submitSpan.textContent = 'Masuk ke Cloud';
          forgotBtn.classList.remove('hidden');
          if (secWrap) secWrap.classList.add('hidden');
          if (secInput) { secInput.required = false; secInput.value = ''; }
        } else {
          regBtn.className = 'py-2 rounded-lg bg-white text-sky-800 shadow-sm transition';
          loginBtn.className = 'py-2 rounded-lg text-slate-600 hover:text-slate-900 transition';
          submitSpan.textContent = 'Daftar Akun Baru';
          forgotBtn.classList.add('hidden');
          if (secWrap) secWrap.classList.remove('hidden');
          if (secInput) secInput.required = true;
        }
        scheduleLucideIcons();
      }

      function mapAuthError(code) {
        const map = {
          'auth/invalid-email': 'Format email tidak valid.',
          'auth/user-not-found': 'Akun dengan email ini belum terdaftar.',
          'auth/wrong-password': 'Password salah.',
          'auth/invalid-credential': 'Email atau password salah.',
          'auth/email-already-in-use': 'Email ini sudah terdaftar. Silakan masuk.',
          'auth/weak-password': 'Password minimal 6 karakter.',
          'auth/too-many-requests': 'Terlalu banyak percobaan. Coba beberapa saat lagi.',
          'auth/network-request-failed': 'Koneksi internet bermasalah.'
        };
        return map[code] || '';
      }

      function openFirebaseConfigModal() {
        const saved = loadFirebaseConfig();
        document.getElementById('fbWorkspaceId').value = saved ? (saved.workspaceId || 'marindo-utama') : 'marindo-utama';
        document.getElementById('fbConfigJson').value = saved && saved.config ? JSON.stringify(saved.config, null, 2) : '';
        document.getElementById('fbConfigError').classList.add('hidden');
        openModal('firebaseConfigModal');
      }

      function saveState() {
        invalidateBalanceCache();
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          if (window.MJMBridge && window.MJMBridge.catalog && typeof window.MJMBridge.catalog.syncFromStockPack === 'function') {
            window.MJMBridge.catalog.syncFromStockPack();
          }
        } catch (e) {
          showToast('Penyimpanan lokal penuh atau tidak tersedia.', 'error');
        }
        if (fbUser && fbDb && !fbApplyingRemote) {
          clearTimeout(fbPushTimer);
          fbPushTimer = setTimeout(() => pushStateToCloud(false), 1500);
        }
      }

      function getOwner(id) {
        return state.owners.find(o => o.id === id) || { id: '', name: 'Tidak Diketahui', color: '#64748b', desc: '' };
      }

      function getProductCode(pk) {
        if (!pk) return '-';
        if (pk.productCode) return pk.productCode;
        const pName = String(pk.product || '').trim().toLowerCase();
        const pSize = String(pk.size || '').trim().toLowerCase();
        const exact = (state.products || []).find(p =>
          String(p.name || '').trim().toLowerCase() === pName &&
          String(p.size || '').trim().toLowerCase() === pSize
        );
        if (exact) return exact.code || '-';
        const byName = (state.products || []).find(p => String(p.name || '').trim().toLowerCase() === pName);
        return byName ? (byName.code || '-') : '-';
      }

      function normKey(s) {
        return String(s ?? '').trim().toLowerCase();
      }
      function normProdName(s) {
        return String(s ?? '')
          .trim()
          .toLowerCase()
          .replace(/\s+/g, ' ')
          .replace(/\s*%\s*/g, '%');
      }
      function normSize(s) {
        return String(s ?? '')
          .trim()
          .toLowerCase()
          .replace(/\s+/g, ' ')
          .replace(/\s*-\s*/g, '-');
      }

      function getOutboundInfo(o) {
        const pk = o && o.packingId ? state.packings.find(p => p.id === o.packingId) : null;
        const ownerId = (o && o.ownerId) || (pk ? pk.ownerId : '');
        const product = (o && o.product) || (pk ? pk.product : 'Data terhapus');
        const size = (o && o.size !== undefined && o.size !== null) ? o.size : (pk ? (pk.size || '') : '');
        const rawCode = (o && o.productCode) || (pk ? getProductCode(pk) : '');
        const productCode = (rawCode && rawCode !== '-') ? rawCode : getProductCode({ product, size });
        return { ownerId, productCode, product, size, owner: getOwner(ownerId) };
      }

      // ---------- Arsip & Filter Stok Aktif ----------
      const ACTIVE_ONLY_STORAGE_KEY = 'stockpack_rekap_active_only';
      function isArchived(rec) {
        return Boolean(rec && rec.archived);
      }
      function isRekapActiveOnly() {
        const el = document.getElementById('rekapActiveOnlyFilter');
        return el ? el.checked : true;
      }
      function loadActiveOnlyPref() {
        const el = document.getElementById('rekapActiveOnlyFilter');
        if (!el) return;
        try {
          const saved = localStorage.getItem(ACTIVE_ONLY_STORAGE_KEY);
          if (saved === 'false') el.checked = false;
          else el.checked = true;
        } catch (e) { el.checked = true; }
      }
      function getArchivedPeriodGroups() {
        const map = {};
        state.packings.filter(isArchived).forEach(p => {
          const label = String(p.archiveLabel || 'Arsip Tanpa Nama').trim();
          if (!map[label]) {
            map[label] = { label, archivedAt: p.archivedAt || '', packings: [], outbounds: [], inKg: 0, outKg: 0, minDate: '', maxDate: '' };
          }
          const g = map[label];
          g.packings.push(p);
          g.inKg = Math.round((g.inKg + (Number(p.totalKg) || 0)) * 100) / 100;
          if (p.date && (!g.minDate || p.date < g.minDate)) g.minDate = p.date;
          if (p.date && (!g.maxDate || p.date > g.maxDate)) g.maxDate = p.date;
          if (p.archivedAt && p.archivedAt > g.archivedAt) g.archivedAt = p.archivedAt;
        });
        state.outbounds.filter(isArchived).forEach(o => {
          const label = String(o.archiveLabel || 'Arsip Tanpa Nama').trim();
          if (!map[label]) {
            map[label] = { label, archivedAt: o.archivedAt || '', packings: [], outbounds: [], inKg: 0, outKg: 0, minDate: '', maxDate: '' };
          }
          const g = map[label];
          g.outbounds.push(o);
          g.outKg = Math.round((g.outKg + (Number(o.kg) || 0)) * 100) / 100;
        });
        return Object.values(map).sort((a, b) => String(b.archivedAt || '').localeCompare(String(a.archivedAt || '')));
      }
      function updateArchiveBadge() {
        const badge = document.getElementById('archivedPeriodBadge');
        if (!badge) return;
        badge.textContent = String(getArchivedPeriodGroups().length);
      }
      function getClosePeriodCandidates() {
        const ownerVal = document.getElementById('closePeriodOwner')?.value || 'all';
        const cutoff = document.getElementById('closePeriodCutoffDate')?.value || '';
        const balMap = computePackingBalances(cutoff || '');
        const eligible = [];
        const carry = [];
        state.packings.filter(p => !isArchived(p)).forEach(p => {
          if (ownerVal !== 'all' && p.ownerId !== ownerVal) return;
          if (cutoff && p.date > cutoff) return;
          const b = balMap[p.id] || { inCartons: 0, inKg: 0, outCartons: 0, outKg: 0, remCartons: 0, remKg: 0 };
          if (b.remKg <= 0.001 && b.remCartons <= 0) {
            eligible.push({ p, b });
          } else {
            carry.push({ p, b });
          }
        });
        return { ownerVal, cutoff, eligible, carry };
      }
      function renderClosePeriodPreview() {
        const { eligible, carry } = getClosePeriodCandidates();
        const elCount = document.getElementById('cpEligibleCount');
        const elKg = document.getElementById('cpEligibleKg');
        const caCount = document.getElementById('cpCarryCount');
        const caKg = document.getElementById('cpCarryKg');
        const btn = document.getElementById('confirmClosePeriodBtn');
        const eligibleKg = Math.round(eligible.reduce((s, x) => s + (Number(x.p.totalKg) || 0), 0) * 100) / 100;
        const carryKg = Math.round(carry.reduce((s, x) => s + x.b.remKg, 0) * 100) / 100;
        if (elCount) elCount.textContent = `${fmtInt(eligible.length)} batch`;
        if (elKg) elKg.textContent = `${fmtKg(eligibleKg)} kg masuk`;
        if (caCount) caCount.textContent = `${fmtInt(carry.length)} batch`;
        if (caKg) caKg.textContent = `${fmtKg(carryKg)} kg sisa`;
        if (btn) btn.disabled = eligible.length === 0;
      }
      function openClosePeriodModal() {
        const ownSel = document.getElementById('closePeriodOwner');
        if (ownSel) {
          ownSel.innerHTML = `<option value="all">Semua Pemilik</option>` +
            state.owners.map(o => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('');
          const curRek = document.getElementById('rekapOwnerFilter')?.value || 'all';
          ownSel.value = (curRek === 'all' || state.owners.some(o => o.id === curRek)) ? curRek : 'all';
        }
        const lblInput = document.getElementById('closePeriodLabel');
        if (lblInput) {
          const nowLbl = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
          lblInput.value = `Periode ${nowLbl}`;
        }
        const cutEl = document.getElementById('closePeriodCutoffDate');
        if (cutEl) cutEl.value = document.getElementById('rekapEndDate')?.value || '';
        renderClosePeriodPreview();
        openModal('closePeriodModal');
        scheduleLucideIcons();
      }
      function executeClosePeriod() {
        const { ownerVal, cutoff, eligible } = getClosePeriodCandidates();
        if (eligible.length === 0) {
          showToast('Tidak ada batch habis (sisa = 0) yang dapat diarsipkan.', 'warning');
          return;
        }
        const autoBackup = document.getElementById('closePeriodAutoBackup')?.checked;
        if (autoBackup && typeof downloadBackupJson === 'function') {
          downloadBackupJson();
        }
        const rawLabel = (document.getElementById('closePeriodLabel')?.value || '').trim();
        const archiveLabel = rawLabel || `Tutup ${fmtDate(todayISO())}`;
        const archivedAt = new Date().toISOString();
        const eligibleIds = new Set(eligible.map(x => x.p.id));

        state.packings.forEach(p => {
          if (eligibleIds.has(p.id)) {
            p.archived = true;
            p.archivedAt = archivedAt;
            p.archiveLabel = archiveLabel;
          }
        });

        const activeKeys = new Set();
        state.packings.filter(p => !isArchived(p)).forEach(p => {
          activeKeys.add(`${p.ownerId}__${normKey(p.product)}__${normKey(p.size)}`);
        });
        state.outbounds.filter(o => !isArchived(o)).forEach(o => {
          if (cutoff && o.date > cutoff) return;
          const info = getOutboundInfo(o);
          if (ownerVal !== 'all' && info.ownerId !== ownerVal) return;
          const key = `${info.ownerId}__${normKey(info.product)}__${normKey(info.size)}`;
          if (!activeKeys.has(key)) {
            o.archived = true;
            o.archivedAt = archivedAt;
            o.archiveLabel = archiveLabel;
          }
        });

        saveState();
        closeModal('closePeriodModal');
        renderAll();
        showToast(`${eligible.length} batch habis diarsipkan ke "${archiveLabel}".`);
      }
      function openArchiveModal() {
        const groups = getArchivedPeriodGroups();
        const body = document.getElementById('archiveModalBody');
        const sub = document.getElementById('archiveModalSubtitle');
        if (sub) sub.textContent = `${groups.length} periode arsip tersimpan tanpa menghapus riwayat data`;
        if (!body) return;
        if (groups.length === 0) {
          body.innerHTML = `
            <div class="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-400">
              <div class="text-sm font-semibold text-slate-600">Belum ada periode yang diarsipkan</div>
              <p class="text-xs mt-1">Gunakan tombol <strong>Tutup Periode</strong> untuk mengarsipkan lot yang sudah terjual habis (sisa = 0).</p>
            </div>
          `;
        } else {
          body.innerHTML = groups.map((g, gi) => {
            const rangeText = g.minDate ? `${fmtDate(g.minDate)} – ${fmtDate(g.maxDate)}` : '-';
            const rowsHtml = g.packings.map(p => {
              const own = getOwner(p.ownerId);
              return `
                <tr class="border-t border-slate-100">
                  <td class="px-2.5 py-1.5 whitespace-nowrap">${esc(fmtDate(p.date))}</td>
                  <td class="px-2.5 py-1.5">${esc(own.name)}</td>
                  <td class="px-2.5 py-1.5 font-medium text-slate-800">${esc(p.product)} ${p.size ? `<span class="text-slate-500">(${esc(p.size)})</span>` : ''}</td>
                  <td class="px-2.5 py-1.5 text-right tabular-nums">${fmtInt(p.cartons)} ${esc(p.unit || '')}</td>
                  <td class="px-2.5 py-1.5 text-right tabular-nums font-semibold">${fmtKg(p.totalKg)} kg</td>
                </tr>
              `;
            }).join('');
            return `
              <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <div class="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/80">
                  <div class="min-w-0">
                    <div class="font-bold text-sm text-slate-900 truncate">${esc(g.label)}</div>
                    <div class="text-[11px] text-slate-500 mt-0.5 tabular-nums">${rangeText} • ${g.packings.length} batch masuk (${fmtKg(g.inKg)} kg) • ${g.outbounds.length} keluar (${fmtKg(g.outKg)} kg)</div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <button type="button" data-archive-toggle="arcDetail_${gi}" class="px-3 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition">Lihat Rincian</button>
                    <button type="button" data-archive-restore="${esc(g.label)}" class="px-3 h-8 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-semibold transition">Pulihkan</button>
                  </div>
                </div>
                <div id="arcDetail_${gi}" class="hidden overflow-x-auto border-t border-slate-200">
                  <table class="w-full text-[11px]">
                    <thead class="bg-slate-50 text-slate-600">
                      <tr>
                        <th class="px-2.5 py-1.5 text-left font-semibold">Tanggal</th>
                        <th class="px-2.5 py-1.5 text-left font-semibold">Pemilik</th>
                        <th class="px-2.5 py-1.5 text-left font-semibold">Produk</th>
                        <th class="px-2.5 py-1.5 text-right font-semibold">Kemasan</th>
                        <th class="px-2.5 py-1.5 text-right font-semibold">Total KG</th>
                      </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                  </table>
                </div>
              </div>
            `;
          }).join('');
        }
        openModal('archiveModal');
        scheduleLucideIcons();
      }
      function restoreArchivePeriod(label) {
        let count = 0;
        state.packings.forEach(p => {
          if (isArchived(p) && String(p.archiveLabel || 'Arsip Tanpa Nama').trim() === label) {
            delete p.archived; delete p.archivedAt; delete p.archiveLabel;
            count++;
          }
        });
        state.outbounds.forEach(o => {
          if (isArchived(o) && String(o.archiveLabel || 'Arsip Tanpa Nama').trim() === label) {
            delete o.archived; delete o.archivedAt; delete o.archiveLabel;
          }
        });
        saveState();
        renderAll();
        openArchiveModal();
        showToast(`Periode "${label}" dipulihkan (${count} batch kembali aktif).`);
      }

      const _balanceCache = new Map();
      let _balanceCacheVersion = 0;

      function invalidateBalanceCache() {
        _balanceCacheVersion++;
        _balanceCache.clear();
      }

      function computePackingBalances(maxDate = '') {
        const cacheKey = `${_balanceCacheVersion}|${maxDate}|${state.packings.length}|${state.outbounds.length}`;
        const cached = _balanceCache.get(cacheKey);
        if (cached) return cached;

        const map = {};
        const sortedPackings = [...state.packings]
          .filter(pk => !isArchived(pk) && (!maxDate || pk.date <= maxDate))
          .sort((a, b) =>
            String(a.date || '').localeCompare(String(b.date || '')) || String(a.id || '').localeCompare(String(b.id || ''))
          );

        const byOwnerProdSize = new Map();
        const byOwnerCode = new Map();
        const byOwnerProd = new Map();
        const pushIdx = (idxMap, key, pk) => {
          let arr = idxMap.get(key);
          if (!arr) { arr = []; idxMap.set(key, arr); }
          arr.push(pk);
        };

        sortedPackings.forEach(pk => {
          const inCartons = Number(pk.cartons) || 0;
          const inKg = Number(pk.totalKg) || 0;
          const code = normKey(getProductCode(pk) === '-' ? '' : getProductCode(pk));
          const product = normKey(pk.product);
          const size = normKey(pk.size);
          map[pk.id] = {
            inCartons,
            inKg,
            outCartons: 0,
            outKg: 0,
            remCartons: inCartons,
            remKg: inKg,
            ownerId: pk.ownerId,
            code,
            product,
            size
          };
          pushIdx(byOwnerProdSize, `${pk.ownerId}\u0000${product}\u0000${size}`, pk);
          if (code) pushIdx(byOwnerCode, `${pk.ownerId}\u0000${code}`, pk);
          if (product) pushIdx(byOwnerProd, `${pk.ownerId}\u0000${product}`, pk);
        });

        const sortedOutbounds = [...state.outbounds]
          .filter(o => !isArchived(o) && (!maxDate || o.date <= maxDate))
          .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.id || '').localeCompare(String(b.id || '')));

        sortedOutbounds.forEach(o => {
          let remMcToTake = Number(o.cartons) || 0;
          let remKgToTake = Number(o.kg) || 0;
          if (remMcToTake <= 0 && remKgToTake <= 0) return;

          const info = getOutboundInfo(o);
          const oOwner = info.ownerId;
          const oCode = normKey(info.productCode === '-' ? '' : info.productCode);
          const oProd = normKey(info.product);
          const oSize = normKey(info.size);

          // Priority 1: exact owner + product + size
          let candidates = byOwnerProdSize.get(`${oOwner}\u0000${oProd}\u0000${oSize}`);
          // Priority 2: exact owner + code
          if ((!candidates || candidates.length === 0) && oCode) {
            candidates = byOwnerCode.get(`${oOwner}\u0000${oCode}`);
          }
          // Priority 3: exact owner + product (if size omitted)
          if ((!candidates || candidates.length === 0) && oProd) {
            candidates = byOwnerProd.get(`${oOwner}\u0000${oProd}`);
          }
          if (!candidates || candidates.length === 0) return;

          for (let i = 0; i < candidates.length; i++) {
            const pk = candidates[i];
            const b = map[pk.id];
            if (remMcToTake <= 0 && remKgToTake <= 0.0001) break;
            if (b.remCartons <= 0 && b.remKg <= 0.0001) continue;

            const takeMc = Math.min(b.remCartons, remMcToTake);
            const takeKg = Math.min(b.remKg, remKgToTake);

            b.outCartons += takeMc;
            b.outKg = Math.round((b.outKg + takeKg) * 100) / 100;
            b.remCartons = Math.max(0, b.inCartons - b.outCartons);
            b.remKg = Math.max(0, Math.round((b.inKg - b.outKg) * 100) / 100);

            remMcToTake -= takeMc;
            remKgToTake = Math.round((remKgToTake - takeKg) * 100) / 100;
          }
        });

        _balanceCache.set(cacheKey, map);
        return map;
      }

      function getPackingBalance(packingId, maxDate = '') {
        const map = computePackingBalances(maxDate);
        const b = map[packingId];
        if (!b) return { inCartons: 0, inKg: 0, outCartons: 0, outKg: 0, remCartons: 0, remKg: 0 };
        return {
          inCartons: b.inCartons,
          inKg: b.inKg,
          outCartons: b.outCartons,
          outKg: b.outKg,
          remCartons: b.remCartons,
          remKg: b.remKg
        };
      }

      function getAvailableStockForItem(ownerId, code, product, size, excludeOutboundId = '') {
        const nCode = normKey(code === '-' ? '' : code);
        const nProd = normKey(product);
        const nSize = normKey(size);
        let inMc = 0, inKg = 0, outMc = 0, outKg = 0;

        state.packings.forEach(pk => {
          if (isArchived(pk) || pk.ownerId !== ownerId) return;
          const pCode = normKey(getProductCode(pk) === '-' ? '' : getProductCode(pk));
          const pProd = normKey(pk.product);
          const pSize = normKey(pk.size);
          const match = (pProd === nProd && pSize === nSize) || (nCode && pCode === nCode && (!nSize || pSize === nSize));
          if (match) {
            inMc += Number(pk.cartons) || 0;
            inKg += Number(pk.totalKg) || 0;
          }
        });

        state.outbounds.forEach(o => {
          if (isArchived(o) || (excludeOutboundId && o.id === excludeOutboundId)) return;
          const info = getOutboundInfo(o);
          if (info.ownerId !== ownerId) return;
          const oCode = normKey(info.productCode === '-' ? '' : info.productCode);
          const oProd = normKey(info.product);
          const oSize = normKey(info.size);
          const match = (oProd === nProd && oSize === nSize) || (nCode && oCode === nCode && (!nSize || oSize === nSize));
          if (match) {
            outMc += Number(o.cartons) || 0;
            outKg += Number(o.kg) || 0;
          }
        });

        return {
          inMc, inKg, outMc, outKg,
          remMc: Math.max(0, inMc - outMc),
          remKg: Math.max(0, Math.round((inKg - outKg) * 100) / 100)
        };
      }

      function getTotals() {
        let inKg = 0, inMc = 0, outKg = 0, outMc = 0, activeBatches = 0;
        state.packings.filter(p => !isArchived(p)).forEach(p => {
          const b = getPackingBalance(p.id);
          inKg += b.inKg;
          inMc += b.inCartons;
          outKg += b.outKg;
          outMc += b.outCartons;
          if (b.remKg > 0.001) activeBatches++;
        });
        return {
          inKg, inMc, outKg, outMc,
          remKg: Math.max(0, Math.round((inKg - outKg) * 100) / 100),
          remMc: Math.max(0, inMc - outMc),
          activeBatches
        };
      }

      let _spToastTimer = null;
      let _spToastRemoveTimer = null;
      function showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        if (_spToastTimer) {
          clearTimeout(_spToastTimer);
          _spToastTimer = null;
        }
        if (_spToastRemoveTimer) {
          clearTimeout(_spToastRemoveTimer);
          _spToastRemoveTimer = null;
        }
        container.innerHTML = '';

        const colors = {
          success: 'bg-emerald-600 text-white',
          error: 'bg-rose-600 text-white',
          info: 'bg-sky-600 text-white',
          warning: 'bg-amber-500 text-white'
        };
        const iconName = type === 'error' ? 'x-circle' : type === 'warning' ? 'alert-circle' : 'check-circle-2';
        const el = document.createElement('div');
        el.className = `toast-enter pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold ${colors[type] || colors.info}`;
        el.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i><span>${esc(message)}</span>`;
        container.appendChild(el);
        scheduleLucideIcons();
        _spToastTimer = setTimeout(() => {
          el.style.opacity = '0';
          el.style.transition = 'opacity 0.25s ease';
          _spToastRemoveTimer = setTimeout(() => {
            el.remove();
            _spToastRemoveTimer = null;
          }, 260);
          _spToastTimer = null;
        }, 2800);
      }

      function openModal(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('hidden');
        el.classList.add('flex');
      }
      function closeModal(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
      function askConfirm(title, message, onOk, options) {
        const opts = options || {};
        document.getElementById('confirmTitle').textContent = title;
        document.getElementById('confirmMessage').textContent = message;
        const extraWrap = document.getElementById('confirmExtraWrap');
        const extraCb = document.getElementById('confirmExtraCheckbox');
        const extraLabel = document.getElementById('confirmExtraLabel');
        if (extraWrap && extraCb && extraLabel) {
          if (opts.checkboxLabel) {
            extraLabel.textContent = opts.checkboxLabel;
            extraCb.checked = !!opts.checkboxDefault;
            extraWrap.classList.remove('hidden');
          } else {
            extraCb.checked = false;
            extraWrap.classList.add('hidden');
          }
        }
        pendingConfirmAction = onOk;
        openModal('confirmModal');
      }

      // ---------- Navigation ----------
      function switchTab(tab) {
        activeTab = tab;
        document.querySelectorAll('.tab-section').forEach(s => s.classList.add('hidden'));
        const target = document.getElementById('tab-' + tab);
        if (target) target.classList.remove('hidden');

        document.querySelectorAll('.nav-item').forEach(b => {
          b.classList.toggle('active', b.dataset.tab === tab);
        });
        document.querySelectorAll('.mobile-nav-item').forEach(b => {
          b.classList.toggle('active', b.dataset.tab === tab);
        });

        const meta = PAGE_META[tab] || PAGE_META.dashboard;
        document.getElementById('pageTitle').textContent = meta.title;
        document.getElementById('pageSubtitle').textContent = meta.sub;

        // close mobile sidebar if open
        if (window.innerWidth < 1024) {
          document.getElementById('sidebar').classList.add('-translate-x-full');
          document.getElementById('sidebarBackdrop').classList.add('hidden');
        }
        renderActiveTabOnly(tab, target);
      }

      function renderActiveTabOnly(tab, targetEl) {
        if (tab === 'dashboard') {
          renderDashboard();
        } else if (tab === 'packing') {
          populateOwnerSelects();
          renderPackingTable();
        } else if (tab === 'keluar') {
          populateOwnerSelects();
          renderKeluarTable();
          updateAllOutRowStockHints();
        } else if (tab === 'rekap') {
          populateOwnerSelects();
          renderRekap();
          updateArchiveBadge();
        } else if (tab === 'pemilik') {
          renderPemilik();
        } else if (tab === 'master') {
          renderMasterData();
        }
        scheduleLucideIcons();
      }

      // ---------- Rekap Multi-Select Product Filter ----------
      const rekapSelectedProducts = new Set();
      let rekapAllProductNames = [];
      function matchRekapProductFilter(name) {
        if (rekapSelectedProducts.size === 0) return true;
        return rekapSelectedProducts.has(String(name || '').trim().toLowerCase());
      }
      function updateRekapProductFilterLabel() {
        const lbl = document.getElementById('rekapProductFilterLabel');
        if (!lbl) return;
        const count = rekapSelectedProducts.size;
        if (count === 0) {
          lbl.textContent = 'Semua Produk';
        } else if (count === 1) {
          const onlyKey = [...rekapSelectedProducts][0];
          const found = rekapAllProductNames.find(n => n.toLowerCase() === onlyKey);
          lbl.textContent = found || onlyKey;
        } else {
          lbl.textContent = `${count} produk dipilih`;
        }
      }
      function renderRekapProductFilterOptions() {
        const listEl = document.getElementById('rekapProductFilterList');
        if (!listEl) return;
        const pSet = new Set();
        (state.products || []).forEach(p => { const n = String(p.name || '').trim(); if (n) pSet.add(n); });
        (state.packings || []).forEach(p => { const n = String(p.product || '').trim(); if (n) pSet.add(n); });
        (state.outbounds || []).forEach(o => { const info = getOutboundInfo(o); const n = String(info?.product || '').trim(); if (n) pSet.add(n); });
        rekapAllProductNames = [...pSet].sort((a, b) => a.localeCompare(b));
        const validKeys = new Set(rekapAllProductNames.map(n => n.toLowerCase()));
        [...rekapSelectedProducts].forEach(k => { if (!validKeys.has(k)) rekapSelectedProducts.delete(k); });
        if (rekapAllProductNames.length === 0) {
          listEl.innerHTML = `<div class="px-3 py-2 text-xs text-slate-400">Belum ada produk</div>`;
        } else {
          listEl.innerHTML = rekapAllProductNames.map(n => {
            const k = n.toLowerCase();
            const checked = rekapSelectedProducts.has(k) ? 'checked' : '';
            return `
              <label class="flex items-center gap-2.5 px-3 py-2 hover:bg-sky-50/70 cursor-pointer text-xs text-slate-700 select-none">
                <input type="checkbox" data-rekap-prod="${esc(k)}" ${checked} class="w-4 h-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 shrink-0" />
                <span class="truncate">${esc(n)}</span>
              </label>
            `;
          }).join('');
        }
        updateRekapProductFilterLabel();
      }

      // ---------- Populate Selects ----------
      function populateOwnerSelects() {
        ['packOwner', 'outOwner'].forEach(selId => {
          const sel = document.getElementById(selId);
          if (!sel) return;
          const cur = sel.value;
          sel.innerHTML = state.owners.map(o => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('');
          if (state.owners.some(o => o.id === cur)) sel.value = cur;
        });

        renderRekapProductFilterOptions();
                ['packingOwnerFilter', 'keluarOwnerFilter', 'rekapOwnerFilter'].forEach(id => {
          const sel = document.getElementById(id);
          const cur = sel.value || 'all';
          sel.innerHTML = `<option value="all">Semua Pemilik</option>` +
            state.owners.map(o => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('');
          sel.value = (cur === 'all' || state.owners.some(o => o.id === cur)) ? cur : 'all';
        });

        const dl = document.getElementById('productSuggestions');
        const namesFromMaster = (state.products || []).map(p => p.name).filter(Boolean);
        const namesFromPack = state.packings.map(p => p.product).filter(Boolean);
        const uniqueProducts = [...new Set([...namesFromMaster, ...namesFromPack])].sort();
        dl.innerHTML = uniqueProducts.map(p => `<option value="${esc(p)}"></option>`).join('');

        const codeDl = document.getElementById('productCodeSuggestions');
        if (codeDl) {
          const codeMap = {};
          (state.products || []).forEach(p => {
            const c = String(p.code || '').trim().toUpperCase();
            if (!c) return;
            if (!codeMap[c]) codeMap[c] = { name: p.name || '', sizes: [] };
            if (p.size && !codeMap[c].sizes.includes(p.size)) codeMap[c].sizes.push(p.size);
          });
          codeDl.innerHTML = Object.entries(codeMap)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([c, info]) => `<option value="${esc(c)}">${esc(info.name)}${info.sizes.length ? ' — ' + esc(info.sizes.join(', ')) : ''}</option>`)
            .join('');
        }
        const sizeDl = document.getElementById('productSizeSuggestions');
        if (sizeDl) {
          const allSizes = [...new Set([
            ...(state.products || []).map(p => (p.size || '').trim()),
            ...state.packings.map(p => (p.size || '').trim())
          ].filter(Boolean))].sort();
          sizeDl.innerHTML = allSizes.map(s => `<option value="${esc(s)}"></option>`).join('');
        }
      }

      function updateAllOutRowStockHints() {
        const ownerId = document.getElementById('outOwner')?.value || '';
        const editId = document.getElementById('keluarEditId')?.value || '';
        document.querySelectorAll('#multiOutBody tr').forEach(tr => {
          const hintEl = tr.querySelector('.out-stock-hint');
          if (!hintEl) return;
          const code = tr.querySelector('[data-field="productCode"]').value.trim();
          const prod = tr.querySelector('[data-field="product"]').value.trim();
          const size = tr.querySelector('[data-field="size"]').value.trim();
          if (!ownerId || (!code && !prod)) {
            hintEl.textContent = '';
            hintEl.className = 'out-stock-hint text-[10px] mt-0.5 text-slate-400 tabular-nums';
            return;
          }
          const bal = getAvailableStockForItem(ownerId, code, prod, size, editId);
          if (bal.inMc === 0 && bal.inKg === 0) {
            hintEl.textContent = 'Stok masuk tidak ditemukan';
            hintEl.className = 'out-stock-hint text-[10px] mt-0.5 text-rose-500 font-medium tabular-nums';
          } else {
            hintEl.textContent = `Sisa: ${fmtInt(bal.remMc)} MC / ${fmtKg(bal.remKg)} kg`;
            hintEl.className = `out-stock-hint text-[10px] mt-0.5 font-semibold tabular-nums ${bal.remKg > 0 ? 'text-sky-700' : 'text-rose-600'}`;
          }
        });
      }

      // ---------- Render Dashboard ----------
      function renderDashboard() {
        const t = getTotals();
        document.getElementById('kpiSisaKg').textContent = `${fmtKg(t.remKg)} kg`;
        document.getElementById('kpiSisaKarton').textContent = fmtInt(t.remMc);
        document.getElementById('kpiMasukKg').textContent = `${fmtKg(t.inKg)} kg`;
        document.getElementById('kpiMasukKarton').textContent = fmtInt(t.inMc);
        document.getElementById('kpiKeluarKg').textContent = `${fmtKg(t.outKg)} kg`;
        document.getElementById('kpiKeluarKarton').textContent = fmtInt(t.outMc);
        document.getElementById('kpiPemilikCount').textContent = fmtInt(state.owners.length);
        document.getElementById('kpiBatchAktif').textContent = fmtInt(t.activeBatches);

        document.getElementById('sidebarTotalKg').textContent = `${fmtKg(t.remKg)} kg`;
        document.getElementById('sidebarTotalKarton').textContent = `${fmtInt(t.remMc)} kemasan`;
        const dcEl = document.getElementById('doughnutCenterKg');
        if (dcEl) dcEl.textContent = `${fmtKg(t.remKg)} kg`;

        const dDate = document.getElementById('dashReportDate')?.value || todayISO();
        let dInMc = 0, dInKg = 0, dOutMc = 0, dOutKg = 0;
        state.packings.filter(p => p.date === dDate).forEach(p => {
          dInMc += Number(p.cartons) || 0;
          dInKg += Number(p.totalKg) || 0;
        });
        state.outbounds.filter(o => o.date === dDate).forEach(o => {
          dOutMc += Number(o.cartons) || 0;
          dOutKg += Number(o.kg) || 0;
        });
        const dashInEl = document.getElementById('dashDailyIn');
        const dashOutEl = document.getElementById('dashDailyOut');
        if (dashInEl) dashInEl.textContent = `${fmtInt(dInMc)} MC / ${fmtKg(dInKg)} kg`;
        if (dashOutEl) dashOutEl.textContent = `${fmtInt(dOutMc)} MC / ${fmtKg(dOutKg)} kg`;

        // Owner summary list
        const ownerStats = state.owners.map(o => {
          let remKg = 0, remMc = 0;
          state.packings.filter(p => !isArchived(p) && p.ownerId === o.id).forEach(p => {
            const b = getPackingBalance(p.id);
            remKg += b.remKg;
            remMc += b.remCartons;
          });
          return { o, remKg, remMc };
        });

        const totalRem = t.remKg || 1;
        const ownerListEl = document.getElementById('dashboardOwnerList');
        if (ownerStats.length === 0) {
          ownerListEl.innerHTML = `<div class="text-xs text-slate-400 text-center py-6">Belum ada kategori pemilik.</div>`;
        } else {
          ownerListEl.innerHTML = ownerStats.map(({ o, remKg, remMc }) => {
            const pct = t.remKg > 0 ? Math.round((remKg / totalRem) * 100) : 0;
            return `
              <div class="p-3 rounded-xl border border-slate-100 bg-slate-50/40 hover:bg-white hover:border-slate-200 hover:shadow-sm transition">
                <div class="flex items-center justify-between text-xs mb-1.5 gap-2">
                  <div class="flex items-center gap-2 font-semibold text-slate-800 min-w-0">
                    <span class="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white shadow-sm" style="background:${esc(o.color)}"></span>
                    <span class="truncate">${esc(o.name)}</span>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums" style="background:${esc(o.color)}18; color:${esc(o.color)}">${pct}%</span>
                    <span class="font-extrabold text-slate-900 tabular-nums">${fmtKg(remKg)} kg</span>
                  </div>
                </div>
                <div class="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden mb-1">
                  <div class="h-full rounded-full transition-all duration-500" style="width:${pct}%; background:${esc(o.color)}"></div>
                </div>
                <div class="flex justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>${fmtInt(remMc)} karton tersedia</span>
                </div>
              </div>
            `;
          }).join('');
        }

        // Recent activity
        const events = [];
        state.packings.forEach(p => {
          events.push({
            date: p.date,
            type: 'in',
            product: p.product,
            lot: p.lot,
            owner: getOwner(p.ownerId).name,
            kg: Number(p.totalKg) || 0,
            sortKey: p.date + '-2-' + p.id
          });
        });
        state.outbounds.forEach(o => {
          const info = getOutboundInfo(o);
          events.push({
            date: o.date,
            type: 'out',
            product: info.product,
            lot: '-',
            owner: info.owner.name,
            kg: Number(o.kg) || 0,
            sortKey: o.date + '-3-' + o.id
          });
        });
        events.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
        const recentBody = document.getElementById('recentActivityBody');
        if (events.length === 0) {
          recentBody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada transaksi tercatat.</td></tr>`;
        } else {
          recentBody.innerHTML = events.slice(0, 7).map(ev => `
            <tr>
              <td class="py-2.5 pr-3 whitespace-nowrap text-slate-600">${fmtDate(ev.date)}</td>
              <td class="py-2.5 pr-3 whitespace-nowrap">
                ${ev.type === 'in'
                  ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">Masuk</span>`
                  : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700">Keluar</span>`
                }
              </td>
              <td class="py-2.5 pr-3">
                <div class="font-semibold text-slate-800">${esc(ev.product)}</div>
              </td>
              <td class="py-2.5 pr-3 text-slate-600">${esc(ev.owner)}</td>
              <td class="py-2.5 text-right font-bold tabular-nums ${ev.type === 'in' ? 'text-emerald-700' : 'text-amber-600'}">
                ${ev.type === 'in' ? '+' : '-'}${fmtKg(ev.kg)}
              </td>
            </tr>
          `).join('');
        }

        // Charts on dashboard (render only when visible or ready)
        if (activeTab === 'dashboard') {
          renderOwnerDoughnutChart(ownerStats);
          renderProductBarChart();
        }
      }

      function renderOwnerDoughnutChart(ownerStats) {
        const canvas = document.getElementById('ownerDoughnutChart');
        if (!canvas || typeof Chart === 'undefined') return;
        const labels = ownerStats.map(s => s.o.name);
        const data = ownerStats.map(s => s.remKg);
        const colors = ownerStats.map(s => s.o.color);

        if (ownerDoughnutChart) ownerDoughnutChart.destroy();
        ownerDoughnutChart = new Chart(canvas, {
          type: 'doughnut',
          data: {
            labels: labels.length ? labels : ['Kosong'],
            datasets: [{
              data: data.some(v => v > 0) ? data : [1],
              backgroundColor: data.some(v => v > 0) ? colors : ['#e2e8f0'],
              borderWidth: 2.5,
              borderColor: '#ffffff',
              hoverOffset: 7,
              borderRadius: 4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '72%',
            plugins: {
              legend: {
                position: 'bottom',
                labels: { boxWidth: 9, boxHeight: 9, usePointStyle: true, pointStyle: 'circle', padding: 12, font: { size: 11, family: "'Plus Jakarta Sans', sans-serif", weight: '600' }, color: '#334155' }
              },
              tooltip: {
                backgroundColor: '#0f172a',
                titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '700' },
                bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
                padding: 10,
                cornerRadius: 8,
                callbacks: {
                  label: ctx => data.some(v => v > 0) ? ` ${ctx.label}: ${fmtKg(ctx.raw)} kg` : ' Belum ada stok aktif'
                }
              }
            }
          }
        });
      }

      function renderProductBarChart() {
        const canvas = document.getElementById('productBarChart');
        if (!canvas || typeof Chart === 'undefined') return;
        const map = {};
        state.packings.filter(p => !isArchived(p)).forEach(p => {
          const key = p.product || 'Lainnya';
          if (!map[key]) map[key] = { inKg: 0, outKg: 0 };
          const b = getPackingBalance(p.id);
          map[key].inKg += b.inKg;
          map[key].outKg += b.outKg;
        });
        const labels = Object.keys(map).sort();
        const inData = labels.map(k => map[k].inKg);
        const outData = labels.map(k => map[k].outKg);

        if (productBarChart) productBarChart.destroy();
        productBarChart = new Chart(canvas, {
          type: 'bar',
          data: {
            labels: labels.length ? labels : ['Belum ada data'],
            datasets: [
              { label: 'Masuk (kg)', data: labels.length ? inData : [0], backgroundColor: '#0e7490', hoverBackgroundColor: '#0369a1', borderRadius: 6, maxBarThickness: 28 },
              { label: 'Keluar (kg)', data: labels.length ? outData : [0], backgroundColor: '#38bdf8', hoverBackgroundColor: '#0284c7', borderRadius: 6, maxBarThickness: 28 }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: {
                position: 'top',
                align: 'end',
                labels: { boxWidth: 9, boxHeight: 9, usePointStyle: true, pointStyle: 'circle', padding: 12, font: { size: 11, family: "'Plus Jakarta Sans', sans-serif", weight: '600' }, color: '#334155' }
              },
              tooltip: {
                backgroundColor: '#0f172a',
                titleFont: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '700' },
                bodyFont: { family: "'Plus Jakarta Sans', sans-serif", size: 11 },
                padding: 10,
                cornerRadius: 8,
                callbacks: { label: ctx => ` ${ctx.dataset.label}: ${fmtKg(ctx.raw)} kg` }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                border: { display: false },
                grid: { color: '#e2e8f0', tickBorderDash: [4, 4] },
                ticks: { font: { size: 10, family: "'Plus Jakarta Sans', sans-serif" }, color: '#64748b', callback: v => fmtInt(v) }
              },
              x: {
                border: { display: false },
                grid: { display: false },
                ticks: { font: { size: 10, family: "'Plus Jakarta Sans', sans-serif", weight: '600' }, color: '#475569' }
              }
            }
          }
        });
      }

      // ---------- Render Packing Table ----------
      const selectedPackingIds = new Set();
      let lastVisiblePackingIds = [];
      function updatePackingBulkBar() {
        const bar = document.getElementById('packingBulkBar');
        const cntEl = document.getElementById('packingSelectedCount');
        const selAll = document.getElementById('packingSelectAll');
        const visibleSelected = lastVisiblePackingIds.filter(id => selectedPackingIds.has(id));
        if (cntEl) cntEl.textContent = String(selectedPackingIds.size);
        if (bar) bar.classList.toggle('hidden', selectedPackingIds.size === 0);
        if (selAll) {
          selAll.checked = lastVisiblePackingIds.length > 0 && visibleSelected.length === lastVisiblePackingIds.length;
          selAll.indeterminate = visibleSelected.length > 0 && visibleSelected.length < lastVisiblePackingIds.length;
        }
      }

      function renderPackingTable() {
        const q = (document.getElementById('packingSearch').value || '').trim().toLowerCase();
        const dateFilter = document.getElementById('packingDateFilter')?.value || '';
        const ownerFilter = document.getElementById('packingOwnerFilter').value || 'all';
        const statusFilter = document.getElementById('packingStatusFilter').value || 'all';

        const rows = state.packings
          .filter(p => !isArchived(p))
          .map(p => ({ p, b: getPackingBalance(p.id), o: getOwner(p.ownerId) }))
          .filter(({ p, b, o }) => {
            if (dateFilter && p.date !== dateFilter) return false;
            if (ownerFilter !== 'all' && p.ownerId !== ownerFilter) return false;
            if (statusFilter === 'active' && b.remKg <= 0.001) return false;
            if (statusFilter === 'empty' && b.remKg > 0.001) return false;
            if (q) {
              const hay = `${getProductCode(p)} ${p.product} ${p.size || ''} ${p.notes || ''} ${o.name}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          })
          .sort((a, b) => b.p.date.localeCompare(a.p.date) || a.p.product.localeCompare(b.p.product));

        const formatUnitBreakdown = (map) => {
          const entries = Object.entries(map).filter(([, v]) => v > 0);
          if (entries.length === 0) return '';
          entries.sort((a, b) => (a[0] === 'MC' ? -1 : b[0] === 'MC' ? 1 : a[0].localeCompare(b[0])));
          return '(' + entries.map(([u, v]) => `${fmtInt(v)} ${esc(u)}`).join(', ') + ')';
        };
        let totInKg = 0, totRemKg = 0;
        const inUnitMap = {}, remUnitMap = {};
        rows.forEach(({ p, b }) => {
          const u = (p.unit && String(p.unit).trim()) ? String(p.unit).trim() : 'MC';
          if (b.inCartons > 0) inUnitMap[u] = (inUnitMap[u] || 0) + b.inCartons;
          if (b.remCartons > 0) remUnitMap[u] = (remUnitMap[u] || 0) + b.remCartons;
          totInKg = Math.round((totInKg + b.inKg) * 100) / 100;
          totRemKg = Math.round((totRemKg + b.remKg) * 100) / 100;
        });
        const inUnitText = formatUnitBreakdown(inUnitMap);
        const remUnitText = formatUnitBreakdown(remUnitMap);
        // Prune deleted/archived IDs from selection
        const activeIdSet = new Set(state.packings.filter(p => !isArchived(p)).map(p => p.id));
        [...selectedPackingIds].forEach(id => { if (!activeIdSet.has(id)) selectedPackingIds.delete(id); });
        lastVisiblePackingIds = rows.map(r => r.p.id);

        const foot = document.getElementById('packingTableFoot');
        if (foot) {
          foot.innerHTML = `
            <tr>
              <td colspan="5" class="px-4 py-2.5 text-right text-xs">TOTAL (${rows.length} baris${dateFilter ? ' • ' + fmtDate(dateFilter) : ''})</td>
              <td class="px-4 py-2.5 text-right whitespace-nowrap tabular-nums text-emerald-700">${fmtKg(totInKg)} kg${inUnitText ? ` <span class="text-[10px] font-medium text-slate-500">${inUnitText}</span>` : ''}</td>
              <td class="px-4 py-2.5 text-right whitespace-nowrap tabular-nums text-sky-700">${fmtKg(totRemKg)} kg${remUnitText ? ` <span class="text-[10px] font-medium text-slate-500">${remUnitText}</span>` : ''}</td>
              <td colspan="2"></td>
            </tr>
          `;
        }

        const tbody = document.getElementById('packingTableBody');
        if (rows.length === 0) {
          tbody.innerHTML = `<tr><td colspan="9" class="px-4 py-10 text-center text-slate-400">Tidak ada data hasil packingan${dateFilter ? ' pada tanggal ' + fmtDate(dateFilter) : ''}.</td></tr>`;
          updatePackingBulkBar();
          return;
        }

        tbody.innerHTML = rows.map(({ p, b, o }) => {
          const isEmpty = b.remKg <= 0.001;
          const isChecked = selectedPackingIds.has(p.id);
          return `
            <tr class="${isChecked ? 'bg-rose-50/40' : 'hover:bg-slate-50/80'} transition">
              <td class="px-3 py-3 text-center">
                <input type="checkbox" data-packing-select="${esc(p.id)}" ${isChecked ? 'checked' : ''} class="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer" />
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-slate-600">${fmtDate(p.date)}</td>
              <td class="px-4 py-3 whitespace-nowrap font-semibold text-sky-700">${esc(getProductCode(p))}</td>
              <td class="px-4 py-3">
                <div class="font-semibold text-slate-900">${esc(p.product)}</div>
                <div class="text-[11px] text-slate-500">${esc(p.size || '-')} ${p.notes ? '• ' + esc(p.notes) : ''}</div>
                ${renderAuditHint(p)}
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                  <span class="w-2 h-2 rounded-full" style="background:${esc(o.color)}"></span>
                  ${esc(o.name)}
                </span>
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                <div class="font-semibold text-slate-800">${fmtKg(b.inKg)} kg</div>
                <div class="text-[11px] text-slate-500">${(p.unit && p.unit !== 'MC' && !b.inCartons) ? `${esc(p.unit)}` : `${fmtInt(b.inCartons)} ${esc(p.unit || 'MC')}`}</div>
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                <div class="font-bold ${isEmpty ? 'text-slate-400' : 'text-sky-700'}">${fmtKg(b.remKg)} kg</div>
                <div class="text-[11px] text-slate-500">${(p.unit && p.unit !== 'MC' && !b.inCartons) ? `${esc(p.unit)}` : `${fmtInt(b.remCartons)} ${esc(p.unit || 'MC')}`}</div>
              </td>
              <td class="px-4 py-3 text-center whitespace-nowrap">
                ${isEmpty
                  ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">Habis</span>`
                  : `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">Tersedia</span>`
                }
              </td>
              <td class="px-4 py-3 text-center whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                  <button type="button" data-action="edit-packing" data-id="${esc(p.id)}" title="Edit" class="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 transition">
                    <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                  </button>
                  <button type="button" data-action="delete-packing" data-id="${esc(p.id)}" title="Hapus" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition">
                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              </td>
            </tr>
          `;
        }).join('');
        updatePackingBulkBar();
      }

      // ---------- Render Outbound Table ----------
      function renderKeluarTable() {
        const q = (document.getElementById('keluarSearch').value || '').trim().toLowerCase();
        const dateFilter = document.getElementById('keluarDateFilter')?.value || '';
        const ownerFilter = document.getElementById('keluarOwnerFilter').value || 'all';

        const rows = state.outbounds
          .map(o => {
            const info = getOutboundInfo(o);
            return { o, info, own: info.owner };
          })
          .filter(({ o, info, own }) => {
            if (dateFilter && o.date !== dateFilter) return false;
            if (ownerFilter !== 'all' && info.ownerId !== ownerFilter) return false;
            if (q) {
              const hay = `${o.docNo || ''} ${o.destination || ''} ${o.notes || ''} ${info.productCode} ${info.product} ${info.size} ${own.name}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          })
          .sort((a, b) => b.o.date.localeCompare(a.o.date) || b.o.id.localeCompare(a.o.id));

        const formatOutUnitBreakdown = (map) => {
          const entries = Object.entries(map).filter(([, v]) => v > 0);
          if (entries.length === 0) return '';
          entries.sort((a, b) => (a[0] === 'MC' ? -1 : b[0] === 'MC' ? 1 : a[0].localeCompare(b[0])));
          return '(' + entries.map(([u, v]) => `${fmtInt(v)} ${esc(u)}`).join(', ') + ')';
        };
        let totOutKg = 0;
        const outUnitMap = {};
        rows.forEach(({ o, info }) => {
          const rawUnit = (info && info.unit) || o.unit || '';
          const u = String(rawUnit).trim() || 'MC';
          const cnt = Number(o.cartons) || 0;
          if (cnt > 0) outUnitMap[u] = (outUnitMap[u] || 0) + cnt;
          totOutKg = Math.round((totOutKg + (Number(o.kg) || 0)) * 100) / 100;
        });
        const outUnitText = formatOutUnitBreakdown(outUnitMap);
        const foot = document.getElementById('keluarTableFoot');
        if (foot) {
          foot.innerHTML = `
            <tr>
              <td colspan="5" class="px-4 py-2.5 text-right text-xs">TOTAL (${rows.length} baris${dateFilter ? ' • ' + fmtDate(dateFilter) : ''})</td>
              <td class="px-4 py-2.5 text-right whitespace-nowrap tabular-nums text-amber-700">${fmtKg(totOutKg)} kg${outUnitText ? ` <span class="text-[10px] font-medium text-slate-500">${outUnitText}</span>` : ''}</td>
              <td></td>
            </tr>
          `;
        }

        const tbody = document.getElementById('keluarTableBody');
        if (rows.length === 0) {
          tbody.innerHTML = `<tr><td colspan="7" class="px-4 py-10 text-center text-slate-400">Belum ada riwayat stok keluar${dateFilter ? ' pada tanggal ' + fmtDate(dateFilter) : ''}.</td></tr>`;
          return;
        }

        tbody.innerHTML = rows.map(({ o, info, own }) => {
          const isFromInv = o.source === 'invoice' || String(o.id || '').startsWith('inv_out_') || /^INV\./i.test(String(o.docNo || '').trim());
          const invBadge = isFromInv
            ? `<button type="button" data-action="preview-invoice" data-docno="${esc(o.docNo || '')}" class="inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-sky-100 hover:bg-sky-200 text-sky-800 border border-sky-200 align-middle transition cursor-pointer" title="Lihat ringkasan ${esc(o.docNo || 'Invoice')}">INV</button>`
            : '';
          const openInvBtn = isFromInv && o.docNo
            ? `<button type="button" data-action="open-invoice" data-docno="${esc(o.docNo)}" title="Buka ${esc(o.docNo)} di modul Invoice" class="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition"><i data-lucide="external-link" class="w-3.5 h-3.5"></i></button>`
            : '';
          return `
          <tr class="hover:bg-slate-50/80 transition">
            <td class="px-4 py-3 whitespace-nowrap text-slate-600">${fmtDate(o.date)}</td>
            <td class="px-4 py-3 whitespace-nowrap font-semibold text-amber-700">${esc(info.productCode)}</td>
            <td class="px-4 py-3">
              <div class="font-semibold text-slate-900">${esc(info.product)}${invBadge}</div>
              <div class="text-[11px] text-slate-500">${esc(info.size || '-')} ${o.notes ? '• ' + esc(o.notes) : ''}</div>
              ${renderAuditHint(o)}
            </td>
            <td class="px-4 py-3 whitespace-nowrap">
              <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
                <span class="w-2 h-2 rounded-full" style="background:${esc(own.color)}"></span>
                ${esc(own.name)}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="font-medium text-slate-800">${esc(o.destination)}</div>
            </td>
            <td class="px-4 py-3 text-right whitespace-nowrap tabular-nums">
              <div class="font-bold text-amber-600">${fmtKg(o.kg)} kg</div>
              <div class="text-[11px] text-slate-500">${o.cartons > 0 ? `${fmtInt(o.cartons)} MC` : '-'}</div>
            </td>
            <td class="px-4 py-3 text-center whitespace-nowrap">
              <div class="inline-flex items-center gap-1">
                ${openInvBtn}
                <button type="button" data-action="edit-keluar" data-id="${esc(o.id)}" title="Edit" class="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 transition">
                  <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                </button>
                <button type="button" data-action="delete-keluar" data-id="${esc(o.id)}" title="Hapus & kembalikan stok" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </td>
          </tr>`;
        }).join('');
      }

      // ---------- Compute & Render Rekap ----------
      function getRekapData() {
        const groupBy = document.getElementById('rekapGroupBy').value;
        const ownerFilter = document.getElementById('rekapOwnerFilter').value || 'all';
        const matchProdFilter = matchRekapProductFilter;
        const startDate = document.getElementById('rekapStartDate').value || '';
        const endDate = document.getElementById('rekapEndDate').value || '';

        const inDateRange = d => (!startDate || d >= startDate) && (!endDate || d <= endDate);

        const groups = {};
        const ensureGroup = (key, label, subLabel, color) => {
          if (!groups[key]) {
            groups[key] = { key, label, subLabel: subLabel || '', color: color || '', inMc: 0, inKg: 0, outMc: 0, outKg: 0 };
          }
          return groups[key];
        };

        state.packings.forEach(p => {
          if (isArchived(p)) return;
          if (ownerFilter !== 'all' && p.ownerId !== ownerFilter) return;
          if (!inDateRange(p.date)) return;
          if (!matchProdFilter(p.product)) return;
          const own = getOwner(p.ownerId);
          let g;
          if (groupBy === 'owner') {
            g = ensureGroup(own.id, own.name, own.desc, own.color);
          } else if (groupBy === 'product') {
            g = ensureGroup(p.product.toLowerCase(), p.product, '', '');
          } else if (groupBy === 'date') {
            g = ensureGroup(p.date, fmtDate(p.date), '', '');
          } else {
            g = ensureGroup(`${own.id}__${p.product.toLowerCase()}`, p.product, own.name, own.color);
          }
          g.inMc += Number(p.cartons) || 0;
          g.inKg += Number(p.totalKg) || 0;
        });

        state.outbounds.forEach(o => {
          if (isArchived(o)) return;
          const info = getOutboundInfo(o);
          if (!info.ownerId) return;
          if (ownerFilter !== 'all' && info.ownerId !== ownerFilter) return;
          if (!inDateRange(o.date)) return;
          if (!matchProdFilter(info.product)) return;
          const own = info.owner;
          let g;
          if (groupBy === 'owner') {
            g = ensureGroup(own.id, own.name, own.desc, own.color);
          } else if (groupBy === 'product') {
            g = ensureGroup(info.product.toLowerCase(), info.product, '', '');
          } else if (groupBy === 'date') {
            g = ensureGroup(o.date, fmtDate(o.date), '', '');
          } else {
            g = ensureGroup(`${own.id}__${info.product.toLowerCase()}`, info.product, own.name, own.color);
          }
          g.outMc += Number(o.cartons) || 0;
          g.outKg += Number(o.kg) || 0;
        });

        const activeOnly = isRekapActiveOnly();
        const rows = Object.values(groups).map(g => ({
          ...g,
          sisaMc: g.inMc - g.outMc,
          sisaKg: Math.round((g.inKg - g.outKg) * 100) / 100
        })).filter(r => !activeOnly || r.sisaKg > 0.001 || r.sisaMc > 0);

        if (groupBy === 'date') {
          rows.sort((a, b) => b.key.localeCompare(a.key));
        } else {
          rows.sort((a, b) => a.label.localeCompare(b.label) || a.subLabel.localeCompare(b.subLabel));
        }

        const totals = rows.reduce((acc, r) => {
          acc.inMc += r.inMc; acc.inKg += r.inKg;
          acc.outMc += r.outMc; acc.outKg += r.outKg;
          acc.sisaMc += r.sisaMc; acc.sisaKg += r.sisaKg;
          return acc;
        }, { inMc: 0, inKg: 0, outMc: 0, outKg: 0, sisaMc: 0, sisaKg: 0 });

        return { groupBy, ownerFilter, startDate, endDate, rows, totals };
      }

      function getRekapDetailData() {
        const ownerFilter = document.getElementById('rekapOwnerFilter').value || 'all';
        const matchProdFilter = matchRekapProductFilter;
        const startDate = document.getElementById('rekapStartDate').value || '';
        const endDate = document.getElementById('rekapEndDate').value || '';
        const inDateRange = d => (!startDate || d >= startDate) && (!endDate || d <= endDate);

        const activeOnly = isRekapActiveOnly();
        const balMap = computePackingBalances(endDate);
        const items = state.packings
          .filter(p => !isArchived(p) && (ownerFilter === 'all' || p.ownerId === ownerFilter) && matchProdFilter(p.product) && inDateRange(p.date))
          .filter(p => {
            if (!activeOnly) return true;
            const b = balMap[p.id] || { remCartons: 0, remKg: 0 };
            return b.remKg > 0.001 || b.remCartons > 0;
          })
          .map(p => {
            const own = getOwner(p.ownerId);
            const b = balMap[p.id] || { inCartons: 0, inKg: 0, outCartons: 0, outKg: 0, remCartons: 0, remKg: 0 };
            return {
              id: p.id,
              productCode: getProductCode(p),
              product: p.product || 'Lainnya',
              size: p.size || '-',
              date: p.date,
              lot: p.lot || '',
              ownerName: own.name,
              ownerColor: own.color,
              inMc: b.inCartons,
              inKg: b.inKg,
              outMc: b.outCartons,
              outKg: b.outKg,
              sisaMc: b.remCartons,
              sisaKg: b.remKg
            };
          })
          .sort((a, b) =>
            a.product.localeCompare(b.product) ||
            a.size.localeCompare(b.size) ||
            a.date.localeCompare(b.date) ||
            a.lot.localeCompare(b.lot)
          );

        const grouped = [];
        const map = {};
        items.forEach(item => {
          const key = item.product.toLowerCase();
          if (!map[key]) {
            map[key] = {
              product: item.product,
              rows: [],
              inMc: 0, inKg: 0, outMc: 0, outKg: 0, sisaMc: 0, sisaKg: 0
            };
            grouped.push(map[key]);
          }
          const g = map[key];
          g.rows.push(item);
          g.inMc += item.inMc;
          g.inKg += item.inKg;
          g.outMc += item.outMc;
          g.outKg += item.outKg;
          g.sisaMc += item.sisaMc;
          g.sisaKg = Math.round((g.sisaKg + item.sisaKg) * 100) / 100;
        });

        const grandTotal = grouped.reduce((acc, g) => {
          acc.inMc += g.inMc; acc.inKg += g.inKg;
          acc.outMc += g.outMc; acc.outKg += g.outKg;
          acc.sisaMc += g.sisaMc; acc.sisaKg = Math.round((acc.sisaKg + g.sisaKg) * 100) / 100;
          return acc;
        }, { inMc: 0, inKg: 0, outMc: 0, outKg: 0, sisaMc: 0, sisaKg: 0 });

        return { ownerFilter, startDate, endDate, items, grouped, grandTotal };
      }

      function renderRekapDetail() {
        const { items, grouped, grandTotal } = getRekapDetailData();
        document.getElementById('rekapDetailCount').textContent = `${items.length} item`;

        const tbody = document.getElementById('rekapDetailBody');
        if (items.length === 0) {
          tbody.innerHTML = `<tr><td colspan="11" class="px-4 py-10 text-center text-slate-400">Tidak ada rincian data pada filter ini.</td></tr>`;
        } else {
          const html = [];
          grouped.forEach(g => {
            html.push(`
              <tr class="rekap-group-header bg-sky-50/80 border-t border-sky-200">
                <td colspan="11" class="px-3 py-2 text-xs font-bold text-sky-900 uppercase tracking-wide">
                  ${esc(g.product)} <span class="font-normal text-sky-700 normal-case">(${g.rows.length} item)</span>
                </td>
              </tr>
            `);
            g.rows.forEach(r => {
              html.push(`
                <tr class="hover:bg-slate-50/80 transition">
                  <td class="px-3 py-2.5 font-medium text-sky-700 whitespace-nowrap">${esc(r.productCode)}</td>
                  <td class="px-3 py-2.5 font-medium text-slate-800">${esc(r.product)}</td>
                  <td class="px-3 py-2.5 text-slate-700 whitespace-nowrap">${esc(r.size)}</td>
                  <td class="px-3 py-2.5 text-slate-600 whitespace-nowrap">${fmtDate(r.date)}${renderFifoBadge(r.date, r.sisaKg)}</td>
                  <td class="px-3 py-2.5 whitespace-nowrap">
                    <span class="inline-flex items-center gap-1.5 text-slate-700">
                      <span class="w-2 h-2 rounded-full" style="background:${esc(r.ownerColor)}"></span>
                      ${esc(r.ownerName)}
                    </span>
                  </td>
                  <td class="px-3 py-2.5 text-right tabular-nums text-slate-600">${fmtInt(r.inMc)}</td>
                  <td class="px-3 py-2.5 text-right tabular-nums font-medium text-emerald-700">${fmtKg(r.inKg)}</td>
                  <td class="px-3 py-2.5 text-right tabular-nums text-slate-600">${fmtInt(r.outMc)}</td>
                  <td class="px-3 py-2.5 text-right tabular-nums font-medium text-amber-600">${fmtKg(r.outKg)}</td>
                  <td class="px-3 py-2.5 text-right tabular-nums font-semibold text-slate-800">${fmtInt(r.sisaMc)}</td>
                  <td class="px-3 py-2.5 text-right tabular-nums font-bold text-sky-700">${fmtKg(r.sisaKg)}</td>
                </tr>
              `);
            });
            html.push(`
              <tr class="rekap-subtotal-row bg-slate-50 font-semibold text-slate-800 border-b border-slate-200">
                <td colspan="5" class="px-3 py-2 text-right text-[11px] uppercase tracking-wide text-slate-600">Subtotal ${esc(g.product)}</td>
                <td class="px-3 py-2 text-right tabular-nums">${fmtInt(g.inMc)}</td>
                <td class="px-3 py-2 text-right tabular-nums text-emerald-700">${fmtKg(g.inKg)}</td>
                <td class="px-3 py-2 text-right tabular-nums">${fmtInt(g.outMc)}</td>
                <td class="px-3 py-2 text-right tabular-nums text-amber-600">${fmtKg(g.outKg)}</td>
                <td class="px-3 py-2 text-right tabular-nums">${fmtInt(g.sisaMc)}</td>
                <td class="px-3 py-2 text-right tabular-nums text-sky-700">${fmtKg(g.sisaKg)}</td>
              </tr>
            `);
          });
          tbody.innerHTML = html.join('');
        }

        document.getElementById('rekapDetailFoot').innerHTML = `
          <tr>
            <td colspan="5" class="px-3 py-3 text-right">TOTAL KESELURUHAN RINCIAN</td>
            <td class="px-3 py-3 text-right tabular-nums">${fmtInt(grandTotal.inMc)}</td>
            <td class="px-3 py-3 text-right tabular-nums text-emerald-700">${fmtKg(grandTotal.inKg)}</td>
            <td class="px-3 py-3 text-right tabular-nums">${fmtInt(grandTotal.outMc)}</td>
            <td class="px-3 py-3 text-right tabular-nums text-amber-600">${fmtKg(grandTotal.outKg)}</td>
            <td class="px-3 py-3 text-right tabular-nums">${fmtInt(grandTotal.sisaMc)}</td>
            <td class="px-3 py-3 text-right tabular-nums text-sky-700">${fmtKg(grandTotal.sisaKg)}</td>
          </tr>
        `;
      }

      function renderRekap() {
        const { groupBy, ownerFilter, startDate, endDate, rows, totals } = getRekapData();
        const summaryCard = document.getElementById('rekapSummaryCard');
        const isDetailOnly = groupBy === 'detail_product';
        if (summaryCard) summaryCard.classList.toggle('hidden', isDetailOnly);

        const titleMap = {
          owner_product: 'Hasil Rekapitulasi (Produk & Pemilik)',
          owner: 'Hasil Rekapitulasi (Kategori Pemilik)',
          product: 'Hasil Rekapitulasi (Jenis Produk)',
          date: 'Hasil Rekapitulasi (Per Tanggal)',
          detail_product: 'Rincian per Jenis Ikan, Size & Tanggal Masuk'
        };
        document.getElementById('rekapTableHeading').textContent = titleMap[groupBy] || 'Hasil Rekapitulasi';
        document.getElementById('rekapRowCount').textContent = `${rows.length} baris`;

        if (isDetailOnly) {
          const detailData = getRekapDetailData();
          document.getElementById('rekapTotalMasukKg').textContent = `${fmtKg(detailData.grandTotal.inKg)} kg`;
          document.getElementById('rekapTotalMasukMc').textContent = `${fmtInt(detailData.grandTotal.inMc)} kemasan`;
          document.getElementById('rekapTotalKeluarKg').textContent = `${fmtKg(detailData.grandTotal.outKg)} kg`;
          document.getElementById('rekapTotalKeluarMc').textContent = `${fmtInt(detailData.grandTotal.outMc)} kemasan`;
          document.getElementById('rekapTotalSisaKg').textContent = `${fmtKg(detailData.grandTotal.sisaKg)} kg`;
          document.getElementById('rekapTotalSisaMc').textContent = `${fmtInt(detailData.grandTotal.sisaMc)} kemasan`;
        } else {
          document.getElementById('rekapTotalMasukKg').textContent = `${fmtKg(totals.inKg)} kg`;
          document.getElementById('rekapTotalMasukMc').textContent = `${fmtInt(totals.inMc)} kemasan`;
          document.getElementById('rekapTotalKeluarKg').textContent = `${fmtKg(totals.outKg)} kg`;
          document.getElementById('rekapTotalKeluarMc').textContent = `${fmtInt(totals.outMc)} kemasan`;
          document.getElementById('rekapTotalSisaKg').textContent = `${fmtKg(totals.sisaKg)} kg`;
          document.getElementById('rekapTotalSisaMc').textContent = `${fmtInt(totals.sisaMc)} kemasan`;
        }

        const ownerLabel = ownerFilter === 'all' ? 'Semua Kategori Pemilik' : getOwner(ownerFilter).name;
        const periodLabel = (startDate || endDate)
          ? `Periode: ${startDate ? fmtDate(startDate) : 'Awal'} s/d ${endDate ? fmtDate(endDate) : 'Sekarang'}`
          : 'Semua Periode';
        document.getElementById('printFilterSummary').textContent = `${periodLabel} • ${ownerLabel}`;
        document.getElementById('printTimestamp').textContent = new Date().toLocaleString('id-ID');

        if (!isDetailOnly) {
          const thead = document.getElementById('rekapTableHead');
          const col1 = groupBy === 'date' ? 'Tanggal' : groupBy === 'owner' ? 'Kategori Pemilik' : 'Jenis Produk';
          const showOwnerCol = groupBy === 'owner_product';
          thead.innerHTML = `
            <tr>
              <th class="px-4 py-3 font-semibold">${col1}</th>
              ${showOwnerCol ? '<th class="px-4 py-3 font-semibold">Pemilik</th>' : ''}
              <th class="px-4 py-3 text-right font-semibold">Masuk (Kemasan)</th>
              <th class="px-4 py-3 text-right font-semibold">Masuk (kg)</th>
              <th class="px-4 py-3 text-right font-semibold">Keluar (Kemasan)</th>
              <th class="px-4 py-3 text-right font-semibold">Keluar (kg)</th>
              <th class="px-4 py-3 text-right font-semibold">Sisa (Kemasan)</th>
              <th class="px-4 py-3 text-right font-semibold">Sisa (kg)</th>
            </tr>
          `;

          const tbody = document.getElementById('rekapTableBody');
          if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="${showOwnerCol ? 8 : 7}" class="px-4 py-10 text-center text-slate-400">Tidak ada data rekap pada filter ini.</td></tr>`;
          } else {
            tbody.innerHTML = rows.map(r => `
              <tr class="hover:bg-slate-50/80 transition">
                <td class="px-4 py-3 font-semibold text-slate-900">
                  ${groupBy === 'owner' ? `<span class="inline-flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full" style="background:${esc(r.color)}"></span>${esc(r.label)}</span>` : esc(r.label)}
                </td>
                ${showOwnerCol ? `
                  <td class="px-4 py-3">
                    <span class="inline-flex items-center gap-1.5 text-slate-700">
                      <span class="w-2 h-2 rounded-full" style="background:${esc(r.color)}"></span>
                      ${esc(r.subLabel)}
                    </span>
                  </td>` : ''}
                <td class="px-4 py-3 text-right tabular-nums text-slate-600">${fmtInt(r.inMc)}</td>
                <td class="px-4 py-3 text-right tabular-nums font-medium text-emerald-700">${fmtKg(r.inKg)}</td>
                <td class="px-4 py-3 text-right tabular-nums text-slate-600">${fmtInt(r.outMc)}</td>
                <td class="px-4 py-3 text-right tabular-nums font-medium text-amber-600">${fmtKg(r.outKg)}</td>
                <td class="px-4 py-3 text-right tabular-nums font-semibold text-slate-800">${fmtInt(r.sisaMc)}</td>
                <td class="px-4 py-3 text-right tabular-nums font-bold text-sky-700">${fmtKg(r.sisaKg)}</td>
              </tr>
            `).join('');
          }

          document.getElementById('rekapTableFoot').innerHTML = `
            <tr>
              <td class="px-4 py-3" colspan="${showOwnerCol ? 2 : 1}">TOTAL KESELURUHAN</td>
              <td class="px-4 py-3 text-right tabular-nums">${fmtInt(totals.inMc)}</td>
              <td class="px-4 py-3 text-right tabular-nums text-emerald-700">${fmtKg(totals.inKg)}</td>
              <td class="px-4 py-3 text-right tabular-nums">${fmtInt(totals.outMc)}</td>
              <td class="px-4 py-3 text-right tabular-nums text-amber-600">${fmtKg(totals.outKg)}</td>
              <td class="px-4 py-3 text-right tabular-nums">${fmtInt(totals.sisaMc)}</td>
              <td class="px-4 py-3 text-right tabular-nums text-sky-700">${fmtKg(totals.sisaKg)}</td>
            </tr>
          `;
        }

        renderRekapDetail();
      }

      // ---------- Render Owners Tab ----------
      function renderPemilik() {
        const totals = getTotals();
        const stats = state.owners.map(o => {
          let inKg = 0, outKg = 0, remKg = 0, remMc = 0, batchCount = 0;
          state.packings.filter(p => !isArchived(p) && p.ownerId === o.id).forEach(p => {
            const b = getPackingBalance(p.id);
            inKg += b.inKg;
            outKg += b.outKg;
            remKg += b.remKg;
            remMc += b.remCartons;
            if (b.remKg > 0.001) batchCount++;
          });
          return { o, inKg, outKg, remKg, remMc, batchCount };
        });

        const grid = document.getElementById('ownerCardsGrid');
        grid.innerHTML = stats.map(({ o, inKg, outKg, remKg, remMc, batchCount }) => {
          const isSelected = selectedOwnerCardId === o.id;
          const pct = totals.remKg > 0 ? Math.round((remKg / totals.remKg) * 100) : 0;
          return `
            <div data-select-owner="${esc(o.id)}" class="cursor-pointer bg-white rounded-2xl p-4 border-2 transition card-shadow ${isSelected ? 'border-sky-500 ring-2 ring-sky-100' : 'border-slate-200 hover:border-slate-300'}">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-3 h-3 rounded-full shrink-0" style="background:${esc(o.color)}"></span>
                  <h3 class="text-sm font-bold text-slate-900 truncate">${esc(o.name)}</h3>
                </div>
                <div class="flex items-center gap-0.5 shrink-0">
                  <button type="button" data-action="edit-owner" data-id="${esc(o.id)}" title="Edit pemilik" class="p-1 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50">
                    <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                  </button>
                  <button type="button" data-action="delete-owner" data-id="${esc(o.id)}" title="Hapus pemilik" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                    <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                  </button>
                </div>
              </div>
              <p class="text-[11px] text-slate-500 mt-1 line-clamp-1">${esc(o.desc || 'Kategori pemilik stok')}</p>
              <div class="mt-3 text-xl font-extrabold text-slate-900 tabular-nums">${fmtKg(remKg)} kg</div>
              <div class="flex items-center justify-between text-[11px] text-slate-500 mt-0.5 tabular-nums">
                <span>${fmtInt(remMc)} MC • ${batchCount} item aktif</span>
                <span class="font-semibold" style="color:${esc(o.color)}">${pct}%</span>
              </div>
              <div class="mt-2.5 pt-2.5 border-t border-slate-100 flex justify-between text-[11px] tabular-nums">
                <span class="text-emerald-700">Masuk: ${fmtKg(inKg)}</span>
                <span class="text-amber-600">Keluar: ${fmtKg(outKg)}</span>
              </div>
            </div>
          `;
        }).join('');

        // Detail table
        const clearBtn = document.getElementById('clearOwnerSelectBtn');
        if (selectedOwnerCardId === 'all') {
          document.getElementById('ownerDetailTitle').textContent = 'Rincian Stok Aktif — Semua Pemilik';
          clearBtn.classList.add('hidden');
        } else {
          const own = getOwner(selectedOwnerCardId);
          document.getElementById('ownerDetailTitle').textContent = `Rincian Stok Aktif — ${own.name}`;
          clearBtn.classList.remove('hidden');
        }

        const detailRows = state.packings
          .filter(p => !isArchived(p))
          .map(p => ({ p, b: getPackingBalance(p.id), o: getOwner(p.ownerId) }))
          .filter(x => x.b.remKg > 0.001 && (selectedOwnerCardId === 'all' || x.p.ownerId === selectedOwnerCardId))
          .sort((a, b) => a.p.date.localeCompare(b.p.date));

        const tbody = document.getElementById('ownerDetailTableBody');
        let sumRemMc = 0, sumRemKg = 0;
        if (detailRows.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" class="px-4 py-8 text-center text-slate-400">Tidak ada stok aktif untuk kategori ini.</td></tr>`;
        } else {
          tbody.innerHTML = detailRows.map(({ p, b, o }) => {
            sumRemMc += b.remCartons;
            sumRemKg = Math.round((sumRemKg + b.remKg) * 100) / 100;
            return `
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-2.5 font-medium text-sky-700 whitespace-nowrap">${esc(getProductCode(p))}</td>
              <td class="px-4 py-2.5">
                <div class="font-medium text-slate-800">${esc(p.product)}</div>
                <div class="text-[10px] text-slate-500 flex flex-wrap items-center gap-y-0.5">${esc(p.size || '-')} • ${fmtDate(p.date)}${renderFifoBadge(p.date, b.remKg)}</div>
              </td>
              <td class="px-4 py-2.5 whitespace-nowrap">
                <span class="inline-flex items-center gap-1.5 text-slate-700">
                  <span class="w-2 h-2 rounded-full" style="background:${esc(o.color)}"></span>
                  ${esc(o.name)}
                </span>
              </td>
              <td class="px-4 py-2.5 text-right tabular-nums text-slate-700">${fmtInt(b.remCartons)}</td>
              <td class="px-4 py-2.5 text-right tabular-nums font-bold text-sky-700">${fmtKg(b.remKg)}</td>
            </tr>
          `;
          }).join('');
        }
        document.getElementById('ownerDetailTableFoot').innerHTML = `
          <tr>
            <td colspan="3" class="px-4 py-2.5 text-right">TOTAL SISA STOK</td>
            <td class="px-4 py-2.5 text-right tabular-nums">${fmtInt(sumRemMc)}</td>
            <td class="px-4 py-2.5 text-right tabular-nums text-sky-700">${fmtKg(sumRemKg)}</td>
          </tr>
        `;

        // Chart
        if (activeTab === 'pemilik') {
          const canvas = document.getElementById('ownerCompareChart');
          if (canvas && typeof Chart !== 'undefined') {
            if (ownerCompareChart) ownerCompareChart.destroy();
            ownerCompareChart = new Chart(canvas, {
              type: 'bar',
              data: {
                labels: stats.map(s => s.o.name),
                datasets: [
                  { label: 'Masuk (kg)', data: stats.map(s => s.inKg), backgroundColor: '#059669', borderRadius: 5 },
                  { label: 'Keluar (kg)', data: stats.map(s => s.outKg), backgroundColor: '#f59e0b', borderRadius: 5 },
                  { label: 'Sisa (kg)', data: stats.map(s => s.remKg), backgroundColor: '#0284c7', borderRadius: 5 }
                ]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'top', labels: { boxWidth: 10, font: { size: 11 } } },
                  tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${fmtKg(ctx.raw)} kg` } }
                },
                scales: {
                  y: { beginAtZero: true, ticks: { font: { size: 10 }, callback: v => fmtInt(v) } },
                  x: { ticks: { font: { size: 10 } } }
                }
              }
            });
          }
        }
      }

      // ---------- Master Data Helpers & Render ----------
      function nextProductCode() {
        const nums = (state.products || []).map(p => {
          const m = String(p.code || '').match(/BRG-(\d+)/i);
          return m ? parseInt(m[1], 10) : 0;
        });
        return `BRG-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`;
      }
      function nextOwnerCode() {
        const nums = (state.owners || []).map(o => {
          const m = String(o.code || '').match(/PML-(\d+)/i);
          return m ? parseInt(m[1], 10) : 0;
        });
        return `PML-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`;
      }

      function switchMasterTab(sub) {
        activeMasterTab = sub;
        const isBarang = sub === 'barang';
        document.getElementById('masterBarangPanel').classList.toggle('hidden', !isBarang);
        document.getElementById('masterPemilikPanel').classList.toggle('hidden', isBarang);
        const bBtn = document.getElementById('masterTabBarangBtn');
        const pBtn = document.getElementById('masterTabPemilikBtn');
        const bBadge = document.getElementById('masterTabBarangBadge');
        const pBadge = document.getElementById('masterTabPemilikBadge');
        if (isBarang) {
          bBtn.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 h-9 rounded-lg text-xs sm:text-sm font-semibold bg-white text-sky-700 shadow-sm transition';
          pBtn.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 h-9 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition';
          if (bBadge) bBadge.className = 'inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-700 tabular-nums min-w-[20px]';
          if (pBadge) pBadge.className = 'inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 text-slate-600 tabular-nums min-w-[20px]';
        } else {
          pBtn.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 h-9 rounded-lg text-xs sm:text-sm font-semibold bg-white text-emerald-700 shadow-sm transition';
          bBtn.className = 'flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 h-9 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition';
          if (pBadge) pBadge.className = 'inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 tabular-nums min-w-[20px]';
          if (bBadge) bBadge.className = 'inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 text-slate-600 tabular-nums min-w-[20px]';
        }
        renderMasterData();
        scheduleLucideIcons();
      }

      function renderMasterData() {
        const products = state.products || [];
        const owners = state.owners || [];
        const codeCountMap = {};
        const noCodeNameCountMap = {};
        let noCodeCount = 0;
        products.forEach(p => {
          const c = String(p.code || '').trim().toUpperCase();
          if (c) {
            codeCountMap[c] = (codeCountMap[c] || 0) + 1;
          } else {
            noCodeCount++;
            const n = String(p.name || '').trim().toLowerCase();
            if (n) noCodeNameCountMap[n] = (noCodeNameCountMap[n] || 0) + 1;
          }
        });
        const uniqueCodeCount = Object.keys(codeCountMap).length;
        const noCodeText = noCodeCount > 0 ? ` (${noCodeCount} tanpa kode)` : '';
        document.getElementById('masterSummaryCount').textContent = `${uniqueCodeCount} kode • ${products.length} varian/size${noCodeText} • ${owners.length} pemilik`;

        // Precompute owner stats & total active stock
        let totalActiveKg = 0;
        let activeOwnersCount = 0;
        const ownerStats = {};
        owners.forEach(o => {
          let remKg = 0, activeLots = 0;
          state.packings.filter(pk => pk.ownerId === o.id).forEach(pk => {
            const b = getPackingBalance(pk.id);
            remKg += b.remKg;
            if (b.remKg > 0.001) activeLots++;
          });
          ownerStats[o.id] = { remKg, activeLots };
          totalActiveKg += remKg;
          if (remKg > 0.001) activeOwnersCount++;
        });

        // Update KPI strip & tab badges
        const kpiProd = document.getElementById('masterKpiProducts');
        const kpiCodes = document.getElementById('masterKpiCodes');
        const kpiOwn = document.getElementById('masterKpiOwners');
        const kpiActOwn = document.getElementById('masterKpiActiveOwners');
        const kpiStock = document.getElementById('masterKpiStockKg');
        const bBadge = document.getElementById('masterTabBarangBadge');
        const pBadge = document.getElementById('masterTabPemilikBadge');
        if (kpiProd) kpiProd.textContent = fmtInt(products.length);
        if (kpiCodes) kpiCodes.textContent = `${fmtInt(uniqueCodeCount)} kode unik${noCodeCount > 0 ? ` • ${noCodeCount} tnp kode` : ''}`;
        if (kpiOwn) kpiOwn.textContent = fmtInt(owners.length);
        if (kpiActOwn) kpiActOwn.textContent = `${fmtInt(activeOwnersCount)} pemilik ada stok`;
        if (kpiStock) kpiStock.textContent = `${fmtKg(totalActiveKg)} kg`;
        if (bBadge) bBadge.textContent = fmtInt(products.length);
        if (pBadge) pBadge.textContent = fmtInt(owners.length);

        // Master Barang table & mobile cards
        const pq = (document.getElementById('masterProductSearch').value || '').trim().toLowerCase();
        const sortMode = document.getElementById('masterProductSort')?.value || 'name_asc';
        const stockFilter = document.getElementById('masterProductStockFilter')?.value || 'all';
        const pRows = products.filter(p => {
          if (!pq) return true;
          return `${p.code || ''} ${p.name || ''} ${p.size || ''} ${p.unit || ''} ${p.notes || ''}`.toLowerCase().includes(pq);
        });

        const pBody = document.getElementById('masterProductTableBody');
        const pMobile = document.getElementById('masterProductMobileList');
        const cmpNat = (a, b) => String(a || '').localeCompare(String(b || ''), 'id', { sensitivity: 'base', numeric: true });
        let enriched = pRows.map(p => {
          let remKg = 0;
          const pCode = String(p.code || '').trim().toUpperCase();
          const pName = normProdName(p.name);
          const pSize = normSize(p.size);
          const multiSizeCount = pCode ? (codeCountMap[pCode] || 1) : (noCodeNameCountMap[String(p.name || '').trim().toLowerCase()] || 1);
          state.packings.forEach(pk => {
            const pkCode = getProductCode(pk).toUpperCase();
            const pkName = normProdName(pk.product);
            const pkSize = normSize(pk.size);
            const sizeMatch = !pSize || pkSize === pSize;
            const nameMatch = !pName || pkName === pName;
            const matchByCode = pCode && pkCode === pCode && nameMatch && sizeMatch;
            const matchByName = pName && pkName === pName && sizeMatch;
            if (matchByCode || matchByName) {
              remKg += getPackingBalance(pk.id).remKg;
            }
          });
          return { p, remKg, multiSizeCount };
        });

        if (stockFilter === 'in_stock') {
          enriched = enriched.filter(x => x.remKg > 0.001);
        } else if (stockFilter === 'empty') {
          enriched = enriched.filter(x => x.remKg <= 0.001);
        }

        enriched.sort((a, b) => {
          if (sortMode === 'name_desc') {
            return cmpNat(b.p.name, a.p.name) || cmpNat(a.p.size, b.p.size) || cmpNat(a.p.code, b.p.code) || cmpNat(a.p.notes, b.p.notes);
          }
          if (sortMode === 'code_asc') {
            return cmpNat(a.p.code, b.p.code) || cmpNat(a.p.name, b.p.name) || cmpNat(a.p.size, b.p.size) || cmpNat(a.p.notes, b.p.notes);
          }
          if (sortMode === 'stock_desc') {
            return (b.remKg - a.remKg) || cmpNat(a.p.name, b.p.name) || cmpNat(a.p.size, b.p.size);
          }
          if (sortMode === 'stock_asc') {
            return (a.remKg - b.remKg) || cmpNat(a.p.name, b.p.name) || cmpNat(a.p.size, b.p.size);
          }
          // Default: Nama A -> Z, lalu Size, Kode, Keterangan
          return cmpNat(a.p.name, b.p.name) || cmpNat(a.p.size, b.p.size) || cmpNat(a.p.code, b.p.code) || cmpNat(a.p.notes, b.p.notes);
        });

        if (enriched.length === 0) {
          const emptyHtml = `
            <div class="flex flex-col items-center justify-center py-10 px-4 text-center">
              <div class="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2.5">
                <i data-lucide="fish" class="w-5 h-5"></i>
              </div>
              <p class="text-xs font-semibold text-slate-600">Belum ada data master barang yang cocok.</p>
              <p class="text-[11px] text-slate-400 mt-0.5">Ubah kata kunci pencarian, filter stok, atau tambah barang baru.</p>
            </div>`;
          pBody.innerHTML = `<tr><td colspan="8">${emptyHtml}</td></tr>`;
          if (pMobile) pMobile.innerHTML = emptyHtml;
        } else {

          pBody.innerHTML = enriched.map(({ p, remKg, multiSizeCount }) => {
            const codeBadge = p.code
              ? `<span class="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200/80 font-mono tracking-tight">${esc(p.code)}</span>`
              : `<span class="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-medium bg-slate-100 text-slate-400">Tanpa kode</span>`;
            const multiBadge = multiSizeCount > 1
              ? `<span class="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">${multiSizeCount} size</span>`
              : '';
            const sizeBadge = p.size
              ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700">${esc(p.size)}</span>`
              : `<span class="text-slate-300">-</span>`;
            return `
              <tr class="hover:bg-sky-50/40 transition">
                <td class="px-4 py-3 whitespace-nowrap">${codeBadge}${multiBadge}</td>
                <td class="px-4 py-3 font-semibold text-slate-900">${esc(p.name)}</td>
                <td class="px-4 py-3 whitespace-nowrap">${sizeBadge}</td>
                <td class="px-4 py-3 whitespace-nowrap"><span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/70">${esc(p.unit || 'MC')}</span></td>
                <td class="px-4 py-3 text-right tabular-nums text-slate-700">${p.stdKg ? `${fmtKg(p.stdKg)} kg` : '<span class="text-slate-300">-</span>'}</td>
                <td class="px-4 py-3 text-right tabular-nums font-bold ${remKg > 0 ? 'text-sky-700' : 'text-slate-400'}">${fmtKg(remKg)}</td>
                <td class="px-4 py-3 text-slate-500 max-w-xs truncate">${esc(p.notes || '-')}</td>
                <td class="px-4 py-3 text-center whitespace-nowrap">
                  <div class="inline-flex items-center gap-1">
                    <button type="button" data-action="add-product-size" data-id="${esc(p.id)}" title="Tambah size lain untuk kode ini" class="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100 transition">
                      <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                    </button>
                    <button type="button" data-action="edit-product" data-id="${esc(p.id)}" title="Edit barang" class="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-sky-200/80 bg-sky-50/60 text-sky-700 hover:bg-sky-100 transition">
                      <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                    </button>
                    <button type="button" data-action="delete-product" data-id="${esc(p.id)}" title="Hapus barang" class="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-rose-200/80 bg-rose-50/60 text-rose-600 hover:bg-rose-100 transition">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </td>
              </tr>
            `;
          }).join('');

          if (pMobile) {
            pMobile.innerHTML = enriched.map(({ p, remKg, multiSizeCount }) => {
              return `
                <div class="p-3.5 space-y-2.5">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-1.5 mb-1">
                        ${p.code ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200/80 font-mono">${esc(p.code)}</span>` : `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-400">Tanpa kode</span>`}
                        ${multiSizeCount > 1 ? `<span class="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">${multiSizeCount} size</span>` : ''}
                      </div>
                      <h4 class="text-sm font-bold text-slate-900 leading-snug break-words">${esc(p.name)}</h4>
                    </div>
                    <div class="text-right shrink-0">
                      <p class="text-[10px] text-slate-400 uppercase font-medium">Sisa Stok</p>
                      <p class="text-sm font-bold tabular-nums ${remKg > 0 ? 'text-sky-700' : 'text-slate-400'}">${fmtKg(remKg)} kg</p>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">Size: ${esc(p.size || '-')}</span>
                    <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 font-semibold">${esc(p.unit || 'MC')}</span>
                    <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 tabular-nums">${p.stdKg ? `${fmtKg(p.stdKg)} kg/satuan` : 'Berat fleksibel'}</span>
                  </div>
                  ${p.notes ? `<p class="text-[11px] text-slate-500">${esc(p.notes)}</p>` : ''}
                  <div class="flex items-center gap-2 pt-0.5">
                    <button type="button" data-action="add-product-size" data-id="${esc(p.id)}" class="flex-1 inline-flex items-center justify-center gap-1 h-8 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-semibold active:scale-[0.98] transition">
                      <i data-lucide="plus" class="w-3.5 h-3.5"></i><span>Size</span>
                    </button>
                    <button type="button" data-action="edit-product" data-id="${esc(p.id)}" class="flex-1 inline-flex items-center justify-center gap-1 h-8 rounded-lg border border-sky-200 bg-sky-50 text-sky-700 text-[11px] font-semibold active:scale-[0.98] transition">
                      <i data-lucide="pencil" class="w-3.5 h-3.5"></i><span>Edit</span>
                    </button>
                    <button type="button" data-action="delete-product" data-id="${esc(p.id)}" class="w-9 inline-flex items-center justify-center h-8 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 active:scale-[0.98] transition" aria-label="Hapus barang">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
              `;
            }).join('');
          }
        }

        // Master Pemilik table & mobile cards
        const oq = (document.getElementById('masterOwnerSearch').value || '').trim().toLowerCase();
        const oRows = owners.filter(o => {
          if (!oq) return true;
          return `${o.name || ''} ${o.phone || ''} ${o.desc || ''}`.toLowerCase().includes(oq);
        }).sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));

        const oBody = document.getElementById('masterOwnerTableBody');
        const oMobile = document.getElementById('masterOwnerMobileList');
        if (oRows.length === 0) {
          const emptyOwnerHtml = `
            <div class="flex flex-col items-center justify-center py-10 px-4 text-center">
              <div class="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2.5">
                <i data-lucide="users" class="w-5 h-5"></i>
              </div>
              <p class="text-xs font-semibold text-slate-600">Belum ada data master pemilik yang cocok.</p>
              <p class="text-[11px] text-slate-400 mt-0.5">Ubah kata kunci pencarian atau tambah pemilik baru.</p>
            </div>`;
          oBody.innerHTML = `<tr><td colspan="6">${emptyOwnerHtml}</td></tr>`;
          if (oMobile) oMobile.innerHTML = emptyOwnerHtml;
        } else {
          const initialsOf = (name) => {
            const parts = String(name || 'P').trim().split(/\s+/).filter(Boolean);
            return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'P';
          };

          oBody.innerHTML = oRows.map(o => {
            const st = ownerStats[o.id] || { remKg: 0, activeLots: 0 };
            const col = esc(o.color || '#0284c7');
            return `
              <tr class="hover:bg-emerald-50/40 transition">
                <td class="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                  <div class="inline-flex items-center gap-2.5">
                    <span class="w-8 h-8 rounded-xl text-white text-[11px] font-bold inline-flex items-center justify-center shadow-sm shrink-0" style="background:${col}">${esc(initialsOf(o.name))}</span>
                    <span>${esc(o.name)}</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-slate-600 whitespace-nowrap">${o.phone ? `<span class="inline-flex items-center gap-1.5"><i data-lucide="phone" class="w-3.5 h-3.5 text-slate-400"></i>${esc(o.phone)}</span>` : '<span class="text-slate-300">-</span>'}</td>
                <td class="px-4 py-3 text-slate-500 max-w-xs truncate">${esc(o.desc || '-')}</td>
                <td class="px-4 py-3 text-right tabular-nums"><span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${st.activeLots > 0 ? 'bg-slate-100 text-slate-800' : 'text-slate-300'}">${fmtInt(st.activeLots)}</span></td>
                <td class="px-4 py-3 text-right tabular-nums font-bold ${st.remKg > 0 ? 'text-sky-700' : 'text-slate-400'}">${fmtKg(st.remKg)}</td>
                <td class="px-4 py-3 text-center whitespace-nowrap">
                  <div class="inline-flex items-center gap-1">
                    <button type="button" data-action="edit-owner-master" data-id="${esc(o.id)}" title="Edit pemilik" class="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-sky-200/80 bg-sky-50/60 text-sky-700 hover:bg-sky-100 transition">
                      <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                    </button>
                    <button type="button" data-action="delete-owner-master" data-id="${esc(o.id)}" title="Hapus pemilik" class="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-rose-200/80 bg-rose-50/60 text-rose-600 hover:bg-rose-100 transition">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </td>
              </tr>
            `;
          }).join('');

          if (oMobile) {
            oMobile.innerHTML = oRows.map(o => {
              const st = ownerStats[o.id] || { remKg: 0, activeLots: 0 };
              const col = esc(o.color || '#0284c7');
              return `
                <div class="p-3.5 space-y-2.5">
                  <div class="flex items-start justify-between gap-2.5">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-10 h-10 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center shadow-sm shrink-0" style="background:${col}">${esc(initialsOf(o.name))}</span>
                      <div class="min-w-0">
                        <h4 class="text-sm font-bold text-slate-900 truncate">${esc(o.name)}</h4>
                        ${o.phone ? `<p class="text-[11px] text-slate-500 inline-flex items-center gap-1 mt-0.5"><i data-lucide="phone" class="w-3 h-3"></i>${esc(o.phone)}</p>` : `<p class="text-[11px] text-slate-400 mt-0.5">Tanpa kontak</p>`}
                      </div>
                    </div>
                    <div class="text-right shrink-0">
                      <p class="text-[10px] text-slate-400 uppercase font-medium">Sisa Stok</p>
                      <p class="text-sm font-bold tabular-nums ${st.remKg > 0 ? 'text-sky-700' : 'text-slate-400'}">${fmtKg(st.remKg)} kg</p>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">${fmtInt(st.activeLots)} item aktif</span>
                    ${o.desc ? `<span class="text-slate-500 truncate">${esc(o.desc)}</span>` : ''}
                  </div>
                  <div class="flex items-center gap-2 pt-0.5">
                    <button type="button" data-action="edit-owner-master" data-id="${esc(o.id)}" class="flex-1 inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-sky-200 bg-sky-50 text-sky-700 text-[11px] font-semibold active:scale-[0.98] transition">
                      <i data-lucide="pencil" class="w-3.5 h-3.5"></i><span>Edit</span>
                    </button>
                    <button type="button" data-action="delete-owner-master" data-id="${esc(o.id)}" class="w-9 inline-flex items-center justify-center h-8 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 active:scale-[0.98] transition" aria-label="Hapus pemilik">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
              `;
            }).join('');
          }
        }
      }

      function openAddOwnerModal() {
        document.getElementById('ownerForm').reset();
        document.getElementById('ownerEditId').value = '';
        document.getElementById('ownerPhone').value = '';
        document.getElementById('ownerColor').value = '#0284c7';
        document.getElementById('ownerModalTitle').textContent = 'Tambah Kategori Pemilik';
        openModal('ownerModal');
      }

      function openEditOwnerModal(id) {
        const own = state.owners.find(o => o.id === id);
        if (!own) return;
        document.getElementById('ownerEditId').value = own.id;
        document.getElementById('ownerName').value = own.name;
        document.getElementById('ownerPhone').value = own.phone || '';
        document.getElementById('ownerDesc').value = own.desc || '';
        document.getElementById('ownerColor').value = own.color || '#0284c7';
        document.getElementById('ownerModalTitle').textContent = 'Edit Kategori Pemilik';
        openModal('ownerModal');
      }

      // ---------- Master Render ----------
      function renderAll() {
        const totals = getTotals();
        const stKg = document.getElementById('sidebarTotalKg');
        const stMc = document.getElementById('sidebarTotalKarton');
        if (stKg) stKg.textContent = `${fmtKg(totals.remKg)} kg`;
        if (stMc) stMc.textContent = `${fmtInt(totals.remMc)} kemasan`;
        const currentTab = activeTab || 'dashboard';
        renderActiveTabOnly(currentTab, document.getElementById('tab-' + currentTab));
        updateArchiveBadge();
      }

      // ---------- Auto Lot Code ----------
      function generateLotCode(offset = 0) {
        const d = (document.getElementById('packDate').value || todayISO()).replace(/-/g, '').slice(2, 6);
        const re = new RegExp(`LOT-${d}-(\\d+)`, 'i');
        const stateNums = state.packings.map(p => {
          const m = String(p.lot || '').match(re);
          return m ? parseInt(m[1], 10) : 0;
        });
        const domNums = Array.from(document.querySelectorAll('#multiPackBody input[data-field="lot"]')).map(inp => {
          const m = String(inp.value || '').match(re);
          return m ? parseInt(m[1], 10) : 0;
        });
        const next = Math.max(0, ...stateNums, ...domNums) + 1 + offset;
        return `LOT-${d}-${String(next).padStart(3, '0')}`;
      }

      // ---------- Multi-Input Packing Row Logic ----------
      function renumberMultiRows() {
        const rows = document.querySelectorAll('#multiPackBody tr');
        rows.forEach((tr, idx) => {
          const numCell = tr.querySelector('.row-num');
          if (numCell) numCell.textContent = idx + 1;
        });
      }

      const PACK_UNIT_OPTIONS = ['MC', 'Karung', 'Pack', 'Box', 'Keranjang', 'Basket', 'Tray', 'Blok', 'Ekor', 'Pcs', 'Kg', 'Lainnya'];

      function syncPackRowMode(tr) {
        if (!tr) return;
        const unitSel = tr.querySelector('[data-field="unit"]');
        const mcInp = tr.querySelector('[data-field="cartons"]');
        const perInp = tr.querySelector('[data-field="kgPerCarton"]');
        const totalInp = tr.querySelector('[data-field="totalKg"]');
        const unit = (unitSel?.value || 'MC').trim();
        const isMc = unit.toUpperCase() === 'MC';

        if (isMc) {
          if (mcInp) {
            mcInp.min = '1';
            mcInp.placeholder = '0';
          }
          if (perInp) {
            perInp.placeholder = '10';
            perInp.classList.remove('bg-slate-100', 'text-slate-400');
          }
          if (totalInp) {
            totalInp.classList.remove('border-amber-400', 'bg-amber-50/50', 'text-amber-900', 'focus:ring-amber-500');
            totalInp.classList.add('border-emerald-300', 'bg-emerald-50/40', 'text-emerald-900', 'focus:ring-emerald-500');
            totalInp.title = 'Otomatis: Jml × Berat/MC (tetap bisa diubah manual)';
            totalInp.placeholder = '0';
          }
        } else {
          if (mcInp) {
            mcInp.min = '0';
            mcInp.placeholder = unit.toLowerCase() === 'kg' ? '-' : 'Ops.';
          }
          if (perInp) {
            perInp.placeholder = 'Manual';
            perInp.classList.add('bg-slate-100', 'text-slate-400');
          }
          if (totalInp) {
            totalInp.classList.remove('border-emerald-300', 'bg-emerald-50/40', 'text-emerald-900', 'focus:ring-emerald-500');
            totalInp.classList.add('border-amber-400', 'bg-amber-50/50', 'text-amber-900', 'focus:ring-amber-500');
            totalInp.title = `Kemasan ${unit}: isi manual Total (kg)`;
            totalInp.placeholder = 'Manual kg';
          }
        }
      }

      function updateMultiPackSummary() {
        const rows = Array.from(document.querySelectorAll('#multiPackBody tr'));
        let filled = 0, totalMc = 0, nonMcRows = 0, totalKg = 0;
        rows.forEach(tr => {
          const prod = tr.querySelector('[data-field="product"]').value.trim();
          const unit = (tr.querySelector('[data-field="unit"]')?.value || 'MC').trim();
          const mc = parseInt(tr.querySelector('[data-field="cartons"]').value, 10) || 0;
          const kg = parseFloat(tr.querySelector('[data-field="totalKg"]').value) || 0;
          if (prod || mc > 0 || kg > 0) {
            filled++;
            if (unit.toUpperCase() === 'MC') {
              totalMc += mc;
            } else {
              nonMcRows++;
            }
            totalKg += kg;
          }
        });
        const isEdit = Boolean(document.getElementById('packingEditId').value);
        const nonMcText = nonMcRows > 0 ? ` • ${nonMcRows} non-MC (manual)` : '';
        document.getElementById('multiPackSummary').textContent =
          `${filled} baris terisi • ${fmtInt(totalMc)} MC${nonMcText} • ${fmtKg(totalKg)} kg`;
        const submitSpan = document.querySelector('#packingSubmitBtn span');
        if (submitSpan) {
          submitSpan.textContent = isEdit
            ? 'Simpan Perubahan'
            : (filled > 0 ? `Simpan Semua Packingan (${filled})` : 'Simpan Semua Packingan');
        }
      }

      function addMultiPackRow(data = null, insertAfterTr = null) {
        const tbody = document.getElementById('multiPackBody');
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/60';
        const codeVal = data ? (data.productCode || '') : '';
        const prodVal = data ? (data.product || '') : '';
        const sizeVal = data ? (data.size || '') : '';
        const unitVal = data && data.unit ? String(data.unit).trim() : 'MC';
        const mcVal = data && data.cartons ? data.cartons : '';
        const perVal = data && data.kgPerCarton ? data.kgPerCarton : '';
        const totalVal = data && data.totalKg ? data.totalKg : '';

        const unitOpts = PACK_UNIT_OPTIONS.includes(unitVal) ? PACK_UNIT_OPTIONS : [...PACK_UNIT_OPTIONS, unitVal];
        const unitOptionsHtml = unitOpts.map(u => `<option value="${esc(u)}" ${u === unitVal ? 'selected' : ''}>${esc(u)}</option>`).join('');

        tr.innerHTML = `
          <td class="row-num px-2.5 py-2 text-center text-slate-400 font-medium">1</td>
          <td class="px-1.5 py-1.5">
            <input type="text" data-field="productCode" value="${esc(codeVal)}" list="productCodeSuggestions" placeholder="BRG-..." class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs uppercase focus:ring-2 focus:ring-sky-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5">
            <input type="text" data-field="product" value="${esc(prodVal)}" list="productSuggestions" placeholder="Pilih / ketik ikan..." class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:ring-2 focus:ring-sky-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5">
            <input type="text" data-field="size" value="${esc(sizeVal)}" list="productSizeSuggestions" placeholder="Size/Grade" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:ring-2 focus:ring-sky-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5">
            <select data-field="unit" class="w-full rounded-lg border border-slate-300 bg-white px-1.5 py-1.5 text-xs focus:ring-2 focus:ring-sky-500 outline-none">
              ${unitOptionsHtml}
            </select>
          </td>
          <td class="px-1.5 py-1.5">
            <input type="text" inputmode="decimal" data-formula="1" data-field="cartons" value="${esc(mcVal)}" placeholder="0" title="Bisa pakai rumus, cth: =7+7+8+9+4" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-right tabular-nums focus:ring-2 focus:ring-sky-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5">
            <input type="text" inputmode="decimal" data-formula="1" data-field="kgPerCarton" value="${esc(perVal)}" placeholder="10" title="Bisa pakai rumus, cth: =10*2" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-right tabular-nums focus:ring-2 focus:ring-sky-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5">
            <input type="text" inputmode="decimal" data-formula="1" data-field="totalKg" value="${esc(totalVal)}" placeholder="0" title="Bisa pakai rumus, cth: =7+7+8+9+4 atau =12*10" class="w-full rounded-lg border border-emerald-300 bg-emerald-50/40 px-2 py-1.5 text-xs text-right font-semibold text-emerald-900 tabular-nums focus:ring-2 focus:ring-emerald-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5 text-center whitespace-nowrap">
            <div class="inline-flex items-center gap-0.5">
              <button type="button" data-action="add-size-row" title="Tambah size lain untuk barang ini (baris di bawah)" class="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-semibold transition">
                <i data-lucide="plus" class="w-3 h-3"></i>
                <span>Size</span>
              </button>
              <button type="button" data-action="remove-multi-row" title="Hapus baris" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition">
                <i data-lucide="x" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        `;
        if (insertAfterTr && insertAfterTr.parentNode === tbody) {
          insertAfterTr.insertAdjacentElement('afterend', tr);
        } else {
          tbody.appendChild(tr);
        }
        syncPackRowMode(tr);
        renumberMultiRows();
        updateMultiPackSummary();
        scheduleLucideIcons();
        return tr;
      }

      function resetPackingForm() {
        document.getElementById('packingForm').reset();
        document.getElementById('packingEditId').value = '';
        document.getElementById('packDate').value = todayISO();
        document.getElementById('packingFormTitle').textContent = 'Catat Hasil Packingan Baru';
        document.getElementById('cancelPackingEditBtn').classList.add('hidden');
        document.getElementById('multiRowControls').classList.remove('hidden');
        document.getElementById('multiPackBody').innerHTML = '';
        addMultiPackRow();
        addMultiPackRow();
        addMultiPackRow();
        updateMultiPackSummary();
        scheduleLucideIcons();
      }

      function handlePackingSubmit(e) {
        e.preventDefault();
        const editId = document.getElementById('packingEditId').value;
        const date = document.getElementById('packDate').value;
        const ownerId = document.getElementById('packOwner').value;
        const location = '';
        const notes = document.getElementById('packNotes').value.trim();

        if (!date || !ownerId) {
          showToast('Pilih tanggal packing dan kategori pemilik terlebih dahulu.', 'error');
          return;
        }

        const domRows = Array.from(document.querySelectorAll('#multiPackBody tr'));

        if (editId) {
          const tr = domRows[0];
          if (!tr) return;
          const productCode = tr.querySelector('[data-field="productCode"]').value.trim().toUpperCase();
          const product = tr.querySelector('[data-field="product"]').value.trim();
          const size = tr.querySelector('[data-field="size"]').value.trim();
          const unit = (tr.querySelector('[data-field="unit"]')?.value || 'MC').trim();
          const isMc = unit.toUpperCase() === 'MC';
          const cartons = parseInt(tr.querySelector('[data-field="cartons"]').value, 10) || 0;
          const kgPerCarton = parseFloat(tr.querySelector('[data-field="kgPerCarton"]').value) || 0;
          const totalKg = parseFloat(tr.querySelector('[data-field="totalKg"]').value) || 0;

          if (!product || totalKg <= 0 || (isMc && cartons < 1)) {
            showToast(isMc
              ? 'Lengkapi nama barang, jumlah MC, dan total kg dengan benar.'
              : 'Lengkapi nama barang dan isi manual total kg dengan benar.', 'error');
            return;
          }
          const pk = state.packings.find(p => p.id === editId);
          if (!pk) return;
          const bal = getPackingBalance(editId);
          if (totalKg < bal.outKg || (isMc && cartons < bal.outCartons)) {
            showToast(`Tidak boleh lebih kecil dari stok yang sudah keluar (${fmtInt(bal.outCartons)} ${esc(pk.unit || 'MC')} / ${fmtKg(bal.outKg)} kg).`, 'error');
            return;
          }
          Object.assign(pk, { date, ownerId, productCode, product, size, unit, manualTotal: !isMc, cartons, kgPerCarton: isMc ? kgPerCarton : 0, totalKg, location, notes, updatedBy: getAuditActor(), updatedAt: new Date().toISOString() });
          showToast(`Data ${product} berhasil diperbarui.`);
          saveState();
          resetPackingForm();
          renderAll();
          return;
        }

        // Multi-insert mode
        const entries = [];
        let invalidRow = -1;
        let invalidMsg = '';
        domRows.forEach((tr, idx) => {
          const productCode = tr.querySelector('[data-field="productCode"]').value.trim().toUpperCase();
          const product = tr.querySelector('[data-field="product"]').value.trim();
          const size = tr.querySelector('[data-field="size"]').value.trim();
          const unit = (tr.querySelector('[data-field="unit"]')?.value || 'MC').trim();
          const isMc = unit.toUpperCase() === 'MC';
          const cartons = parseInt(tr.querySelector('[data-field="cartons"]').value, 10) || 0;
          const kgPerCarton = parseFloat(tr.querySelector('[data-field="kgPerCarton"]').value) || 0;
          const totalKg = parseFloat(tr.querySelector('[data-field="totalKg"]').value) || 0;

          if (!productCode && !product && cartons === 0 && totalKg === 0 && !size) return;

          if (!product || totalKg <= 0 || (isMc && cartons < 1)) {
            if (invalidRow === -1) {
              invalidRow = idx + 1;
              invalidMsg = isMc
                ? `Baris #${invalidRow} belum lengkap (wajib isi Barang, Jml MC, dan Total kg).`
                : `Baris #${invalidRow} belum lengkap (kemasan ${unit}: wajib isi Barang dan Total kg manual).`;
            }
            return;
          }
          const nowIso = new Date().toISOString(), actor = getAuditActor();
          entries.push({ id: uid('pk'), date, lot: '', ownerId, productCode, product, size, unit, manualTotal: !isMc, cartons, kgPerCarton: isMc ? kgPerCarton : 0, totalKg, location, notes, createdBy: actor, createdAt: nowIso, updatedBy: actor, updatedAt: nowIso });
        });

        if (invalidRow !== -1) {
          showToast(invalidMsg, 'error');
          return;
        }
        if (entries.length === 0) {
          showToast('Isi minimal satu baris barang sebelum menyimpan.', 'warning');
          return;
        }

        let totalBatchKg = 0;
        entries.forEach(item => {
          state.packings.push(item);
          totalBatchKg += item.totalKg;
        });
        saveState();
        resetPackingForm();
        renderAll();
        showToast(`${entries.length} data packingan (${fmtKg(totalBatchKg)} kg) berhasil disimpan.`);
      }

      // ---------- Multi-Input Outbound Row Logic ----------
      function renumberMultiOutRows() {
        const rows = document.querySelectorAll('#multiOutBody tr');
        rows.forEach((tr, idx) => {
          const numCell = tr.querySelector('.out-row-num');
          if (numCell) numCell.textContent = idx + 1;
        });
      }

      function updateMultiOutSummary() {
        const rows = Array.from(document.querySelectorAll('#multiOutBody tr'));
        let filled = 0, totalMc = 0, manualRows = 0, totalKg = 0;
        rows.forEach(tr => {
          const prod = tr.querySelector('[data-field="product"]').value.trim();
          const mc = parseInt(tr.querySelector('[data-field="cartons"]').value, 10) || 0;
          const kg = parseFloat(tr.querySelector('[data-field="totalKg"]').value) || 0;
          if (prod || mc > 0 || kg > 0) {
            filled++;
            totalMc += mc;
            if (mc === 0 && kg > 0) manualRows++;
            totalKg += kg;
          }
        });
        const isEdit = Boolean(document.getElementById('keluarEditId').value);
        const manualText = manualRows > 0 ? ` • ${manualRows} manual kg` : '';
        document.getElementById('multiOutSummary').textContent =
          `${filled} baris terisi • ${fmtInt(totalMc)} MC${manualText} • ${fmtKg(totalKg)} kg`;
        const submitSpan = document.querySelector('#keluarSubmitBtn span');
        if (submitSpan) {
          submitSpan.textContent = isEdit
            ? 'Simpan Perubahan'
            : (filled > 0 ? `Simpan Semua Stok Keluar (${filled})` : 'Simpan Semua Stok Keluar');
        }
      }

      function addMultiOutRow(data = null, insertAfterTr = null) {
        const tbody = document.getElementById('multiOutBody');
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-amber-50/30';
        const codeVal = data ? (data.productCode || '') : '';
        const prodVal = data ? (data.product || '') : '';
        const sizeVal = data ? (data.size || '') : '';
        const mcVal = data && data.cartons ? data.cartons : '';
        const perVal = data && data.kgPerCarton ? data.kgPerCarton : '';
        const totalVal = data && data.kg ? data.kg : '';

        tr.innerHTML = `
          <td class="out-row-num px-2.5 py-2 text-center text-slate-400 font-medium">1</td>
          <td class="px-1.5 py-1.5 align-top">
            <input type="text" data-field="productCode" value="${esc(codeVal)}" list="productCodeSuggestions" placeholder="BRG-..." class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs uppercase focus:ring-2 focus:ring-amber-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5 align-top">
            <input type="text" data-field="product" value="${esc(prodVal)}" list="productSuggestions" placeholder="Pilih / ketik ikan..." class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none" />
            <div class="out-stock-hint text-[10px] mt-0.5 text-slate-400 tabular-nums"></div>
          </td>
          <td class="px-1.5 py-1.5 align-top">
            <input type="text" data-field="size" value="${esc(sizeVal)}" list="productSizeSuggestions" placeholder="Size/Grade" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:ring-2 focus:ring-amber-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5 align-top">
            <input type="text" inputmode="decimal" data-formula="1" data-field="cartons" value="${esc(mcVal)}" placeholder="Ops." title="Bisa pakai rumus, cth: =7+7+8+9+4" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-right tabular-nums focus:ring-2 focus:ring-amber-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5 align-top">
            <input type="text" inputmode="decimal" data-formula="1" data-field="kgPerCarton" value="${esc(perVal)}" placeholder="Ops." title="Bisa pakai rumus, cth: =10*2" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-right tabular-nums focus:ring-2 focus:ring-amber-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5 align-top">
            <input type="text" inputmode="decimal" data-formula="1" data-field="totalKg" value="${esc(totalVal)}" placeholder="Manual kg" title="Bisa pakai rumus, cth: =7+7+8+9+4 atau =12*10" class="w-full rounded-lg border border-amber-300 bg-amber-50/40 px-2 py-1.5 text-xs text-right font-semibold text-amber-900 tabular-nums focus:ring-2 focus:ring-amber-500 outline-none" />
          </td>
          <td class="px-1.5 py-1.5 text-center whitespace-nowrap align-top">
            <div class="inline-flex items-center gap-0.5">
              <button type="button" data-action="add-out-size-row" title="Tambah size lain untuk barang ini (baris di bawah)" class="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[10px] font-semibold transition">
                <i data-lucide="plus" class="w-3 h-3"></i>
                <span>Size</span>
              </button>
              <button type="button" data-action="remove-multi-out-row" title="Hapus baris" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition">
                <i data-lucide="x" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        `;
        if (insertAfterTr && insertAfterTr.parentNode === tbody) {
          insertAfterTr.insertAdjacentElement('afterend', tr);
        } else {
          tbody.appendChild(tr);
        }
        renumberMultiOutRows();
        updateMultiOutSummary();
        updateAllOutRowStockHints();
        scheduleLucideIcons();
        return tr;
      }

      function resetKeluarForm() {
        document.getElementById('keluarForm').reset();
        document.getElementById('keluarEditId').value = '';
        document.getElementById('outDate').value = todayISO();
        document.getElementById('keluarFormTitle').textContent = 'Catat Pengeluaran Stok (Stok Keluar)';
        document.getElementById('cancelKeluarEditBtn').classList.add('hidden');
        document.getElementById('multiOutRowControls').classList.remove('hidden');
        document.getElementById('multiOutBody').innerHTML = '';
        addMultiOutRow();
        addMultiOutRow();
        addMultiOutRow();
        updateMultiOutSummary();
        scheduleLucideIcons();
      }

      function handleKeluarSubmit(e) {
        e.preventDefault();
        const editId = document.getElementById('keluarEditId').value;
        const date = document.getElementById('outDate').value;
        const ownerId = document.getElementById('outOwner').value;
        const destination = document.getElementById('outDestination').value.trim();
        const docNo = '';
        const notes = document.getElementById('outNotes').value.trim();

        if (!date || !ownerId || !destination) {
          showToast('Lengkapi tanggal keluar, kategori pemilik, dan tujuan.', 'error');
          return;
        }

        const domRows = Array.from(document.querySelectorAll('#multiOutBody tr'));

        if (editId) {
          const tr = domRows[0];
          if (!tr) return;
          const productCode = tr.querySelector('[data-field="productCode"]').value.trim().toUpperCase();
          const product = tr.querySelector('[data-field="product"]').value.trim();
          const size = tr.querySelector('[data-field="size"]').value.trim();
          const cartons = parseInt(tr.querySelector('[data-field="cartons"]').value, 10) || 0;
          const kgPerCarton = parseFloat(tr.querySelector('[data-field="kgPerCarton"]').value) || 0;
          const kg = parseFloat(tr.querySelector('[data-field="totalKg"]').value) || 0;

          if (!product || kg <= 0) {
            showToast('Lengkapi nama barang dan isi total kg dengan benar.', 'error');
            return;
          }
          const bal = getAvailableStockForItem(ownerId, productCode, product, size, editId);
          if (kg > bal.remKg + 0.001) {
            showToast(`Berat keluar ${product} melebihi sisa stok (${fmtKg(bal.remKg)} kg).`, 'error');
            return;
          }
          if (cartons > 0 && cartons > bal.remMc) {
            showToast(`Jumlah MC keluar ${product} melebihi sisa stok (${fmtInt(bal.remMc)} MC).`, 'error');
            return;
          }
          const ob = state.outbounds.find(o => o.id === editId);
          if (!ob) return;
          Object.assign(ob, { date, ownerId, productCode, product, size, cartons, kgPerCarton, kg, destination, notes, updatedBy: getAuditActor(), updatedAt: new Date().toISOString() });
          delete ob.packingId;
          saveState();
          resetKeluarForm();
          renderAll();
          showToast(`Data stok keluar ${product} berhasil diperbarui.`);
          return;
        }

        // Multi-insert mode
        const entries = [];
        let invalidRow = -1;
        domRows.forEach((tr, idx) => {
          const productCode = tr.querySelector('[data-field="productCode"]').value.trim().toUpperCase();
          const product = tr.querySelector('[data-field="product"]').value.trim();
          const size = tr.querySelector('[data-field="size"]').value.trim();
          const cartons = parseInt(tr.querySelector('[data-field="cartons"]').value, 10) || 0;
          const kgPerCarton = parseFloat(tr.querySelector('[data-field="kgPerCarton"]').value) || 0;
          const kg = parseFloat(tr.querySelector('[data-field="totalKg"]').value) || 0;

          if (!productCode && !product && cartons === 0 && kg === 0 && !size) return;
          if (!product || kg <= 0) {
            if (invalidRow === -1) invalidRow = idx + 1;
            return;
          }
          entries.push({ id: uid('out'), date, docNo, ownerId, productCode, product, size, cartons, kgPerCarton, kg, destination, notes, rowNum: idx + 1 });
        });

        if (invalidRow !== -1) {
          showToast(`Baris #${invalidRow} belum lengkap (wajib isi Barang dan Total kg).`, 'error');
          return;
        }
        if (entries.length === 0) {
          showToast('Isi minimal satu baris barang sebelum menyimpan.', 'warning');
          return;
        }

        // Validate cumulative stock per item across all rows in this submission
        const reqMap = {};
        for (const item of entries) {
          const key = `${ownerId}__${normKey(item.product)}__${normKey(item.size)}__${normKey(item.productCode)}`;
          if (!reqMap[key]) {
            reqMap[key] = { ...item, sumMc: 0, sumKg: 0 };
          }
          reqMap[key].sumMc += item.cartons;
          reqMap[key].sumKg = Math.round((reqMap[key].sumKg + item.kg) * 100) / 100;
        }
        for (const req of Object.values(reqMap)) {
          const bal = getAvailableStockForItem(ownerId, req.productCode, req.product, req.size);
          if (req.sumKg > bal.remKg + 0.001) {
            showToast(`Baris #${req.rowNum} (${req.product}${req.size ? ' ' + req.size : ''}): total keluar ${fmtKg(req.sumKg)} kg melebihi sisa stok (${fmtKg(bal.remKg)} kg).`, 'error');
            return;
          }
          if (req.sumMc > 0 && req.sumMc > bal.remMc) {
            showToast(`Baris #${req.rowNum} (${req.product}${req.size ? ' ' + req.size : ''}): total keluar ${fmtInt(req.sumMc)} MC melebihi sisa stok (${fmtInt(bal.remMc)} MC).`, 'error');
            return;
          }
        }

        let totalBatchKg = 0;
        const outNowIso = new Date().toISOString(), outActor = getAuditActor();
        entries.forEach(({ rowNum, ...item }) => {
          state.outbounds.push({ ...item, createdBy: outActor, createdAt: outNowIso, updatedBy: outActor, updatedAt: outNowIso });
          totalBatchKg += item.kg;
        });
        saveState();
        resetKeluarForm();
        renderAll();
        showToast(`${entries.length} data stok keluar (${fmtKg(totalBatchKg)} kg) berhasil disimpan.`);
      }

      // ---------- Export CSV ----------
      function exportRincianCsv() {
        const { grouped, grandTotal } = getRekapDetailData();
        const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const header = ['Kode Barang', 'Jenis Ikan', 'Size / Grade', 'Tanggal Masuk', 'Pemilik', 'Masuk (Kemasan)', 'Masuk (kg)', 'Keluar (Kemasan)', 'Keluar (kg)', 'Sisa (Kemasan)', 'Sisa (kg)'];
        const lines = [header.map(escCsv).join(',')];

        grouped.forEach(g => {
          g.rows.forEach(r => {
            lines.push([r.productCode, r.product, r.size, fmtDate(r.date), r.ownerName, r.inMc, r.inKg, r.outMc, r.outKg, r.sisaMc, r.sisaKg].map(escCsv).join(','));
          });
          lines.push([`SUBTOTAL ${g.product}`, '', '', '', '', g.inMc, g.inKg, g.outMc, g.outKg, g.sisaMc, g.sisaKg].map(escCsv).join(','));
        });

        lines.push(['TOTAL KESELURUHAN', '', '', '', '', grandTotal.inMc, grandTotal.inKg, grandTotal.outMc, grandTotal.outKg, grandTotal.sisaMc, grandTotal.sisaKg].map(escCsv).join(','));

        const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rincian-stok-ikan-${todayISO()}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('File CSV rincian per jenis ikan berhasil diunduh.');
      }

      function exportRekapCsv() {
        const { groupBy, rows, totals } = getRekapData();
        if (groupBy === 'detail_product') {
          exportRincianCsv();
          return;
        }
        const header = groupBy === 'owner_product'
          ? ['Produk', 'Pemilik', 'Masuk (Kemasan)', 'Masuk (kg)', 'Keluar (Kemasan)', 'Keluar (kg)', 'Sisa (Kemasan)', 'Sisa (kg)']
          : [groupBy === 'date' ? 'Tanggal' : groupBy === 'owner' ? 'Pemilik' : 'Produk', 'Masuk (Kemasan)', 'Masuk (kg)', 'Keluar (Kemasan)', 'Keluar (kg)', 'Sisa (Kemasan)', 'Sisa (kg)'];

        const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const lines = [header.map(escCsv).join(',')];

        rows.forEach(r => {
          const cols = groupBy === 'owner_product'
            ? [r.label, r.subLabel, r.inMc, r.inKg, r.outMc, r.outKg, r.sisaMc, r.sisaKg]
            : [r.label, r.inMc, r.inKg, r.outMc, r.outKg, r.sisaMc, r.sisaKg];
          lines.push(cols.map(escCsv).join(','));
        });

        const totalCols = groupBy === 'owner_product'
          ? ['TOTAL', '', totals.inMc, totals.inKg, totals.outMc, totals.outKg, totals.sisaMc, totals.sisaKg]
          : ['TOTAL', totals.inMc, totals.inKg, totals.outMc, totals.outKg, totals.sisaMc, totals.sisaKg];
        lines.push(totalCols.map(escCsv).join(','));

        const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rekap-stok-packingan-${todayISO()}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('File CSV rekap berhasil diunduh.');
      }

      // ---------- Backup / Restore JSON ----------
      function downloadBackupJson() {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup-stokpack-${todayISO()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('File backup JSON berhasil diunduh.');
      }

      // ---------- Bind Events ----------
      function bindEvents() {
        // Sidebar toggle (via logo)
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.getElementById('mainContent');
        const backdrop = document.getElementById('sidebarBackdrop');
        const headerLogoBtn = document.getElementById('toggleSidebarBtn');

        const toggleSidebar = () => {
          if (window.innerWidth < 1024) {
            sidebar.classList.toggle('-translate-x-full');
            backdrop.classList.toggle('hidden');
          } else {
            const willHide = sidebar.classList.contains('lg:translate-x-0');
            sidebar.classList.toggle('lg:translate-x-0', !willHide);
            sidebar.classList.toggle('lg:-translate-x-full', willHide);
            mainContent.classList.toggle('lg:ml-60', !willHide);
            headerLogoBtn.classList.toggle('lg:hidden', !willHide);
            setTimeout(() => window.dispatchEvent(new Event('resize')), 220);
          }
        };

        headerLogoBtn.addEventListener('click', toggleSidebar);
        document.getElementById('sidebarLogoBtn').addEventListener('click', toggleSidebar);
        document.getElementById('closeSidebarBtn').addEventListener('click', () => {
          sidebar.classList.add('-translate-x-full');
          backdrop.classList.add('hidden');
        });
        backdrop.addEventListener('click', () => {
          sidebar.classList.add('-translate-x-full');
          backdrop.classList.add('hidden');
        });

        // Navigation buttons
        document.querySelectorAll('[data-tab]').forEach(btn => {
          btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });
        document.querySelectorAll('[data-goto]').forEach(btn => {
          btn.addEventListener('click', () => switchTab(btn.dataset.goto));
        });
        document.getElementById('quickAddPackingBtn').addEventListener('click', () => switchTab('packing'));
        document.getElementById('quickAddKeluarBtn').addEventListener('click', () => switchTab('keluar'));

        // Modal close buttons
        document.querySelectorAll('[data-close-modal]').forEach(btn => {
          btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
        });
        document.getElementById('confirmOkBtn').addEventListener('click', () => {
          const extraCb = document.getElementById('confirmExtraCheckbox');
          const checked = !!(extraCb && extraCb.checked);
          if (typeof pendingConfirmAction === 'function') pendingConfirmAction(checked);
          pendingConfirmAction = null;
          if (extraCb) extraCb.checked = false;
          const extraWrap = document.getElementById('confirmExtraWrap');
          if (extraWrap) extraWrap.classList.add('hidden');
          closeModal('confirmModal');
        });

        // Packing multi-input form
        document.getElementById('addMultiRowBtn').addEventListener('click', () => addMultiPackRow());
        document.getElementById('addMulti5RowsBtn').addEventListener('click', () => {
          for (let i = 0; i < 5; i++) addMultiPackRow();
        });
        const updateDynamicSizeDatalist = (tr) => {
          const sizeDl = document.getElementById('productSizeSuggestions');
          if (!sizeDl || !tr) return;
          const code = (tr.querySelector('[data-field="productCode"]')?.value || '').trim().toLowerCase();
          const name = (tr.querySelector('[data-field="product"]')?.value || '').trim().toLowerCase();
          let sizes = [];
          if (code) {
            sizes = (state.products || [])
              .filter(p => String(p.code || '').trim().toLowerCase() === code)
              .map(p => (p.size || '').trim())
              .filter(Boolean);
          } else if (name) {
            sizes = (state.products || [])
              .filter(p => String(p.name || '').trim().toLowerCase() === name)
              .map(p => (p.size || '').trim())
              .filter(Boolean);
          }
          if (sizes.length === 0) {
            sizes = [
              ...(state.products || []).map(p => (p.size || '').trim()),
              ...state.packings.map(p => (p.size || '').trim())
            ].filter(Boolean);
          }
          sizeDl.innerHTML = [...new Set(sizes)].sort().map(s => `<option value="${esc(s)}"></option>`).join('');
        };
        // Dukungan rumus ala Excel (=7+7+8+9+4, +, -, *, /, kurung) pada input Packingan & Stok Keluar
        ['multiPackBody', 'multiOutBody'].forEach(bodyId => {
          const el = document.getElementById(bodyId);
          if (!el) return;
          el.addEventListener('keydown', e => {
            if (e.key === 'Enter' && e.target.matches('input[data-formula="1"]')) {
              e.preventDefault();
              applyFormulaToInput(e.target);
              e.target.blur();
            }
          });
          el.addEventListener('focusout', e => {
            if (e.target.matches('input[data-formula="1"]')) {
              applyFormulaToInput(e.target);
            }
          });
        });
        document.getElementById('multiPackBody').addEventListener('focusin', e => {
          if (e.target.dataset.field === 'size') updateDynamicSizeDatalist(e.target.closest('tr'));
        });
        document.getElementById('multiOutBody').addEventListener('focusin', e => {
          if (e.target.dataset.field === 'size') updateDynamicSizeDatalist(e.target.closest('tr'));
        });
        document.getElementById('multiPackBody').addEventListener('input', e => {
          const tr = e.target.closest('tr');
          if (!tr) return;
          const field = e.target.dataset.field;
          const rawVal = String(e.target.value || '').trim();
          const isTypingFormula = e.target.matches('input[data-formula="1"]') && (rawVal.startsWith('=') || /[+\-*/×÷()]/.test(rawVal.replace(/^-/, '')));
          if (isTypingFormula) return;
          const unit = (tr.querySelector('[data-field="unit"]')?.value || 'MC').trim();
          const isMc = unit.toUpperCase() === 'MC';
          if (isMc && (field === 'cartons' || field === 'kgPerCarton')) {
            const mc = parseFloat(tr.querySelector('[data-field="cartons"]').value) || 0;
            const per = parseFloat(tr.querySelector('[data-field="kgPerCarton"]').value) || 0;
            if (mc > 0 && per > 0) {
              tr.querySelector('[data-field="totalKg"]').value = Math.round(mc * per * 100) / 100;
            }
          }
          updateMultiPackSummary();
        });
        document.getElementById('multiPackBody').addEventListener('change', e => {
          const tr = e.target.closest('tr');
          if (!tr) return;
          const field = e.target.dataset.field;
          const codeInp = tr.querySelector('[data-field="productCode"]');
          const prodInp = tr.querySelector('[data-field="product"]');
          const sizeInp = tr.querySelector('[data-field="size"]');
          const unitSel = tr.querySelector('[data-field="unit"]');
          const perInp = tr.querySelector('[data-field="kgPerCarton"]');
          const mcInp = tr.querySelector('[data-field="cartons"]');
          const totalInp = tr.querySelector('[data-field="totalKg"]');

          if (field === 'unit') {
            syncPackRowMode(tr);
            const isMcNow = (unitSel.value || 'MC').trim().toUpperCase() === 'MC';
            if (isMcNow) {
              const mc = parseFloat(mcInp.value) || 0;
              const per = parseFloat(perInp.value) || 0;
              if (mc > 0 && per > 0) totalInp.value = Math.round(mc * per * 100) / 100;
            } else {
              totalInp.focus();
              showToast(`Kemasan ${unitSel.value}: silakan isi Total (kg) secara manual.`, 'info');
            }
            updateMultiPackSummary();
            return;
          }

          let match = null;
          if (field === 'productCode') {
            const c = e.target.value.trim().toLowerCase();
            const matches = c ? (state.products || []).filter(p => String(p.code || '').trim().toLowerCase() === c) : [];
            if (matches.length === 1) {
              match = matches[0];
              prodInp.value = match.name || '';
              sizeInp.value = match.size || '';
              if (match.stdKg > 0) perInp.value = match.stdKg;
            } else if (matches.length > 1) {
              match = matches[0];
              prodInp.value = match.name || '';
              const curSize = sizeInp.value.trim().toLowerCase();
              const exactSize = matches.find(p => String(p.size || '').trim().toLowerCase() === curSize);
              if (exactSize) {
                match = exactSize;
                if (match.stdKg > 0) perInp.value = match.stdKg;
              } else {
                sizeInp.value = '';
                if (match.stdKg > 0 && !perInp.value) perInp.value = match.stdKg;
                showToast(`Kode ${e.target.value.trim().toUpperCase()} punya ${matches.length} size. Silakan pilih di kolom Size atau klik "+ Size".`, 'info');
              }
            }
          } else if (field === 'product' || field === 'size') {
            const c = codeInp.value.trim().toLowerCase();
            const pName = prodInp.value.trim().toLowerCase();
            const pSize = sizeInp.value.trim().toLowerCase();
            match = (state.products || []).find(p =>
              c && String(p.code || '').trim().toLowerCase() === c &&
              String(p.size || '').trim().toLowerCase() === pSize
            ) || (state.products || []).find(p =>
              String(p.name || '').trim().toLowerCase() === pName &&
              String(p.size || '').trim().toLowerCase() === pSize
            ) || (state.products || []).find(p => String(p.name || '').trim().toLowerCase() === pName);
            if (match) {
              if (!codeInp.value.trim() && match.code) codeInp.value = match.code;
              if (field === 'size' && !prodInp.value.trim() && match.name) prodInp.value = match.name;
              if (field === 'product' && !sizeInp.value.trim() && match.size) sizeInp.value = match.size;
              if (match.stdKg > 0 && (field === 'size' || !perInp.value)) perInp.value = match.stdKg;
            }
          }
          if (match) {
            if (match.unit && unitSel) {
              const u = String(match.unit).trim();
              if (u && !Array.from(unitSel.options).some(opt => opt.value === u)) {
                const opt = document.createElement('option');
                opt.value = u;
                opt.textContent = u;
                unitSel.appendChild(opt);
              }
              if (u) {
                unitSel.value = u;
                syncPackRowMode(tr);
              }
            }
            const isMc = (unitSel?.value || 'MC').trim().toUpperCase() === 'MC';
            if (isMc) {
              const mc = parseFloat(mcInp.value) || 0;
              const per = parseFloat(perInp.value) || 0;
              if (mc > 0 && per > 0) {
                totalInp.value = Math.round(mc * per * 100) / 100;
              }
            }
          }
          updateMultiPackSummary();
        });
        document.getElementById('multiPackBody').addEventListener('click', e => {
          const addSizeBtn = e.target.closest('button[data-action="add-size-row"]');
          if (addSizeBtn) {
            const tr = addSizeBtn.closest('tr');
            const curUnit = (tr.querySelector('[data-field="unit"]')?.value || 'MC').trim();
            const isMc = curUnit.toUpperCase() === 'MC';
            const newTr = addMultiPackRow({
              productCode: tr.querySelector('[data-field="productCode"]').value,
              product: tr.querySelector('[data-field="product"]').value,
              size: '',
              unit: curUnit,
              cartons: '',
              kgPerCarton: isMc ? tr.querySelector('[data-field="kgPerCarton"]').value : '',
              totalKg: ''
            }, tr);
            const sizeInp = newTr.querySelector('[data-field="size"]');
            if (sizeInp) {
              updateDynamicSizeDatalist(newTr);
              sizeInp.focus();
            }
            showToast('Baris size baru ditambahkan di bawah barang ini.', 'info');
            return;
          }
          const btn = e.target.closest('button[data-action="remove-multi-row"]');
          if (!btn) return;
          const tbody = document.getElementById('multiPackBody');
          if (tbody.querySelectorAll('tr').length <= 1) {
            showToast('Minimal harus ada 1 baris input.', 'warning');
            return;
          }
          btn.closest('tr').remove();
          renumberMultiRows();
          updateMultiPackSummary();
        });
        document.getElementById('packingForm').addEventListener('submit', handlePackingSubmit);
        document.getElementById('cancelPackingEditBtn').addEventListener('click', resetPackingForm);

        // Packing filters
        document.getElementById('packingSearch').addEventListener('input', renderPackingTable);
        document.getElementById('packingOwnerFilter').addEventListener('change', renderPackingTable);
        document.getElementById('packingStatusFilter').addEventListener('change', renderPackingTable);

        // Packing row actions (delegated)
        document.getElementById('packingSelectAll')?.addEventListener('change', e => {
          if (e.target.checked) lastVisiblePackingIds.forEach(id => selectedPackingIds.add(id));
          else lastVisiblePackingIds.forEach(id => selectedPackingIds.delete(id));
          renderPackingTable();
        });
        document.getElementById('packingClearSelectBtn')?.addEventListener('click', () => {
          selectedPackingIds.clear();
          renderPackingTable();
        });
        document.getElementById('packingBulkDeleteBtn')?.addEventListener('click', () => {
          const ids = [...selectedPackingIds];
          if (ids.length === 0) return;
          const deletableIds = [];
          let blockedCount = 0;
          ids.forEach(id => {
            const pk = state.packings.find(p => p.id === id);
            if (!pk) return;
            const b = getPackingBalance(id);
            if (b.outKg > 0.001 || b.outCartons > 0) blockedCount++;
            else deletableIds.push(id);
          });
          if (deletableIds.length === 0) {
            showToast(`Tidak dapat dihapus: ${blockedCount} baris terpilih sudah memiliki transaksi stok keluar.`, 'warning');
            return;
          }
          const skipNote = blockedCount > 0 ? ` (${blockedCount} baris yang sudah ada stok keluar akan dilewati otomatis).` : '';
          askConfirm(
            'Hapus Cepat Hasil Packingan',
            `Hapus permanen ${deletableIds.length} baris hasil packingan yang dipilih?${skipNote}`,
            () => {
              const delSet = new Set(deletableIds);
              state.packings = state.packings.filter(p => !delSet.has(p.id));
              selectedPackingIds.clear();
              saveState();
              renderAll();
              showToast(`${deletableIds.length} baris hasil packingan berhasil dihapus${blockedCount ? ` (${blockedCount} dilewati karena ada stok keluar)` : ''}.`);
            }
          );
        });
        document.getElementById('packingTableBody').addEventListener('change', e => {
          const cb = e.target.closest('input[data-packing-select]');
          if (!cb) return;
          const id = cb.dataset.packingSelect;
          if (cb.checked) selectedPackingIds.add(id);
          else selectedPackingIds.delete(id);
          const tr = cb.closest('tr');
          if (tr) {
            tr.classList.toggle('bg-rose-50/40', cb.checked);
            tr.classList.toggle('hover:bg-slate-50/80', !cb.checked);
          }
          updatePackingBulkBar();
        });
        document.getElementById('packingTableBody').addEventListener('click', e => {
          const btn = e.target.closest('button[data-action]');
          if (!btn) return;
          const id = btn.dataset.id;
          if (btn.dataset.action === 'edit-packing') {
            const pk = state.packings.find(p => p.id === id);
            if (!pk) return;
            document.getElementById('packingEditId').value = pk.id;
            document.getElementById('packDate').value = pk.date;
            document.getElementById('packOwner').value = pk.ownerId;
            document.getElementById('packNotes').value = pk.notes || '';
            document.getElementById('multiRowControls').classList.add('hidden');
            document.getElementById('multiPackBody').innerHTML = '';
            addMultiPackRow({
              productCode: getProductCode(pk) === '-' ? '' : getProductCode(pk),
              product: pk.product,
              size: pk.size || '',
              unit: pk.unit || 'MC',
              cartons: pk.cartons,
              kgPerCarton: pk.kgPerCarton || '',
              totalKg: pk.totalKg
            });
            document.getElementById('packingFormTitle').textContent = `Edit Data Packingan (${pk.product})`;
            document.getElementById('cancelPackingEditBtn').classList.remove('hidden');
            updateMultiPackSummary();
            scheduleLucideIcons();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else if (btn.dataset.action === 'delete-packing') {
            const pk = state.packings.find(p => p.id === id);
            if (!pk) return;
            askConfirm('Hapus Data Packingan', `Hapus catatan hasil packingan ${pk.product} (${fmtDate(pk.date)})?`, () => {
              state.packings = state.packings.filter(p => p.id !== id);
              saveState();
              renderAll();
              showToast(`Data ${pk.product} berhasil dihapus.`);
            });
          }
        });

        // Outbound multi-input form
        document.getElementById('outOwner').addEventListener('change', updateAllOutRowStockHints);
        document.getElementById('addMultiOutRowBtn').addEventListener('click', () => addMultiOutRow());
        document.getElementById('addMultiOut5RowsBtn').addEventListener('click', () => {
          for (let i = 0; i < 5; i++) addMultiOutRow();
        });
        document.getElementById('multiOutBody').addEventListener('input', e => {
          const tr = e.target.closest('tr');
          if (!tr) return;
          const field = e.target.dataset.field;
          if (field === 'cartons' || field === 'kgPerCarton') {
            const mc = parseFloat(tr.querySelector('[data-field="cartons"]').value) || 0;
            const per = parseFloat(tr.querySelector('[data-field="kgPerCarton"]').value) || 0;
            if (mc > 0 && per > 0) {
              tr.querySelector('[data-field="totalKg"]').value = Math.round(mc * per * 100) / 100;
            }
          }
          if (field === 'productCode' || field === 'product' || field === 'size') {
            updateAllOutRowStockHints();
          }
          updateMultiOutSummary();
        });
        document.getElementById('multiOutBody').addEventListener('change', e => {
          const tr = e.target.closest('tr');
          if (!tr) return;
          const field = e.target.dataset.field;
          const codeInp = tr.querySelector('[data-field="productCode"]');
          const prodInp = tr.querySelector('[data-field="product"]');
          const sizeInp = tr.querySelector('[data-field="size"]');
          const perInp = tr.querySelector('[data-field="kgPerCarton"]');
          const mcInp = tr.querySelector('[data-field="cartons"]');

          let match = null;
          if (field === 'productCode') {
            const c = e.target.value.trim().toLowerCase();
            const matches = c ? (state.products || []).filter(p => String(p.code || '').trim().toLowerCase() === c) : [];
            if (matches.length === 1) {
              match = matches[0];
              prodInp.value = match.name || '';
              sizeInp.value = match.size || '';
              if (match.stdKg > 0) perInp.value = match.stdKg;
            } else if (matches.length > 1) {
              match = matches[0];
              prodInp.value = match.name || '';
              const curSize = sizeInp.value.trim().toLowerCase();
              const exactSize = matches.find(p => String(p.size || '').trim().toLowerCase() === curSize);
              if (exactSize) {
                match = exactSize;
                if (match.stdKg > 0) perInp.value = match.stdKg;
              } else {
                sizeInp.value = '';
                if (match.stdKg > 0 && !perInp.value) perInp.value = match.stdKg;
                showToast(`Kode ${e.target.value.trim().toUpperCase()} punya ${matches.length} size. Silakan pilih di kolom Size.`, 'info');
              }
            }
          } else if (field === 'product' || field === 'size') {
            const c = codeInp.value.trim().toLowerCase();
            const pName = prodInp.value.trim().toLowerCase();
            const pSize = sizeInp.value.trim().toLowerCase();
            match = (state.products || []).find(p =>
              c && String(p.code || '').trim().toLowerCase() === c &&
              String(p.size || '').trim().toLowerCase() === pSize
            ) || (state.products || []).find(p =>
              String(p.name || '').trim().toLowerCase() === pName &&
              String(p.size || '').trim().toLowerCase() === pSize
            ) || (state.products || []).find(p => String(p.name || '').trim().toLowerCase() === pName);
            if (match) {
              if (!codeInp.value.trim() && match.code) codeInp.value = match.code;
              if (field === 'size' && !prodInp.value.trim() && match.name) prodInp.value = match.name;
              if (field === 'product' && !sizeInp.value.trim() && match.size) sizeInp.value = match.size;
              if (match.stdKg > 0 && (field === 'size' || !perInp.value)) perInp.value = match.stdKg;
            }
          }
          if (match) {
            const mc = parseFloat(mcInp.value) || 0;
            const per = parseFloat(perInp.value) || 0;
            if (mc > 0 && per > 0) {
              tr.querySelector('[data-field="totalKg"]').value = Math.round(mc * per * 100) / 100;
            }
          }
          updateAllOutRowStockHints();
          updateMultiOutSummary();
        });
        document.getElementById('multiOutBody').addEventListener('click', e => {
          const addSizeBtn = e.target.closest('button[data-action="add-out-size-row"]');
          if (addSizeBtn) {
            const tr = addSizeBtn.closest('tr');
            const newTr = addMultiOutRow({
              productCode: tr.querySelector('[data-field="productCode"]').value,
              product: tr.querySelector('[data-field="product"]').value,
              size: '',
              cartons: '',
              kgPerCarton: tr.querySelector('[data-field="kgPerCarton"]').value,
              kg: ''
            }, tr);
            const sizeInp = newTr.querySelector('[data-field="size"]');
            if (sizeInp) {
              updateDynamicSizeDatalist(newTr);
              sizeInp.focus();
            }
            showToast('Baris size baru ditambahkan di bawah barang ini.', 'info');
            return;
          }
          const btn = e.target.closest('button[data-action="remove-multi-out-row"]');
          if (!btn) return;
          const tbody = document.getElementById('multiOutBody');
          if (tbody.querySelectorAll('tr').length <= 1) {
            showToast('Minimal harus ada 1 baris input.', 'warning');
            return;
          }
          btn.closest('tr').remove();
          renumberMultiOutRows();
          updateMultiOutSummary();
        });
        document.getElementById('keluarForm').addEventListener('submit', handleKeluarSubmit);
        document.getElementById('cancelKeluarEditBtn').addEventListener('click', resetKeluarForm);

        // Outbound filters & edit/delete
        document.getElementById('keluarSearch').addEventListener('input', renderKeluarTable);
        document.getElementById('keluarOwnerFilter').addEventListener('change', renderKeluarTable);
        document.getElementById('keluarTableBody').addEventListener('click', e => {
          const btn = e.target.closest('button[data-action]');
          if (!btn) return;
          if (btn.dataset.action === 'preview-invoice') {
            const docNo = btn.dataset.docno;
            if (!docNo) return;
            let inv = null;
            try {
              const rawCache = localStorage.getItem('mjm_cloud_rekap_cache_v1');
              if (rawCache) {
                const list = JSON.parse(rawCache);
                if (Array.isArray(list)) {
                  inv = list.find(x => String(x.invNumber || '').trim().toLowerCase() === String(docNo).trim().toLowerCase());
                }
              }
            } catch (_) {}

            const titleEl = document.getElementById('iqpTitle');
            const bodyEl = document.getElementById('iqpBody');
            const openBtn = document.getElementById('iqpOpenBtn');
            if (titleEl) titleEl.textContent = docNo;
            if (openBtn) {
              openBtn.onclick = () => {
                closeModal('invoiceQuickPreviewModal');
                if (window.MJMBridge && typeof window.MJMBridge.emit === 'function') {
                  try { localStorage.setItem('mjm_pending_open_invoice_v1', docNo); } catch (_) {}
                  window.MJMBridge.emit('OPEN_INVOICE', { invNumber: docNo }, 'stockpack');
                }
              };
            }
            if (bodyEl) {
              if (!inv) {
                bodyEl.innerHTML = `<div class="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-3 text-amber-800 text-xs leading-relaxed">Ringkasan invoice <strong>${esc(docNo)}</strong> belum tersedia di cache lokal. Klik <strong>Buka di Invoice</strong> untuk melihat detailnya langsung.</div>`;
              } else {
                const status = String(inv.status || 'Belum Lunas');
                const statusCls = status.toLowerCase().includes('lunas') && !status.toLowerCase().includes('belum')
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  : (status.toLowerCase().includes('dp') || status.toLowerCase().includes('sebagian')
                    ? 'bg-amber-100 text-amber-800 border-amber-200'
                    : 'bg-rose-100 text-rose-800 border-rose-200');
                const currSym = inv.currency === 'USD' ? '$' : 'Rp';
                const fmtMoney = v => Number(v || 0).toLocaleString(inv.currency === 'USD' ? 'en-US' : 'id-ID', { minimumFractionDigits: inv.currency === 'USD' ? 2 : 0, maximumFractionDigits: 2 });
                const rowsHtml = [];
                (Array.isArray(inv.items) ? inv.items : []).forEach(grp => {
                  const pName = grp.name || grp.productName || '-';
                  const vars = Array.isArray(grp.variants) && grp.variants.length ? grp.variants : [grp];
                  vars.forEach(v => {
                    const spec = v.spec || v.size ? ` (${esc(v.spec || v.size)})` : '';
                    const qty = Number(v.qty || 0);
                    const mn = Number(v.manualNetWeight || 0);
                    const wLabel = qty > 0 ? `${qty} ${esc(v.unit || 'Box')}` : (mn > 0 ? `${mn} Kg` : '-');
                    rowsHtml.push(`<div class="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 last:border-0"><span class="font-medium text-slate-800 truncate">${esc(pName)}${spec}</span><span class="text-slate-500 whitespace-nowrap tabular-nums">${wLabel}</span></div>`);
                  });
                });
                bodyEl.innerHTML = `
                  <div class="grid grid-cols-2 gap-2.5">
                    <div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                      <div class="text-[10px] font-semibold uppercase text-slate-400">Buyer / Customer</div>
                      <div class="font-bold text-slate-900 mt-0.5 truncate">${esc(inv.custName || '-')}</div>
                    </div>
                    <div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                      <div class="text-[10px] font-semibold uppercase text-slate-400">Tanggal</div>
                      <div class="font-bold text-slate-900 mt-0.5">${esc(inv.invDate || inv.date || '-')}</div>
                    </div>
                  </div>
                  <div class="flex items-center justify-between rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5">
                    <div>
                      <div class="text-[10px] font-semibold uppercase text-sky-600">Total Tagihan</div>
                      <div class="text-sm font-extrabold text-sky-900 tabular-nums">${currSym} ${fmtMoney(inv.grandTotal)}</div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusCls}">${esc(status)}</span>
                  </div>
                  <div>
                    <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Daftar Item (${rowsHtml.length})</div>
                    <div class="rounded-xl border border-slate-200 bg-white px-3 py-1">${rowsHtml.join('') || '<div class="py-2 text-slate-400">Tidak ada item.</div>'}</div>
                  </div>
                `;
              }
            }
            openModal('invoiceQuickPreviewModal');
            scheduleLucideIcons();
            return;
          }
          if (btn.dataset.action === 'open-invoice') {
            const docNo = btn.dataset.docno;
            if (docNo && window.MJMBridge && typeof window.MJMBridge.emit === 'function') {
              try { localStorage.setItem('mjm_pending_open_invoice_v1', docNo); } catch (_) {}
              window.MJMBridge.emit('OPEN_INVOICE', { invNumber: docNo }, 'stockpack');
            }
            return;
          }
          const id = btn.dataset.id;
          const ob = state.outbounds.find(o => o.id === id);
          if (!ob) return;
          const info = getOutboundInfo(ob);
          if (btn.dataset.action === 'edit-keluar') {
            document.getElementById('keluarEditId').value = ob.id;
            document.getElementById('outDate').value = ob.date;
            document.getElementById('outOwner').value = info.ownerId;
            document.getElementById('outDestination').value = ob.destination || '';
            document.getElementById('outNotes').value = ob.notes || '';
            document.getElementById('multiOutRowControls').classList.add('hidden');
            document.getElementById('multiOutBody').innerHTML = '';
            addMultiOutRow({
              productCode: info.productCode === '-' ? '' : info.productCode,
              product: info.product,
              size: info.size || '',
              cartons: ob.cartons,
              kgPerCarton: ob.kgPerCarton || (ob.cartons > 0 ? Math.round((ob.kg / ob.cartons) * 100) / 100 : ''),
              kg: ob.kg
            });
            document.getElementById('keluarFormTitle').textContent = `Edit Stok Keluar (${info.product})`;
            document.getElementById('cancelKeluarEditBtn').classList.remove('hidden');
            updateMultiOutSummary();
            updateAllOutRowStockHints();
            scheduleLucideIcons();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else if (btn.dataset.action === 'delete-keluar') {
            const isFromInvoice = ob.source === 'invoice' || String(ob.id || '').startsWith('inv_out_') || /^INV\./i.test(String(ob.docNo || '').trim());
            const docLabel = String(ob.docNo || '').trim() || '-';
            const confirmTitle = isFromInvoice
              ? `Hapus Stok Keluar dari Invoice?`
              : 'Hapus Transaksi Keluar';
            const confirmMsg = isFromInvoice
              ? `Transaksi ${info.product} (${fmtKg(ob.kg)} kg) ini berasal otomatis dari Invoice ${docLabel}. Secara bawaan, menghapus di sini hanya mengembalikan saldo di StockPack.`
              : `Hapus pengeluaran ${info.product} (${fmtKg(ob.kg)} kg) ke ${ob.destination}? Sisa stok akan dikembalikan otomatis.`;
            askConfirm(
              confirmTitle,
              confirmMsg,
              (alsoDeleteInvoice) => {
                if (isFromInvoice && alsoDeleteInvoice && docLabel !== '-') {
                  const normInv = docLabel.toLowerCase();
                  const safeInvPrefix = 'inv_out_' + docLabel.replace(/[^a-zA-Z0-9]/g, '') + '_';
                  // Hapus seluruh riwayat keluar & stok masuk otomatis milik invoice ini
                  state.outbounds = state.outbounds.filter(o => {
                    const docMatch = String(o.docNo || '').trim().toLowerCase() === normInv;
                    const idMatch = safeInvPrefix.length > 9 && String(o.id || '').startsWith(safeInvPrefix);
                    return !(docMatch || idMatch);
                  });
                  if (Array.isArray(state.packings)) {
                    state.packings = state.packings.filter(pk => !(pk.source === 'invoice_auto_in' && String(pk.refDocNo || '').trim().toLowerCase() === normInv));
                  }
                  // Hapus dari cache lokal rekap invoice agar langsung hilang walau modul Invoice belum dibuka
                  try {
                    const cacheKey = 'mjm_cloud_rekap_cache_v1';
                    const rawCache = localStorage.getItem(cacheKey);
                    if (rawCache) {
                      const list = JSON.parse(rawCache);
                      if (Array.isArray(list)) {
                        const filtered = list.filter(x => String(x.invNumber || '').trim().toLowerCase() !== normInv);
                        localStorage.setItem(cacheKey, JSON.stringify(filtered));
                      }
                    }
                  } catch (_) {}
                  // Perbarui Log Potong Stok di Portal Hub
                  try {
                    const LOG_KEY = 'mjm_stock_deduction_log_v1';
                    const logRaw = localStorage.getItem(LOG_KEY);
                    const logList = logRaw ? JSON.parse(logRaw) : [];
                    if (Array.isArray(logList)) {
                      let changed = false;
                      logList.forEach(entry => {
                        if (String(entry.invNumber || '').trim().toLowerCase() === normInv && !entry.reverted) {
                          entry.reverted = true;
                          entry.revertedAt = new Date().toISOString();
                          changed = true;
                        }
                      });
                      if (changed) localStorage.setItem(LOG_KEY, JSON.stringify(logList));
                    }
                  } catch (_) {}
                  saveState();
                  renderAll();
                  if (window.MJMBridge && typeof window.MJMBridge.emit === 'function') {
                    window.MJMBridge.emit('INVOICE_DELETE_REQUESTED', { invNumber: docLabel }, 'stockpack');
                  }
                  showToast(`Riwayat keluar & Rekap Invoice ${docLabel} berhasil dihapus; saldo stok dikembalikan.`);
                } else {
                  state.outbounds = state.outbounds.filter(o => o.id !== id);
                  saveState();
                  renderAll();
                  showToast(isFromInvoice
                    ? `Riwayat keluar Invoice ${docLabel} dihapus dari StockPack & saldo dikembalikan (Rekap Invoice tetap aman).`
                    : 'Transaksi keluar dihapus & saldo dikembalikan.');
                }
              },
              isFromInvoice && docLabel !== '-'
                ? { checkboxLabel: `Hapus juga Rekap Invoice ${docLabel} (seluruh item & stok masuk otomatisnya)`, checkboxDefault: false }
                : undefined
            );
          }
        });

        // Rekap controls
        loadActiveOnlyPref();
        ['rekapGroupBy', 'rekapOwnerFilter', 'rekapStartDate', 'rekapEndDate'].forEach(id => {
          document.getElementById(id).addEventListener('change', renderRekap);
        });
        document.getElementById('rekapProductFilterBtn')?.addEventListener('click', e => {
          e.stopPropagation();
          document.getElementById('rekapProductFilterMenu')?.classList.toggle('hidden');
        });
        document.getElementById('rekapProductFilterMenu')?.addEventListener('click', e => e.stopPropagation());
        document.getElementById('rekapProductFilterList')?.addEventListener('change', e => {
          const cb = e.target.closest('input[data-rekap-prod]');
          if (!cb) return;
          const k = cb.dataset.rekapProd;
          if (cb.checked) rekapSelectedProducts.add(k);
          else rekapSelectedProducts.delete(k);
          updateRekapProductFilterLabel();
          renderRekap();
        });
        document.getElementById('rekapProdSelectAllBtn')?.addEventListener('click', () => {
          rekapAllProductNames.forEach(n => rekapSelectedProducts.add(n.toLowerCase()));
          renderRekapProductFilterOptions();
          renderRekap();
        });
        document.getElementById('rekapProdClearBtn')?.addEventListener('click', () => {
          rekapSelectedProducts.clear();
          renderRekapProductFilterOptions();
          renderRekap();
        });
        document.addEventListener('click', e => {
          const wrap = document.getElementById('rekapProductFilterWrap');
          const menu = document.getElementById('rekapProductFilterMenu');
          if (wrap && menu && !wrap.contains(e.target)) menu.classList.add('hidden');
        });
        document.getElementById('rekapActiveOnlyFilter')?.addEventListener('change', e => {
          try { localStorage.setItem(ACTIVE_ONLY_STORAGE_KEY, e.target.checked ? 'true' : 'false'); } catch (err) {}
          renderRekap();
        });
        document.getElementById('openClosePeriodBtn')?.addEventListener('click', openClosePeriodModal);
        document.getElementById('openClosePeriodFromMenuBtn')?.addEventListener('click', () => {
          closeModal('dataModal');
          openClosePeriodModal();
        });
        document.getElementById('openArchiveModalBtn')?.addEventListener('click', openArchiveModal);
        document.getElementById('closePeriodOwner')?.addEventListener('change', renderClosePeriodPreview);
        document.getElementById('closePeriodCutoffDate')?.addEventListener('change', renderClosePeriodPreview);
        document.getElementById('confirmClosePeriodBtn')?.addEventListener('click', executeClosePeriod);
        document.getElementById('archiveModalBody')?.addEventListener('click', e => {
          const tog = e.target.closest('button[data-archive-toggle]');
          if (tog) {
            const target = document.getElementById(tog.dataset.archiveToggle);
            if (target) target.classList.toggle('hidden');
            return;
          }
          const rst = e.target.closest('button[data-archive-restore]');
          if (rst) {
            const label = rst.dataset.archiveRestore;
            askConfirm('Pulihkan Periode Arsip', `Kembalikan seluruh data pada periode "${label}" ke tampilan aktif?`, () => {
              restoreArchivePeriod(label);
            });
          }
        });
        document.getElementById('resetRekapFilterBtn').addEventListener('click', () => {
          document.getElementById('rekapGroupBy').value = 'owner_product';
          document.getElementById('rekapOwnerFilter').value = 'all';
          rekapSelectedProducts.clear();
          renderRekapProductFilterOptions();
          document.getElementById('rekapStartDate').value = '';
          document.getElementById('rekapEndDate').value = '';
          renderRekap();
        });
        document.getElementById('exportRekapCsvBtn').addEventListener('click', exportRekapCsv);
        document.getElementById('exportRincianCsvBtn').addEventListener('click', exportRincianCsv);
        function buildPreviewHeader(title, subtitle) {
          const nowStr = new Date().toLocaleString('id-ID', {
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
          });
          return `
            <div class="border-b-2 border-slate-900 pb-3 mb-4 flex items-end justify-between gap-4">
              <div class="min-w-0">
                <div class="text-[10px] font-bold tracking-widest text-sky-700 uppercase mb-0.5">StokPack • Laporan Gudang</div>
                <h2 class="text-[17px] font-extrabold leading-snug tracking-tight text-slate-900 uppercase">${esc(title)}</h2>
                <p class="text-[11px] text-slate-600 mt-0.5">${esc(subtitle)}</p>
              </div>
              <div class="text-right text-[10.5px] text-slate-600 shrink-0 border border-slate-300 bg-slate-50 rounded-md px-2.5 py-1.5" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                <div class="font-bold text-slate-800 uppercase tracking-wide text-[9.5px]">Dicetak</div>
                <div class="tabular-nums whitespace-nowrap">${esc(nowStr)}</div>
              </div>
            </div>
          `;
        }

        function buildSignatureFooter() {
          return `
            <div class="grid grid-cols-2 gap-8 pt-10 text-xs text-slate-700" style="break-inside: avoid;">
              <div class="text-center">
                <div class="font-semibold">Dibuat Oleh,</div>
                <div class="h-16"></div>
                <div class="inline-block border-t border-slate-500 pt-1 px-8 font-medium">Admin / Petugas Gudang</div>
              </div>
              <div class="text-center">
                <div class="font-semibold">Mengetahui,</div>
                <div class="h-16"></div>
                <div class="inline-block border-t border-slate-500 pt-1 px-8 font-medium">Pimpinan / Pemilik</div>
              </div>
            </div>
          `;
        }

        let currentPreviewMode = 'rekap';
        let currentPreviewLayout = 'matrix'; // default to clean horizontal dates like user reference!

        function setPreviewLayout(layout) {
          currentPreviewLayout = layout;
          const vBtn = document.getElementById('layoutVerticalBtn');
          const mBtn = document.getElementById('layoutMatrixBtn');
          if (layout === 'matrix') {
            mBtn.className = 'px-2.5 py-1.5 rounded-lg bg-sky-600 text-white transition';
            vBtn.className = 'px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition';
          } else {
            vBtn.className = 'px-2.5 py-1.5 rounded-lg bg-sky-600 text-white transition';
            mBtn.className = 'px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition';
          }
          openPrintPreview(currentPreviewMode, true);
        }

        function applyPrintOrientation(isLandscape, colCount = 0) {
          let styleEl = document.getElementById('dynamicPrintPageStyle');
          if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = 'dynamicPrintPageStyle';
            document.head.appendChild(styleEl);
          }
          styleEl.textContent = isLandscape
            ? '@page { size: 330mm 215mm; margin: 8mm 10mm; }'
            : '@page { size: 215mm 330mm; margin: 8mm 10mm; }';

          const paper = document.getElementById('printPreviewPaper');
          if (paper) {
            paper.classList.toggle('preview-landscape', isLandscape);
            paper.classList.toggle('max-w-[330mm]', isLandscape);
            paper.classList.toggle('max-w-[215mm]', !isLandscape);
            paper.classList.toggle('min-h-[180mm]', isLandscape);
            paper.classList.toggle('min-h-[260mm]', !isLandscape);
          }
          const lbl = document.getElementById('previewPaperSizeLabel');
          if (lbl) {
            lbl.textContent = isLandscape
              ? `F4 Lanskap Otomatis (330 × 215 mm${colCount ? ' • ' + colCount + ' sub-kolom' : ''})`
              : 'Ukuran kertas F4 Potret (215 × 330 mm)';
            lbl.className = isLandscape
              ? 'text-[11px] text-cyan-300 font-medium'
              : 'text-[11px] text-slate-400';
          }
          requestAnimationFrame(() => updatePreviewPageGuides(isLandscape));
        }

        function updatePreviewPageGuides(isLandscape) {
          const paper = document.getElementById('printPreviewPaper');
          if (!paper) return;
          paper.querySelectorAll('.preview-page-divider').forEach(el => el.remove());

          // Measure exact F4 printable height (minus 8mm top + 8mm bottom margin) in screen px
          const ruler = document.createElement('div');
          ruler.style.cssText = `position:fixed;top:-9999px;left:0;width:1px;height:${isLandscape ? '199mm' : '314mm'};visibility:hidden;pointer-events:none;`;
          document.body.appendChild(ruler);
          const pageInnerPx = ruler.getBoundingClientRect().height || (isLandscape ? 752 : 1187);
          const padRuler = document.createElement('div');
          padRuler.style.cssText = 'position:fixed;top:-9999px;left:0;width:1px;height:8mm;visibility:hidden;pointer-events:none;';
          document.body.appendChild(padRuler);
          const padTopPx = padRuler.getBoundingClientRect().height || 30;
          ruler.remove();
          padRuler.remove();

          const contentHeight = Math.max(0, paper.scrollHeight - padTopPx * 2);
          const pageCount = Math.max(1, Math.ceil((contentHeight - 6) / pageInnerPx));

          // Preview remains continuous (no overlay dividers); print splits cleanly across sheets.
          const lbl = document.getElementById('previewPaperSizeLabel');
          if (lbl && !lbl.textContent.includes('lembar')) {
            lbl.textContent = `${lbl.textContent} • ${pageCount} lembar`;
          } else if (lbl) {
            lbl.textContent = lbl.textContent.replace(/\s*•\s*\d+\s*lembar$/, ` • ${pageCount} lembar`);
          }
        }

        function openPrintPreview(mode, keepLayout = false) {
          const LAYUR_CODE_ORDER = ['YAAA', 'YAA', 'YPPP', 'YPP'];
          const getLayurCodeRank = (code) => {
            const c = String(code || '').trim().toUpperCase();
            const idx = LAYUR_CODE_ORDER.indexOf(c);
            return idx === -1 ? LAYUR_CODE_ORDER.length : idx;
          };
          const isLayurProduct = (name, code) => {
            const n = String(name || '').toUpperCase();
            const c = String(code || '').trim().toUpperCase();
            return n.includes('LAYUR') || LAYUR_CODE_ORDER.includes(c);
          };
          const compareLayurCode = (aName, aCode, bName, bCode) => {
            if (isLayurProduct(aName, aCode) && isLayurProduct(bName, bCode)) {
              const diff = getLayurCodeRank(aCode) - getLayurCodeRank(bCode);
              if (diff !== 0) return diff;
            }
            return 0;
          };
          const KDP_SIZE_ORDER = [
            '03-05 A', '05-1 A', '1-2 A', '2-4 A', '4 UP A',
            '03-05 B', '05-1 B', '1-2 B', '2-4 B', '4 UP B'
          ];
          const normalizeKdpSize = (size) => {
            return String(size || '')
              .trim()
              .toUpperCase()
              .replace(/\s+/g, ' ')
              .replace(/\b0\.3\b/g, '03')
              .replace(/\b0\.5\b/g, '05');
          };
          const getKdpSizeRank = (size) => {
            const s = normalizeKdpSize(size);
            const idx = KDP_SIZE_ORDER.indexOf(s);
            return idx === -1 ? KDP_SIZE_ORDER.length : idx;
          };
          const isKdpProduct = (name, code) => {
            const n = String(name || '').trim().toUpperCase();
            const c = String(code || '').trim().toUpperCase();
            return n.includes('KDP UTUH') || c === 'KDP' || n === 'KDP';
          };
          const compareKdpSize = (aName, aCode, aSize, bName, bCode, bSize) => {
            if (isKdpProduct(aName, aCode) && isKdpProduct(bName, bCode)) {
              const diff = getKdpSizeRank(aSize) - getKdpSizeRank(bSize);
              if (diff !== 0) return diff;
            }
            return 0;
          };
          let maxMatrixCols = 0;
          currentPreviewMode = mode;
          const layoutSwitchEl = document.getElementById('previewLayoutSwitch');
          if (layoutSwitchEl) {
            const showLayoutSwitch = (mode === 'rincian' || mode === 'pemilik');
            layoutSwitchEl.classList.toggle('hidden', !showLayoutSwitch);
            layoutSwitchEl.classList.toggle('inline-flex', showLayoutSwitch);
          }
          const prodSelectEl = document.getElementById('previewProductSelect');
          if (prodSelectEl) {
            prodSelectEl.classList.toggle('hidden', mode !== 'per_produk');
          }
          const showInOutWrap = document.getElementById('previewShowInOutWrap');
          if (showInOutWrap) {
            const canShowInOut = (mode === 'rincian');
            showInOutWrap.classList.toggle('hidden', !canShowInOut);
            showInOutWrap.classList.toggle('inline-flex', canShowInOut);
          }
          if (!keepLayout) {
            const vBtn = document.getElementById('layoutVerticalBtn');
            const mBtn = document.getElementById('layoutMatrixBtn');
            if (currentPreviewLayout === 'matrix') {
              mBtn.className = 'px-2.5 py-1.5 rounded-lg bg-sky-600 text-white transition';
              vBtn.className = 'px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition';
            } else {
              vBtn.className = 'px-2.5 py-1.5 rounded-lg bg-sky-600 text-white transition';
              mBtn.className = 'px-2.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition';
            }
          }
          renderRekap();
          renderPemilik();
          const container = document.getElementById('printPreviewBody');
          const modalTitle = document.getElementById('previewModalTitle');
          const ownerFilter = document.getElementById('rekapOwnerFilter').value || 'all';
        const matchProdFilter = matchRekapProductFilter;
          const startDate = document.getElementById('rekapStartDate').value || '';
          const endDate = document.getElementById('rekapEndDate').value || '';
          const periodLabel = (startDate || endDate)
            ? `Periode: ${startDate ? fmtDate(startDate) : 'Awal'} s/d ${endDate ? fmtDate(endDate) : 'Sekarang'}`
            : 'Semua Periode';

          const renderHorizontalDateMatrixByOwner = (ownerList, useRemainingOnly) => {
            const inRange = d => (!startDate || d >= startDate) && (!endDate || d <= endDate);
            const balMapMtx = computePackingBalances(useRemainingOnly ? '' : endDate);
            let grandMc = 0, grandKg = 0;
            const grandUnitMap = {};
            const formatMtxUnits = (map) => {
              const entries = Object.entries(map).filter(([, v]) => v > 0);
              if (entries.length === 0) return '';
              entries.sort((a, b) => (a[0] === 'MC' ? -1 : b[0] === 'MC' ? 1 : a[0].localeCompare(b[0])));
              return entries.map(([u, v]) => `${fmtInt(v)} ${esc(u)}`).join(', ');
            };

            const blocks = ownerList.map(o => {
              const showMtxInOut = !useRemainingOnly && Boolean(document.getElementById('previewShowInOutCheck')?.checked);
              const sourcePackings = state.packings
                .filter(p => !isArchived(p) && p.ownerId === o.id && matchProdFilter(p.product) && (useRemainingOnly ? true : inRange(p.date)))
                .map(p => {
                  const bal = balMapMtx[p.id] || { inCartons: 0, inKg: 0, outCartons: 0, outKg: 0, remCartons: 0, remKg: 0 };
                  const mc = useRemainingOnly ? bal.remCartons : (Number(p.cartons) || 0);
                  const kg = useRemainingOnly ? bal.remKg : (Number(p.totalKg) || 0);
                  return { p, mc, kg, outMc: bal.outCartons || 0, outKg: bal.outKg || 0, remMc: bal.remCartons || 0, remKg: bal.remKg || 0 };
                })
                .filter(x => x.mc > 0 || x.kg > 0.001);

              if (sourcePackings.length === 0) return '';

              // Unique dates sorted ascending DOWN rows
              const dates = [...new Set(sourcePackings.map(x => x.p.date))].sort((a, b) => a.localeCompare(b));

              // Unique items (Kode + Nama + Size) going ACROSS columns
              const itemMap = {};
              const cellMc = {};
              const cellItemKg = {};
              const cellKg = {};
              const ownerUnitMap = {};
              sourcePackings.forEach(({ p, mc, kg, outMc, outKg, remMc, remKg }) => {
                const code = getProductCode(p);
                const name = (p.product || '-').trim();
                const size = (p.size || '-').trim();
                const key = `${code}__${name.toLowerCase()}__${size.toLowerCase()}`;
                if (!itemMap[key]) {
                  itemMap[key] = { key, code, name, size, totalMc: 0, totalKg: 0, outMc: 0, outKg: 0, remMc: 0, remKg: 0, units: new Set() };
                }
                if (mc > 0) {
                  const uLbl = (p.unit && String(p.unit).trim()) ? String(p.unit).trim().toUpperCase() : 'MC';
                  itemMap[key].units.add(uLbl);
                  ownerUnitMap[uLbl] = (ownerUnitMap[uLbl] || 0) + mc;
                  grandUnitMap[uLbl] = (grandUnitMap[uLbl] || 0) + mc;
                }
                itemMap[key].totalMc += mc;
                itemMap[key].totalKg = Math.round((itemMap[key].totalKg + kg) * 100) / 100;
                itemMap[key].outMc += outMc;
                itemMap[key].outKg = Math.round((itemMap[key].outKg + outKg) * 100) / 100;
                itemMap[key].remMc += remMc;
                itemMap[key].remKg = Math.round((itemMap[key].remKg + remKg) * 100) / 100;
                const ck = `${p.date}__${key}`;
                cellMc[ck] = (cellMc[ck] || 0) + mc;
                cellItemKg[ck] = Math.round(((cellItemKg[ck] || 0) + kg) * 100) / 100;
                cellKg[p.date] = Math.round(((cellKg[p.date] || 0) + kg) * 100) / 100;
              });

              // Group MC items together (left) and Total KG items together (right), keeping same name+different sizes under 1 colspan header
              const groupMap = {};
              Object.values(itemMap).forEach(it => {
                it.isKgOnly = (it.totalMc <= 0 && it.totalKg > 0.001);
                const gKey = `${it.isKgOnly ? 'kg' : 'mc'}__${it.name.toLowerCase()}`;
                if (!groupMap[gKey]) groupMap[gKey] = { name: it.name, isKgOnly: it.isKgOnly, items: [] };
                groupMap[gKey].items.push(it);
              });
              const productGroups = Object.values(groupMap).sort((a, b) =>
                (Number(a.isKgOnly) - Number(b.isKgOnly)) || a.name.localeCompare(b.name)
              );
              productGroups.forEach(g => {
                g.items.sort((a, b) => compareLayurCode(a.name, a.code, b.name, b.code) || compareKdpSize(a.name, a.code, a.size, b.name, b.code, b.size) || String(a.size).localeCompare(String(b.size)) || String(a.code).localeCompare(String(b.code)));
              });
              const items = productGroups.flatMap(g => g.items);
              if (items.length * 2 > maxMatrixCols) maxMatrixCols = items.length * 2;
              const firstKgIdx = items.findIndex(it => it.isKgOnly);
              const hasKgCols = firstKgIdx !== -1;
              const hasMcCols = items.some(it => !it.isKgOnly);

              let subMc = 0, subKg = 0;

              const bodyRows = dates.map(d => {
                const parts = d.split('-');
                const shortD = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0].slice(2)}` : d;
                let rowMc = 0;
                const cellFont = items.length >= 8 ? 'font-size:8.5px;padding:3.5px 2.5px;' : (items.length >= 5 ? 'font-size:9.5px;padding:4px 3.5px;' : 'padding:4px 5px;');
                const itemCells = items.map((it) => {
                  const ck = `${d}__${it.key}`;
                  const val = cellMc[ck] || 0;
                  const valKg = cellItemKg[ck] || 0;
                  rowMc += val;
                  const mcText = val > 0 ? fmtInt(val) : '';
                  const kgText = valKg > 0.001 ? fmtKg(valKg) : '';
                  const kgColor = (it.isKgOnly && valKg > 0.001) ? 'text-amber-800 font-semibold' : 'text-slate-700';
                  return `<td class="text-center tabular-nums text-slate-900 whitespace-nowrap" style="${cellFont}">${mcText}</td><td class="text-center tabular-nums ${kgColor} whitespace-nowrap" style="${cellFont}">${kgText}</td>`;
                }).join('');
                const rowKg = cellKg[d] || 0;
                subMc += rowMc;
                subKg = Math.round((subKg + rowKg) * 100) / 100;
                return `
                  <tr>
                    <td class="text-center font-semibold text-slate-800 whitespace-nowrap">${shortD}</td>
                    ${itemCells}
                    <td class="text-center font-bold tabular-nums bg-slate-50">${fmtInt(rowMc)}</td>
                    <td class="text-center font-bold tabular-nums bg-slate-50 text-sky-800">${fmtKg(rowKg)}</td>
                  </tr>
                `;
              }).join('');

              grandMc += subMc;
              grandKg = Math.round((grandKg + subKg) * 100) / 100;

              const isDense = items.length >= 5;
              const isVeryDense = items.length >= 8;
              const hdrSizeCls = isVeryDense ? 'text-[8px]' : (isDense ? 'text-[8.5px]' : 'text-[9.5px]');
              const subHdrSizeCls = isVeryDense ? 'text-[7.5px]' : (isDense ? 'text-[8px]' : 'text-[9px]');
              const cellPadStyle = isVeryDense ? 'padding:3.5px 2.5px;' : (isDense ? 'padding:4px 3px;' : 'padding:4.5px 5px;');
              const totFontStyle = isVeryDense ? 'font-size:8.5px;' : (isDense ? 'font-size:9.5px;' : '');
              const codeTag = (code) => (code && code !== '-')
                ? `<span class="block text-[7px] font-semibold text-sky-700 leading-tight mt-0.5 whitespace-nowrap">${esc(code)}</span>`
                : '';

              const groupHasSingleCode = g => {
                const codes = [...new Set(g.items.map(it => String(it.code || '').trim()).filter(c => c && c !== '-'))];
                return codes.length === 1 ? codes[0] : '';
              };
              const nameHeaders = productGroups.map(g => {
                const hdrTint = g.isKgOnly ? 'background:#fef3c7 !important;color:#78350f !important;' : '';
                const sharedCode = groupHasSingleCode(g);
                const inlineCode = sharedCode ? ` <span class="text-sky-700 font-bold whitespace-nowrap">(${esc(sharedCode)})</span>` : '';
                return `<th colspan="${g.items.length * 2}" class="text-center ${hdrSizeCls} font-bold leading-snug" style="${cellPadStyle}${hdrTint}word-break:normal;overflow-wrap:normal;hyphens:none;">${esc(g.name)}${inlineCode}</th>`;
              }).join('');

              const sizeHeaders = productGroups.map(g => {
                const sharedCode = groupHasSingleCode(g);
                return g.items.map(it => {
                  const subTint = g.isKgOnly ? 'background:#fef3c7 !important;color:#78350f !important;' : '';
                  const perSizeCode = sharedCode ? '' : codeTag(it.code);
                  return `<th colspan="2" class="text-center ${subHdrSizeCls} font-semibold text-slate-700 leading-tight" style="${cellPadStyle}${subTint}">${esc(it.size)}${perSizeCode}</th>`;
                }).join('');
              }).join('');

              const unitSubHeaders = productGroups.map(g => g.items.map(it => {
                const subTint = g.isKgOnly ? 'background:#fef9c3 !important;color:#78350f !important;' : 'background:#f0f9ff !important;color:#0c4a6e !important;';
                const unitLbl = it.units && it.units.size === 1 ? [...it.units][0] : (it.units && it.units.size > 1 ? 'KMS' : (it.isKgOnly ? 'KMS' : 'MC'));
                return `<th class="text-center font-semibold leading-none whitespace-nowrap" style="padding:3px 2px;font-size:7px;${subTint}">${esc(unitLbl)}</th><th class="text-center font-semibold leading-none whitespace-nowrap" style="padding:3px 2px;font-size:7px;${subTint}">KG</th>`;
              }).join('')).join('');

              const colTotalCells = items.map(it => {
                const mcTot = it.totalMc > 0 ? fmtInt(it.totalMc) : '';
                const kgTot = it.totalKg > 0.001 ? fmtKg(it.totalKg) : '';
                const kgColor = it.isKgOnly ? 'text-amber-800' : 'text-slate-800';
                return `<td class="text-center font-bold tabular-nums text-slate-900 whitespace-nowrap" style="${cellPadStyle}${totFontStyle}">${mcTot}</td><td class="text-center font-bold tabular-nums ${kgColor} whitespace-nowrap" style="${cellPadStyle}${totFontStyle}">${kgTot}</td>`;
              }).join('');
              const subOutMc = items.reduce((s, it) => s + it.outMc, 0);
              const subOutKg = Math.round(items.reduce((s, it) => s + it.outKg, 0) * 100) / 100;
              const subRemMc = items.reduce((s, it) => s + it.remMc, 0);
              const subRemKg = Math.round(items.reduce((s, it) => s + it.remKg, 0) * 100) / 100;
              const colOutCells = items.map(it => {
                const mcOut = it.outMc > 0 ? '-' + fmtInt(it.outMc) : '';
                const kgOut = it.outKg > 0.001 ? '-' + fmtKg(it.outKg) : '';
                return `<td class="text-center font-bold tabular-nums text-amber-800 whitespace-nowrap" style="${cellPadStyle}${totFontStyle}">${mcOut}</td><td class="text-center font-bold tabular-nums text-amber-800 whitespace-nowrap" style="${cellPadStyle}${totFontStyle}">${kgOut}</td>`;
              }).join('');
              const colRemCells = items.map(it => {
                const mcRem = it.remMc > 0 ? fmtInt(it.remMc) : (it.totalMc > 0 ? '0' : '');
                const kgRem = it.remKg > 0.001 ? fmtKg(it.remKg) : (it.totalKg > 0.001 ? '0' : '');
                return `<td class="text-center font-bold tabular-nums text-sky-900 whitespace-nowrap" style="${cellPadStyle}${totFontStyle}">${mcRem}</td><td class="text-center font-bold tabular-nums text-sky-900 whitespace-nowrap" style="${cellPadStyle}${totFontStyle}">${kgRem}</td>`;
              }).join('');

              return `
                <div class="print-section-block">
                  ${renderOwnerBanner(o.name, o.color)}
                  <div class="overflow-x-auto">
                    <table class="matrix-table" style="table-layout:auto; width:100%;">
                      <thead>
                        <tr class="mtx-name">
                          <th rowspan="3" class="mtx-sticky-col text-center whitespace-nowrap ${subHdrSizeCls}" style="${cellPadStyle}">TANGGAL</th>
                          ${nameHeaders}
                          <th rowspan="3" class="mtx-sticky-col text-center leading-tight ${subHdrSizeCls}" style="${cellPadStyle}">TOTAL<br>KEMASAN</th>
                          <th rowspan="3" class="mtx-sticky-col text-center leading-tight ${subHdrSizeCls}" style="${cellPadStyle}">TOTAL<br>KG</th>
                        </tr>
                        <tr class="mtx-size">
                          ${sizeHeaders}
                        </tr>
                        <tr class="mtx-unit">
                          ${unitSubHeaders}
                        </tr>
                      </thead>
                      <tbody>
                        ${bodyRows}
                      </tbody>
                      <tfoot>
                        ${showMtxInOut ? `
                        <tr style="background:#ecfdf5 !important; -webkit-print-color-adjust:exact; print-color-adjust:exact;">
                          <td class="text-center leading-tight font-bold text-emerald-900" style="${cellPadStyle}">TOTAL MASUK</td>
                          ${colTotalCells}
                          <td class="text-center tabular-nums font-bold text-emerald-900" style="${cellPadStyle}${totFontStyle}">${fmtInt(subMc)}</td>
                          <td class="text-center tabular-nums font-bold text-emerald-900" style="${cellPadStyle}${totFontStyle}">${fmtKg(subKg)}</td>
                        </tr>
                        <tr style="background:#fffbeb !important; -webkit-print-color-adjust:exact; print-color-adjust:exact;">
                          <td class="text-center leading-tight font-bold text-amber-900" style="${cellPadStyle}">TOTAL KELUAR</td>
                          ${colOutCells}
                          <td class="text-center tabular-nums font-bold text-amber-900" style="${cellPadStyle}${totFontStyle}">${subOutMc > 0 ? '-' + fmtInt(subOutMc) : '0'}</td>
                          <td class="text-center tabular-nums font-bold text-amber-900" style="${cellPadStyle}${totFontStyle}">${subOutKg > 0.001 ? '-' + fmtKg(subOutKg) : '0'}</td>
                        </tr>
                        <tr style="background:#e0f2fe !important; -webkit-print-color-adjust:exact; print-color-adjust:exact;">
                          <td class="text-center leading-tight font-extrabold text-sky-900" style="${cellPadStyle}">SISA STOK</td>
                          ${colRemCells}
                          <td class="text-center tabular-nums font-extrabold text-sky-900" style="${cellPadStyle}${totFontStyle}">${fmtInt(subRemMc)}</td>
                          <td class="text-center tabular-nums font-extrabold text-sky-900" style="${cellPadStyle}${totFontStyle}">${fmtKg(subRemKg)}</td>
                        </tr>` : `
                        <tr>
                          <td class="text-center leading-tight" style="${cellPadStyle}">TOTAL</td>
                          ${colTotalCells}
                          <td class="text-center tabular-nums" style="${cellPadStyle}${totFontStyle}">${fmtInt(subMc)}</td>
                          <td class="text-center tabular-nums" style="${cellPadStyle}${totFontStyle}">${fmtKg(subKg)}</td>
                        </tr>
                        <tr style="background:#e0f2fe !important; -webkit-print-color-adjust:exact; print-color-adjust:exact;">
                          <td colspan="${1 + items.length * 2}" class="text-center font-extrabold text-sky-900" style="${cellPadStyle}">TOTAL KESELURUHAN (${esc(o.name)})</td>
                          <td colspan="2" class="text-center font-extrabold text-sky-900 tabular-nums leading-tight whitespace-nowrap" style="${cellPadStyle} font-size:9.5px;">${formatMtxUnits(ownerUnitMap) ? `${formatMtxUnits(ownerUnitMap)}<br>` : ''}${fmtKg(subKg)} kg</td>
                        </tr>`}
                      </tfoot>
                    </table>
                  </div>
                  ${hasKgCols ? `
                  <div class="px-3 py-1.5 bg-slate-50 border-t border-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] font-semibold text-slate-600" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <span>Keterangan:</span>
                    <span class="inline-flex items-center gap-1.5 text-amber-800"><span class="w-2.5 h-2.5 rounded-sm bg-amber-800 inline-block"></span> Cokelat = KG saja (tanpa jumlah kemasan)</span>
                  </div>` : ''}
                </div>
              `;
            }).filter(Boolean).join('');

            if (!blocks) {
              return `<div class="border border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs">Tidak ada data stok untuk pemilik yang dipilih.</div>`;
            }

            return blocks + (ownerList.length > 1 ? `
              <div class="border-2 border-slate-800 rounded-lg px-4 py-2.5 flex items-center justify-between text-xs font-extrabold bg-slate-100" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                <span>GRAND TOTAL SEMUA PEMILIK</span>
                <span class="tabular-nums">${formatMtxUnits(grandUnitMap) ? `${formatMtxUnits(grandUnitMap)} &nbsp;•&nbsp; ` : ''}${fmtKg(grandKg)} kg</span>
              </div>
            ` : '');
          };

          const renderOwnerBanner = (label, color) => `
            <div class="print-owner-banner flex items-center gap-2">
              <span class="w-2 h-2 rounded-full shrink-0 border border-white/60" style="background:${esc(color || '#38bdf8')}; -webkit-print-color-adjust:exact; print-color-adjust:exact;"></span>
              <span>STOK ${esc(label)}</span>
            </div>
          `;

          const renderInByOwner = (inRows, headingPrefix) => {
            if (inRows.length === 0) {
              return `<div class="border border-slate-300 rounded-lg p-4 text-center text-slate-500 text-xs mb-4">Tidak ada barang masuk pada periode ini.</div>`;
            }
            const sectionHeading = headingPrefix
              ? `<div class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-emerald-800 mt-1 mb-2 pb-1 border-b border-emerald-200"><span class="w-2 h-2 rounded-full bg-emerald-600 inline-block"></span><span>${esc(headingPrefix)}</span></div>`
              : '';
            const ownersPresent = state.owners.filter(o => inRows.some(p => p.ownerId === o.id));
            return sectionHeading + ownersPresent.map(o => {
              const rows = inRows.filter(p => p.ownerId === o.id);
              const subMc = rows.reduce((s, p) => s + (Number(p.cartons) || 0), 0);
              const subKg = Math.round(rows.reduce((s, p) => s + (Number(p.totalKg) || 0), 0) * 100) / 100;
              return `
                <div class="print-section-block">
                  ${renderOwnerBanner(o.name, o.color)}
                  <div>
                    <table>
                      <colgroup>
                        <col style="width: 14%;">
                        <col style="width: 42%;">
                        <col style="width: 18%;">
                        <col style="width: 13%;">
                        <col style="width: 13%;">
                      </colgroup>
                      <thead>
                        <tr>
                          <th class="text-center">Tgl Masuk</th>
                          <th class="text-center">Jenis Ikan</th>
                          <th class="text-center">Size / Grade</th>
                          <th class="text-center">Total Kemasan</th>
                          <th class="text-center">Total KG</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${rows.map(p => {
                          const pCode = getProductCode(p);
                          return `
                          <tr>
                            <td class="text-center whitespace-nowrap tabular-nums">${fmtDate(p.date)}</td>
                            <td class="font-semibold text-slate-900">${esc(p.product)}${pCode && pCode !== '-' ? ` <span class="text-sky-700 whitespace-nowrap ml-1">${esc(pCode)}</span>` : ''}</td>
                            <td class="text-center whitespace-nowrap">${esc(p.size || '-')}</td>
                            <td class="text-right tabular-nums">${(Number(p.cartons) || 0) > 0 ? fmtInt(p.cartons) : '-'}</td>
                            <td class="text-right tabular-nums font-semibold">${fmtKg(p.totalKg)}</td>
                          </tr>`;
                        }).join('')}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colspan="3" class="text-right">TOTAL (${esc(o.name)})</td>
                          <td class="text-right tabular-nums">${fmtInt(subMc)}</td>
                          <td class="text-right tabular-nums">${fmtKg(subKg)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              `;
            }).join('');
          };

          const renderOutByOwner = (outRows, headingPrefix) => {
            const sectionHeading = headingPrefix
              ? `<div class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-amber-800 mt-4 mb-2 pb-1 border-b border-amber-200"><span class="w-2 h-2 rounded-full bg-amber-500 inline-block"></span><span>${esc(headingPrefix)}</span></div>`
              : '';
            if (outRows.length === 0) {
              return sectionHeading + `<div class="border border-slate-300 rounded-lg p-4 text-center text-slate-500 text-xs mb-4">Tidak ada barang keluar pada periode ini.</div>`;
            }
            const ownersPresent = state.owners.filter(o => outRows.some(ob => getOutboundInfo(ob).ownerId === o.id));
            return sectionHeading + ownersPresent.map(o => {
              const rows = outRows.filter(ob => getOutboundInfo(ob).ownerId === o.id);
              const subMc = rows.reduce((s, ob) => s + (Number(ob.cartons) || 0), 0);
              const subKg = Math.round(rows.reduce((s, ob) => s + (Number(ob.kg) || 0), 0) * 100) / 100;
              return `
                <div class="print-section-block">
                  ${renderOwnerBanner(o.name, o.color)}
                  <div>
                    <table>
                      <colgroup>
                        <col style="width: 6%;">
                        <col style="width: 13%;">
                        <col style="width: 29%;">
                        <col style="width: 13%;">
                        <col style="width: 19%;">
                        <col style="width: 9%;">
                        <col style="width: 11%;">
                      </colgroup>
                      <thead>
                        <tr>
                          <th class="text-center">No</th>
                          <th class="text-center">Tgl Keluar</th>
                          <th class="text-center">Jenis Ikan</th>
                          <th class="text-center">Size / Grade</th>
                          <th class="text-center">Tujuan</th>
                          <th class="text-center">Total Kemasan</th>
                          <th class="text-center">Total KG</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${rows.map((ob, i) => {
                          const info = getOutboundInfo(ob);
                          return `
                            <tr>
                              <td class="text-center">${i + 1}</td>
                              <td class="text-center whitespace-nowrap tabular-nums">${fmtDate(ob.date)}</td>
                              <td class="font-semibold text-slate-900">${esc(info.product)}${info.productCode && info.productCode !== '-' ? ` <span class="text-sky-700 whitespace-nowrap ml-1">${esc(info.productCode)}</span>` : ''}</td>
                              <td>${esc(info.size || '-')}</td>
                              <td>${esc(ob.destination)}</td>
                              <td class="text-right tabular-nums">${(Number(ob.cartons) || 0) > 0 ? fmtInt(ob.cartons) : '-'}</td>
                              <td class="text-right tabular-nums font-semibold">${fmtKg(ob.kg)}</td>
                            </tr>
                          `;
                        }).join('')}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colspan="5" class="text-right">TOTAL (${esc(o.name)})</td>
                          <td class="text-right tabular-nums">${fmtInt(subMc)}</td>
                          <td class="text-right tabular-nums">${fmtKg(subKg)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              `;
            }).join('');
          };

          const renderRemainingByOwner = (ownerIds) => {
            const ownersList = state.owners.filter(o => ownerIds.includes(o.id));
            let grandMc = 0, grandKg = 0;
            const blocks = ownersList.map(o => {
              const rows = state.packings
                .filter(p => !isArchived(p) && p.ownerId === o.id && matchProdFilter(p.product))
                .map(p => ({ p, b: getPackingBalance(p.id) }))
                .filter(x => x.b.remKg > 0.001)
                .sort((a, b) => {
                  const aKgOnly = a.b.remCartons <= 0 && a.b.remKg > 0.001;
                  const bKgOnly = b.b.remCartons <= 0 && b.b.remKg > 0.001;
                  return (Number(aKgOnly) - Number(bKgOnly)) || compareLayurCode(a.p.product, getProductCode(a.p), b.p.product, getProductCode(b.p)) || a.p.date.localeCompare(b.p.date) || a.p.product.localeCompare(b.p.product) || compareKdpSize(a.p.product, getProductCode(a.p), a.p.size, b.p.product, getProductCode(b.p), b.p.size);
                });
              if (rows.length === 0) return '';
              const subMc = rows.reduce((s, x) => s + x.b.remCartons, 0);
              const subKg = Math.round(rows.reduce((s, x) => s + x.b.remKg, 0) * 100) / 100;
              grandMc += subMc;
              grandKg = Math.round((grandKg + subKg) * 100) / 100;
              return `
                <div class="print-section-block">
                  ${renderOwnerBanner(o.name, o.color)}
                  <div>
                    <table>
                      <colgroup>
                        <col style="width: 14%;">
                        <col style="width: 42%;">
                        <col style="width: 18%;">
                        <col style="width: 13%;">
                        <col style="width: 13%;">
                      </colgroup>
                      <thead>
                        <tr>
                          <th class="text-center">Tgl Masuk</th>
                          <th class="text-center">Jenis Ikan</th>
                          <th class="text-center">Size / Grade</th>
                          <th class="text-center">Total Kemasan</th>
                          <th class="text-center">Total KG</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${rows.map(({ p, b }) => {
                          const pCode = getProductCode(p);
                          const isKgOnly = b.remCartons <= 0 && b.remKg > 0.001;
                          return `
                          <tr>
                            <td class="text-center whitespace-nowrap tabular-nums">${fmtDate(p.date)}</td>
                            <td class="font-semibold text-slate-900">${esc(p.product)}${pCode && pCode !== '-' ? ` <span class="text-sky-700 whitespace-nowrap ml-1">${esc(pCode)}</span>` : ''}</td>
                            <td class="text-center whitespace-nowrap">${esc(p.size || '-')}</td>
                            <td class="text-right tabular-nums text-slate-900">${b.remCartons > 0 ? fmtInt(b.remCartons) : '-'}</td>
                            <td class="text-right tabular-nums font-bold ${isKgOnly ? 'text-amber-800' : 'text-slate-900'}">${fmtKg(b.remKg)}</td>
                          </tr>`;
                        }).join('')}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colspan="3" class="text-right">TOTAL (${esc(o.name)})</td>
                          <td class="text-right tabular-nums">${fmtInt(subMc)}</td>
                          <td class="text-right tabular-nums">${fmtKg(subKg)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  ${document.getElementById('previewShowLegendCheck')?.checked ? `<div class="px-3 py-1.5 bg-slate-50 border-t border-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] font-semibold text-slate-600" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <span>Keterangan:</span>
                    <span class="inline-flex items-center gap-1.5 text-slate-900"><span class="w-2.5 h-2.5 rounded-sm bg-slate-900 inline-block"></span> Hitam = MC</span>
                    <span class="inline-flex items-center gap-1.5 text-amber-800"><span class="w-2.5 h-2.5 rounded-sm bg-amber-800 inline-block"></span> Cokelat = Krg / Lainnya (Total KG)</span>
                    <span class="inline-flex items-center gap-1.5 text-sky-800"><span class="w-2.5 h-2.5 rounded-sm bg-sky-800 inline-block"></span> Biru = Total KG</span>
                  </div>` : ''}
                </div>
              `;
            }).filter(Boolean).join('');

            if (!blocks) {
              return `<div class="border border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs">Tidak ada sisa stok aktif untuk pemilik yang dipilih.</div>`;
            }

            const showGrand = ownersList.length > 1;
            return blocks + (showGrand ? `
              <div class="border-2 border-slate-800 rounded-lg px-4 py-2.5 flex items-center justify-between text-xs font-extrabold bg-slate-100" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                <span>GRAND TOTAL SEMUA PEMILIK</span>
                <span class="tabular-nums">${fmtInt(grandMc)} MC &nbsp;•&nbsp; ${fmtKg(grandKg)} kg</span>
              </div>
            ` : '');
          };

          let html = '';
          if (mode === 'daily_in' || mode === 'daily_out' || mode === 'daily_combined') {
            const targetDate = mode === 'daily_in'
              ? (document.getElementById('packingDateFilter').value || '')
              : mode === 'daily_out'
                ? (document.getElementById('keluarDateFilter').value || '')
                : (document.getElementById('dashReportDate').value || todayISO());
            const dateText = targetDate ? `Tanggal: ${fmtDate(targetDate)}` : 'Semua Tanggal';

            const inRows = state.packings
              .filter(p => !isArchived(p) && (!targetDate || p.date === targetDate))
              .sort((a, b) => a.date.localeCompare(b.date) || a.product.localeCompare(b.product));
            const outRows = state.outbounds
              .filter(o => !isArchived(o) && (!targetDate || o.date === targetDate))
              .sort((a, b) => a.date.localeCompare(b.date));

            const sumInMc = inRows.reduce((s, p) => s + (Number(p.cartons) || 0), 0);
            const sumInKg = Math.round(inRows.reduce((s, p) => s + (Number(p.totalKg) || 0), 0) * 100) / 100;
            const sumOutMc = outRows.reduce((s, o) => s + (Number(o.cartons) || 0), 0);
            const sumOutKg = Math.round(outRows.reduce((s, o) => s + (Number(o.kg) || 0), 0) * 100) / 100;

            if (mode === 'daily_in') {
              modalTitle.textContent = 'Pratinjau — Laporan Harian Barang Masuk';
              html += buildPreviewHeader('LAPORAN HARIAN STOK BARANG MASUK', dateText);
              html += renderInByOwner(inRows, '');
            } else if (mode === 'daily_out') {
              modalTitle.textContent = 'Pratinjau — Laporan Harian Barang Keluar';
              html += buildPreviewHeader('LAPORAN HARIAN STOK BARANG KELUAR', dateText);
              html += renderOutByOwner(outRows, '');
            } else {
              modalTitle.textContent = 'Pratinjau — Laporan Harian Masuk & Keluar';
              html += buildPreviewHeader('LAPORAN HARIAN PERGERAKAN STOK', dateText);
              html += `
                <div class="grid grid-cols-3 gap-3 mb-5">
                  <div class="border border-slate-400 rounded-lg p-3 bg-emerald-50/60">
                    <div class="text-[11px] text-slate-600 font-semibold">Total Masuk</div>
                    <div class="text-base font-extrabold text-emerald-800 tabular-nums">${fmtKg(sumInKg)} kg</div>
                    <div class="text-[11px] text-slate-600 tabular-nums">${fmtInt(sumInMc)} MC</div>
                  </div>
                  <div class="border border-slate-400 rounded-lg p-3 bg-amber-50/60">
                    <div class="text-[11px] text-slate-600 font-semibold">Total Keluar</div>
                    <div class="text-base font-extrabold text-amber-700 tabular-nums">${fmtKg(sumOutKg)} kg</div>
                    <div class="text-[11px] text-slate-600 tabular-nums">${fmtInt(sumOutMc)} MC</div>
                  </div>
                  <div class="border border-slate-400 rounded-lg p-3 bg-sky-50/60">
                    <div class="text-[11px] text-slate-600 font-semibold">Selisih Bersih</div>
                    <div class="text-base font-extrabold text-sky-800 tabular-nums">${fmtKg(Math.round((sumInKg - sumOutKg) * 100) / 100)} kg</div>
                    <div class="text-[11px] text-slate-600 tabular-nums">${fmtInt(sumInMc - sumOutMc)} MC</div>
                  </div>
                </div>
              `;
              html += renderInByOwner(inRows, 'A. Barang Masuk (Hasil Packingan)');
              html += renderOutByOwner(outRows, 'B. Barang Keluar');
            }
          } else if (mode === 'pemilik') {
            const ownerIds = selectedOwnerCardId === 'all' ? state.owners.map(o => o.id) : [selectedOwnerCardId];
            const ownersList = state.owners.filter(o => ownerIds.includes(o.id));
            const headerTitle = selectedOwnerCardId === 'all'
              ? 'LAPORAN STOK PER PEMILIK'
              : `STOK ${getOwner(selectedOwnerCardId).name.toUpperCase()}`;
            modalTitle.textContent = 'Pratinjau — ' + headerTitle;
            html += buildPreviewHeader(headerTitle, 'Daftar sisa stok aktif di gudang / cold storage');
            html += currentPreviewLayout === 'matrix'
              ? renderHorizontalDateMatrixByOwner(ownersList, true)
              : renderRemainingByOwner(ownerIds);
          } else {
            // 'rekap' (ringkasan total per kode/jenis ikan/size tanpa pecah tanggal)
            // vs 'rincian' (pecahan per tanggal masuk: Daftar Vertikal atau Daftar Lanskap)
            const ownersTarget = ownerFilter === 'all'
              ? state.owners
              : state.owners.filter(o => o.id === ownerFilter);
            const inRange = d => (!startDate || d >= startDate) && (!endDate || d <= endDate);

            if (mode === 'rekap_gabungan') {
              const titleText = 'REKAP GABUNGAN STOK MASUK & KELUAR';
              const subText = ownerFilter === 'all'
                ? `${periodLabel} • Ringkasan Masuk, Keluar & Sisa Stok per Jenis Ikan & Size`
                : `${periodLabel} • Pemilik: ${getOwner(ownerFilter).name} • Ringkasan Masuk, Keluar & Sisa Stok`;
              modalTitle.textContent = `Pratinjau — ${titleText}`;
              html += buildPreviewHeader(titleText, subText);

              let grandInMc = 0, grandInKg = 0, grandOutMc = 0, grandOutKg = 0, grandRemMc = 0, grandRemKg = 0;
              const grandInUnitMap = {};
              const grandOutUnitMap = {};
              const grandRemUnitMap = {};
              const grandAllUnits = new Set();
              const addGabUnit = (map, unitStr, qty) => {
                if (!unitStr || qty <= 0) return;
                const up = unitStr.toUpperCase();
                map[up] = (map[up] || 0) + qty;
                grandAllUnits.add(up);
              };
              const formatGabUnits = (map) => Object.entries(map)
                .filter(([, q]) => q > 0)
                .map(([u, q]) => `${fmtInt(q)} ${u}`)
                .join(', ');
              const balMapGab = computePackingBalances(endDate);

              const blocks = ownersTarget.map(o => {
                const grouped = {};
                const ownerUnitSet = new Set();
                const activeOnlyGab = isRekapActiveOnly();
                state.packings
                  .filter(p => !isArchived(p) && p.ownerId === o.id && matchProdFilter(p.product) && inRange(p.date))
                  .forEach(p => {
                    const b = balMapGab[p.id] || { inCartons: 0, inKg: 0, outCartons: 0, outKg: 0, remCartons: 0, remKg: 0 };
                    if (activeOnlyGab && b.remKg <= 0.001 && b.remCartons <= 0) return;
                    const outMc = b.outCartons;
                    const outKg = b.outKg;
                    const inMc = b.inCartons;
                    const inKg = b.inKg;
                    const remMcP = Math.max(0, inMc - outMc);
                    const rawUnit = String(p.unit || '').trim();
                    const cleanUnit = (rawUnit && rawUnit !== '-') ? rawUnit : '';
                    if (cleanUnit && (inMc > 0 || outMc > 0)) {
                      ownerUnitSet.add(cleanUnit.toUpperCase());
                    }
                    addGabUnit(grandInUnitMap, cleanUnit, inMc);
                    addGabUnit(grandOutUnitMap, cleanUnit, outMc);
                    addGabUnit(grandRemUnitMap, cleanUnit, remMcP);
                    const code = getProductCode(p);
                    const product = (p.product || '-').trim();
                    const size = (p.size || '-').trim();
                    const key = `${code}__${product.toLowerCase()}__${size.toLowerCase()}`;
                    if (!grouped[key]) {
                      grouped[key] = { code, product, size, inMc: 0, inKg: 0, outMc: 0, outKg: 0 };
                    }
                    grouped[key].inMc += inMc;
                    grouped[key].inKg = Math.round((grouped[key].inKg + inKg) * 100) / 100;
                    grouped[key].outMc += outMc;
                    grouped[key].outKg = Math.round((grouped[key].outKg + outKg) * 100) / 100;
                  });

                const rows = Object.values(grouped)
                  .map(r => ({
                    ...r,
                    remMc: Math.max(0, r.inMc - r.outMc),
                    remKg: Math.max(0, Math.round((r.inKg - r.outKg) * 100) / 100)
                  }))
                  .sort((a, b) =>
                    compareLayurCode(a.product, a.code, b.product, b.code)
                    || String(a.product || '').localeCompare(String(b.product || ''), 'id', { numeric: true, sensitivity: 'base' })
                    || compareKdpSize(a.product, a.code, a.size, b.product, b.code, b.size)
                    || String(a.size || '').localeCompare(String(b.size || ''), 'id', { numeric: true, sensitivity: 'base' })
                    || String(a.code || '').localeCompare(String(b.code || ''), 'id', { numeric: true, sensitivity: 'base' })
                  );
                if (rows.length === 0) return '';

                const sInMc = rows.reduce((s, r) => s + r.inMc, 0);
                const sInKg = Math.round(rows.reduce((s, r) => s + r.inKg, 0) * 100) / 100;
                const sOutMc = rows.reduce((s, r) => s + r.outMc, 0);
                const sOutKg = Math.round(rows.reduce((s, r) => s + r.outKg, 0) * 100) / 100;
                const sRemMc = rows.reduce((s, r) => s + r.remMc, 0);
                const sRemKg = Math.round(rows.reduce((s, r) => s + r.remKg, 0) * 100) / 100;

                const hasUnitCols = ownerUnitSet.size > 0 && (sInMc > 0 || sOutMc > 0 || sRemMc > 0);
                const unitLbl = ownerUnitSet.size === 1 ? Array.from(ownerUnitSet)[0] : 'KMS';

                grandInMc += sInMc; grandInKg = Math.round((grandInKg + sInKg) * 100) / 100;
                grandOutMc += sOutMc; grandOutKg = Math.round((grandOutKg + sOutKg) * 100) / 100;
                grandRemMc += sRemMc; grandRemKg = Math.round((grandRemKg + sRemKg) * 100) / 100;

                const colgroupHtml = hasUnitCols
                  ? `
                        <colgroup>
                          <col style="width: 5%;">
                          <col style="width: 9%;">
                          <col style="width: 22%;">
                          <col style="width: 10%;">
                          <col style="width: 8%;">
                          <col style="width: 10%;">
                          <col style="width: 8%;">
                          <col style="width: 10%;">
                          <col style="width: 8%;">
                          <col style="width: 10%;">
                        </colgroup>`
                  : `
                        <colgroup>
                          <col style="width: 5%;">
                          <col style="width: 11%;">
                          <col style="width: 30%;">
                          <col style="width: 15%;">
                          <col style="width: 13%;">
                          <col style="width: 13%;">
                          <col style="width: 13%;">
                        </colgroup>`;

                const span = hasUnitCols ? 2 : 1;
                const subHdrHtml = hasUnitCols
                  ? `
                            <th class="text-center">${esc(unitLbl)}</th>
                            <th class="text-center">KG</th>
                            <th class="text-center">${esc(unitLbl)}</th>
                            <th class="text-center">KG</th>
                            <th class="text-center">${esc(unitLbl)}</th>
                            <th class="text-center">KG</th>`
                  : `
                            <th class="text-center">KG</th>
                            <th class="text-center">KG</th>
                            <th class="text-center">KG</th>`;

                const groupedBodiesHtml = (() => {
                  const getCk = (r) => {
                    const c = String(r.code || '').trim().toUpperCase();
                    return (c && c !== '-') ? c : '';
                  };
                  const codeCounts = {};
                  rows.forEach(r => {
                    const ck = getCk(r);
                    if (ck) codeCounts[ck] = (codeCounts[ck] || 0) + 1;
                  });
                  const showCodeSubtotals = Object.values(codeCounts).some(n => n > 1);
                  let grpItems = [];
                  let groupNo = 0;
                  const tbodies = [];
                  const flushGroup = (ck) => {
                    if (grpItems.length === 0) return;
                    groupNo += 1;
                    const gSpan = grpItems.length;
                    const grpInMc = grpItems.reduce((s, it) => s + it.inMc, 0);
                    const grpInKg = Math.round(grpItems.reduce((s, it) => s + it.inKg, 0) * 100) / 100;
                    const grpOutMc = grpItems.reduce((s, it) => s + it.outMc, 0);
                    const grpOutKg = Math.round(grpItems.reduce((s, it) => s + it.outKg, 0) * 100) / 100;
                    const grpRemMc = grpItems.reduce((s, it) => s + it.remMc, 0);
                    const grpRemKg = Math.round(grpItems.reduce((s, it) => s + it.remKg, 0) * 100) / 100;
                    const uniqueNames = new Set(grpItems.map(it => String(it.product || '').trim().toUpperCase()));
                    const mergeName = uniqueNames.size === 1;
                    const codeLabel = grpItems[0].code && grpItems[0].code !== '-' ? grpItems[0].code : '-';
                    const rowsHtml = grpItems.map((r, i) => {
                      const mergedCols = i === 0 ? `
                              <td rowspan="${gSpan}" class="text-center tabular-nums font-semibold text-slate-600 align-middle">${groupNo}</td>
                              <td rowspan="${gSpan}" class="text-center whitespace-nowrap font-semibold text-sky-700 align-middle">${esc(codeLabel)}</td>` : '';
                      const nameCol = mergeName
                        ? (i === 0 ? `<td rowspan="${gSpan}" class="font-semibold text-slate-900 align-middle">${esc(r.product)}</td>` : '')
                        : `<td class="font-semibold text-slate-900">${esc(r.product)}</td>`;
                      return `
                            <tr>${mergedCols}
                              ${nameCol}
                              <td class="text-center whitespace-nowrap">${esc(r.size)}</td>
                              ${hasUnitCols ? `<td class="text-right tabular-nums">${fmtInt(r.inMc)}</td>` : ''}
                              <td class="text-right tabular-nums">${fmtKg(r.inKg)}</td>
                              ${hasUnitCols ? `<td class="text-right tabular-nums text-amber-800">${fmtInt(r.outMc)}</td>` : ''}
                              <td class="text-right tabular-nums text-amber-800">${fmtKg(r.outKg)}</td>
                              ${hasUnitCols ? `<td class="text-right tabular-nums font-semibold text-sky-900">${fmtInt(r.remMc)}</td>` : ''}
                              <td class="text-right tabular-nums font-bold text-sky-900">${fmtKg(r.remKg)}</td>
                            </tr>`;
                    }).join('');
                    const subHtml = (showCodeSubtotals && ck) ? `
                            <tr class="code-subtotal-row">
                              <td colspan="4" class="text-right font-extrabold">TOTAL ${esc(ck)}</td>
                              ${hasUnitCols ? `<td class="text-right tabular-nums font-extrabold">${fmtInt(grpInMc)}</td>` : ''}
                              <td class="text-right tabular-nums font-extrabold">${fmtKg(grpInKg)}</td>
                              ${hasUnitCols ? `<td class="text-right tabular-nums font-extrabold">${fmtInt(grpOutMc)}</td>` : ''}
                              <td class="text-right tabular-nums font-extrabold">${fmtKg(grpOutKg)}</td>
                              ${hasUnitCols ? `<td class="text-right tabular-nums font-extrabold">${fmtInt(grpRemMc)}</td>` : ''}
                              <td class="text-right tabular-nums font-extrabold">${fmtKg(grpRemKg)}</td>
                            </tr>` : '';
                    tbodies.push(`<tbody class="code-group-tbody">${rowsHtml}${subHtml}</tbody>`);
                    grpItems = [];
                  };
                  rows.forEach((r, idx) => {
                    const ck = getCk(r);
                    const nextCk = idx + 1 < rows.length ? getCk(rows[idx + 1]) : null;
                    grpItems.push(r);
                    if (nextCk !== ck || !ck) {
                      flushGroup(ck);
                    }
                  });
                  return tbodies.join('');
                })();

                return `
                  <div class="print-section-block">
                    ${renderOwnerBanner(o.name, o.color)}
                    <div>
                      <table>
                        ${colgroupHtml}
                        <thead>
                          <tr>
                            <th rowspan="2" class="text-center">No</th>
                            <th rowspan="2" class="text-center">Kode</th>
                            <th rowspan="2" class="text-center">Jenis Ikan</th>
                            <th rowspan="2" class="text-center">Size / Grade</th>
                            <th colspan="${span}" class="text-center">Stok Masuk</th>
                            <th colspan="${span}" class="text-center">Stok Keluar</th>
                            <th colspan="${span}" class="text-center">Sisa Stok</th>
                          </tr>
                          <tr class="grp-sub">
                            ${subHdrHtml}
                          </tr>
                        </thead>
                        ${groupedBodiesHtml}
                        <tfoot>
                          <tr>
                            <td colspan="4" class="text-right">TOTAL (${esc(o.name)})</td>
                            ${hasUnitCols ? `<td class="text-right tabular-nums">${fmtInt(sInMc)}</td>` : ''}
                            <td class="text-right tabular-nums">${fmtKg(sInKg)}</td>
                            ${hasUnitCols ? `<td class="text-right tabular-nums">${fmtInt(sOutMc)}</td>` : ''}
                            <td class="text-right tabular-nums">${fmtKg(sOutKg)}</td>
                            ${hasUnitCols ? `<td class="text-right tabular-nums">${fmtInt(sRemMc)}</td>` : ''}
                            <td class="text-right tabular-nums">${fmtKg(sRemKg)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                `;
              }).filter(Boolean).join('');

              const anyHasUnit = grandAllUnits.size > 0;
              const primaryUnitLbl = grandAllUnits.size === 1 ? Array.from(grandAllUnits)[0] : 'KMS';
              const inUnitText = formatGabUnits(grandInUnitMap) || (anyHasUnit ? `0 ${primaryUnitLbl}` : '');
              const outUnitText = formatGabUnits(grandOutUnitMap) || (anyHasUnit ? `0 ${primaryUnitLbl}` : '');
              const remUnitText = formatGabUnits(grandRemUnitMap) || (anyHasUnit ? `0 ${primaryUnitLbl}` : '');

              const kpiStrip = blocks ? `
                <div class="grid grid-cols-3 gap-3 mb-4">
                  <div class="border border-slate-300 rounded-lg px-3 py-2 bg-emerald-50/70" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <div class="text-[10px] font-bold uppercase text-slate-600">Total Masuk</div>
                    <div class="text-sm font-extrabold text-emerald-800 tabular-nums">${fmtKg(grandInKg)} kg</div>
                    ${inUnitText ? `<div class="text-[10.5px] text-slate-600 tabular-nums">${esc(inUnitText)}</div>` : ''}
                  </div>
                  <div class="border border-slate-300 rounded-lg px-3 py-2 bg-amber-50/70" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <div class="text-[10px] font-bold uppercase text-slate-600">Total Keluar</div>
                    <div class="text-sm font-extrabold text-amber-800 tabular-nums">${fmtKg(grandOutKg)} kg</div>
                    ${outUnitText ? `<div class="text-[10.5px] text-slate-600 tabular-nums">${esc(outUnitText)}</div>` : ''}
                  </div>
                  <div class="border border-slate-300 rounded-lg px-3 py-2 bg-sky-50/70" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <div class="text-[10px] font-bold uppercase text-slate-600">Sisa Stok</div>
                    <div class="text-sm font-extrabold text-sky-900 tabular-nums">${fmtKg(grandRemKg)} kg</div>
                    ${remUnitText ? `<div class="text-[10.5px] text-slate-600 tabular-nums">${esc(remUnitText)}</div>` : ''}
                  </div>
                </div>
              ` : '';

              html += kpiStrip + (blocks || `<div class="border border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs">Tidak ada data stok masuk/keluar pada periode/filter ini.</div>`);
              if (blocks && ownersTarget.length > 1) {
                const gtMasuk = anyHasUnit ? `${esc(inUnitText)} (${fmtKg(grandInKg)} kg)` : `${fmtKg(grandInKg)} kg`;
                const gtKeluar = anyHasUnit ? `${esc(outUnitText)} (${fmtKg(grandOutKg)} kg)` : `${fmtKg(grandOutKg)} kg`;
                const gtSisa = anyHasUnit ? `${esc(remUnitText)} (${fmtKg(grandRemKg)} kg)` : `${fmtKg(grandRemKg)} kg`;
                html += `
                  <div class="border border-slate-800 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold bg-slate-100" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <span>GRAND TOTAL KESELURUHAN</span>
                    <span class="tabular-nums">Masuk: ${gtMasuk} &nbsp;|&nbsp; Keluar: ${gtKeluar} &nbsp;|&nbsp; Sisa: ${gtSisa}</span>
                  </div>
                `;
              }
            } else if (mode === 'rekap') {
              const titleText = 'LAPORAN REKAPITULASI STOK PACKINGAN';
              const subText = ownerFilter === 'all'
                ? `${periodLabel} • Ringkasan per Kode, Jenis Ikan & Size`
                : `${periodLabel} • Pemilik: ${getOwner(ownerFilter).name} • Ringkasan per Kode, Jenis Ikan & Size`;
              modalTitle.textContent = `Pratinjau — ${titleText}`;
              html += buildPreviewHeader(titleText, subText);

              const balMapRek = computePackingBalances(endDate);
              let grandMc = 0, grandKg = 0;
              const blocks = ownersTarget.map(o => {
                const grouped = {};
                state.packings
                  .filter(p => !isArchived(p) && p.ownerId === o.id && matchProdFilter(p.product) && inRange(p.date))
                  .forEach(p => {
                    const b = balMapRek[p.id] || { remCartons: 0, remKg: 0 };
                    const remMc = b.remCartons;
                    const remKg = b.remKg;
                    if (remMc <= 0 && remKg <= 0.001) return;

                    const code = getProductCode(p);
                    const product = (p.product || '-').trim();
                    const size = (p.size || '-').trim();
                    const key = `${code}__${product.toLowerCase()}__${size.toLowerCase()}`;
                    if (!grouped[key]) {
                      grouped[key] = { code, product, size, totalMc: 0, totalKg: 0 };
                    }
                    grouped[key].totalMc += remMc;
                    grouped[key].totalKg = Math.round((grouped[key].totalKg + remKg) * 100) / 100;
                  });

                const rows = Object.values(grouped).sort((a, b) => {
                  const aKgOnly = a.totalMc <= 0 && a.totalKg > 0.001;
                  const bKgOnly = b.totalMc <= 0 && b.totalKg > 0.001;
                  return (Number(aKgOnly) - Number(bKgOnly))
                    || compareLayurCode(a.product, a.code, b.product, b.code)
                    || String(a.product || '').localeCompare(String(b.product || ''), 'id', { numeric: true, sensitivity: 'base' })
                    || compareKdpSize(a.product, a.code, a.size, b.product, b.code, b.size)
                    || String(a.size || '').localeCompare(String(b.size || ''), 'id', { numeric: true, sensitivity: 'base' })
                    || String(a.code || '').localeCompare(String(b.code || ''), 'id', { numeric: true, sensitivity: 'base' });
                });
                if (rows.length === 0) return '';

                const subMc = rows.reduce((s, r) => s + r.totalMc, 0);
                const subKg = Math.round(rows.reduce((s, r) => s + r.totalKg, 0) * 100) / 100;
                grandMc += subMc;
                grandKg = Math.round((grandKg + subKg) * 100) / 100;

                return `
                  <div class="print-section-block">
                    ${renderOwnerBanner(o.name, o.color)}
                    <div>
                      <table>
                        <colgroup>
                          <col style="width: 6%;">
                          <col style="width: 11%;">
                          <col style="width: 37%;">
                          <col style="width: 18%;">
                          <col style="width: 14%;">
                          <col style="width: 14%;">
                        </colgroup>
                        <thead>
                          <tr>
                            <th class="text-center">No</th>
                            <th class="text-center">Kode</th>
                            <th class="text-center">Jenis Ikan</th>
                            <th class="text-center">Size / Grade</th>
                            <th class="text-center">Total Kemasan</th>
                            <th class="text-center">Total KG</th>
                          </tr>
                        </thead>
                        ${(() => {
                          const getCk = (r) => {
                            const c = String(r.code || '').trim().toUpperCase();
                            return (c && c !== '-') ? c : '';
                          };
                          const codeCounts = {};
                          rows.forEach(r => {
                            const ck = getCk(r);
                            if (ck) codeCounts[ck] = (codeCounts[ck] || 0) + 1;
                          });
                          const showCodeSubtotals = Object.values(codeCounts).some(n => n > 1);
                          let grpItems = [];
                          let groupNo = 0;
                          const tbodies = [];
                          const flushGroup = (ck) => {
                            if (grpItems.length === 0) return;
                            groupNo += 1;
                            const span = grpItems.length;
                            const grpMc = grpItems.reduce((s, it) => s + it.totalMc, 0);
                            const grpKg = Math.round(grpItems.reduce((s, it) => s + it.totalKg, 0) * 100) / 100;
                            const uniqueNames = new Set(grpItems.map(it => String(it.product || '').trim().toUpperCase()));
                            const mergeName = uniqueNames.size === 1;
                            const codeLabel = grpItems[0].code && grpItems[0].code !== '-' ? grpItems[0].code : '-';
                            const rowsHtml = grpItems.map((r, i) => {
                              const isKgOnly = r.totalMc <= 0 && r.totalKg > 0.001;
                              const mergedCols = i === 0 ? `
                              <td rowspan="${span}" class="text-center tabular-nums font-semibold text-slate-600 align-middle">${groupNo}</td>
                              <td rowspan="${span}" class="text-center whitespace-nowrap font-semibold text-sky-700 align-middle">${esc(codeLabel)}</td>` : '';
                              const nameCol = mergeName
                                ? (i === 0 ? `<td rowspan="${span}" class="font-semibold text-slate-900 align-middle">${esc(r.product)}</td>` : '')
                                : `<td class="font-semibold text-slate-900">${esc(r.product)}</td>`;
                              return `
                            <tr>${mergedCols}
                              ${nameCol}
                              <td class="text-center whitespace-nowrap">${esc(r.size)}</td>
                              <td class="text-right tabular-nums font-semibold text-slate-900">${r.totalMc > 0 ? fmtInt(r.totalMc) : '-'}</td>
                              <td class="text-right tabular-nums font-bold ${isKgOnly ? 'text-amber-800' : 'text-slate-900'}">${fmtKg(r.totalKg)}</td>
                            </tr>`;
                            }).join('');
                            const subHtml = (showCodeSubtotals && ck) ? `
                            <tr class="code-subtotal-row">
                              <td colspan="4" class="text-right font-extrabold">TOTAL ${esc(ck)}</td>
                              <td class="text-right tabular-nums font-extrabold">${grpMc > 0 ? fmtInt(grpMc) : '-'}</td>
                              <td class="text-right tabular-nums font-extrabold">${fmtKg(grpKg)}</td>
                            </tr>` : '';
                            tbodies.push(`<tbody class="code-group-tbody">${rowsHtml}${subHtml}</tbody>`);
                            grpItems = [];
                          };
                          rows.forEach((r, idx) => {
                            const ck = getCk(r);
                            const nextCk = idx + 1 < rows.length ? getCk(rows[idx + 1]) : null;
                            grpItems.push(r);
                            if (nextCk !== ck || !ck) {
                              flushGroup(ck);
                            }
                          });
                          return tbodies.join('');
                        })()}
                        <tfoot>
                          <tr>
                            <td colspan="4" class="text-right">TOTAL (${esc(o.name)})</td>
                            <td class="text-right tabular-nums">${fmtInt(subMc)}</td>
                            <td class="text-right tabular-nums">${fmtKg(subKg)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    ${document.getElementById('previewShowLegendCheck')?.checked ? `<div class="px-3 py-1.5 bg-slate-50 border-t border-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] font-semibold text-slate-600" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                      <span>Keterangan:</span>
                      <span class="inline-flex items-center gap-1.5 text-slate-900"><span class="w-2.5 h-2.5 rounded-sm bg-slate-900 inline-block"></span> Hitam = MC</span>
                      <span class="inline-flex items-center gap-1.5 text-amber-800"><span class="w-2.5 h-2.5 rounded-sm bg-amber-800 inline-block"></span> Cokelat = Krg / Lainnya (Total KG)</span>
                    <span class="inline-flex items-center gap-1.5 text-sky-800"><span class="w-2.5 h-2.5 rounded-sm bg-sky-800 inline-block"></span> Biru = Total KG</span>
                    </div>` : ''}
                  </div>
                `;
              }).filter(Boolean).join('');

              html += blocks || `<div class="border border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs">Tidak ada sisa stok pada periode/filter ini.</div>`;
              if (blocks && ownersTarget.length > 1) {
                html += `
                  <div class="border-2 border-slate-800 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold bg-slate-100" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <span>GRAND TOTAL KESELURUHAN</span>
                    <span class="tabular-nums">${fmtInt(grandMc)} MC &nbsp;•&nbsp; ${fmtKg(grandKg)} kg</span>
                  </div>
                `;
              }
            } else {
              // 'rincian' — pecah per tanggal masuk
              const titleText = 'RINCIAN STOK PER JENIS IKAN, SIZE & TANGGAL MASUK';
              const subText = ownerFilter === 'all'
                ? periodLabel
                : `${periodLabel} • Pemilik: ${getOwner(ownerFilter).name}`;
              modalTitle.textContent = `Pratinjau — ${titleText}`;
              html += buildPreviewHeader(titleText, subText);

              if (currentPreviewLayout === 'matrix') {
                html += renderHorizontalDateMatrixByOwner(ownersTarget, false);
              } else {
                const showInOut = Boolean(document.getElementById('previewShowInOutCheck')?.checked);
                let grandInMc = 0, grandInKg = 0, grandOutMc = 0, grandOutKg = 0, grandRemMc = 0, grandRemKg = 0;

                const balMapRinc = computePackingBalances(endDate);
                const blocks = ownersTarget.map(o => {
                  const activeOnlyRinc = isRekapActiveOnly();
                  const ownerUnitSet = new Set();
                  const items = state.packings
                    .filter(p => !isArchived(p) && p.ownerId === o.id && matchProdFilter(p.product) && inRange(p.date))
                    .filter(p => {
                      if (!activeOnlyRinc) return true;
                      const b = balMapRinc[p.id] || { remCartons: 0, remKg: 0 };
                      return b.remKg > 0.001 || b.remCartons > 0;
                    })
                    .map(p => {
                      const b = balMapRinc[p.id] || { inCartons: 0, inKg: 0, outCartons: 0, outKg: 0, remCartons: 0, remKg: 0 };
                      const rawU = String(p.unit || '').trim();
                      const cleanU = (rawU && rawU !== '-') ? rawU.toUpperCase() : '';
                      if (cleanU && (b.inCartons > 0 || b.outCartons > 0 || b.remCartons > 0)) ownerUnitSet.add(cleanU);
                      return {
                        code: getProductCode(p),
                        product: p.product || '-',
                        size: p.size || '-',
                        date: p.date,
                        inMc: b.inCartons, inKg: b.inKg, outMc: b.outCartons, outKg: b.outKg,
                        remMc: b.remCartons, remKg: b.remKg
                      };
                    })
                    .sort((a, b) => {
                      const aKgOnly = a.remMc <= 0 && a.remKg > 0.001;
                      const bKgOnly = b.remMc <= 0 && b.remKg > 0.001;
                      return (Number(aKgOnly) - Number(bKgOnly)) || compareLayurCode(a.product, a.code, b.product, b.code) || a.product.localeCompare(b.product) || compareKdpSize(a.product, a.code, a.size, b.product, b.code, b.size) || a.size.localeCompare(b.size) || a.date.localeCompare(b.date);
                    });

                  if (items.length === 0) return '';
                  const sInMc = items.reduce((s, r) => s + r.inMc, 0);
                  const sInKg = Math.round(items.reduce((s, r) => s + r.inKg, 0) * 100) / 100;
                  const sOutMc = items.reduce((s, r) => s + r.outMc, 0);
                  const sOutKg = Math.round(items.reduce((s, r) => s + r.outKg, 0) * 100) / 100;
                  const sRemMc = items.reduce((s, r) => s + r.remMc, 0);
                  const sRemKg = Math.round(items.reduce((s, r) => s + r.remKg, 0) * 100) / 100;
                  grandInMc += sInMc; grandInKg = Math.round((grandInKg + sInKg) * 100) / 100;
                  grandOutMc += sOutMc; grandOutKg = Math.round((grandOutKg + sOutKg) * 100) / 100;
                  grandRemMc += sRemMc; grandRemKg = Math.round((grandRemKg + sRemKg) * 100) / 100;

                  const hasUnitCols = ownerUnitSet.size > 0 && (sInMc > 0 || sOutMc > 0 || sRemMc > 0);
                  const unitLbl = ownerUnitSet.size === 1 ? Array.from(ownerUnitSet)[0] : 'KMS';

                  if (showInOut) {
                    const span = hasUnitCols ? 2 : 1;
                    return `
                      <div class="print-section-block">
                        ${renderOwnerBanner(o.name, o.color)}
                        <div>
                          <table>
                            ${hasUnitCols ? `
                            <colgroup>
                              <col style="width: 11%;">
                              <col style="width: 26%;">
                              <col style="width: 12%;">
                              <col style="width: 7.5%;">
                              <col style="width: 9.5%;">
                              <col style="width: 7.5%;">
                              <col style="width: 9.5%;">
                              <col style="width: 7.5%;">
                              <col style="width: 9.5%;">
                            </colgroup>` : `
                            <colgroup>
                              <col style="width: 13%;">
                              <col style="width: 34%;">
                              <col style="width: 14%;">
                              <col style="width: 13%;">
                              <col style="width: 13%;">
                              <col style="width: 13%;">
                            </colgroup>`}
                            <thead>
                              <tr>
                                <th rowspan="2" class="text-center">Tgl Masuk</th>
                                <th rowspan="2" class="text-center">Jenis Ikan</th>
                                <th rowspan="2" class="text-center">Size / Grade</th>
                                <th colspan="${span}" class="text-center">Stok Masuk</th>
                                <th colspan="${span}" class="text-center">Stok Keluar</th>
                                <th colspan="${span}" class="text-center">Sisa Stok</th>
                              </tr>
                              <tr class="grp-sub">
                                ${hasUnitCols ? `<th class="text-center">${esc(unitLbl)}</th><th class="text-center">KG</th><th class="text-center">${esc(unitLbl)}</th><th class="text-center">KG</th><th class="text-center">${esc(unitLbl)}</th><th class="text-center">KG</th>` : `<th class="text-center">KG</th><th class="text-center">KG</th><th class="text-center">KG</th>`}
                              </tr>
                            </thead>
                            <tbody>
                              ${items.map(r => `
                                <tr>
                                  <td class="text-center whitespace-nowrap tabular-nums">${fmtDate(r.date)}</td>
                                  <td class="font-semibold text-slate-900">${esc(r.product)}${r.code && r.code !== '-' ? ` <span class="text-sky-700 whitespace-nowrap ml-1">${esc(r.code)}</span>` : ''}</td>
                                  <td class="text-center whitespace-nowrap">${esc(r.size)}</td>
                                  ${hasUnitCols ? `<td class="text-right tabular-nums">${fmtInt(r.inMc)}</td>` : ''}
                                  <td class="text-right tabular-nums">${fmtKg(r.inKg)}</td>
                                  ${hasUnitCols ? `<td class="text-right tabular-nums text-amber-800">${fmtInt(r.outMc)}</td>` : ''}
                                  <td class="text-right tabular-nums text-amber-800">${fmtKg(r.outKg)}</td>
                                  ${hasUnitCols ? `<td class="text-right tabular-nums font-semibold text-sky-900">${fmtInt(r.remMc)}</td>` : ''}
                                  <td class="text-right tabular-nums font-bold text-sky-900">${fmtKg(r.remKg)}</td>
                                </tr>
                              `).join('')}
                            </tbody>
                            <tfoot>
                              <tr>
                                <td colspan="3" class="text-right">TOTAL (${esc(o.name)})</td>
                                ${hasUnitCols ? `<td class="text-right tabular-nums">${fmtInt(sInMc)}</td>` : ''}
                                <td class="text-right tabular-nums">${fmtKg(sInKg)}</td>
                                ${hasUnitCols ? `<td class="text-right tabular-nums">${fmtInt(sOutMc)}</td>` : ''}
                                <td class="text-right tabular-nums">${fmtKg(sOutKg)}</td>
                                ${hasUnitCols ? `<td class="text-right tabular-nums">${fmtInt(sRemMc)}</td>` : ''}
                                <td class="text-right tabular-nums">${fmtKg(sRemKg)}</td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </div>
                    `;
                  }

                  return `
                    <div class="print-section-block">
                      ${renderOwnerBanner(o.name, o.color)}
                      <div>
                        <table>
                          <colgroup>
                            <col style="width: 14%;">
                            <col style="width: 42%;">
                            <col style="width: 18%;">
                            <col style="width: 13%;">
                            <col style="width: 13%;">
                          </colgroup>
                          <thead>
                            <tr>
                              <th class="text-center">Tgl Masuk</th>
                              <th class="text-center">Jenis Ikan</th>
                              <th class="text-center">Size / Grade</th>
                              <th class="text-center">Total Kemasan</th>
                              <th class="text-center">Total KG</th>
                            </tr>
                          </thead>
                          <tbody>
                            ${items.map(r => {
                              const isKgOnly = r.remMc <= 0 && r.remKg > 0.001;
                              return `
                              <tr>
                                <td class="text-center whitespace-nowrap tabular-nums">${fmtDate(r.date)}</td>
                                <td class="font-semibold text-slate-900">${esc(r.product)}${r.code && r.code !== '-' ? ` <span class="text-sky-700 whitespace-nowrap ml-1">${esc(r.code)}</span>` : ''}</td>
                                <td class="text-center whitespace-nowrap">${esc(r.size)}</td>
                                <td class="text-right tabular-nums font-semibold text-slate-900">${r.remMc > 0 ? fmtInt(r.remMc) : (r.remKg > 0.001 ? '-' : '0')}</td>
                                <td class="text-right tabular-nums font-bold ${isKgOnly ? 'text-amber-800' : 'text-slate-900'}">${fmtKg(r.remKg)}</td>
                              </tr>`;
                            }).join('')}
                          </tbody>
                          <tfoot>
                            <tr>
                              <td colspan="3" class="text-right">TOTAL (${esc(o.name)})</td>
                              <td class="text-right tabular-nums">${fmtInt(sRemMc)}</td>
                              <td class="text-right tabular-nums">${fmtKg(sRemKg)}</td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                      ${document.getElementById('previewShowLegendCheck')?.checked ? `<div class="px-3 py-1.5 bg-slate-50 border-t border-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] font-semibold text-slate-600" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                        <span>Keterangan:</span>
                        <span class="inline-flex items-center gap-1.5 text-slate-900"><span class="w-2.5 h-2.5 rounded-sm bg-slate-900 inline-block"></span> Hitam = MC</span>
                        <span class="inline-flex items-center gap-1.5 text-amber-800"><span class="w-2.5 h-2.5 rounded-sm bg-amber-800 inline-block"></span> Cokelat = Krg / Lainnya (Total KG)</span>
                    <span class="inline-flex items-center gap-1.5 text-sky-800"><span class="w-2.5 h-2.5 rounded-sm bg-sky-800 inline-block"></span> Biru = Total KG</span>
                      </div>` : ''}
                    </div>
                  `;
                }).filter(Boolean).join('');

                html += blocks || `<div class="border border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs">Tidak ada data pada periode/filter ini.</div>`;
                if (blocks && ownersTarget.length > 1) {
                  html += `
                    <div class="border-2 border-slate-800 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold bg-slate-100" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                      <span>GRAND TOTAL KESELURUHAN</span>
                      <span class="tabular-nums">${showInOut ? `Masuk: ${fmtKg(grandInKg)} kg &nbsp;|&nbsp; Keluar: ${fmtKg(grandOutKg)} kg &nbsp;|&nbsp; Sisa: ${fmtKg(grandRemKg)} kg` : `${fmtInt(grandRemMc)} Kemasan &nbsp;•&nbsp; ${fmtKg(grandRemKg)} kg`}</span>
                    </div>
                  `;
                }
              }
            }
          }

          if (mode === 'per_produk') {
            modalTitle.textContent = 'Pratinjau Cetak per Jenis Produk';
            const inRangePP = d => (!startDate || d >= startDate) && (!endDate || d <= endDate);
            const ownerMatchPP = oid => (ownerFilter === 'all' || oid === ownerFilter);

            const events = [];
            state.packings.forEach(p => {
              if (!inRangePP(p.date) || !ownerMatchPP(p.ownerId)) return;
              const pName = String(p.product || '').trim() || 'TANPA NAMA';
              const sz = String(p.size || '').trim() || '-';
              const unit = String(p.unit || '').trim() || 'MC';
              const mc = Number(p.cartons) || 0;
              const kg = Number(p.totalKg) || 0;
              events.push({ prodName: pName, size: sz, unit, date: p.date, id: p.id || '', isOut: false, mc, kg });
            });
            state.outbounds.forEach(o => {
              if (!inRangePP(o.date)) return;
              const info = getOutboundInfo(o);
              if (!ownerMatchPP(info.ownerId)) return;
              const pName = String(info.product || '').trim() || 'TANPA NAMA';
              const sz = String(info.size || '').trim() || '-';
              const unit = String((info && info.unit) || o.unit || '').trim() || 'MC';
              const mc = Number(o.cartons) || 0;
              const kg = Number(o.kg) || 0;
              events.push({ prodName: pName, size: sz, unit, date: o.date, id: o.id || '', isOut: true, mc: -mc, kg: -kg });
            });

            const prodNames = [...new Set(events.map(ev => ev.prodName))].sort((a, b) => a.localeCompare(b));
            const prodSel = document.getElementById('previewProductSelect');
            let selectedProd = '__all__';
            if (prodSel) {
              const prevVal = prodSel.value;
              prodSel.innerHTML = `<option value="__all__">Semua Produk (${prodNames.length})</option>` +
                prodNames.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
              if (keepLayout && prevVal && (prevVal === '__all__' || prodNames.includes(prevVal))) {
                prodSel.value = prevVal;
              } else if (productFilter !== 'all') {
                const matched = prodNames.find(n => n.toLowerCase() === productFilter.toLowerCase());
                prodSel.value = matched || '__all__';
              } else {
                prodSel.value = '__all__';
              }
              selectedProd = prodSel.value;
            }

            const targetProds = selectedProd === '__all__' ? prodNames : prodNames.filter(n => n === selectedProd);
            const ownerTitle = ownerFilter === 'all' ? 'Semua Pemilik' : (getOwner(ownerFilter)?.name || 'Pemilik');
            let maxSizeTables = 0;

            const prodBlocks = targetProds.map(pName => {
              const pEvents = events
                .filter(ev => ev.prodName === pName)
                .sort((a, b) => String(a.date).localeCompare(String(b.date)) || Number(a.isOut) - Number(b.isOut) || String(a.id).localeCompare(String(b.id)));

              const sizeMap = {};
              pEvents.forEach(ev => {
                if (!sizeMap[ev.size]) sizeMap[ev.size] = { size: ev.size, rows: [], units: new Set() };
                sizeMap[ev.size].rows.push(ev);
                if (ev.mc !== 0 && ev.unit) sizeMap[ev.size].units.add(ev.unit.toUpperCase());
              });
              const sizeGroups = Object.values(sizeMap).sort((a, b) => (isLayurProduct(pName, '') ? (getLayurCodeRank(a.size) - getLayurCodeRank(b.size)) : 0) || (isKdpProduct(pName, '') ? (getKdpSizeRank(a.size) - getKdpSizeRank(b.size)) : 0) || a.size.localeCompare(b.size));
              if (sizeGroups.length > maxSizeTables) maxSizeTables = sizeGroups.length;

              let prodInMc = 0, prodOutMc = 0, prodInKg = 0, prodOutKg = 0;
              const subTablesHtml = sizeGroups.map(sg => {
                const unitLabel = sg.units.size === 1 ? [...sg.units][0] : (sg.units.size > 1 ? 'KEMASAN' : 'MC');
                let netMc = 0, netKg = 0;
                const rowsHtml = sg.rows.map(r => {
                  netMc += r.mc;
                  netKg = Math.round((netKg + r.kg) * 100) / 100;
                  if (r.isOut) {
                    prodOutMc += Math.abs(r.mc);
                    prodOutKg = Math.round((prodOutKg + Math.abs(r.kg)) * 100) / 100;
                  } else {
                    prodInMc += r.mc;
                    prodInKg = Math.round((prodInKg + r.kg) * 100) / 100;
                  }
                  const mcText = r.mc !== 0 ? fmtInt(r.mc) : '-';
                  const kgText = fmtKg(r.kg);
                  const rowClr = r.isOut ? 'color:#b91c1c; font-weight:600;' : 'color:#0f172a;';
                  return `
                    <tr>
                      <td style="text-align:center; padding:5px 8px; border-right:1px solid #475569; border-bottom:1px solid #64748b; font-variant-numeric:tabular-nums; white-space:nowrap; ${rowClr}">${mcText}</td>
                      <td style="text-align:right; padding:5px 8px; border-bottom:1px solid #64748b; font-variant-numeric:tabular-nums; white-space:nowrap; ${rowClr}">${kgText}</td>
                    </tr>`;
                }).join('');
                const netMcClr = netMc < 0 ? 'color:#b91c1c;' : 'color:#065f46;';
                const netKgClr = netKg < 0 ? 'color:#b91c1c;' : 'color:#065f46;';
                return `
                  <div style="break-inside:avoid; page-break-inside:avoid; border:1.5px solid #334155; border-radius:6px; overflow:hidden; min-width:142px; flex:0 0 auto; background:#fff;">
                    <table style="border-collapse:collapse; width:100%; font-size:11px; table-layout:auto;">
                      <thead>
                        <tr>
                          <th colspan="2" style="background:#00b050 !important; color:#0f172a !important; font-weight:800; font-size:11.5px; text-align:center; padding:5px 8px; border-bottom:1px solid #334155; text-transform:uppercase; -webkit-print-color-adjust:exact; print-color-adjust:exact;">${esc(sg.size)}</th>
                        </tr>
                        <tr>
                          <th style="background:#00b050 !important; color:#0f172a !important; font-weight:700; font-size:10px; text-align:center; padding:4px 8px; border-right:1px solid #334155; border-bottom:1.5px solid #334155; text-transform:uppercase; -webkit-print-color-adjust:exact; print-color-adjust:exact;">${esc(unitLabel)}</th>
                          <th style="background:#00b050 !important; color:#0f172a !important; font-weight:700; font-size:10px; text-align:center; padding:4px 8px; border-bottom:1.5px solid #334155; text-transform:uppercase; -webkit-print-color-adjust:exact; print-color-adjust:exact;">KG</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${rowsHtml}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td style="background:#ecfdf5 !important; font-weight:800; text-align:center; padding:5px 8px; border-right:1px solid #334155; border-top:1.5px solid #334155; font-variant-numeric:tabular-nums; white-space:nowrap; ${netMcClr} -webkit-print-color-adjust:exact; print-color-adjust:exact;">${fmtInt(netMc)}</td>
                          <td style="background:#ecfdf5 !important; font-weight:800; text-align:right; padding:5px 8px; border-top:1.5px solid #334155; font-variant-numeric:tabular-nums; white-space:nowrap; ${netKgClr} -webkit-print-color-adjust:exact; print-color-adjust:exact;">${fmtKg(netKg)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>`;
              }).join('');

              const netProdMc = prodInMc - prodOutMc;
              const netProdKg = Math.round((prodInKg - prodOutKg) * 100) / 100;
              return `
                <div class="print-section-block" style="margin-bottom:18px; border:1px solid #94a3b8; border-radius:10px; overflow:hidden; background:#fff;">
                  <div class="print-owner-banner flex items-center justify-between gap-2" style="background:#0c4a6e !important; color:#fff !important; -webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <span>${esc(pName)}</span>
                    <span style="font-size:10px; font-weight:600; opacity:0.9;">${sizeGroups.length} size</span>
                  </div>
                  <div style="padding:12px; display:flex; flex-wrap:wrap; align-items:flex-start; gap:10px;">
                    ${subTablesHtml}
                  </div>
                  <div style="padding:7px 12px; background:#f8fafc; border-top:1px solid #cbd5e1; display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; font-size:10.5px; -webkit-print-color-adjust:exact; print-color-adjust:exact;">
                    <span class="text-slate-600">Masuk: <strong class="text-emerald-700">${fmtInt(prodInMc)} / ${fmtKg(prodInKg)} kg</strong> &nbsp;•&nbsp; Keluar: <strong class="text-rose-700">-${fmtInt(prodOutMc)} / -${fmtKg(prodOutKg)} kg</strong></span>
                    <span class="font-extrabold text-slate-900">Sisa: ${fmtInt(netProdMc)} kemasan &nbsp;•&nbsp; ${fmtKg(netProdKg)} kg</span>
                  </div>
                </div>`;
            }).join('');

            html = `
              <div class="border-b-2 border-slate-800 pb-3 mb-4 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div class="text-xs font-extrabold uppercase tracking-wider text-sky-900">PT. MARINDO JAYA MAROS</div>
                  <h2 class="text-base font-extrabold text-slate-900 mt-0.5">RINCIAN STOK PER JENIS PRODUK</h2>
                  <p class="text-[11px] text-slate-600 mt-0.5">Pemilik: <strong>${esc(ownerTitle)}</strong> &nbsp;•&nbsp; ${esc(periodLabel)}</p>
                </div>
                <div class="text-right text-[10px] text-slate-500">
                  Dicetak: ${fmtDate(todayISO())}
                </div>
              </div>
              ${prodBlocks || '<div class="border border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs">Tidak ada data produk pada filter ini.</div>'}
              <div class="mt-2 px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] font-semibold text-slate-600" style="-webkit-print-color-adjust:exact; print-color-adjust:exact;">
                <span>Keterangan:</span>
                <span class="inline-flex items-center gap-1.5 text-slate-900"><span class="w-2.5 h-2.5 rounded-sm bg-slate-900 inline-block"></span> Hitam = Barang Masuk</span>
                <span class="inline-flex items-center gap-1.5 text-rose-700"><span class="w-2.5 h-2.5 rounded-sm bg-rose-700 inline-block"></span> Merah (−) = Barang Keluar</span>
              </div>
            `;
            container.innerHTML = html;
            applyPrintOrientation(maxSizeTables >= 4, maxSizeTables);
            const modal = document.getElementById('printPreviewModal');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            scheduleLucideIcons();
            return;
          }

          container.innerHTML = html;

          const shouldLandscape = (currentPreviewLayout === 'matrix' && maxMatrixCols >= 8);
          applyPrintOrientation(shouldLandscape, maxMatrixCols);
          const modal = document.getElementById('printPreviewModal');
          modal.classList.remove('hidden');
          modal.classList.add('flex');
          scheduleLucideIcons();
        }

        function closePrintPreview() {
          const modal = document.getElementById('printPreviewModal');
          modal.classList.add('hidden');
          modal.classList.remove('flex');
          document.body.classList.remove('print-from-preview');
        }

        document.getElementById('layoutVerticalBtn').addEventListener('click', () => setPreviewLayout('vertical'));
        document.getElementById('previewShowInOutCheck')?.addEventListener('change', () => {
          if (currentPreviewMode === 'rincian') openPrintPreview('rincian', true);
        });
        const showLegendCheckEl = document.getElementById('previewShowLegendCheck');
        if (showLegendCheckEl) {
          try { showLegendCheckEl.checked = localStorage.getItem('stockpack_show_legend_v1') === '1'; } catch (e) {}
          showLegendCheckEl.addEventListener('change', () => {
            try { localStorage.setItem('stockpack_show_legend_v1', showLegendCheckEl.checked ? '1' : '0'); } catch (e) {}
            if (currentPreviewMode) openPrintPreview(currentPreviewMode, true);
          });
        }
        document.getElementById('layoutMatrixBtn').addEventListener('click', () => setPreviewLayout('matrix'));
        document.getElementById('closePrintPreviewBtn').addEventListener('click', closePrintPreview);
        window.addEventListener('beforeprint', () => {
          const modal = document.getElementById('printPreviewModal');
          if (modal && !modal.classList.contains('hidden')) {
            document.body.classList.add('print-from-preview');
          }
        });
        window.addEventListener('afterprint', () => {
          document.body.classList.remove('print-from-preview');
        });
        document.getElementById('doActualPrintBtn').addEventListener('click', () => {
          document.body.classList.add('print-from-preview');
          setTimeout(() => window.print(), 50);
        });
        document.getElementById('printRekapBtn').addEventListener('click', () => openPrintPreview('rekap'));
        document.getElementById('printRekapGabunganBtn').addEventListener('click', () => openPrintPreview('rekap_gabungan'));
        document.getElementById('previewProductSelect').addEventListener('change', () => openPrintPreview('per_produk', true));
        document.getElementById('printRincianOnlyBtn').addEventListener('click', () => openPrintPreview('rincian'));
        document.getElementById('printPemilikBtn').addEventListener('click', () => openPrintPreview('pemilik'));
        document.getElementById('printDailyCombinedBtn').addEventListener('click', () => openPrintPreview('daily_combined'));
        document.getElementById('printDailyInBtn').addEventListener('click', () => openPrintPreview('daily_in'));
        document.getElementById('printDailyOutBtn').addEventListener('click', () => openPrintPreview('daily_out'));
        document.getElementById('dashReportDate').addEventListener('change', renderDashboard);

        document.getElementById('packingDateFilter').addEventListener('change', renderPackingTable);
        document.getElementById('packingTodayBtn').addEventListener('click', () => {
          document.getElementById('packingDateFilter').value = todayISO();
          renderPackingTable();
          scheduleLucideIcons();
        });
        document.getElementById('packingAllDateBtn').addEventListener('click', () => {
          document.getElementById('packingDateFilter').value = '';
          renderPackingTable();
          scheduleLucideIcons();
        });

        document.getElementById('keluarDateFilter').addEventListener('change', renderKeluarTable);
        document.getElementById('keluarTodayBtn').addEventListener('click', () => {
          document.getElementById('keluarDateFilter').value = todayISO();
          renderKeluarTable();
          scheduleLucideIcons();
        });
        document.getElementById('keluarAllDateBtn').addEventListener('click', () => {
          document.getElementById('keluarDateFilter').value = '';
          renderKeluarTable();
          scheduleLucideIcons();
        });

        // Master Data sub-tabs & searches
        document.getElementById('masterTabBarangBtn').addEventListener('click', () => switchMasterTab('barang'));
        document.getElementById('masterTabPemilikBtn').addEventListener('click', () => switchMasterTab('pemilik'));
        document.getElementById('masterProductSearch').addEventListener('input', () => {
          renderMasterData();
          scheduleLucideIcons();
        });
        document.getElementById('masterProductSort')?.addEventListener('change', () => {
          renderMasterData();
          scheduleLucideIcons();
        });
        document.getElementById('masterProductStockFilter')?.addEventListener('change', () => {
          renderMasterData();
          scheduleLucideIcons();
        });
        document.getElementById('masterOwnerSearch').addEventListener('input', () => {
          renderMasterData();
          scheduleLucideIcons();
        });

        // Master Barang modal & CRUD
        document.getElementById('addProductBtn').addEventListener('click', () => {
          document.getElementById('productForm').reset();
          document.getElementById('productEditId').value = '';
          document.getElementById('productCode').value = '';
          document.getElementById('productUnit').value = 'MC';
          document.getElementById('productUnitCustom').value = '';
          document.getElementById('productUnitCustom').classList.add('hidden');
          const hint = document.getElementById('productSizeHint');
          if (hint) hint.classList.remove('hidden');
          document.getElementById('productModalTitle').textContent = 'Tambah Master Barang';
          openModal('productModal');
        });
        document.getElementById('productUnit').addEventListener('change', (e) => {
          const customEl = document.getElementById('productUnitCustom');
          if (e.target.value === 'Lainnya') {
            customEl.classList.remove('hidden');
            customEl.focus();
          } else {
            customEl.classList.add('hidden');
            customEl.value = '';
          }
        });

        document.getElementById('productForm').addEventListener('submit', e => {
          e.preventDefault();
          if (!Array.isArray(state.products)) state.products = [];
          const editId = document.getElementById('productEditId').value;
          const code = document.getElementById('productCode').value.trim().toUpperCase();
          const name = document.getElementById('productName').value.trim();
          const sizeRaw = document.getElementById('productSize').value.trim();
          const selUnit = document.getElementById('productUnit').value || 'MC';
          const customUnit = (document.getElementById('productUnitCustom').value || '').trim();
          const unit = selUnit === 'Lainnya' ? (customUnit || 'Pcs') : selUnit;
          const stdKg = parseFloat(document.getElementById('productStdKg').value) || 0;
          const notes = document.getElementById('productNotes').value.trim();
          if (!name) return;
          const normName = name.toLowerCase();
          const normNotes = notes.toLowerCase();

          if (editId) {
            const size = sizeRaw;
            const normSize = size.toLowerCase();
            const dupPair = state.products.some(x => {
              if (x.id === editId) return false;
              const xCode = String(x.code || '').trim().toUpperCase();
              const xName = String(x.name || '').trim().toLowerCase();
              const xSize = String(x.size || '').trim().toLowerCase();
              const xNotes = String(x.notes || '').trim().toLowerCase();
              return code
                ? (xCode === code && xName === normName && xSize === normSize && xNotes === normNotes)
                : (!xCode && xName === normName && xSize === normSize && xNotes === normNotes);
            });
            if (dupPair) {
              showToast(code
                ? `Kode "${code}" dengan jenis "${name}", size "${size || '-'}", dan keterangan yang sama sudah ada.`
                : `Barang "${name}" dengan size "${size || '-'}" dan keterangan yang sama sudah ada.`, 'warning');
              return;
            }
            const p = state.products.find(x => x.id === editId);
            if (p) {
              const oldCode = String(p.code || '').trim().toUpperCase();
              const oldName = String(p.name || '').trim().toLowerCase();
              const oldSize = String(p.size || '').trim().toLowerCase();
              Object.assign(p, { code, name, size, unit, stdKg, notes });
              if (oldCode && oldCode !== code) {
                state.packings.forEach(pk => {
                  const pkCode = String(pk.productCode || '').trim().toUpperCase();
                  const pkName = String(pk.product || pk.name || '').trim().toLowerCase();
                  const pkSize = String(pk.size || '').trim().toLowerCase();
                  if (pkCode === oldCode && pkName === oldName && (!oldSize || pkSize === oldSize)) {
                    pk.productCode = code;
                  }
                });
              }
            }
            showToast(`Master barang "${name}${size ? ' (' + size + ')' : ''}" diperbarui.`);
          } else {
            const parsedSizes = sizeRaw
              ? [...new Set(sizeRaw.split(',').map(s => s.trim()).filter(Boolean))]
              : [''];
            let added = 0;
            let skipped = 0;
            parsedSizes.forEach(sz => {
              const normSz = sz.toLowerCase();
              const dupPair = state.products.some(x => {
                const xCode = String(x.code || '').trim().toUpperCase();
                const xName = String(x.name || '').trim().toLowerCase();
                const xSize = String(x.size || '').trim().toLowerCase();
                const xNotes = String(x.notes || '').trim().toLowerCase();
                return code
                  ? (xCode === code && xName === normName && xSize === normSz && xNotes === normNotes)
                  : (!xCode && xName === normName && xSize === normSz && xNotes === normNotes);
              });
              if (dupPair) {
                skipped++;
                return;
              }
              state.products.push({ id: uid('prd'), code, name, size: sz, unit, stdKg, notes });
              added++;
            });
            if (added === 0) {
              showToast(code
                ? `Kode "${code}" dengan jenis "${name}", size, dan keterangan yang sama sudah ada.`
                : `Barang "${name}" dengan size dan keterangan yang sama sudah ada.`, 'warning');
              return;
            }
            if (added === 1) {
              const onlySz = parsedSizes.find(sz => sz) || '';
              const label = code ? `${code} — ${name}` : name;
              showToast(`Master barang "${label}${onlySz ? ' (' + onlySz + ')' : ''}" ditambahkan.`);
            } else {
              const label = code ? `kode "${code}"` : `"${name}"`;
              showToast(`${added} varian size ditambahkan untuk ${label}${skipped ? ` (${skipped} duplikat dilewati)` : ''}.`);
            }
          }
          saveState();
          if (window.MJMBridge && typeof window.MJMBridge.emit === 'function') {
            window.MJMBridge.emit('CATALOG_SYNCED', { source: 'stockpack_product' }, 'stockpack');
          }
          closeModal('productModal');
          renderAll();
        });

        // ---------- Master Jenis Barang: Template & Impor CSV ----------
        function downloadProductCsvTemplate() {
          const bom = '\uFEFF';
          const lines = [
            'kode,nama_barang,size,satuan,berat_per_satuan,catatan',
            'KDP,KDP UTUH,0.3-0.5,Pack,0,Contoh data - silakan hapus atau ubah',
            'KDP,KDP UTUH,0.5-1,Pack,0,',
            'KDP,KDP UTUH,1-2,Pack,0,',
            'KDP,KDP UTUH,2-4,Pack,0,',
            'KDP,KDP UTUH,4 UP,Pack,0,',
            'TUNA,TUNA LOIN,5 UP,MC,20,Contoh satuan MC dengan berat standar 20 kg'
          ];
          const blob = new Blob([bom + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'template_jenis_barang.csv';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast('Template CSV jenis barang diunduh.');
        }

        function parseCsvLine(line, delimiter) {
          const out = [];
          let cur = '';
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (inQuotes) {
              if (ch === '"') {
                if (line[i + 1] === '"') { cur += '"'; i++; }
                else inQuotes = false;
              } else {
                cur += ch;
              }
            } else {
              if (ch === '"') inQuotes = true;
              else if (ch === delimiter) { out.push(cur.trim()); cur = ''; }
              else cur += ch;
            }
          }
          out.push(cur.trim());
          return out;
        }

        function handleImportProductCsv(file) {
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => {
            try {
              const rawText = String(ev.target?.result || '').replace(/^\uFEFF/, '');
              const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
              if (lines.length < 2) {
                showToast('File CSV kosong atau tidak memiliki baris data.', 'warning');
                return;
              }
              const firstLine = lines[0];
              const semiCount = (firstLine.match(/;/g) || []).length;
              const commaCount = (firstLine.match(/,/g) || []).length;
              const delimiter = semiCount > commaCount ? ';' : ',';

              const rawHeaders = parseCsvLine(firstLine, delimiter).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
              const findIdx = aliases => rawHeaders.findIndex(h => aliases.includes(h));
              const idxCode = findIdx(['kode', 'code', 'kodebarang', 'productcode']);
              const idxName = findIdx(['namabarang', 'nama', 'name', 'barang', 'jenisikan', 'produk', 'product']);
              const idxSize = findIdx(['size', 'grade', 'ukuran', 'sizegrade']);
              const idxUnit = findIdx(['satuan', 'unit', 'kemasan']);
              const idxKg = findIdx(['beratpersatuan', 'berat', 'stdkg', 'kgpermc', 'beratmc', 'kg']);
              const idxNotes = findIdx(['catatan', 'notes', 'keterangan', 'ket']);

              if (idxName === -1) {
                showToast('Kolom "nama_barang" tidak ditemukan pada header CSV. Gunakan Template CSV.', 'error');
                return;
              }

              let added = 0, skipped = 0, invalid = 0;
              for (let i = 1; i < lines.length; i++) {
                const cols = parseCsvLine(lines[i], delimiter);
                const name = String(cols[idxName] || '').trim();
                if (!name) { invalid++; continue; }
                const code = idxCode >= 0 ? String(cols[idxCode] || '').trim().toUpperCase() : '';
                const sizeRaw = idxSize >= 0 ? String(cols[idxSize] || '').trim() : '';
                const unit = (idxUnit >= 0 ? String(cols[idxUnit] || '').trim() : '') || 'MC';
                const stdKgRaw = idxKg >= 0 ? String(cols[idxKg] || '').replace(',', '.').trim() : '0';
                const stdKg = parseFloat(stdKgRaw) || 0;
                const notes = idxNotes >= 0 ? String(cols[idxNotes] || '').trim() : '';

                const parsedSizes = sizeRaw
                  ? [...new Set(sizeRaw.split(',').map(s => s.trim()).filter(Boolean))]
                  : [''];
                const normName = name.toLowerCase();

                parsedSizes.forEach(sz => {
                  const normSz = sz.toLowerCase();
                  const dup = state.products.some(x => {
                    const xCode = String(x.code || '').trim().toUpperCase();
                    const xName = String(x.name || '').trim().toLowerCase();
                    const xSize = String(x.size || '').trim().toLowerCase();
                    return code
                      ? (xCode === code && xSize === normSz)
                      : (!xCode && xName === normName && xSize === normSz);
                  });
                  if (dup) {
                    skipped++;
                    return;
                  }
                  state.products.push({ id: uid('prd'), code, name, size: sz, unit, stdKg, notes });
                  added++;
                });
              }

              if (added === 0) {
                showToast(`Tidak ada barang baru ditambahkan (${skipped} duplikat dilewati${invalid ? `, ${invalid} tidak valid` : ''}).`, 'warning');
                return;
              }
              saveState();
              renderAll();
              showToast(`Impor berhasil: ${added} jenis barang ditambahkan${skipped ? `, ${skipped} duplikat dilewati` : ''}${invalid ? `, ${invalid} baris dilewati` : ''}.`);
            } catch (err) {
              console.error('CSV import error:', err);
              showToast('Gagal membaca file CSV. Pastikan format sesuai Template CSV.', 'error');
            }
          };
          reader.readAsText(file, 'utf-8');
        }

        // ---------- Input Stok Masuk: Template & Impor Excel (.xlsx/.xls) / CSV ----------
        function downloadPackingExcelTemplate() {
          const headers = ['tanggal','pemilik','kode_barang','nama_barang','size','satuan','jumlah_kemasan','kg_per_kemasan','total_kg','lokasi','catatan'];
          const samples = [
            ['2026-11-20','MARINDO','KDP','KDP UTUH','0.3-0.5','Pack',3,0,20.1,'','Contoh satuan Pack (isi total_kg manual)'],
            ['2026-11-20','MARINDO','KDP','KDP UTUH','0.5-1','Pack',7,0,56.6,'',''],
            ['2026-11-21','MARINDO','TUNA','TUNA LOIN','5 UP','MC',10,20,200,'CS 1','Contoh satuan MC (10 x 20 kg = 200 kg)']
          ];
          if (typeof XLSX !== 'undefined') {
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.aoa_to_sheet([headers, ...samples]);
            ws['!cols'] = [
              { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 12 },
              { wch: 10 }, { wch: 16 }, { wch: 16 }, { wch: 12 }, { wch: 10 }, { wch: 36 }
            ];
            XLSX.utils.book_append_sheet(wb, ws, 'Input Stok');
            const wsHelp = XLSX.utils.aoa_to_sheet([
              ['PETUNJUK PENGISIAN TEMPLATE INPUT STOK'],
              ['1. Format Tanggal', 'Gunakan YYYY-MM-DD (contoh: 2026-11-20), DD/MM/YYYY, atau tanggal Excel langsung.'],
              ['2. Pemilik', 'Isi sesuai nama pemilik di Master Data (contoh: MARINDO).'],
              ['3. Kode & Nama Barang', 'Kode contoh: KDP. Jika nama_barang dikosongkan, sistem mencari dari kode master.'],
              ['4. Satuan & Berat', 'Untuk satuan MC, total_kg boleh dikosongkan (otomatis jumlah_kemasan x kg_per_kemasan). Untuk Pack/KRG/Plastik, isi total_kg manual.'],
              ['5. Nilai Minus = Stok Keluar', 'Jika jumlah_kemasan atau total_kg bernilai minus (contoh: -10 atau -114,0), otomatis masuk ke Stok Keluar.'],
              ['6. Anti Duplikat', 'Baris dengan tanggal + pemilik + kode + nama + size yang sama otomatis dilewati saat impor.']
            ]);
            wsHelp['!cols'] = [{ wch: 24 }, { wch: 80 }];
            XLSX.utils.book_append_sheet(wb, wsHelp, 'Petunjuk');
            XLSX.writeFile(wb, 'template_input_stok.xlsx');
            showToast('Template Excel (template_input_stok.xlsx) diunduh.');
            return;
          }
          // Fallback CSV if offline
          const bom = '\uFEFF';
          const lines = [headers.join(','), ...samples.map(r => r.join(','))];
          const blob = new Blob([bom + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'template_input_stok.csv';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast('Template CSV diunduh (library Excel belum termuat).');
        }

        function parseFlexibleDateISO(raw) {
          if (raw instanceof Date && !isNaN(raw.getTime())) {
            const yyyy = raw.getFullYear();
            const mm = String(raw.getMonth() + 1).padStart(2, '0');
            const dd = String(raw.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}`;
          }
          if (typeof raw === 'number' && raw > 20000 && raw < 80000) {
            const d = new Date(Math.round((raw - 25569) * 86400 * 1000));
            if (!isNaN(d.getTime())) {
              const yyyy = d.getUTCFullYear();
              const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
              const dd = String(d.getUTCDate()).padStart(2, '0');
              return `${yyyy}-${mm}-${dd}`;
            }
          }
          const s = String(raw || '').trim();
          if (!s) return '';
          if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
          let m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
          if (m) {
            const dd = String(m[1]).padStart(2, '0');
            const mm = String(m[2]).padStart(2, '0');
            const yyyy = m[3].length === 2 ? `20${m[3]}` : m[3];
            return `${yyyy}-${mm}-${dd}`;
          }
          const monthMap = {
            jan: '01', feb: '02', mar: '03', apr: '04', mei: '05', may: '05',
            jun: '06', jul: '07', agu: '08', aug: '08', sep: '09', okt: '10',
            oct: '10', nov: '11', des: '12', dec: '12'
          };
          m = s.match(/^(\d{1,2})[\s\-\/]+([a-zA-Z]{3,})[\s\-\/]+(\d{2,4})$/);
          if (m) {
            const mm = monthMap[m[2].slice(0, 3).toLowerCase()];
            if (mm) {
              const dd = String(m[1]).padStart(2, '0');
              const yyyy = m[3].length === 2 ? `20${m[3]}` : m[3];
              return `${yyyy}-${mm}-${dd}`;
            }
          }
          return '';
        }

        function processPackingMatrixRows(matrix) {
          if (!matrix || matrix.length < 2) {
            showToast('File kosong atau tidak memiliki baris data.', 'warning');
            return;
          }
          const rawHeaders = (matrix[0] || []).map(h => String(h || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
          const findIdx = aliases => rawHeaders.findIndex(h => aliases.includes(h));
          const idxDate = findIdx(['tanggal', 'tgl', 'date']);
          const idxOwner = findIdx(['pemilik', 'owner', 'kategoripemilik']);
          const idxCode = findIdx(['kodebarang', 'kode', 'code', 'productcode']);
          const idxName = findIdx(['namabarang', 'nama', 'barang', 'jenisikan', 'produk', 'product']);
          const idxSize = findIdx(['size', 'grade', 'ukuran', 'sizegrade']);
          const idxUnit = findIdx(['satuan', 'unit', 'kemasan']);
          const idxCartons = findIdx(['jumlahkemasan', 'jmlkemasan', 'jumlah', 'qty', 'plastik', 'pack', 'mc', 'cartons', 'karton']);
          const idxKgPer = findIdx(['kgperkemasan', 'kgpermc', 'kgpersatuan', 'beratpermc', 'kgpercarton']);
          const idxTotalKg = findIdx(['totalkg', 'kg', 'berat', 'beratkg', 'total']);
          const idxLoc = findIdx(['lokasi', 'location', 'gudang', 'ruang']);
          const idxNotes = findIdx(['catatan', 'notes', 'keterangan', 'ket']);

          if (idxDate === -1 || (idxName === -1 && idxCode === -1)) {
            showToast('Header wajib memuat "tanggal" dan "nama_barang" (atau "kode_barang"). Gunakan Template Excel.', 'error');
            return;
          }
          if (!state.owners || state.owners.length === 0) {
            showToast('Belum ada data pemilik. Tambahkan pemilik terlebih dahulu di Master Data.', 'warning');
            return;
          }

          const existingKeys = new Set(
            state.packings.map(p => `${p.date}__${p.ownerId}__${String(getProductCode(p) || '').trim().toUpperCase()}__${String(p.product || '').trim().toLowerCase()}__${String(p.size || '').trim().toLowerCase()}`)
          );
          const existingOutKeys = new Set(
            state.outbounds.map(o => {
              const info = getOutboundInfo(o);
              return `${o.date}__${info.ownerId}__${String(info.productCode || '').trim().toUpperCase()}__${String(info.product || '').trim().toLowerCase()}__${String(info.size || '').trim().toLowerCase()}__${Number(o.cartons) || 0}__${Math.round((Number(o.kg) || 0) * 100) / 100}`;
            })
          );

          const toNum = v => {
            if (typeof v === 'number') return isFinite(v) ? v : 0;
            let s = String(v || '').trim();
            if (!s) return 0;
            // Handle Indonesian thousands dot + decimal comma
            if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
            else if (s.includes(',')) s = s.replace(',', '.');
            else s = s.replace(/\.(?=\d{3}(?:\D|$))/g, '');
            return parseFloat(s) || 0;
          };

          const nowIso = new Date().toISOString();
          const actor = getAuditActor();
          let addedIn = 0, addedOut = 0, skipped = 0, invalid = 0;
          let addedInKg = 0, addedOutKg = 0;

          for (let i = 1; i < matrix.length; i++) {
            const cols = matrix[i] || [];
            if (cols.every(c => String(c ?? '').trim() === '')) continue;
            const date = parseFlexibleDateISO(cols[idxDate]);
            if (!date) { invalid++; continue; }

            const ownerRaw = idxOwner >= 0 ? String(cols[idxOwner] || '').trim() : '';
            const matchedOwner = ownerRaw
              ? state.owners.find(o => String(o.name || '').trim().toLowerCase() === ownerRaw.toLowerCase())
              : null;
            const owner = matchedOwner || state.owners[0];

            const code = idxCode >= 0 ? String(cols[idxCode] || '').trim().toUpperCase() : '';
            let name = idxName >= 0 ? String(cols[idxName] || '').trim() : '';
            const size = idxSize >= 0 ? String(cols[idxSize] || '').trim() : '';

            if (code && !name) {
              const mp = (state.products || []).find(p => String(p.code || '').trim().toUpperCase() === code);
              name = mp ? mp.name : code;
            }
            if (!name) { invalid++; continue; }

            const unit = (idxUnit >= 0 ? String(cols[idxUnit] || '').trim() : '') || 'MC';
            const isMc = unit.toUpperCase() === 'MC';
            const rawCartons = idxCartons >= 0 ? Math.round(toNum(cols[idxCartons])) : 0;
            const kgPerCarton = idxKgPer >= 0 ? toNum(cols[idxKgPer]) : 0;
            let rawTotalKg = idxTotalKg >= 0 ? toNum(cols[idxTotalKg]) : 0;
            if (rawTotalKg === 0 && rawCartons !== 0 && kgPerCarton > 0) {
              rawTotalKg = Math.round(rawCartons * kgPerCarton * 100) / 100;
            }

            const isNegativeOut = rawTotalKg < 0 || rawCartons < 0;
            const absCartons = Math.abs(rawCartons);
            const absKg = Math.round(Math.abs(rawTotalKg) * 100) / 100;
            if (absKg <= 0) { invalid++; continue; }

            const location = idxLoc >= 0 ? String(cols[idxLoc] || '').trim() : '';
            const notes = idxNotes >= 0 ? String(cols[idxNotes] || '').trim() : '';

            if (isNegativeOut) {
              const outDupKey = `${date}__${owner.id}__${code}__${name.toLowerCase()}__${size.toLowerCase()}__${absCartons}__${absKg}`;
              if (existingOutKeys.has(outDupKey)) {
                skipped++;
                continue;
              }
              existingOutKeys.add(outDupKey);
              state.outbounds.push({
                id: uid('out'),
                date,
                ownerId: owner.id,
                productCode: code,
                product: name,
                size,
                unit,
                cartons: absCartons,
                kg: absKg,
                destination: location || 'Stok Keluar (Impor)',
                notes: notes || 'Otomatis dari nilai minus saat impor',
                createdBy: actor,
                createdAt: nowIso,
                updatedBy: actor,
                updatedAt: nowIso
              });
              addedOut++;
              addedOutKg = Math.round((addedOutKg + absKg) * 100) / 100;
              continue;
            }

            const dupKey = `${date}__${owner.id}__${code}__${name.toLowerCase()}__${size.toLowerCase()}`;
            if (existingKeys.has(dupKey)) {
              skipped++;
              continue;
            }
            existingKeys.add(dupKey);

            state.packings.push({
              id: uid('pk'),
              date,
              lot: '',
              ownerId: owner.id,
              productCode: code,
              product: name,
              size,
              unit,
              manualTotal: !isMc,
              cartons: absCartons,
              kgPerCarton: isMc ? Math.abs(kgPerCarton) : 0,
              totalKg: absKg,
              location,
              notes,
              createdBy: actor,
              createdAt: nowIso,
              updatedBy: actor,
              updatedAt: nowIso
            });
            addedIn++;
            addedInKg = Math.round((addedInKg + absKg) * 100) / 100;
          }

          if (addedIn === 0 && addedOut === 0) {
            showToast(`Tidak ada data baru ditambahkan (${skipped} duplikat dilewati${invalid ? `, ${invalid} tidak valid` : ''}).`, 'warning');
            return;
          }
          saveState();
          renderAll();
          const parts = [];
          if (addedIn > 0) parts.push(`${addedIn} masuk (${fmtKg(addedInKg)} kg)`);
          if (addedOut > 0) parts.push(`${addedOut} keluar (${fmtKg(addedOutKg)} kg)`);
          showToast(`Impor berhasil: ${parts.join(', ')}${skipped ? ` • ${skipped} duplikat dilewati` : ''}${invalid ? ` • ${invalid} baris dilewati` : ''}.`);
        }

        function handleImportPackingFile(file) {
          if (!file) return;
          const lower = String(file.name || '').toLowerCase();
          if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
            if (typeof XLSX === 'undefined') {
              showToast('Library Excel belum termuat (cek koneksi internet).', 'error');
              return;
            }
            const reader = new FileReader();
            reader.onload = ev => {
              try {
                const data = new Uint8Array(ev.target.result);
                const wb = XLSX.read(data, { type: 'array', cellDates: true });
                const ws = wb.Sheets[wb.SheetNames[0]];
                const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
                processPackingMatrixRows(matrix);
              } catch (err) {
                console.error('Excel import error:', err);
                showToast('Gagal membaca file Excel. Pastikan format sesuai Template Excel.', 'error');
              }
            };
            reader.readAsArrayBuffer(file);
            return;
          }
          // CSV fallback
          const reader = new FileReader();
          reader.onload = ev => {
            try {
              const rawText = String(ev.target?.result || '').replace(/^\uFEFF/, '');
              const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
              if (lines.length < 2) {
                showToast('File CSV kosong atau tidak memiliki baris data.', 'warning');
                return;
              }
              const firstLine = lines[0];
              const semiCount = (firstLine.match(/;/g) || []).length;
              const commaCount = (firstLine.match(/,/g) || []).length;
              const delimiter = semiCount > commaCount ? ';' : ',';
              const matrix = lines.map(l => parseCsvLine(l, delimiter));
              processPackingMatrixRows(matrix);
            } catch (err) {
              console.error('CSV import error:', err);
              showToast('Gagal membaca file CSV stok.', 'error');
            }
          };
          reader.readAsText(file, 'utf-8');
        }

        document.getElementById('downloadPackingCsvTemplateBtn')?.addEventListener('click', downloadPackingExcelTemplate);
        document.getElementById('importPackingCsvInput')?.addEventListener('change', e => {
          const f = e.target.files?.[0];
          if (f) handleImportPackingFile(f);
          e.target.value = '';
        });

        document.getElementById('downloadProductCsvTemplateBtn')?.addEventListener('click', downloadProductCsvTemplate);
        document.getElementById('importProductCsvInput')?.addEventListener('change', e => {
          const f = e.target.files?.[0];
          if (f) handleImportProductCsv(f);
          e.target.value = '';
        });

        document.getElementById('masterProductTableBody').addEventListener('click', e => {
          const btn = e.target.closest('button[data-action]');
          if (!btn) return;
          const id = btn.dataset.id;
          const prd = (state.products || []).find(p => p.id === id);
          if (!prd) return;
          if (btn.dataset.action === 'add-product-size') {
            document.getElementById('productForm').reset();
            document.getElementById('productEditId').value = '';
            document.getElementById('productCode').value = prd.code || '';
            document.getElementById('productName').value = prd.name || '';
            document.getElementById('productSize').value = '';
            const addUnit = prd.unit || 'MC';
            const unitSel = document.getElementById('productUnit');
            const unitCustom = document.getElementById('productUnitCustom');
            const hasPreset = Array.from(unitSel.options).some(opt => opt.value === addUnit && opt.value !== 'Lainnya');
            if (hasPreset) {
              unitSel.value = addUnit;
              unitCustom.value = '';
              unitCustom.classList.add('hidden');
            } else {
              unitSel.value = 'Lainnya';
              unitCustom.value = addUnit;
              unitCustom.classList.remove('hidden');
            }
            document.getElementById('productStdKg').value = prd.stdKg || '';
            document.getElementById('productNotes').value = prd.notes || '';
            const hint = document.getElementById('productSizeHint');
            if (hint) hint.classList.remove('hidden');
            document.getElementById('productModalTitle').textContent = `Tambah Size — ${prd.code || prd.name}`;
            openModal('productModal');
            setTimeout(() => document.getElementById('productSize').focus(), 100);
          } else if (btn.dataset.action === 'edit-product') {
            document.getElementById('productEditId').value = prd.id;
            document.getElementById('productCode').value = prd.code || '';
            document.getElementById('productName').value = prd.name;
            document.getElementById('productSize').value = prd.size || '';
            const editUnit = prd.unit || 'MC';
            const unitSel = document.getElementById('productUnit');
            const unitCustom = document.getElementById('productUnitCustom');
            const hasPreset = Array.from(unitSel.options).some(opt => opt.value === editUnit && opt.value !== 'Lainnya');
            if (hasPreset) {
              unitSel.value = editUnit;
              unitCustom.value = '';
              unitCustom.classList.add('hidden');
            } else {
              unitSel.value = 'Lainnya';
              unitCustom.value = editUnit;
              unitCustom.classList.remove('hidden');
            }
            document.getElementById('productStdKg').value = prd.stdKg || '';
            document.getElementById('productNotes').value = prd.notes || '';
            const hint = document.getElementById('productSizeHint');
            if (hint) hint.classList.add('hidden');
            document.getElementById('productModalTitle').textContent = 'Edit Master Barang';
            openModal('productModal');
          } else if (btn.dataset.action === 'delete-product') {
            const pCode = String(prd.code || '').trim().toUpperCase();
            const pName = normProdName(prd.name);
            const pSize = normSize(prd.size);
            const used = state.packings.filter(pk => {
              const pkCode = getProductCode(pk).toUpperCase();
              const pkName = normProdName(pk.product);
              const pkSize = normSize(pk.size);
              const sizeMatch = !pSize || pkSize === pSize;
              const matchByCode = pCode && pkCode === pCode && (!pName || pkName === pName) && sizeMatch;
              const matchByName = pName && pkName === pName && sizeMatch;
              return matchByCode || matchByName;
            }).length;
            if (used > 0) {
              showToast(`Tidak dapat dihapus: masih ada ${used} transaksi packingan "${prd.name}${prd.size ? ' (' + prd.size + ')' : ''}".`, 'warning');
              return;
            }
            askConfirm('Hapus Master Barang', `Hapus barang "${prd.name}${prd.size ? ' (' + prd.size + ')' : ''}"${prd.code ? ` (${prd.code})` : ''}?`, () => {
              state.products = state.products.filter(p => p.id !== id);
              saveState();
              if (window.MJMBridge && typeof window.MJMBridge.emit === 'function') {
                window.MJMBridge.emit('CATALOG_SYNCED', { source: 'stockpack_product_delete' }, 'stockpack');
              }
              renderAll();
              showToast(`Barang "${prd.name}${prd.size ? ' (' + prd.size + ')' : ''}" dihapus.`);
            });
          }
        });

        document.getElementById('masterOwnerTableBody').addEventListener('click', e => {
          const btn = e.target.closest('button[data-action]');
          if (!btn) return;
          const id = btn.dataset.id;
          const own = state.owners.find(o => o.id === id);
          if (!own) return;
          if (btn.dataset.action === 'edit-owner-master') {
            openEditOwnerModal(id);
          } else if (btn.dataset.action === 'delete-owner-master') {
            const used = state.packings.filter(p => p.ownerId === id).length;
            if (used > 0) {
              showToast(`Tidak dapat dihapus: masih ada ${used} data packingan milik "${own.name}".`, 'warning');
              return;
            }
            askConfirm('Hapus Kategori Pemilik', `Hapus kategori "${own.name}"?`, () => {
              state.owners = state.owners.filter(o => o.id !== id);
              if (selectedOwnerCardId === id) selectedOwnerCardId = 'all';
              saveState();
              renderAll();
              showToast(`Pemilik "${own.name}" dihapus.`);
            });
          }
        });

        // Owners tab & modal
        document.getElementById('addOwnerMasterBtn').addEventListener('click', openAddOwnerModal);
        document.querySelectorAll('.color-preset').forEach(btn => {
          btn.addEventListener('click', () => {
            document.getElementById('ownerColor').value = btn.dataset.color;
          });
        });
        document.getElementById('ownerForm').addEventListener('submit', e => {
          e.preventDefault();
          const editId = document.getElementById('ownerEditId').value;
          const name = document.getElementById('ownerName').value.trim();
          const phone = document.getElementById('ownerPhone').value.trim();
          const desc = document.getElementById('ownerDesc').value.trim();
          const color = document.getElementById('ownerColor').value || '#0284c7';
          if (!name) return;

          if (editId) {
            const o = state.owners.find(x => x.id === editId);
            if (o) Object.assign(o, { name, phone, desc, color });
            showToast(`Kategori "${name}" diperbarui.`);
          } else {
            state.owners.push({ id: uid('own'), name, phone, desc, color });
            showToast(`Kategori "${name}" ditambahkan.`);
          }
          saveState();
          closeModal('ownerModal');
          renderAll();
        });

        document.getElementById('clearOwnerSelectBtn').addEventListener('click', () => {
          selectedOwnerCardId = 'all';
          renderPemilik();
          scheduleLucideIcons();
        });

        document.getElementById('ownerCardsGrid').addEventListener('click', e => {
          const actionBtn = e.target.closest('button[data-action]');
          if (actionBtn) {
            e.stopPropagation();
            const id = actionBtn.dataset.id;
            const own = state.owners.find(o => o.id === id);
            if (!own) return;
            if (actionBtn.dataset.action === 'edit-owner') {
              openEditOwnerModal(id);
            } else if (actionBtn.dataset.action === 'delete-owner') {
              const used = state.packings.filter(p => p.ownerId === id).length;
              if (used > 0) {
                showToast(`Tidak dapat dihapus: masih ada ${used} data packingan milik "${own.name}".`, 'warning');
                return;
              }
              askConfirm('Hapus Kategori Pemilik', `Hapus kategori "${own.name}"?`, () => {
                state.owners = state.owners.filter(o => o.id !== id);
                if (selectedOwnerCardId === id) selectedOwnerCardId = 'all';
                saveState();
                renderAll();
                showToast(`Kategori "${own.name}" dihapus.`);
              });
            }
            return;
          }

          const card = e.target.closest('[data-select-owner]');
          if (card) {
            const id = card.dataset.selectOwner;
            selectedOwnerCardId = selectedOwnerCardId === id ? 'all' : id;
            renderPemilik();
            scheduleLucideIcons();
          }
        });

        // Data management modal
        document.getElementById('openDataModalBtn').addEventListener('click', () => openModal('dataModal'));

        // Startup Login Gate bindings
        document.getElementById('gateTabLoginBtn').addEventListener('click', () => setGateTab('login'));
        document.getElementById('gateTabRegisterBtn').addEventListener('click', () => setGateTab('register'));

        document.getElementById('gateTogglePwBtn').addEventListener('click', () => {
          const pwInput = document.getElementById('gatePassword');
          const icon = document.querySelector('#gateTogglePwBtn i');
          const isPw = pwInput.type === 'password';
          pwInput.type = isPw ? 'text' : 'password';
          if (icon) {
            icon.setAttribute('data-lucide', isPw ? 'eye-off' : 'eye');
            scheduleLucideIcons();
          }
        });
        document.getElementById('gateForgotBtn').addEventListener('click', async () => {
          const email = document.getElementById('gateEmail').value.trim();
          const errBox = document.getElementById('gateErrorBox');
          if (!fbAuth) {
            errBox.textContent = 'Atur konfigurasi Firebase terlebih dahulu.';
            errBox.classList.remove('hidden');
            return;
          }
          if (!email) {
            errBox.textContent = 'Isi alamat email Anda terlebih dahulu.';
            errBox.classList.remove('hidden');
            return;
          }
          try {
            await fbAuth.sendPasswordResetEmail(email);
            errBox.classList.add('hidden');
            showToast(`Link reset password dikirim ke ${email}.`, 'info');
          } catch (err) {
            errBox.textContent = mapAuthError(err.code) || err.message || 'Gagal mengirim email reset.';
            errBox.classList.remove('hidden');
          }
        });
        document.getElementById('gateLoginForm').addEventListener('submit', async e => {
          e.preventDefault();
          const errBox = document.getElementById('gateErrorBox');
          errBox.classList.add('hidden');
          if (!fbAuth) {
            errBox.textContent = 'Koneksi Firebase belum tersedia. Hubungkan konfigurasi Firebase terlebih dahulu.';
            errBox.classList.remove('hidden');
            return;
          }
          const email = document.getElementById('gateEmail').value.trim();
          const password = document.getElementById('gatePassword').value;
          const btn = document.getElementById('gateSubmitBtn');
          btn.disabled = true;
          try {
            if (gateMode === 'login') {
              await fbAuth.signInWithEmailAndPassword(email, password);
              showToast('Berhasil masuk & terhubung ke Cloud!');
            } else {
              const secCode = (document.getElementById('gateSecurityCode')?.value || '').trim();
              if (secCode !== DEFAULT_REGISTER_SECURITY_CODE) {
                errBox.textContent = 'Security code salah. Hubungi admin untuk mendapatkan kode pendaftaran.';
                errBox.classList.remove('hidden');
                return;
              }
              await fbAuth.createUserWithEmailAndPassword(email, password);
              showToast('Akun baru berhasil dibuat & terhubung ke Cloud!');
            }
            document.getElementById('gateLoginForm').reset();
            hideLoginGate();
          } catch (err) {
            errBox.textContent = mapAuthError(err.code) || err.message || 'Gagal autentikasi.';
            errBox.classList.remove('hidden');
          } finally {
            btn.disabled = false;
          }
        });

        // Auth & Firebase modal bindings
        document.getElementById('openAuthModalBtn').addEventListener('click', () => {
          document.getElementById('authErrorBox').classList.add('hidden');
          setAuthTab('login');
          updateCloudUI();
          openModal('authModal');
        });
        document.getElementById('logoutCloudBtn').addEventListener('click', () => {
          if (!fbAuth) return;
          askConfirm('Keluar Akun Cloud', 'Keluar dari akun Firebase? Data tetap tersimpan di Cloud dan lokal.', async () => {
            try {
              stopIdleWatcher();
              clearStoredLastActivity();
              await fbAuth.signOut();
              stopFirestoreListener();
              fbUser = null;
              updateCloudUI();
              if (window.self !== window.top && window.MJMBridge && window.MJMBridge.auth) {
                window.MJMBridge.auth.clearSession();
                return;
              }
              showLoginGate();
              showToast('Berhasil keluar dari akun Cloud.');
            } catch (e) {
              showToast('Gagal keluar: ' + (e.message || e.code), 'error');
            }
          });
        });
        document.getElementById('openFirebaseConfigBtn').addEventListener('click', openFirebaseConfigModal);
        document.getElementById('authOpenConfigBtn').addEventListener('click', () => {
          closeModal('authModal');
          openFirebaseConfigModal();
        });
        document.getElementById('authGoConfigBtn').addEventListener('click', () => {
          closeModal('authModal');
          openFirebaseConfigModal();
        });
        document.getElementById('dataModalFirebaseBtn').addEventListener('click', () => {
          closeModal('dataModal');
          openFirebaseConfigModal();
        });
        document.getElementById('pushCloudNowBtn').addEventListener('click', () => pushStateToCloud(true));
        document.getElementById('pullCloudNowBtn').addEventListener('click', () => pullStateFromCloud(true));
        document.getElementById('authTabLoginBtn').addEventListener('click', () => setAuthTab('login'));
        document.getElementById('authTabRegisterBtn').addEventListener('click', () => setAuthTab('register'));
        document.getElementById('gateToggleSecBtn')?.addEventListener('click', () => {
          const inp = document.getElementById('gateSecurityCode');
          const icon = document.querySelector('#gateToggleSecBtn i');
          if (!inp) return;
          const isPw = inp.type === 'password';
          inp.type = isPw ? 'text' : 'password';
          if (icon) icon.setAttribute('data-lucide', isPw ? 'eye-off' : 'eye');
          scheduleLucideIcons();
        });
        document.getElementById('authToggleSecBtn')?.addEventListener('click', () => {
          const inp = document.getElementById('authSecurityCode');
          const icon = document.querySelector('#authToggleSecBtn i');
          if (!inp) return;
          const isPw = inp.type === 'password';
          inp.type = isPw ? 'text' : 'password';
          if (icon) icon.setAttribute('data-lucide', isPw ? 'eye-off' : 'eye');
          scheduleLucideIcons();
        });

        document.getElementById('authForgotBtn').addEventListener('click', async () => {
          const email = document.getElementById('authEmail').value.trim();
          const errBox = document.getElementById('authErrorBox');
          if (!fbAuth) {
            errBox.textContent = 'Atur konfigurasi Firebase terlebih dahulu.';
            errBox.classList.remove('hidden');
            return;
          }
          if (!email) {
            errBox.textContent = 'Isi alamat email Anda terlebih dahulu.';
            errBox.classList.remove('hidden');
            return;
          }
          try {
            await fbAuth.sendPasswordResetEmail(email);
            errBox.classList.add('hidden');
            showToast(`Link reset password dikirim ke ${email}.`, 'info');
          } catch (err) {
            errBox.textContent = mapAuthError(err.code) || err.message || 'Gagal mengirim email reset.';
            errBox.classList.remove('hidden');
          }
        });

        document.getElementById('authForm').addEventListener('submit', async e => {
          e.preventDefault();
          const errBox = document.getElementById('authErrorBox');
          errBox.classList.add('hidden');
          if (!fbAuth) {
            errBox.textContent = 'Firebase belum dikonfigurasi. Klik "Pengaturan Firebase" di bawah.';
            errBox.classList.remove('hidden');
            return;
          }
          const email = document.getElementById('authEmail').value.trim();
          const password = document.getElementById('authPassword').value;
          const btn = document.getElementById('authSubmitBtn');
          btn.disabled = true;
          try {
            if (authMode === 'login') {
              await fbAuth.signInWithEmailAndPassword(email, password);
              showToast('Berhasil masuk & terhubung ke Cloud!');
            } else {
              const secCode = (document.getElementById('authSecurityCode')?.value || '').trim();
              if (secCode !== DEFAULT_REGISTER_SECURITY_CODE) {
                errBox.textContent = 'Security code salah. Hubungi admin untuk mendapatkan kode pendaftaran.';
                errBox.classList.remove('hidden');
                return;
              }
              await fbAuth.createUserWithEmailAndPassword(email, password);
              showToast('Akun baru berhasil dibuat & terhubung ke Cloud!');
            }
            document.getElementById('authForm').reset();
            closeModal('authModal');
          } catch (err) {
            errBox.textContent = mapAuthError(err.code) || err.message || 'Gagal autentikasi.';
            errBox.classList.remove('hidden');
          } finally {
            btn.disabled = false;
          }
        });

        document.getElementById('copyFbRulesBtn').addEventListener('click', async () => {
          const rulesText = document.getElementById('fbRulesSnippet').textContent;
          try {
            await navigator.clipboard.writeText(rulesText);
            showToast('Firestore Rules berhasil disalin!');
          } catch (_) {
            showToast('Salin manual dari kotak kode Rules.', 'info');
          }
        });

        document.getElementById('firebaseConfigForm').addEventListener('submit', e => {
          e.preventDefault();
          const errBox = document.getElementById('fbConfigError');
          errBox.classList.add('hidden');
          const ws = document.getElementById('fbWorkspaceId').value.trim() || 'marindo-utama';
          try {
            const cfg = parseFirebaseConfigInput(document.getElementById('fbConfigJson').value);
            if (!cfg.apiKey || !cfg.projectId) {
              throw new Error('Konfigurasi wajib memiliki "apiKey" dan "projectId".');
            }
            localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify({ workspaceId: ws, config: cfg }));
            closeModal('firebaseConfigModal');
            if (fbApp && fbApp.options && fbApp.options.projectId !== cfg.projectId) {
              showToast('Konfigurasi tersimpan! Memuat ulang halaman...');
              setTimeout(() => location.reload(), 600);
              return;
            }
            initFirebaseFromSaved();
            showToast('Firebase tersimpan! Silakan login untuk mulai sinkronisasi cloud.');
            const gate = document.getElementById('loginGate');
            if (gate && gate.classList.contains('gate-hidden')) {
              openModal('authModal');
            }
          } catch (err) {
            errBox.textContent = err.message || 'Format JSON Firebase tidak valid.';
            errBox.classList.remove('hidden');
          }
        });

        document.getElementById('clearFbConfigBtn').addEventListener('click', () => {
          askConfirm('Putuskan Firebase', 'Hapus konfigurasi Firebase dari perangkat ini dan kembali ke Mode Lokal? Data cloud tetap aman.', async () => {
            try {
              if (fbAuth && fbUser) await fbAuth.signOut();
            } catch (_) {}
            stopFirestoreListener();
            if (typeof fbUnsubAuth === 'function') {
              fbUnsubAuth();
              fbUnsubAuth = null;
            }
            localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify({ disabled: true }));
            fbAuth = null;
            fbDb = null;
            fbUser = null;
            fbWorkspaceId = 'marindo-utama';
            updateCloudUI();
            closeModal('firebaseConfigModal');
            showToast('Firebase diputuskan. Aplikasi berjalan di Mode Lokal.');
          });
        });
        document.getElementById('backupJsonBtn').addEventListener('click', downloadBackupJson);
        document.getElementById('importJsonInput').addEventListener('change', e => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => {
            try {
              const parsed = JSON.parse(ev.target.result);
              if (!Array.isArray(parsed.owners) || !Array.isArray(parsed.packings) || !Array.isArray(parsed.outbounds)) {
                showToast('Format file JSON tidak valid.', 'error');
                return;
              }
              if (!Array.isArray(parsed.products)) {
                parsed.products = JSON.parse(JSON.stringify(DEFAULT_DATA.products));
              }
              parsed.owners = parsed.owners.map((o, idx) => ({
                code: o.code || `PML-${String(idx + 1).padStart(3, '0')}`,
                phone: o.phone || '',
                ...o
              }));
              parsed.outbounds = parsed.outbounds.map(o => {
                if (o.ownerId && o.product) return o;
                const pk = parsed.packings.find(p => p.id === o.packingId);
                if (!pk) return o;
                const avgKg = (Number(o.cartons) > 0 && Number(o.kg) > 0)
                  ? Math.round((Number(o.kg) / Number(o.cartons)) * 100) / 100
                  : (Number(pk.kgPerCarton) || 0);
                return {
                  ...o,
                  ownerId: o.ownerId || pk.ownerId,
                  productCode: o.productCode || pk.productCode || '',
                  product: o.product || pk.product,
                  size: o.size !== undefined ? o.size : (pk.size || ''),
                  kgPerCarton: o.kgPerCarton || avgKg
                };
              });
              state = parsed;
              selectedOwnerCardId = 'all';
              saveState();
              closeModal('dataModal');
              resetPackingForm();
              resetKeluarForm();
              renderAll();
              showToast('Data berhasil dipulihkan dari backup.');
            } catch (err) {
              showToast('Gagal membaca file JSON.', 'error');
            }
          };
          reader.readAsText(file);
          e.target.value = '';
        });

        document.getElementById('resetSampleBtn').addEventListener('click', () => {
          closeModal('dataModal');
          askConfirm('Muat Ulang Data Contoh', 'Ini akan mengganti data saat ini dengan data contoh awal. Lanjutkan?', () => {
            state = cloneDefault();
            selectedOwnerCardId = 'all';
            saveState();
            resetPackingForm();
            resetKeluarForm();
            renderAll();
            showToast('Data contoh berhasil dimuat ulang.');
          });
        });

        document.getElementById('clearAllDataBtn').addEventListener('click', () => {
          closeModal('dataModal');
          askConfirm('Kosongkan Semua Transaksi', 'Semua catatan hasil packingan dan stok keluar akan dihapus. Kategori pemilik tetap disimpan.', () => {
            state.packings = [];
            state.outbounds = [];
            saveState();
            resetPackingForm();
            resetKeluarForm();
            renderAll();
            showToast('Semua transaksi berhasil dikosongkan.');
          });
        });
      }

      // ---------- Force DD/MM/YYYY Display on All Date Inputs ----------
      function updateDateWrapDisplay(input, textEl) {
        if (!input || !textEl) return;
        const val = input.value || '';
        if (val) {
          textEl.textContent = fmtDate(val);
          textEl.classList.remove('is-empty');
        } else {
          textEl.textContent = 'DD/MM/YYYY';
          textEl.classList.add('is-empty');
        }
      }

      function initDateDisplayWrappers() {
        const valueDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        document.querySelectorAll('input[type="date"]').forEach(input => {
          if (input.dataset.ddmmyyyyReady === '1') {
            const textEl = input.parentElement?.querySelector('.date-ddmmyyyy-text');
            updateDateWrapDisplay(input, textEl);
            return;
          }
          input.dataset.ddmmyyyyReady = '1';

          const wrap = document.createElement('div');
          const id = input.id || '';
          wrap.className = 'date-ddmmyyyy-wrap';
          if (id === 'dashReportDate') {
            wrap.classList.add('is-hero-date', 'w-full', 'sm:w-[165px]', 'shrink-0');
          } else if (id === 'packingDateFilter' || id === 'keluarDateFilter') {
            wrap.classList.add('is-filter-date', 'w-full', 'sm:w-[155px]', 'shrink-0');
          } else {
            wrap.classList.add('w-full');
          }
          if (id === 'outDate') wrap.classList.add('is-amber-date');
          if (input.title) wrap.title = input.title;

          const textEl = document.createElement('span');
          textEl.className = 'date-ddmmyyyy-text';

          const iconEl = document.createElement('i');
          iconEl.setAttribute('data-lucide', 'calendar');
          iconEl.className = 'date-ddmmyyyy-icon';

          input.parentNode.insertBefore(wrap, input);
          wrap.appendChild(textEl);
          wrap.appendChild(iconEl);
          wrap.appendChild(input);

          // Mirror programmatic .value assignments immediately
          if (valueDesc && valueDesc.set && valueDesc.get) {
            Object.defineProperty(input, 'value', {
              configurable: true,
              enumerable: true,
              get() { return valueDesc.get.call(this); },
              set(v) {
                valueDesc.set.call(this, v);
                updateDateWrapDisplay(this, textEl);
              }
            });
          }

          input.addEventListener('input', () => updateDateWrapDisplay(input, textEl));
          input.addEventListener('change', () => updateDateWrapDisplay(input, textEl));
          wrap.addEventListener('click', (e) => {
            if (e.target === input && typeof input.showPicker === 'function') {
              try { input.showPicker(); } catch (_) {}
            }
          });

          updateDateWrapDisplay(input, textEl);
        });
        scheduleLucideIcons();
      }

      // ---------- Init ----------
      document.addEventListener('DOMContentLoaded', () => {
        document.getElementById('packDate').value = todayISO();
        document.getElementById('outDate').value = todayISO();
        document.getElementById('dashReportDate').value = todayISO();
        initDateDisplayWrappers();
        bindEvents();
        resetPackingForm();
        resetKeluarForm();
        renderAll();
        initFirebaseFromSaved();

        // Real-time sync: muat ulang state saat Invoice mencatat/menghapus stok keluar atau stok masuk otomatis
        let _lastSyncedOutJson = JSON.stringify(state.outbounds || []);
        let _lastSyncedPkJson = JSON.stringify(state.packings || []);
        const syncOutboundFromInvoice = (reason, invNumber) => {
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.outbounds)) return;
            const outJson = JSON.stringify(parsed.outbounds);
            const pkJson = JSON.stringify(Array.isArray(parsed.packings) ? parsed.packings : []);
            const currentOutJson = JSON.stringify(state.outbounds || []);
            const currentPkJson = JSON.stringify(state.packings || []);
            const outChanged = (outJson !== currentOutJson || outJson !== _lastSyncedOutJson);
            const pkChanged = Array.isArray(parsed.packings) && (pkJson !== currentPkJson || pkJson !== _lastSyncedPkJson);
            if (!outChanged && !pkChanged) return;
            _lastSyncedOutJson = outJson;
            _lastSyncedPkJson = pkJson;
            state.outbounds = parsed.outbounds;
            if (Array.isArray(parsed.packings)) {
              state.packings = parsed.packings;
            }
            if (Array.isArray(parsed.products)) {
              const spKeys = new Set((state.products || []).map(p => String(p.name || '').toLowerCase() + '|' + String(p.size || '').toLowerCase()));
              parsed.products.forEach(p => {
                const k = String(p.name || '').toLowerCase() + '|' + String(p.size || '').toLowerCase();
                if (!spKeys.has(k)) { state.products.push(p); spKeys.add(k); }
              });
            }
            if (Array.isArray(parsed.owners)) {
              const ownerIds = new Set((state.owners || []).map(o => o.id));
              parsed.owners.forEach(o => {
                if (o && o.id && !ownerIds.has(o.id)) { state.owners.push(o); ownerIds.add(o.id); }
              });
            }
            renderAll();
            if (fbUser && fbDb && !fbApplyingRemote) {
              clearTimeout(fbPushTimer);
              fbPushTimer = setTimeout(() => pushStateToCloud(false), 400);
            }
            if (reason === 'deduct' && typeof showToast === 'function') {
              showToast('Stok keluar otomatis tercatat dari Invoice ' + (invNumber || ''), 'success');
            } else if (reason === 'restore' && typeof showToast === 'function') {
              showToast('Stok dikembalikan (Invoice ' + (invNumber || '') + ' dihapus)', 'info');
            }
          } catch (e) {
            console.warn('[StockPack live sync error]', e);
          }
        };

        if (window.MJMBridge && typeof window.MJMBridge.on === 'function') {
          window.MJMBridge.on(msg => {
            if (!msg || !msg.type) return;
            if (msg.type === 'STOCK_DEDUCTED') {
              syncOutboundFromInvoice('deduct', msg.payload && msg.payload.invNumber);
            } else if (msg.type === 'STOCK_RESTORED') {
              syncOutboundFromInvoice('restore', msg.payload && msg.payload.invNumber);
            }
          });
        }
        window.addEventListener('storage', ev => {
          if (ev.key === STORAGE_KEY && ev.newValue) {
            syncOutboundFromInvoice('storage', '');
          }
        });

        // Pencarian Cepat Sidebar StockPack
        const quickInput = document.getElementById('sidebarQuickSearch');
        const quickResults = document.getElementById('sidebarQuickResults');
        const quickWrap = document.getElementById('sidebarQuickSearchWrap');
        if (quickInput && quickResults) {
          const hideQuick = () => quickResults.classList.add('hidden');
          const renderQuick = (rawQ) => {
            const q = String(rawQ || '').trim().toLowerCase();
            if (!q) {
              quickResults.innerHTML = '';
              hideQuick();
              return;
            }
            const items = [];

            // 1. Produk
            (state.products || []).filter(p => `${p.name || ''} ${p.size || ''} ${p.code || ''}`.toLowerCase().includes(q)).slice(0, 5).forEach(p => {
              items.push({
                badge: 'PRODUK',
                badgeCls: 'bg-sky-100 text-sky-800',
                title: `${p.name || '-'}${p.size ? ' (' + p.size + ')' : ''}`,
                sub: p.code ? `Kode: ${p.code}` : (p.unit || ''),
                action: () => {
                  switchTab('master');
                  const ms = document.getElementById('masterProductSearch');
                  if (ms) { ms.value = p.name || ''; ms.dispatchEvent(new Event('input')); }
                }
              });
            });

            // 2. Pemilik / Owner
            (state.owners || []).filter(o => `${o.name || ''} ${o.desc || ''}`.toLowerCase().includes(q)).slice(0, 4).forEach(o => {
              items.push({
                badge: 'PEMILIK',
                badgeCls: 'bg-emerald-100 text-emerald-800',
                title: o.name || '-',
                sub: o.desc || 'Lihat stok per pemilik',
                action: () => switchTab('pemilik')
              });
            });

            // 3. Stok Keluar / Invoice
            (state.outbounds || []).filter(o => `${o.docNo || ''} ${o.product || ''} ${o.destination || ''} ${o.notes || ''}`.toLowerCase().includes(q)).slice(0, 5).forEach(o => {
              items.push({
                badge: 'KELUAR',
                badgeCls: 'bg-amber-100 text-amber-800',
                title: `${o.docNo ? o.docNo + ' • ' : ''}${o.product || '-'} (${fmtKg(o.kg)} kg)`,
                sub: `${fmtDate(o.date)} • ${o.destination || '-'}`,
                action: () => {
                  switchTab('keluar');
                  const ks = document.getElementById('keluarSearch');
                  if (ks) { ks.value = o.docNo || o.product || ''; renderKeluarTable(); }
                }
              });
            });

            // 4. Stok Masuk / Packingan
            (state.packings || []).filter(p => `${p.product || ''} ${p.size || ''} ${p.productCode || ''} ${p.notes || ''}`.toLowerCase().includes(q)).slice(0, 4).forEach(p => {
              items.push({
                badge: 'MASUK',
                badgeCls: 'bg-indigo-100 text-indigo-800',
                title: `${p.product || '-'} (${fmtKg(p.totalKg)} kg)`,
                sub: `${fmtDate(p.date)}${p.size ? ' • ' + p.size : ''}`,
                action: () => {
                  switchTab('packing');
                  const ps = document.getElementById('packingSearch');
                  if (ps) { ps.value = p.product || ''; ps.dispatchEvent(new Event('input')); }
                }
              });
            });

            if (items.length === 0) {
              quickResults.innerHTML = `<div class="px-3 py-2.5 text-[11px] text-slate-400 text-center">Tidak ada hasil untuk "${esc(rawQ)}".</div>`;
            } else {
              quickResults.innerHTML = items.map((it, idx) => `
                <button type="button" data-quick-idx="${idx}" class="w-full px-3 py-2 text-left hover:bg-sky-50 flex items-start gap-2 border-b border-slate-100 last:border-0 transition cursor-pointer">
                  <span class="px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 mt-0.5 ${it.badgeCls}">${it.badge}</span>
                  <div class="min-w-0 flex-1">
                    <div class="text-[11px] font-semibold text-slate-800 truncate">${esc(it.title)}</div>
                    <div class="text-[10px] text-slate-500 truncate">${esc(it.sub)}</div>
                  </div>
                </button>
              `).join('');
              quickResults.querySelectorAll('button[data-quick-idx]').forEach(btn => {
                btn.addEventListener('click', () => {
                  const item = items[Number(btn.dataset.quickIdx)];
                  hideQuick();
                  quickInput.value = '';
                  if (item && typeof item.action === 'function') item.action();
                });
              });
            }
            quickResults.classList.remove('hidden');
          };

          quickInput.addEventListener('input', () => renderQuick(quickInput.value));
          quickInput.addEventListener('focus', () => { if (quickInput.value.trim()) renderQuick(quickInput.value); });
          quickInput.addEventListener('keydown', e => { if (e.key === 'Escape') { hideQuick(); quickInput.blur(); } });
          document.addEventListener('click', e => {
            if (quickWrap && !quickWrap.contains(e.target)) hideQuick();
          });
        }

        // ---------- Fix klik ikon kalender (native date picker) ----------
        document.addEventListener('click', e => {
          const inp = e.target && e.target.closest ? e.target.closest('input[type="date"]') : null;
          if (!inp || inp.disabled || inp.readOnly) return;
          if (typeof inp.showPicker === 'function') {
            try { inp.showPicker(); } catch (err) {}
          }
        }, true);

        // ---------- Custom Dropdown Select (seragam dengan Filter Jenis Produk) ----------
        const spOpenSelects = new Set();
        const closeAllSpSelects = (exceptWrap = null) => {
          spOpenSelects.forEach(w => {
            if (w === exceptWrap) return;
            w.classList.remove('is-open');
            const m = w.querySelector(':scope > .sp-select-menu');
            if (m) m.classList.add('hidden');
          });
        };

        const spChevronSvg = '<svg viewBox="0 0 24 24" class="sp-select-chevron" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
        const spCheckSvg = '<svg viewBox="0 0 24 24" class="sp-select-check" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

        function spSyncCustomSelect(select) {
          const wrap = select._spSelectWrap;
          if (!wrap) return;
          const btn = wrap.querySelector(':scope > .sp-select-btn');
          const label = btn ? btn.querySelector('.sp-select-label') : null;
          const menu = wrap.querySelector(':scope > .sp-select-menu');
          if (!btn || !label || !menu) return;

          btn.disabled = Boolean(select.disabled);
          const selectedOpt = select.options[select.selectedIndex] || select.options[0];
          label.textContent = selectedOpt ? selectedOpt.textContent.trim() : 'Pilih...';

          const opts = Array.from(select.options);
          menu.innerHTML = opts.map((opt, idx) => {
            const isSel = opt.selected || (select.selectedIndex < 0 && idx === 0);
            const disAttr = opt.disabled ? ' disabled' : '';
            return `<button type="button" class="sp-select-option${isSel ? ' is-selected' : ''}" data-opt-idx="${idx}"${disAttr}><span class="truncate">${esc(opt.textContent.trim())}</span>${isSel ? spCheckSvg : ''}</button>`;
          }).join('');

          menu.querySelectorAll('.sp-select-option').forEach(optBtn => {
            optBtn.addEventListener('click', ev => {
              ev.stopPropagation();
              const idx = Number(optBtn.dataset.optIdx);
              const targetOpt = select.options[idx];
              if (!targetOpt || targetOpt.disabled) return;
              const prev = select.value;
              select.selectedIndex = idx;
              select.value = targetOpt.value;
              wrap.classList.remove('is-open');
              menu.classList.add('hidden');
              spSyncCustomSelect(select);
              if (prev !== targetOpt.value) {
                select.dispatchEvent(new Event('change', { bubbles: true }));
              }
            });
          });
        }

        function spEnhanceSelect(select) {
          if (!select || select.dataset.spEnhanced === '1') return;
          if (select.multiple || select.dataset.nativeSelect === 'true' || select.id === 'previewProductSelect') return;
          if (select.classList.contains('hidden')) return;

          select.dataset.spEnhanced = '1';
          const wrap = document.createElement('div');
          wrap.className = 'sp-select-wrap';
          const cls = select.className || '';
          const isFullWidth = /\bw-full\b/.test(cls);
          const isCompact = /\b(h-7|h-8|py-1)\b/.test(cls) && select.closest('table');
          const isXs = /\btext-xs\b/.test(cls);
          if (isCompact) wrap.classList.add('sp-select-compact');
          else if (!isFullWidth) wrap.classList.add('sp-select-inline');
          if (isXs) wrap.classList.add('sp-select-xs');

          select.parentNode.insertBefore(wrap, select);
          wrap.appendChild(select);
          select.classList.add('sp-native-select-hidden');
          select._spSelectWrap = wrap;

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sp-select-btn';
          btn.innerHTML = `<span class="sp-select-label"></span>${spChevronSvg}`;

          const menu = document.createElement('div');
          menu.className = 'sp-select-menu hidden';

          wrap.appendChild(btn);
          wrap.appendChild(menu);
          spOpenSelects.add(wrap);

          btn.addEventListener('click', ev => {
            ev.stopPropagation();
            if (btn.disabled) return;
            const willOpen = menu.classList.contains('hidden');
            closeAllSpSelects(willOpen ? wrap : null);
            const rpfMenu = document.getElementById('rekapProductFilterMenu');
            if (willOpen && rpfMenu) rpfMenu.classList.add('hidden');
            if (willOpen) {
              spSyncCustomSelect(select);
              menu.classList.remove('hidden');
              wrap.classList.add('is-open');
            } else {
              menu.classList.add('hidden');
              wrap.classList.remove('is-open');
            }
          });

          select.addEventListener('change', () => spSyncCustomSelect(select));

          const optObserver = new MutationObserver(() => spSyncCustomSelect(select));
          optObserver.observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'selected'] });

          spSyncCustomSelect(select);
        }

        const spEnhanceAllSelects = (root = document) => {
          root.querySelectorAll('select').forEach(spEnhanceSelect);
        };

        document.addEventListener('click', ev => {
          if (!ev.target.closest || !ev.target.closest('.sp-select-wrap')) {
            closeAllSpSelects(null);
          }
        });
        document.addEventListener('keydown', ev => {
          if (ev.key === 'Escape') closeAllSpSelects(null);
        });
        document.getElementById('rekapProductFilterBtn')?.addEventListener('click', () => {
          closeAllSpSelects(null);
        });

        spEnhanceAllSelects(document);
        const bodySelectObs = new MutationObserver(mutations => {
          for (const m of mutations) {
            m.addedNodes.forEach(node => {
              if (node.nodeType !== 1) return;
              if (node.tagName === 'SELECT') spEnhanceSelect(node);
              else if (node.querySelectorAll) spEnhanceAllSelects(node);
            });
          }
        });
        bodySelectObs.observe(document.body, { childList: true, subtree: true });
      });
    })();