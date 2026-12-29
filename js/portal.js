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

  function switchModule(name, remember) {
    if (!frames[name]) name = 'stockpack';

    tabs.forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.module === name);
    });

    Object.keys(frames).forEach(function (key) {
      const el = frames[key];
      if (!el) return;
      el.classList.toggle('active', key === name);
      if (key === name && !el.getAttribute('src') && el.dataset.src) {
        el.setAttribute('src', el.dataset.src);
      }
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

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  refreshSsoUI();
  refreshHubUI();

  let saved = 'stockpack';
  try {
    const last = localStorage.getItem(ACTIVE_KEY);
    if (last && frames[last]) saved = last;
  } catch (e) {}
  switchModule(saved, false);
})();
