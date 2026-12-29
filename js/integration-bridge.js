/**
 * Marindo Integration Bridge v2.0
 * Fitur terintegrasi penuh:
 * 1. Satu Login (SSO) lintas Portal, StockPack, dan Invoice System
 * 2. Sinkronisasi Master Produk & Buyer (bersama via localStorage + BroadcastChannel)
 * 3. Potong Stok Otomatis saat Invoice disimpan & Kembalikan Stok saat dihapus/dibatalkan
 */
(function (global) {
  const CHANNEL_NAME = 'mjm_integrated_bus_v1';
  const SYNC_KEY = 'mjm_integration_state_v1';
  const EVENTS_KEY = 'mjm_integration_events_v1';
  const SSO_KEY = 'mjm_sso_session_v1';
  const CATALOG_KEY = 'mjm_master_catalog_v1';
  const DEDUCTION_LOG_KEY = 'mjm_stock_deduction_log_v1';
  const STOCKPACK_STORAGE_KEY = 'stokpack_inventory_v1';
  const SETTINGS_KEY = 'mjm_integration_settings_v1';

  let channel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
    }
  } catch (e) {
    channel = null;
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function norm(str) {
    return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  const listeners = [];

  function notifyListeners(msg) {
    listeners.forEach(function (fn) {
      try { fn(msg); } catch (e) { console.error('[MJMBridge listener error]', e); }
    });
  }

  if (channel) {
    channel.addEventListener('message', function (ev) {
      if (ev && ev.data) notifyListeners(ev.data);
    });
  }

  global.addEventListener('message', function (ev) {
    if (ev && ev.data && ev.data.__mjmBridge) {
      notifyListeners(ev.data.payload);
    }
  });

  global.addEventListener('storage', function (ev) {
    if (ev.key === EVENTS_KEY && ev.newValue) {
      try {
        const list = JSON.parse(ev.newValue);
        if (Array.isArray(list) && list.length > 0) {
          notifyListeners(list[list.length - 1]);
        }
      } catch (e) {}
    }
  });

  const MJMBridge = {
    version: '2.0.0',

    emit: function (type, payload, source) {
      const msg = {
        id: 'evt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        type: type,
        source: source || 'unknown',
        payload: payload || {},
        timestamp: new Date().toISOString()
      };

      const events = readJson(EVENTS_KEY, []);
      events.push(msg);
      if (events.length > 80) events.splice(0, events.length - 80);
      writeJson(EVENTS_KEY, events);

      if (channel) {
        try { channel.postMessage(msg); } catch (e) {}
      }

      if (global.parent && global.parent !== global) {
        try {
          global.parent.postMessage({ __mjmBridge: true, payload: msg }, '*');
        } catch (e) {}
      }

      notifyListeners(msg);
      return msg;
    },

    on: function (callback) {
      if (typeof callback === 'function') listeners.push(callback);
    },

    getSettings: function () {
      const saved = readJson(SETTINGS_KEY, {});
      return Object.assign(
        { autoDeductStock: true, autoSyncCatalog: true, deductModes: ['INVOICE'] },
        saved,
        {
          deductModes: Array.isArray(saved && saved.deductModes) && saved.deductModes.length > 0
            ? saved.deductModes
            : ['INVOICE']
        }
      );
    },

    updateSettings: function (partial) {
      const next = Object.assign({}, this.getSettings(), partial);
      writeJson(SETTINGS_KEY, next);
      this.emit('SETTINGS_UPDATED', next, 'bridge');
      return next;
    },

    // =========================================================================
    // 1. SATU LOGIN (SSO)
    // =========================================================================
    auth: {
      getSession: function () {
        return readJson(SSO_KEY, null);
      },

      setSession: function (userLabel, mode, email) {
        const session = {
          user: userLabel || 'Pengguna Marindo',
          email: email || '',
          mode: mode || 'portal',
          loginAt: new Date().toISOString()
        };
        writeJson(SSO_KEY, session);
        try { sessionStorage.setItem('mjm_auth_session_invoice_v1', '1'); } catch (e) {}
        MJMBridge.emit('SSO_LOGIN', session, mode || 'portal');
        return session;
      },

      clearSession: function () {
        try { localStorage.removeItem(SSO_KEY); } catch (e) {}
        try { sessionStorage.removeItem('mjm_auth_session_invoice_v1'); } catch (e) {}
        MJMBridge.emit('SSO_LOGOUT', {}, 'portal');
      },

      isAuthenticated: function () {
        return !!this.getSession();
      }
    },

    // =========================================================================
    // 2. SINKRONISASI MASTER PRODUK & BUYER
    // =========================================================================
    catalog: {
      get: function () {
        return readJson(CATALOG_KEY, {
          updatedAt: null,
          products: [],
          buyers: []
        });
      },

      /**
       * Membaca produk dari StockPack (stokpack_inventory_v1) dan menyinkronkannya ke katalog bersama.
       */
      syncFromStockPack: function () {
        const sp = readJson(STOCKPACK_STORAGE_KEY, null);
        const current = this.get();
        if (!sp || !Array.isArray(sp.products)) {
          return { synced: false, count: current.products.length, reason: 'Data StockPack belum tersedia di browser ini.' };
        }

        const mapped = sp.products.map(function (p) {
          return {
            id: p.id || norm(p.name),
            name: p.name || p.nama || '',
            sku: p.sku || p.code || '',
            size: p.size || p.ukuran || '',
            unit: p.unit || p.satuan || 'MC',
            stdKg: Number(p.stdKg != null ? p.stdKg : (p.mcNet != null ? p.mcNet : 0)),
            stock: Number(p.stock != null ? p.stock : (p.qty != null ? p.qty : 0)),
            source: 'stockpack'
          };
        }).filter(function (p) { return p.name; });

        const owners = Array.isArray(sp.owners) ? sp.owners.map(function (o) {
          return {
            id: o.id || norm(o.name),
            name: o.name || o.nama || '',
            contact: o.phone || o.contact || '',
            source: 'stockpack'
          };
        }).filter(function (o) { return o.name; }) : [];

        // Gabungkan buyer/owner unik berdasarkan nama
        const buyerMap = {};
        (current.buyers || []).forEach(function (b) { buyerMap[norm(b.name)] = b; });
        owners.forEach(function (o) {
          if (!buyerMap[norm(o.name)]) buyerMap[norm(o.name)] = o;
        });

        // Push produk yang belum ada ke localStorage Master Produk Invoice (mjm_invoice_products_v1)
        // Gunakan field persis sesuai skema Invoice: id, name, spec, unit, mcNet, price, currency
        const invProducts = readJson('mjm_invoice_products_v1', []);
        if (Array.isArray(invProducts)) {
          const existingInvKeys = {};
          invProducts.forEach(function (ip) {
            const key = norm(ip.name || ip.nama) + '|' + norm(ip.spec || ip.size);
            if (key !== '|') existingInvKeys[key] = ip;
          });
          let invChanged = false;
          mapped.forEach(function (mp) {
            const key = norm(mp.name) + '|' + norm(mp.size);
            const existing = existingInvKeys[key];
            if (mp.name && !existing) {
              invProducts.push({
                id: 'sp_' + (mp.id || Date.now() + '_' + Math.random().toString(36).slice(2, 5)),
                name: mp.name,
                spec: mp.size || '',
                size: mp.size || '',
                code: mp.sku || '',
                unit: mp.unit || 'MC',
                mcNet: Number(mp.stdKg || 0),
                price: 0,
                currency: 'IDR',
                source: 'stockpack'
              });
              existingInvKeys[key] = invProducts[invProducts.length - 1];
              invChanged = true;
            } else if (existing && typeof existing === 'object') {
              // Update net/berat satuan, unit, dan spec dari StockPack jika belum terisi atau berubah
              const newNet = Number(mp.stdKg || 0);
              if (newNet > 0 && Number(existing.mcNet || 0) !== newNet) {
                existing.mcNet = newNet;
                invChanged = true;
              }
              if (mp.unit && existing.unit !== mp.unit && existing.source === 'stockpack') {
                existing.unit = mp.unit;
                invChanged = true;
              }
              if (mp.size && !existing.spec) {
                existing.spec = mp.size;
                invChanged = true;
              }
            }
          });
          if (invChanged) writeJson('mjm_invoice_products_v1', invProducts);
        }

        // Push owner/buyer yang belum ada ke localStorage Master Buyer Invoice (mjm_invoice_buyers_v1)
        const invBuyers = readJson('mjm_invoice_buyers_v1', []);
        if (Array.isArray(invBuyers)) {
          const existingBuyers = {};
          invBuyers.forEach(function (ib) {
            const key = norm(ib.name || ib.nama || ib.company);
            if (key) existingBuyers[key] = true;
          });
          let buyerChanged = false;
          owners.forEach(function (ow) {
            const key = norm(ow.name);
            if (key && !existingBuyers[key]) {
              invBuyers.push({
                id: 'sp_buyer_' + (ow.id || Date.now()),
                name: ow.name,
                phone: ow.contact || '',
                address: '',
                source: 'stockpack'
              });
              existingBuyers[key] = true;
              buyerChanged = true;
            }
          });
          if (buyerChanged) writeJson('mjm_invoice_buyers_v1', invBuyers);
        }

        const next = {
          updatedAt: new Date().toISOString(),
          products: mapped,
          buyers: Object.values(buyerMap)
        };
        writeJson(CATALOG_KEY, next);
        MJMBridge.emit('CATALOG_SYNCED', { products: next.products.length, buyers: next.buyers.length }, 'stockpack');
        return { synced: true, products: next.products.length, buyers: next.buyers.length };
      },

      /**
       * Sinkronisasi 2 arah:
       * 1. StockPack -> Invoice (produk & owner/buyer)
       * 2. Invoice -> StockPack (produk & buyer lama dari Invoice yang belum ada di StockPack)
       */
      syncBothWays: function () {
        const res1 = this.syncFromStockPack();
        const sp = readJson(STOCKPACK_STORAGE_KEY, null);
        const invProducts = readJson('mjm_invoice_products_v1', []);
        const invBuyers = readJson('mjm_invoice_buyers_v1', []);
        let addedToSpProducts = 0;
        let addedToSpOwners = 0;

        if (sp && Array.isArray(sp.products)) {
          const spProdNames = {};
          sp.products.forEach(function (p) {
            const key = norm(p.name || p.nama);
            if (key) spProdNames[key] = true;
          });

          if (Array.isArray(invProducts)) {
            invProducts.forEach(function (ip) {
              const name = ip.name || ip.nama || ip.desc || ip.productName || '';
              const key = norm(name);
              if (key && !spProdNames[key]) {
                sp.products.push({
                  id: 'inv_' + (ip.id || Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
                  name: name,
                  size: ip.size || '',
                  code: ip.code || ip.sku || '',
                  unit: ip.unit || 'PCS',
                  stock: 0,
                  source: 'invoice'
                });
                spProdNames[key] = true;
                addedToSpProducts++;
              }
            });
          }

          if (!Array.isArray(sp.owners)) sp.owners = [];
          const spOwnerNames = {};
          sp.owners.forEach(function (o) {
            const key = norm(o.name || o.nama);
            if (key) spOwnerNames[key] = true;
          });

          if (Array.isArray(invBuyers)) {
            invBuyers.forEach(function (ib) {
              const name = ib.name || ib.nama || ib.company || '';
              const key = norm(name);
              if (key && !spOwnerNames[key]) {
                sp.owners.push({
                  id: 'inv_own_' + (ib.id || Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
                  name: name,
                  phone: ib.phone || ib.contact || '',
                  desc: ib.address || '',
                  color: '#0284c7',
                  source: 'invoice'
                });
                spOwnerNames[key] = true;
                addedToSpOwners++;
              }
            });
          }

          if (addedToSpProducts > 0 || addedToSpOwners > 0) {
            writeJson(STOCKPACK_STORAGE_KEY, sp);
          }
        }

        const finalCatalog = this.get();
        MJMBridge.emit('CATALOG_SYNCED', {
          products: (finalCatalog.products || []).length + addedToSpProducts,
          buyers: (finalCatalog.buyers || []).length + addedToSpOwners
        }, 'both');

        return {
          synced: true,
          products: (sp && Array.isArray(sp.products)) ? sp.products.length : (res1.products || 0),
          buyers: (sp && Array.isArray(sp.owners)) ? sp.owners.length : (res1.buyers || 0),
          addedToSpProducts: addedToSpProducts,
          addedToSpOwners: addedToSpOwners
        };
      },

      registerBuyer: function (buyer) {
        if (!buyer || !buyer.name) return;
        const current = this.get();
        const key = norm(buyer.name);
        const idx = (current.buyers || []).findIndex(function (b) { return norm(b.name) === key; });
        if (idx >= 0) {
          current.buyers[idx] = Object.assign({}, current.buyers[idx], buyer);
        } else {
          current.buyers.push(Object.assign({ id: key, source: 'invoice' }, buyer));
        }
        current.updatedAt = new Date().toISOString();
        writeJson(CATALOG_KEY, current);
      }
    },

    // =========================================================================
    // 3. POTONG STOK OTOMATIS SAAT INVOICE DISIMPAN & RESTORE SAAT DIHAPUS
    // =========================================================================
    stock: {
      getDeductionLog: function () {
        return readJson(DEDUCTION_LOG_KEY, []);
      },

      /**
       * Potong stok StockPack berdasarkan item invoice.
       * @param {Object} invoice - { number, buyer, items: [{ name, qty }] }
       */
      applyInvoiceDeduction: function (invoice) {
        const settings = MJMBridge.getSettings();
        if (!settings.autoDeductStock) {
          return { ok: false, skipped: true, reason: 'Fitur potong stok otomatis sedang nonaktif.' };
        }
        if (!invoice || !invoice.number || !Array.isArray(invoice.items) || !invoice.items.length) {
          return { ok: false, reason: 'Data invoice atau item kosong.' };
        }

        const log = this.getDeductionLog();
        const existing = log.find(function (entry) {
          return entry.invNumber === invoice.number && !entry.reverted;
        });
        if (existing) {
          return { ok: false, skipped: true, reason: 'Stok untuk invoice ' + invoice.number + ' sudah pernah dipotong.' };
        }

        const sp = readJson(STOCKPACK_STORAGE_KEY, null);
        if (!sp || !Array.isArray(sp.products)) {
          return { ok: false, reason: 'Data StockPack belum ditemukan di browser ini.' };
        }

        const changes = [];
        invoice.items.forEach(function (item) {
          const itemName = norm(item.name || item.description || item.produk);
          const qty = Number(item.qty || item.quantity || 0);
          if (!itemName || qty <= 0) return;

          const prod = sp.products.find(function (p) {
            return norm(p.name || p.nama) === itemName || (p.sku && norm(p.sku) === itemName);
          });
          if (!prod) return;

          const field = prod.stock != null ? 'stock' : 'qty';
          const before = Number(prod[field] || 0);
          const after = Math.max(0, before - qty);
          prod[field] = after;

          changes.push({
            productId: prod.id,
            productName: prod.name || prod.nama,
            qtyDeducted: qty,
            before: before,
            after: after
          });
        });

        if (changes.length === 0) {
          return { ok: false, reason: 'Tidak ada item invoice yang cocok dengan master produk StockPack.' };
        }

        writeJson(STOCKPACK_STORAGE_KEY, sp);

        const record = {
          invNumber: invoice.number,
          buyer: invoice.buyer || '',
          changes: changes,
          reverted: false,
          timestamp: new Date().toISOString()
        };
        log.unshift(record);
        if (log.length > 100) log.length = 100;
        writeJson(DEDUCTION_LOG_KEY, log);

        MJMBridge.catalog.syncFromStockPack();
        MJMBridge.emit('STOCK_DEDUCTED', record, 'invoice');
        return { ok: true, record: record };
      },

      /**
       * Kembalikan stok jika invoice dihapus atau dibatalkan.
       */
      revertInvoiceDeduction: function (invNumber) {
        if (!invNumber) return { ok: false, reason: 'Nomor invoice kosong.' };
        const log = this.getDeductionLog();
        const entry = log.find(function (r) {
          return r.invNumber === invNumber && !r.reverted;
        });
        if (!entry) {
          return { ok: false, reason: 'Tidak ada catatan pemotongan stok aktif untuk ' + invNumber };
        }

        const sp = readJson(STOCKPACK_STORAGE_KEY, null);
        if (!sp || !Array.isArray(sp.products)) {
          return { ok: false, reason: 'Data StockPack tidak ditemukan.' };
        }

        entry.changes.forEach(function (ch) {
          const prod = sp.products.find(function (p) {
            return (ch.productId && p.id === ch.productId) || norm(p.name || p.nama) === norm(ch.productName);
          });
          if (!prod) return;
          const field = prod.stock != null ? 'stock' : 'qty';
          prod[field] = Number(prod[field] || 0) + Number(ch.qtyDeducted || 0);
        });

        writeJson(STOCKPACK_STORAGE_KEY, sp);
        entry.reverted = true;
        entry.revertedAt = new Date().toISOString();
        writeJson(DEDUCTION_LOG_KEY, log);

        MJMBridge.catalog.syncFromStockPack();
        MJMBridge.emit('STOCK_RESTORED', entry, 'invoice');
        return { ok: true, record: entry };
      },

      /**
       * Rekonsiliasi menyeluruh: cocokkan Rekap Invoice (mjm_cloud_rekap_cache_v1)
       * dengan riwayat Stok Keluar StockPack (stokpack_inventory_v1).
       * Menambahkan dokumen yang belum tercatat tanpa menggandakan yang sudah ada.
       */
      reconcileInvoices: function () {
        const sp = readJson(STOCKPACK_STORAGE_KEY, null);
        if (!sp) {
          return { ok: false, reason: 'Data StockPack belum ditemukan di browser ini. Buka tab StockPack terlebih dahulu.' };
        }
        const rekap = readJson('mjm_cloud_rekap_cache_v1', []);
        if (!Array.isArray(rekap) || rekap.length === 0) {
          return { ok: false, reason: 'Belum ada data Rekap Invoice di browser ini.' };
        }
        if (!Array.isArray(sp.outbounds)) sp.outbounds = [];

        const settings = MJMBridge.getSettings();
        const allowedModes = Array.isArray(settings.deductModes) && settings.deductModes.length
          ? settings.deductModes.map(function (m) { return String(m || '').toUpperCase(); })
          : ['INVOICE'];

        const normK = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
        const existingDocNos = {};
        sp.outbounds.forEach(function (ob) {
          const d = String(ob.docNo || '').trim().toLowerCase();
          if (d) existingDocNos[d] = true;
        });

        let scanned = 0;
        let syncedInvoices = 0;
        let addedOutbounds = 0;
        let alreadySynced = 0;
        const nowIso = new Date().toISOString();
        const actor = (MJMBridge.auth && MJMBridge.auth.getSession && MJMBridge.auth.getSession()?.user) || 'Rekonsiliasi Portal';
        const log = this.getDeductionLog();

        rekap.forEach(function (record) {
          if (!record || !record.invNumber) return;
          const mode = String(record.docMode || record.mode || 'INVOICE').toUpperCase();
          if (allowedModes.indexOf(mode) === -1) return;
          scanned++;

          const invKey = String(record.invNumber).trim().toLowerCase();
          if (existingDocNos[invKey]) {
            alreadySynced++;
            return;
          }

          const items = Array.isArray(record.items) ? record.items : [];
          const invDate = record.date || record.invDate || nowIso.slice(0, 10);
          let invAdded = 0;
          const logChanges = [];

          items.forEach(function (grp, gi) {
            const pName = grp.name || grp.productName || grp.description || '';
            const variants = Array.isArray(grp.variants) && grp.variants.length ? grp.variants : [grp];
            variants.forEach(function (v, vi) {
              if (!pName) return;
              const qty = Number(v.qty || 0);
              const rawNet = Number(v.netWeight || 0);
              const manualNet = Number(v.manualNetWeight || 0);
              const rawGross = Number(v.grossWeight || 0);
              const mcNet = Number(v.mcNet || 0);
              const size = v.spec || v.size || '';

              const prodMatch = (sp.products || []).find(function (p) {
                return normK(p.name) === normK(pName) && (!size || normK(p.size) === normK(size));
              }) || (sp.products || []).find(function (p) { return normK(p.name) === normK(pName); });

              const spUnit = String((prodMatch && prodMatch.unit) || '').trim().toLowerCase();
              const invUnit = String(v.unit || '').trim().toLowerCase();
              const unitStr = spUnit || invUnit || 'mc';
              const isKg = unitStr === 'kg' || unitStr === 'kgs' || unitStr === 'kilogram' || unitStr === 'kilo';
              const isMc = unitStr === 'mc' || unitStr === 'box' || unitStr === 'carton' || unitStr === 'karton' || unitStr === 'ctn';

              const effNet = (v.manualNetWeightEdited && manualNet > 0)
                ? manualNet
                : (rawNet > 0 ? rawNet : (isKg || invUnit === 'kg' ? qty : (invUnit === 'ton' ? qty * 1000 : qty * (mcNet || (prodMatch ? (prodMatch.stdKg || 10) : 10)))));

              let cartons = 0;
              let kg = 0;
              if (isKg) {
                cartons = 0;
                kg = effNet > 0 ? effNet : (rawGross > 0 ? rawGross : qty);
              } else if (isMc) {
                cartons = qty;
                kg = effNet > 0 ? effNet : (qty * (mcNet || (prodMatch ? (prodMatch.stdKg || 10) : 10)));
              } else {
                cartons = 0;
                kg = effNet > 0 ? effNet : (rawGross > 0 ? rawGross : qty);
              }

              if (cartons <= 0 && kg <= 0) return;

              const finalOwnerId = record.stockOwnerId || (sp.owners && sp.owners[0] && sp.owners[0].id) || 'own-1';
              const finalProd = (prodMatch && prodMatch.name) || pName;
              const finalSize = size || (prodMatch && prodMatch.size) || '-';
              const finalCode = (prodMatch && prodMatch.code) || '-';
              const finalKg = Math.round(kg * 100) / 100;

              sp.outbounds.push({
                id: 'inv_out_' + String(record.invNumber).replace(/[^a-zA-Z0-9]/g, '') + '_' + gi + '_' + vi,
                date: invDate,
                docNo: record.invNumber,
                ownerId: finalOwnerId,
                productCode: finalCode,
                product: finalProd,
                size: finalSize,
                cartons: cartons,
                kgPerCarton: isMc ? (mcNet || (prodMatch ? (prodMatch.stdKg || 10) : 10)) : 1,
                kg: finalKg,
                destination: record.custName || 'Customer Invoice',
                notes: 'Rekonsiliasi dari ' + mode + ' ' + record.invNumber,
                source: 'invoice',
                createdBy: actor,
                createdAt: nowIso,
                updatedBy: actor,
                updatedAt: nowIso
              });
              logChanges.push({
                productId: (prodMatch && prodMatch.id) || finalCode,
                productName: finalProd + (finalSize && finalSize !== '-' ? ' (' + finalSize + ')' : ''),
                qtyDeducted: cartons > 0 ? (cartons + ' MC') : (finalKg + ' kg')
              });
              invAdded++;
              addedOutbounds++;
            });
          });

          if (invAdded > 0) {
            syncedInvoices++;
            existingDocNos[invKey] = true;
            log.unshift({
              invNumber: record.invNumber,
              buyer: record.custName || '',
              changes: logChanges,
              reverted: false,
              timestamp: nowIso
            });
          }
        });

        if (addedOutbounds > 0) {
          writeJson(STOCKPACK_STORAGE_KEY, sp);
          if (log.length > 100) log.length = 100;
          writeJson(DEDUCTION_LOG_KEY, log);
          MJMBridge.emit('STOCK_DEDUCTED', { invNumber: syncedInvoices + ' dokumen', count: addedOutbounds, reconcile: true }, 'reconcile');
        }

        return {
          ok: true,
          scanned: scanned,
          syncedInvoices: syncedInvoices,
          addedOutbounds: addedOutbounds,
          alreadySynced: alreadySynced
        };
      }
    },

    getState: function () {
      return readJson(SYNC_KEY, {
        lastSync: null,
        stockSummary: null,
        invoiceSummary: null
      });
    },

    patchState: function (partial) {
      const current = this.getState();
      const next = Object.assign({}, current, partial, {
        lastSync: new Date().toISOString()
      });
      writeJson(SYNC_KEY, next);
      return next;
    },

    getRecentEvents: function (limit) {
      const events = readJson(EVENTS_KEY, []);
      return events.slice(-(limit || 20)).reverse();
    },

    navigateTo: function (moduleName) {
      this.emit('NAVIGATE', { module: moduleName }, 'module');
    },

    ui: {
      spinSync: function () {
        document.querySelectorAll('.mjm-sync-icon').forEach(function (el) {
          el.classList.remove('mjm-spinning');
          void el.offsetWidth;
          el.classList.add('mjm-spinning');
        });
      }
    }
  };

  // Inject shared CSS for Sync spin animation
  (function injectSharedStyles() {
    if (typeof document === 'undefined' || document.getElementById('mjm-shared-ui-styles')) return;
    const style = document.createElement('style');
    style.id = 'mjm-shared-ui-styles';
    style.textContent = [
      '@keyframes mjmSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }',
      '.mjm-spinning { animation: mjmSpin 0.7s cubic-bezier(0.4, 0, 0.2, 1) 1; }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  })();

  // Clean up any leftover dark mode state
  try { localStorage.removeItem('mjm_theme_mode_v1'); } catch (e) {}
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.classList.remove('mjm-dark');
  }

  MJMBridge.on(function (msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'STOCK_DEDUCTED' || msg.type === 'STOCK_RESTORED' || msg.type === 'CATALOG_SYNCED' || msg.type === 'INVOICE_DELETE_REQUESTED') {
      MJMBridge.ui.spinSync();
    }
  });

  global.MJMBridge = MJMBridge;
})(window);
