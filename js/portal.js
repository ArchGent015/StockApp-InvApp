(function () {
  const ACTIVE_KEY = 'mjm_portal_active_module';
  const tabs = Array.from(document.querySelectorAll('.portal-tab[data-module]'));
  const frames = {
    stockpack: document.getElementById('frame-stockpack'),
    invoice: document.getElementById('frame-invoice')
  };
  const toastEl = document.getElementById('sync-toast');
  const statusText = document.getElementById('sync-status-text');
  const ssoBadgeText = document.getElementById('sso-user-label');
  const modal = document.getElementById('integration-modal');
  const btnOpenHub = document.getElementById('btn-open-hub');
  const btnCloseHub = document.getElementById('btn-close-hub');
  const btnSyncNow = document.getElementById('btn-sync-now');
  const btnReconcileNow = document.getElementById('btn-reconcile-now');
  const toggleAutoDeduct = document.getElementById('toggle-auto-deduct');
  const deductModeCbs = Array.from(document.querySelectorAll('.deduct-mode-cb'));
  const btnSsoLogin = document.getElementById('btn-sso-login');
  const btnSsoLogout = document.getElementById('btn-sso-logout');
  const ssoNameInput = document.getElementById('sso-name-input');
  const hubSummary = document.getElementById('hub-summary');
  const hubLogList = document.getElementById('hub-log-list');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 3200);
  }

  let preloadTimer = null;

  function schedulePreloadInactive(activeName) {
    if (preloadTimer) clearTimeout(preloadTimer);
    const loadRest = function () {
      Object.keys(frames).forEach(function (key) {
        if (key === activeName) return;
        const el = frames[key];
        if (el && !el.getAttribute('src') && el.dataset.src) {
          el.setAttribute('src', el.dataset.src);
        }
      });
    };
    preloadTimer = setTimeout(function () {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(loadRest, { timeout: 1500 });
      } else {
        loadRest();
      }
    }, 500);
  }

  function switchModule(name, remember) {
    if (!frames[name]) name = 'stockpack';

    tabs.forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.module === name);
    });

    Object.keys(frames).forEach(function (key) {
      const el = frames[key];
      if (!el) return;
      const isTarget = key === name;
      if (isTarget && !el.getAttribute('src') && el.dataset.src) {
        el.setAttribute('src', el.dataset.src);
      }
      el.classList.toggle('active', isTarget);
    });

    if (remember !== false) {
      try { localStorage.setItem(ACTIVE_KEY, name); } catch (e) {}
    }

    if (statusText) {
      statusText.textContent = name === 'stockpack' ? 'StockPack aktif' : 'Invoice System aktif';
    }
  }

  function refreshSsoUI() {
    if (!window.MJMBridge) return;
    const session = window.MJMBridge.auth.getSession();
    if (ssoBadgeText) {
      ssoBadgeText.textContent = session ? session.user : 'Login SSO';
    }
    if (btnSsoLogout) {
      btnSsoLogout.classList.toggle('hidden', !session);
    }
  }

  function refreshHubUI() {
    if (!window.MJMBridge) return;
    const settings = window.MJMBridge.getSettings();
    const catalog = window.MJMBridge.catalog.get();
    const logs = window.MJMBridge.stock.getDeductionLog();

    if (toggleAutoDeduct) toggleAutoDeduct.checked = !!settings.autoDeductStock;
    const allowedModes = Array.isArray(settings.deductModes) && settings.deductModes.length
      ? settings.deductModes.map(function (m) { return String(m).toUpperCase(); })
      : ['INVOICE'];
    deductModeCbs.forEach(function (cb) {
      cb.checked = allowedModes.indexOf(String(cb.value).toUpperCase()) !== -1;
    });
    if (hubSummary) {
      hubSummary.innerHTML =
        '<div class="p-3 rounded-xl bg-sky-50 border border-sky-100">' +
        '  <div class="text-[11px] font-semibold text-sky-700 uppercase">Produk Tersinkron</div>' +
        '  <div class="text-xl font-extrabold text-sky-900 mt-0.5">' + (catalog.products || []).length + '</div>' +
        '</div>' +
        '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-100">' +
        '  <div class="text-[11px] font-semibold text-emerald-700 uppercase">Buyer / Owner</div>' +
        '  <div class="text-xl font-extrabold text-emerald-900 mt-0.5">' + (catalog.buyers || []).length + '</div>' +
        '</div>' +
        '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200">' +
        '  <div class="text-[11px] font-semibold text-slate-600 uppercase">Log Potong Stok</div>' +
        '  <div class="text-xl font-extrabold text-slate-900 mt-0.5">' + logs.length + '</div>' +
        '</div>';
    }

    if (hubLogList) {
      if (!logs.length) {
        hubLogList.innerHTML = '<div class="text-xs text-slate-500 py-3 text-center">Belum ada riwayat pemotongan stok otomatis dari invoice.</div>';
      } else {
        hubLogList.innerHTML = logs.slice(0, 8).map(function (r) {
          const badge = r.reverted
            ? '<span class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800">DIKEMBALIKAN</span>'
            : '<span class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800">TERPOTONG</span>';
          const detail = (r.changes || []).map(function (c) {
            return c.productName + ' (-' + c.qtyDeducted + ')';
          }).join(', ');
          return (
            '<div class="flex items-start justify-between gap-2 py-2 border-b border-slate-100 last:border-0">' +
            '  <div class="min-w-0">' +
            '    <div class="text-xs font-bold text-slate-800 truncate">' + r.invNumber + (r.buyer ? ' · ' + r.buyer : '') + '</div>' +
            '    <div class="text-[11px] text-slate-500 truncate">' + detail + '</div>' +
            '  </div>' +
            badge +
            '</div>'
          );
        }).join('');
      }
    }
  }

  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchModule(btn.dataset.module);
    });
  });

  const reloadBtn = document.getElementById('btn-reload-module');
  if (reloadBtn) {
    reloadBtn.addEventListener('click', function () {
      const activeKey = Object.keys(frames).find(function (k) {
        return frames[k] && frames[k].classList.contains('active');
      });
      if (activeKey && frames[activeKey]) {
        frames[activeKey].setAttribute('src', frames[activeKey].dataset.src);
        showToast('Memuat ulang modul ' + (activeKey === 'stockpack' ? 'StockPack' : 'Invoice System') + '...');
      }
    });
  }

  if (btnOpenHub && modal) {
    btnOpenHub.addEventListener('click', function () {
      refreshSsoUI();
      refreshHubUI();
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    });
  }

  if (btnCloseHub && modal) {
    btnCloseHub.addEventListener('click', function () {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    });
  }

  if (btnSyncNow) {
    btnSyncNow.addEventListener('click', function () {
      if (!window.MJMBridge) return;
      const res = window.MJMBridge.catalog.syncBothWays
        ? window.MJMBridge.catalog.syncBothWays()
        : window.MJMBridge.catalog.syncFromStockPack();
      refreshHubUI();
      if (res.synced) {
        showToast('Sinkronisasi berhasil: ' + res.products + ' produk, ' + res.buyers + ' buyer/owner.');
      } else {
        showToast(res.reason || 'Belum ada data StockPack untuk disinkronkan.');
      }
    });
  }

  if (toggleAutoDeduct) {
    toggleAutoDeduct.addEventListener('change', function () {
      if (!window.MJMBridge) return;
      window.MJMBridge.updateSettings({ autoDeductStock: toggleAutoDeduct.checked });
      showToast(toggleAutoDeduct.checked ? 'Potong stok otomatis DIAKTIFKAN.' : 'Potong stok otomatis DINONAKTIFKAN.');
    });
  }

  deductModeCbs.forEach(function (cb) {
    cb.addEventListener('change', function () {
      if (!window.MJMBridge) return;
      const selected = deductModeCbs.filter(function (el) { return el.checked; }).map(function (el) { return el.value; });
      if (selected.length === 0) {
        cb.checked = true;
        showToast('Minimal satu jenis dokumen harus dipilih.');
        return;
      }
      window.MJMBridge.updateSettings({ deductModes: selected });
      showToast('Pengaturan jenis dokumen pemotong stok diperbarui.');
    });
  });

  if (btnReconcileNow) {
    btnReconcileNow.addEventListener('click', function () {
      if (!window.MJMBridge || !window.MJMBridge.stock || typeof window.MJMBridge.stock.reconcileInvoices !== 'function') return;
      const res = window.MJMBridge.stock.reconcileInvoices();
      refreshHubUI();
      if (!res.ok) {
        showToast(res.reason || 'Rekonsiliasi belum dapat dijalankan.');
      } else if (res.addedOutbounds > 0) {
        showToast('Rekonsiliasi selesai: ' + res.syncedInvoices + ' dokumen (' + res.addedOutbounds + ' item) ditambahkan ke Stok Keluar.');
      } else {
        showToast('Semua ' + res.scanned + ' dokumen sudah sinkron dengan Stok Keluar StockPack.');
      }
    });
  }

  if (btnSsoLogin) {
    btnSsoLogin.addEventListener('click', function () {
      if (!window.MJMBridge) return;
      const name = (ssoNameInput && ssoNameInput.value.trim()) || 'Admin Marindo';
      window.MJMBridge.auth.setSession(name, 'portal');
      refreshSsoUI();
      showToast('Login SSO aktif sebagai ' + name);
    });
  }

  if (btnSsoLogout) {
    btnSsoLogout.addEventListener('click', function () {
      if (!window.MJMBridge) return;
      window.MJMBridge.auth.clearSession();
      refreshSsoUI();
      showToast('Sesi SSO berhasil keluar.');
    });
  }

  if (window.MJMBridge) {
    window.MJMBridge.on(function (msg) {
      if (!msg || !msg.type) return;
      if (msg.type === 'NAVIGATE' && msg.payload && msg.payload.module) {
        switchModule(msg.payload.module);
      } else if (msg.type === 'OPEN_INVOICE' && msg.payload && msg.payload.invNumber) {
        switchModule('invoice');
      } else if (msg.type === 'OPEN_HUB' && modal) {
        refreshSsoUI();
        refreshHubUI();
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      } else if (msg.type === 'SSO_LOGIN' || msg.type === 'SSO_LOGOUT') {
        if (msg.type === 'SSO_LOGOUT') {
          try { sessionStorage.removeItem('mjm_portal_tab_unlocked_v1'); } catch (e) {}
        }
        refreshSsoUI();
      } else if (msg.type === 'STOCK_DEDUCTED') {
        if (msg.source !== 'invoice') {
          showToast('Stok otomatis dipotong untuk invoice ' + (msg.payload.invNumber || ''));
        }
        refreshHubUI();
      } else if (msg.type === 'STOCK_RESTORED') {
        if (msg.source !== 'invoice') {
          showToast('Stok dikembalikan untuk invoice ' + (msg.payload.invNumber || ''));
        }
        refreshHubUI();
      } else if (msg.type === 'CATALOG_SYNCED') {
        refreshHubUI();
      }
    });
  }

  const loginScreen = document.getElementById('portal-login-screen');
  const loginForm = document.getElementById('portal-login-form');
  const loginUserInput = document.getElementById('portal-login-user');
  const loginPassInput = document.getElementById('portal-login-pass');
  const loginErrorBox = document.getElementById('portal-login-error');
  const loginSubmitBtn = document.getElementById('portal-login-submit');
  const loginTogglePass = document.getElementById('portal-toggle-pass');

  const PORTAL_FB_STOCKPACK = {
    apiKey: 'AIzaSyB--g3Zl2wZ3hu2Vgd1Bi0kPEp5LbAQ3wQ',
    authDomain: 'rekap-stok-b5cb9.firebaseapp.com',
    projectId: 'rekap-stok-b5cb9',
    storageBucket: 'rekap-stok-b5cb9.firebasestorage.app',
    messagingSenderId: '76923706726',
    appId: '1:76923706726:web:618a195fdfd7dff83f7ca7'
  };
  const PORTAL_FB_INVOICE = {
    apiKey: 'AIzaSyBPrYLh4JaUzQL0WVRfLJw2TFiTi_keGUw',
    authDomain: 'invoice-marindojayamaros.firebaseapp.com',
    projectId: 'invoice-marindojayamaros',
    storageBucket: 'invoice-marindojayamaros.firebasestorage.app',
    messagingSenderId: '132416481850',
    appId: '1:132416481850:web:b16e5691c73223f4bca303'
  };

  function getNamedAuth(name, config) {
    if (!window.firebase || typeof window.firebase.initializeApp !== 'function') return null;
    try {
      const existing = (window.firebase.apps || []).find(function (a) { return a && a.name === name; });
      const app = existing || window.firebase.initializeApp(config, name);
      return app.auth ? app.auth() : null;
    } catch (e) {
      return null;
    }
  }

  function toInvoiceEmail(userOrEmail) {
    const raw = String(userOrEmail || '').trim().toLowerCase();
    if (!raw) return '';
    if (raw.includes('@')) return raw;
    const slug = raw.replace(/[^a-z0-9._-]/g, '');
    return slug ? slug + '@inv.marindojayamaros.com' : '';
  }

  function setPortalLoginError(msg) {
    if (!loginErrorBox) return;
    if (!msg) {
      loginErrorBox.classList.add('hidden');
      loginErrorBox.classList.remove('flex');
      loginErrorBox.textContent = '';
      return;
    }
    loginErrorBox.textContent = msg;
    loginErrorBox.classList.remove('hidden');
    loginErrorBox.classList.add('flex');
  }

  function getSavedActiveModule() {
    let saved = 'stockpack';
    try {
      const last = localStorage.getItem(ACTIVE_KEY);
      if (last && frames[last]) saved = last;
    } catch (e) {}
    return saved;
  }

  function showPortalLogin() {
    if (!loginScreen) return;
    loginScreen.classList.remove('hidden');
    loginScreen.classList.add('flex');
    if (loginPassInput) loginPassInput.value = '';
    setPortalLoginError('');
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    setTimeout(function () {
      if (loginUserInput) loginUserInput.focus();
    }, 60);
  }

  function unlockPortal() {
    try { sessionStorage.setItem('mjm_portal_tab_unlocked_v1', '1'); } catch (e) {}
    if (loginScreen) {
      loginScreen.classList.add('hidden');
      loginScreen.classList.remove('flex');
    }
    const activeMod = getSavedActiveModule();
    switchModule(activeMod, false);
    schedulePreloadInactive(activeMod);
  }

  if (loginTogglePass && loginPassInput) {
    loginTogglePass.addEventListener('click', function () {
      const show = loginPassInput.type === 'password';
      loginPassInput.type = show ? 'text' : 'password';
      loginTogglePass.innerHTML = show
        ? '<i data-lucide="eye-off" class="w-4 h-4"></i>'
        : '<i data-lucide="eye" class="w-4 h-4"></i>';
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const userVal = (loginUserInput && loginUserInput.value || '').trim();
      const passVal = (loginPassInput && loginPassInput.value) || '';
      if (!userVal || !passVal) {
        setPortalLoginError('Mohon isi Email/Username dan Password.');
        return;
      }
      setPortalLoginError('');
      if (loginSubmitBtn) {
        loginSubmitBtn.disabled = true;
        loginSubmitBtn.innerHTML = '<span>Memeriksa akun...</span>';
      }

      let displayName = '';
      let authenticated = false;
      let lastErrCode = '';
      const invEmail = toInvoiceEmail(userVal);

      try {
        const spAuth = getNamedAuth('portal-stockpack', PORTAL_FB_STOCKPACK);
        const invAuth = getNamedAuth('portal-invoice', PORTAL_FB_INVOICE);

        const spEmail = userVal.includes('@') ? userVal : invEmail;
        const attempts = [];
        if (spAuth && spEmail) {
          attempts.push(
            spAuth.signInWithEmailAndPassword(spEmail, passVal)
              .then(function (cred) { return { ok: true, src: 'stockpack', cred: cred }; })
              .catch(function (err) { return { ok: false, src: 'stockpack', code: (err && err.code) || '' }; })
          );
        }
        if (invAuth && invEmail) {
          attempts.push(
            invAuth.signInWithEmailAndPassword(invEmail, passVal)
              .then(function (cred) { return { ok: true, src: 'invoice', cred: cred }; })
              .catch(function (err) { return { ok: false, src: 'invoice', code: (err && err.code) || '' }; })
          );
        }

        const results = await Promise.all(attempts);
        for (let i = 0; i < results.length; i++) {
          const r = results[i];
          if (r && r.ok) {
            authenticated = true;
            if (!displayName) {
              displayName = (r.cred && r.cred.user && (r.cred.user.displayName || r.cred.user.email)) || userVal;
            }
          } else if (r && r.code && !lastErrCode) {
            lastErrCode = r.code;
          }
        }

        if (!authenticated) {
          if (lastErrCode === 'auth/too-many-requests') {
            setPortalLoginError('Terlalu banyak percobaan gagal. Coba lagi beberapa saat.');
          } else if (lastErrCode === 'auth/invalid-email') {
            setPortalLoginError('Format email tidak valid. Gunakan email akun Firebase yang terdaftar.');
          } else {
            setPortalLoginError('Email/Username atau kata sandi salah. Pastikan akun terdaftar di Firebase.');
          }
          return;
        }

        // Keep auth payload strictly in memory for current page session to sync both iframes
        const resolvedEmail = userVal.includes('@') ? userVal : invEmail;
        window.__MJM_PORTAL_AUTH_PAYLOAD__ = {
          email: resolvedEmail,
          invEmail: invEmail,
          password: passVal,
          label: displayName
        };

        if (window.MJMBridge) {
          window.MJMBridge.auth.setSession(displayName, 'portal');
        }
        refreshSsoUI();
        refreshHubUI();
        unlockPortal();

        // Broadcast to any already-loaded iframe immediately
        Object.keys(frames).forEach(function (k) {
          const el = frames[k];
          if (el && el.contentWindow && window.__MJM_PORTAL_AUTH_PAYLOAD__) {
            try {
              el.contentWindow.postMessage(
                Object.assign({ type: 'MJM_PORTAL_AUTH_SYNC' }, window.__MJM_PORTAL_AUTH_PAYLOAD__),
                window.location.origin
              );
            } catch (e) {}
          }
        });

        const spResult = results.find(function (r) { return r && r.src === 'stockpack'; });
        const invResult = results.find(function (r) { return r && r.src === 'invoice'; });
        if (!spResult || !spResult.ok) {
          const spErr = spResult && spResult.code ? spResult.code.replace('auth/', '') : 'tidak dicoba';
          showToast('Invoice Cloud aktif · StockPack belum terhubung (' + spErr + ').');
        } else if (!invResult || !invResult.ok) {
          const invErr = invResult && invResult.code ? invResult.code.replace('auth/', '') : 'tidak dicoba';
          showToast('StockPack Cloud aktif · Invoice belum terhubung (' + invErr + ').');
        } else {
          showToast('Selamat datang, ' + displayName + '! StockPack & Invoice Cloud aktif.');
        }
      } finally {
        if (loginSubmitBtn) {
          loginSubmitBtn.disabled = false;
          loginSubmitBtn.innerHTML = '<i data-lucide="log-in" class="w-4 h-4"></i><span>Masuk ke Portal</span>';
          if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
          }
        }
      }
    });
  }

  // Forward in-memory portal auth whenever an iframe finishes loading OR requests it
  function sendPortalAuthToFrame(targetWin) {
    if (!window.__MJM_PORTAL_AUTH_PAYLOAD__ || !targetWin) return;
    try {
      const targetOrigin = (window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
      targetWin.postMessage(
        Object.assign({ type: 'MJM_PORTAL_AUTH_SYNC' }, window.__MJM_PORTAL_AUTH_PAYLOAD__),
        targetOrigin
      );
    } catch (e) {}
  }
  Object.keys(frames).forEach(function (k) {
    const el = frames[k];
    if (!el) return;
    el.addEventListener('load', function () {
      if (el.contentWindow) sendPortalAuthToFrame(el.contentWindow);
    });
  });
  window.addEventListener('message', function (evt) {
    if (!evt) return;
    if (window.location.origin && window.location.origin !== 'null' && evt.origin !== window.location.origin) return;
    if (evt.data && evt.data.type === 'MJM_PORTAL_AUTH_REQUEST' && evt.source) {
      sendPortalAuthToFrame(evt.source);
    }
  });

  if (window.MJMBridge) {
    window.MJMBridge.on(function (msg) {
      if (!msg || !msg.type) return;
      if (msg.type === 'SSO_LOGOUT') {
        window.__MJM_PORTAL_AUTH_PAYLOAD__ = null;
        const spAuth = getNamedAuth('portal-stockpack', PORTAL_FB_STOCKPACK);
        const invAuth = getNamedAuth('portal-invoice', PORTAL_FB_INVOICE);
        if (spAuth) spAuth.signOut().catch(function () {});
        if (invAuth) invAuth.signOut().catch(function () {});
        showPortalLogin();
      }
    });
  }

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  refreshSsoUI();
  refreshHubUI();

  // Wajib login saat tab/browser baru dibuka; tetap login saat halaman di-refresh di tab yang sama
  const TAB_UNLOCK_KEY = 'mjm_portal_tab_unlocked_v1';
  let unlockedInThisTab = false;
  try { unlockedInThisTab = sessionStorage.getItem(TAB_UNLOCK_KEY) === '1'; } catch (e) {}
  const existingSession = window.MJMBridge && window.MJMBridge.auth ? window.MJMBridge.auth.getSession() : null;
  if (unlockedInThisTab && existingSession && existingSession.user) {
    unlockPortal();
  } else {
    if (window.MJMBridge && window.MJMBridge.auth) {
      window.MJMBridge.auth.clearSession();
    }
    showPortalLogin();
  }
})();
