        const STORAGE_KEYS = {
            REKAP: 'mjm_invoice_rekap_v1',
            BUYERS: 'mjm_invoice_buyers_v1',
            PRODUCTS: 'mjm_invoice_products_v1',
            COUNTER: 'mjm_invoice_counter_v1',
            BANK: 'mjm_bank_settings_v1',
            LOGO: 'mjm_company_logo_v1',
            TTD_ASLI: 'mjm_ttd_asli_v1',
            TTD_SIZE: 'mjm_ttd_size_v1',
            DRAFT: 'mjm_invoice_draft_v1'
        };

        const CHECKLIST_IDS = [
            'toggle-discount',
            'toggle-freight',
            'toggle-ppn',
            'toggle-adjustment',
            'toggle-dp',
            'toggle-duedate',
            'toggle-po',
            'toggle-shipping',
            'toggle-mcnet',
            'toggle-netweight',
            'toggle-qty',
            'toggle-unit',
            'toggle-container-lampiran'
        ];

        const DEFAULT_CHECKLIST_STATE = {
            'toggle-discount': false,
            'toggle-freight': false,
            'toggle-ppn': false,
            'toggle-adjustment': false,
            'toggle-dp': false,
            'toggle-duedate': true,
            'toggle-po': true,
            'toggle-shipping': true,
            'toggle-mcnet': true,
            'toggle-netweight': true,
            'toggle-qty': true,
            'toggle-unit': true,
            'toggle-container-lampiran': false
        };

        let invoiceItems = [
            {
                id: 1,
                name: '',
                variants: [
                    { id: 101, spec: '', qty: 0, unit: 'Box', mcNet: 10, grossWeight: 0, price: 0 }
                ]
            }
        ];

        function normalizeInvoiceItems(items) {
            if (!Array.isArray(items) || items.length === 0) {
                return [
                    {
                        id: Date.now(),
                        name: '',
                        variants: [
                            { id: Date.now() + 1, spec: '', qty: 0, unit: 'Box', mcNet: 10, grossWeight: 0, price: 0 }
                        ]
                    }
                ];
            }

            return items.map((entry, pIdx) => {
                if (entry && Array.isArray(entry.variants)) {
                    const normalizedVariants = entry.variants.length > 0
                        ? entry.variants.map((v, vIdx) => ({
                            id: v?.id || `${Date.now()}-${pIdx}-${vIdx}`,
                            spec: v?.spec || '',
                            qty: Number(v?.qty) || 0,
                            unit: v?.unit || 'Box',
                            mcNet: v?.mcNet !== undefined ? (Number(v.mcNet) || 0) : 10,
                            manualNetWeight: v?.manualNetWeight !== undefined && v?.manualNetWeight !== null
                                ? (Number(v.manualNetWeight) || 0)
                                : undefined,
                            manualNetWeightEdited: Boolean(v?.manualNetWeightEdited && (Number(v?.manualNetWeight) || 0) > 0),
                            grossWeight: Number(v?.grossWeight) || 0,
                            price: Number(v?.price) || 0
                        }))
                        : [{ id: `${Date.now()}-${pIdx}-0`, spec: '', qty: 0, unit: 'Box', mcNet: 10, grossWeight: 0, price: 0 }];

                    return {
                        id: entry?.id || `prod-${Date.now()}-${pIdx}`,
                        name: entry?.name || '',
                        variants: normalizedVariants
                    };
                }

                return {
                    id: entry?.id || `prod-${Date.now()}-${pIdx}`,
                    name: entry?.name || entry?.description || '',
                    variants: [
                        {
                            id: `${Date.now()}-${pIdx}-legacy`,
                            spec: entry?.spec || '',
                            qty: Number(entry?.qty) || 0,
                            unit: entry?.unit || 'Box',
                            mcNet: entry?.mcNet !== undefined ? (Number(entry.mcNet) || 0) : 10,
                            manualNetWeight: entry?.manualNetWeight !== undefined && entry?.manualNetWeight !== null
                                ? (Number(entry.manualNetWeight) || 0)
                                : undefined,
                            manualNetWeightEdited: Boolean(entry?.manualNetWeightEdited && (Number(entry?.manualNetWeight) || 0) > 0),
                            grossWeight: Number(entry?.grossWeight) || 0,
                            price: Number(entry?.price) || 0
                        }
                    ]
                };
            });
        }

        function toggleChecklistDrawer(forceState) {
            const panel = document.getElementById('checklist-drawer-panel');
            const btn = document.getElementById('btn-toggle-checklist-panel');
            const chevron = document.getElementById('checklist-chevron-icon');
            if (!panel) return;

            const shouldOpen = typeof forceState === 'boolean'
                ? forceState
                : panel.classList.contains('hidden');

            panel.classList.toggle('hidden', !shouldOpen);
            if (btn) btn.setAttribute('aria-expanded', String(shouldOpen));
            if (chevron) chevron.classList.toggle('rotate-180', shouldOpen);
        }

        function updateActiveChecklistCount() {
            const badge = document.getElementById('active-checklist-count');
            if (!badge) return;
            const activeCount = CHECKLIST_IDS.reduce((count, id) => {
                const el = document.getElementById(id);
                return count + (el && el.checked ? 1 : 0);
            }, 0);
            badge.textContent = String(activeCount);
        }

        function onChecklistOptionChange() {
            updateActiveChecklistCount();
            if (document.getElementById('toggle-container-lampiran')?.checked) {
                ensureContainerLampiranVisibleAndSynced();
            }
        }

        // Logo Perusahaan Handlers
        function loadCompanyLogo() {
            const img = document.getElementById('company-logo-img');
            const fallback = document.getElementById('fallback-logo-svg');
            const resetBtn = document.getElementById('btn-reset-logo');
            try {
                const savedLogo = localStorage.getItem(STORAGE_KEYS.LOGO);
                if (savedLogo && img) {
                    img.src = savedLogo;
                    img.classList.remove('hidden');
                    fallback?.classList.add('hidden');
                    fallback?.classList.remove('flex');
                    if (resetBtn) {
                        resetBtn.classList.remove('hidden');
                        resetBtn.classList.add('flex');
                    }
                }
            } catch (e) {
                console.warn('Gagal memuat logo dari penyimpanan:', e);
            }
        }

        function handleLogoUpload(event) {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                const dataUrl = e.target.result;
                const img = document.getElementById('company-logo-img');
                const fallback = document.getElementById('fallback-logo-svg');
                const resetBtn = document.getElementById('btn-reset-logo');
                if (img) {
                    img.src = dataUrl;
                    img.classList.remove('hidden');
                }
                fallback?.classList.add('hidden');
                fallback?.classList.remove('flex');
                if (resetBtn) {
                    resetBtn.classList.remove('hidden');
                    resetBtn.classList.add('flex');
                }
                try {
                    localStorage.setItem(STORAGE_KEYS.LOGO, dataUrl);
                    showToast('Logo perusahaan berhasil diperbarui!', 'success');
                } catch (err) {
                    showToast('Logo diperbarui untuk sesi ini.', 'info');
                }
            };
            reader.readAsDataURL(file);
            event.target.value = '';
        }

        function handleLogoMissing() {
            const img = document.getElementById('company-logo-img');
            const fallback = document.getElementById('fallback-logo-svg');
            if (img) img.classList.add('hidden');
            if (fallback) {
                fallback.classList.remove('hidden');
                fallback.classList.add('flex');
            }
        }

        function resetCompanyLogo() {
            try {
                localStorage.removeItem(STORAGE_KEYS.LOGO);
            } catch (e) {}
            const img = document.getElementById('company-logo-img');
            const fallback = document.getElementById('fallback-logo-svg');
            const resetBtn = document.getElementById('btn-reset-logo');
            if (resetBtn) {
                resetBtn.classList.add('hidden');
                resetBtn.classList.remove('flex');
            }
            if (img) {
                img.classList.remove('hidden');
                img.src = 'https://marindojayamaros.com/LOGO%20MARINDO.png';
            }
            fallback?.classList.add('hidden');
            fallback?.classList.remove('flex');
            showToast('Logo dikembalikan ke default.', 'info');
        }

        // Tanda Tangan & Stempel Handlers
        function loadTtdAsli() {
            try {
                const savedTtd = localStorage.getItem(STORAGE_KEYS.TTD_ASLI);
                if (savedTtd) {
                    applyTtdAsli(savedTtd);
                }
            } catch (e) {
                console.warn('Gagal memuat gambar TTD:', e);
            }
        }

        function handleTtdMissing() {
            const img = document.getElementById('ttd-asli-img');
            const fallbackBtn = document.getElementById('ttd-fallback-btn');
            if (img) img.classList.add('hidden');
            if (fallbackBtn) {
                fallbackBtn.classList.remove('hidden');
                fallbackBtn.classList.add('flex');
            }
        }

        function loadTtdSize() {
            try {
                const savedSize = parseInt(localStorage.getItem(STORAGE_KEYS.TTD_SIZE) || '96', 10);
                if (!isNaN(savedSize) && savedSize >= 60 && savedSize <= 180) {
                    setTtdSize(savedSize, false);
                }
            } catch (e) {}
        }

        function setTtdSize(sizePx, persist = true) {
            const val = Math.min(180, Math.max(60, parseInt(sizePx, 10) || 96));
            const img = document.getElementById('ttd-asli-img');
            const container = document.getElementById('ttd-container');
            const slider = document.getElementById('ttd-size-slider');
            const label = document.getElementById('ttd-size-label');
            if (img) {
                img.style.height = val + 'px';
                img.style.maxHeight = 'none';
                img.style.position = 'absolute';
                img.style.top = '50%';
                img.style.left = '50%';
                img.style.transform = 'translate(-50%, -50%)';
            }
            if (container) {
                container.style.height = '78px';
                container.style.minHeight = '78px';
                container.style.maxHeight = '78px';
            }
            if (slider) slider.value = String(val);
            if (label) label.textContent = val + 'px';
            if (persist) {
                try {
                    localStorage.setItem(STORAGE_KEYS.TTD_SIZE, String(val));
                } catch (e) {}
            }
        }

        function adjustTtdSize(delta) {
            const slider = document.getElementById('ttd-size-slider');
            const current = parseInt(slider?.value || '96', 10);
            setTtdSize(current + delta, true);
        }

        function resetTtdSize() {
            setTtdSize(96, true);
        }

        // Draft Auto-Save Handlers
        function setDraftStatusText(text) {
            const el = document.getElementById('draft-status-text');
            if (el) el.textContent = text;
        }

        function saveDraftState() {
            try {
                const draft = {
                    docMode: getCurrentDocMode(),
                    invNumber: document.getElementById('inv-number')?.value || '',
                    currency: getCurrentCurrency(),
                    invDate: document.getElementById('inv-date')?.value || '',
                    invDueDate: document.getElementById('inv-due-date')?.value || '',
                    invPo: document.getElementById('inv-po')?.value || '',
                    status: document.getElementById('inv-status')?.value || 'Belum Lunas',
                    custName: document.getElementById('cust-name')?.value || '',
                    custAddress: document.getElementById('cust-address')?.value || '',
                    custContact: document.getElementById('cust-contact')?.value || '',
                    shipDestination: document.getElementById('ship-destination')?.value || '',
                    shipVoyage: document.getElementById('ship-voyage')?.value || '',
                    shipMethod: document.getElementById('ship-method')?.value || '',
                    shipNotes: document.getElementById('ship-notes')?.value || '',
                    discount: document.getElementById('input-discount')?.value || '0',
                    adjustment: document.getElementById('input-adjustment')?.value || '0',
                    adjustmentNote: document.getElementById('input-adjustment-note')?.value || 'Pengurangan karena kesalahan',
                    freight: document.getElementById('input-freight')?.value || '0',
                    dp: document.getElementById('input-dp')?.value || '0',
                    checklist: {
                        'toggle-discount': Boolean(document.getElementById('toggle-discount')?.checked),
                        'toggle-freight': Boolean(document.getElementById('toggle-freight')?.checked),
                        'toggle-ppn': Boolean(document.getElementById('toggle-ppn')?.checked),
                        'toggle-adjustment': Boolean(document.getElementById('toggle-adjustment')?.checked),
                        'toggle-dp': Boolean(document.getElementById('toggle-dp')?.checked),
                        'toggle-duedate': Boolean(document.getElementById('toggle-duedate')?.checked),
                        'toggle-po': Boolean(document.getElementById('toggle-po')?.checked),
                    'toggle-shipping': Boolean(document.getElementById('toggle-shipping')?.checked),
                        'toggle-mcnet': Boolean(document.getElementById('toggle-mcnet')?.checked),
                        'toggle-netweight': Boolean(document.getElementById('toggle-netweight')?.checked),
                        'toggle-qty': Boolean(document.getElementById('toggle-qty')?.checked),
                        'toggle-unit': Boolean(document.getElementById('toggle-unit')?.checked),
                        'toggle-container-lampiran': Boolean(document.getElementById('toggle-container-lampiran')?.checked)
                    },
                    items: invoiceItems,
                    totalUnit: document.getElementById('table-total-unit')?.value || 'Box',
                    containerStowageRows,
                    lampiranNotes: document.getElementById('lampiran-notes')?.value || '',
                    lampiranAutoSync: document.getElementById('toggle-lampiran-autosync')?.checked !== false,
                    footerNotes: document.getElementById('inv-footer-notes')?.value || '',
                signName: document.getElementById('sign-name')?.value || 'H. HERMAN R',
                signTitle: document.getElementById('sign-title')?.value || 'Direktur',
                docMode: document.getElementById('doc-mode-select')?.value || 'INVOICE',
                signedAt: new Date().toISOString(),
                    receiptPurpose: document.getElementById('receipt-purpose')?.value || '',
                    receiptMethod: document.getElementById('receipt-method')?.value || ''
                };
                localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
                const now = new Date();
                const hh = String(now.getHours()).padStart(2, '0');
                const mm = String(now.getMinutes()).padStart(2, '0');
                setDraftStatusText(`Draft tersimpan (${hh}:${mm})`);
            } catch (e) {
                console.warn('Gagal menyimpan draft:', e);
            }
        }

        function loadDraftState() {
            try {
                const raw = localStorage.getItem(STORAGE_KEYS.DRAFT);
                if (!raw) return false;
                const draft = JSON.parse(raw);
                if (!draft || typeof draft !== 'object') return false;

                if (draft.invNumber && document.getElementById('inv-number')) document.getElementById('inv-number').value = draft.invNumber;
                if (draft.currency && document.getElementById('inv-currency')) {
                    document.getElementById('inv-currency').value = draft.currency;
                    document.querySelectorAll('.currency-prefix').forEach(el => {
                        el.textContent = draft.currency === 'USD' ? '$' : 'Rp';
                    });
                }
                if (draft.invDate && document.getElementById('inv-date')) document.getElementById('inv-date').value = draft.invDate;
                if (draft.invDueDate && document.getElementById('inv-due-date')) document.getElementById('inv-due-date').value = draft.invDueDate;
                updateSignatureDateText();
                updateDueDateDisplayText();

                if (draft.invPo !== undefined && document.getElementById('inv-po')) document.getElementById('inv-po').value = draft.invPo;
                if (draft.status && document.getElementById('inv-status')) document.getElementById('inv-status').value = draft.status;
                if (draft.custName !== undefined && document.getElementById('cust-name')) document.getElementById('cust-name').value = draft.custName;
                if (draft.custAddress !== undefined && document.getElementById('cust-address')) document.getElementById('cust-address').value = draft.custAddress;
                if (draft.custContact !== undefined && document.getElementById('cust-contact')) document.getElementById('cust-contact').value = draft.custContact;
                if (draft.shipDestination !== undefined && document.getElementById('ship-destination')) document.getElementById('ship-destination').value = draft.shipDestination;
                if (draft.shipVoyage !== undefined && document.getElementById('ship-voyage')) document.getElementById('ship-voyage').value = draft.shipVoyage;
                if (draft.shipMethod !== undefined && document.getElementById('ship-method')) document.getElementById('ship-method').value = draft.shipMethod;
                if (draft.shipNotes !== undefined && document.getElementById('ship-notes')) {
                    document.getElementById('ship-notes').value = draft.shipNotes;
                    syncContainerNoFromInvoice(draft.shipNotes);
                }

                if (draft.discount !== undefined && document.getElementById('input-discount')) {
                    document.getElementById('input-discount').value = draft.discount;
                    resizeNumericInput(document.getElementById('input-discount'));
                }
                if (draft.adjustment !== undefined && document.getElementById('input-adjustment')) {
                    document.getElementById('input-adjustment').value = draft.adjustment;
                    resizeNumericInput(document.getElementById('input-adjustment'));
                }
                if (draft.adjustmentNote !== undefined && document.getElementById('input-adjustment-note')) {
                    const noteEl = document.getElementById('input-adjustment-note');
                    noteEl.value = draft.adjustmentNote;
                    autoResizeAdjustmentNote(noteEl);
                }
                if (draft.freight !== undefined && document.getElementById('input-freight')) {
                    document.getElementById('input-freight').value = draft.freight;
                    resizeNumericInput(document.getElementById('input-freight'));
                }
                if (draft.dp !== undefined && document.getElementById('input-dp')) {
                    document.getElementById('input-dp').value = draft.dp;
                    resizeNumericInput(document.getElementById('input-dp'));
                }

                if (draft.checklist && typeof draft.checklist === 'object') {
                    Object.entries(draft.checklist).forEach(([id, val]) => {
                        const el = document.getElementById(id);
                        if (el) el.checked = Boolean(val);
                    });
                    toggleDueDateRow();
                    togglePoRow();
                toggleShippingSection();
                }

                if (Array.isArray(draft.items) && draft.items.length > 0) {
                    invoiceItems = normalizeInvoiceItems(draft.items);
                }
                if (draft.totalUnit && document.getElementById('table-total-unit')) {
                    document.getElementById('table-total-unit').value = draft.totalUnit;
                }
                if (Array.isArray(draft.containerStowageRows) && draft.containerStowageRows.length > 0) {
                    containerStowageRows = draft.containerStowageRows;
                }
                if (draft.lampiranNotes !== undefined && document.getElementById('lampiran-notes')) {
                    document.getElementById('lampiran-notes').value = draft.lampiranNotes;
                }
                if (draft.lampiranAutoSync !== undefined && document.getElementById('toggle-lampiran-autosync')) {
                    document.getElementById('toggle-lampiran-autosync').checked = Boolean(draft.lampiranAutoSync);
                    handleLampiranAutoSyncToggle(Boolean(draft.lampiranAutoSync), false);
                }
                if (draft.footerNotes && document.getElementById('inv-footer-notes')) {
                    document.getElementById('inv-footer-notes').value = draft.footerNotes;
                }
                if (draft.receiptPurpose && document.getElementById('receipt-purpose')) {
                    document.getElementById('receipt-purpose').value = draft.receiptPurpose;
                }
                if (draft.receiptMethod && document.getElementById('receipt-method')) {
                    document.getElementById('receipt-method').value = draft.receiptMethod;
                }

                toggleContainerLampiran();
                if (draft.docMode && document.getElementById('doc-mode-select')) {
                    document.getElementById('doc-mode-select').value = draft.docMode;
                    changeDocumentMode();
                }
                return true;
            } catch (e) {
                console.warn('Gagal memulihkan draft:', e);
                return false;
            }
        }

        function clearDraftState() {
            try {
                localStorage.removeItem(STORAGE_KEYS.DRAFT);
            } catch (e) {}
        }

        function autoResizeTextarea(el) {
            if (!el) return;
            if (el.closest('#invoice-items-table')) {
                el.style.height = 'auto';
                el.style.height = Math.max(28, el.scrollHeight) + 'px';
                return;
            }
            el.style.height = 'auto';
            const measured = el.scrollHeight;
            if (measured > 0) {
                el.style.height = measured + 'px';
            } else {
                const lineCount = Math.max(2, String(el.value || '').split('\n').length, Math.ceil(String(el.value || '').length / 55));
                el.style.height = (lineCount * 18) + 'px';
            }
        }

        function togglePoRow() {
            const showPo = document.getElementById('toggle-po')?.checked;
            const rowPo = document.getElementById('row-po-number');
            if (rowPo) {
                rowPo.style.display = showPo ? '' : 'none';
            }
        }

        function toggleShippingSection() {
            const cb = document.getElementById('toggle-shipping');
            const showShipping = cb ? cb.checked : true;
            const card = document.getElementById('card-shipping-details');
            if (card) {
                card.classList.toggle('hidden', !showShipping);
                card.style.display = showShipping ? '' : 'none';
            }
        }

        function toggleDueDateRow() {
            const showDue = document.getElementById('toggle-duedate')?.checked;
            const rowDue = document.getElementById('row-due-date');
            if (rowDue) {
                rowDue.style.display = showDue ? '' : 'none';
            }
        }

        function initDates() {
            const now = new Date();
            const yyyy = now.getFullYear();
            const mm = String(now.getMonth() + 1).padStart(2, '0');
            const dd = String(now.getDate()).padStart(2, '0');
            const todayStr = `${yyyy}-${mm}-${dd}`;

            const invDateEl = document.getElementById('inv-date');
            if (invDateEl && !invDateEl.value) {
                invDateEl.value = todayStr;
            }

            const dueDateObj = new Date(now);
            dueDateObj.setDate(dueDateObj.getDate() + 14);
            const dYyyy = dueDateObj.getFullYear();
            const dMm = String(dueDateObj.getMonth() + 1).padStart(2, '0');
            const dDd = String(dueDateObj.getDate()).padStart(2, '0');

            const invDueEl = document.getElementById('inv-due-date');
            if (invDueEl && !invDueEl.value) {
                invDueEl.value = `${dYyyy}-${dMm}-${dDd}`;
            }

            updateSignatureDateText();
            updateDueDateDisplayText();
            toggleDueDateRow();
            togglePoRow();
            toggleShippingSection();
        }

        function toggleMcNetColumns() {
            const mcNetEl = document.getElementById('toggle-mcnet');
            const showNet = mcNetEl ? mcNetEl.checked : true;
            document.querySelectorAll('.col-net').forEach(el => {
                el.style.display = showNet ? '' : 'none';
            });
            if (!showNet) {
                invoiceItems.forEach(product => {
                    (product.variants || []).forEach(variant => {
                        if (!variant.manualNetWeightEdited) {
                            const qtyVal = Number(variant.qty) || 0;
                            if (qtyVal > 0) {
                                if (variant.unit === 'Ton') {
                                    variant.manualNetWeight = qtyVal * 1000;
                                } else if (variant.unit === 'Kg' || variant.unit === 'Ekor') {
                                    variant.manualNetWeight = qtyVal;
                                } else {
                                    variant.manualNetWeight = qtyVal * (Number(variant.mcNet) || 0);
                                }
                            } else {
                                variant.manualNetWeight = undefined;
                            }
                        }
                    });
                });
            }
            renderItemsTable();
            recalculateAll();
        }

        function toggleNetWeightColumns() {
            const netWeightEl = document.getElementById('toggle-netweight');
            const showNetWeight = netWeightEl ? netWeightEl.checked : true;
            document.querySelectorAll('.col-netweight').forEach(el => {
                el.style.display = showNetWeight ? '' : 'none';
            });
            const netFooter = document.getElementById('table-total-netweight');
            if (netFooter) netFooter.style.display = showNetWeight ? '' : 'none';
            renderItemsTable();
            recalculateAll();
        }

        function toggleQtyColumns() {
            const qtyEl = document.getElementById('toggle-qty');
            const showQty = qtyEl ? qtyEl.checked : true;
            document.querySelectorAll('#invoice-items-table .col-qty').forEach(el => {
                el.style.display = showQty ? '' : 'none';
                el.classList.toggle('hidden', !showQty);
            });
            const qtyFooter = document.getElementById('table-total-qty');
            if (qtyFooter) {
                qtyFooter.style.display = showQty ? '' : 'none';
                qtyFooter.classList.toggle('hidden', !showQty);
            }
            renderItemsTable();
            recalculateAll();
        }

        function toggleUnitColumns() {
            const unitEl = document.getElementById('toggle-unit');
            const showUnit = unitEl ? unitEl.checked : true;
            document.querySelectorAll('.col-unit').forEach(el => {
                el.style.display = showUnit ? '' : 'none';
            });
            const unitFooter = document.getElementById('table-total-unit-cell');
            if (unitFooter) unitFooter.style.display = showUnit ? '' : 'none';
            renderItemsTable();
            recalculateAll();
        }

        function resizeTableInput(el, minCh = 4) {
            if (!el) return;
            const valStr = String(el.value || el.placeholder || '');
            const len = Math.max(minCh, valStr.length + 2);
            el.style.width = len + 'ch';
        }

        function formatWeightNumber(num) {
            const val = Number(num) || 0;
            const rounded = Math.round(val * 10) / 10;
            const clean = (Object.is(rounded, -0) || Math.abs(rounded) < 0.05) ? 0 : rounded;
            return clean.toLocaleString('id-ID', {
                useGrouping: true,
                minimumFractionDigits: 0,
                maximumFractionDigits: 1
            });
        }

        // Evaluator rumus ala Excel (aman tanpa eval): mendukung =7+7+8+9+4, +, -, *, /, (, ), koma desimal
        function evalMathFormula(raw) {
            if (typeof raw !== 'string') return null;
            let s = raw.trim();
            if (!s) return null;
            const hasLeadingEq = s.startsWith('=');
            if (hasLeadingEq) s = s.slice(1).trim();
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

        function handleFormulaVariantInput(el, pIdx, vIdx, field) {
            if (!el) return;
            const raw = String(el.value || '');
            // Jangan hapus teks rumus saat user masih mengetik (=7+7+...)
            if (raw.trim().startsWith('=') || /[+\-*/×÷()]/.test(raw.trim().replace(/^-/, ''))) {
                resizeTableInput(el, field === 'manualNetWeight' || field === 'grossWeight' ? 5 : 4);
                return;
            }
            resizeTableInput(el, field === 'manualNetWeight' || field === 'grossWeight' ? 5 : 4);
            updateVariant(pIdx, vIdx, field, raw);
        }

        function commitFormulaVariantInput(el, pIdx, vIdx, field) {
            if (!el) return;
            const val = evalMathFormula(el.value);
            if (val !== null) {
                el.value = String(val);
                resizeTableInput(el, field === 'manualNetWeight' || field === 'grossWeight' ? 5 : 4);
                updateVariant(pIdx, vIdx, field, String(val));
            }
        }

        function handleFormulaKeydown(ev, pIdx, vIdx, field) {
            if (ev.key === 'Enter') {
                ev.preventDefault();
                commitFormulaVariantInput(ev.target, pIdx, vIdx, field);
                ev.target.blur();
            }
        }

        function calculateVariantEffectiveWeight(variant) {
            const qty = Number(variant.qty) || 0;
            const showNetWeight = document.getElementById('toggle-netweight') ? document.getElementById('toggle-netweight').checked : true;
            if (!showNetWeight) {
                return qty;
            }
            const showNet = document.getElementById('toggle-mcnet') ? document.getElementById('toggle-mcnet').checked : true;
            const manualVal = Number(variant.manualNetWeight) || 0;
            if (variant.manualNetWeightEdited && manualVal > 0) {
                return manualVal;
            }
            if (variant.unit === 'Ekor' || variant.unit === 'Kg') {
                return qty;
            }
            if (variant.unit === 'Ton') {
                return qty * 1000;
            }
            const net = Number(variant.mcNet) || 0;
            return qty * net;
        }

        function calculateVariantRowTotal(variant) {
            const price = Number(variant.price) || 0;
            const qty = Number(variant.qty) || 0;
            const showNetWeight = document.getElementById('toggle-netweight') ? document.getElementById('toggle-netweight').checked : true;
            if (variant.unit === 'Ekor' || variant.unit === 'Ton' || !showNetWeight) {
                return qty * price;
            }
            return calculateVariantEffectiveWeight(variant) * price;
        }

        function handleDateChange() {
            updateSignatureDateText();
            const currentInv = document.getElementById('inv-number').value.trim();
            const match = currentInv.match(/^(INV\.\d+)-(\d{6})$/i);
            const dateVal = document.getElementById('inv-date').value;
            if (match && dateVal) {
                const [year, month, day] = dateVal.split('-');
                const ddmmyy = `${day}${month}${year.slice(-2)}`;
                document.getElementById('inv-number').value = `${match[1].toUpperCase()}-${ddmmyy}`;
            }
            if (dateVal) {
                const baseDate = new Date(dateVal);
                baseDate.setDate(baseDate.getDate() + 14);
                const dYyyy = baseDate.getFullYear();
                const dMm = String(baseDate.getMonth() + 1).padStart(2, '0');
                const dDd = String(baseDate.getDate()).padStart(2, '0');
                const dueEl = document.getElementById('inv-due-date');
                if (dueEl) dueEl.value = `${dYyyy}-${dMm}-${dDd}`;
                updateDueDateDisplayText();
            }
            syncContainerLampiranMeta();
        }

        function formatIndonesianLongDate(dateVal) {
            if (!dateVal) return '';
            const isEn = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');
            const bulanList = isEn
                ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
                : ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            const [year, month, day] = dateVal.split('-');
            if (!year || !month || !day) return dateVal;
            return `${day} ${bulanList[parseInt(month, 10) - 1]} ${year}`;
        }

        function updateSignatureDateText() {
            const dateVal = document.getElementById('inv-date')?.value;
            if (!dateVal) return;
            const formatted = formatIndonesianLongDate(dateVal);
            const signDateEl = document.getElementById('sign-date-text');
            if (signDateEl) signDateEl.textContent = formatted;
            const invDisplayEl = document.getElementById('inv-date-display');
            if (invDisplayEl) invDisplayEl.value = formatted;
        }

        function updateDueDateDisplayText() {
            const dueVal = document.getElementById('inv-due-date')?.value;
            const dueDisplayEl = document.getElementById('inv-due-date-display');
            if (dueDisplayEl) {
                dueDisplayEl.value = formatIndonesianLongDate(dueVal);
            }
        }

        function getNextCounter() {
            if (window.CloudBridge) {
                const c = window.CloudBridge.getCounter();
                if (c && c >= 1) return c;
            }
            return 1;
        }

        function incrementCounter() {
            const next = getNextCounter() + 1;
            if (window.CloudBridge) {
                window.CloudBridge.setCounter(next).catch(e => console.warn('Gagal update counter:', e));
            }
            return next;
        }

        function generateAutoInvoiceNumber() {
            const dateVal = document.getElementById('inv-date')?.value || new Date().toISOString().slice(0, 10);
            const [year, month, day] = dateVal.split('-');
            const ddmmyy = `${day}${month}${year.slice(-2)}`;
            const counter = getNextCounter();
            const paddedNum = String(counter).padStart(3, '0');
            const invNumEl = document.getElementById('inv-number');
            if (invNumEl) invNumEl.value = `INV.${paddedNum}-${ddmmyy}`;
        }

        
        let invoiceLang = localStorage.getItem('mjm_landing_lang') === 'en' ? 'en' : 'id';
        const INV_I18N = {
            id: {
                auth_sub: 'Portal Administrasi Terpadu',
                auth_target_lbl: 'Tujuan Sistem Setelah Masuk',
                auth_back_home: 'Kembali ke Halaman Profil Perusahaan',
                auth_tab_login: 'Masuk (Login)',
                auth_tab_signup: 'Daftar Akun (Sign Up)',
                auth_target_inv: 'Sistem Invoice',
                auth_target_stf: 'Sistem Stuffing',
                auth_target_abs: 'Sistem Absensi',
                nav_absensi: 'Sistem Absensi',
                auth_name_lbl: 'Nama Lengkap / Jabatan Staf',
                auth_name_ph: 'Mis: Admin Keuangan / Siti',
                auth_email_lbl: 'Alamat Email',
                auth_email_ph: 'nama@perusahaan.com',
                auth_pass_lbl: 'Kata Sandi (Password)',
                auth_pass_ph: 'Minimal 6 karakter',
                auth_forgot: 'Lupa Password?',
                auth_confirm_lbl: 'Konfirmasi Kata Sandi',
                auth_confirm_ph: 'Ulangi kata sandi',
                auth_sec_lbl: 'Security Code Pendaftaran',
                auth_sec_ph: 'Masukkan Security Code perusahaan',
                auth_sec_help: 'Hanya staf yang memiliki Security Code resmi yang dapat mendaftarkan akun baru.',
                auth_footer_note: 'Akses sistem dilindungi autentikasi & sinkronisasi Cloud',
                nav_main: 'Utama',
                tab_editor: 'Dokumen',
                nav_doc_sj: 'Surat Jalan',
                nav_doc_kw: 'Kwitansi',
                tab_buyers: 'Database Buyer',
                tab_products: 'Master Produk',
                tab_rekap: 'Rekapitulasi',
                nav_portal: 'Portal Terintegrasi',
                nav_stuffing: 'Sistem Stuffing & Karantina',
                nav_home: 'Beranda Perusahaan',
                btn_logout: 'Keluar dari Sistem',
                cloud_active: 'Cloud Sync Aktif',
                btn_refresh: 'Refresh',
                btn_new: 'Baru',
                btn_preview: 'Pratinjau',
                btn_print: 'Cetak',
                btn_pdf: 'PDF',
                qr_signed_caption: 'Ditandatangani Secara Elektronik',
                auth_tab_login: 'Masuk (Login)',
                auth_tab_signup: 'Daftar Akun (Sign Up)',
                modal_confirm_title: 'Konfirmasi',
                modal_confirm_msg: 'Apakah Anda yakin ingin melanjutkan?',
                btn_cancel: 'Batal',
                cloud_pdf_loading: 'Memuat dokumen PDF dari cloud...',
                cloud_pdf_print: 'Cetak / Simpan PDF',
                overdue_title: 'Peringatan Jatuh Tempo:',
                overdue_msg: 'Terdapat invoice yang telah melewati tanggal jatuh tempo dan belum lunas.',
                overdue_btn: 'Lihat Daftar',
                logistics_select_ph: '-- Pilih Invoice Terbit / Rekap --',
                btn_reset_default: 'Reset Default',
                lbl_discount_short: 'Diskon / Potongan',
                lampiran_autosync_item: 'Auto-Sync Item',
                btn_back_editor: 'Kembali ke Buat Invoice',
                btn_cancel_edit: 'Batal Edit',
                buyer_lbl_name: 'Nama Perusahaan / Buyer',
                buyer_lbl_contact: 'Kontak PIC (No. HP / WA / Email)',
                buyer_list_title: 'Daftar Buyer Tersimpan',
                buyer_th_name: 'Nama Buyer & Alamat',
                buyer_th_contact: 'Kontak & Pengiriman',
                th_action: 'Aksi',
                buyer_empty_title: 'Belum Ada Data Buyer',
                buyer_empty_sub: 'Isi formulir di sebelah kiri untuk menambahkan pelanggan tetap ke database Anda.',
                prod_page_title: 'Katalog Master Produk Perikanan',
                prod_page_sub: 'Simpan daftar produk hasil laut (nama item, size/spesifikasi, berat net per box, dan harga standar) agar tinggal pilih saat membuat invoice.',
                prod_lbl_unit: 'Satuan (Unit)',
                prod_list_title: 'Daftar Produk Tersimpan',
                prod_th_name: 'Nama Produk & Size',
                prod_th_unit: 'Satuan / Net',
                prod_th_price: 'Harga Standar',
                prod_empty_title: 'Belum Ada Produk di Katalog',
                prod_empty_sub: 'Tambahkan komoditas perikanan yang sering dijual di formulir sebelah kiri untuk mempercepat pengisian invoice.',
                dash_subtitle: 'Ringkasan cepat invoice, buyer, dan katalog produk.',
                dash_btn_new: 'Buat Invoice',
                dash_kpi_total: 'Total Invoice',
                dash_kpi_total_sub: 'Data rekap',
                dash_kpi_unpaid: 'Belum Lunas / DP',
                dash_kpi_unpaid_sub: 'Perlu tindak lanjut',
                dash_manage_buyers: 'Kelola Buyer →',
                dash_manage_products: 'Kelola Produk →',
                dash_card_editor_title: 'Editor Invoice (F4)',
                dash_card_editor_sub: 'Buat, cetak, & verifikasi QR invoice',
                dash_card_buyers_sub: 'Kelola data pelanggan & kontak buyer',
                dash_card_products_sub: 'Kelola katalog produk & harga',
                dash_recent_title: 'Invoice Terbaru',
                dash_view_all: 'Lihat Semua',
                dash_th_customer: 'Customer',
                dash_th_date: 'Tanggal',
                dash_th_total: 'Total',
                rekap_page_title: 'Rekapitulasi Invoice',
                rekap_page_sub: 'Daftar seluruh invoice PT Marindo Jaya Maros yang tersimpan.',
                rekap_btn_backup: 'Backup Data',
                rekap_btn_restore: 'Restore Data',
                rekap_btn_csv: 'Export Excel (CSV)',
                rekap_btn_new: 'Buat Invoice Baru',
                rekap_stat_total: 'Total Invoice',
                rekap_stat_rev: 'Total Nilai Omzet',
                rekap_stat_paid: 'Sudah Lunas',
                rekap_stat_unpaid: 'Piutang / Belum Lunas',
                rekap_search_ph: 'Cari No. Invoice atau Nama Customer...',
                rekap_lbl_curr: 'Mata Uang:',
                rekap_opt_all_curr: 'Semua (IDR & USD)',
                rekap_lbl_status: 'Status:',
                rekap_opt_all_status: 'Semua Status',
                rekap_opt_overdue: 'Jatuh Tempo (Overdue)',
                rekap_opt_paid: 'Lunas',
                rekap_opt_dp: 'DP / Sebagian',
                rekap_opt_unpaid: 'Belum Lunas',
                rekap_lbl_month: 'Periode Bulan:',
                rekap_lbl_from: 'Dari:',
                rekap_lbl_to: 'Sampai:',
                rekap_btn_reset_period: 'Reset Periode',
                rekap_period_all: 'Menampilkan seluruh periode transaksi',
                rekap_th_inv: 'No. Invoice',
                rekap_th_date: 'Tanggal & Jatuh Tempo',
                rekap_th_cust: 'Customer / Buyer',
                rekap_th_item: 'Item Utama',
                rekap_th_curr: 'Mata Uang',
                rekap_th_total: 'Total Tagihan',
                rekap_th_status: 'Status',
                rekap_empty_title: 'Belum Ada Data Rekap Invoice',
                rekap_empty_sub: 'Klik tombol "Simpan" pada halaman pembuatan invoice untuk menyimpan riwayat transaksi ke dalam rekapitulasi.',
                btn_save: 'Simpan',
                chk_title: 'Pilih Komponen & Kolom Dokumen',
                chk_dp: 'Uang Muka / DP',
                chk_due: 'Jatuh Tempo',
                chk_net: 'Tampilkan Net',
                chk_netweight: 'Tampilkan Net Weight',
                chk_qty: 'Tampilkan Qty',
                chk_unit: 'Tampilkan Unit',
                chk_shipping: 'Pengiriman & Cold Chain',
                chk_container: 'Lampiran Kontainer',
                lamp_total_qty: 'Total Jumlah Muatan',
                buyer_add_title: 'Tambah Buyer Baru',
                buyer_addr_lbl: 'Alamat Lengkap Perusahaan / Penerima',
                buyer_save_btn: 'Simpan ke Database',
                buyer_th_name: 'Nama Buyer & Alamat',
                buyer_th_contact: 'Kontak & Pengiriman',
                prod_page_title: 'Katalog Master Produk Perikanan',
                prod_page_sub: 'Simpan daftar produk hasil laut (nama item, size/spesifikasi, berat net per box, dan harga standar) agar cepat dipilih saat membuat invoice.',
                prod_add_title: 'Tambah Master Produk',
                prod_name_lbl: 'Nama Produk (Description of Goods)',
                prod_curr_lbl: 'Mata Uang Harga',
                prod_price_lbl: 'Harga Standar',
                prod_save_btn: 'Simpan ke Katalog',
                prod_list_title: 'Daftar Produk Tersimpan',
                prod_th_name: 'Nama Produk & Size',
                prod_th_price: 'Harga Standar',
                prod_empty_title: 'Belum Ada Produk di Katalog',
                prod_empty_sub: 'Tambahkan komoditas perikanan yang sering dijual di formulir sebelah kiri untuk mempercepat pengisian invoice.',
                rek_page_title: 'Rekapitulasi Invoice',
                rek_kpi_total: 'Total Invoice',
                rek_kpi_omzet: 'Total Nilai Omzet',
                rek_kpi_paid: 'Sudah Lunas',
                rek_kpi_unpaid: 'Piutang / Belum Lunas',
                rek_th_date: 'Tanggal & Jatuh Tempo',
                rek_th_amount: 'Total Tagihan',
                rek_empty_sub: 'Klik tombol "Simpan" pada halaman pembuatan invoice untuk menyimpan riwayat transaksi ke dalam rekapitulasi.',
                footer_issued: 'Dokumen ini diterbitkan secara elektronik oleh PT Marindo Jaya Maros.',
                doc_date_lbl: 'Tanggal Invoice',
                doc_due_lbl: 'Jatuh Tempo',
                doc_po_lbl: 'No. PO / Ref',
                rcp_title: 'Bukti Tanda Terima Pembayaran (Official Receipt)',
                rcp_for: 'Untuk Pembayaran:',
                rcp_method: 'Metode Pembayaran:',
                rcp_amount: 'Jumlah Pembayaran',
                doc_words: 'Terbilang:',
                doc_bank: 'Nomor Rekening (IDR / USD / CNY)',
                doc_notes_title: 'Catatan & Syarat Pembayaran:',
                doc_dp: 'Uang Muka / DP',
                doc_grand_total: 'Total Tagihan',
                doc_balance: 'Sisa Tagihan (Balance Due)',
                lampiran_footer: 'Lampiran Susunan Kontainer — PT Marindo Jaya Maros',
                ctrl_doc: 'Dokumen:',
                ctrl_curr: 'Mata Uang:',
                ctrl_attach: 'Lampiran Kontainer',
                ctrl_status: 'Status:',
                buyers_title: 'Database Buyer / Customer',
                buyers_sub: 'Simpan data pelanggan tetap agar saat membuat invoice tinggal pilih otomatis tanpa mengetik ulang.',
                products_title: 'Master Produk & Komoditas',
                rekap_title: 'Rekapitulasi Transaksi Invoice',
                ship_sec_title: 'Detail Pengiriman & Cold Chain:',
                ship_logistik: 'Logistik',
                ship_dest_lbl: 'Tujuan Pengiriman (Destination)',
                ship_armada_lbl: 'Armada',
                ship_cont_lbl: 'No. Kontainer / No. Seal',
                cust_name_lbl: 'Nama Perusahaan / Buyer',
                cust_addr_lbl: 'Alamat Lengkap Perusahaan / Penerima',
                cust_contact_lbl: 'Kontak PIC / No. HP / Email',
                items_sec_title: 'Rincian Barang & Varian Ukuran (Size)',
                btn_add_prod: 'Tambah Produk Baru',
                btn_manage_prod: 'Kelola Master Produk',
                rcp_from: 'Telah Terima Dari:',
                rcp_nom: 'Nominal Diterima:',
                lbl_auto: 'Otomatis',
                bank_hdr: 'INFORMASI REKENING PEMBAYARAN',
                btn_save_def: 'Simpan Default',
                bank_intro: 'Mohon lakukan pembayaran penuh (Full Amount) melalui transfer bank ke rekening resmi berikut:',
                bank_name_lbl: 'Nama Bank',
                bank_acct_lbl: 'Atas Nama (Account Name)',
                do_driver: 'Supir / Ekspedisi,',
                do_plate: 'Nama & No. Plat Kendaraan',
                do_buyer: 'Diterima Oleh (Buyer),',
                do_stamp: 'Tanda Tangan & Stempel',
                sum_discount: 'Diskon / Potongan',
                lampiran_notes_lbl: 'Catatan Susunan / Stacking Kontainer:',
                opt_sj: 'SURAT JALAN',
                opt_kw: 'KWITANSI',
                opt_pi: 'PROFORMA INVOICE',
                opt_po: 'PURCHASE ORDER (PO)',
                opt_unpaid: 'Belum Lunas',
                opt_dp: 'DP / Sebagian',
                opt_paid: 'Lunas',
                opt_buyer_db: '-- Database Buyer --',
                opt_prod_cat: '-- Ambil dari Katalog Produk --',
                items_hint_pre: 'Gunakan tombol',
                items_hint_btn: '+ Tambah Size',
                items_hint_post: 'di kolom deskripsi untuk menambah ukuran pada produk yang sama',
                doc_po_ph: 'Opsional (Mis: PO-089)',
                cust_name_ph: 'Mis: CV. Bahari Nusantara',
                cust_addr_ph: 'Alamat lengkap perusahaan / penerima...',
                cust_contact_ph: 'No. HP / Telp / Email PIC...',
                ship_dest_ph: 'Mis: Pelabuhan Soekarno-Hatta / Bandara SHIAM',
                ship_voyage_ph: 'Mis: V.042E / KM. Tanto Bersinar',
                ship_method_ph: 'Armada (Thermo King / Reefer Container / Cargo)',
                ship_notes_ph: 'No. Kontainer / No. Seal',
                lampiran_badge: 'Lampiran Dokumen',
                lampiran_autosync_badge: 'Auto-Sync Aktif',
                lampiran_title: 'Susunan Barang dalam Kontainer',
                lampiran_subtitle: 'PT Marindo Jaya Maros — Rincian Susunan Tier, Size & Jumlah Muatan',
                lampiran_inv_lbl: 'No. Invoice:',
                lampiran_date_lbl: 'Tanggal:',
                lampiran_cont_lbl: 'No. Kontainer / Seal:',
                lampiran_dest_lbl: 'Tujuan / Armada:',
                lampiran_sum_lbl: 'Ringkasan:',
                lampiran_th_tier: 'Susunan / Tier',
                lampiran_th_prod: 'Nama Produk',
                lampiran_th_qty: 'Jumlah',
                lampiran_th_unit: 'Satuan',
                lampiran_th_act: 'Aksi',
                lampiran_total_lbl: 'Total Jumlah Muatan',
                lampiran_btn_add: 'Tambah Baris Susunan',
                lampiran_btn_sync: 'Sinkronkan dari Tabel Invoice',
                lampiran_btn_reset: 'Reset Susunan',
                lampiran_notes_ph: 'Catatan pengaturan tier, sirkulasi udara dingin (cold air circulation), atau penataan palet...'
            },
            en: {
                auth_sub: 'Integrated Administration Portal',
                auth_target_lbl: 'Target System After Sign In',
                auth_back_home: 'Back to Company Profile',
                auth_tab_login: 'Sign In (Login)',
                auth_tab_signup: 'Create Account (Sign Up)',
                auth_target_inv: 'Invoice System',
                auth_target_stf: 'Stuffing System',
                auth_target_abs: 'Attendance System',
                nav_absensi: 'Attendance System',
                auth_name_lbl: 'Full Name / Staff Role',
                auth_name_ph: 'e.g. Finance Admin / Siti',
                auth_email_lbl: 'Email Address',
                auth_email_ph: 'name@company.com',
                auth_pass_lbl: 'Password',
                auth_pass_ph: 'Minimum 6 characters',
                auth_forgot: 'Forgot Password?',
                auth_confirm_lbl: 'Confirm Password',
                auth_confirm_ph: 'Repeat password',
                auth_sec_lbl: 'Registration Security Code',
                auth_sec_ph: 'Enter company Security Code',
                auth_sec_help: 'Only staff with an official Security Code can register a new account.',
                auth_footer_note: 'System access is protected by authentication & Cloud sync',
                nav_main: 'Main Menu',
                tab_editor: 'Documents',
                nav_doc_sj: 'Delivery Order',
                nav_doc_kw: 'Receipt',
                tab_buyers: 'Buyer Database',
                tab_products: 'Product Master',
                tab_rekap: 'Recap & Reports',
                nav_portal: 'Integrated Portal',
                nav_stuffing: 'Stuffing & Quarantine System',
                nav_home: 'Company Home',
                btn_logout: 'Sign Out',
                cloud_active: 'Cloud Sync Active',
                btn_refresh: 'Refresh',
                btn_new: 'New',
                btn_preview: 'Preview',
                btn_print: 'Print',
                btn_pdf: 'PDF',
                qr_signed_caption: 'Electronically Signed',
                auth_tab_login: 'Sign In (Login)',
                auth_tab_signup: 'Create Account (Sign Up)',
                modal_confirm_title: 'Confirmation',
                modal_confirm_msg: 'Are you sure you want to continue?',
                btn_cancel: 'Cancel',
                cloud_pdf_loading: 'Loading PDF document from cloud...',
                cloud_pdf_print: 'Print / Save PDF',
                overdue_title: 'Overdue Alert:',
                overdue_msg: 'There are overdue invoices that remain unpaid.',
                overdue_btn: 'View List',
                logistics_select_ph: '-- Select Issued Invoice / Recap --',
                btn_reset_default: 'Reset Default',
                lbl_discount_short: 'Discount',
                lampiran_autosync_item: 'Auto-Sync Items',
                btn_back_editor: 'Back to Invoice Editor',
                btn_cancel_edit: 'Cancel Edit',
                buyer_lbl_name: 'Company / Buyer Name',
                buyer_lbl_contact: 'PIC Contact (Phone / WA / Email)',
                buyer_list_title: 'Saved Buyers List',
                buyer_th_name: 'Buyer Name & Address',
                buyer_th_contact: 'Contact & Destination',
                th_action: 'Action',
                buyer_empty_title: 'No Buyer Data Yet',
                buyer_empty_sub: 'Fill out the form on the left to add regular customers to your database.',
                prod_page_title: 'Seafood Master Product Catalog',
                prod_page_sub: 'Save seafood products (item name, size/spec, net weight per box, and standard price) for quick selection when creating invoices.',
                prod_lbl_unit: 'Unit',
                prod_list_title: 'Saved Products List',
                prod_th_name: 'Product Name & Size',
                prod_th_unit: 'Unit / Net',
                prod_th_price: 'Standard Price',
                prod_empty_title: 'No Products in Catalog Yet',
                prod_empty_sub: 'Add frequently sold seafood commodities using the form on the left to speed up invoice creation.',
                dash_subtitle: 'Quick summary of invoices, buyers, and product catalog.',
                dash_btn_new: 'Create Invoice',
                dash_kpi_total: 'Total Invoices',
                dash_kpi_total_sub: 'Saved recap data',
                dash_kpi_unpaid: 'Unpaid / DP',
                dash_kpi_unpaid_sub: 'Needs follow-up',
                dash_manage_buyers: 'Manage Buyers →',
                dash_manage_products: 'Manage Products →',
                dash_card_editor_title: 'Invoice Editor (F4)',
                dash_card_editor_sub: 'Create, print, & verify invoice QR',
                dash_card_buyers_sub: 'Manage customer data & contacts',
                dash_card_products_sub: 'Manage product catalog & pricing',
                dash_recent_title: 'Recent Invoices',
                dash_view_all: 'View All',
                dash_th_customer: 'Customer',
                dash_th_date: 'Date',
                dash_th_total: 'Total',
                rekap_page_title: 'Invoice Recapitulation',
                rekap_page_sub: 'List of all saved PT Marindo Jaya Maros invoices.',
                rekap_btn_backup: 'Backup Data',
                rekap_btn_restore: 'Restore Data',
                rekap_btn_csv: 'Export Excel (CSV)',
                rekap_btn_new: 'Create New Invoice',
                rekap_stat_total: 'Total Invoices',
                rekap_stat_rev: 'Total Revenue',
                rekap_stat_paid: 'Paid',
                rekap_stat_unpaid: 'Receivables / Unpaid',
                rekap_search_ph: 'Search Invoice No. or Customer Name...',
                rekap_lbl_curr: 'Currency:',
                rekap_opt_all_curr: 'All (IDR & USD)',
                rekap_lbl_status: 'Status:',
                rekap_opt_all_status: 'All Statuses',
                rekap_opt_overdue: 'Overdue',
                rekap_opt_paid: 'Paid',
                rekap_opt_dp: 'Partial / DP',
                rekap_opt_unpaid: 'Unpaid',
                rekap_lbl_month: 'Month Period:',
                rekap_lbl_from: 'From:',
                rekap_lbl_to: 'To:',
                rekap_btn_reset_period: 'Reset Period',
                rekap_period_all: 'Showing all transaction periods',
                rekap_th_inv: 'Invoice No.',
                rekap_th_date: 'Date & Due Date',
                rekap_th_cust: 'Customer / Buyer',
                rekap_th_item: 'Main Item',
                rekap_th_curr: 'Currency',
                rekap_th_total: 'Total Amount',
                rekap_th_status: 'Status',
                rekap_empty_title: 'No Invoice Recap Data Yet',
                rekap_empty_sub: 'Click the "Save" button on the invoice editor to save transaction history into recapitulation.',
                btn_save: 'Save',
                chk_title: 'Select Document Components & Columns',
                chk_dp: 'Down Payment / DP',
                chk_due: 'Due Date',
                chk_net: 'Show Net',
                chk_netweight: 'Show Net Weight',
                chk_qty: 'Show Qty',
                chk_unit: 'Show Unit',
                chk_shipping: 'Shipping & Cold Chain',
                chk_container: 'Container Attachment',
                lamp_total_qty: 'Total Loading Quantity',
                buyer_add_title: 'Add New Buyer',
                buyer_addr_lbl: 'Full Company / Consignee Address',
                buyer_save_btn: 'Save to Database',
                buyer_th_name: 'Buyer Name & Address',
                buyer_th_contact: 'Contact & Shipping',
                prod_page_title: 'Fishery Master Product Catalog',
                prod_page_sub: 'Save seafood product items (description, size/specification, net weight per box, and standard price) for fast invoice entry.',
                prod_add_title: 'Add Master Product',
                prod_name_lbl: 'Product Name (Description of Goods)',
                prod_curr_lbl: 'Price Currency',
                prod_price_lbl: 'Standard Price',
                prod_save_btn: 'Save to Catalog',
                prod_list_title: 'Saved Products List',
                prod_th_name: 'Product Name & Size',
                prod_th_price: 'Standard Price',
                prod_empty_title: 'No Products in Catalog Yet',
                prod_empty_sub: 'Add frequently sold seafood commodities on the left form to speed up invoice creation.',
                rek_page_title: 'Invoice Recapitulation',
                rek_kpi_total: 'Total Invoices',
                rek_kpi_omzet: 'Total Turnover',
                rek_kpi_paid: 'Paid',
                rek_kpi_unpaid: 'Receivable / Unpaid',
                rek_th_date: 'Date & Due Date',
                rek_th_amount: 'Grand Total',
                rek_empty_sub: 'Click the "Save" button on the invoice editor page to store transaction history in recapitulation.',
                footer_issued: 'This document is electronically issued by PT Marindo Jaya Maros.',
                doc_date_lbl: 'Invoice Date',
                doc_due_lbl: 'Due Date',
                doc_po_lbl: 'PO / Ref No.',
                rcp_title: 'Official Payment Receipt',
                rcp_for: 'Payment For:',
                rcp_method: 'Payment Method:',
                rcp_amount: 'Payment Amount',
                doc_words: 'In Words:',
                doc_bank: 'Bank Account Number (IDR / USD / CNY)',
                doc_notes_title: 'Notes & Payment Terms:',
                doc_dp: 'Down Payment / DP',
                doc_grand_total: 'Grand Total',
                doc_balance: 'Balance Due',
                lampiran_footer: 'Container Stowage Attachment — PT Marindo Jaya Maros',
                ctrl_doc: 'Document:',
                ctrl_curr: 'Currency:',
                ctrl_attach: 'Container Attachment',
                ctrl_status: 'Status:',
                buyers_title: 'Buyer / Customer Database',
                buyers_sub: 'Save regular customer records so you can auto-fill invoices without retyping.',
                products_title: 'Product & Commodity Master',
                rekap_title: 'Invoice Transaction Recap',
                ship_sec_title: 'Shipping & Cold Chain Details:',
                ship_logistik: 'Logistics',
                ship_dest_lbl: 'Destination',
                ship_armada_lbl: 'Fleet / Carrier',
                ship_cont_lbl: 'Container No. / Seal No.',
                cust_name_lbl: 'Company / Buyer Name',
                cust_addr_lbl: 'Full Company / Consignee Address',
                cust_contact_lbl: 'PIC Contact / Phone / Email',
                items_sec_title: 'Item Details & Size Variants',
                btn_add_prod: 'Add New Product',
                btn_manage_prod: 'Manage Product Master',
                rcp_from: 'Received From:',
                rcp_nom: 'Amount Received:',
                lbl_auto: 'Auto',
                bank_hdr: 'PAYMENT BANK ACCOUNT DETAILS',
                btn_save_def: 'Save Default',
                bank_intro: 'Please make full payment via bank transfer to the following official account:',
                bank_name_lbl: 'Bank Name',
                bank_acct_lbl: 'Account Name',
                do_driver: 'Driver / Carrier,',
                do_plate: 'Name & Vehicle Plate No.',
                do_buyer: 'Received By (Buyer),',
                do_stamp: 'Signature & Stamp',
                sum_discount: 'Discount',
                lampiran_notes_lbl: 'Container Stacking / Stowage Notes:',
                opt_sj: 'DELIVERY ORDER',
                opt_kw: 'OFFICIAL RECEIPT',
                opt_pi: 'PROFORMA INVOICE',
                opt_po: 'PURCHASE ORDER (PO)',
                opt_unpaid: 'Unpaid',
                opt_dp: 'DP / Partial',
                opt_paid: 'Paid',
                opt_buyer_db: '-- Buyer Database --',
                opt_prod_cat: '-- Select from Product Catalog --',
                items_hint_pre: 'Use the',
                items_hint_btn: '+ Add Size',
                items_hint_post: 'button in the description column to add sizes for the same product',
                doc_po_ph: 'Optional (e.g. PO-089)',
                cust_name_ph: 'e.g. CV. Bahari Nusantara',
                cust_addr_ph: 'Full company / consignee address...',
                cust_contact_ph: 'PIC Phone / Mobile / Email...',
                ship_dest_ph: 'e.g. Soekarno-Hatta Port / SHIAM Airport',
                ship_voyage_ph: 'e.g. V.042E / MV. Tanto Bersinar',
                ship_method_ph: 'Carrier (Thermo King / Reefer Container / Cargo)',
                ship_notes_ph: 'Container No. / Seal No.',
                lampiran_badge: 'Document Attachment',
                lampiran_autosync_badge: 'Auto-Sync Active',
                lampiran_title: 'Container Loading & Stacking Plan',
                lampiran_subtitle: 'PT Marindo Jaya Maros — Tier, Size & Cargo Quantity Details',
                lampiran_inv_lbl: 'Invoice No.:',
                lampiran_date_lbl: 'Date:',
                lampiran_cont_lbl: 'Container / Seal No.:',
                lampiran_dest_lbl: 'Destination / Carrier:',
                lampiran_sum_lbl: 'Summary:',
                lampiran_th_tier: 'Tier / Stack',
                lampiran_th_prod: 'Product Name',
                lampiran_th_qty: 'Qty',
                lampiran_th_unit: 'Unit',
                lampiran_th_act: 'Action',
                lampiran_total_lbl: 'Total Cargo Quantity',
                lampiran_btn_add: 'Add Stacking Row',
                lampiran_btn_sync: 'Sync from Invoice Table',
                lampiran_btn_reset: 'Reset Stacking',
                lampiran_notes_ph: 'Stacking tier notes, cold air circulation, or pallet arrangement...'
            }
        };

        window.applyInvoiceLanguage = function() {
            const dict = INV_I18N[invoiceLang] || INV_I18N.id;
            document.querySelectorAll('[data-inv-i18n]').forEach(el => {
                const k = el.getAttribute('data-inv-i18n');
                if (dict[k]) el.textContent = dict[k];
            });
            document.querySelectorAll('.inv-lang-btn').forEach(btn => {
                const isAuthCard = btn.closest('#auth-screen-overlay');
                const active = btn.getAttribute('data-inv-lang') === invoiceLang;
                if (isAuthCard) {
                    btn.className = active
                        ? 'inv-lang-btn px-2 py-0.5 rounded-md bg-white text-navy-950 transition cursor-pointer'
                        : 'inv-lang-btn px-2 py-0.5 rounded-md text-white/80 hover:text-white transition cursor-pointer';
                } else {
                    btn.className = active
                        ? 'inv-lang-btn px-2.5 h-6 rounded-full bg-sky-700 text-white shadow-2xs transition cursor-pointer leading-none'
                        : 'inv-lang-btn px-2.5 h-6 rounded-full text-slate-600 hover:text-slate-900 transition cursor-pointer leading-none';
                }
            });
            document.querySelectorAll('[data-inv-ph]').forEach(el => {
                const k = el.getAttribute('data-inv-ph');
                if (dict[k]) el.placeholder = dict[k];
            });
            const subLbl = document.getElementById('auth-submit-label');
            if (subLbl) {
                if (typeof currentAuthMode !== 'undefined' && currentAuthMode === 'signup') {
                    subLbl.textContent = invoiceLang === 'en' ? 'Create Account & Sign In' : 'Buat Akun & Masuk';
                } else if (typeof currentLoginTarget !== 'undefined' && currentLoginTarget === 'stuffing') {
                    subLbl.textContent = invoiceLang === 'en' ? 'Sign In to Stuffing System' : 'Masuk ke Sistem Stuffing';
                } else {
                    subLbl.textContent = invoiceLang === 'en' ? 'Sign In to Invoice System' : 'Masuk ke Sistem Invoice';
                }
            }
            const signTitleEl = document.getElementById('sign-title');
            if (signTitleEl) {
                const stVal = signTitleEl.value.trim();
                if (invoiceLang === 'en' && stVal === 'Direktur') signTitleEl.value = 'Director';
                if (invoiceLang === 'id' && stVal === 'Director') signTitleEl.value = 'Direktur';
            }
            if (typeof updateSignatureDateText === 'function') updateSignatureDateText();
            if (typeof updateDueDateDisplayText === 'function') updateDueDateDisplayText();
            if (typeof syncContainerLampiranMeta === 'function') syncContainerLampiranMeta();
            if (typeof changeDocumentMode === 'function') changeDocumentMode();
            if (typeof updateReceiptPreviewData === 'function') updateReceiptPreviewData();
            if (typeof recalculateAll === 'function') recalculateAll();
            if (typeof renderContainerLampiranTable === 'function') renderContainerLampiranTable();
            if (typeof renderBuyersTable === 'function') renderBuyersTable();
            if (typeof renderProductsTable === 'function') renderProductsTable();
            if (typeof renderRekapTable === 'function') renderRekapTable();
            if (typeof renderDashboardSummary === 'function') renderDashboardSummary();
            const fnEl = document.getElementById('inv-footer-notes');
            if (fnEl) {
                const idDef = '1. Harap cantumkan Nomor Invoice pada berita acara transfer.\n2. Komplain kualitas/timbangan maksimal 1x24 jam setelah barang diterima dengan bukti video unboxing/suhu.';
                const enDef = '1. Please include the Invoice Number on your bank transfer reference.\n2. Quality or weight claims must be submitted within 24 hours of receipt with unboxing/temperature video proof.';
                const curFn = fnEl.value.trim();
                if (invoiceLang === 'en' && curFn === idDef) fnEl.value = enDef;
                if (invoiceLang === 'id' && curFn === enDef) fnEl.value = idDef;
            }
            if (typeof renderItemsTable === 'function') renderItemsTable();
            if (typeof updateOverdueAlertBanner === 'function') updateOverdueAlertBanner();
            if (typeof updatePrintTimestamp === 'function') updatePrintTimestamp();
        };

        window.setInvoiceLanguage = function(lang) {
            invoiceLang = lang === 'en' ? 'en' : 'id';
            try { localStorage.setItem('mjm_landing_lang', invoiceLang); } catch (e) {}
            window.applyInvoiceLanguage();
            window.showToast?.(invoiceLang === 'en' ? 'Language switched to English (EN)' : 'Bahasa diubah ke Indonesia (ID)', 'info');
        };

        window.addEventListener('DOMContentLoaded', () => {
            window.applyInvoiceLanguage?.();
        });

        function updatePrintTimestamp() {
            const el = document.getElementById('print-timestamp-text');
            if (!el) return;

            const now = new Date();
            const hariIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            const bulanIndo = [
                'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
            ];

            const isEn = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');
            const hariEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const bulanEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            const namaHari = (isEn ? hariEn : hariIndo)[now.getDay()];
            const tanggal = String(now.getDate()).padStart(2, '0');
            const namaBulan = (isEn ? bulanEn : bulanIndo)[now.getMonth()];
            const tahun = now.getFullYear();
            const jam = String(now.getHours()).padStart(2, '0');
            const menit = String(now.getMinutes()).padStart(2, '0');

            const text = isEn ? `Printed on: ${namaHari}, ${tanggal} ${namaBulan} ${tahun} at ${jam}:${menit} WITA` : `Dicetak pada: ${namaHari}, ${tanggal} ${namaBulan} ${tahun} Pukul ${jam}:${menit} WITA`;
            el.textContent = text;
            const lampiranTs = document.getElementById('lampiran-print-timestamp');
            if (lampiranTs) lampiranTs.textContent = text;
        }

        // =====================================================================
        // 1B. LAMPIRAN OPSIONAL: SUSUNAN BARANG DALAM KONTAINER
        // =====================================================================
        let containerStowageRows = [
            { id: 1, tier: '', productName: '', size: '', jumlah: 0, unit: 'Box' }
        ];

        function ensureContainerLampiranVisibleAndSynced(shouldSyncFromItems = false) {
            const toggle = document.getElementById('toggle-container-lampiran');
            if (toggle && !toggle.checked) {
                toggle.checked = true;
                updateActiveChecklistCount();
            }
            toggleContainerLampiran();
            if (shouldSyncFromItems) {
                syncContainerFromInvoiceItems(false);
            }
        }

        function handleLampiranAutoSyncToggle(enabled, notify = true) {
            const badge = document.getElementById('lampiran-auto-sync-badge');
            if (badge) {
                badge.classList.toggle('hidden', !enabled);
            }
            if (enabled && document.getElementById('toggle-container-lampiran')?.checked) {
                syncContainerFromInvoiceItems(false);
            }
            if (notify) {
                showToast(
                    enabled ? 'Auto-sync lampiran kontainer dengan item invoice diaktifkan.' : 'Auto-sync lampiran kontainer dinonaktifkan.',
                    'info'
                );
            }
        }

        function autoSyncContainerLampiranIfEnabled() {
            const lampiranChecked = Boolean(document.getElementById('toggle-container-lampiran')?.checked);
            const autoSyncChecked = document.getElementById('toggle-lampiran-autosync')?.checked !== false;
            if (lampiranChecked && autoSyncChecked) {
                syncContainerFromInvoiceItems(false);
            }
        }

        function toggleContainerLampiran() {
            const checked = document.getElementById('toggle-container-lampiran')?.checked;
            const section = document.getElementById('container-lampiran-section');
            if (!section) return;

            if (checked) {
                section.classList.remove('hidden');
                const hasAnyRowData = (containerStowageRows || []).some(r =>
                    (r.productName || '').trim() || (r.size || '').trim() || (Number(r.jumlah) || 0) > 0
                );
                const hasInvoiceData = (invoiceItems || []).some(p =>
                    (p.name || '').trim() || (p.variants || []).some(v => (v.spec || '').trim() || (Number(v.qty) || 0) > 0)
                );
                if (!hasAnyRowData && hasInvoiceData) {
                    syncContainerFromInvoiceItems(false);
                } else {
                    syncContainerLampiranMeta();
                    renderContainerLampiranTable();
                }
                document.querySelectorAll('#container-lampiran-section textarea').forEach(ta => autoResizeTextarea(ta));
                if (window.lucide) window.lucide.createIcons();
            } else {
                section.classList.add('hidden');
            }
        }

        function syncContainerLampiranMeta() {
            const invNoEl = document.getElementById('lampiran-inv-number');
            const invDateEl = document.getElementById('lampiran-inv-date');
            const custEl = document.getElementById('lampiran-cust-name');
            const shipEl = document.getElementById('lampiran-ship-dest');
            const quickStatsEl = document.getElementById('lampiran-quick-stats');
            const lampiranNoEl = document.getElementById('lampiran-container-no');
            const lampiranNoPrintEl = document.getElementById('lampiran-container-no-print');
            const shipNotesEl = document.getElementById('ship-notes');

            if (invNoEl) invNoEl.textContent = document.getElementById('inv-number')?.value || '-';
            if (invDateEl) invDateEl.textContent = document.getElementById('inv-date-display')?.value || formatIndonesianLongDate(document.getElementById('inv-date')?.value) || '-';
            if (custEl) custEl.textContent = (document.getElementById('cust-name')?.value || '').trim() || '-';
            if (shipEl) {
                const dest = (document.getElementById('ship-destination')?.value || '').trim();
                const method = (document.getElementById('ship-method')?.value || '').trim();
                shipEl.textContent = [dest, method].filter(Boolean).join(' • ') || '-';
            }
            if (quickStatsEl) {
                const validRows = (containerStowageRows || []).filter(r =>
                    (r.productName || '').trim() || (r.size || '').trim() || (Number(r.jumlah) || 0) > 0
                );
                const totalQty = (containerStowageRows || []).reduce((sum, r) => sum + (Number(r.jumlah) || 0), 0);
                const isEnStats = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');
                quickStatsEl.textContent = isEnStats ? `${validRows.length} Items • ${formatWeightNumber(totalQty)} Units` : `${validRows.length} Baris • ${formatWeightNumber(totalQty)} Unit`;
            }
            if (lampiranNoEl && shipNotesEl && lampiranNoEl.value !== shipNotesEl.value) {
                lampiranNoEl.value = shipNotesEl.value;
            }
            resizeLampiranContainerInput(lampiranNoEl ? lampiranNoEl.value : '');
            if (lampiranNoPrintEl && lampiranNoEl) {
                lampiranNoPrintEl.textContent = (lampiranNoEl.value || '').trim() || '-';
            }
        }

        function resizeLampiranContainerInput(val) {
            const el = document.getElementById('lampiran-container-no');
            if (!el) return;
            const textLen = String(val || '').trim().length;
            const targetCh = textLen > 0 ? Math.min(36, Math.max(2, textLen + 0.5)) : 1.5;
            el.style.width = targetCh + 'ch';
        }

        function syncContainerNoFromInvoice(val) {
            const lampiranNoEl = document.getElementById('lampiran-container-no');
            const lampiranNoPrintEl = document.getElementById('lampiran-container-no-print');
            if (lampiranNoEl && lampiranNoEl.value !== val) {
                lampiranNoEl.value = val;
            }
            resizeLampiranContainerInput(val);
            if (lampiranNoPrintEl) {
                lampiranNoPrintEl.textContent = (val || '').trim() || '-';
            }
        }

        function syncContainerNoFromLampiran(val) {
            const shipNotesEl = document.getElementById('ship-notes');
            const lampiranNoPrintEl = document.getElementById('lampiran-container-no-print');
            if (shipNotesEl && shipNotesEl.value !== val) {
                shipNotesEl.value = val;
            }
            resizeLampiranContainerInput(val);
            if (lampiranNoPrintEl) {
                lampiranNoPrintEl.textContent = (val || '').trim() || '-';
            }
        }

        function updateContainerTierGroup(startIdx, groupLen, value) {
            for (let i = startIdx; i < startIdx + groupLen; i++) {
                if (containerStowageRows[i]) {
                    containerStowageRows[i].tier = value;
                }
            }
            const tbody = document.getElementById('container-lampiran-body');
            if (tbody) {
                const mirror = tbody.querySelector(`[data-tier-mirror="${startIdx}"]`);
                if (mirror) mirror.textContent = value;
            }
            syncContainerLampiranMeta();
            saveDraftState();
        }

        function addSizeToTierRow(startIdx, groupLen) {
            const firstRow = containerStowageRows[startIdx];
            if (!firstRow) return;
            const currentTier = (firstRow.tier || '').trim() || `Tier ${startIdx + 1}`;
            for (let i = startIdx; i < startIdx + groupLen; i++) {
                if (containerStowageRows[i] && !(containerStowageRows[i].tier || '').trim()) {
                    containerStowageRows[i].tier = currentTier;
                }
            }
            const lastInGroup = containerStowageRows[startIdx + groupLen - 1] || firstRow;
            const newRow = {
                id: Date.now() + Math.floor(Math.random() * 1000),
                tier: currentTier,
                productName: lastInGroup.productName || '',
                size: '',
                jumlah: 0,
                unit: lastInGroup.unit || 'Box'
            };
            containerStowageRows.splice(startIdx + groupLen, 0, newRow);
            renderContainerLampiranTable();
            updateContainerLampiranTotal();
            syncContainerLampiranMeta();
            saveDraftState();
        }

        function renderContainerLampiranTable() {
            const tbody = document.getElementById('container-lampiran-body');
            if (!tbody) return;
            tbody.innerHTML = '';

            if (!Array.isArray(containerStowageRows) || containerStowageRows.length === 0) {
                containerStowageRows = [{ id: Date.now(), tier: '', productName: '', size: '', jumlah: 0, unit: 'Box' }];
            }

            const units = ['Box', 'MC', 'Kg', 'Ton', 'Pack', 'Ekor'];
            const isEn = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');

            // Hitung grup Tier yang berurutan dengan nama tier sama (non-kosong)
            const groupSpanAt = new Map();
            let tierNumber = 0;
            let i = 0;
            while (i < containerStowageRows.length) {
                const tierKey = (containerStowageRows[i].tier || '').trim().toLowerCase();
                let span = 1;
                if (tierKey) {
                    while (
                        i + span < containerStowageRows.length &&
                        (containerStowageRows[i + span].tier || '').trim().toLowerCase() === tierKey
                    ) {
                        span++;
                    }
                }
                tierNumber++;
                groupSpanAt.set(i, { span, tierNumber });
                i += span;
            }

            containerStowageRows.forEach((row, idx) => {
                const qtyVal = Number(row.jumlah) || 0;
                const displayQty = qtyVal > 0 ? qtyVal : '';
                const currentUnit = row.unit || 'Box';

                const unitOptions = units.map(u =>
                    `<option value="${u}" ${currentUnit === u ? 'selected' : ''}>${u}</option>`
                ).join('');

                const groupInfo = groupSpanAt.get(idx);
                const tierCellsHtml = groupInfo ? `
                    <td rowspan="${groupInfo.span}" class="col-lampiran-no py-1.5 px-2 text-center font-semibold text-slate-600 border border-slate-300 whitespace-nowrap align-middle">${groupInfo.tierNumber}</td>
                    <td rowspan="${groupInfo.span}" class="col-lampiran-tier has-lampiran-mirror py-1.5 px-2 text-center border border-slate-300 align-middle">
                        <div class="flex flex-col items-center gap-1">
                            <input type="text" value="${escapeHtml(row.tier)}" placeholder="${isEn ? 'e.g. Tier 1 / Bottom' : 'Mis: Tier 1 / Bawah'}" oninput="updateContainerTierGroup(${idx}, ${groupInfo.span}, this.value)" onblur="renderContainerLampiranTable()" class="table-field-input w-full px-2 py-1 text-center font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400">
                            <button type="button" onclick="addSizeToTierRow(${idx}, ${groupInfo.span})" class="no-print inline-flex items-center gap-1 px-2 py-0.5 rounded bg-ocean-50 hover:bg-ocean-100 text-ocean-700 border border-ocean-200 text-[10px] font-bold transition cursor-pointer" title="${isEn ? 'Add another size to this tier' : 'Tambah size lain ke dalam tier ini'}">
                                <i data-lucide="plus" class="w-3 h-3"></i>
                                <span>Size</span>
                            </button>
                        </div>
                        <div data-tier-mirror="${idx}" class="lampiran-print-mirror hidden text-center font-semibold text-slate-900">${escapeHtml(row.tier)}</div>
                    </td>
                ` : '';

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-sky-50/50 transition';
                tr.innerHTML = `
                    ${tierCellsHtml}
                    <td class="col-lampiran-product has-lampiran-mirror py-1.5 px-2 text-center border border-slate-300">
                        <input type="text" value="${escapeHtml(row.productName || '')}" placeholder="${isEn ? 'Product name...' : 'Nama produk...'}" oninput="updateContainerRow(${idx}, 'productName', this.value)" class="table-field-input w-full min-w-[125px] px-2 py-1 text-center font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400">
                        <div class="lampiran-print-mirror hidden text-center font-semibold text-slate-900">${escapeHtml(row.productName || '')}</div>
                    </td>
                    <td class="col-lampiran-size has-lampiran-mirror py-1.5 px-2 text-center border border-slate-300">
                        <input type="text" value="${escapeHtml(row.size)}" placeholder="${isEn ? 'e.g. 21/25 or 1.5-2.5 Kg' : 'Mis: 21/25 atau 1.5-2.5 Kg'}" oninput="updateContainerRow(${idx}, 'size', this.value)" class="table-field-input w-full px-2 py-1 text-center text-slate-800 placeholder:text-slate-400">
                        <div class="lampiran-print-mirror hidden text-center text-slate-800">${escapeHtml(row.size)}</div>
                    </td>
                    <td class="col-lampiran-qty has-lampiran-mirror py-1.5 px-2 text-center border border-slate-300 whitespace-nowrap">
                        <input type="number" value="${displayQty}" placeholder="0" min="0" step="any" oninput="updateContainerRow(${idx}, 'jumlah', this.value)" class="table-field-input w-20 px-2 py-1 text-center font-bold text-navy-950 placeholder:font-normal placeholder:text-slate-300">
                        <div class="lampiran-print-mirror hidden text-center font-bold text-navy-950">${qtyVal > 0 ? formatWeightNumber(qtyVal) : '0'}</div>
                    </td>
                    <td class="col-lampiran-unit has-lampiran-mirror py-1.5 px-1.5 text-center border border-slate-300 whitespace-nowrap">
                        <select onchange="updateContainerRow(${idx}, 'unit', this.value)" class="table-field-input px-1.5 py-1 text-center text-slate-800 font-semibold cursor-pointer mx-auto" style="text-align-last: center;">
                            ${unitOptions}
                        </select>
                        <div class="lampiran-print-mirror hidden text-center font-semibold text-slate-800 w-full">${escapeHtml(currentUnit)}</div>
                    </td>
                    <td class="no-print py-1.5 px-1 text-center border border-slate-300 whitespace-nowrap">
                        <div class="inline-flex items-center justify-center gap-0.5">
                            <button type="button" onclick="duplicateContainerRow(${idx})" class="p-0.5 text-slate-400 hover:text-ocean-600 rounded transition cursor-pointer" title="${isEn ? 'Duplicate row' : 'Gandakan baris susunan'}">
                                <i data-lucide="copy-plus" class="w-3.5 h-3.5"></i>
                            </button>
                            <button type="button" onclick="removeContainerRow(${idx})" class="p-0.5 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer" title="${isEn ? 'Delete row' : 'Hapus baris susunan'}">
                                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            updateContainerLampiranTotal();
            syncContainerLampiranMeta();
            syncTablePrintCorners();
            if (window.lucide) window.lucide.createIcons();
        }

        function updateContainerRow(idx, field, value) {
            if (!containerStowageRows[idx]) return;
            if (field === 'jumlah') {
                containerStowageRows[idx].jumlah = Math.max(0, parseFloat(value) || 0);
            } else {
                containerStowageRows[idx][field] = value;
            }
            updateContainerLampiranTotal();
            syncContainerLampiranMeta();
            saveDraftState();
        }

        function updateContainerLampiranTotal() {
            const totalEl = document.getElementById('lampiran-total-jumlah');
            if (!totalEl) return;

            const grouped = new Map();
            const unitTotals = new Map();

            containerStowageRows.forEach((row) => {
                const qty = Number(row.jumlah) || 0;
                const prodName = (row.productName || '').trim() || 'Tanpa Nama Produk';
                const sizeVal = (row.size || '').trim() || 'Tanpa Size';
                const unit = (row.unit || 'Box').trim();
                const key = `${prodName.toLowerCase()}||${sizeVal.toLowerCase()}||${unit.toLowerCase()}`;

                if (!grouped.has(key)) {
                    grouped.set(key, {
                        productName: prodName,
                        size: sizeVal,
                        unit,
                        total: 0
                    });
                }
                grouped.get(key).total += qty;

                if (qty > 0) {
                    unitTotals.set(unit, (unitTotals.get(unit) || 0) + qty);
                }
            });

            const entries = Array.from(grouped.values()).filter(item => item.total > 0);
            if (entries.length === 0) {
                totalEl.textContent = '0';
                return;
            }

            const unitSummaryBadges = Array.from(unitTotals.entries())
                .map(([u, sum]) => `<span class="inline-flex items-center px-2 py-0.5 rounded bg-navy-900 text-white text-[10px] font-bold">${formatWeightNumber(sum)} ${escapeHtml(u)}</span>`)
                .join(' ');

            totalEl.innerHTML = `
                <div class="space-y-1.5 font-semibold text-[10.5px]">
                    <div class="flex flex-wrap items-center justify-between gap-1.5 pb-1 border-b border-slate-300">
                        <span class="text-[9.5px] uppercase tracking-wider text-slate-600 font-bold">Ringkasan per Satuan:</span>
                        <div class="flex flex-wrap items-center gap-1">${unitSummaryBadges}</div>
                    </div>
                    ${entries.map(item => `
                        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-300/80 last:border-none pb-0.5 last:pb-0">
                            <span class="text-slate-800">
                                <strong class="text-navy-950">${escapeHtml(item.productName)}</strong>
                                <span class="text-slate-500 font-normal">• Size: ${escapeHtml(item.size)}</span>
                            </span>
                            <span class="font-extrabold text-navy-950 whitespace-nowrap">
                                ${formatWeightNumber(item.total)} ${escapeHtml(item.unit)}
                            </span>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        function activateAndAddContainerRow() {
            ensureContainerLampiranVisibleAndSynced(false);
            addContainerRow();
            document.getElementById('container-lampiran-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        function addContainerRow() {
            const nextTierNum = containerStowageRows.length + 1;
            const lastRow = containerStowageRows[containerStowageRows.length - 1];
            containerStowageRows.push({
                id: Date.now() + Math.random(),
                tier: `Tier ${nextTierNum}`,
                productName: lastRow ? (lastRow.productName || '') : '',
                size: '',
                jumlah: 0,
                unit: lastRow ? (lastRow.unit || 'Box') : 'Box'
            });
            renderContainerLampiranTable();
            saveDraftState();
        }

        function duplicateContainerRow(idx) {
            const src = containerStowageRows[idx];
            if (!src) return;
            const copy = {
                id: Date.now() + Math.random(),
                tier: src.tier ? `${src.tier} (Lanjutan)` : `Tier ${containerStowageRows.length + 1}`,
                productName: src.productName || '',
                size: src.size || '',
                jumlah: Number(src.jumlah) || 0,
                unit: src.unit || 'Box'
            };
            containerStowageRows.splice(idx + 1, 0, copy);
            renderContainerLampiranTable();
            saveDraftState();
        }

        function removeContainerRow(idx) {
            if (containerStowageRows.length <= 1) {
                containerStowageRows = [{ id: Date.now(), tier: '', productName: '', size: '', jumlah: 0, unit: 'Box' }];
            } else {
                containerStowageRows.splice(idx, 1);
            }
            renderContainerLampiranTable();
            saveDraftState();
        }

        function confirmResetContainerLampiran() {
            openConfirmModal(
                'Reset Susunan Kontainer?',
                'Seluruh baris susunan barang pada Lampiran Kontainer akan dikosongkan. Lanjutkan?',
                () => {
                    containerStowageRows = [{ id: Date.now(), tier: 'Tier 1', productName: '', size: '', jumlah: 0, unit: 'Box' }];
                    const notesEl = document.getElementById('lampiran-notes');
                    if (notesEl) notesEl.value = '';
                    renderContainerLampiranTable();
                    saveDraftState();
                    showToast('Susunan barang pada lampiran kontainer telah direset.', 'info');
                }
            );
        }

        function syncContainerFromInvoiceItems(showFeedback = true) {
            const extracted = [];
            (invoiceItems || []).forEach((prod, pIdx) => {
                (prod.variants || []).forEach((v, vIdx) => {
                    const qty = Number(v.qty) || 0;
                    if (v.spec || qty > 0 || prod.name) {
                        extracted.push({
                            id: Date.now() + pIdx * 100 + vIdx,
                            tier: `Tier ${extracted.length + 1}`,
                            productName: prod.name || '',
                            size: v.spec || '',
                            jumlah: qty,
                            unit: v.unit || 'Box'
                        });
                    }
                });
            });

            if (extracted.length === 0) {
                if (showFeedback) {
                    showToast('Belum ada data Produk / Size / Qty pada tabel item invoice untuk disalin.', 'warning');
                }
                return;
            }

            containerStowageRows = extracted;
            renderContainerLampiranTable();
            saveDraftState();
            if (showFeedback) {
                showToast('Susunan barang (produk, size, jumlah & satuan) disalin dari tabel invoice.', 'info');
            }
        }

        // =====================================================================
        // 2. TABEL ITEM DINAMIS & PERHITUNGAN OTOMATIS
        // =====================================================================
        function getCurrentCurrency() {
            const el = document.getElementById('inv-currency');
            return el ? el.value : 'IDR';
        }

        function getCurrentDocMode() {
            const el = document.getElementById('doc-mode-select');
            return el ? el.value : 'INVOICE';
        }

        function populateLogisticsInvoiceSourceDropdown(selectedInvNumber = '') {
            const select = document.getElementById('rekap-source-doc-select');
            if (!select) return;

            const currentVal = selectedInvNumber || select.value;
            const list = getRekapList();

            select.innerHTML = '<option value="" data-inv-i18n="logistics_select_ph">-- Pilih Invoice Terbit / Rekap --</option>';
            list.forEach(inv => {
                const opt = document.createElement('option');
                opt.value = inv.invNumber;
                const curr = inv.currency === 'USD' ? 'USD' : 'IDR';
                opt.textContent = `${inv.invNumber} - ${inv.custName || 'Buyer'} (${formatCurrency(inv.grandTotal || 0, curr)})`;
                select.appendChild(opt);
            });

            if (currentVal && list.some(item => item.invNumber === currentVal)) {
                select.value = currentVal;
            }
        }

        function loadFromRecapForLogisticsDoc(invNumber) {
            if (!invNumber) return;
            const inv = getRekapList().find(item => item.invNumber === invNumber);
            if (!inv) {
                showToast('Invoice tidak ditemukan di data Rekap.', 'warning');
                return;
            }
            const currentMode = getCurrentDocMode();
            const targetMode = (currentMode === 'PACKING_LIST' || currentMode === 'DELIVERY_ORDER' || currentMode === 'RECEIPT')
                ? currentMode
                : 'PACKING_LIST';
            applyRecapRecordToLogisticsDoc(inv, targetMode);
            saveDraftState();
            showToast(`Data diambil dari ${invNumber}.`, 'success');
        }

        function applyRecapRecordToLogisticsDoc(inv, targetMode = 'PACKING_LIST') {
            if (!inv) return;

            document.getElementById('inv-number').value = inv.invNumber || '';
            const loadedCurrency = inv.currency === 'USD' ? 'USD' : 'IDR';
            document.getElementById('inv-currency').value = loadedCurrency;
            document.querySelectorAll('.currency-prefix').forEach(el => {
                el.textContent = loadedCurrency === 'USD' ? '$' : 'Rp';
            });

            if (inv.invDate) document.getElementById('inv-date').value = inv.invDate;
            if (inv.invDueDate) document.getElementById('inv-due-date').value = inv.invDueDate;
            updateSignatureDateText();
            updateDueDateDisplayText();

            document.getElementById('toggle-duedate').checked = inv.includeDueDate !== undefined ? Boolean(inv.includeDueDate) : Boolean(inv.invDueDate);
            toggleDueDateRow();
            document.getElementById('toggle-po').checked = inv.includePo !== undefined ? Boolean(inv.includePo) : true;
            togglePoRow();
            const toggleShipEl = document.getElementById('toggle-shipping');
            if (toggleShipEl) toggleShipEl.checked = inv.includeShipping !== undefined ? Boolean(inv.includeShipping) : true;
            toggleShippingSection();
            const toggleMcNetEl = document.getElementById('toggle-mcnet');
            if (toggleMcNetEl) toggleMcNetEl.checked = inv.includeMcNet !== undefined ? Boolean(inv.includeMcNet) : true;
            const toggleNetWeightEl = document.getElementById('toggle-netweight');
            if (toggleNetWeightEl) toggleNetWeightEl.checked = inv.includeNetWeight !== undefined ? Boolean(inv.includeNetWeight) : true;
            const toggleQtyEl = document.getElementById('toggle-qty');
            if (toggleQtyEl) toggleQtyEl.checked = inv.includeQty !== undefined ? Boolean(inv.includeQty) : true;
            const catSelEl = document.getElementById('inv-category-select');
            if (catSelEl) catSelEl.value = inv.category || 'Penjualan';
            const toggleUnitEl = document.getElementById('toggle-unit');
            if (toggleUnitEl) toggleUnitEl.checked = inv.includeUnit !== undefined ? Boolean(inv.includeUnit) : true;
            document.getElementById('inv-po').value = inv.invPo || '';
            document.getElementById('inv-status').value = inv.status || 'Belum Lunas';

            document.getElementById('cust-name').value = inv.custName || '';
            const custAddrEl = document.getElementById('cust-address');
            if (custAddrEl) {
                custAddrEl.value = inv.custAddress || '';
                autoResizeTextarea(custAddrEl);
            }
            document.getElementById('cust-contact').value = inv.custContact || '';

            document.getElementById('ship-destination').value = inv.shipDestination || '';
            if (document.getElementById('ship-voyage')) document.getElementById('ship-voyage').value = inv.shipVoyage || inv.shipTerms || '';
            document.getElementById('ship-method').value = inv.shipMethod || '';
            document.getElementById('ship-notes').value = inv.shipNotes || '';
            syncContainerNoFromInvoice(inv.shipNotes || '');

            document.getElementById('input-discount').value = formatPlainNumber(Number(inv.discount) || 0, loadedCurrency);
            if (document.getElementById('input-adjustment')) {
                document.getElementById('input-adjustment').value = formatPlainNumber(Number(inv.adjustment) || 0, loadedCurrency);
                resizeNumericInput(document.getElementById('input-adjustment'));
            }
            if (document.getElementById('input-adjustment-note')) {
                const noteEl = document.getElementById('input-adjustment-note');
                noteEl.value = inv.adjustmentNote || 'Pengurangan karena kesalahan';
                autoResizeAdjustmentNote(noteEl);
            }
            document.getElementById('input-freight').value = formatPlainNumber(Number(inv.freightCost) || 0, loadedCurrency);
            document.getElementById('input-dp').value = formatPlainNumber(Number(inv.dpAmount) || 0, loadedCurrency);
            resizeNumericInput(document.getElementById('input-discount'));
            resizeNumericInput(document.getElementById('input-freight'));
            resizeNumericInput(document.getElementById('input-dp'));
            document.getElementById('toggle-discount').checked = inv.includeDiscount !== undefined ? Boolean(inv.includeDiscount) : (Number(inv.discount) > 0);
            if (document.getElementById('toggle-adjustment')) {
                document.getElementById('toggle-adjustment').checked = inv.includeAdjustment !== undefined ? Boolean(inv.includeAdjustment) : (Number(inv.adjustment) > 0);
            }
            document.getElementById('toggle-freight').checked = inv.includeFreight !== undefined ? Boolean(inv.includeFreight) : (Number(inv.freightCost) > 0);
            document.getElementById('toggle-ppn').checked = Boolean(inv.includePpn);
            document.getElementById('toggle-dp').checked = inv.includeDp !== undefined ? Boolean(inv.includeDp) : (Number(inv.dpAmount) > 0);

            if (inv.bankName) document.getElementById('bank-name').value = inv.bankName;
            if (inv.bankSwift) document.getElementById('bank-swift').value = inv.bankSwift;
            if (inv.bankAccount) document.getElementById('bank-account').value = inv.bankAccount;
            if (inv.bankHolder) document.getElementById('bank-holder').value = inv.bankHolder;
            if (inv.footerNotes) document.getElementById('inv-footer-notes').value = inv.footerNotes;
            if (inv.signName && document.getElementById('sign-name')) document.getElementById('sign-name').value = inv.signName;
            if (inv.signTitle && document.getElementById('sign-title')) document.getElementById('sign-title').value = inv.signTitle;

            invoiceItems = normalizeInvoiceItems(inv.items || []);

            const lampiranToggle = document.getElementById('toggle-container-lampiran');
            const lampiranNotesEl = document.getElementById('lampiran-notes');
            if (Array.isArray(inv.containerStowageRows) && inv.containerStowageRows.length > 0) {
                containerStowageRows = JSON.parse(JSON.stringify(inv.containerStowageRows));
            } else {
                containerStowageRows = [{ id: Date.now(), tier: '', productName: '', size: '', jumlah: 0, unit: 'Box' }];
            }
            if (lampiranNotesEl) lampiranNotesEl.value = inv.lampiranNotes || '';
            if (lampiranToggle) {
                lampiranToggle.checked = Boolean(inv.includeContainerLampiran);
                toggleContainerLampiran();
            } else {
                renderContainerLampiranTable();
            }
            syncContainerLampiranMeta();

            const purposeEl = document.getElementById('receipt-purpose');
            if (purposeEl) delete purposeEl.dataset.edited;

            const docModeEl = document.getElementById('doc-mode-select');
            if (docModeEl) docModeEl.value = targetMode;

            changeDocumentMode();
            renderItemsTable();
            toggleMcNetColumns();
            toggleNetWeightColumns();
            recalculateAll();
            updateActiveChecklistCount();
            updateReceiptPreviewData();
            populateLogisticsInvoiceSourceDropdown(inv.invNumber);
            initAutoResizeTextareas();
            if (typeof updateElectronicSignatureQR === 'function') updateElectronicSignatureQR();
        }

        function updateReceiptPreviewData() {
            const payerEl = document.getElementById('receipt-payer-name');
            const amountEl = document.getElementById('receipt-amount-display');
            const purposeEl = document.getElementById('receipt-purpose');
            const statusPill = document.getElementById('receipt-status-pill');
            const statusVal = document.getElementById('inv-status')?.value || 'Belum Lunas';
            const invNoVal = (document.getElementById('inv-number')?.value || '').trim();
            const custNameVal = (document.getElementById('cust-name')?.value || '').trim();
            const currency = getCurrentCurrency();
            const totals = recalculateAll();

            if (payerEl) payerEl.textContent = custNameVal || '-';

            const isEn = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');
            if (purposeEl && !purposeEl.dataset.edited) {
                if (statusVal === 'DP / Sebagian') {
                    purposeEl.value = isEn
                        ? (invNoVal ? `Down Payment (DP) for Invoice ${invNoVal}` : 'Down Payment (DP) for Seafood Products')
                        : (invNoVal ? `Pembayaran Uang Muka / DP Invoice ${invNoVal}` : 'Pembayaran Uang Muka / DP Produk Perikanan');
                } else {
                    purposeEl.value = isEn
                        ? (invNoVal ? `Settlement of Invoice ${invNoVal}` : 'Settlement of Seafood Products Invoice')
                        : (invNoVal ? `Pelunasan Tagihan Invoice ${invNoVal}` : 'Pelunasan Tagihan Produk Perikanan');
                }
            }

            if (statusPill) {
                if (statusVal === 'Lunas') {
                    statusPill.textContent = isEn ? 'PAID' : 'LUNAS / PAID';
                    statusPill.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200';
                } else if (statusVal === 'DP / Sebagian') {
                    statusPill.textContent = 'DP / PARTIAL PAYMENT';
                    statusPill.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200';
                } else {
                    statusPill.textContent = isEn ? 'UNPAID' : statusVal.toUpperCase();
                    statusPill.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200';
                }
            }

            const paidDisplayVal = (statusVal === 'DP / Sebagian' && (totals.dpAmount || 0) > 0)
                ? (totals.dpAmount || 0)
                : (totals.grandTotal || 0);

            if (amountEl) {
                amountEl.textContent = formatCurrency(paidDisplayVal, currency);
            }

            const terbilangEl = document.getElementById('terbilang-text');
            if (terbilangEl && getCurrentDocMode() === 'RECEIPT') {
                terbilangEl.textContent = formatTerbilangWithCurrency(paidDisplayVal, currency);
            }
        }

        function changeDocumentMode() {
            const mode = getCurrentDocMode();
            if (typeof syncSidebarDocActive === 'function') syncSidebarDocActive(mode);
            document.body.classList.toggle('packing-list-mode', mode === 'PACKING_LIST');
            const titleBadge = document.getElementById('doc-title-badge');
            const numLabel = document.getElementById('doc-number-label');
            const dateLabel = document.getElementById('doc-date-label');
            const billToText = document.getElementById('bill-to-text');
            const sourceWrap = document.getElementById('rekap-source-doc-wrap');
            const currencyWrap = document.getElementById('currency-control-wrap');
            const itemsSection = document.getElementById('section-items-table');
            const receiptSection = document.getElementById('section-receipt-detail');
            const bankBox = document.getElementById('box-bank-info');
            const totalsBox = document.getElementById('box-summary-totals');
            const terbilangBox = document.getElementById('box-terbilang');
            const doReceiverBox = document.getElementById('box-do-receiver');
            const notesTitle = document.getElementById('footer-notes-title');
            const notesInput = document.getElementById('inv-footer-notes');

            const isGrossVisible = mode === 'PACKING_LIST';
            const isPriceVisible = mode === 'INVOICE' || mode === 'PROFORMA_INVOICE' || mode === 'PURCHASE_ORDER';

            document.querySelectorAll('.col-grossweight').forEach(el => {
                el.style.display = isGrossVisible ? '' : 'none';
                el.classList.toggle('hidden', !isGrossVisible);
            });
            document.querySelectorAll('.col-price, .col-total').forEach(el => {
                el.style.display = isPriceVisible ? '' : 'none';
                el.classList.toggle('hidden', !isPriceVisible);
            });

            if (sourceWrap) {
                const showSource = mode === 'PACKING_LIST' || mode === 'DELIVERY_ORDER' || mode === 'RECEIPT';
                sourceWrap.classList.toggle('hidden', !showSource);
                sourceWrap.classList.toggle('flex', showSource);
                if (showSource) populateLogisticsInvoiceSourceDropdown();
            }

            if (currencyWrap) {
                currencyWrap.classList.toggle('hidden', mode === 'PACKING_LIST' || mode === 'DELIVERY_ORDER');
            }

            const isEn = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');
            if (mode === 'PACKING_LIST') {
                if (titleBadge) titleBadge.textContent = 'PACKING LIST';
                if (numLabel) numLabel.textContent = isEn ? 'Packing List No.' : 'No. Packing List';
                if (dateLabel) dateLabel.textContent = isEn ? 'Shipping Date' : 'Tanggal Kirim';
                if (billToText) billToText.textContent = isEn ? 'Consignee / Buyer:' : 'Penerima / Buyer (Consignee):';
                itemsSection?.classList.remove('hidden');
                receiptSection?.classList.add('hidden');
                bankBox?.classList.add('hidden');
                totalsBox?.classList.add('hidden');
                terbilangBox?.classList.add('hidden');
                doReceiverBox?.classList.add('hidden');
                if (notesTitle) notesTitle.textContent = isEn ? 'Packing & Cold Storage Notes:' : 'Catatan Pengepakan & Cold Storage:';
                if (notesInput && !notesInput.dataset.customEdited) {
                    notesInput.value = isEn
                        ? '1. Frozen/cold storage temperature is maintained stably throughout loading.\n2. Verify box count, net weight, and gross weight upon handover.'
                        : '1. Suhu penyimpanan beku / dingin dijaga stabil selama proses pemuatan.\n2. Periksa kesesuaian jumlah box, net weight, dan gross weight saat serah terima.';
                    autoResizeTextarea(notesInput);
                }
            } else if (mode === 'DELIVERY_ORDER') {
                if (titleBadge) titleBadge.textContent = isEn ? 'DELIVERY ORDER' : 'SURAT JALAN';
                if (numLabel) numLabel.textContent = isEn ? 'Delivery Order No.' : 'No. Surat Jalan';
                if (dateLabel) dateLabel.textContent = isEn ? 'Shipping Date' : 'Tanggal Kirim';
                if (billToText) billToText.textContent = isEn ? 'To (Recipient):' : 'Kepada Yth. (Penerima Barang):';
                itemsSection?.classList.remove('hidden');
                receiptSection?.classList.add('hidden');
                bankBox?.classList.add('hidden');
                totalsBox?.classList.add('hidden');
                terbilangBox?.classList.add('hidden');
                doReceiverBox?.classList.remove('hidden');
                if (notesTitle) notesTitle.textContent = isEn ? 'Delivery / Handover Notes:' : 'Catatan Pengiriman / Serah Terima:';
                if (notesInput && !notesInput.dataset.customEdited) {
                    notesInput.value = isEn
                        ? '1. Goods have been received in good and sufficient condition as listed on this Delivery Order.\n2. White copy for recipient, colored copy for PT Marindo Jaya Maros archive.'
                        : '1. Barang telah diterima dalam kondisi baik dan cukup sesuai rincian pada Surat Jalan ini.\n2. Lembar putih untuk penerima, lembar warna untuk arsip PT Marindo Jaya Maros.';
                    autoResizeTextarea(notesInput);
                }
            } else if (mode === 'RECEIPT') {
                if (titleBadge) titleBadge.textContent = isEn ? 'OFFICIAL RECEIPT' : 'KWITANSI';
                if (numLabel) numLabel.textContent = isEn ? 'Receipt No. / Ref' : 'No. Kwitansi / Ref';
                if (dateLabel) dateLabel.textContent = isEn ? 'Payment Date' : 'Tanggal Bayar';
                if (billToText) billToText.textContent = isEn ? 'Received From (Payer):' : 'Telah Terima Dari (Pembayar):';
                itemsSection?.classList.add('hidden');
                receiptSection?.classList.remove('hidden');
                bankBox?.classList.add('hidden');
                totalsBox?.classList.add('hidden');
                terbilangBox?.classList.remove('hidden');
                doReceiverBox?.classList.add('hidden');
                if (notesTitle) notesTitle.textContent = isEn ? 'Receipt Notes:' : 'Catatan Kwitansi:';
                if (notesInput && !notesInput.dataset.customEdited) {
                    notesInput.value = isEn
                        ? '1. This official receipt is valid proof of payment for the stated amount.\n2. Bank transfer payments are valid once funds are effectively cleared into the company account.'
                        : '1. Kwitansi ini sah sebagai bukti tanda terima pembayaran sesuai nominal tertera.\n2. Pembayaran melalui transfer bank dianggap sah setelah dana efektif masuk ke rekening perusahaan.';
                    autoResizeTextarea(notesInput);
                }
                updateReceiptPreviewData();
            } else if (mode === 'PROFORMA_INVOICE') {
                if (titleBadge) titleBadge.textContent = 'PROFORMA INVOICE';
                if (numLabel) numLabel.textContent = isEn ? 'Proforma No.' : 'No. Proforma';
                if (dateLabel) dateLabel.textContent = isEn ? 'Proforma Date' : 'Tanggal Proforma';
                if (billToText) billToText.textContent = isEn ? 'Bill To (Buyer / Customer):' : 'Ditagihkan Kepada (Buyer / Customer):';
                itemsSection?.classList.remove('hidden');
                receiptSection?.classList.add('hidden');
                bankBox?.classList.remove('hidden');
                totalsBox?.classList.remove('hidden');
                terbilangBox?.classList.remove('hidden');
                doReceiverBox?.classList.add('hidden');
                if (notesTitle) notesTitle.textContent = isEn ? 'Proforma Notes & Payment Terms:' : 'Catatan Proforma & Syarat Pembayaran:';
                if (notesInput && !notesInput.dataset.customEdited) {
                    notesInput.value = isEn
                        ? '1. This Proforma Invoice is a preliminary payment request prior to final commercial invoice issuance.\n2. Final weight and quantity will be confirmed upon loading/shipment.'
                        : '1. Dokumen ini merupakan Proforma Invoice (tagihan sementara) sebelum Invoice komersial resmi diterbitkan.\n2. Berat dan jumlah akhir akan dikonfirmasi kembali saat proses muat/pengiriman.';
                    autoResizeTextarea(notesInput);
                }
                recalculateAll();
            } else if (mode === 'PURCHASE_ORDER') {
                if (titleBadge) titleBadge.textContent = 'PURCHASE ORDER';
                if (numLabel) numLabel.textContent = isEn ? 'PO No.' : 'No. PO';
                if (dateLabel) dateLabel.textContent = isEn ? 'PO Date' : 'Tanggal PO';
                if (billToText) billToText.textContent = isEn ? 'To Supplier / Vendor:' : 'Kepada Supplier / Vendor:';
                itemsSection?.classList.remove('hidden');
                receiptSection?.classList.add('hidden');
                bankBox?.classList.add('hidden');
                totalsBox?.classList.remove('hidden');
                terbilangBox?.classList.remove('hidden');
                doReceiverBox?.classList.add('hidden');
                if (notesTitle) notesTitle.textContent = isEn ? 'Purchase Order Terms:' : 'Syarat & Ketentuan Purchase Order:';
                if (notesInput && !notesInput.dataset.customEdited) {
                    notesInput.value = isEn
                        ? '1. Please deliver goods according to the agreed specifications, quality, and schedule.\n2. Reference this PO Number on your Delivery Order and Invoice.'
                        : '1. Mohon kirim barang sesuai spesifikasi, kualitas, dan jadwal yang telah disepakati.\n2. Harap cantumkan Nomor PO ini pada Surat Jalan dan Invoice tagihan.';
                    autoResizeTextarea(notesInput);
                }
                recalculateAll();
            } else {
                if (titleBadge) titleBadge.textContent = 'INVOICE';
                if (numLabel) numLabel.textContent = isEn ? 'Invoice No.' : 'No. Invoice';
                if (dateLabel) dateLabel.textContent = isEn ? 'Invoice Date' : 'Tanggal Invoice';
                if (billToText) billToText.textContent = isEn ? 'Bill To (Buyer / Customer):' : 'Ditagihkan Kepada (Buyer / Customer):';
                itemsSection?.classList.remove('hidden');
                receiptSection?.classList.add('hidden');
                bankBox?.classList.remove('hidden');
                totalsBox?.classList.remove('hidden');
                terbilangBox?.classList.remove('hidden');
                doReceiverBox?.classList.add('hidden');
                if (notesTitle) notesTitle.textContent = isEn ? 'Notes & Payment Terms:' : 'Catatan & Syarat Pembayaran:';
                if (notesInput && !notesInput.dataset.customEdited) {
                    notesInput.value = isEn
                        ? '1. Please state the Invoice Number on your bank transfer reference.\n2. Quality/weight complaints must be submitted within 24 hours of delivery with unboxing/temperature video proof.'
                        : '1. Harap cantumkan Nomor Invoice pada berita acara transfer.\n2. Komplain kualitas/timbangan maksimal 1x24 jam setelah barang diterima dengan bukti video unboxing/suhu.';
                    autoResizeTextarea(notesInput);
                }
                recalculateAll();
            }

            renderItemsTable();
            if (window.lucide) window.lucide.createIcons();
        }

        function formatCurrency(num, currency = getCurrentCurrency()) {
            const val = Number(num) || 0;
            if (currency === 'USD') {
                return '$ ' + val.toLocaleString('en-US', {
                    minimumFractionDigits: val % 1 !== 0 ? 2 : 0,
                    maximumFractionDigits: 2
                });
            }
            return 'Rp ' + Math.round(val).toLocaleString('id-ID');
        }

        function formatRupiah(num) {
            return formatCurrency(num, getCurrentCurrency());
        }

        function parseCurrencyNumber(rawStr, currency = getCurrentCurrency()) {
            if (!rawStr) return 0;
            if (currency === 'USD') {
                const cleaned = String(rawStr).replace(/[^0-9.]/g, '');
                const parts = cleaned.split('.');
                const normalized = parts.length > 1 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
                return Math.max(0, parseFloat(normalized) || 0);
            }
            const digits = String(rawStr).replace(/\D/g, '');
            return parseInt(digits, 10) || 0;
        }

        function formatPlainNumber(num, currency = getCurrentCurrency()) {
            const val = Number(num) || 0;
            if (currency === 'USD') {
                return val.toLocaleString('en-US', {
                    minimumFractionDigits: val % 1 !== 0 ? 2 : 0,
                    maximumFractionDigits: 2
                });
            }
            return Math.round(val).toLocaleString('id-ID');
        }

        function resizeNumericInput(el) {
            if (!el) return;
            const len = Math.max(4, String(el.value || '0').length + 1);
            el.style.width = len + 'ch';
        }

        function handleNumberInput(el) {
            const currency = getCurrentCurrency();
            if (currency === 'USD') {
                let raw = el.value.replace(/[^0-9.]/g, '');
                const dotIndex = raw.indexOf('.');
                if (dotIndex !== -1) {
                    const intPart = raw.slice(0, dotIndex);
                    const decPart = raw.slice(dotIndex + 1).replace(/\./g, '').slice(0, 2);
                    const formattedInt = intPart ? parseInt(intPart, 10).toLocaleString('en-US') : '0';
                    el.value = formattedInt + '.' + decPart;
                } else {
                    const num = parseInt(raw, 10) || 0;
                    el.value = raw === '' ? '' : num.toLocaleString('en-US');
                }
            } else {
                const digits = el.value.replace(/\D/g, '');
                const num = parseInt(digits, 10) || 0;
                el.value = digits === '' ? '' : num.toLocaleString('id-ID');
            }
            resizeNumericInput(el);
            recalculateAll();
        }

        function formatNumberBlur(el) {
            const currency = getCurrentCurrency();
            const val = parseCurrencyNumber(el.value, currency);
            el.value = formatPlainNumber(val, currency);
            resizeNumericInput(el);
            recalculateAll();
        }

        function changeCurrency() {
            const currency = getCurrentCurrency();
            const prefix = currency === 'USD' ? '$' : 'Rp';

            document.querySelectorAll('.currency-prefix').forEach(el => {
                el.textContent = prefix;
            });

            ['input-discount', 'input-adjustment', 'input-freight', 'input-dp'].forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    const num = parseCurrencyNumber(el.value, currency === 'USD' ? 'IDR' : 'USD');
                    el.value = formatPlainNumber(num, currency);
                    resizeNumericInput(el);
                }
            });

            renderItemsTable();
            recalculateAll();
        }

        function resetChecklistToDefault() {
            Object.entries(DEFAULT_CHECKLIST_STATE).forEach(([id, isChecked]) => {
                const el = document.getElementById(id);
                if (el) el.checked = Boolean(isChecked);
            });
            onChecklistOptionChange();
            toggleDueDateRow();
            togglePoRow();
            toggleShippingSection();
            toggleMcNetColumns();
            toggleNetWeightColumns();
            toggleContainerLampiran();
            recalculateAll();
            saveDraftState();
            showToast('Checklist komponen dikembalikan ke pengaturan awal.', 'info');
        }

        function syncTablePrintCorners() {
            document.querySelectorAll('.print-edge-right, .print-edge-bottom, .print-corner-tl, .print-corner-tr, .print-corner-bl, .print-corner-br').forEach(el => {
                el.classList.remove('print-edge-right', 'print-edge-bottom', 'print-corner-tl', 'print-corner-tr', 'print-corner-bl', 'print-corner-br');
            });

            ['invoice-items-table', 'container-lampiran-table'].forEach(tableId => {
                const table = document.getElementById(tableId);
                if (!table) return;

                const isVisible = (cell) => {
                    if (!cell || cell.classList.contains('no-print') || cell.classList.contains('hidden')) return false;
                    if (cell.style && cell.style.display === 'none') return false;
                    return true;
                };

                const headRows = Array.from(table.querySelectorAll('thead tr')).filter(r => r.style.display !== 'none');
                headRows.forEach((tr, rIdx) => {
                    const visCells = Array.from(tr.children).filter(isVisible);
                    if (!visCells.length) return;
                    visCells[visCells.length - 1].classList.add('print-edge-right');
                    if (rIdx === 0) {
                        visCells[0].classList.add('print-corner-tl');
                        visCells[visCells.length - 1].classList.add('print-corner-tr');
                    }
                });

                const bodyRows = Array.from(table.querySelectorAll('tbody tr')).filter(r => r.style.display !== 'none');
                bodyRows.forEach((tr) => {
                    const visCells = Array.from(tr.children).filter(isVisible);
                    if (!visCells.length) return;
                    visCells[visCells.length - 1].classList.add('print-edge-right');
                });

                const footRows = Array.from(table.querySelectorAll('tfoot tr')).filter(r => r.style.display !== 'none');
                footRows.forEach((tr, rIdx) => {
                    const visCells = Array.from(tr.children).filter(isVisible);
                    if (!visCells.length) return;
                    visCells[visCells.length - 1].classList.add('print-edge-right');
                    if (rIdx === footRows.length - 1) {
                        visCells.forEach(c => c.classList.add('print-edge-bottom'));
                        visCells[0].classList.add('print-corner-bl');
                        visCells[visCells.length - 1].classList.add('print-corner-br');
                    }
                });
            });
        }

        function renderItemsTable() {
            const isEn = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');
            const tbody = document.getElementById('invoice-items-body');
            if (!tbody) return;
            tbody.innerHTML = '';

            const currency = getCurrentCurrency();
            const showNet = document.getElementById('toggle-mcnet') ? document.getElementById('toggle-mcnet').checked : true;
            const showNetWeight = document.getElementById('toggle-netweight') ? document.getElementById('toggle-netweight').checked : true;
            const showQty = document.getElementById('toggle-qty') ? document.getElementById('toggle-qty').checked : true;
            const qtyDisplayStyle = showQty ? '' : 'display: none;';
            const showUnit = document.getElementById('toggle-unit') ? document.getElementById('toggle-unit').checked : true;
            const unitDisplayStyle = showUnit ? '' : 'display: none;';
            const docMode = getCurrentDocMode();
            const showGrossWeight = docMode === 'PACKING_LIST';
            const showPriceCols = docMode === 'INVOICE' || docMode === 'PROFORMA_INVOICE' || docMode === 'PURCHASE_ORDER';
            const netDisplayStyle = showNet ? '' : 'display: none;';
            const netWeightDisplayStyle = showNetWeight ? '' : 'display: none;';
            const grossWeightDisplayStyle = showGrossWeight ? '' : 'display: none;';
            const priceDisplayStyle = showPriceCols ? '' : 'display: none;';

            document.querySelectorAll('#invoice-items-table .col-net').forEach(el => {
                el.style.display = showNet ? '' : 'none';
            });
            document.querySelectorAll('#invoice-items-table .col-netweight').forEach(el => {
                el.style.display = showNetWeight ? '' : 'none';
            });
            document.querySelectorAll('#invoice-items-table .col-qty').forEach(el => {
                el.style.display = showQty ? '' : 'none';
                el.classList.toggle('hidden', !showQty);
            });
            document.querySelectorAll('#invoice-items-table .col-unit').forEach(el => {
                el.style.display = showUnit ? '' : 'none';
                el.classList.toggle('hidden', !showUnit);
            });
            document.querySelectorAll('#invoice-items-table .col-grossweight').forEach(el => {
                el.style.display = showGrossWeight ? '' : 'none';
                el.classList.toggle('hidden', !showGrossWeight);
            });
            document.querySelectorAll('#invoice-items-table .col-price, #invoice-items-table .col-total').forEach(el => {
                el.style.display = showPriceCols ? '' : 'none';
                el.classList.toggle('hidden', !showPriceCols);
            });

            const footerLabelCell = document.querySelector('#invoice-items-footer tr td:first-child');
            if (footerLabelCell) {
                footerLabelCell.colSpan = 3;
            }
            const totalUnitCell = document.getElementById('table-total-unit-cell');
            if (totalUnitCell) {
                totalUnitCell.colSpan = 1;
                totalUnitCell.style.display = showUnit ? '' : 'none';
                totalUnitCell.classList.toggle('hidden', !showUnit);
            }
            const footerNetCell = document.querySelector('#invoice-items-footer td.col-net');
            if (footerNetCell) footerNetCell.style.display = showNet ? '' : 'none';
            const footerNetWeightCell = document.getElementById('table-total-netweight');
            if (footerNetWeightCell) footerNetWeightCell.style.display = showNetWeight ? '' : 'none';
            const footerGrossWeightCell = document.getElementById('table-total-grossweight');
            if (footerGrossWeightCell) {
                footerGrossWeightCell.style.display = showGrossWeight ? '' : 'none';
                footerGrossWeightCell.classList.toggle('hidden', !showGrossWeight);
            }
            document.querySelectorAll('#invoice-items-footer td.col-price, #invoice-items-footer td.col-total').forEach(el => {
                el.style.display = showPriceCols ? '' : 'none';
                el.classList.toggle('hidden', !showPriceCols);
            });

            const units = ['Box', 'MC', 'Kg', 'Ton', 'Pack', 'Ekor'];

            invoiceItems.forEach((product, pIdx) => {
                const variants = (product.variants && product.variants.length > 0)
                    ? product.variants
                    : [{ id: Date.now() + pIdx, spec: '', qty: 0, unit: 'Box', mcNet: 10, grossWeight: 0, price: 0 }];
                const rowSpan = variants.length;

                variants.forEach((variant, vIdx) => {
                    const isFirstVariant = vIdx === 0;
                    const rowTotal = calculateVariantRowTotal(variant);
                    const rowWeight = calculateVariantEffectiveWeight(variant);
                    const tr = document.createElement('tr');
                    tr.className = isFirstVariant
                        ? 'product-group-start transition-colors'
                        : 'variant-sub-row transition-colors';

                    const unitOptions = units.map(u =>
                        `<option value="${u}" ${variant.unit === u ? 'selected' : ''}>${u}</option>`
                    ).join('');

                    const qtyVal = Number(variant.qty) || 0;
                    const netVal = Number(variant.mcNet) || 0;
                    const grossVal = Number(variant.grossWeight) || 0;
                    const priceVal = Number(variant.price) || 0;

                    const displayQty = qtyVal > 0 ? qtyVal : '';
                    const displayNet = netVal > 0 ? netVal : '';
                    const displayGross = grossVal > 0 ? grossVal : '';
                    const displayManualNetWeight = rowWeight > 0 ? rowWeight : '';
                    const displayPrice = priceVal > 0 ? formatPlainNumber(priceVal, currency) : '';
                    const currencySymbol = currency === 'USD' ? '$' : 'Rp';

                    const descLen = Math.max(14, (product.name || '').length + 2);
                    const specLen = Math.max(7, (variant.spec || '').length + 2);
                    const qtyLen = Math.max(4, String(displayQty || '0').length + 2);
                    const netLen = Math.max(4, String(displayNet || '0').length + 2);
                    const grossLen = Math.max(5, String(displayGross || '0').length + 2);
                    const manualNwLen = Math.max(5, String(displayManualNetWeight || '0').length + 2);
                    const priceLen = Math.max(7, String(displayPrice || '0').length + 2);

                    const mergedCellsHtml = isFirstVariant ? `
                        <td rowspan="${rowSpan}" class="product-merged-cell col-compact-num py-1 px-2 text-center font-semibold text-slate-600 border border-slate-300 align-middle whitespace-nowrap">${pIdx + 1}</td>
                        <td rowspan="${rowSpan}" class="product-merged-cell col-desc py-1 px-2 text-center border border-slate-300 align-middle">
                            <div class="flex items-center justify-center gap-1.5">
                                <textarea rows="1" placeholder="${isEn ? 'Product name...' : 'Nama produk...'}" oninput="autoResizeTextarea(this); resizeTableInput(this, 14); updateProductName(${pIdx}, this.value)" style="width: ${descLen}ch; height: 28px;" class="no-print table-field-input min-w-[120px] max-w-full px-2 py-1 font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 text-center resize-y">${escapeHtml(product.name)}</textarea>
                                <button type="button" onclick="addVariantToProduct(${pIdx})" class="no-print shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold text-ocean-700 bg-ocean-50 hover:bg-ocean-100 border border-ocean-200/80 leading-none transition cursor-pointer" title="${isEn ? 'Add Spec/Size detail under this product' : 'Tambah rincian Spec/Size di bawah produk ini'}">
                                    <i data-lucide="plus" class="w-2.5 h-2.5"></i>
                                    <span>Size</span>
                                </button>
                            </div>
                            <div class="print-mirror-text hidden font-semibold text-slate-900 text-center whitespace-pre-wrap">${escapeHtml(product.name)}</div>
                        </td>
                    ` : '';

                    const deleteBtnTitle = rowSpan > 1
                        ? (isEn ? 'Remove this Spec/Size detail' : 'Hapus rincian Spec/Size ini')
                        : (isEn ? 'Delete this product' : 'Hapus produk ini');

                    tr.innerHTML = `
                        ${mergedCellsHtml}
                        <td class="col-spec col-equal-spec-group py-1 px-2 text-center border border-slate-300 align-middle">
                            <textarea rows="1" placeholder="Size / Spec" oninput="autoResizeTextarea(this); resizeTableInput(this, 7); updateVariant(${pIdx}, ${vIdx}, 'spec', this.value)" style="width: ${specLen}ch; height: 28px;" class="no-print table-field-input min-w-[68px] max-w-full px-1.5 py-1 text-slate-700 placeholder:text-slate-400 text-center overflow-hidden">${escapeHtml(variant.spec)}</textarea>
                            <div class="print-mirror-text hidden text-slate-700 text-center whitespace-pre-wrap">${escapeHtml(variant.spec)}</div>
                        </td>
                        <td style="${qtyDisplayStyle}" class="col-qty col-equal-spec-group ${showQty ? '' : 'hidden'} py-1 px-1.5 text-center border border-slate-300 align-middle whitespace-nowrap">
                            <input type="text" inputmode="decimal" value="${displayQty}" placeholder="-" title="Bisa pakai rumus, cth: =7+7+8+9+4" oninput="handleFormulaVariantInput(this, ${pIdx}, ${vIdx}, 'qty')" onblur="commitFormulaVariantInput(this, ${pIdx}, ${vIdx}, 'qty')" onkeydown="handleFormulaKeydown(event, ${pIdx}, ${vIdx}, 'qty')" style="width: ${qtyLen}ch;" class="no-print table-field-input min-w-[4ch] max-w-[14ch] px-1.5 py-1 text-center font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400">
                            <div class="print-mirror-text hidden text-center font-semibold text-slate-900 whitespace-nowrap">${qtyVal > 0 ? qtyVal.toLocaleString('id-ID') : '-'}</div>
                        </td>
                        <td style="${unitDisplayStyle}" class="col-unit col-equal-spec-group ${showUnit ? '' : 'hidden'} py-1 px-1.5 text-center border border-slate-300 align-middle whitespace-nowrap">
                            <select onchange="updateVariant(${pIdx}, ${vIdx}, 'unit', this.value)" class="no-print table-field-input px-1.5 py-1 text-center text-slate-700 cursor-pointer">
                                ${unitOptions}
                            </select>
                            <div class="print-mirror-text hidden text-center text-slate-700 whitespace-nowrap">${escapeHtml(variant.unit)}</div>
                        </td>
                        <td style="${netDisplayStyle}" class="col-net col-equal-spec-group py-1 px-1.5 text-center border border-slate-300 align-middle whitespace-nowrap">
                            ${(variant.unit === 'Kg' || variant.unit === 'Ton' || variant.unit === 'Ekor')
                                ? `<span class="no-print text-slate-400 text-[10.5px]">-</span><div class="print-mirror-text hidden text-center text-slate-400">-</div>`
                                : `<input type="text" inputmode="decimal" value="${displayNet}" placeholder="-" title="Bisa pakai rumus, cth: =10*2" oninput="handleFormulaVariantInput(this, ${pIdx}, ${vIdx}, 'mcNet')" onblur="commitFormulaVariantInput(this, ${pIdx}, ${vIdx}, 'mcNet')" onkeydown="handleFormulaKeydown(event, ${pIdx}, ${vIdx}, 'mcNet')" style="width: ${netLen}ch;" class="no-print table-field-input min-w-[4ch] max-w-[12ch] px-1.5 py-1 text-center text-slate-700 placeholder:text-slate-400">
                                   <div class="print-mirror-text hidden text-center text-slate-700 whitespace-nowrap">${netVal > 0 ? formatWeightNumber(netVal) : '-'}</div>`
                            }
                        </td>
                        <td id="row-netweight-${pIdx}-${vIdx}" style="${netWeightDisplayStyle}" class="col-netweight py-1 px-2 text-center font-medium text-slate-700 border border-slate-300 align-middle whitespace-nowrap">
                            ${(!showNet || variant.manualNetWeightEdited || variant.unit === 'Kg' || variant.unit === 'Ton' || variant.unit === 'Ekor')
                                ? `<div class="no-print inline-flex items-center justify-center gap-1">
                                       <input type="text" inputmode="decimal" value="${displayManualNetWeight}" placeholder="0" title="Bisa pakai rumus, cth: =7+7+8+9+4" oninput="handleFormulaVariantInput(this, ${pIdx}, ${vIdx}, 'manualNetWeight')" onblur="commitFormulaVariantInput(this, ${pIdx}, ${vIdx}, 'manualNetWeight')" onkeydown="handleFormulaKeydown(event, ${pIdx}, ${vIdx}, 'manualNetWeight')" style="width: ${manualNwLen}ch;" class="table-field-input min-w-[5ch] max-w-[14ch] px-1.5 py-1 text-center font-medium text-slate-800 placeholder:text-slate-300">
                                       <span class="text-slate-600">${variant.unit === 'Ekor' ? 'Ekor' : 'Kg'}</span>
                                   </div>
                                   <div class="print-mirror-text hidden text-center font-medium text-slate-700 whitespace-nowrap">${variant.unit === 'Ekor' ? `${formatWeightNumber(rowWeight)} Ekor` : `${formatWeightNumber(rowWeight)} Kg`}</div>`
                                : `<span class="netweight-static-val">${variant.unit === 'Ekor' ? `${formatWeightNumber(rowWeight)} Ekor` : `${formatWeightNumber(rowWeight)} Kg`}</span>`
                            }
                        </td>
                        <td id="row-grossweight-${pIdx}-${vIdx}" style="${grossWeightDisplayStyle}" class="col-grossweight ${showGrossWeight ? '' : 'hidden'} py-1 px-2 text-right font-medium text-slate-700 border border-slate-300 align-middle whitespace-nowrap">
                            <div class="no-print flex items-center justify-end gap-1 w-full">
                                <input type="text" inputmode="decimal" value="${displayGross}" placeholder="0" title="Bisa pakai rumus, cth: =7+7+8+9+4" oninput="handleFormulaVariantInput(this, ${pIdx}, ${vIdx}, 'grossWeight')" onblur="commitFormulaVariantInput(this, ${pIdx}, ${vIdx}, 'grossWeight')" onkeydown="handleFormulaKeydown(event, ${pIdx}, ${vIdx}, 'grossWeight')" style="width: ${grossLen}ch;" class="table-field-input min-w-[5ch] max-w-[14ch] px-1.5 py-1 text-right font-medium text-slate-800 placeholder:text-slate-300">
                                <span class="text-slate-600 shrink-0">${variant.unit === 'Ekor' ? 'Ekor' : 'Kg'}</span>
                            </div>
                            <div class="print-mirror-text hidden text-right font-medium text-slate-700 whitespace-nowrap">${variant.unit === 'Ekor' ? `${formatWeightNumber(grossVal)} Ekor` : `${formatWeightNumber(grossVal)} Kg`}</div>
                        </td>
                        <td style="${priceDisplayStyle}" class="col-price ${showPriceCols ? '' : 'hidden'} py-1 px-2 border border-slate-300 align-middle whitespace-nowrap">
                            <div class="no-print flex items-center justify-between gap-2 w-full">
                                <span class="text-slate-500 font-medium text-left shrink-0">${currencySymbol}</span>
                                <input type="text" value="${displayPrice}" placeholder="0" inputmode="decimal" oninput="resizeTableInput(this, 7); handleItemPriceInput(this, ${pIdx}, ${vIdx})" onblur="formatItemPriceBlur(this, ${pIdx}, ${vIdx})" style="width: ${priceLen}ch;" class="table-field-input flex-1 min-w-[6ch] px-1.5 py-1 text-right text-slate-800 placeholder:text-slate-300">
                            </div>
                            <div class="print-mirror-text hidden text-slate-800 whitespace-nowrap">
                                <span class="flex items-center justify-between gap-2 w-full">
                                    <span>${currencySymbol}</span>
                                    <span class="text-right">${formatPlainNumber(priceVal, currency)}</span>
                                </span>
                            </div>
                        </td>
                        <td id="row-total-${pIdx}-${vIdx}" style="${priceDisplayStyle}" class="col-total ${showPriceCols ? '' : 'hidden'} py-1 px-2 text-center font-bold text-slate-900 border border-slate-300 align-middle whitespace-nowrap">
                            <div class="flex items-center justify-between gap-2 w-full">
                                <span>${currencySymbol}</span>
                                <span class="text-right">${formatPlainNumber(rowTotal, currency)}</span>
                            </div>
                        </td>
                        <td class="no-print py-1 px-1.5 text-center border border-slate-300 align-middle whitespace-nowrap">
                            <button type="button" onclick="removeVariantOrProduct(${pIdx}, ${vIdx})" class="row-action-btn p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer" title="${deleteBtnTitle}">
                                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            });

            document.querySelectorAll('#invoice-items-body textarea').forEach(ta => {
                autoResizeTextarea(ta);
            });

            syncTablePrintCorners();
            if (window.lucide) window.lucide.createIcons();
            recalculateAll();
        }

        function handleItemPriceInput(el, pIdx, vIdx) {
            const currency = getCurrentCurrency();
            if (currency === 'USD') {
                let raw = el.value.replace(/[^0-9.]/g, '');
                const dotIndex = raw.indexOf('.');
                if (dotIndex !== -1) {
                    const intPart = raw.slice(0, dotIndex);
                    const decPart = raw.slice(dotIndex + 1).replace(/\./g, '').slice(0, 2);
                    const formattedInt = intPart ? parseInt(intPart, 10).toLocaleString('en-US') : '0';
                    el.value = formattedInt + '.' + decPart;
                } else {
                    const num = parseInt(raw, 10) || 0;
                    el.value = raw === '' ? '' : num.toLocaleString('en-US');
                }
            } else {
                const digits = el.value.replace(/\D/g, '');
                const num = parseInt(digits, 10) || 0;
                el.value = digits === '' ? '' : num.toLocaleString('id-ID');
            }
            const val = parseCurrencyNumber(el.value, currency);
            updateVariant(pIdx, vIdx, 'price', val);
        }

        function formatItemPriceBlur(el, pIdx, vIdx) {
            const currency = getCurrentCurrency();
            const val = parseCurrencyNumber(el.value, currency);
            el.value = val > 0 ? formatPlainNumber(val, currency) : '';
            resizeTableInput(el, 7);
            updateVariant(pIdx, vIdx, 'price', val);
        }

        function updateProductName(pIdx, value) {
            if (!invoiceItems[pIdx]) return;
            invoiceItems[pIdx].name = value;
            const tr = document.querySelectorAll('#invoice-items-body tr')[getRowOffsetForProduct(pIdx)];
            if (tr) {
                const mirror = tr.querySelector('.col-desc .print-mirror-text');
                if (mirror) mirror.textContent = value;
            }
            autoSyncContainerLampiranIfEnabled();
            saveDraftState();
        }

        function getRowOffsetForProduct(pIdx) {
            let offset = 0;
            for (let i = 0; i < pIdx; i++) {
                offset += (invoiceItems[i]?.variants?.length || 1);
            }
            return offset;
        }

        function updateVariant(pIdx, vIdx, field, value) {
            const product = invoiceItems[pIdx];
            if (!product || !product.variants || !product.variants[vIdx]) return;
            const variant = product.variants[vIdx];

            if (field === 'qty' || field === 'price' || field === 'mcNet' || field === 'manualNetWeight' || field === 'grossWeight') {
                const normalizedVal = (typeof value === 'string') ? value.replace(/,/g, '.') : value;
                const parsedVal = Math.max(0, parseFloat(normalizedVal) || 0);
                variant[field] = parsedVal;
                if (field === 'manualNetWeight') {
                    variant.manualNetWeightEdited = parsedVal > 0;
                }
            } else {
                variant[field] = value;
            }

            if (field === 'unit') {
                if (value === 'Kg' || value === 'Ton' || value === 'Ekor') {
                    variant.mcNet = 1;
                } else if (!variant.mcNet || variant.mcNet === 1) {
                    variant.mcNet = 10;
                }
                renderItemsTable();
                autoSyncContainerLampiranIfEnabled();
                saveDraftState();
                return;
            }

            const currency = getCurrentCurrency();
            const currencySymbol = currency === 'USD' ? '$' : 'Rp';
            const rowTotal = calculateVariantRowTotal(variant);
            const rowWeight = calculateVariantEffectiveWeight(variant);

            const totalCell = document.getElementById(`row-total-${pIdx}-${vIdx}`);
            if (totalCell) {
                totalCell.innerHTML = `
                    <div class="flex items-center justify-between gap-2 w-full">
                        <span>${currencySymbol}</span>
                        <span class="text-right">${formatPlainNumber(rowTotal, currency)}</span>
                    </div>
                `;
            }

            const weightCell = document.getElementById(`row-netweight-${pIdx}-${vIdx}`);
            if (weightCell) {
                const formattedWeightText = variant.unit === 'Ekor'
                    ? `${formatWeightNumber(rowWeight)} Ekor`
                    : `${formatWeightNumber(rowWeight)} Kg`;
                const staticSpan = weightCell.querySelector('.netweight-static-val');
                if (staticSpan) {
                    staticSpan.textContent = formattedWeightText;
                }
                if (field !== 'manualNetWeight' && !variant.manualNetWeightEdited) {
                    const manualInput = weightCell.querySelector('input[type="number"]');
                    if (manualInput) {
                        manualInput.value = rowWeight > 0 ? rowWeight : '';
                        resizeTableInput(manualInput, 5);
                    }
                }
                const mirrorDiv = weightCell.querySelector('.print-mirror-text');
                if (mirrorDiv) {
                    mirrorDiv.textContent = formattedWeightText;
                }
            }

            const grossCell = document.getElementById(`row-grossweight-${pIdx}-${vIdx}`);
            if (grossCell) {
                const grossVal = Number(variant.grossWeight) || 0;
                const mirrorDiv = grossCell.querySelector('.print-mirror-text');
                if (mirrorDiv) {
                    mirrorDiv.textContent = variant.unit === 'Ekor'
                        ? `${formatWeightNumber(grossVal)} Ekor`
                        : `${formatWeightNumber(grossVal)} Kg`;
                }
            }

            const rowIdx = getRowOffsetForProduct(pIdx) + vIdx;
            const tr = document.querySelectorAll('#invoice-items-body tr')[rowIdx];
            if (tr) {
                if (field === 'spec') {
                    const m = tr.querySelector('.col-spec .print-mirror-text');
                    if (m) m.textContent = value;
                } else if (field === 'qty') {
                    const m = tr.querySelector('.col-qty .print-mirror-text');
                    const q = Number(variant.qty) || 0;
                    if (m) m.textContent = q > 0 ? q.toLocaleString('id-ID') : '0';
                } else if (field === 'mcNet') {
                    const m = tr.querySelector('.col-net .print-mirror-text');
                    const n = Number(variant.mcNet) || 0;
                    if (m) m.textContent = n > 0 ? formatWeightNumber(n) : '0';
                } else if (field === 'price') {
                    const m = tr.querySelector('.col-price .print-mirror-text');
                    const p = Number(variant.price) || 0;
                    if (m) {
                        m.innerHTML = `
                            <span class="flex items-center justify-between gap-2 w-full">
                                <span>${currencySymbol}</span>
                                <span class="text-right">${formatPlainNumber(p, currency)}</span>
                            </span>
                        `;
                    }
                }
            }

            recalculateAll();
            if (field === 'spec' || field === 'qty' || field === 'unit') {
                autoSyncContainerLampiranIfEnabled();
            }
            saveDraftState();
        }

        function addItemRow() {
            const now = Date.now();
            invoiceItems.push({
                id: now,
                name: '',
                variants: [
                    { id: now + 1, spec: '', qty: 0, unit: 'Box', mcNet: 10, grossWeight: 0, price: 0 }
                ]
            });
            renderItemsTable();
            autoSyncContainerLampiranIfEnabled();
            saveDraftState();
        }

        function addVariantToProduct(pIdx) {
            const product = invoiceItems[pIdx];
            if (!product) return;
            const lastVariant = product.variants[product.variants.length - 1];
            product.variants.push({
                id: Date.now() + Math.random(),
                spec: '',
                qty: 0,
                unit: lastVariant ? lastVariant.unit : 'Box',
                mcNet: lastVariant ? lastVariant.mcNet : 10,
                grossWeight: 0,
                price: lastVariant ? lastVariant.price : 0
            });
            renderItemsTable();
            autoSyncContainerLampiranIfEnabled();
            saveDraftState();
        }

        function removeVariantOrProduct(pIdx, vIdx) {
            const product = invoiceItems[pIdx];
            if (!product) return;

            if (product.variants.length > 1) {
                product.variants.splice(vIdx, 1);
                renderItemsTable();
                autoSyncContainerLampiranIfEnabled();
                saveDraftState();
                return;
            }

            if (invoiceItems.length <= 1) {
                invoiceItems = [{
                    id: Date.now(),
                    name: '',
                    variants: [{ id: Date.now() + 1, spec: '', qty: 0, unit: 'Box', mcNet: 10, grossWeight: 0, price: 0 }]
                }];
                renderItemsTable();
                autoSyncContainerLampiranIfEnabled();
                saveDraftState();
                return;
            }

            invoiceItems.splice(pIdx, 1);
            renderItemsTable();
            autoSyncContainerLampiranIfEnabled();
            saveDraftState();
        }

        function handleTotalUnitChange(unitVal) {
            const printSpan = document.getElementById('table-total-unit-print');
            if (printSpan) printSpan.textContent = unitVal;
            recalculateAll();
        }

        
        function autoResizeAdjustmentNote(el) {
            if (!el) return;
            el.style.width = '100%';
            el.style.height = 'auto';
            el.style.height = Math.max(16, el.scrollHeight) + 'px';
        }

        function recalculateAll() {
            const currency = getCurrentCurrency();
            const showNetWeight = document.getElementById('toggle-netweight') ? document.getElementById('toggle-netweight').checked : true;
            let subtotal = 0;
            let totalQty = 0;
            let totalKg = 0;
            let totalGrossKg = 0;

            invoiceItems.forEach(product => {
                (product.variants || []).forEach(variant => {
                    subtotal += calculateVariantRowTotal(variant);
                    totalQty += (Number(variant.qty) || 0);
                    if (showNetWeight && variant.unit !== 'Ekor') {
                        totalKg += calculateVariantEffectiveWeight(variant);
                    }
                    totalGrossKg += (Number(variant.grossWeight) || 0);
                });
            });

            const totalQtyEl = document.getElementById('table-total-qty');
            const totalUnitSelect = document.getElementById('table-total-unit');
            const totalUnitPrint = document.getElementById('table-total-unit-print');
            const totalNetWeightEl = document.getElementById('table-total-netweight');
            const totalGrossWeightEl = document.getElementById('table-total-grossweight');
            const totalSubEl = document.getElementById('table-total-subtotal');

            const selectedTotalUnit = totalUnitSelect ? totalUnitSelect.value : 'Box';
            if (totalUnitPrint) totalUnitPrint.textContent = selectedTotalUnit;

            if (totalQtyEl) totalQtyEl.textContent = formatWeightNumber(totalQty);
            if (totalNetWeightEl) totalNetWeightEl.textContent = `${formatWeightNumber(totalKg)} Kg`;
            if (totalGrossWeightEl) totalGrossWeightEl.textContent = `${formatWeightNumber(totalGrossKg)} Kg`;
            if (totalSubEl) {
                const subSymbol = currency === 'USD' ? '$' : 'Rp';
                totalSubEl.innerHTML = `<div class="flex items-center justify-between gap-2 w-full"><span>${subSymbol}</span><span class="text-right">${formatPlainNumber(subtotal, currency)}</span></div>`;
            }

            const includeDiscount = document.getElementById('toggle-discount')?.checked;
            const rowDiscount = document.getElementById('row-discount');
            let discountAmount = 0;

            if (includeDiscount) {
                rowDiscount?.classList.remove('hidden');
                rowDiscount?.classList.add('flex');
                discountAmount = parseCurrencyNumber(document.getElementById('input-discount')?.value, currency);
            } else {
                rowDiscount?.classList.add('hidden');
                rowDiscount?.classList.remove('flex');
                discountAmount = 0;
            }

            const includeFreight = document.getElementById('toggle-freight')?.checked;
            const rowFreight = document.getElementById('row-freight');
            let freightCost = 0;

            if (includeFreight) {
                rowFreight?.classList.remove('hidden');
                rowFreight?.classList.add('flex');
                freightCost = parseCurrencyNumber(document.getElementById('input-freight')?.value, currency);
            } else {
                rowFreight?.classList.add('hidden');
                rowFreight?.classList.remove('flex');
                freightCost = 0;
            }

            const includeAdjustment = document.getElementById('toggle-adjustment')?.checked;
            const rowAdjustment = document.getElementById('row-adjustment');
            let adjustmentAmount = 0;

            if (includeAdjustment) {
                rowAdjustment?.classList.remove('hidden');
                rowAdjustment?.classList.add('flex');
                autoResizeAdjustmentNote(document.getElementById('input-adjustment-note'));
                adjustmentAmount = parseCurrencyNumber(document.getElementById('input-adjustment')?.value, currency);
            } else {
                rowAdjustment?.classList.add('hidden');
                rowAdjustment?.classList.remove('flex');
                adjustmentAmount = 0;
            }
            const adjustmentNote = (document.getElementById('input-adjustment-note')?.value || '').trim();

            const dpp = Math.max(0, subtotal - discountAmount - adjustmentAmount + freightCost);

            const includePpn = document.getElementById('toggle-ppn')?.checked;
            const rowPpn = document.getElementById('row-ppn');
            let ppnAmount = 0;

            if (includePpn) {
                rowPpn?.classList.remove('hidden');
                rowPpn?.classList.add('flex');
                ppnAmount = currency === 'USD'
                    ? Number((dpp * 0.11).toFixed(2))
                    : Math.round(dpp * 0.11);
            } else {
                rowPpn?.classList.add('hidden');
                rowPpn?.classList.remove('flex');
                ppnAmount = 0;
            }

            const grandTotal = currency === 'USD'
                ? Number((dpp + ppnAmount).toFixed(2))
                : dpp + ppnAmount;

            const includeDp = document.getElementById('toggle-dp')?.checked;
            const rowDp = document.getElementById('row-dp');
            const rowBalance = document.getElementById('row-balance-due');
            let dpAmount = 0;

            if (includeDp) {
                rowDp?.classList.remove('hidden');
                rowDp?.classList.add('flex');
                rowBalance?.classList.remove('hidden');
                rowBalance?.classList.add('flex');
                dpAmount = parseCurrencyNumber(document.getElementById('input-dp')?.value, currency);
            } else {
                rowDp?.classList.add('hidden');
                rowDp?.classList.remove('flex');
                rowBalance?.classList.add('hidden');
                rowBalance?.classList.remove('flex');
                dpAmount = 0;
            }

            const balanceDue = Math.max(0, grandTotal - dpAmount);

            const sumSubEl = document.getElementById('summary-subtotal');
            const sumPpnEl = document.getElementById('summary-ppn');
            const sumGrandEl = document.getElementById('summary-grandtotal');
            const sumBalEl = document.getElementById('summary-balance');
            const balLabelEl = document.getElementById('label-balance-due');
            const balPrefixEl = document.getElementById('balance-prefix');

            if (sumSubEl) sumSubEl.textContent = formatPlainNumber(subtotal, currency);
            if (sumPpnEl) sumPpnEl.textContent = formatPlainNumber(ppnAmount, currency);
            if (sumGrandEl) sumGrandEl.textContent = formatPlainNumber(grandTotal, currency);

            if (includeDp) {
                const isEnBal = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');
                const currPrefix = currency === 'USD' ? '$' : 'Rp';
                if (dpAmount > grandTotal) {
                    const overpayment = dpAmount - grandTotal;
                    if (balLabelEl) balLabelEl.textContent = isEnBal ? 'Overpayment' : 'Kelebihan Bayar';
                    if (balPrefixEl) balPrefixEl.textContent = currPrefix;
                    if (sumBalEl) sumBalEl.textContent = formatPlainNumber(overpayment, currency);
                    rowBalance?.classList.remove('text-ocean-700');
                    rowBalance?.classList.add('text-emerald-700');
                } else if (dpAmount === grandTotal && grandTotal > 0) {
                    if (balLabelEl) balLabelEl.textContent = isEnBal ? 'Payment Status' : 'Status Pelunasan';
                    if (balPrefixEl) balPrefixEl.textContent = '';
                    if (sumBalEl) sumBalEl.textContent = isEnBal ? 'PAID' : 'LUNAS (PAID)';
                    rowBalance?.classList.remove('text-ocean-700');
                    rowBalance?.classList.add('text-emerald-700');
                } else {
                    if (balLabelEl) balLabelEl.textContent = isEnBal ? 'Balance Due' : 'Sisa Tagihan (Balance Due)';
                    if (balPrefixEl) balPrefixEl.textContent = currPrefix;
                    if (sumBalEl) sumBalEl.textContent = formatPlainNumber(balanceDue, currency);
                    rowBalance?.classList.remove('text-emerald-700');
                    rowBalance?.classList.add('text-ocean-700');
                }
            }

            const terbilangEl = document.getElementById('terbilang-text');
            if (terbilangEl) {
                if (getCurrentDocMode() === 'RECEIPT') {
                    const statusVal = document.getElementById('inv-status')?.value || 'Belum Lunas';
                    const receiptVal = (statusVal === 'DP / Sebagian' && dpAmount > 0) ? dpAmount : grandTotal;
                    terbilangEl.textContent = formatTerbilangWithCurrency(receiptVal, currency);
                    const amountEl = document.getElementById('receipt-amount-display');
                    if (amountEl) amountEl.textContent = formatCurrency(receiptVal, currency);
                } else {
                    const terbilangAmount = (includeDp && dpAmount > 0 && balanceDue > 0) ? balanceDue : grandTotal;
                    terbilangEl.textContent = formatTerbilangWithCurrency(terbilangAmount, currency);
                }
            }

            return { subtotal, discountAmount, adjustmentAmount, adjustmentNote, freightCost, ppnAmount, grandTotal, dpAmount, balanceDue, currency };
        }

        function numberToEnglishWords(n) {
            n = Math.floor(Math.abs(Number(n) || 0));
            if (n === 0) return 'Zero';
            const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
                'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
            const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
            function chunk(num) {
                if (num < 20) return ones[num];
                if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
                if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' ' + chunk(num % 100) : '');
                if (num < 1e6) return chunk(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + chunk(num % 1000) : '');
                if (num < 1e9) return chunk(Math.floor(num / 1e6)) + ' Million' + (num % 1e6 ? ' ' + chunk(num % 1e6) : '');
                if (num < 1e12) return chunk(Math.floor(num / 1e9)) + ' Billion' + (num % 1e9 ? ' ' + chunk(num % 1e9) : '');
                return chunk(Math.floor(num / 1e12)) + ' Trillion' + (num % 1e12 ? ' ' + chunk(num % 1e12) : '');
            }
            return chunk(n).trim();
        }

        function formatTerbilangWithCurrency(amount, currency = getCurrentCurrency()) {
            const val = Number(amount) || 0;
            const isEn = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en');
            if (isEn) {
                if (currency === 'USD') {
                    const wholeDollars = Math.floor(val);
                    const cents = Math.round((val - wholeDollars) * 100);
                    const dollarText = numberToEnglishWords(wholeDollars) + ' US Dollars';
                    if (cents > 0) return `${dollarText} and ${numberToEnglishWords(cents)} Cents`;
                    return dollarText;
                }
                if (currency === 'CNY') {
                    return numberToEnglishWords(Math.round(val)) + ' Chinese Yuan';
                }
                return numberToEnglishWords(Math.round(val)) + ' Rupiah';
            }
            if (currency === 'USD') {
                const wholeDollars = Math.floor(val);
                const cents = Math.round((val - wholeDollars) * 100);
                const dollarText = terbilang(wholeDollars) + ' Dolar Amerika Serikat';
                if (cents > 0) {
                    return `${dollarText} ${terbilang(cents)} Sen`;
                }
                return dollarText;
            }
            if (currency === 'CNY') {
                return terbilang(Math.round(val)) + ' Yuan Tiongkok';
            }
            return terbilang(Math.round(val)) + ' Rupiah';
        }

        function terbilang(angka) {
            angka = Math.floor(Math.abs(Number(angka) || 0));
            if (angka === 0) return 'Nol';

            const bilangan = [
                '', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima',
                'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'
            ];

            function convert(n) {
                if (n < 12) return bilangan[n];
                if (n < 20) return convert(n - 10) + ' Belas';
                if (n < 100) return convert(Math.floor(n / 10)) + ' Puluh' + (n % 10 !== 0 ? ' ' + convert(n % 10) : '');
                if (n < 200) return 'Seratus' + (n - 100 !== 0 ? ' ' + convert(n - 100) : '');
                if (n < 1000) return convert(Math.floor(n / 100)) + ' Ratus' + (n % 100 !== 0 ? ' ' + convert(n % 100) : '');
                if (n < 2000) return 'Seribu' + (n - 1000 !== 0 ? ' ' + convert(n - 1000) : '');
                if (n < 1000000) return convert(Math.floor(n / 1000)) + ' Ribu' + (n % 1000 !== 0 ? ' ' + convert(n % 1000) : '');
                if (n < 1000000000) return convert(Math.floor(n / 1000000)) + ' Juta' + (n % 1000000 !== 0 ? ' ' + convert(n % 1000000) : '');
                if (n < 1000000000000) return convert(Math.floor(n / 1000000000)) + ' Miliar' + (n % 1000000000 !== 0 ? ' ' + convert(n % 1000000000) : '');
                return convert(Math.floor(n / 1000000000000)) + ' Triliun' + (n % 1000000000000 !== 0 ? ' ' + convert(n % 1000000000000) : '');
            }

            return convert(angka).trim();
        }

        // =====================================================================
        // 3. TANDA TANGAN & PENGATURAN REKENING BANK
        // =====================================================================
        function handleTtdAsliUpload(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                const dataUrl = e.target.result;
                applyTtdAsli(dataUrl);
                try {
                    localStorage.setItem(STORAGE_KEYS.TTD_ASLI, dataUrl);
                } catch (err) {
                    console.warn('Gambar TTD terlalu besar untuk localStorage:', err);
                }
                showToast('Gambar Tanda Tangan & Stempel berhasil diperbarui.', 'success');
            };
            reader.readAsDataURL(file);
        }

        function applyTtdAsli(dataUrl) {
            const img = document.getElementById('ttd-asli-img');
            const fallbackBtn = document.getElementById('ttd-fallback-btn');
            if (img) {
                img.src = dataUrl;
                img.classList.remove('hidden');
            }
            if (fallbackBtn) {
                fallbackBtn.classList.add('hidden');
                fallbackBtn.classList.remove('flex');
            }
        }

        async function saveBankSettings() {
            const settings = {
                bankName: document.getElementById('bank-name').value.trim(),
                bankSwift: document.getElementById('bank-swift').value.trim(),
                bankAccount: document.getElementById('bank-account').value.trim(),
                bankHolder: document.getElementById('bank-holder').value.trim(),
                signName: document.getElementById('sign-name').value.trim(),
                signTitle: document.getElementById('sign-title').value.trim(),
                compAddress: document.getElementById('comp-address').value.trim(),
                compPhone: document.getElementById('comp-phone').value.trim(),
                compEmail: document.getElementById('comp-email').value.trim(),
                compWebsite: (document.getElementById('comp-website')?.value || 'marindojayamaros.com').trim()
            };
            if (window.CloudBridge && window.CloudBridge.isReady()) {
                try {
                    await window.CloudBridge.saveBankSettings(settings);
                    showToast('Pengaturan rekening & identitas tersimpan!', 'success');
                } catch (err) {
                    showToast('Gagal menyimpan pengaturan: ' + err.message, 'error');
                }
            } else {
                showToast('Silakan masuk (Login) terlebih dahulu.', 'warning');
            }
        }

        function applyBankSettingsObject(s) {
            if (!s || typeof s !== 'object') return;
            if (s.bankName) document.getElementById('bank-name').value = s.bankName;
            if (s.bankSwift) document.getElementById('bank-swift').value = s.bankSwift;
            if (s.bankAccount) {
                const bankAccEl = document.getElementById('bank-account');
                bankAccEl.value = s.bankAccount;
                autoResizeTextarea(bankAccEl);
            }
            if (s.bankHolder) document.getElementById('bank-holder').value = s.bankHolder;
            if (s.signName) document.getElementById('sign-name').value = s.signName;
            if (s.signTitle) document.getElementById('sign-title').value = s.signTitle;
            if (s.compAddress) {
                const compAddrEl = document.getElementById('comp-address');
                compAddrEl.value = s.compAddress;
                autoResizeTextarea(compAddrEl);
            }
            if (s.compPhone) document.getElementById('comp-phone').value = s.compPhone;
            if (s.compEmail) document.getElementById('comp-email').value = s.compEmail;
            if (s.compWebsite && document.getElementById('comp-website')) document.getElementById('comp-website').value = s.compWebsite;
        }

        function loadBankSettings() {
            if (window.CloudBridge && window.CloudBridge.isReady()) {
                applyBankSettingsObject(window.CloudBridge.getBankSettings());
            }
        }

        // =====================================================================
        // 4. DATABASE BUYER / CUSTOMER & MASTER PRODUK
        // =====================================================================
        function getBuyersList() {
            return window.CloudBridge ? window.CloudBridge.getBuyers() : [];
        }

        function updateBuyerBadge() {
            const list = getBuyersList();
            const badge = document.getElementById('buyer-badge');
            if (badge) badge.textContent = list.length;
        }

        function populateBuyerDropdown(selectedId = '') {
            const select = document.getElementById('buyer-quick-select');
            if (!select) return;

            const currentVal = selectedId || select.value;
            const buyers = getBuyersList();

            select.innerHTML = '<option value="">-- Database Buyer --</option>';
            buyers.forEach(b => {
                const opt = document.createElement('option');
                opt.value = b.id;
                opt.textContent = b.name;
                select.appendChild(opt);
            });

            if (currentVal && buyers.some(b => String(b.id) === String(currentVal))) {
                select.value = currentVal;
            }
        }

        function applySelectedBuyer(buyerId) {
            if (!buyerId) return;
            const buyer = getBuyersList().find(b => String(b.id) === String(buyerId));
            if (!buyer) return;

            document.getElementById('cust-name').value = buyer.name || '';
            const addrEl = document.getElementById('cust-address');
            if (addrEl) {
                addrEl.value = buyer.address || '';
                autoResizeTextarea(addrEl);
            }
            document.getElementById('cust-contact').value = buyer.contact || '';

            updateReceiptPreviewData();
            syncContainerLampiranMeta();
            saveDraftState();
            showToast(`Data buyer "${buyer.name}" berhasil diterapkan ke invoice.`, 'info');
        }

        async function saveCurrentBuyerQuick() {
            const name = document.getElementById('cust-name').value.trim();
            if (!name) {
                showToast('Isi Nama Customer terlebih dahulu sebelum menyimpan ke Database Buyer.', 'warning');
                document.getElementById('cust-name').focus();
                return;
            }

            if (!window.CloudBridge || !window.CloudBridge.isReady()) {
                showToast('Silakan masuk (Login) untuk menyimpan buyer.', 'warning');
                return;
            }

            const buyers = getBuyersList();
            const existing = buyers.find(b => b.name.toLowerCase() === name.toLowerCase());
            const buyerObj = {
                id: existing ? existing.id : Date.now(),
                name,
                address: document.getElementById('cust-address').value.trim(),
                contact: document.getElementById('cust-contact').value.trim(),
                updatedAt: new Date().toISOString()
            };

            try {
                await window.CloudBridge.saveBuyer(buyerObj);
                showToast(`Data buyer "${name}" berhasil disimpan!`, 'success');
            } catch (err) {
                showToast('Gagal menyimpan buyer: ' + err.message, 'error');
            }
        }

        async function handleSaveBuyerForm(event) {
            event.preventDefault();
            const name = document.getElementById('buyer-form-name').value.trim();
            if (!name) {
                showToast('Nama Perusahaan / Buyer wajib diisi.', 'warning');
                return;
            }

            const editId = document.getElementById('buyer-edit-id').value;
            const buyers = getBuyersList();
            const existingById = editId ? buyers.find(b => String(b.id) === String(editId)) : null;

            const buyerData = {
                id: existingById ? existingById.id : Date.now(),
                name,
                address: document.getElementById('buyer-form-address').value.trim(),
                contact: document.getElementById('buyer-form-contact').value.trim(),
                updatedAt: new Date().toISOString()
            };

            try {
                await window.CloudBridge.saveBuyer(buyerData);
                updateBuyerBadge();
                populateBuyerDropdown(buyerData?.id || "");
                renderBuyersTable();
                resetBuyerForm();
                showToast(existingById ? `Data buyer "${name}" diperbarui!` : `Buyer "${name}" ditambahkan!`, 'success');
            } catch (err) {
                showToast('Gagal menyimpan buyer: ' + err.message, 'error');
            }
        }

        function editBuyerRecord(buyerId) {
            const buyer = getBuyersList().find(b => String(b.id) === String(buyerId));
            if (!buyer) return;

            document.getElementById('buyer-edit-id').value = buyer.id;
            document.getElementById('buyer-form-name').value = buyer.name || '';
            document.getElementById('buyer-form-address').value = buyer.address || '';
            document.getElementById('buyer-form-contact').value = buyer.contact || '';

            document.getElementById('buyer-form-title').innerHTML = `
                <i data-lucide="user-cog" class="w-4 h-4 text-ocean-600"></i>
                <span>Edit Data Buyer</span>
            `;
            document.getElementById('buyer-submit-text').textContent = 'Simpan Perubahan';
            document.getElementById('btn-cancel-edit-buyer').classList.remove('hidden');
            if (window.lucide) window.lucide.createIcons();
            document.getElementById('buyer-form-name').focus();
        }

        function resetBuyerForm() {
            document.getElementById('buyer-form')?.reset();
            document.getElementById('buyer-edit-id').value = '';
            document.getElementById('buyer-form-title').innerHTML = `
                <i data-lucide="user-plus" class="w-4 h-4 text-ocean-600"></i>
                <span>Tambah Buyer Baru</span>
            `;
            document.getElementById('buyer-submit-text').textContent = 'Simpan ke Database';
            document.getElementById('btn-cancel-edit-buyer').classList.add('hidden');
            if (window.lucide) window.lucide.createIcons();
        }

        function useBuyerInInvoice(buyerId) {
            switchTab('editor');
            populateBuyerDropdown(buyerId);
            applySelectedBuyer(buyerId);
        }

        function deleteBuyerRecord(buyerId) {
            const buyer = getBuyersList().find(b => String(b.id) === String(buyerId));
            if (!buyer) return;

            openConfirmModal(
                'Hapus Data Buyer?',
                `Apakah Anda yakin ingin menghapus "${buyer.name}" dari Database Buyer?`,
                async () => {
                    if (!window.CloudBridge || !window.CloudBridge.isReady()) return;
                    try {
                        await window.CloudBridge.deleteBuyer(buyerId);
                        if (String(document.getElementById('buyer-edit-id')?.value || '') === String(buyerId)) {
                            resetBuyerForm();
                        }
                        updateBuyerBadge();
                        populateBuyerDropdown();
                        renderBuyersTable();
                        showToast(`Buyer "${buyer.name}" dihapus.`, 'info');
                    } catch (err) {
                        showToast('Gagal menghapus buyer: ' + err.message, 'error');
                    }
                }
            );
        }

        function renderBuyersTable() {
            const tbody = document.getElementById('buyers-table-body');
            const emptyState = document.getElementById('buyers-empty-state');
            if (!tbody) return;

            const search = (document.getElementById('buyer-search')?.value || '').toLowerCase().trim();
            const list = getBuyersList();

            const filtered = list.filter(b => {
                if (!search) return true;
                return (b.name || '').toLowerCase().includes(search) ||
                       (b.address || '').toLowerCase().includes(search) ||
                       (b.contact || '').toLowerCase().includes(search);
            });

            tbody.innerHTML = '';

            if (filtered.length === 0) {
                emptyState?.classList.remove('hidden');
                return;
            }
            emptyState?.classList.add('hidden');

            filtered.forEach(buyer => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50/90 transition';
                const isEnB = invoiceLang === 'en';
                tr.innerHTML = `
                    <td class="py-3.5 px-4 align-top">
                        <p class="font-bold text-navy-950 text-sm">${escapeHtml(buyer.name)}</p>
                        <p class="text-xs text-slate-500 mt-0.5 leading-snug">${escapeHtml(buyer.address || (isEnB ? 'Address not set' : 'Alamat belum diisi'))}</p>
                    </td>
                    <td class="py-3.5 px-4 align-top text-xs space-y-1">
                        <div class="text-slate-700 font-medium">${escapeHtml(buyer.contact || '-')}</div>
                    </td>
                    <td class="py-3.5 px-4 align-top text-center">
                        <div class="inline-flex items-center justify-center gap-1.5">
                            <button type="button" onclick="useBuyerInInvoice('${buyer.id}')" class="px-2.5 py-1.5 rounded-lg bg-ocean-50 hover:bg-ocean-600 text-ocean-700 hover:text-white text-xs font-semibold border border-ocean-200 transition cursor-pointer" title="${isEnB ? 'Use this Buyer in Invoice' : 'Gunakan Buyer ini di Invoice'}">
                                ${isEnB ? 'Use' : 'Pakai'}
                            </button>
                            <button type="button" onclick="editBuyerRecord('${buyer.id}')" class="p-1.5 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-200/70 transition cursor-pointer" title="${isEnB ? 'Edit Buyer Data' : 'Edit Data Buyer'}">
                                <i data-lucide="pencil" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="deleteBuyerRecord('${buyer.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="${isEnB ? 'Delete Buyer' : 'Hapus Buyer'}">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            if (window.lucide) window.lucide.createIcons();
        }

        // =====================================================================
        // 4B. KATALOG MASTER PRODUK PERIKANAN
        // =====================================================================
        function getProductsList() {
            const base = window.CloudBridge ? (window.CloudBridge.getProducts() || []) : [];
            let local = [];
            try {
                const raw = localStorage.getItem('mjm_invoice_products_v1');
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) local = parsed;
                }
            } catch (e) {}

            // Ambil master data barang terbaru langsung dari StockPack sebagai sumber utama
            let spProducts = [];
            try {
                const rawSp = localStorage.getItem('stokpack_inventory_v1');
                if (rawSp) {
                    const sp = JSON.parse(rawSp);
                    if (sp && Array.isArray(sp.products)) spProducts = sp.products;
                }
            } catch (e) {}

            const invMeta = base.concat(local);

            // Jika StockPack memiliki master data barang, jadikan StockPack sebagai sumber utama
            // sehingga item lama/duplikat yang sudah dihapus di StockPack tidak muncul lagi di Invoice.
            if (spProducts.length > 0) {
                const invById = new Map();
                const invByKey = new Map();
                const invByNameSize = new Map();

                invMeta.forEach(p => {
                    if (!p) return;
                    const pId = String(p.id || '').trim();
                    const spRefId = String(p.stockpackId || '').trim();
                    const pName = String(p.name || p.nama || '').trim().toLowerCase();
                    const pSpec = String(p.spec || p.size || '').trim().toLowerCase();
                    const pCode = String(p.code || '').trim().toLowerCase();
                    const pNotes = String(p.notes || '').trim().toLowerCase();
                    if (!pName) return;

                    const pickBest = (existing, candidate) => {
                        if (!existing) return candidate;
                        const ePrice = Number(existing.price || 0);
                        const cPrice = Number(candidate.price || 0);
                        if (cPrice > 0 && ePrice <= 0) return candidate;
                        return existing;
                    };

                    if (pId) invById.set(pId, pickBest(invById.get(pId), p));
                    if (spRefId) invById.set(spRefId, pickBest(invById.get(spRefId), p));
                    const fullKey = pName + '|' + pSpec + '|' + pCode + '|' + pNotes;
                    invByKey.set(fullKey, pickBest(invByKey.get(fullKey), p));
                    const nsKey = pName + '|' + pSpec;
                    invByNameSize.set(nsKey, pickBest(invByNameSize.get(nsKey), p));
                });

                const seen = new Set();
                const synced = [];

                spProducts.forEach(spP => {
                    if (!spP) return;
                    const spId = String(spP.id || '').trim();
                    const spName = String(spP.name || spP.nama || '').trim();
                    if (!spName) return;
                    const spSpec = String(spP.size != null ? spP.size : (spP.spec != null ? spP.spec : '')).trim();
                    const spCode = String(spP.code || '').trim();
                    const spNotes = String(spP.notes || '').trim();

                    const dedupKey = spName.toLowerCase() + '|' + spSpec.toLowerCase() + '|' + spCode.toLowerCase() + '|' + spNotes.toLowerCase();
                    if (seen.has(dedupKey)) return;
                    seen.add(dedupKey);

                    // Pertahankan harga & mata uang yang sudah diatur di Invoice (prioritas ID, full key, nama|size)
                    const invMatch = (spId ? invById.get(spId) : null)
                        || invByKey.get(dedupKey)
                        || invByNameSize.get(spName.toLowerCase() + '|' + spSpec.toLowerCase())
                        || null;

                    const spStdKg = Number(spP.stdKg || spP.mcNet || 0);
                    const invNet = invMatch ? Number(invMatch.mcNet || invMatch.stdKg || 0) : 0;
                    const finalNet = spStdKg > 0 ? spStdKg : invNet;

                    synced.push({
                        id: spId || (invMatch ? invMatch.id : ('sp_' + dedupKey)),
                        stockpackId: spId || undefined,
                        code: spCode,
                        name: spName,
                        spec: spSpec,
                        unit: spP.unit || (invMatch && invMatch.unit) || 'MC',
                        mcNet: finalNet,
                        stdKg: finalNet,
                        notes: spNotes,
                        price: invMatch ? Number(invMatch.price || 0) : 0,
                        currency: (invMatch && invMatch.currency) ? invMatch.currency : 'IDR'
                    });
                });

                return synced;
            }

            // Fallback jika StockPack belum punya data barang di perangkat ini
            const seen = new Map();
            const merged = [];
            invMeta.forEach(p => {
                if (!p) return;
                const pName = String(p.name || p.nama || '').trim();
                if (!pName) return;
                const pSpec = String(p.spec || p.size || '').trim();
                const pCode = String(p.code || '').trim();
                const pNotes = String(p.notes || '').trim();
                const key = pName.toLowerCase() + '|' + pSpec.toLowerCase() + '|' + pCode.toLowerCase() + '|' + pNotes.toLowerCase();
                if (seen.has(key)) {
                    const existing = seen.get(key);
                    const newNet = Number(p.mcNet || p.stdKg || 0);
                    if (newNet > 0 && Number(existing.mcNet || 0) <= 0) existing.mcNet = newNet;
                    if (Number(p.price || 0) > 0 && Number(existing.price || 0) <= 0) {
                        existing.price = p.price;
                        existing.currency = p.currency || existing.currency;
                    }
                    return;
                }
                const item = Object.assign({}, p, { name: pName, spec: pSpec });
                if (Number(item.mcNet || 0) <= 0 && Number(item.stdKg || 0) > 0) {
                    item.mcNet = Number(item.stdKg);
                }
                seen.set(key, item);
                merged.push(item);
            });

            return merged;
        }

        function updateProductBadge() {
            const list = getProductsList();
            const badge = document.getElementById('product-badge');
            if (badge) badge.textContent = list.length;
        }

        function populateProductDropdown() {
            const select = document.getElementById('product-quick-select');
            if (!select) return;
            const products = getProductsList();

            // Hitung sisa stok AKURAT langsung dari StockPack: total packings - total outbounds
            const spStockMap = {};
            const normKey = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            try {
                const rawSp = localStorage.getItem('stokpack_inventory_v1');
                if (rawSp) {
                    const sp = JSON.parse(rawSp);
                    if (sp) {
                        const unitMap = {};
                        (sp.products || []).forEach(spProd => {
                            const n = normKey(spProd.name || spProd.nama);
                            const s = normKey(spProd.size || spProd.ukuran);
                            const unit = spProd.unit || spProd.satuan || 'MC';
                            if (n) {
                                unitMap[n + '|' + s] = unit;
                                if (!(n in unitMap)) unitMap[n] = unit;
                            }
                        });

                        const ensure = (key, unit) => {
                            if (!spStockMap[key]) spStockMap[key] = { stock: 0, kg: 0, unit: unit || 'MC' };
                            return spStockMap[key];
                        };

                        (sp.packings || []).forEach(pk => {
                            const n = normKey(pk.product || pk.name || pk.nama);
                            const s = normKey(pk.size || pk.ukuran);
                            if (!n) return;
                            const u = unitMap[n + '|' + s] || unitMap[n] || 'MC';
                            const c = Number(pk.cartons != null ? pk.cartons : (pk.qty || 0));
                            const kg = Number(pk.totalKg || (c * Number(pk.kgPerCarton || 0)) || 0);
                            const exact = ensure(n + '|' + s, u);
                            exact.stock += c; exact.kg += kg;
                            const byName = ensure(n, u);
                            byName.stock += c; byName.kg += kg;
                        });

                        (sp.outbounds || []).forEach(ob => {
                            const n = normKey(ob.product || ob.name || ob.nama);
                            const s = normKey(ob.size || ob.ukuran);
                            if (!n) return;
                            const u = unitMap[n + '|' + s] || unitMap[n] || 'MC';
                            const c = Number(ob.cartons != null ? ob.cartons : (ob.qty || 0));
                            const kg = Number(ob.kg || (c * Number(ob.kgPerCarton || 0)) || 0);
                            const exact = ensure(n + '|' + s, u);
                            exact.stock -= c; exact.kg -= kg;
                            const byName = ensure(n, u);
                            byName.stock -= c; byName.kg -= kg;
                        });
                    }
                }
            } catch (e) {}

            select.innerHTML = '<option value="">-- Ambil dari Katalog Produk --</option>';
            const sortedProducts = [...products].sort((a, b) => {
                const nameCmp = String(a.name || a.nama || '').trim().localeCompare(String(b.name || b.nama || '').trim(), 'id', { sensitivity: 'base', numeric: true });
                if (nameCmp !== 0) return nameCmp;
                return String(a.spec || a.size || '').trim().localeCompare(String(b.spec || b.size || '').trim(), 'id', { sensitivity: 'base', numeric: true });
            });
            sortedProducts.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.id;
                const specLabel = p.spec ? ` (${p.spec})` : '';
                const currLabel = p.currency === 'USD' ? '$' : 'Rp';
                const priceLabel = Number(p.price) > 0 ? ` - ${currLabel} ${formatPlainNumber(p.price, p.currency || 'IDR')}` : '';

                const nKey = normKey(p.name || p.nama);
                const sKey = normKey(p.spec || p.size);
                // Jika produk punya size/spec, wajib cocokkan exact name|size (jangan fallback ke total semua size!)
                const spInfo = sKey ? (spStockMap[nKey + '|' + sKey] || null) : spStockMap[nKey];
                const finalUnit = spInfo ? spInfo.unit : (p.unit || 'MC');
                const isKgUnit = String(finalUnit).toLowerCase() === 'kg';
                const hasSpCache = Object.keys(spStockMap).length > 0;
                const finalStock = spInfo
                    ? ((isKgUnit || (spInfo.stock === 0 && spInfo.kg > 0)) ? spInfo.kg : spInfo.stock)
                    : (hasSpCache ? 0 : (p.stock != null ? Number(p.stock) : 0));
                const stockLabel = ` [Stok: ${formatWeightNumber(finalStock)} ${finalUnit}]`;

                opt.textContent = `${p.name}${specLabel}${priceLabel}${stockLabel}`;
                select.appendChild(opt);
            });
        }

        function getAvailableStockForCatalogProduct(prod, ownerId) {
            try {
                const raw = localStorage.getItem('stokpack_inventory_v1');
                if (!raw) return null;
                const sp = JSON.parse(raw);
                if (!sp || !Array.isArray(sp.packings)) return null;

                const filterOwnerId = String(ownerId || '').trim();
                const normKey = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                const tName = normKey(prod.name || prod.nama);
                const tSpec = normKey(prod.spec || prod.size || '');
                if (!tName) return null;

                const packingMap = {};
                let inMc = 0, inKg = 0, outMc = 0, outKg = 0, matched = false;

                const isMatch = (name, size) => {
                    const nName = normKey(name);
                    const nSize = normKey(size);
                    if (!nName || nName !== tName) return false;
                    // Wajib cocokkan size secara exact (termasuk size kosong "") agar tidak menggabungkan semua size!
                    return nSize === tSpec;
                };

                sp.packings.forEach(pk => {
                    if (!pk) return;
                    if (pk.id) packingMap[pk.id] = pk;
                    if (pk.archived) return;
                    if (filterOwnerId && String(pk.ownerId || '') !== filterOwnerId) return;
                    if (isMatch(pk.product || pk.name || pk.nama, pk.size || pk.ukuran)) {
                        matched = true;
                        const c = Number(pk.cartons != null ? pk.cartons : (pk.qty || 0)) || 0;
                        const kg = Number(pk.totalKg != null ? pk.totalKg : (c * Number(pk.kgPerCarton || 0))) || 0;
                        inMc += c;
                        inKg += kg;
                    }
                });

                (Array.isArray(sp.outbounds) ? sp.outbounds : []).forEach(o => {
                    if (!o || o.archived) return;
                    const pk = o.packingId ? packingMap[o.packingId] : null;
                    const oOwnerId = String(o.ownerId || (pk ? pk.ownerId : '') || '');
                    if (filterOwnerId && oOwnerId !== filterOwnerId) return;
                    const oName = o.product || o.name || o.nama || (pk ? (pk.product || pk.name || pk.nama) : '');
                    const oSize = (o.size !== undefined && o.size !== null) ? o.size : (pk ? (pk.size || pk.ukuran || '') : '');
                    if (isMatch(oName, oSize)) {
                        const c = Number(o.cartons != null ? o.cartons : (o.qty || 0)) || 0;
                        const kg = Number(o.kg != null ? o.kg : (c * Number(o.kgPerCarton || 0))) || 0;
                        outMc += c;
                        outKg += kg;
                    }
                });

                if (!matched) return filterOwnerId ? { remMc: 0, remKg: 0 } : null;
                const remMc = Math.max(0, Math.round((inMc - outMc) * 100) / 100);
                const remKg = Math.max(0, Math.round((inKg - outKg) * 100) / 100);
                return {
                    remMc: Math.abs(remMc) < 0.05 ? 0 : remMc,
                    remKg: Math.abs(remKg) < 0.05 ? 0 : remKg
                };
            } catch (e) {
                return null;
            }
        }

        function applySelectedProductCatalog(productId, options) {
            const opts = options || {};
            const select = document.getElementById('product-quick-select');
            if (!productId) return false;

            const prod = getProductsList().find(p => String(p.id) === String(productId));
            if (select && !opts.skipRender) select.value = '';
            if (!prod) return false;

            const unit = prod.unit || 'Box';
            const isWeightOrPieceUnit = (unit === 'Kg' || unit === 'Ton' || unit === 'Ekor');
            const prodNet = Number(prod.mcNet || prod.stdKg || 0);
            const avail = getAvailableStockForCatalogProduct(prod, opts.ownerId || '');
            let autoQty = 1;
            let autoManualNet = 0;
            let autoManualNetEdited = false;
            let autoStockInfo = '';

            if (avail) {
                // qty mengikuti jumlah kemasan (remMc); jika kosong tapi ada berat (remKg), qty = 0 (tampil "-")
                if (avail.remMc > 0) {
                    autoQty = avail.remMc;
                } else if (avail.remKg > 0) {
                    autoQty = 0;
                } else if (opts.ownerId) {
                    autoQty = 0;
                }
                if (avail.remKg > 0) {
                    autoManualNet = avail.remKg;
                    autoManualNetEdited = true;
                }
                if (avail.remMc > 0 && avail.remKg > 0) {
                    autoStockInfo = `${autoQty} ${unit} / ${autoManualNet} kg sesuai stok`;
                } else if (avail.remKg > 0) {
                    autoStockInfo = `- / ${autoManualNet} kg sesuai stok`;
                } else if (avail.remMc > 0) {
                    autoStockInfo = `${autoQty} ${unit} sesuai stok`;
                }
            }

            const uidBase = Date.now() + Math.floor(Math.random() * 10000);
            const newVariant = {
                id: uidBase + 1,
                spec: prod.spec || '',
                qty: autoQty,
                unit: unit,
                mcNet: isWeightOrPieceUnit ? 1 : (prodNet > 0 ? prodNet : 0),
                manualNetWeight: autoManualNet,
                manualNetWeightEdited: autoManualNetEdited,
                grossWeight: 0,
                price: Number(prod.price) || 0
            };

            const existingProductIdx = invoiceItems.findIndex(item =>
                item.name && item.name.trim().toLowerCase() === (prod.name || '').trim().toLowerCase()
            );

            if (existingProductIdx !== -1) {
                invoiceItems[existingProductIdx].variants.push(newVariant);
            } else {
                const isFirstRowBlank = invoiceItems.length === 1 &&
                    !invoiceItems[0].name.trim() &&
                    invoiceItems[0].variants.length === 1 &&
                    !invoiceItems[0].variants[0].spec.trim() &&
                    (Number(invoiceItems[0].variants[0].qty) || 0) === 0;

                if (isFirstRowBlank) {
                    invoiceItems[0] = {
                        id: uidBase,
                        name: prod.name || '',
                        variants: [newVariant]
                    };
                } else {
                    invoiceItems.push({
                        id: uidBase,
                        name: prod.name || '',
                        variants: [newVariant]
                    });
                }
            }

            if (!opts.skipRender) {
                renderItemsTable();
                autoSyncContainerLampiranIfEnabled();
                saveDraftState();
            }
            if (!opts.silent) {
                showToast(
                    autoStockInfo
                        ? `Produk "${prod.name}" ditambahkan (${autoStockInfo} — dapat diubah/dikurangi).`
                        : `Produk "${prod.name}" ditambahkan ke tabel.`,
                    'info'
                );
            }
            return true;
        }

        // === MULTI-SELECT KATALOG PRODUK (Urutan sesuai klik pertama -> terakhir) ===
        let catalogMultiSelectedIds = [];

        function getCatalogStockSnapshotMap(ownerId) {
            const spStockMap = {};
            const filterOwnerId = String(ownerId || '').trim();
            const normKey = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            try {
                const rawSp = localStorage.getItem('stokpack_inventory_v1');
                if (rawSp) {
                    const sp = JSON.parse(rawSp);
                    if (sp) {
                        const unitMap = {};
                        (sp.products || []).forEach(spProd => {
                            const n = normKey(spProd.name || spProd.nama);
                            const s = normKey(spProd.size || spProd.ukuran);
                            const unit = spProd.unit || spProd.satuan || 'MC';
                            if (n) {
                                unitMap[n + '|' + s] = unit;
                                if (!(n in unitMap)) unitMap[n] = unit;
                            }
                        });
                        const packingMap = {};
                        const ensure = (key, unit) => {
                            if (!spStockMap[key]) spStockMap[key] = { stock: 0, kg: 0, unit: unit || 'MC' };
                            return spStockMap[key];
                        };
                        (sp.packings || []).forEach(pk => {
                            if (!pk) return;
                            if (pk.id) packingMap[pk.id] = pk;
                            if (pk.archived) return;
                            if (filterOwnerId && String(pk.ownerId || '') !== filterOwnerId) return;
                            const n = normKey(pk.product || pk.name || pk.nama);
                            const s = normKey(pk.size || pk.ukuran);
                            if (!n) return;
                            const u = unitMap[n + '|' + s] || unitMap[n] || 'MC';
                            const c = Number(pk.cartons != null ? pk.cartons : (pk.qty || 0)) || 0;
                            const kg = Number(pk.totalKg != null ? pk.totalKg : (c * Number(pk.kgPerCarton || 0))) || 0;
                            const exact = ensure(n + '|' + s, u);
                            exact.stock += c; exact.kg += kg;
                            const byName = ensure(n, u);
                            byName.stock += c; byName.kg += kg;
                        });
                        (sp.outbounds || []).forEach(ob => {
                            if (!ob || ob.archived) return;
                            const pk = ob.packingId ? packingMap[ob.packingId] : null;
                            const obOwnerId = String(ob.ownerId || (pk ? pk.ownerId : '') || '');
                            if (filterOwnerId && obOwnerId !== filterOwnerId) return;
                            const n = normKey(ob.product || ob.name || ob.nama || (pk ? (pk.product || pk.name || pk.nama) : ''));
                            const rawSize = (ob.size !== undefined && ob.size !== null) ? ob.size : (pk ? (pk.size || pk.ukuran || '') : '');
                            const s = normKey(rawSize);
                            if (!n) return;
                            const u = unitMap[n + '|' + s] || unitMap[n] || 'MC';
                            const c = Number(ob.cartons != null ? ob.cartons : (ob.qty || 0)) || 0;
                            const kg = Number(ob.kg != null ? ob.kg : (c * Number(ob.kgPerCarton || 0))) || 0;
                            const exact = ensure(n + '|' + s, u);
                            exact.stock -= c; exact.kg -= kg;
                            const byName = ensure(n, u);
                            byName.stock -= c; byName.kg -= kg;
                        });
                    }
                }
            } catch (e) {}
            return { spStockMap, normKey };
        }

        function populateCatalogMultiSelectOwners() {
            const sel = document.getElementById('catalog-ms-owner-filter');
            if (!sel) return;
            const editorOwnerEl = document.getElementById('stock-owner-select');
            const defaultOwner = editorOwnerEl ? String(editorOwnerEl.value || '') : '';
            const prevVal = sel.value || defaultOwner;
            let owners = [];
            try {
                const rawSp = localStorage.getItem('stokpack_inventory_v1');
                if (rawSp) {
                    const sp = JSON.parse(rawSp);
                    if (sp && Array.isArray(sp.owners)) owners = sp.owners;
                }
            } catch (_) {}
            const opts = ['<option value="">Semua Pemilik</option>'];
            owners.forEach(o => {
                if (!o || !o.id) return;
                opts.push(`<option value="${escapeHtml(o.id)}">${escapeHtml(o.name || o.id)}</option>`);
            });
            sel.innerHTML = opts.join('');
            if (prevVal && owners.some(o => String(o.id) === prevVal)) {
                sel.value = prevVal;
            } else {
                sel.value = '';
            }
        }

        function openCatalogMultiSelectModal() {
            const modal = document.getElementById('catalog-multi-select-modal');
            if (!modal) return;
            catalogMultiSelectedIds = [];
            const searchEl = document.getElementById('catalog-ms-search');
            if (searchEl) searchEl.value = '';
            populateCatalogMultiSelectOwners();
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            renderCatalogMultiSelectList();
            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                try { window.lucide.createIcons(); } catch (e) {}
            }
        }

        function closeCatalogMultiSelectModal() {
            const modal = document.getElementById('catalog-multi-select-modal');
            if (!modal) return;
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }

        function resetCatalogMultiSelect() {
            catalogMultiSelectedIds = [];
            renderCatalogMultiSelectList();
        }

        function toggleCatalogMultiSelectItem(productId) {
            const idStr = String(productId);
            const idx = catalogMultiSelectedIds.indexOf(idStr);
            if (idx === -1) {
                catalogMultiSelectedIds.push(idStr);
            } else {
                catalogMultiSelectedIds.splice(idx, 1);
            }
            renderCatalogMultiSelectList();
        }

        function renderCatalogMultiSelectList() {
            const listEl = document.getElementById('catalog-ms-list');
            const countEl = document.getElementById('catalog-ms-count');
            const applyBtn = document.getElementById('catalog-ms-apply-btn');
            const previewEl = document.getElementById('catalog-ms-order-preview');
            const searchEl = document.getElementById('catalog-ms-search');
            const ownerEl = document.getElementById('catalog-ms-owner-filter');
            const inStockOnlyEl = document.getElementById('catalog-ms-instock-only');
            if (!listEl) return;

            const products = getProductsList();
            const q = String(searchEl ? searchEl.value : '').trim().toLowerCase();
            const ownerId = ownerEl ? String(ownerEl.value || '').trim() : '';
            const inStockOnly = Boolean(inStockOnlyEl && inStockOnlyEl.checked);
            const { spStockMap, normKey } = getCatalogStockSnapshotMap(ownerId);
            const hasSpCache = Boolean(localStorage.getItem('stokpack_inventory_v1'));

            const getItemStockMeta = (p) => {
                const nKey = normKey(p.name || p.nama);
                const sKey = normKey(p.spec || p.size);
                // Jika produk punya size/spec, wajib cocokkan exact name|size (jangan fallback ke total semua size!)
                const spInfo = sKey ? (spStockMap[nKey + '|' + sKey] || null) : spStockMap[nKey];
                const finalUnit = spInfo ? spInfo.unit : (p.unit || 'MC');
                const isKgUnit = String(finalUnit).toLowerCase() === 'kg';
                const finalStock = spInfo
                    ? ((isKgUnit || (spInfo.stock === 0 && spInfo.kg > 0)) ? spInfo.kg : spInfo.stock)
                    : (hasSpCache ? 0 : (p.stock != null ? Number(p.stock) : 0));
                return { finalUnit, finalStock: Math.max(0, finalStock) };
            };

            const totalSelected = catalogMultiSelectedIds.length;
            if (countEl) countEl.textContent = String(totalSelected);
            if (applyBtn) {
                applyBtn.disabled = totalSelected === 0;
                applyBtn.textContent = `Tambahkan (${totalSelected})`;
            }

            if (previewEl) {
                if (totalSelected === 0) {
                    previewEl.classList.add('hidden');
                    previewEl.innerHTML = '';
                } else {
                    previewEl.classList.remove('hidden');
                    previewEl.innerHTML = catalogMultiSelectedIds.map((id, i) => {
                        const prod = products.find(p => String(p.id) === id);
                        if (!prod) return '';
                        const spec = prod.spec ? ` (${prod.spec})` : '';
                        return `<button type="button" onclick="toggleCatalogMultiSelectItem('${escapeHtml(id)}')" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ocean-100 hover:bg-rose-100 text-ocean-900 hover:text-rose-800 border border-ocean-200 text-[10.5px] font-semibold transition cursor-pointer" title="Klik untuk hapus dari urutan">
                            <span class="w-4 h-4 rounded-full bg-ocean-700 text-white text-[9.5px] font-bold inline-flex items-center justify-center shrink-0">${i + 1}</span>
                            <span class="truncate max-w-[160px]">${escapeHtml(prod.name)}${escapeHtml(spec)}</span>
                        </button>`;
                    }).join('');
                }
            }

            const sortedProducts = [...products].sort((a, b) => {
                const nameCmp = String(a.name || a.nama || '').trim().localeCompare(String(b.name || b.nama || '').trim(), 'id', { sensitivity: 'base', numeric: true });
                if (nameCmp !== 0) return nameCmp;
                return String(a.spec || a.size || '').trim().localeCompare(String(b.spec || b.size || '').trim(), 'id', { sensitivity: 'base', numeric: true });
            }).map(p => ({ p, meta: getItemStockMeta(p) })).filter(({ p, meta }) => {
                if (inStockOnly && meta.finalStock <= 0) return false;
                if (!q) return true;
                const hay = `${p.name || ''} ${p.spec || ''} ${p.size || ''} ${p.unit || ''}`.toLowerCase();
                return hay.includes(q);
            });

            if (sortedProducts.length === 0) {
                listEl.innerHTML = `<div class="py-10 px-4 text-center text-xs text-slate-400">Produk tidak ditemukan${ownerId ? ' untuk pemilik ini' : ''}.</div>`;
                return;
            }

            listEl.innerHTML = sortedProducts.map(({ p, meta }) => {
                const idStr = String(p.id);
                const orderIdx = catalogMultiSelectedIds.indexOf(idStr);
                const isSelected = orderIdx !== -1;
                const specLabel = p.spec ? ` (${p.spec})` : '';
                const currLabel = p.currency === 'USD' ? '$' : 'Rp';
                const priceLabel = Number(p.price) > 0 ? `${currLabel} ${formatPlainNumber(p.price, p.currency || 'IDR')}` : '';
                const { finalUnit, finalStock } = meta;

                return `<button type="button" onclick="toggleCatalogMultiSelectItem('${escapeHtml(idStr)}')" class="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition cursor-pointer ${isSelected ? 'bg-ocean-50/90 hover:bg-ocean-100/80 ring-1 ring-inset ring-ocean-300' : 'hover:bg-slate-50'}">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="w-6 h-6 rounded-full shrink-0 inline-flex items-center justify-center text-[11px] font-bold transition ${isSelected ? 'bg-ocean-600 text-white shadow-2xs' : 'border-2 border-slate-300 text-transparent bg-white'}">${isSelected ? (orderIdx + 1) : ''}</span>
                        <div class="min-w-0">
                            <p class="text-xs font-bold text-navy-950 truncate">${escapeHtml(p.name || '')}<span class="font-semibold text-slate-600">${escapeHtml(specLabel)}</span></p>
                            ${priceLabel ? `<p class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(priceLabel)}</p>` : ''}
                        </div>
                    </div>
                    <span class="shrink-0 px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${finalStock > 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80' : 'bg-slate-100 text-slate-500 border border-slate-200'}">Stok: ${formatWeightNumber(finalStock)} ${escapeHtml(finalUnit)}</span>
                </button>`;
            }).join('');
        }

        function applyCatalogMultiSelect() {
            if (!catalogMultiSelectedIds.length) return;
            const ownerEl = document.getElementById('catalog-ms-owner-filter');
            const ownerId = ownerEl ? String(ownerEl.value || '').trim() : '';
            const orderedIds = [...catalogMultiSelectedIds];
            let addedCount = 0;

            orderedIds.forEach(id => {
                if (applySelectedProductCatalog(id, { skipRender: true, silent: true, ownerId })) {
                    addedCount++;
                }
            });

            if (addedCount > 0) {
                renderItemsTable();
                autoSyncContainerLampiranIfEnabled();
                saveDraftState();
                showToast(`${addedCount} produk ditambahkan sesuai urutan pilihan.`, 'info');
            }
            catalogMultiSelectedIds = [];
            closeCatalogMultiSelectModal();
        }

        async function handleSaveProductForm(event) {
            event.preventDefault();
            const name = document.getElementById('product-form-name').value.trim();
            if (!name) {
                showToast('Nama Produk wajib diisi.', 'warning');
                return;
            }
            const editId = document.getElementById('product-edit-id').value;
            const products = getProductsList();
            const existing = editId ? products.find(p => String(p.id) === String(editId)) : null;

            const prodData = {
                id: existing ? existing.id : Date.now(),
                name,
                spec: document.getElementById('product-form-spec').value.trim(),
                unit: document.getElementById('product-form-unit').value || 'Box',
                mcNet: Math.max(0, parseFloat(document.getElementById('product-form-mcnet').value) || 0),
                currency: document.getElementById('product-form-currency').value || 'IDR',
                price: Math.max(0, parseFloat(document.getElementById('product-form-price').value) || 0),
                updatedAt: new Date().toISOString()
            };

            try {
                await window.CloudBridge.saveProduct(prodData);
                updateProductBadge();
                populateProductDropdown(prodData?.id || "");
                renderProductsTable();
                resetProductForm();
                showToast(existing ? `Produk "${name}" diperbarui!` : `Produk "${name}" ditambahkan ke katalog!`, 'success');
            } catch (err) {
                showToast('Gagal menyimpan produk: ' + err.message, 'error');
            }
        }

        function editProductRecord(productId) {
            const prod = getProductsList().find(p => String(p.id) === String(productId));
            if (!prod) return;

            document.getElementById('product-edit-id').value = prod.id;
            document.getElementById('product-form-name').value = prod.name || '';
            document.getElementById('product-form-spec').value = prod.spec || '';
            document.getElementById('product-form-unit').value = prod.unit || 'Box';
            document.getElementById('product-form-mcnet').value = prod.mcNet !== undefined ? prod.mcNet : 10;
            document.getElementById('product-form-currency').value = prod.currency || 'IDR';
            document.getElementById('product-form-price').value = prod.price || 0;

            document.getElementById('product-form-title').innerHTML = `
                <i data-lucide="package-check" class="w-4 h-4 text-ocean-600"></i>
                <span>Edit Master Produk</span>
            `;
            document.getElementById('product-submit-text').textContent = 'Simpan Perubahan';
            document.getElementById('btn-cancel-edit-product').classList.remove('hidden');
            if (window.lucide) window.lucide.createIcons();
            document.getElementById('product-form-name').focus();
        }

        function resetProductForm() {
            document.getElementById('product-form')?.reset();
            document.getElementById('product-edit-id').value = '';
            document.getElementById('product-form-mcnet').value = '10';
            document.getElementById('product-form-title').innerHTML = `
                <i data-lucide="package-plus" class="w-4 h-4 text-ocean-600"></i>
                <span>Tambah Master Produk</span>
            `;
            document.getElementById('product-submit-text').textContent = 'Simpan ke Katalog';
            document.getElementById('btn-cancel-edit-product').classList.add('hidden');
            if (window.lucide) window.lucide.createIcons();
        }

        function deleteProductRecord(productId) {
            const prod = getProductsList().find(p => String(p.id) === String(productId));
            if (!prod) return;

            openConfirmModal(
                'Hapus Produk dari Katalog?',
                `Apakah Anda yakin ingin menghapus "${prod.name}${prod.spec ? ' (' + prod.spec + ')' : ''}" dari Katalog Produk?`,
                async () => {
                    try {
                        // 1. Cek jika barang ada di master data StockPack
                        let blockedByStockPackTx = false;
                        try {
                            const rawSp = localStorage.getItem('stokpack_inventory_v1');
                            if (rawSp) {
                                const sp = JSON.parse(rawSp);
                                if (sp && Array.isArray(sp.products)) {
                                    const spIdx = sp.products.findIndex(x => String(x.id) === String(productId) || String(x.id) === String(prod.stockpackId || ''));
                                    if (spIdx >= 0) {
                                        const spPrd = sp.products[spIdx];
                                        const pCode = String(spPrd.code || '').trim().toUpperCase();
                                        const pSize = String(spPrd.size || '').trim().toLowerCase();
                                        const pName = String(spPrd.name || '').trim().toLowerCase();
                                        const packings = Array.isArray(sp.packings) ? sp.packings : [];
                                        const used = packings.filter(pk => {
                                            const pkCode = String(pk.code || pk.productCode || '').trim().toUpperCase();
                                            const pkSize = String(pk.size || '').trim().toLowerCase();
                                            const pkName = String(pk.product || '').trim().toLowerCase();
                                            return (pCode && pkCode === pCode && (!pSize || pkSize === pSize)) ||
                                                (pkName === pName && pkSize === pSize);
                                        }).length;
                                        if (used > 0) {
                                            blockedByStockPackTx = true;
                                            showToast(`"${prod.name}${prod.spec ? ' (' + prod.spec + ')' : ''}" masih punya ${used} transaksi packingan di StockPack. Hapus transaksi terkait di StockPack terlebih dahulu.`, 'warning');
                                            return;
                                        }
                                        sp.products.splice(spIdx, 1);
                                        localStorage.setItem('stokpack_inventory_v1', JSON.stringify(sp));
                                        if (window.MJMBridge && typeof window.MJMBridge.emit === 'function') {
                                            window.MJMBridge.emit('CATALOG_SYNCED', { source: 'invoice_product_delete' }, 'invoice');
                                        }
                                    }
                                }
                            }
                        } catch (e) {}
                        if (blockedByStockPackTx) return;

                        // 2. Hapus dari localStorage katalog Invoice
                        try {
                            const rawLocal = localStorage.getItem('mjm_invoice_products_v1');
                            if (rawLocal) {
                                const arr = JSON.parse(rawLocal);
                                if (Array.isArray(arr)) {
                                    const filtered = arr.filter(x => String(x.id) !== String(productId) && String(x.stockpackId || '') !== String(productId));
                                    localStorage.setItem('mjm_invoice_products_v1', JSON.stringify(filtered));
                                }
                            }
                        } catch (e) {}

                        // 3. Hapus dari CloudBridge / cache cloud jika tersedia
                        if (window.CloudBridge && typeof window.CloudBridge.deleteProduct === 'function') {
                            await window.CloudBridge.deleteProduct(productId);
                        }

                        if (String(document.getElementById('product-edit-id').value) === String(productId)) {
                            resetProductForm();
                        }
                        updateProductBadge();
                        populateProductDropdown();
                        renderProductsTable();
                        showToast(`Produk "${prod.name}${prod.spec ? ' (' + prod.spec + ')' : ''}" dihapus.`, 'info');
                    } catch (err) {
                        showToast('Gagal menghapus produk: ' + err.message, 'error');
                    }
                }
            );
        }

        function renderProductsTable() {
            const tbody = document.getElementById('products-table-body');
            const emptyState = document.getElementById('products-empty-state');
            if (!tbody) return;

            const search = (document.getElementById('product-search')?.value || '').toLowerCase().trim();
            const list = getProductsList();

            const filtered = list.filter(p => {
                if (!search) return true;
                return (p.name || '').toLowerCase().includes(search) ||
                       (p.spec || '').toLowerCase().includes(search);
            });

            tbody.innerHTML = '';

            if (filtered.length === 0) {
                emptyState?.classList.remove('hidden');
                return;
            }
            emptyState?.classList.add('hidden');

            filtered.forEach(prod => {
                const curr = prod.currency === 'USD' ? 'USD' : 'IDR';
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50/90 transition';
                const isEnP = invoiceLang === 'en';
                tr.innerHTML = `
                    <td class="py-3.5 px-4 align-top">
                        <p class="font-bold text-navy-950 text-sm">${escapeHtml(prod.name)}</p>
                        <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(prod.spec || (isEnP ? 'No size specification' : 'Tanpa spesifikasi size'))}</p>
                    </td>
                    <td class="py-3.5 px-3 align-top text-center text-xs">
                        <span class="font-semibold text-slate-800">${escapeHtml(prod.unit || 'Box')}</span>
                        <span class="block text-[11px] text-slate-400">Net: ${formatWeightNumber(prod.mcNet || 0)} Kg</span>
                    </td>
                    <td class="py-3.5 px-4 align-top text-right font-bold text-navy-950 text-xs whitespace-nowrap">
                        ${formatCurrency(prod.price || 0, curr)}
                    </td>
                    <td class="py-3.5 px-4 align-top text-center">
                        <div class="inline-flex items-center justify-center gap-1.5">
                            <button type="button" onclick="switchTab('editor'); applySelectedProductCatalog('${prod.id}');" class="px-2.5 py-1.5 rounded-lg bg-ocean-50 hover:bg-ocean-600 text-ocean-700 hover:text-white text-xs font-semibold border border-ocean-200 transition cursor-pointer" title="${isEnP ? 'Insert Product into Invoice' : 'Masukkan Produk ke Invoice'}">
                                ${isEnP ? 'Use' : 'Pakai'}
                            </button>
                            <button type="button" onclick="editProductRecord('${prod.id}')" class="p-1.5 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-200/70 transition cursor-pointer" title="${isEnP ? 'Edit Product' : 'Edit Produk'}">
                                <i data-lucide="pencil" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="deleteProductRecord('${prod.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="${isEnP ? 'Delete Product' : 'Hapus Produk'}">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            if (window.lucide) window.lucide.createIcons();
        }

        // =====================================================================
        // 5. REKAPITULASI INVOICE, JATUH TEMPO & EXPORT / BACKUP
        // =====================================================================
        function getRekapList() {
            return window.CloudBridge ? window.CloudBridge.getRekap() : [];
        }

        function updateRekapBadge() {
            if (typeof renderDashboardSummary === 'function') { try { renderDashboardSummary(); } catch (e) {} }
            const list = getRekapList();
            const badge = document.getElementById('rekap-badge');
            if (badge) badge.textContent = list.length;
        }

        function isInvoiceOverdue(inv) {
            if (!inv || inv.status === 'Lunas') return false;
            if (!inv.includeDueDate || !inv.invDueDate) return false;
            const todayStr = new Date().toISOString().slice(0, 10);
            return inv.invDueDate < todayStr;
        }

        function updateOverdueAlertBanner() {
            const list = getRekapList();
            const overdueItems = list.filter(isInvoiceOverdue);
            const navBadge = document.getElementById('overdue-nav-badge');
            const banner = document.getElementById('overdue-global-banner');
            const bannerText = document.getElementById('overdue-banner-text');

            if (navBadge) {
                navBadge.textContent = String(overdueItems.length);
                navBadge.classList.toggle('hidden', overdueItems.length === 0);
            }

            if (banner) {
                if (overdueItems.length > 0 && sessionStorage.getItem('mjm_dismiss_overdue') !== '1') {
                    banner.classList.remove('hidden');
                    if (bannerText) {
                        bannerText.textContent = (typeof invoiceLang !== 'undefined' && invoiceLang === 'en') ? `There are ${overdueItems.length} overdue invoice(s) that remain unpaid.` : `Terdapat ${overdueItems.length} invoice yang telah melewati tanggal jatuh tempo dan belum lunas.`;
                    }
                } else {
                    banner.classList.add('hidden');
                }
            }
        }

        function dismissOverdueBanner() {
            sessionStorage.setItem('mjm_dismiss_overdue', '1');
            document.getElementById('overdue-global-banner')?.classList.add('hidden');
        }

        function openOverdueInvoicesInRekap() {
            switchTab('rekap');
            const statusSelect = document.getElementById('rekap-filter-status');
            if (statusSelect) {
                statusSelect.value = 'OVERDUE';
                renderRekapTable();
            }
        }

        function openStockOverflowModal(items, invDate, onContinue, onCancel) {
            const modal = document.getElementById('stock-overflow-modal');
            const listEl = document.getElementById('stock-overflow-list');
            const dateEl = document.getElementById('stock-overflow-date');
            const cancelBtn = document.getElementById('stock-overflow-cancel');
            const continueBtn = document.getElementById('stock-overflow-continue');

            const fmtNum = n => (Math.round(Number(n || 0) * 10) / 10).toLocaleString('id-ID', { maximumFractionDigits: 1 });

            if (!modal || !listEl || !cancelBtn || !continueBtn) {
                const text = items.map(it => {
                    const parts = [];
                    if (it.mcOver) parts.push(`Qty ${fmtNum(it.reqMc)} > ${fmtNum(it.remMc)} MC (+${fmtNum(it.diffMc)} MC)`);
                    if (it.kgOver) parts.push(`Net Weight ${fmtNum(it.reqKg)} > ${fmtNum(it.remKg)} kg (+${fmtNum(it.diffKg)} kg)`);
                    return `• ${it.label}: ${parts.join(', ')}`;
                }).join('\n');
                if (window.confirm(`Stok Tidak Mencukupi:\n\n${text}\n\nLanjutkan dan catat kelebihan sebagai Stok Masuk (${invDate})?`)) {
                    if (typeof onContinue === 'function') onContinue();
                } else if (typeof onCancel === 'function') {
                    onCancel();
                }
                return;
            }

            if (dateEl) dateEl.textContent = invDate || '-';
            listEl.innerHTML = items.map(it => {
                const badges = [];
                if (it.mcOver) {
                    badges.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">+${fmtNum(it.diffMc)} MC masuk</span>`);
                }
                if (it.kgOver) {
                    badges.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-200">+${fmtNum(it.diffKg)} kg masuk</span>`);
                }
                const metrics = [];
                if (it.mcOver) {
                    metrics.push(`<div class="flex items-center justify-between text-[11px] text-slate-600"><span>Qty (MC)</span><span class="font-semibold text-slate-800 tabular-nums">${fmtNum(it.reqMc)} MC <span class="text-slate-400 font-normal">(sisa ${fmtNum(it.remMc)} MC)</span></span></div>`);
                }
                if (it.kgOver) {
                    metrics.push(`<div class="flex items-center justify-between text-[11px] text-slate-600"><span>Net Weight</span><span class="font-semibold text-slate-800 tabular-nums">${fmtNum(it.reqKg)} kg <span class="text-slate-400 font-normal">(sisa ${fmtNum(it.remKg)} kg)</span></span></div>`);
                }
                return `
                    <div class="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3 space-y-2">
                        <div class="flex flex-wrap items-start justify-between gap-2">
                            <div class="text-xs font-bold text-slate-900 min-w-0">${escapeHtml(it.label)}</div>
                            <div class="flex flex-wrap items-center gap-1.5">${badges.join('')}</div>
                        </div>
                        <div class="space-y-1 pt-1 border-t border-amber-200/60">${metrics.join('')}</div>
                    </div>
                `;
            }).join('');

            const closeModal = () => {
                modal.classList.add('hidden', 'pointer-events-none');
                modal.classList.remove('flex');
            };

            continueBtn.onclick = async () => {
                closeModal();
                if (typeof onContinue === 'function') await onContinue();
            };
            cancelBtn.onclick = () => {
                closeModal();
                if (typeof onCancel === 'function') onCancel();
            };

            modal.classList.remove('hidden', 'pointer-events-none');
            modal.classList.add('flex');
            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                window.lucide.createIcons();
            }
        }

        function isDeductAllowedMode(docMode) {
            const mode = String(docMode || 'INVOICE').toUpperCase();
            const settings = window.MJMBridge && window.MJMBridge.getSettings ? window.MJMBridge.getSettings() : {};
            const allowed = Array.isArray(settings.deductModes) && settings.deductModes.length
                ? settings.deductModes.map(m => String(m || '').toUpperCase())
                : ['INVOICE'];
            return allowed.indexOf(mode) !== -1;
        }

        function populateStockOwnerDropdown(selectedOwnerId) {
            const sel = document.getElementById('stock-owner-select');
            if (!sel) return;
            const prevVal = selectedOwnerId !== undefined ? String(selectedOwnerId || '') : sel.value;
            let owners = [];
            try {
                const rawSp = localStorage.getItem('stokpack_inventory_v1');
                if (rawSp) {
                    const sp = JSON.parse(rawSp);
                    if (sp && Array.isArray(sp.owners)) owners = sp.owners;
                }
            } catch (_) {}
            const opts = ['<option value="">Otomatis (sesuai saldo)</option>'];
            owners.forEach(o => {
                if (!o || !o.id) return;
                opts.push(`<option value="${escapeHtml(o.id)}">${escapeHtml(o.name || o.id)}</option>`);
            });
            sel.innerHTML = opts.join('');
            if (prevVal && owners.some(o => String(o.id) === prevVal)) {
                sel.value = prevVal;
            } else {
                sel.value = '';
            }
        }

        function checkStockOverflowForInvoice(record) {
            try {
                const settings = window.MJMBridge && window.MJMBridge.getSettings ? window.MJMBridge.getSettings() : { autoDeductStock: true };
                if (settings.autoDeductStock === false) return [];
                if (!isDeductAllowedMode(record.docMode)) return [];

                const rawSp = localStorage.getItem('stokpack_inventory_v1');
                if (!rawSp) return [];
                const sp = JSON.parse(rawSp);
                if (!sp) return [];

                const normK = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                const preferredOwnerId = String(record.stockOwnerId || '').trim();
                const origInvNo = String(window.__MJM_ORIGINAL_INV_NUMBER__ || '').trim();
                const pkList = Array.isArray(sp.packings) ? sp.packings : [];
                const obList = Array.isArray(sp.outbounds) ? sp.outbounds : [];

                // Hitung total sisa stok per produk+ukuran (kecualikan outbound & auto-in milik invoice ini sendiri saat edit)
                const balByProdSize = {};
                const balByProd = {};
                const ownerByProdSize = {};
                const ownerByProd = {};
                pkList.forEach(pk => {
                    if (pk.archived) return;
                    if (pk.source === 'invoice_auto_in' && pk.refDocNo === record.invNumber) return;
                    const pKey = normK(pk.product);
                    const psKey = pKey + '|' + normK(pk.size);
                    if (!balByProdSize[psKey]) balByProdSize[psKey] = { mc: 0, kg: 0 };
                    if (!balByProd[pKey]) balByProd[pKey] = { mc: 0, kg: 0 };
                    if (!ownerByProdSize[psKey] && pk.ownerId) ownerByProdSize[psKey] = { ownerId: pk.ownerId, product: pk.product, size: pk.size, code: pk.productCode || '', unit: pk.unit || '' };
                    if (!ownerByProd[pKey] && pk.ownerId) ownerByProd[pKey] = { ownerId: pk.ownerId, product: pk.product, size: pk.size, code: pk.productCode || '', unit: pk.unit || '' };
                    const mc = Number(pk.cartons || 0);
                    const kg = Number(pk.totalKg || (mc * Number(pk.kgPerCarton || 0)) || 0);
                    balByProdSize[psKey].mc += mc;
                    balByProdSize[psKey].kg += kg;
                    balByProd[pKey].mc += mc;
                    balByProd[pKey].kg += kg;
                });
                obList.forEach(ob => {
                    if (ob.archived || ob.docNo === record.invNumber) return;
                    const pKey = normK(ob.product);
                    const psKey = pKey + '|' + normK(ob.size);
                    const mc = Number(ob.cartons || 0);
                    const kg = Number(ob.kg || 0);
                    if (balByProdSize[psKey]) {
                        balByProdSize[psKey].mc -= mc;
                        balByProdSize[psKey].kg -= kg;
                    }
                    if (balByProd[pKey]) {
                        balByProd[pKey].mc -= mc;
                        balByProd[pKey].kg -= kg;
                    }
                });

                // Akumulasi kebutuhan stok pada seluruh baris invoice
                const reqMap = {};
                const items = Array.isArray(record.items) ? record.items : [];
                items.forEach(grp => {
                    const pName = grp.name || grp.productName || grp.description || '';
                    const variants = Array.isArray(grp.variants) && grp.variants.length ? grp.variants : [grp];
                    variants.forEach(v => {
                        if (!pName) return;
                        const qty = Number(v.qty || 0);
                        const rawNet = Number(v.netWeight || 0);
                        const manualNet = Number(v.manualNetWeight || 0);
                        const rawGross = Number(v.grossWeight || 0);
                        const mcNet = Number(v.mcNet || 0);
                        const size = v.spec || v.size || '';

                        const effectiveNetWeight = (v.manualNetWeightEdited && manualNet > 0)
                            ? manualNet
                            : (rawNet > 0
                                ? rawNet
                                : (typeof calculateVariantEffectiveWeight === 'function'
                                    ? (Number(calculateVariantEffectiveWeight(v)) || 0)
                                    : (manualNet > 0 ? manualNet : 0)));

                        const prodMatch = (sp.products || []).find(p => normK(p.name) === normK(pName) && (!size || normK(p.size) === normK(size)))
                            || (sp.products || []).find(p => normK(p.name) === normK(pName));

                        const spUnitStr = String((prodMatch && prodMatch.unit) || '').trim().toLowerCase();
                        const invUnitStr = String(v.unit || '').trim().toLowerCase();
                        const unitStr = spUnitStr || invUnitStr || 'mc';
                        const isKgUnit = unitStr === 'kg' || unitStr === 'kgs' || unitStr === 'kilogram' || unitStr === 'kilo';
                        const isCartonUnit = unitStr === 'mc' || unitStr === 'box' || unitStr === 'carton' || unitStr === 'karton' || unitStr === 'ctn';

                        let cartons = 0;
                        let kg = 0;
                        if (isKgUnit) {
                            cartons = 0;
                            kg = effectiveNetWeight > 0 ? effectiveNetWeight : (rawGross > 0 ? rawGross : (qty * (mcNet || 1)));
                        } else if (isCartonUnit) {
                            cartons = qty;
                            kg = effectiveNetWeight > 0 ? effectiveNetWeight : (qty * (mcNet || (prodMatch ? (prodMatch.stdKg || 10) : 10)));
                        } else {
                            cartons = 0;
                            kg = effectiveNetWeight > 0 ? effectiveNetWeight : (rawGross > 0 ? rawGross : (qty * (mcNet || 1)));
                        }

                        if (cartons <= 0 && kg <= 0) return;

                        const pKey = normK((prodMatch && prodMatch.name) || pName);
                        const sKey = normK(size || (prodMatch && prodMatch.size) || '');
                        const groupKey = pKey + '|' + sKey;
                        const ownerMeta = (sKey && ownerByProdSize[groupKey]) || ownerByProd[pKey] || null;
                        if (!reqMap[groupKey]) {
                            reqMap[groupKey] = {
                                label: ((prodMatch && prodMatch.name) || pName) + (size ? ` (${size})` : ''),
                                product: (ownerMeta && ownerMeta.product) || (prodMatch && prodMatch.name) || pName,
                                size: (ownerMeta && ownerMeta.size) || size || (prodMatch && prodMatch.size) || '-',
                                code: (ownerMeta && ownerMeta.code) || (prodMatch && prodMatch.code) || '-',
                                ownerId: (ownerMeta && ownerMeta.ownerId) || (sp.owners && sp.owners[0] && sp.owners[0].id) || 'own-1',
                                unit: (prodMatch && prodMatch.unit) || (isKgUnit ? 'Kg' : (isCartonUnit ? 'MC' : (v.unit || 'Kg'))),
                                pKey,
                                sKey,
                                reqMc: 0,
                                reqKg: 0,
                                isCartonUnit,
                                kgPerCarton: isCartonUnit ? (mcNet || (prodMatch ? (prodMatch.stdKg || 10) : 10)) : 0
                            };
                        }
                        reqMap[groupKey].reqMc += cartons;
                        reqMap[groupKey].reqKg = Math.round((reqMap[groupKey].reqKg + kg) * 100) / 100;
                    });
                });

                const overflows = [];
                Object.values(reqMap).forEach(req => {
                    const psKey = req.pKey + '|' + req.sKey;
                    const bal = (req.sKey && balByProdSize[psKey])
                        ? balByProdSize[psKey]
                        : (balByProd[req.pKey] || null);
                    const remMc = bal ? Math.max(0, Math.round(bal.mc * 100) / 100) : 0;
                    const remKg = bal ? Math.max(0, Math.round(bal.kg * 100) / 100) : 0;

                    const mcOver = req.isCartonUnit && req.reqMc > remMc + 0.001;
                    const kgOver = req.reqKg > remKg + 0.001;
                    if (mcOver || kgOver) {
                        overflows.push({
                            ...req,
                            remMc,
                            remKg,
                            mcOver,
                            kgOver,
                            diffMc: mcOver ? Math.round((req.reqMc - remMc) * 100) / 100 : 0,
                            diffKg: kgOver ? Math.round((req.reqKg - remKg) * 100) / 100 : 0
                        });
                    }
                });
                return overflows;
            } catch (e) {
                console.warn('[Stock overflow check error]', e);
                return [];
            }
        }

        async function saveInvoiceToRekap(skipStockCheck = false, autoShortages = null) {
            const invNumber = (document.getElementById('inv-number')?.value || '').trim();
            const custName = (document.getElementById('cust-name')?.value || '').trim();

            if (!invNumber) {
                showToast('Nomor Invoice wajib diisi sebelum menyimpan.', 'warning');
                document.getElementById('inv-number')?.focus();
                return;
            }
            if (!custName) {
                showToast('Nama Buyer / Customer wajib diisi.', 'warning');
                document.getElementById('cust-name')?.focus();
                return;
            }
            const totals = recalculateAll();
            const existingList = getRekapList();
            const isExisting = existingList.some(item => item.invNumber === invNumber);

            const record = {
                invNumber,
                invDate: document.getElementById('inv-date')?.value || '',
                invDueDate: document.getElementById('inv-due-date')?.value || '',
                includeDueDate: Boolean(document.getElementById('toggle-duedate')?.checked),
                includePo: Boolean(document.getElementById('toggle-po')?.checked),
                includeShipping: document.getElementById('toggle-shipping') ? Boolean(document.getElementById('toggle-shipping').checked) : true,
                includeMcNet: Boolean(document.getElementById('toggle-mcnet')?.checked),
                includeNetWeight: Boolean(document.getElementById('toggle-netweight')?.checked),
                category: document.getElementById('inv-category-select')?.value || 'Penjualan',
                includeQty: document.getElementById('toggle-qty') ? Boolean(document.getElementById('toggle-qty').checked) : true,
                includeUnit: document.getElementById('toggle-unit') ? Boolean(document.getElementById('toggle-unit').checked) : true,
                includeDiscount: Boolean(document.getElementById('toggle-discount')?.checked),
                includeAdjustment: Boolean(document.getElementById('toggle-adjustment')?.checked),
                includeFreight: Boolean(document.getElementById('toggle-freight')?.checked),
                includePpn: Boolean(document.getElementById('toggle-ppn')?.checked),
                includeDp: Boolean(document.getElementById('toggle-dp')?.checked),
                includeContainerLampiran: Boolean(document.getElementById('toggle-container-lampiran')?.checked),
                invPo: document.getElementById('inv-po')?.value || '',
                status: document.getElementById('inv-status')?.value || 'Belum Lunas',
                currency: totals.currency,
                custName,
                custAddress: document.getElementById('cust-address')?.value || '',
                custContact: document.getElementById('cust-contact')?.value || '',
                shipDestination: document.getElementById('ship-destination')?.value || '',
                shipVoyage: document.getElementById('ship-voyage')?.value || '',
                shipMethod: document.getElementById('ship-method')?.value || '',
                shipNotes: document.getElementById('ship-notes')?.value || '',
                items: JSON.parse(JSON.stringify(invoiceItems)),
                totalUnit: document.getElementById('table-total-unit')?.value || 'Box',
                containerStowageRows: JSON.parse(JSON.stringify(containerStowageRows || [])),
                lampiranNotes: document.getElementById('lampiran-notes')?.value || '',
                subtotal: totals.subtotal,
                discount: totals.discountAmount,
                adjustment: totals.adjustmentAmount,
                adjustmentNote: totals.adjustmentNote,
                freightCost: totals.freightCost,
                ppnAmount: totals.ppnAmount,
                dpAmount: totals.dpAmount,
                grandTotal: totals.grandTotal,
                balanceDue: totals.balanceDue,
                bankName: document.getElementById('bank-name')?.value || '',
                bankSwift: document.getElementById('bank-swift')?.value || '',
                bankAccount: document.getElementById('bank-account')?.value || '',
                bankHolder: document.getElementById('bank-holder')?.value || '',
                footerNotes: document.getElementById('inv-footer-notes')?.value || '',
                signName: document.getElementById('sign-name')?.value || 'H. HERMAN R',
                signTitle: document.getElementById('sign-title')?.value || 'Direktur',
                docMode: document.getElementById('doc-mode-select')?.value || 'INVOICE',
                stockOwnerId: document.getElementById('stock-owner-select')?.value || '',
                createdAt: existingList.find(item => item.invNumber === invNumber)?.createdAt || new Date().toISOString(),
                printedAt: existingList.find(item => item.invNumber === invNumber)?.printedAt || '',
                signedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            if (!skipStockCheck) {
                const stockWarnings = checkStockOverflowForInvoice(record);
                if (stockWarnings.length > 0) {
                    const invDateVal = record.date || record.invDate || new Date().toISOString().slice(0, 10);
                    openStockOverflowModal(
                        stockWarnings,
                        invDateVal,
                        () => saveInvoiceToRekap(true, stockWarnings),
                        () => showToast('Penyimpanan invoice dibatalkan.', 'info')
                    );
                    return;
                }
            }

            try {
                await window.CloudBridge.saveInvoice(record);
                // === Integrasi Otomatis: Catat Stok Keluar (Outbound) & Stok Masuk Kelebihan ke StockPack ===
                let stockSyncNotice = '';
                let stockSyncLevel = 'success';
                try {
                    const settings = window.MJMBridge && window.MJMBridge.getSettings ? window.MJMBridge.getSettings() : { autoDeductStock: true };
                    const isInvoiceDoc = isDeductAllowedMode(record.docMode);
                    const rawSp = localStorage.getItem('stokpack_inventory_v1');

                    if (settings.autoDeductStock === false) {
                        stockSyncNotice = ' (Potong stok otomatis nonaktif)';
                        stockSyncLevel = 'info';
                    } else if (!rawSp) {
                        if (isInvoiceDoc) {
                            stockSyncNotice = ' — buka modul StockPack terlebih dahulu agar stok keluar bisa tercatat otomatis.';
                            stockSyncLevel = 'warning';
                        }
                    } else {
                        const sp = JSON.parse(rawSp);
                        if (sp) {
                            if (!Array.isArray(sp.outbounds)) sp.outbounds = [];
                            if (!Array.isArray(sp.packings)) sp.packings = [];
                            const beforeLen = sp.outbounds.length;
                            const beforePkLen = sp.packings.length;
                            const oldInvNo = String(window.__MJM_ORIGINAL_INV_NUMBER__ || '').trim();
                            const docNosToClear = [String(record.invNumber || '').trim().toLowerCase()];
                            if (oldInvNo && docNosToClear.indexOf(oldInvNo.toLowerCase()) === -1) {
                                docNosToClear.push(oldInvNo.toLowerCase());
                            }
                            // Hapus catatan keluar & stok masuk otomatis lama untuk nomor invoice saat ini maupun nomor lama (saat rename)
                            sp.outbounds = sp.outbounds.filter(ob => docNosToClear.indexOf(String(ob.docNo || '').trim().toLowerCase()) === -1);
                            sp.packings = sp.packings.filter(pk => !(pk.source === 'invoice_auto_in' && docNosToClear.indexOf(String(pk.refDocNo || '').trim().toLowerCase()) !== -1));
                            const removedOld = (beforeLen - sp.outbounds.length) + (beforePkLen - sp.packings.length);

                            let added = 0;
                            let addedAutoIn = 0;
                            const logChanges = [];
                            const nowIso = new Date().toISOString();
                            const actor = (window.MJMBridge && window.MJMBridge.auth && window.MJMBridge.auth.getSession && window.MJMBridge.auth.getSession()?.user) || 'Invoice System';
                            const invDateForSync = record.date || record.invDate || nowIso.slice(0, 10);

                            if (isInvoiceDoc && Array.isArray(autoShortages) && autoShortages.length > 0) {
                                autoShortages.forEach((sh, si) => {
                                    const inMc = sh.mcOver ? Math.max(0, Math.round(Number(sh.diffMc || 0) * 100) / 100) : 0;
                                    const inKg = sh.kgOver ? Math.max(0, Math.round(Number(sh.diffKg || 0) * 100) / 100) : 0;
                                    if (inMc <= 0 && inKg <= 0) return;
                                    sp.packings.push({
                                        id: 'inv_in_' + record.invNumber.replace(/[^a-zA-Z0-9]/g, '') + '_' + si,
                                        date: invDateForSync,
                                        lot: '',
                                        ownerId: sh.ownerId || (sp.owners && sp.owners[0] && sp.owners[0].id) || 'own-1',
                                        productCode: sh.code || '-',
                                        product: sh.product || sh.label,
                                        size: sh.size || '-',
                                        unit: sh.unit || (sh.isCartonUnit ? 'MC' : 'Kg'),
                                        manualTotal: !sh.isCartonUnit,
                                        cartons: sh.isCartonUnit ? inMc : 0,
                                        kgPerCarton: sh.isCartonUnit ? (Number(sh.kgPerCarton) || 10) : 0,
                                        totalKg: inKg > 0 ? inKg : (sh.isCartonUnit ? Math.round(inMc * (Number(sh.kgPerCarton) || 10) * 100) / 100 : 0),
                                        location: '',
                                        notes: 'Stok masuk otomatis (selisih lebih) dari Invoice ' + record.invNumber,
                                        source: 'invoice_auto_in',
                                        refDocNo: record.invNumber,
                                        createdBy: actor,
                                        createdAt: nowIso,
                                        updatedBy: actor,
                                        updatedAt: nowIso
                                    });
                                    addedAutoIn++;
                                });
                            }

                            if (isInvoiceDoc) {
                                const normK = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                                const items = Array.isArray(record.items) ? record.items : [];
                                const invDate = record.date || record.invDate || nowIso.slice(0, 10);

                                // Cari ownerId yang benar-benar memiliki stok produk tersebut di sp.packings (sisa stok > 0 diprioritaskan)
                                const findBestPackingOwner = (pNameVal, sizeVal) => {
                                    const nTarget = normK(pNameVal);
                                    const sTarget = normK(sizeVal);
                                    const pkList = Array.isArray(sp.packings) ? sp.packings : [];
                                    const balMap = {};
                                    pkList.forEach(pk => {
                                        if (pk.archived) return;
                                        const k = pk.ownerId + '|' + normK(pk.product) + '|' + normK(pk.size);
                                        if (!balMap[k]) balMap[k] = { ownerId: pk.ownerId, product: pk.product, size: pk.size, kg: 0, mc: 0, code: pk.productCode || '' };
                                        balMap[k].mc += Number(pk.cartons || 0);
                                        balMap[k].kg += Number(pk.totalKg || (Number(pk.cartons || 0) * Number(pk.kgPerCarton || 0)) || 0);
                                    });
                                    (sp.outbounds || []).forEach(ob => {
                                        if (ob.archived) return;
                                        const k = ob.ownerId + '|' + normK(ob.product) + '|' + normK(ob.size);
                                        if (!balMap[k]) return;
                                        balMap[k].mc -= Number(ob.cartons || 0);
                                        balMap[k].kg -= Number(ob.kg || 0);
                                    });
                                    const candidates = Object.values(balMap).filter(b => normK(b.product) === nTarget);
                                    const exactWithStock = candidates.find(b => sTarget && normK(b.size) === sTarget && (b.mc > 0 || b.kg > 0));
                                    if (exactWithStock) return exactWithStock;
                                    const anyExact = candidates.find(b => sTarget && normK(b.size) === sTarget);
                                    if (anyExact) return anyExact;
                                    const nameWithStock = candidates.find(b => b.mc > 0 || b.kg > 0);
                                    if (nameWithStock) return nameWithStock;
                                    if (candidates.length) return candidates[0];
                                    return null;
                                };

                                items.forEach((grp, gi) => {
                                    const pName = grp.name || grp.productName || grp.description || '';
                                    const variants = Array.isArray(grp.variants) && grp.variants.length ? grp.variants : [grp];
                                    variants.forEach((v, vi) => {
                                        const qty = Number(v.qty || 0);
                                        const rawNet = Number(v.netWeight || 0);
                                        const manualNet = Number(v.manualNetWeight || 0);
                                        const rawGross = Number(v.grossWeight || 0);
                                        const mcNet = Number(v.mcNet || 0);
                                        const size = v.spec || v.size || '';
                                        if (!pName) return;

                                        // Ambil Net Weight aktual dari kolom Net Weight invoice (manualNetWeight / netWeight / kalkulasi efektif)
                                        const effectiveNetWeight = (v.manualNetWeightEdited && manualNet > 0)
                                            ? manualNet
                                            : (rawNet > 0
                                                ? rawNet
                                                : (typeof calculateVariantEffectiveWeight === 'function'
                                                    ? (Number(calculateVariantEffectiveWeight(v)) || 0)
                                                    : (manualNet > 0 ? manualNet : 0)));

                                        const bestPk = findBestPackingOwner(pName, size);
                                        const prodMatch = (sp.products || []).find(p => normK(p.name) === normK(pName) && (!size || normK(p.size) === normK(size)))
                                            || (sp.products || []).find(p => normK(p.name) === normK(pName));

                                        const spUnitStr = String((prodMatch && prodMatch.unit) || '').trim().toLowerCase();
                                        const invUnitStr = String(v.unit || '').trim().toLowerCase();
                                        const unitStr = spUnitStr || invUnitStr || 'mc';
                                        const isKgUnit = unitStr === 'kg' || unitStr === 'kgs' || unitStr === 'kilogram' || unitStr === 'kilo';
                                        const isCartonUnit = unitStr === 'mc' || unitStr === 'box' || unitStr === 'carton' || unitStr === 'karton' || unitStr === 'ctn';

                                        let cartons = 0;
                                        let kg = 0;
                                        if (isKgUnit) {
                                            // Satuan Kg: selalu potong langsung dari Net Weight pada invoice (bukan MC)
                                            cartons = 0;
                                            kg = effectiveNetWeight > 0
                                                ? effectiveNetWeight
                                                : (rawGross > 0 ? rawGross : (qty * (mcNet || 1)));
                                        } else if (isCartonUnit) {
                                            // Satuan MC/Box/Carton: potong jumlah MC beserta total kg Net Weight
                                            cartons = qty;
                                            kg = effectiveNetWeight > 0
                                                ? effectiveNetWeight
                                                : (qty * (mcNet || (prodMatch ? (prodMatch.stdKg || 10) : 10)));
                                        } else {
                                            // Satuan lainnya (non-MC): potong berat dari Net Weight invoice
                                            cartons = 0;
                                            kg = effectiveNetWeight > 0
                                                ? effectiveNetWeight
                                                : (rawGross > 0 ? rawGross : (qty * (mcNet || 1)));
                                        }

                                        if (cartons <= 0 && kg <= 0) return;

                                        const finalOwnerId = record.stockOwnerId || (bestPk && bestPk.ownerId) || (sp.owners && sp.owners[0] && sp.owners[0].id) || 'own-1';
                                        const finalProd = (bestPk && bestPk.product) || (prodMatch ? prodMatch.name : pName);
                                        const finalSize = (bestPk && bestPk.size) || size || (prodMatch ? (prodMatch.size || '-') : '-');
                                        const finalCode = (bestPk && bestPk.code) || (prodMatch ? (prodMatch.code || '-') : '-');
                                        const finalKg = Math.round(kg * 100) / 100;

                                        sp.outbounds.push({
                                            id: 'inv_out_' + record.invNumber.replace(/[^a-zA-Z0-9]/g, '') + '_' + gi + '_' + vi,
                                            date: invDate,
                                            docNo: record.invNumber,
                                            ownerId: finalOwnerId,
                                            productCode: finalCode,
                                            product: finalProd,
                                            size: finalSize,
                                            cartons: cartons,
                                            kgPerCarton: isCartonUnit ? (mcNet || (prodMatch ? (prodMatch.stdKg || 10) : 10)) : 1,
                                            kg: finalKg,
                                            destination: record.custName || 'Customer Invoice',
                                            notes: 'Otomatis dari ' + (String(record.docMode || 'INVOICE').replace('_', ' ')) + ' ' + record.invNumber,
                                            source: 'invoice',
                                            createdBy: actor,
                                            createdAt: nowIso,
                                            updatedBy: actor,
                                            updatedAt: nowIso
                                        });
                                        logChanges.push({
                                            productId: (prodMatch && prodMatch.id) || finalCode,
                                            productName: finalProd + (finalSize && finalSize !== '-' ? ' (' + finalSize + ')' : ''),
                                            qtyDeducted: cartons > 0 ? `${cartons} MC` : `${finalKg} kg`
                                        });
                                        added++;
                                    });
                                });
                            }

                            if (added > 0 || addedAutoIn > 0 || removedOld > 0) {
                                localStorage.setItem('stokpack_inventory_v1', JSON.stringify(sp));

                                // Perbarui Log Potong Stok di Portal Hub (mjm_stock_deduction_log_v1)
                                try {
                                    const LOG_KEY = 'mjm_stock_deduction_log_v1';
                                    const logRaw = localStorage.getItem(LOG_KEY);
                                    let logList = logRaw ? JSON.parse(logRaw) : [];
                                    if (!Array.isArray(logList)) logList = [];
                                    logList = logList.filter(entry => entry.invNumber !== record.invNumber || entry.reverted);
                                    if (added > 0) {
                                        logList.unshift({
                                            invNumber: record.invNumber,
                                            buyer: record.custName || '',
                                            changes: logChanges,
                                            reverted: false,
                                            timestamp: nowIso
                                        });
                                        if (logList.length > 100) logList.length = 100;
                                    }
                                    localStorage.setItem(LOG_KEY, JSON.stringify(logList));
                                } catch (_) {}

                                if (window.MJMBridge && window.MJMBridge.emit) {
                                    if (added > 0 || addedAutoIn > 0) {
                                        window.MJMBridge.emit('STOCK_DEDUCTED', { invNumber: record.invNumber, count: added, autoIn: addedAutoIn }, 'invoice');
                                    } else {
                                        window.MJMBridge.emit('STOCK_RESTORED', { invNumber: record.invNumber }, 'invoice');
                                    }
                                }

                                if (added > 0) {
                                    stockSyncNotice = addedAutoIn > 0
                                        ? ` & tercatat ke Stok Keluar (${added} item) + Stok Masuk otomatis (${addedAutoIn} item kelebihan per ${invDateForSync}).`
                                        : ` & tercatat ke Stok Keluar StockPack (${added} item).`;
                                } else {
                                    stockSyncNotice = ' & catatan Stok Keluar lama dibersihkan.';
                                    stockSyncLevel = 'info';
                                }
                            } else if (isInvoiceDoc) {
                                stockSyncNotice = ' (Belum ada item dengan jumlah > 0 untuk dicatat ke Stok Keluar).';
                                stockSyncLevel = 'warning';
                            }
                        }
                    }
                } catch (syncErr) {
                    console.warn('[Auto outbound sync error]', syncErr);
                    stockSyncNotice = ' (Sinkronisasi ke StockPack gagal — cek konsol).';
                    stockSyncLevel = 'warning';
                }
                window.__MJM_ORIGINAL_INV_NUMBER__ = record.invNumber;
                if (!isExisting) {
                    incrementCounter();
                }
                saveDraftState();
                if (typeof updateElectronicSignatureQR === 'function') updateElectronicSignatureQR();
                updateRekapBadge();
                updateOverdueAlertBanner();
                populateLogisticsInvoiceSourceDropdown();
                renderRekapTable();
                showToast(`Invoice ${invNumber} disimpan${stockSyncNotice || ' ke Rekapitulasi!'}`, stockSyncLevel);
            } catch (err) {
                showToast('Gagal menyimpan invoice: ' + err.message, 'error');
            }
        }

        function previewInvoiceFromRekap(invNumber) {
            const inv = getRekapList().find(item => item.invNumber === invNumber);
            if (!inv) {
                showToast('Data dokumen tidak ditemukan.', 'warning');
                return;
            }
            const targetMode = String(inv.docMode || inv.mode || 'INVOICE').toUpperCase();
            window.__MJM_PREVIEW_RETURN_TAB__ = 'rekap';
            switchTab('editor');
            applyRecapRecordToLogisticsDoc(inv, targetMode);
            if (inv.totalUnit && document.getElementById('table-total-unit')) {
                document.getElementById('table-total-unit').value = inv.totalUnit;
                handleTotalUnitChange(inv.totalUnit);
            }
            saveDraftState();
            setTimeout(() => {
                if (typeof openPrintPreview === 'function') openPrintPreview();
            }, 60);
        }

        function loadInvoiceFromRekap(invNumber) {
            const inv = getRekapList().find(item => item.invNumber === invNumber);
            if (!inv) {
                showToast('Data dokumen tidak ditemukan.', 'warning');
                return;
            }
            const targetMode = String(inv.docMode || inv.mode || 'INVOICE').toUpperCase();
            switchTab('editor');
            window.__MJM_ORIGINAL_INV_NUMBER__ = invNumber;
            applyRecapRecordToLogisticsDoc(inv, targetMode);
            populateStockOwnerDropdown(inv.stockOwnerId || '');
            if (inv.totalUnit && document.getElementById('table-total-unit')) {
                document.getElementById('table-total-unit').value = inv.totalUnit;
                handleTotalUnitChange(inv.totalUnit);
            }
            saveDraftState();
            const modeLabelMap = {
                INVOICE: 'Invoice',
                PROFORMA_INVOICE: 'Proforma Invoice',
                PURCHASE_ORDER: 'Purchase Order',
                DELIVERY_ORDER: 'Surat Jalan',
                RECEIPT: 'Kwitansi',
                PACKING_LIST: 'Packing List'
            };
            showToast(`${modeLabelMap[targetMode] || 'Dokumen'} ${invNumber} dimuat ke editor.`, 'info');
        }

        function deleteInvoiceFromRekap(invNumber) {
            openConfirmModal(
                'Hapus Data Invoice?',
                `Apakah Anda yakin ingin menghapus Invoice ${invNumber}? Stok di StockPack akan dikembalikan dan riwayat stok keluar (serta stok masuk otomatis jika ada) untuk invoice ini akan dihapus.`,
                async () => {
                    if (!window.CloudBridge || !window.CloudBridge.isReady()) return;
                    try {
                        await window.CloudBridge.deleteInvoice(invNumber);
                        // === Integrasi Otomatis: Kembalikan Stok & Hapus Riwayat Keluar di StockPack ===
                        let restoreNotice = '';
                        try {
                            const rawSp = localStorage.getItem('stokpack_inventory_v1');
                            if (rawSp) {
                                const sp = JSON.parse(rawSp);
                                const normInv = String(invNumber || '').trim().toLowerCase();
                                const safeInvPrefix = 'inv_out_' + String(invNumber || '').replace(/[^a-zA-Z0-9]/g, '') + '_';
                                let removedOut = 0;
                                let removedIn = 0;

                                if (sp && Array.isArray(sp.outbounds)) {
                                    const beforeOut = sp.outbounds.length;
                                    sp.outbounds = sp.outbounds.filter(ob => {
                                        const docMatch = String(ob.docNo || '').trim().toLowerCase() === normInv;
                                        const idMatch = safeInvPrefix.length > 9 && String(ob.id || '').startsWith(safeInvPrefix);
                                        return !(docMatch || idMatch);
                                    });
                                    removedOut = beforeOut - sp.outbounds.length;
                                }

                                if (sp && Array.isArray(sp.packings)) {
                                    const beforePk = sp.packings.length;
                                    sp.packings = sp.packings.filter(pk => {
                                        if (pk.source !== 'invoice_auto_in') return true;
                                        return String(pk.refDocNo || '').trim().toLowerCase() !== normInv;
                                    });
                                    removedIn = beforePk - sp.packings.length;
                                }

                                if (removedOut > 0 || removedIn > 0) {
                                    localStorage.setItem('stokpack_inventory_v1', JSON.stringify(sp));
                                    if (window.MJMBridge && window.MJMBridge.emit) {
                                        window.MJMBridge.emit('STOCK_RESTORED', { invNumber, removedOut, removedIn }, 'invoice');
                                    }
                                    const parts = [];
                                    if (removedOut > 0) parts.push(`${removedOut} riwayat keluar`);
                                    if (removedIn > 0) parts.push(`${removedIn} stok masuk otomatis`);
                                    restoreNotice = ` — stok dikembalikan & ${parts.join(' + ')} dihapus dari StockPack.`;
                                }
                            }

                            // Perbarui status Log Potong Stok di Portal Hub (mjm_stock_deduction_log_v1)
                            const LOG_KEY = 'mjm_stock_deduction_log_v1';
                            const logRaw = localStorage.getItem(LOG_KEY);
                            const logList = logRaw ? JSON.parse(logRaw) : [];
                            if (Array.isArray(logList)) {
                                let changed = false;
                                logList.forEach(entry => {
                                    if (String(entry.invNumber || '').trim().toLowerCase() === String(invNumber || '').trim().toLowerCase() && !entry.reverted) {
                                        entry.reverted = true;
                                        entry.revertedAt = new Date().toISOString();
                                        changed = true;
                                    }
                                });
                                if (changed) localStorage.setItem(LOG_KEY, JSON.stringify(logList));
                            }
                        } catch (syncErr) {
                            console.warn('[Auto outbound restore error]', syncErr);
                        }
                        updateRekapBadge();
                        updateOverdueAlertBanner();
                        populateLogisticsInvoiceSourceDropdown();
                        renderRekapTable();
                        showToast(`Invoice ${invNumber} dihapus dari rekap${restoreNotice || '.'}`, 'info');
                    } catch (err) {
                        showToast('Gagal menghapus invoice: ' + err.message, 'error');
                    }
                }
            );
        }

        async function cycleInvoiceStatusFromRekap(invNumber) {
            const inv = getRekapList().find(item => item.invNumber === invNumber);
            if (!inv) {
                showToast('Data invoice tidak ditemukan.', 'warning');
                return;
            }
            const statusOrder = ['Belum Lunas', 'DP / Sebagian', 'Lunas'];
            const currentIdx = statusOrder.indexOf(inv.status);
            const nextStatus = statusOrder[(currentIdx + 1) % statusOrder.length];

            try {
                await window.CloudBridge.saveInvoice({
                    ...inv,
                    status: nextStatus,
                    updatedAt: new Date().toISOString()
                });
                if (document.getElementById('inv-number')?.value.trim() === invNumber) {
                    const statusSelect = document.getElementById('inv-status');
                    if (statusSelect) {
                        statusSelect.value = nextStatus;
                        updateReceiptPreviewData();
                        saveDraftState();
                    }
                }
                updateRekapBadge();
                updateOverdueAlertBanner();
                populateLogisticsInvoiceSourceDropdown();
                renderRekapTable();
                showToast(`Status ${invNumber} diubah menjadi "${nextStatus}".`, 'success');
            } catch (err) {
                showToast('Gagal mengubah status invoice: ' + err.message, 'error');
            }
        }

        async function cycleInvoiceCategoryFromRekap(invNumber) {
            const inv = getRekapList().find(item => item.invNumber === invNumber);
            if (!inv) {
                showToast('Data invoice tidak ditemukan.', 'warning');
                return;
            }
            const catOrder = ['Penjualan', 'Sewa', 'Sewa dan Produksi'];
            const currentLabel = getRekapCategoryLabel(inv.category);
            const currentIdx = catOrder.indexOf(currentLabel);
            const nextCat = catOrder[(currentIdx + 1) % catOrder.length];

            try {
                await window.CloudBridge.saveInvoice({
                    ...inv,
                    category: nextCat,
                    updatedAt: new Date().toISOString()
                });
                if (document.getElementById('inv-number')?.value.trim() === invNumber) {
                    const catSelect = document.getElementById('inv-category-select');
                    if (catSelect) {
                        catSelect.value = nextCat;
                        saveDraftState();
                    }
                }
                updateRekapBadge();
                renderRekapTable();
                showToast(`Kategori ${invNumber} diubah menjadi "${nextCat}".`, 'success');
            } catch (err) {
                showToast('Gagal mengubah kategori invoice: ' + err.message, 'error');
            }
        }

        function handleRekapMonthFilter() {
            const startEl = document.getElementById('rekap-filter-start');
            const endEl = document.getElementById('rekap-filter-end');
            const monthVal = document.getElementById('rekap-filter-month')?.value || '';
            if (!monthVal) {
                if (startEl) startEl.value = '';
                if (endEl) endEl.value = '';
            } else {
                const [y, m] = monthVal.split('-').map(Number);
                if (y && m) {
                    const firstDay = `${y}-${String(m).padStart(2, '0')}-01`;
                    const lastDayNum = new Date(y, m, 0).getDate();
                    const lastDay = `${y}-${String(m).padStart(2, '0')}-${String(lastDayNum).padStart(2, '0')}`;
                    if (startEl) startEl.value = firstDay;
                    if (endEl) endEl.value = lastDay;
                }
            }
            renderRekapTable();
        }

        function handleRekapDateRangeFilter() {
            const monthEl = document.getElementById('rekap-filter-month');
            if (monthEl) monthEl.value = '';
            renderRekapTable();
        }

        function resetRekapPeriodFilter() {
            const monthEl = document.getElementById('rekap-filter-month');
            const startEl = document.getElementById('rekap-filter-start');
            const endEl = document.getElementById('rekap-filter-end');
            if (monthEl) monthEl.value = '';
            if (startEl) startEl.value = '';
            if (endEl) endEl.value = '';
            renderRekapTable();
        }

        function getRekapCategoryLabel(cat) {
            const c = String(cat || 'Penjualan').trim();
            if (c === 'Sewa') return 'Sewa';
            if (c === 'Sewa dan Produksi') return 'Sewa dan Produksi';
            return 'Penjualan';
        }

        function getRekapCategoryButtonHtml(invNumber, cat, isEn) {
            const label = getRekapCategoryLabel(cat);
            const title = isEn ? 'Click to change category' : 'Klik untuk ganti kategori';
            const safeNo = escapeHtml(invNumber);
            if (label === 'Sewa') {
                return `<button type="button" onclick="cycleInvoiceCategoryFromRekap('${safeNo}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-200 transition cursor-pointer" title="${title}">Sewa</button>`;
            }
            if (label === 'Sewa dan Produksi') {
                return `<button type="button" onclick="cycleInvoiceCategoryFromRekap('${safeNo}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-violet-100 hover:bg-violet-200 text-violet-800 border border-violet-200 transition cursor-pointer" title="${title}">Sewa &amp; Produksi</button>`;
            }
            return `<button type="button" onclick="cycleInvoiceCategoryFromRekap('${safeNo}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-100 hover:bg-sky-200 text-sky-800 border border-sky-200 transition cursor-pointer" title="${title}">Penjualan</button>`;
        }

        function getRekapCategoryBadgeHtml(cat) {
            const label = getRekapCategoryLabel(cat);
            if (label === 'Sewa') {
                return `<span class="inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Sewa</span>`;
            }
            if (label === 'Sewa dan Produksi') {
                return `<span class="inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-violet-100 text-violet-800 border border-violet-200">Sewa &amp; Produksi</span>`;
            }
            return `<span class="inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-100 text-sky-800 border border-sky-200">Penjualan</span>`;
        }

        function getRekapDocMode(inv) {
            return String((inv && (inv.docMode || inv.mode)) || 'INVOICE').toUpperCase();
        }

        function getRekapDocLabel(mode, isEn) {
            const m = String(mode || 'INVOICE').toUpperCase();
            if (m === 'PROFORMA_INVOICE') return 'Proforma Invoice';
            if (m === 'PURCHASE_ORDER') return 'Purchase Order';
            if (m === 'PACKING_LIST') return 'Packing List';
            if (m === 'DELIVERY_ORDER') return isEn ? 'Delivery Order' : 'Surat Jalan';
            if (m === 'RECEIPT') return isEn ? 'Receipt' : 'Kwitansi';
            return 'Invoice';
        }

        function getRekapDocBadgeHtml(mode, isEn) {
            const m = String(mode || 'INVOICE').toUpperCase();
            const lbl = getRekapDocLabel(m, isEn);
            const clsMap = {
                INVOICE: 'bg-blue-50 text-blue-700 border-blue-200',
                PROFORMA_INVOICE: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                PURCHASE_ORDER: 'bg-slate-100 text-slate-700 border-slate-300',
                PACKING_LIST: 'bg-cyan-50 text-cyan-700 border-cyan-200',
                DELIVERY_ORDER: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                RECEIPT: 'bg-amber-50 text-amber-800 border-amber-200'
            };
            const cls = clsMap[m] || clsMap.INVOICE;
            return `<span class="inline-flex mt-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${cls}">${escapeHtml(lbl)}</span>`;
        }

        function getFilteredAndSortedRekapList() {
            const search = (document.getElementById('rekap-search')?.value || '').toLowerCase().trim();
            const currencyFilter = document.getElementById('rekap-filter-currency')?.value || 'ALL';
            const statusFilter = document.getElementById('rekap-filter-status')?.value || 'ALL';
            const docTypeFilter = document.getElementById('rekap-filter-doctype')?.value || 'ALL';
            const categoryFilter = document.getElementById('rekap-filter-category')?.value || 'ALL';
            const startFilter = document.getElementById('rekap-filter-start')?.value || '';
            const endFilter = document.getElementById('rekap-filter-end')?.value || '';
            const sortOrder = document.getElementById('rekap-sort-order')?.value || 'NO_ASC';

            const filtered = getRekapList().filter(inv => {
                const curr = inv.currency === 'USD' ? 'USD' : 'IDR';
                if (currencyFilter !== 'ALL' && curr !== currencyFilter) return false;
                if (docTypeFilter !== 'ALL' && getRekapDocMode(inv) !== docTypeFilter) return false;
                if (categoryFilter !== 'ALL' && getRekapCategoryLabel(inv.category) !== categoryFilter) return false;
                if (statusFilter === 'OVERDUE') {
                    if (!isInvoiceOverdue(inv)) return false;
                } else if (statusFilter !== 'ALL' && inv.status !== statusFilter) {
                    return false;
                }
                if (startFilter && inv.invDate && inv.invDate < startFilter) return false;
                if (endFilter && inv.invDate && inv.invDate > endFilter) return false;

                if (search) {
                    const matchInv = (inv.invNumber || '').toLowerCase().includes(search);
                    const matchCust = (inv.custName || '').toLowerCase().includes(search);
                    const matchCat = getRekapCategoryLabel(inv.category).toLowerCase().includes(search);
                    const matchDoc = getRekapDocLabel(getRekapDocMode(inv), false).toLowerCase().includes(search);
                    const matchProd = (inv.items || []).some(p => (p.name || '').toLowerCase().includes(search));
                    if (!matchInv && !matchCust && !matchCat && !matchDoc && !matchProd) return false;
                }
                return true;
            });

            filtered.sort((a, b) => {
                if (sortOrder === 'DATE_DESC') {
                    const da = String(a.invDate || '');
                    const db = String(b.invDate || '');
                    if (db !== da) return db.localeCompare(da);
                    return String(b.invNumber || '').localeCompare(String(a.invNumber || ''), 'id', { numeric: true, sensitivity: 'base' });
                }
                const cmp = String(a.invNumber || '').localeCompare(String(b.invNumber || ''), 'id', { numeric: true, sensitivity: 'base' });
                return sortOrder === 'NO_DESC' ? -cmp : cmp;
            });
            return filtered;
        }

        function buildRekapPrintHtml(list) {
            const fmtMoney = (amt, cur) => (typeof formatCurrencyValue === 'function'
                ? formatCurrencyValue(amt || 0, cur || 'IDR')
                : `${cur === 'USD' ? '$' : 'Rp'} ${(Number(amt) || 0).toLocaleString('id-ID')}`);
            const currencyFilter = document.getElementById('rekap-filter-currency')?.value || 'ALL';
            const statusFilter = document.getElementById('rekap-filter-status')?.value || 'ALL';
            const docTypeFilter = document.getElementById('rekap-filter-doctype')?.value || 'ALL';
            const docTypeTxt = docTypeFilter === 'ALL' ? 'Semua Dokumen' : getRekapDocLabel(docTypeFilter, false);
            const categoryFilter = document.getElementById('rekap-filter-category')?.value || 'ALL';
            const startFilter = document.getElementById('rekap-filter-start')?.value || '';
            const endFilter = document.getElementById('rekap-filter-end')?.value || '';
            const sortOrder = document.getElementById('rekap-sort-order')?.value || 'NO_ASC';
            const sortTxt = sortOrder === 'NO_DESC' ? 'No. Invoice (999→001)' : (sortOrder === 'DATE_DESC' ? 'Tanggal Terbaru' : 'No. Invoice (001→999)');
            const periodTxt = (startFilter || endFilter) ? `${startFilter || 'Awal'} s/d ${endFilter || 'Sekarang'}` : 'Semua Periode';

            let totalIdr = 0, totalUsd = 0, paidIdr = 0, paidUsd = 0, recvIdr = 0, recvUsd = 0;
            const rowsHtml = list.map((inv, idx) => {
                const curr = inv.currency === 'USD' ? 'USD' : 'IDR';
                const grand = Number(inv.grandTotal) || 0;
                const dp = Number(inv.dpAmount) || 0;
                const isPaid = inv.status === 'Lunas';
                const paidVal = isPaid ? grand : (inv.status === 'DP / Sebagian' ? Math.min(grand, dp) : 0);
                const remVal = Math.max(0, grand - paidVal);
                if (curr === 'USD') { totalUsd += grand; paidUsd += paidVal; recvUsd += remVal; }
                else { totalIdr += grand; paidIdr += paidVal; recvIdr += remVal; }
                return `<tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td style="font-weight:700; white-space:nowrap;">${escapeHtml(inv.invNumber || '-')}</td>
                    <td style="text-align:center; white-space:nowrap;">${escapeHtml(getRekapDocLabel(getRekapDocMode(inv), false))}</td>
                    <td style="white-space:nowrap;">${escapeHtml(inv.invDate || '-')}</td>
                    <td style="text-align:center; white-space:nowrap;">${escapeHtml(getRekapCategoryLabel(inv.category))}</td>
                    <td>${escapeHtml(inv.custName || '-')}</td>
                    <td style="text-align:center; white-space:nowrap;">${escapeHtml(inv.status || 'Belum Lunas')}</td>
                    <td style="text-align:right; white-space:nowrap; font-weight:600;">${escapeHtml(fmtMoney(grand, curr))}</td>
                    <td style="text-align:right; white-space:nowrap;">${remVal > 0 ? escapeHtml(fmtMoney(remVal, curr)) : '-'}</td>
                </tr>`;
            }).join('');

            const summaryParts = [];
            if (totalIdr > 0 || (totalIdr === 0 && totalUsd === 0)) {
                summaryParts.push(`<div><strong>IDR</strong> — Total: ${escapeHtml(fmtMoney(totalIdr, 'IDR'))} &nbsp;|&nbsp; Lunas/DP: ${escapeHtml(fmtMoney(paidIdr, 'IDR'))} &nbsp;|&nbsp; Sisa Piutang: <strong style="color:#b45309;">${escapeHtml(fmtMoney(recvIdr, 'IDR'))}</strong></div>`);
            }
            if (totalUsd > 0) {
                summaryParts.push(`<div><strong>USD</strong> — Total: ${escapeHtml(fmtMoney(totalUsd, 'USD'))} &nbsp;|&nbsp; Lunas/DP: ${escapeHtml(fmtMoney(paidUsd, 'USD'))} &nbsp;|&nbsp; Sisa Piutang: <strong style="color:#b45309;">${escapeHtml(fmtMoney(recvUsd, 'USD'))}</strong></div>`);
            }

            return `
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0b2545; padding-bottom:10px; margin-bottom:14px;">
                    <div style="display:flex; align-items:center; gap:12px;">
                        <img src="https://marindojayamaros.com/LOGO%20MARINDO.png" alt="Logo" style="height:44px; object-fit:contain;" onerror="this.style.display='none'">
                        <div>
                            <div style="font-size:16px; font-weight:800; color:#0b2545; letter-spacing:0.5px;">PT MARINDO JAYA MAROS</div>
                            <div style="font-size:11px; color:#475569;">Laporan Rekapitulasi Invoice &amp; Penagihan</div>
                        </div>
                    </div>
                    <div style="text-align:right; font-size:10.5px; color:#475569; line-height:1.45;">
                        <div><strong>Jumlah Data:</strong> ${list.length} Dokumen</div>
                        <div><strong>Jenis Dokumen:</strong> ${escapeHtml(docTypeTxt)} &nbsp;|&nbsp; <strong>Periode:</strong> ${escapeHtml(periodTxt)}</div>
                        <div><strong>Kategori:</strong> ${escapeHtml(categoryFilter === 'ALL' ? 'Semua' : categoryFilter)} &nbsp;|&nbsp; <strong>Status:</strong> ${escapeHtml(statusFilter === 'ALL' ? 'Semua' : statusFilter)}</div>
                        <div><strong>Urutan:</strong> ${escapeHtml(sortTxt)} &nbsp;|&nbsp; <strong>Mata Uang:</strong> ${escapeHtml(currencyFilter === 'ALL' ? 'IDR & USD' : currencyFilter)}</div>
                    </div>
                </div>
                <table style="width:100%; border-collapse:collapse; font-size:10.5px;">
                    <thead>
                        <tr style="background:#0b2545; color:#ffffff;">
                            <th style="padding:7px 6px; border:1px solid #0b2545; width:34px;">No</th>
                            <th style="padding:7px 8px; border:1px solid #0b2545; text-align:left;">No. Invoice</th>
                            <th style="padding:7px 8px; border:1px solid #0b2545;">Jenis Dokumen</th>
                            <th style="padding:7px 8px; border:1px solid #0b2545; text-align:left;">Tanggal</th>
                            <th style="padding:7px 8px; border:1px solid #0b2545;">Kategori</th>
                            <th style="padding:7px 8px; border:1px solid #0b2545; text-align:left;">Customer / Buyer</th>
                            <th style="padding:7px 8px; border:1px solid #0b2545;">Status</th>
                            <th style="padding:7px 8px; border:1px solid #0b2545; text-align:right;">Total Tagihan</th>
                            <th style="padding:7px 8px; border:1px solid #0b2545; text-align:right;">Sisa Tagihan</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml || '<tr><td colspan="9" style="text-align:center; padding:18px; color:#64748b; border:1px solid #cbd5e1;">Tidak ada data sesuai filter.</td></tr>'}
                    </tbody>
                </table>
                <div style="margin-top:14px; padding:10px 12px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; font-size:11px; color:#0f172a; line-height:1.6;">
                    ${summaryParts.join('')}
                </div>
                <div style="margin-top:10px; text-align:right; font-size:10px; color:#64748b;">
                    Dicetak pada: ${escapeHtml(new Date().toLocaleString('id-ID'))}
                </div>
            `;
        }

        window.openRekapPrintPreview = function() {
            const list = getFilteredAndSortedRekapList();
            if (list.length === 0) {
                showToast('Belum ada data rekap invoice untuk dipratinjau.', 'warning');
                return;
            }
            const modal = document.getElementById('rekap-print-preview-modal');
            const body = document.getElementById('rekap-print-preview-body');
            if (!modal || !body) return;
            body.innerHTML = buildRekapPrintHtml(list);
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            if (window.lucide) window.lucide.createIcons();
        };

        window.closeRekapPrintPreview = function() {
            const modal = document.getElementById('rekap-print-preview-modal');
            if (modal) modal.classList.add('hidden');
            document.body.style.overflow = '';
        };

        window.printRekapPreview = function() {
            const list = getFilteredAndSortedRekapList();
            const content = buildRekapPrintHtml(list);
            const win = window.open('', '_blank', 'width=1100,height=750');
            if (!win) {
                showToast('Popup diblokir browser. Izinkan popup untuk mencetak rekap.', 'warning');
                return;
            }
            win.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Rekap Invoice - PT Marindo Jaya Maros</title>
                <style>
                    @page { size: 330mm 215mm; margin: 12mm; }
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 12px; }
                    td, th { border: 1px solid #cbd5e1; padding: 6px 8px; }
                    tr:nth-child(even) td { background: #f8fafc; }
                    @media print { body { padding: 0; } }
                </style></head><body>${content}</body></html>`);
            win.document.close();
            win.focus();
            setTimeout(() => { win.print(); }, 250);
        };

        function renderRekapTable() {
            const tbody = document.getElementById('rekap-table-body');
            const emptyState = document.getElementById('rekap-empty-state');
            if (!tbody) return;

            const startFilter = document.getElementById('rekap-filter-start')?.value || '';
            const endFilter = document.getElementById('rekap-filter-end')?.value || '';
            const resetPeriodBtn = document.getElementById('btn-reset-rekap-period');
            const periodPill = document.getElementById('rekap-period-summary-pill');
            const hasPeriodFilter = Boolean(startFilter || endFilter);
            if (resetPeriodBtn) resetPeriodBtn.classList.toggle('hidden', !hasPeriodFilter);
            const isEn = invoiceLang === 'en';
            if (periodPill) {
                periodPill.textContent = hasPeriodFilter
                    ? (isEn
                        ? `Period: ${startFilter || 'Start'} to ${endFilter || 'Now'}`
                        : `Periode: ${startFilter || 'Awal'} s/d ${endFilter || 'Sekarang'}`)
                    : (isEn ? 'Showing all transaction periods' : 'Menampilkan seluruh periode transaksi');
            }

            const allList = getRekapList();
            const currencyFilter = document.getElementById('rekap-filter-currency')?.value || 'ALL';
            const statusFilter = document.getElementById('rekap-filter-status')?.value || 'ALL';
            const filtered = getFilteredAndSortedRekapList();

            // Hitung ringkasan statistik berdasarkan daftar terfilter
            let countIdr = 0, countUsd = 0;
            let totalIdr = 0, totalUsd = 0;
            let paidIdr = 0, paidUsd = 0, paidCountIdr = 0, paidCountUsd = 0;
            let unpaidIdr = 0, unpaidUsd = 0, unpaidCountIdr = 0, unpaidCountUsd = 0;

            filtered.forEach(inv => {
                const curr = inv.currency === 'USD' ? 'USD' : 'IDR';
                const grand = Number(inv.grandTotal) || 0;
                const dp = Number(inv.dpAmount) || 0;
                const isPaid = inv.status === 'Lunas';
                const paidVal = isPaid ? grand : (inv.status === 'DP / Sebagian' ? Math.min(grand, dp) : 0);
                const unpaidVal = Math.max(0, grand - paidVal);

                if (curr === 'USD') {
                    countUsd++;
                    totalUsd += grand;
                    paidUsd += paidVal;
                    unpaidUsd += unpaidVal;
                    if (isPaid) paidCountUsd++; else unpaidCountUsd++;
                } else {
                    countIdr++;
                    totalIdr += grand;
                    paidIdr += paidVal;
                    unpaidIdr += unpaidVal;
                    if (isPaid) paidCountIdr++; else unpaidCountIdr++;
                }
            });

            const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
            setText('stat-total-count', String(filtered.length));
            setText('stat-currency-breakdown-count', `${countIdr} IDR • ${countUsd} USD`);
            setText('stat-total-amount-idr', formatCurrency(totalIdr, 'IDR'));
            setText('stat-total-amount-usd', formatCurrency(totalUsd, 'USD'));
            setText('stat-paid-amount-idr', formatCurrency(paidIdr, 'IDR'));
            setText('stat-paid-amount-usd', formatCurrency(paidUsd, 'USD'));
            setText('stat-paid-count', `${paidCountIdr} IDR • ${paidCountUsd} USD ${isEn ? 'paid' : 'lunas'}`);
            setText('stat-unpaid-amount-idr', formatCurrency(unpaidIdr, 'IDR'));
            setText('stat-unpaid-amount-usd', formatCurrency(unpaidUsd, 'USD'));
            setText('stat-unpaid-count', `${unpaidCountIdr} IDR • ${unpaidCountUsd} USD ${isEn ? 'pending' : 'tertunda'}`);
            const docTypeFilterActive = document.getElementById('rekap-filter-doctype')?.value || 'ALL';
            const monthlySourceList = docTypeFilterActive === 'ALL'
                ? allList
                : allList.filter(inv => getRekapDocMode(inv) === docTypeFilterActive);
            if (typeof renderRekapMonthlySummary === 'function') renderRekapMonthlySummary(monthlySourceList, currencyFilter, statusFilter);

            tbody.innerHTML = '';
            if (filtered.length === 0) {
                emptyState?.classList.remove('hidden');
                return;
            }
            emptyState?.classList.add('hidden');

            filtered.forEach(inv => {
                const curr = inv.currency === 'USD' ? 'USD' : 'IDR';
                const overdue = isInvoiceOverdue(inv);
                const firstItem = (inv.items && inv.items[0]?.name) ? inv.items[0].name : '-';
                const extraCount = (inv.items?.length || 0) > 1 ? ` (+${inv.items.length - 1} item)` : '';

                const statusTitle = isEn ? 'Click to change status' : 'Klik untuk ganti status';
                let statusBadge = '';
                if (inv.status === 'Lunas') {
                    statusBadge = `<button type="button" onclick="cycleInvoiceStatusFromRekap('${escapeHtml(inv.invNumber)}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-200 transition cursor-pointer" title="${statusTitle}">${isEn ? 'Paid' : 'Lunas'}</button>`;
                } else if (inv.status === 'DP / Sebagian') {
                    statusBadge = `<button type="button" onclick="cycleInvoiceStatusFromRekap('${escapeHtml(inv.invNumber)}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-100 hover:bg-sky-200 text-sky-800 border border-sky-200 transition cursor-pointer" title="${statusTitle}">${isEn ? 'Partial / DP' : 'DP / Sebagian'}</button>`;
                } else {
                    statusBadge = `<button type="button" onclick="cycleInvoiceStatusFromRekap('${escapeHtml(inv.invNumber)}')" class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-200 transition cursor-pointer" title="${statusTitle}">${isEn ? 'Unpaid' : 'Belum Lunas'}</button>`;
                }

                const tr = document.createElement('tr');
                tr.className = overdue ? 'bg-rose-50/50 hover:bg-rose-50 transition' : 'hover:bg-slate-50/90 transition';
                tr.innerHTML = `
                    <td class="py-3.5 px-4 align-top font-bold text-navy-950 whitespace-nowrap">
                        <div>${escapeHtml(inv.invNumber)}</div>
                        <div>${getRekapDocBadgeHtml(getRekapDocMode(inv), isEn)}</div>
                        ${overdue ? `<span class="block text-[10px] font-bold text-rose-600 mt-0.5">${isEn ? 'OVERDUE' : 'JATUH TEMPO'}</span>` : ''}
                    </td>
                    <td class="py-3.5 px-4 align-top text-xs whitespace-nowrap">
                        <div class="font-semibold text-slate-800">${escapeHtml(formatIndonesianLongDate(inv.invDate) || '-')}</div>
                        ${inv.includeDueDate && inv.invDueDate ? `<div class="text-[11px] ${overdue ? 'text-rose-600 font-bold' : 'text-slate-400'}">${isEn ? 'Due' : 'Tempo'}: ${escapeHtml(formatIndonesianLongDate(inv.invDueDate))}</div>` : ''}
                    </td>
                    <td class="py-3.5 px-4 align-top text-center whitespace-nowrap">
                        ${getRekapCategoryButtonHtml(inv.invNumber, inv.category, isEn)}
                    </td>
                    <td class="py-3.5 px-4 align-top">
                        <div class="font-bold text-slate-900 text-xs sm:text-sm">${escapeHtml(inv.custName || '-')}</div>
                        <div class="text-[11px] text-slate-400 truncate max-w-[200px]">${escapeHtml(inv.shipDestination || '')}</div>
                    </td>
                    <td class="py-3.5 px-4 align-top text-xs text-slate-700">
                        <span class="font-medium">${escapeHtml(firstItem)}</span>
                        <span class="text-slate-400">${escapeHtml(extraCount)}</span>
                    </td>
                    <td class="py-3.5 px-4 align-top text-center">
                        <span class="px-2 py-0.5 rounded text-[11px] font-bold ${curr === 'USD' ? 'bg-ocean-50 text-ocean-700 border border-ocean-200' : 'bg-slate-100 text-slate-700'}">${curr}</span>
                    </td>
                    <td class="py-3.5 px-4 align-top text-right font-extrabold text-navy-950 whitespace-nowrap">
                        ${formatCurrency(inv.grandTotal || 0, curr)}
                    </td>
                    <td class="py-3.5 px-4 align-top text-center whitespace-nowrap">
                        ${statusBadge}
                    </td>
                    <td class="py-3.5 px-4 align-top text-center whitespace-nowrap">
                        <div class="inline-flex items-center justify-center gap-1">
                            <button type="button" onclick="previewInvoiceFromRekap('${escapeHtml(inv.invNumber)}')" class="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 transition cursor-pointer" title="${isEn ? 'View Document Preview' : 'Lihat Pratinjau Dokumen'}">
                                <i data-lucide="eye" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="loadInvoiceFromRekap('${escapeHtml(inv.invNumber)}')" class="p-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white transition cursor-pointer" title="${isEn ? 'Open & Edit in Invoice' : 'Buka & Edit di Invoice'}">
                                <i data-lucide="pencil" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="openLogisticsDocFromRekap('${escapeHtml(inv.invNumber)}', 'PACKING_LIST')" class="p-1.5 rounded-lg bg-sky-50 hover:bg-sky-600 text-sky-700 hover:text-white border border-sky-200 transition cursor-pointer" title="${isEn ? 'Open as Packing List' : 'Buka sebagai Packing List'}">
                                <i data-lucide="package" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="openLogisticsDocFromRekap('${escapeHtml(inv.invNumber)}', 'DELIVERY_ORDER')" class="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 transition cursor-pointer" title="${isEn ? 'Open as Delivery Order' : 'Buka sebagai Surat Jalan'}">
                                <i data-lucide="truck" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="openLogisticsDocFromRekap('${escapeHtml(inv.invNumber)}', 'RECEIPT')" class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 transition cursor-pointer" title="${isEn ? 'Open as Receipt' : 'Buka sebagai Kwitansi'}">
                                <i data-lucide="receipt" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="sendRekapInvoiceToWhatsApp('${escapeHtml(inv.invNumber)}')" class="p-1.5 rounded-lg bg-[#f0fdf4] hover:bg-[#16a34a] text-[#15803d] hover:text-white border border-green-200 transition cursor-pointer" title="${isEn ? 'Send Summary via WhatsApp' : 'Kirim Ringkasan ke WhatsApp'}">
                                <i data-lucide="message-circle" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="deleteInvoiceFromRekap('${escapeHtml(inv.invNumber)}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" title="${isEn ? 'Delete from Recap' : 'Hapus dari Rekap'}">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            if (window.lucide) window.lucide.createIcons();
        }

        function openLogisticsDocFromRekap(invNumber, targetMode = 'PACKING_LIST') {
            const inv = getRekapList().find(item => item.invNumber === invNumber);
            if (!inv) {
                showToast('Data invoice tidak ditemukan.', 'warning');
                return;
            }
            switchTab('editor');
            applyRecapRecordToLogisticsDoc(inv, targetMode);
            if (inv.totalUnit && document.getElementById('table-total-unit')) {
                document.getElementById('table-total-unit').value = inv.totalUnit;
                handleTotalUnitChange(inv.totalUnit);
            }
            saveDraftState();
            const labelMap = {
                PACKING_LIST: 'Packing List',
                DELIVERY_ORDER: 'Surat Jalan',
                RECEIPT: 'Kwitansi',
                PROFORMA_INVOICE: 'Proforma Invoice',
                PURCHASE_ORDER: 'Purchase Order'
            };
            showToast(`${labelMap[targetMode] || 'Dokumen'} untuk ${invNumber} siap dibuka.`, 'info');
        }

        function exportRekapToCSV() {
            const list = getFilteredAndSortedRekapList();
            if (list.length === 0) {
                showToast('Belum ada data rekap invoice untuk diekspor.', 'warning');
                return;
            }

            const isEnCsv = invoiceLang === 'en';
            const headers = isEnCsv
                ? ['Invoice No.', 'Document Type', 'Category', 'Date', 'Due Date', 'Customer / Buyer', 'Destination', 'Currency', 'Subtotal', 'Discount', 'Freight', 'VAT', 'DP', 'Total Amount', 'Status']
                : ['No. Invoice', 'Jenis Dokumen', 'Kategori', 'Tanggal', 'Jatuh Tempo', 'Customer / Buyer', 'Tujuan', 'Mata Uang', 'Subtotal', 'Diskon', 'Freight', 'PPN', 'DP', 'Total Tagihan', 'Status'];
            const csvStatus = s => {
                if (!isEnCsv) return s || '';
                if (s === 'Lunas') return 'Paid';
                if (s === 'DP / Sebagian') return 'Partial / DP';
                if (s === 'Belum Lunas') return 'Unpaid';
                return s || '';
            };
            const rows = list.map(inv => [
                `"${(inv.invNumber || '').replace(/"/g, '""')}"`,
                `"${getRekapDocLabel(getRekapDocMode(inv), isEnCsv).replace(/"/g, '""')}"`,
                `"${getRekapCategoryLabel(inv.category).replace(/"/g, '""')}"`,
                `"${inv.invDate || ''}"`,
                `"${inv.invDueDate || ''}"`,
                `"${(inv.custName || '').replace(/"/g, '""')}"`,
                `"${(inv.shipDestination || '').replace(/"/g, '""')}"`,
                `"${inv.currency || 'IDR'}"`,
                inv.subtotal || 0,
                inv.discount || 0,
                inv.freightCost || 0,
                inv.ppnAmount || 0,
                inv.dpAmount || 0,
                inv.grandTotal || 0,
                `"${csvStatus(inv.status)}"`
            ].join(','));

            const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Rekap_Invoice_Marindo_${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('File Rekap CSV berhasil diunduh.', 'success');
        }

        function exportDatabaseBackup() {
            const backup = {
                exportedAt: new Date().toISOString(),
                company: 'PT MARINDO JAYA MAROS',
                rekap: getRekapList(),
                buyers: getBuyersList(),
                products: getProductsList(),
                counter: getNextCounter(),
                bankSettings: window.CloudBridge ? window.CloudBridge.getBankSettings() : {}
            };
            const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Backup_Marindo_System_${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('File Backup JSON berhasil diunduh.', 'success');
        }

        function handleRestoreBackupFile(event) {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = async function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    if (!window.CloudBridge || !window.CloudBridge.isReady()) {
                        showToast('Silakan masuk (Login) untuk memulihkan backup.', 'warning');
                        return;
                    }
                    if (Array.isArray(data.rekap)) {
                        for (const inv of data.rekap) {
                            if (inv && inv.invNumber) await window.CloudBridge.saveInvoice(inv);
                        }
                    }
                    if (Array.isArray(data.buyers)) {
                        for (const b of data.buyers) {
                            if (b && b.name) await window.CloudBridge.saveBuyer(b);
                        }
                    }
                    if (Array.isArray(data.products)) {
                        for (const p of data.products) {
                            if (p && p.name) await window.CloudBridge.saveProduct(p);
                        }
                    }
                    if (data.counter) await window.CloudBridge.setCounter(parseInt(data.counter, 10) || 1);
                    if (data.bankSettings) await window.CloudBridge.saveBankSettings(data.bankSettings);
                    showToast('Data backup berhasil dipulihkan!', 'success');
                } catch (err) {
                    showToast('Format file backup tidak valid: ' + err.message, 'error');
                }
            };
            reader.readAsText(file);
            event.target.value = '';
        }

        // =====================================================================
        // 6. NAVIGASI TAB, CETAK BERSIH (ANTI-DOUBLE), & UTILITAS UI
        // =====================================================================
        window.toggleMobileSidebar = function(forceOpen) {
            const sb = document.getElementById('appSidebar');
            const bd = document.getElementById('sidebarBackdrop');
            if (!sb || !bd) return;
            const open = typeof forceOpen === 'boolean' ? forceOpen : sb.classList.contains('-translate-x-full');
            if (open) {
                sb.classList.remove('-translate-x-full');
                bd.classList.remove('hidden');
            } else {
                sb.classList.add('-translate-x-full');
                bd.classList.add('hidden');
            }
        };

        window.toggleSidebarVisibility = function(forceShow) {
            const sb = document.getElementById('appSidebar');
            if (!sb) return;
            if (window.innerWidth < 1024) {
                window.toggleMobileSidebar(forceShow);
                return;
            }
            const isHidden = sb.classList.contains('lg:hidden');
            const shouldShow = typeof forceShow === 'boolean' ? forceShow : isHidden;
            const hdrBtn = document.getElementById('btnToggleSidebar');
            if (shouldShow) {
                sb.classList.remove('lg:hidden');
                if (hdrBtn) hdrBtn.classList.add('lg:hidden');
                try { localStorage.setItem('mjm_sidebar_hidden_v1', '0'); } catch (e) {}
            } else {
                sb.classList.add('lg:hidden');
                if (hdrBtn) hdrBtn.classList.remove('lg:hidden');
                try { localStorage.setItem('mjm_sidebar_hidden_v1', '1'); } catch (e) {}
            }
        };

        (function restoreInvoiceSidebarState() {
            try {
                if (window.innerWidth >= 1024 && localStorage.getItem('mjm_sidebar_hidden_v1') === '1') {
                    document.getElementById('appSidebar')?.classList.add('lg:hidden');
                    document.getElementById('btnToggleSidebar')?.classList.remove('lg:hidden');
                }
            } catch (e) {}
        })();

        
        
        const DASHBOARD_I18N = {
            id: {
                dash_title: 'Dashboard',
                dash_sub: 'Ringkasan cepat invoice, data buyer, dan katalog produk.',
                dash_btn_new: 'Buat Invoice Baru',
                dash_btn_rekap: 'Buka Rekapitulasi',
                dash_stat_rekap: 'Total Invoice Tersimpan',
                dash_stat_unpaid: 'Belum Lunas / DP',
                dash_stat_buyers: 'Database Buyer',
                dash_stat_products: 'Master Produk',
                dash_recent: 'Invoice Terbaru',
                dash_view_all: 'Lihat Semua'
            },
            en: {
                dash_title: 'Dashboard',
                dash_sub: 'Quick summary of invoices, buyer database, and product catalog.',
                dash_btn_new: 'New Invoice',
                dash_btn_rekap: 'Open Recap',
                dash_stat_rekap: 'Saved Invoices',
                dash_stat_unpaid: 'Unpaid / Partial',
                dash_stat_buyers: 'Buyer Database',
                dash_stat_products: 'Product Catalog',
                dash_recent: 'Recent Invoices',
                dash_view_all: 'View All'
            }
        };
        function applyDashboardLanguage(lang) {
            const dict = DASHBOARD_I18N[lang === 'en' ? 'en' : 'id'] || DASHBOARD_I18N.id;
            document.querySelectorAll('#view-dashboard [data-inv-i18n]').forEach(el => {
                const k = el.getAttribute('data-inv-i18n');
                if (k && dict[k]) el.textContent = dict[k];
            });
        }

        function formatCompactIdr(num) {
            const val = Number(num) || 0;
            const abs = Math.abs(val);
            if (abs >= 1e9) return (val / 1e9).toFixed(1).replace('.', ',') + ' M';
            if (abs >= 1e6) return (val / 1e6).toFixed(1).replace('.', ',') + ' jt';
            if (abs >= 1e3) return Math.round(val / 1e3) + ' rb';
            return String(Math.round(val));
        }

        function renderDashboardSummary() {
            const rawRekap = typeof getRekapList === 'function' ? getRekapList() : [];
            const rekap = rawRekap.slice().sort((a, b) => {
                const ta = new Date(a.updatedAt || a.savedAt || a.invDate || 0).getTime() || 0;
                const tb = new Date(b.updatedAt || b.savedAt || b.invDate || 0).getTime() || 0;
                if (tb !== ta) return tb - ta;
                return String(b.invNumber || '').localeCompare(String(a.invNumber || ''));
            });
            const buyers = typeof getBuyersList === 'function' ? getBuyersList() : [];
            const products = typeof getProductsList === 'function' ? getProductsList() : [];
            const unpaid = rekap.filter(x => x.status !== 'Lunas').length;

            const elR = document.getElementById('dash-stat-rekap');
            const elU = document.getElementById('dash-stat-unpaid');
            const elB = document.getElementById('dash-stat-buyers');
            const elP = document.getElementById('dash-stat-products');
            if (elR) elR.textContent = String(rekap.length);
            if (elU) elU.textContent = String(unpaid);
            if (elB) elB.textContent = String(buyers.length);
            if (elP) elP.textContent = String(products.length);

            const isEnD = invoiceLang === 'en';
            const statusLabel = s => {
                if (!isEnD) return s || 'Belum Lunas';
                if (s === 'Lunas') return 'Paid';
                if (s === 'DP / Sebagian') return 'Partial / DP';
                return 'Unpaid';
            };
            const fmtMoney = (amt, cur) => (typeof formatCurrencyValue === 'function'
                ? formatCurrencyValue(amt || 0, cur || 'IDR')
                : `${cur === 'USD' ? '$' : 'Rp'} ${(Number(amt) || 0).toLocaleString('id-ID')}`);

            // --- Infografis 1: Tren Omzet Bulanan (6 Bulan Terakhir) ---
            const chartEl = document.getElementById('dash-monthly-chart');
            const totalIdrEl = document.getElementById('dash-chart-total-idr');
            const usdNoteEl = document.getElementById('dash-chart-usd-note');
            if (chartEl) {
                const now = new Date();
                const months = [];
                const monthNames = isEnD
                    ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                    : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                for (let i = 5; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                    months.push({ key, label: monthNames[d.getMonth()], idr: 0, usd: 0, count: 0 });
                }
                let grandIdr6m = 0, grandUsd6m = 0;
                rekap.forEach(inv => {
                    const dt = String(inv.invDate || inv.savedAt || '').slice(0, 7);
                    const bucket = months.find(m => m.key === dt);
                    const cur = (inv.currency || 'IDR').toUpperCase();
                    const total = Number(inv.grandTotal) || 0;
                    if (bucket) {
                        bucket.count += 1;
                        if (cur === 'USD') { bucket.usd += total; grandUsd6m += total; }
                        else { bucket.idr += total; grandIdr6m += total; }
                    }
                });
                const maxVal = Math.max(...months.map(m => m.idr), 1);
                chartEl.innerHTML = months.map(m => {
                    const barPx = m.idr > 0 ? Math.max(10, Math.round((m.idr / maxVal) * 112)) : 4;
                    const barColor = m.idr > 0
                        ? 'bg-gradient-to-t from-navy-900 via-ocean-600 to-cyan-400 shadow-sm group-hover:brightness-110'
                        : 'bg-slate-200/80';
                    const topTxt = m.idr > 0 ? formatCompactIdr(m.idr) : '-';
                    return `<div class="group flex-1 flex flex-col items-center justify-end min-w-[44px]" title="${m.label}: ${fmtMoney(m.idr, 'IDR')} (${m.count} dok)">
                        <span class="text-[10px] font-bold ${m.idr > 0 ? 'text-navy-900' : 'text-slate-400'} mb-1.5 truncate max-w-full tabular-nums">${topTxt}</span>
                        <div class="w-full max-w-[46px] h-[112px] flex items-end bg-slate-50 rounded-t-lg overflow-hidden">
                            <div class="w-full rounded-t-lg transition-all duration-300 ${barColor}" style="height: ${barPx}px;"></div>
                        </div>
                        <span class="text-[10.5px] font-bold text-slate-600 mt-1.5">${m.label}</span>
                    </div>`;
                }).join('');
                if (totalIdrEl) totalIdrEl.textContent = fmtMoney(grandIdr6m, 'IDR');
                if (usdNoteEl) {
                    if (grandUsd6m > 0) {
                        usdNoteEl.textContent = `Omzet USD (6 bln): ${fmtMoney(grandUsd6m, 'USD')}`;
                        usdNoteEl.classList.remove('hidden');
                    } else {
                        usdNoteEl.classList.add('hidden');
                    }
                }
            }

            // --- Infografis 2: Distribusi Status Pembayaran ---
            const statusBarEl = document.getElementById('dash-status-bar');
            const statusLegendEl = document.getElementById('dash-status-legend');
            const paidPctEl = document.getElementById('dash-paid-pct');
            const recvEl = document.getElementById('dash-receivables-idr');
            const recvUsdEl = document.getElementById('dash-receivables-usd');
            const cntPaid = rekap.filter(x => x.status === 'Lunas').length;
            const cntDp = rekap.filter(x => x.status === 'DP / Sebagian').length;
            const cntUnpaid = Math.max(0, rekap.length - cntPaid - cntDp);
            const totalDocs = rekap.length || 0;
            const paidPct = totalDocs > 0 ? Math.round((cntPaid / totalDocs) * 100) : 0;
            const dpPct = totalDocs > 0 ? Math.round((cntDp / totalDocs) * 100) : 0;
            const unpaidPct = totalDocs > 0 ? Math.max(0, 100 - paidPct - dpPct) : 0;
            if (paidPctEl) paidPctEl.textContent = `${paidPct}% ${isEnD ? 'Paid' : 'Lunas'}`;
            if (statusBarEl) {
                statusBarEl.innerHTML = totalDocs > 0
                    ? `<div class="h-full bg-emerald-500 transition-all" style="width:${paidPct}%"></div><div class="h-full bg-sky-500 transition-all" style="width:${dpPct}%"></div><div class="h-full bg-amber-400 transition-all" style="width:${unpaidPct}%"></div>`
                    : `<div class="h-full w-full bg-slate-200"></div>`;
            }
            if (statusLegendEl) {
                statusLegendEl.innerHTML = `
                    <div class="rounded-xl bg-emerald-50/80 border border-emerald-100 py-2.5 px-1">
                        <p class="text-base font-extrabold text-emerald-700 leading-none tabular-nums">${cntPaid}</p>
                        <p class="text-[10.5px] font-semibold text-emerald-800/80 mt-1">${isEnD ? 'Paid' : 'Lunas'}</p>
                    </div>
                    <div class="rounded-xl bg-sky-50/80 border border-sky-100 py-2.5 px-1">
                        <p class="text-base font-extrabold text-sky-700 leading-none tabular-nums">${cntDp}</p>
                        <p class="text-[10.5px] font-semibold text-sky-800/80 mt-1">DP</p>
                    </div>
                    <div class="rounded-xl bg-amber-50/80 border border-amber-100 py-2.5 px-1">
                        <p class="text-base font-extrabold text-amber-700 leading-none tabular-nums">${cntUnpaid}</p>
                        <p class="text-[10.5px] font-semibold text-amber-800/80 mt-1">${isEnD ? 'Unpaid' : 'Belum'}</p>
                    </div>`;
            }
            let totalRecvIdr = 0;
            let totalRecvUsd = 0;
            rekap.forEach(inv => {
                if (inv.status === 'Lunas') return;
                const due = (inv.includeDp && Number(inv.dpAmount) > 0)
                    ? Math.max(0, Number(inv.balanceDue) || (Number(inv.grandTotal || 0) - Number(inv.dpAmount || 0)))
                    : (Number(inv.grandTotal) || 0);
                if ((inv.currency || 'IDR').toUpperCase() === 'USD') totalRecvUsd += due;
                else totalRecvIdr += due;
            });
            if (recvEl) recvEl.textContent = fmtMoney(totalRecvIdr, 'IDR');
            if (recvUsdEl) {
                if (totalRecvUsd > 0) {
                    recvUsdEl.textContent = `Piutang USD: ${fmtMoney(totalRecvUsd, 'USD')}`;
                    recvUsdEl.classList.remove('hidden');
                } else {
                    recvUsdEl.classList.add('hidden');
                }
            }

            // --- Infografis 3: Komposisi Jenis Dokumen ---
            const docTypesEl = document.getElementById('dash-doc-types-chart');
            const docTypesTotEl = document.getElementById('dash-doc-types-total');
            if (docTypesTotEl) docTypesTotEl.textContent = `${totalDocs} ${isEnD ? 'Docs' : 'Dokumen'}`;
            if (docTypesEl) {
                const defs = [
                    { key: 'INVOICE', label: 'Invoice', color: 'bg-sky-600' },
                    { key: 'PROFORMA_INVOICE', label: 'Proforma Invoice', color: 'bg-indigo-500' },
                    { key: 'PURCHASE_ORDER', label: 'Purchase Order', color: 'bg-violet-500' },
                    { key: 'PACKING_LIST', label: 'Packing List', color: 'bg-cyan-500' },
                    { key: 'DELIVERY_ORDER', label: isEnD ? 'Delivery Order' : 'Surat Jalan', color: 'bg-emerald-500' },
                    { key: 'RECEIPT', label: isEnD ? 'Receipt' : 'Kwitansi', color: 'bg-amber-500' }
                ];
                const counts = {};
                rekap.forEach(inv => {
                    const k = String(inv.docMode || inv.mode || 'INVOICE').toUpperCase();
                    counts[k] = (counts[k] || 0) + 1;
                });
                const maxC = Math.max(...defs.map(d => counts[d.key] || 0), 1);
                const visibleDefs = defs.filter(d => (counts[d.key] || 0) > 0 || d.key === 'INVOICE' || d.key === 'PACKING_LIST' || d.key === 'DELIVERY_ORDER');
                docTypesEl.innerHTML = visibleDefs.map(d => {
                    const c = counts[d.key] || 0;
                    const w = c > 0 ? Math.max(6, Math.round((c / maxC) * 100)) : 0;
                    return `<div class="space-y-1">
                        <div class="flex items-center justify-between text-[11px]">
                            <span class="font-semibold text-slate-700">${d.label}</span>
                            <span class="font-bold text-slate-900 tabular-nums">${c}</span>
                        </div>
                        <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div class="h-full rounded-full ${d.color} transition-all duration-300" style="width:${w}%"></div>
                        </div>
                    </div>`;
                }).join('');
            }

            // --- Tabel Invoice Terbaru (5 Terbaru) ---
            const tbody = document.getElementById('dash-recent-tbody');
            if (!tbody) return;
            if (!rekap.length) {
                tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400">${isEnD ? 'No saved invoices yet.' : 'Belum ada invoice tersimpan.'}</td></tr>`;
                if (window.lucide) window.lucide.createIcons();
                return;
            }
            const docBadgeMap = {
                INVOICE: { lbl: 'INV', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
                PROFORMA_INVOICE: { lbl: 'PI', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
                PURCHASE_ORDER: { lbl: 'PO', cls: 'bg-violet-50 text-violet-700 border-violet-200' },
                PACKING_LIST: { lbl: 'PL', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
                DELIVERY_ORDER: { lbl: 'SJ', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                RECEIPT: { lbl: 'KW', cls: 'bg-amber-50 text-amber-700 border-amber-200' }
            };
            const fmtShortDate = (raw) => {
                const s = String(raw || '').slice(0, 10);
                if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return s || '-';
                const [y, m, d] = s.split('-');
                const mNames = isEnD
                    ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                    : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                return `${parseInt(d, 10)} ${mNames[parseInt(m, 10) - 1] || m} ${y}`;
            };
            tbody.innerHTML = rekap.slice(0, 5).map(inv => {
                const st = inv.status || 'Belum Lunas';
                const badgeCls = st === 'Lunas'
                    ? 'bg-emerald-100 text-emerald-800'
                    : st === 'DP / Sebagian'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-amber-100 text-amber-800';
                const dMode = String(inv.docMode || inv.mode || 'INVOICE').toUpperCase();
                const dMeta = docBadgeMap[dMode] || docBadgeMap.INVOICE;
                const invNoEsc = escapeHtml(String(inv.invNumber || '').replace(/'/g, "\\'"));
                return `<tr class="hover:bg-sky-50/50 transition cursor-pointer" onclick="if(typeof loadInvoiceFromRekap==='function' && '${invNoEsc}'){loadInvoiceFromRekap('${invNoEsc}');}else{switchTab('rekap');}">
                    <td class="py-3 px-4 font-bold text-navy-950 whitespace-nowrap">
                        <span class="inline-flex items-center gap-1.5">
                            <span class="px-1.5 py-0.5 rounded border text-[9.5px] font-extrabold ${dMeta.cls}">${dMeta.lbl}</span>
                            <span>${escapeHtml(inv.invNumber || '-')}</span>
                        </span>
                    </td>
                    <td class="py-3 px-4 text-slate-700 font-medium">${escapeHtml(inv.custName || '-')}</td>
                    <td class="py-3 px-4 text-slate-500 whitespace-nowrap">${escapeHtml(fmtShortDate(inv.invDate || inv.savedAt))}</td>
                    <td class="py-3 px-4 text-center whitespace-nowrap"><span class="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${badgeCls}">${escapeHtml(statusLabel(st))}</span></td>
                    <td class="py-3 px-4 text-right font-extrabold text-navy-950 whitespace-nowrap tabular-nums">${escapeHtml(fmtMoney(inv.grandTotal || 0, inv.currency || 'IDR'))}</td>
                </tr>`;
            }).join('');
            if (window.lucide) window.lucide.createIcons();
        }

        function syncSidebarDocActive(modeOverride) {
            const sel = document.getElementById('doc-mode-select');
            const activeMode = modeOverride || (sel ? sel.value : 'INVOICE');
            document.querySelectorAll('.sidebar-doc-item').forEach(btn => {
                const isActive = btn.getAttribute('data-doc-mode') === activeMode;
                if (isActive) {
                    btn.className = 'sidebar-doc-item w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11.5px] font-bold bg-white/20 text-white shadow-2xs transition cursor-pointer text-left';
                } else {
                    btn.className = 'sidebar-doc-item w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[11.5px] font-medium text-blue-100/80 hover:text-white hover:bg-white/10 transition cursor-pointer text-left';
                }
            });
        }

        function toggleSidebarDocMenu() {
            const sub = document.getElementById('sidebar-doc-submenu');
            const chev = document.getElementById('sidebar-doc-chevron');
            const btnEd = document.getElementById('tab-btn-editor');
            if (!sub) {
                switchTab('editor');
                return;
            }
            const willOpen = sub.classList.contains('hidden');
            sub.classList.toggle('hidden', !willOpen);
            if (chev) chev.classList.toggle('rotate-180', willOpen);
            if (btnEd) btnEd.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            if (willOpen) syncSidebarDocActive();
        }

        function openDocumentFromSidebar(mode) {
            const sel = document.getElementById('doc-mode-select');
            if (sel && mode) sel.value = mode;
            if (typeof changeDocumentMode === 'function') changeDocumentMode();
            if (typeof saveDraftState === 'function') saveDraftState();
            switchTab('editor');
            syncSidebarDocActive(mode);
        }

        function switchTab(tabName) {
            if (window.innerWidth < 1024) window.toggleMobileSidebar?.(false);
            const views = {
                dashboard: document.getElementById('view-dashboard'),
                editor: document.getElementById('view-editor'),
                buyers: document.getElementById('view-buyers'),
                products: document.getElementById('view-products'),
                rekap: document.getElementById('view-rekap'),
                settings: document.getElementById('view-settings')
            };
            const buttons = {
                dashboard: document.getElementById('tab-btn-dashboard'),
                editor: document.getElementById('tab-btn-editor'),
                buyers: document.getElementById('tab-btn-buyers'),
                products: document.getElementById('tab-btn-products'),
                rekap: document.getElementById('tab-btn-rekap'),
                settings: document.getElementById('tab-btn-settings')
            };

            Object.entries(views).forEach(([key, el]) => {
                if (!el) return;
                el.classList.toggle('hidden', key !== tabName);
            });

            Object.entries(buttons).forEach(([key, btn]) => {
                if (!btn) return;
                const isCountBtn = key === 'buyers' || key === 'products' || key === 'rekap' || key === 'editor';
                const baseLayout = isCountBtn ? 'justify-between' : 'gap-2.5';
                if (key === tabName) {
                    btn.className = `w-full flex items-center ${baseLayout} px-3 py-2 rounded-lg text-xs font-semibold bg-sky-500/25 text-white border-l-2 border-sky-400 shadow-xs transition cursor-pointer text-left`;
                } else {
                    btn.className = `w-full flex items-center ${baseLayout} px-3 py-2 rounded-lg text-xs font-medium text-blue-100/80 hover:text-white hover:bg-white/10 border-l-2 border-transparent transition cursor-pointer text-left`;
                }
            });

            const toolbarActions = document.getElementById('editor-toolbar-actions');
            if (toolbarActions) {
                toolbarActions.classList.toggle('hidden', tabName !== 'editor');
                toolbarActions.classList.toggle('flex', tabName === 'editor');
            }

            if (tabName === 'editor') {
                const sub = document.getElementById('sidebar-doc-submenu');
                const chev = document.getElementById('sidebar-doc-chevron');
                const btnEd = document.getElementById('tab-btn-editor');
                if (sub) sub.classList.remove('hidden');
                if (chev) chev.classList.add('rotate-180');
                if (btnEd) btnEd.setAttribute('aria-expanded', 'true');
                if (typeof syncSidebarDocActive === 'function') syncSidebarDocActive();
            }
            if (tabName === 'dashboard' && typeof renderDashboardSummary === 'function') renderDashboardSummary();
            if (tabName === 'buyers') renderBuyersTable();
            if (tabName === 'products') renderProductsTable();
            if (tabName === 'rekap') renderRekapTable();
            if (tabName === 'settings' && typeof loadCompanySettingsToPage === 'function') loadCompanySettingsToPage(false);
            if (window.lucide) window.lucide.createIcons();
        }

        function refreshPageApp() {
            saveDraftState();
            window.location.reload();
        }

        function confirmNewInvoice() {
            openConfirmModal(
                'Buat Dokumen Baru?',
                'Formulir akan dikosongkan dan nomor urut invoice dinaikkan untuk transaksi baru. Pastikan dokumen sebelumnya sudah disimpan.',
                () => {
                    clearDraftState();
                    initDates();
                    generateAutoInvoiceNumber();
                    document.getElementById('inv-po').value = '';
                    document.getElementById('inv-status').value = 'Belum Lunas';
                    document.getElementById('cust-name').value = '';
                    document.getElementById('cust-address').value = '';
                    document.getElementById('cust-contact').value = '';
                    document.getElementById('ship-destination').value = '';
                    if (document.getElementById('ship-voyage')) document.getElementById('ship-voyage').value = '';
                    document.getElementById('ship-method').value = '';
                    document.getElementById('ship-notes').value = '';
                    document.getElementById('input-discount').value = '0';
                    if (document.getElementById('input-adjustment')) document.getElementById('input-adjustment').value = '0';
                    if (document.getElementById('input-adjustment-note')) document.getElementById('input-adjustment-note').value = 'Pengurangan karena kesalahan';
                    if (document.getElementById('toggle-adjustment')) document.getElementById('toggle-adjustment').checked = false;
                    document.getElementById('input-freight').value = '0';
                    document.getElementById('input-dp').value = '0';

                    invoiceItems = [{
                        id: Date.now(),
                        name: '',
                        variants: [{ id: Date.now() + 1, spec: '', qty: 0, unit: 'Box', mcNet: 10, grossWeight: 0, price: 0 }]
                    }];
                    containerStowageRows = [{ id: Date.now(), tier: 'Tier 1', productName: '', size: '', jumlah: 0, unit: 'Box' }];
                    document.getElementById('lampiran-notes').value = '';

                    renderItemsTable();
                    renderContainerLampiranTable();
                    recalculateAll();
                    syncContainerLampiranMeta();
                    initAutoResizeTextareas();
                    showToast('Formulir invoice baru siap diisi.', 'success');
                }
            );
        }

        function prepareCleanPrintMirrors() {
            // Hapus mirror lama agar tidak pernah ganda
            document.querySelectorAll('.form-print-mirror').forEach(el => el.remove());
            document.querySelectorAll('.has-form-mirror').forEach(el => el.classList.remove('has-form-mirror'));

            const root = document.getElementById('view-editor');
            if (!root) return;

            const fields = root.querySelectorAll('input[type="text"], textarea');
            fields.forEach(field => {
                if (field.classList.contains('no-print')) return;
                // Jangan sisipkan form-print-mirror ke dalam tabel item maupun lampiran kontainer
                if (field.closest('#invoice-items-table') || field.closest('#container-lampiran-table')) return;
                if (field.id === 'lampiran-container-no') return;
                if (field.id === 'inv-date-display' || field.id === 'inv-due-date-display') return;

                const parent = field.parentElement;
                if (!parent) return;

                const val = (field.value || '').trim();
                const mirror = document.createElement('div');
                if (field.tagName === 'TEXTAREA') { mirror.style.whiteSpace = 'pre-wrap'; mirror.style.overflowWrap = 'break-word'; }
                let cleanedFieldCls = (field.className || '')
                    .replace(/\bdoc-input(-box)?\b/g, '')
                    .replace(/\btable-field-input\b/g, '');
                if (field.id === 'comp-address' || field.id === 'bank-account' || field.closest('#box-bank-info') || field.closest('#section-footer-notes')) {
                    cleanedFieldCls = cleanedFieldCls
                        .replace(/\bborder(-[^\s]*)?\b/g, '')
                        .replace(/\bbg-[^\s]+\b/g, '')
                        .replace(/\brounded(-[^\s]*)?\b/g, '')
                        .replace(/\bpx-[^\s]+\b/g, '')
                        .replace(/\bpy-[^\s]+\b/g, '');
                }
                mirror.className = 'form-print-mirror hidden ' + cleanedFieldCls;
                if (!val) {
                    mirror.classList.add('empty-print-mirror');
                }
                mirror.textContent = val;

                parent.classList.add('has-form-mirror');
                parent.appendChild(mirror);
            });
        }

        let isPrintInProgress = false;

        function getDocumentPdfShareUrl() {
            const invNumber = (document.getElementById('inv-number')?.value || '').trim();
            const docMode = (document.getElementById('doc-mode-select')?.value || 'INVOICE').trim();
            const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
            const baseUrl = isHttp
                ? (window.location.origin + window.location.pathname)
                : 'https://invoice.marindojayamaros.com/';
            const params = new URLSearchParams();
            params.set('view', 'verify');
            if (invNumber) params.set('doc', invNumber);
            if (docMode && docMode !== 'INVOICE') params.set('mode', docMode);
            return `${baseUrl}?${params.toString()}`;
        }

        function updateElectronicSignatureQR() {
            const box = document.getElementById('ttd-qr-box');
            if (!box) return;
            const url = getDocumentPdfShareUrl();
            box.title = url;
            if (typeof window.qrcode === 'function') {
                try {
                    const qr = window.qrcode(0, 'L');
                    qr.addData(url);
                    qr.make();
                    const dataUrl = qr.createDataURL(4, 0);
                    box.innerHTML = `<img src="${dataUrl}" alt="QR Tanda Tangan Elektronik" style="width:60px;height:60px;display:block;">`;
                } catch (err) {
                    console.warn('QR render error:', err);
                }
            }
        }
        window.updateElectronicSignatureQR = updateElectronicSignatureQR;

        async function publishDocumentForQrSilent(isPrinting = false) {
            try {
                if (!window.CloudBridge || !window.CloudBridge.isReady()) return;
                const invNumber = (document.getElementById('inv-number')?.value || '').trim();
                const custName = (document.getElementById('cust-name')?.value || '').trim();
                if (!invNumber || !custName) return;

                const totals = recalculateAll();
                const record = {
                    invNumber,
                    invDate: document.getElementById('inv-date')?.value || '',
                    invDueDate: document.getElementById('inv-due-date')?.value || '',
                    includeDueDate: Boolean(document.getElementById('toggle-duedate')?.checked),
                    includePo: Boolean(document.getElementById('toggle-po')?.checked),
                includeShipping: document.getElementById('toggle-shipping') ? Boolean(document.getElementById('toggle-shipping').checked) : true,
                    includeMcNet: Boolean(document.getElementById('toggle-mcnet')?.checked),
                    includeNetWeight: Boolean(document.getElementById('toggle-netweight')?.checked),
                category: document.getElementById('inv-category-select')?.value || 'Penjualan',
                includeQty: document.getElementById('toggle-qty') ? Boolean(document.getElementById('toggle-qty').checked) : true,
                includeUnit: document.getElementById('toggle-unit') ? Boolean(document.getElementById('toggle-unit').checked) : true,
                    includeDiscount: Boolean(document.getElementById('toggle-discount')?.checked),
                includeAdjustment: Boolean(document.getElementById('toggle-adjustment')?.checked),
                    includeFreight: Boolean(document.getElementById('toggle-freight')?.checked),
                    includePpn: Boolean(document.getElementById('toggle-ppn')?.checked),
                    includeDp: Boolean(document.getElementById('toggle-dp')?.checked),
                    includeContainerLampiran: Boolean(document.getElementById('toggle-container-lampiran')?.checked),
                    invPo: document.getElementById('inv-po')?.value || '',
                    status: document.getElementById('inv-status')?.value || 'Belum Lunas',
                    currency: totals.currency,
                    custName,
                    custAddress: document.getElementById('cust-address')?.value || '',
                    custContact: document.getElementById('cust-contact')?.value || '',
                    shipDestination: document.getElementById('ship-destination')?.value || '',
                    shipVoyage: document.getElementById('ship-voyage')?.value || '',
                    shipMethod: document.getElementById('ship-method')?.value || '',
                    shipNotes: document.getElementById('ship-notes')?.value || '',
                    items: JSON.parse(JSON.stringify(invoiceItems)),
                    totalUnit: document.getElementById('table-total-unit')?.value || 'Box',
                    containerStowageRows: JSON.parse(JSON.stringify(containerStowageRows || [])),
                    lampiranNotes: document.getElementById('lampiran-notes')?.value || '',
                    subtotal: totals.subtotal,
                    discount: totals.discountAmount,
                adjustment: totals.adjustmentAmount,
                adjustmentNote: totals.adjustmentNote,
                    freightCost: totals.freightCost,
                    ppnAmount: totals.ppnAmount,
                    dpAmount: totals.dpAmount,
                    grandTotal: totals.grandTotal,
                    balanceDue: totals.balanceDue,
                    bankName: document.getElementById('bank-name')?.value || '',
                    bankSwift: document.getElementById('bank-swift')?.value || '',
                    bankAccount: document.getElementById('bank-account')?.value || '',
                    bankHolder: document.getElementById('bank-holder')?.value || '',
                    footerNotes: document.getElementById('inv-footer-notes')?.value || '',
                    signName: document.getElementById('sign-name')?.value || 'H. HERMAN R',
                    signTitle: document.getElementById('sign-title')?.value || 'Direktur',
                    docMode: document.getElementById('doc-mode-select')?.value || 'INVOICE',
                    createdAt: getRekapList().find(item => item.invNumber === invNumber)?.createdAt || new Date().toISOString(),
                    printedAt: isPrinting ? new Date().toISOString() : (getRekapList().find(item => item.invNumber === invNumber)?.printedAt || ''),
                    signedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
                await window.CloudBridge.saveInvoice(record);
            } catch (e) {
                console.warn('Auto-sync QR cloud skipped:', e);
            }
        }

        function formatVerifyDateTime(isoStr) {
            if (!isoStr) return '-';
            const d = new Date(isoStr);
            if (isNaN(d.getTime())) return String(isoStr);
            const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            const tgl = String(d.getDate()).padStart(2, '0');
            const bln = bulan[d.getMonth()];
            const thn = d.getFullYear();
            const jam = String(d.getHours()).padStart(2, '0');
            const mnt = String(d.getMinutes()).padStart(2, '0');
            return `${tgl} ${bln} ${thn}, ${jam}:${mnt} WITA`;
        }

        window.loadCloudVerifyDocumentView = async function(db, appId, docKeySafe, getDoc, doc, docParam, modeParam) {
            const boxEl = document.getElementById('verify-status-box');
            const iconEl = document.getElementById('verify-status-icon');
            const titleEl = document.getElementById('verify-status-title');
            const subEl = document.getElementById('verify-status-sub');
            const bodyEl = document.getElementById('verify-details-body');

            const setErrorState = (title, sub) => {
                if (boxEl) boxEl.className = 'px-5 py-4 bg-rose-50 border-b border-rose-100 flex items-center gap-3';
                if (iconEl) {
                    iconEl.className = 'w-11 h-11 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm';
                    iconEl.innerHTML = '<i data-lucide="shield-alert" class="w-6 h-6"></i>';
                }
                if (titleEl) titleEl.textContent = title;
                if (subEl) subEl.textContent = sub;
                if (window.lucide) window.lucide.createIcons();
            };

            if (!docParam) {
                setErrorState('QR Code Tidak Valid', 'Nomor dokumen tidak ditemukan pada tautan QR Code.');
                return;
            }

            try {
                const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'invoices', docKeySafe(docParam));
                let snap = await getDoc(docRef);
                if (!snap.exists()) {
                    const altRef = doc(db, 'artifacts', appId, 'public', 'data', 'invoices', docParam);
                    snap = await getDoc(altRef);
                }
                if (!snap.exists()) {
                    setErrorState('Dokumen Tidak Terdaftar', `Dokumen ${docParam} belum tersimpan di cloud atau telah dihapus.`);
                    return;
                }

                const data = snap.data();
                const docMode = (modeParam || data.docMode || 'INVOICE').toUpperCase();
                const modeLabels = {
                    INVOICE: 'INVOICE',
                    PACKING_LIST: 'PACKING LIST',
                    PROFORMA_INVOICE: 'PROFORMA INVOICE',
                    PURCHASE_ORDER: 'PURCHASE ORDER',
                    SURAT_JALAN: 'SURAT JALAN / DELIVERY ORDER',
                    KWITANSI: 'KWITANSI / OFFICIAL RECEIPT'
                };

                if (boxEl) boxEl.className = 'px-5 py-4 bg-emerald-50 border-b border-emerald-200 flex items-center gap-3';
                if (iconEl) {
                    iconEl.className = 'w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm';
                    iconEl.innerHTML = '<i data-lucide="badge-check" class="w-6 h-6"></i>';
                }
                if (titleEl) titleEl.textContent = 'Dokumen Terverifikasi Asli';
                if (subEl) subEl.textContent = 'Dokumen ini resmi diterbitkan dan ditandatangani secara elektronik oleh PT Marindo Jaya Maros.';

                const setVal = (id, val) => {
                    const el = document.getElementById(id);
                    if (el) el.textContent = val || '-';
                };
                setVal('verify-doc-type', modeLabels[docMode] || docMode);
                setVal('verify-doc-number', data.invNumber || docParam);
                setVal('verify-doc-buyer', data.custName || '-');
                setVal('verify-doc-signer', `${data.signName || 'H. HERMAN R'} (${data.signTitle || 'Direktur'})`);
                setVal('verify-doc-created', formatVerifyDateTime(data.createdAt || data.signedAt || data.updatedAt));
                setVal('verify-doc-printed', data.printedAt ? formatVerifyDateTime(data.printedAt) : formatVerifyDateTime(data.updatedAt));

                const statusEl = document.getElementById('verify-doc-status');
                if (statusEl) {
                    const st = data.status || 'Belum Lunas';
                    statusEl.textContent = st;
                    statusEl.className = st === 'Lunas'
                        ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800'
                        : st === 'DP / Sebagian'
                            ? 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800'
                            : 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700';
                }

                bodyEl?.classList.remove('hidden');
                if (window.lucide) window.lucide.createIcons();
            } catch (err) {
                console.error('Verify load error:', err);
                const isPerm = err && (err.code === 'permission-denied' || String(err.message).includes('permission'));
                setErrorState(
                    'Verifikasi Gagal',
                    isPerm ? 'Data verifikasi lokal belum tersedia di perangkat ini.' : 'Gagal menghubungi server verifikasi cloud.'
                );
            }
        };

        
        window.parseVerifyDocFromUrl = function() {
            try {
                const params = new URLSearchParams(window.location.search);
                const docParam = params.get('doc') || params.get('inv') || '';
                const hash = window.location.hash || '';
                const b64Match = hash.match(/payload=([A-Za-z0-9+/=_-]+)/);
                if (b64Match) {
                    const norm = b64Match[1].replace(/-/g, '+').replace(/_/g, '/');
                    const jsonStr = decodeURIComponent(escape(atob(norm)));
                    const parsed = JSON.parse(jsonStr);
                    if (parsed && parsed.invNumber) return parsed;
                }
                const caches = [
                    ...(Array.isArray(window.CloudBridge?.getRekap?.()) ? window.CloudBridge.getRekap() : []),
                    ...(() => { try { return JSON.parse(localStorage.getItem('mjm_cloud_rekap_cache_v1') || '[]'); } catch (e) { return []; } })(),
                    ...(() => { try { return JSON.parse(localStorage.getItem('mjm_invoice_rekap_v1') || '[]'); } catch (e) { return []; } })()
                ];
                if (docParam) {
                    const hit = caches.find(x => String(x?.invNumber || '').trim() === String(docParam).trim());
                    if (hit) return hit;
                }
            } catch (e) {}
            return null;
        };

        window.renderVerifyScreen = function() {
            const screen = document.getElementById('cloud-verify-screen');
            if (!screen) return;
            document.body?.classList.add('cloud-verify-view');
            document.getElementById('login-screen')?.classList.add('hidden');
            document.getElementById('app-shell-wrap')?.classList.add('hidden');
            screen.classList.remove('hidden');
            screen.classList.add('flex');

            const params = new URLSearchParams(window.location.search);
            const fallbackNo = params.get('doc') || params.get('inv') || '-';
            const fallbackMode = (params.get('mode') || 'INVOICE').toUpperCase();
            let doc = window.parseVerifyDocFromUrl?.();
            const fillVerifyDetails = (d, isCloudLive = false) => {
                const b = document.getElementById('verify-status-banner');
                const t = document.getElementById('verify-status-title');
                const s = document.getElementById('verify-status-sub');
                if (!d) return;
                if (b) b.className = 'flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200';
                if (t) { t.textContent = isCloudLive ? 'Terverifikasi Cloud (Live)' : 'Dokumen Resmi Terverifikasi'; t.className = 'text-xs font-extrabold text-emerald-900 uppercase tracking-wide'; }
                if (s) { s.textContent = isCloudLive ? 'Cocok dengan database resmi PT Marindo Jaya Maros.' : 'Data cocok dengan tanda tangan elektronik QR.'; s.className = 'text-[11px] text-emerald-700 mt-0.5'; }
                const ml = String(d.mode || fallbackMode).replace(/_/g, ' ').toUpperCase();
                const c = d.currency || 'IDR';
                document.getElementById('verify-doc-mode').textContent = ml;
                document.getElementById('verify-doc-number').textContent = d.invNumber || fallbackNo;
                document.getElementById('verify-doc-date').textContent = d.invDate || '-';
                document.getElementById('verify-doc-cust').textContent = d.custName || '-';
                const rp = document.getElementById('verify-row-po');
                if (rp && (d.poNumber || '').trim()) { rp.classList.remove('hidden'); rp.classList.add('flex'); document.getElementById('verify-doc-po').textContent = d.poNumber; }
                const rc = document.getElementById('verify-row-cont');
                const rseal = document.getElementById('verify-row-seal');
                const shipRaw = String(d.shipNotes || '').trim();
                if (rc && shipRaw) {
                    const shipParts = shipRaw.split(/\s*\/\s*/).filter(Boolean);
                    rc.classList.remove('hidden'); rc.classList.add('flex');
                    document.getElementById('verify-doc-cont').textContent = shipParts[0] || shipRaw;
                    if (rseal && shipParts.length > 1) {
                        rseal.classList.remove('hidden'); rseal.classList.add('flex');
                        document.getElementById('verify-doc-seal').textContent = shipParts.slice(1).join(' / ');
                    } else if (rseal) {
                        rseal.classList.add('hidden'); rseal.classList.remove('flex');
                    }
                } else {
                    rc?.classList.add('hidden'); rc?.classList.remove('flex');
                    rseal?.classList.add('hidden'); rseal?.classList.remove('flex');
                }
                const rt = document.getElementById('verify-row-total');
                const rb = document.getElementById('verify-row-balance');
                const rawStatus = String(d.status || 'Belum Lunas').trim();
                const numDp = Number(d.dpAmount) || 0;
                const numBal = Number(d.balanceDue) || 0;
                const isPaid = rawStatus === 'Lunas';
                if (ml === 'PACKING LIST') {
                    rt?.classList.add('hidden');
                    rb?.classList.add('hidden'); rb?.classList.remove('flex');
                } else {
                    rt?.classList.remove('hidden');
                    const fmt = (typeof formatCurrency === 'function') ? formatCurrency(d.grandTotal || 0, c) : `${c} ${d.grandTotal || 0}`;
                    document.getElementById('verify-doc-total').textContent = fmt;
                    if (rb && !isPaid && numDp > 0 && numBal > 0) {
                        rb.classList.remove('hidden'); rb.classList.add('flex');
                        document.getElementById('verify-doc-balance').textContent = (typeof formatCurrency === 'function') ? formatCurrency(numBal, c) : `${c} ${numBal}`;
                    } else if (rb) {
                        rb.classList.add('hidden'); rb.classList.remove('flex');
                    }
                }
                const se = document.getElementById('verify-doc-status');
                if (se) {
                    const st = isPaid ? 'Lunas' : (numDp > 0 && numBal > 0 ? 'DP / Sebagian' : rawStatus);
                    se.textContent = st;
                    se.className = st === 'Lunas' ? 'px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-100 text-emerald-800'
                        : st === 'DP / Sebagian' ? 'px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-100 text-sky-800'
                        : 'px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 text-amber-800';
                }
                const sg = [d.signName, d.signTitle].filter(Boolean).join(' — ');
                const rsg = document.getElementById('verify-row-signer');
                if (rsg && sg) { rsg.classList.remove('hidden'); rsg.classList.add('flex'); document.getElementById('verify-doc-signer').textContent = sg; }
                if (window.lucide) window.lucide.createIcons();
            };
            if (fallbackNo && fallbackNo !== '-') {
                const fdb = typeof getInvlocalStore === 'function' ? getInvlocalStore() : null;
                if (fdb) {
                    fdb.collection('verify_docs').doc(invDocKey(fallbackNo)).get().then((snap) => {
                        if (snap && snap.exists) fillVerifyDetails(snap.data(), true);
                    }).catch(() => {});
                }
            }

            const banner = document.getElementById('verify-status-banner');
            const titleEl = document.getElementById('verify-status-title');
            const subEl = document.getElementById('verify-status-sub');

            if (!doc) {
                if (banner) {
                    banner.className = 'flex items-center gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200';
                }
                if (titleEl) { titleEl.textContent = 'Data Rincian Tidak Ditemukan'; titleEl.className = 'text-xs font-extrabold text-amber-900 uppercase tracking-wide'; }
                if (subEl) { subEl.textContent = 'Nomor dokumen tercatat, tetapi payload QR tidak lengkap atau belum tersimpan di perangkat ini.'; subEl.className = 'text-[11px] text-amber-700 mt-0.5'; }
                document.getElementById('verify-doc-mode').textContent = fallbackMode.replace(/_/g, ' ');
                document.getElementById('verify-doc-number').textContent = fallbackNo;
                if (window.lucide) window.lucide.createIcons();
                return;
            }

            fillVerifyDetails(doc, false);
        };

        // --- FITUR PRATINJAU CETAK (F4 / PDF) ---
        let ppCurrentZoom = 1;
        let ppAutoFit = true;

        function convertLiveCanvasToImg(srcRoot, cloneRoot) {
            const srcCanvases = srcRoot.querySelectorAll('canvas');
            const dstCanvases = cloneRoot.querySelectorAll('canvas');
            srcCanvases.forEach((sc, i) => {
                const dc = dstCanvases[i];
                if (!dc) return;
                try {
                    const img = document.createElement('img');
                    img.src = sc.toDataURL('image/png');
                    img.className = sc.className || '';
                    img.style.cssText = sc.style.cssText || '';
                    img.style.maxWidth = '100%';
                    dc.replaceWith(img);
                } catch (e) {}
            });
        }

        function sanitizeClonedSheetForPreview(srcSheet, cloneSheet) {
            cloneSheet.classList.remove('hidden', 'rounded-none', 'sm:rounded-xl', 'mt-6', 'border', 'border-slate-200/80');
            cloneSheet.classList.add('pp-sheet');
            cloneSheet.removeAttribute('id');

            // Copy canvas pixels (QR code, etc.)
            convertLiveCanvasToImg(srcSheet, cloneSheet);

            // Sync current input/textarea/select values & replace with crisp static text
            const srcFields = Array.from(srcSheet.querySelectorAll('input, textarea, select'));
            const dstFields = Array.from(cloneSheet.querySelectorAll('input, textarea, select'));

            dstFields.forEach((df, idx) => {
                const sf = srcFields[idx];
                if (!sf || df.classList.contains('no-print') || df.closest('.no-print')) return;

                if (df.type === 'hidden' || df.type === 'file' || df.type === 'checkbox' || df.type === 'radio') {
                    return;
                }

                // Skip fields already mirrored by .form-print-mirror (preserve border box on No. Invoice & header metadata!)
                const parent = df.parentElement;
                if (parent && parent.querySelector('.form-print-mirror')) {
                    const existingMirror = parent.querySelector('.form-print-mirror');
                    if (sf.id === 'inv-number') {
                        existingMirror.className = 'form-print-mirror pp-meta-box pp-meta-box-primary text-[11px] font-bold text-navy-900';
                    } else if (sf.id === 'inv-po') {
                        existingMirror.className = 'form-print-mirror pp-meta-box text-[11px] font-medium text-slate-800';
                        if (!(sf.value || '').trim()) existingMirror.textContent = '-';
                    }
                    df.remove();
                    return;
                }

                // Read value safely
                let val = '';
                if (sf.tagName === 'SELECT') {
                    const opt = sf.options && sf.selectedIndex >= 0 ? sf.options[sf.selectedIndex] : null;
                    val = opt ? opt.text : (sf.value || '');
                } else {
                    val = sf.value || '';
                }

                // Skip inv-date / inv-due-date native pickers (display fields exist)
                if (sf.id === 'inv-date' || sf.id === 'inv-due-date') {
                    df.remove();
                    return;
                }

                const span = document.createElement(sf.tagName === 'TEXTAREA' ? 'div' : 'span');
                const cls = (df.className || '')
                    .replace(/doc-input(-box)?/g, '')
                    .replace(/table-field-input/g, '')
                    .replace(/border[^\s]*/g, '')
                    .replace(/bg-[^\s]*/g, '')
                    .replace(/focus:[^\s]*/g, '')
                    .replace(/hidden/g, '');
                span.className = cls + (sf.tagName === 'TEXTAREA' ? ' pp-static-val' : ' pp-static-inline');
                span.style.cssText = df.style.cssText || '';
                if (sf.id === 'inv-number') {
                    span.className = 'pp-meta-box pp-meta-box-primary text-[11px]';
                } else if (sf.id === 'inv-date-display' || sf.id === 'inv-due-date-display' || sf.id === 'inv-po') {
                    span.className = 'pp-meta-box text-[11px] font-medium text-slate-800';
                    if (sf.id === 'inv-po' && !val.trim()) val = '-';
                } else if (!df.closest('#section-buyer-shipping')) {
                    span.style.border = 'none';
                    span.style.background = 'transparent';
                }
                if (sf.id === 'cust-name') span.classList.add('pp-cust-name');
                if (sf.id === 'ship-destination') span.classList.add('pp-ship-dest');
                if (df.closest('#section-buyer-shipping') && !String(val || '').trim()) val = '-';
                span.textContent = val;
                df.replaceWith(span);
            });

            // Make lampiran container number print mirror visible
            const lampPrint = cloneSheet.querySelector('#lampiran-container-no-print');
            const lampLive = srcSheet.querySelector('#lampiran-container-no');
            if (lampPrint) {
                lampPrint.classList.remove('hidden');
                if (lampLive) lampPrint.textContent = (lampLive.value || '').trim() || '-';
            }

            // Add class hooks so print/preview styles survive removeAttribute('id')
            const ppBuyerShip = cloneSheet.querySelector('#section-buyer-shipping');
            if (ppBuyerShip) ppBuyerShip.classList.add('pp-buyer-shipping');
            const ppCompAddr = cloneSheet.querySelector('#comp-address-wrap');
            if (ppCompAddr) ppCompAddr.classList.add('pp-comp-address');
            const ppBankInfo = cloneSheet.querySelector('#box-bank-info');
            if (ppBankInfo) ppBankInfo.classList.add('pp-bank-info');
            const ppFooterNotes = cloneSheet.querySelector('#section-footer-notes');
            if (ppFooterNotes) ppFooterNotes.classList.add('pp-footer-notes');
            const ppItemsTbl = cloneSheet.querySelector('#invoice-items-table');
            if (ppItemsTbl) ppItemsTbl.classList.add('pp-items-table');
            const ppSummary = cloneSheet.querySelector('#box-summary-totals');
            if (ppSummary) ppSummary.classList.add('pp-summary-totals');
            const ppHdrRight = cloneSheet.querySelector('#company-header-right');
            if (ppHdrRight) ppHdrRight.classList.add('pp-header-right');
            const ppHdrSec = cloneSheet.querySelector('#company-header-section');
            if (ppHdrSec) ppHdrSec.classList.add('pp-header-section');

            // Keep small Buyer & Shipping header icons in Print Preview (matching @media print)
            cloneSheet.querySelectorAll('#section-buyer-shipping span.bg-ocean-100, #section-buyer-shipping span.bg-sky-100').forEach(icon => {
                icon.classList.remove('no-print');
                icon.classList.add('pp-card-icon');
            });

            // Ensure all 3 rows in Buyer & Shipping cards always render crisp bordered boxes ('-' when empty)
            cloneSheet.querySelectorAll('#section-buyer-shipping .editor-field-group').forEach(grp => {
                const mirror = grp.querySelector('.form-print-mirror, .pp-static-val, .pp-static-inline');
                if (!mirror) return;
                const txt = (mirror.textContent || '').trim();
                if (!txt || mirror.classList.contains('empty-print-mirror')) {
                    mirror.classList.remove('empty-print-mirror');
                    mirror.textContent = '-';
                }
            });
            const ppCustMirror = cloneSheet.querySelector('#section-buyer-shipping #cust-name');
            if (ppCustMirror) ppCustMirror.classList.add('pp-cust-name');
            const ppShipDestMirror = cloneSheet.querySelector('#section-buyer-shipping #ship-destination');
            if (ppShipDestMirror) ppShipDestMirror.classList.add('pp-ship-dest');

            // Strip all no-print UI controls
            cloneSheet.querySelectorAll('.no-print').forEach(el => el.remove());

            // Ensure print-only mirrors are visible
            cloneSheet.querySelectorAll('.print-mirror-text').forEach(el => el.classList.remove('hidden'));
            cloneSheet.querySelectorAll('.form-print-mirror').forEach(el => {
                if (!el.classList.contains('empty-print-mirror')) el.classList.remove('hidden');
            });

            // Remove duplicate IDs inside preview clone so live DOM stays unique
            cloneSheet.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
        }

        function applyPreviewZoom(scale) {
            ppCurrentZoom = Math.max(0.35, Math.min(1.6, scale));
            const host = document.getElementById('pp-scale-host');
            const lbl = document.getElementById('pp-zoom-label');
            if (host) {
                const useNativeZoom = (typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('zoom', '0.8'));
                if (useNativeZoom) {
                    host.style.transform = 'none';
                    host.style.zoom = String(ppCurrentZoom);
                    host.style.marginBottom = '32px';
                } else {
                    host.style.zoom = '';
                    host.style.transform = `scale(${ppCurrentZoom})`;
                    const naturalH = host.scrollHeight || 0;
                    host.style.marginBottom = ppCurrentZoom < 1
                        ? `${-(naturalH * (1 - ppCurrentZoom)) + 32}px`
                        : `${(naturalH * (ppCurrentZoom - 1)) + 32}px`;
                }
            }
            if (lbl) lbl.textContent = `${Math.round(ppCurrentZoom * 100)}%`;
        }

        function fitPreviewZoom() {
            ppAutoFit = true;
            const stage = document.getElementById('pp-stage');
            if (!stage) return;
            const stageWidth = stage.clientWidth - (window.innerWidth < 640 ? 24 : 64);
            const f4Px = 215 * 3.7795275591; // ~812.6px at 96dpi
            const scale = Math.min(1.05, Math.max(0.35, stageWidth / f4Px));
            applyPreviewZoom(scale);
        }

        function adjustPreviewZoom(delta) {
            ppAutoFit = false;
            applyPreviewZoom(ppCurrentZoom + delta);
        }

        function openPrintPreview() {
            // Prepare live document data exactly like printing
            try { updateElectronicSignatureQR(); } catch (e) {}
            try { toggleContainerLampiran(); } catch (e) {}
            try { updatePrintTimestamp(); } catch (e) {}
            try { recalculateAll(); } catch (e) {}
            try { prepareCleanPrintMirrors(); } catch (e) {}

            const editor = document.getElementById('view-editor');
            const host = document.getElementById('pp-scale-host');
            const modal = document.getElementById('print-preview-modal');
            const countEl = document.getElementById('pp-page-count');
            const titleEl = document.getElementById('pp-modal-title');
            const btnPrintLbl = document.getElementById('pp-btn-print-label');
            if (!editor || !host || !modal) return;

            const isEn = (typeof currentInvLang !== 'undefined' && currentInvLang === 'en');
            if (titleEl) titleEl.textContent = isEn ? 'Print Preview (F4)' : 'Pratinjau Cetak (F4)';
            if (btnPrintLbl) btnPrintLbl.textContent = isEn ? 'Print Now' : 'Cetak Sekarang';

            host.innerHTML = '';

            // Collect active sheets (main invoice + optional lampiran if visible)
            const sheets = [];
            const mainSheet = editor.querySelector('.a4-paper:not(#container-lampiran-section)');
            if (mainSheet) sheets.push(mainSheet);
            const lampiranSheet = document.getElementById('container-lampiran-section');
            if (lampiranSheet && !lampiranSheet.classList.contains('hidden')) {
                sheets.push(lampiranSheet);
            }

            sheets.forEach((src, i) => {
                const clone = src.cloneNode(true);
                sanitizeClonedSheetForPreview(src, clone);
                const pageWrap = document.createElement('div');
                pageWrap.className = 'flex flex-col items-center gap-1.5';
                const badge = document.createElement('div');
                badge.className = 'text-[10.5px] font-semibold uppercase tracking-wider text-slate-300/90';
                badge.textContent = i === 0
                    ? (isEn ? `Page 1 of ${sheets.length} — Main Document` : `Halaman 1 dari ${sheets.length} — Dokumen Utama`)
                    : (isEn ? `Page ${i + 1} of ${sheets.length} — Container Attachment` : `Halaman ${i + 1} dari ${sheets.length} — Lampiran Kontainer`);
                pageWrap.appendChild(badge);
                pageWrap.appendChild(clone);
                host.appendChild(pageWrap);
            });

            if (countEl) {
                countEl.textContent = isEn
                    ? `${sheets.length} Page${sheets.length > 1 ? 's' : ''}`
                    : `${sheets.length} Halaman${sheets.length > 1 ? ' (+ Lampiran)' : ''}`;
            }

            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            if (window.lucide) window.lucide.createIcons();

            requestAnimationFrame(() => {
                fitPreviewZoom();
            });
        }

        function closePrintPreview(skipReturnTab = false) {
            const modal = document.getElementById('print-preview-modal');
            if (modal) modal.classList.add('hidden');
            document.body.style.overflow = '';
            if (!skipReturnTab && window.__MJM_PREVIEW_RETURN_TAB__) {
                const returnTab = window.__MJM_PREVIEW_RETURN_TAB__;
                window.__MJM_PREVIEW_RETURN_TAB__ = null;
                if (typeof switchTab === 'function') switchTab(returnTab);
            }
        }

        function printFromPreview() {
            const returnTabAfterPrint = window.__MJM_PREVIEW_RETURN_TAB__ || null;
            window.__MJM_PREVIEW_RETURN_TAB__ = null;
            closePrintPreview(true);
            setTimeout(() => {
                printInvoiceDocument(returnTabAfterPrint);
            }, 120);
        }

        window.addEventListener('resize', () => {
            const modal = document.getElementById('print-preview-modal');
            if (modal && !modal.classList.contains('hidden') && ppAutoFit) {
                fitPreviewZoom();
            }
        });

        document.addEventListener('keydown', (ev) => {
            if (ev.key === 'Escape') {
                const modal = document.getElementById('print-preview-modal');
                if (modal && !modal.classList.contains('hidden')) {
                    closePrintPreview();
                }
            }
        });

        const BASE_APP_DOC_TITLE = document.title;

        function buildDocumentPdfTitle() {
            const invNum = (document.getElementById('inv-number')?.value || '').trim();
            const custName = (document.getElementById('cust-name')?.value || '').trim();
            const docMode = (typeof getCurrentDocMode === 'function') ? String(getCurrentDocMode()).toUpperCase() : 'INVOICE';
            const modePrefixMap = {
                INVOICE: 'INV',
                PROFORMA_INVOICE: 'PI',
                PURCHASE_ORDER: 'PO',
                DELIVERY_ORDER: 'SJ',
                RECEIPT: 'KW',
                PACKING_LIST: 'PL'
            };
            const cleanPart = (s) => String(s || '')
                .replace(/[\\/:*?"<>|]/g, '-')
                .replace(/\s+/g, ' ')
                .trim();

            const prefix = modePrefixMap[docMode] || 'INV';
            const parts = [];
            if (invNum) {
                let formattedInvNum = cleanPart(invNum).toUpperCase();
                // Format standar: XXX.204-281226 -> PREFIX-204.281226
                const matchFull = formattedInvNum.match(/^([A-Z]+)[.\-\s]+(\d+)[.\-\s]+(\d+)$/);
                if (matchFull) {
                    formattedInvNum = `${prefix}-${matchFull[2]}.${matchFull[3]}`;
                } else if (/^\d+[.\-\s]+\d+$/.test(formattedInvNum)) {
                    formattedInvNum = `${prefix}-${formattedInvNum.replace(/[.\-\s]+/, '.')}`;
                } else if (!formattedInvNum.startsWith(prefix + '-')) {
                    formattedInvNum = formattedInvNum.replace(/^([A-Z]+)[.\-]/, `${prefix}-`);
                    if (!formattedInvNum.startsWith(prefix + '-')) {
                        formattedInvNum = `${prefix}-${formattedInvNum}`;
                    }
                }
                parts.push(formattedInvNum);
            } else {
                parts.push(prefix);
            }
            if (custName) parts.push(cleanPart(custName).toUpperCase());

            return parts.length > 0 ? parts.join(' - ') : BASE_APP_DOC_TITLE;
        }

        let __prevTopDocTitle = null;

        function applyDocumentPdfTitle() {
            const pdfTitle = buildDocumentPdfTitle();
            if (pdfTitle) {
                document.title = pdfTitle;
                // Saat berjalan di dalam iframe Portal Hub, Chrome memakai window.top.document.title untuk nama file Save as PDF!
                try {
                    if (window.top && window.top !== window && window.top.document) {
                        if (__prevTopDocTitle === null) {
                            __prevTopDocTitle = window.top.document.title;
                        }
                        window.top.document.title = pdfTitle;
                    }
                } catch (e) {}
            }
            return pdfTitle;
        }

        function restoreBaseDocumentTitle() {
            if (BASE_APP_DOC_TITLE) document.title = BASE_APP_DOC_TITLE;
            try {
                if (__prevTopDocTitle !== null && window.top && window.top !== window && window.top.document) {
                    window.top.document.title = __prevTopDocTitle;
                }
            } catch (e) {}
            __prevTopDocTitle = null;
        }

        window.addEventListener('beforeprint', applyDocumentPdfTitle);
        window.addEventListener('afterprint', () => {
            setTimeout(restoreBaseDocumentTitle, 200);
        });

        function printInvoiceDocument(returnTabAfterPrint = null) {
            if (isPrintInProgress) return;
            isPrintInProgress = true;
            // Pastikan #view-editor aktif agar tidak tercetak halaman putih kosong (mis. saat dicetak dari Rekapitulasi)
            const editorEl = document.getElementById('view-editor');
            const wasEditorHidden = editorEl ? editorEl.classList.contains('hidden') : false;
            if (wasEditorHidden && typeof switchTab === 'function') {
                switchTab('editor');
            }
            publishDocumentForQrSilent(true);
            updateElectronicSignatureQR();
            toggleContainerLampiran();
            updatePrintTimestamp();
            recalculateAll();
            prepareCleanPrintMirrors();
            applyDocumentPdfTitle();
            setTimeout(() => {
                try {
                    window.print();
                } finally {
                    setTimeout(() => {
                        restoreBaseDocumentTitle();
                        if (returnTabAfterPrint && typeof switchTab === 'function') {
                            switchTab(returnTabAfterPrint);
                        }
                        isPrintInProgress = false;
                    }, 300);
                }
            }, 80);
        }

        function normalizeWhatsAppPhone(rawContact) {
            const matches = String(rawContact || '').match(/(?:\+?62|0)\s*8[0-9\s\-().]{7,15}/g);
            if (!matches || matches.length === 0) return '';
            let digits = matches[0].replace(/\D/g, '');
            if (digits.startsWith('0')) digits = '62' + digits.slice(1);
            return digits.length >= 10 ? digits : '';
        }

        function buildWhatsAppInvoiceMessage(data) {
            const curr = data.currency === 'USD' ? 'USD' : 'IDR';
            const grandTotal = Number(data.grandTotal) || 0;
            const dpAmount = Number(data.dpAmount) || 0;
            const balanceDue = Math.max(0, grandTotal - dpAmount);
            const bankName = (data.bankName || document.getElementById('bank-name')?.value || 'PT Bank Central Asia Tbk').trim();
            const bankHolder = (data.bankHolder || document.getElementById('bank-holder')?.value || 'MARINDO JAYA MAROS PT').trim();
            const bankAccount = (data.bankAccount || document.getElementById('bank-account')?.value || '').trim();
            const buyer = (data.custName || 'Pelanggan').trim();
            const invNo = (data.invNumber || '-').trim();
            const status = (data.status || 'Belum Lunas').trim();
            const dueText = (data.dueDateText || '').trim();

            const lines = [
                `Halo *${buyer}*,`,
                `Berikut ringkasan invoice dari *PT Marindo Jaya Maros*:`,
                ``,
                `• No. Invoice: *${invNo}*`,
                `• Total Tagihan: *${formatCurrency(grandTotal, curr)}*`
            ];
            if (status === 'DP / Sebagian' && dpAmount > 0) {
                lines.push(`• Uang Muka / DP: ${formatCurrency(dpAmount, curr)}`);
                lines.push(`• Sisa Tagihan: *${formatCurrency(balanceDue, curr)}*`);
            }
            lines.push(`• Status: ${status}`);
            if (dueText && status !== 'Lunas') {
                lines.push(`• Jatuh Tempo: *${dueText}*`);
            }
            lines.push(``);
            lines.push(`*Rekening Pembayaran:*`);
            lines.push(`${bankName} — a.n. ${bankHolder}`);
            if (bankAccount) lines.push(`${bankAccount}`);
            lines.push(``);
            lines.push(`Terima kasih atas kerja samanya.`);
            lines.push(`_PT Marindo Jaya Maros_`);
            return lines.join('\n');
        }

        function openWhatsAppShareUrl(rawContact, messageText) {
            const phone = normalizeWhatsAppPhone(rawContact);
            const encoded = encodeURIComponent(messageText);
            const url = phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
            window.open(url, '_blank', 'noopener,noreferrer');
            showToast(phone ? `Membuka WhatsApp (${phone})...` : 'Membuka WhatsApp — silakan pilih kontak tujuan.', 'success');
        }

        function sendCurrentInvoiceToWhatsApp() {
            const calc = recalculateAll();
            const invNumber = (document.getElementById('inv-number')?.value || '').trim();
            const custName = (document.getElementById('cust-name')?.value || '').trim();
            const custContact = (document.getElementById('cust-contact')?.value || '').trim();
            const status = document.getElementById('inv-status')?.value || 'Belum Lunas';
            const includeDue = Boolean(document.getElementById('toggle-duedate')?.checked);
            const dueDateText = includeDue ? (document.getElementById('inv-due-date-display')?.value || '').trim() : '';

            if (!invNumber) {
                showToast('Isi Nomor Invoice terlebih dahulu.', 'warning');
                return;
            }
            const msg = buildWhatsAppInvoiceMessage({
                invNumber,
                custName,
                currency: calc.currency,
                grandTotal: calc.grandTotal,
                dpAmount: calc.dpAmount,
                status,
                dueDateText
            });
            openWhatsAppShareUrl(custContact, msg);
        }

        function sendRekapInvoiceToWhatsApp(invNumber) {
            const inv = getRekapList().find(item => item.invNumber === invNumber);
            if (!inv) {
                showToast('Data invoice tidak ditemukan.', 'warning');
                return;
            }
            const dueText = inv.dueDate ? formatDateLong(inv.dueDate) : '';
            const msg = buildWhatsAppInvoiceMessage({
                invNumber: inv.invNumber,
                custName: inv.custName,
                currency: inv.currency,
                grandTotal: inv.grandTotal,
                dpAmount: inv.dpAmount,
                status: inv.status,
                dueDateText: dueText
            });
            openWhatsAppShareUrl(inv.custContact || '', msg);
        }

        function setRekapStatusQuickFilter(statusVal) {
            const sel = document.getElementById('rekap-filter-status');
            if (sel) sel.value = statusVal;
            renderRekapTable();
        }

        function filterRekapByMonthKey(monthKey) {
            const monthEl = document.getElementById('rekap-filter-month');
            if (!monthEl) return;
            if (monthEl.value === monthKey) {
                monthEl.value = '';
                const s = document.getElementById('rekap-filter-start');
                const e = document.getElementById('rekap-filter-end');
                if (s) s.value = '';
                if (e) e.value = '';
                renderRekapTable();
                return;
            }
            monthEl.value = monthKey;
            handleRekapMonthFilter();
        }

        function renderRekapMonthlySummary(allList, currencyFilter, activeStatus) {
            const body = document.getElementById('rekap-monthly-summary-body');
            if (!body) return;

            const currScoped = (allList || []).filter(inv => {
                const c = inv.currency === 'USD' ? 'USD' : 'IDR';
                return currencyFilter === 'ALL' || c === currencyFilter;
            });

            // Hitung badge jumlah status cepat
            let cntAll = 0, cntUnpaid = 0, cntDp = 0, cntPaid = 0, cntOverdue = 0;
            currScoped.forEach(inv => {
                cntAll++;
                if (inv.status === 'Lunas') cntPaid++;
                else if (inv.status === 'DP / Sebagian') cntDp++;
                else cntUnpaid++;
                if (isInvoiceOverdue(inv)) cntOverdue++;
            });
            const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
            setTxt('chip-cnt-all', `(${cntAll})`);
            setTxt('chip-cnt-unpaid', `(${cntUnpaid})`);
            setTxt('chip-cnt-dp', `(${cntDp})`);
            setTxt('chip-cnt-paid', `(${cntPaid})`);
            setTxt('chip-cnt-overdue', `(${cntOverdue})`);

            // Highlight chip status aktif
            document.querySelectorAll('#rekap-quick-status-chips [data-status-chip]').forEach(btn => {
                const isAct = btn.getAttribute('data-status-chip') === activeStatus;
                btn.classList.toggle('bg-navy-900', isAct);
                btn.classList.toggle('text-white', isAct);
                btn.classList.toggle('border-navy-900', isAct);
                btn.classList.toggle('bg-white', !isAct);
            });

            // Kelompokkan piutang per bulan (YYYY-MM)
            const monthMap = new Map();
            currScoped.forEach(inv => {
                const key = (inv.invDate && /^\d{4}-\d{2}/.test(inv.invDate)) ? inv.invDate.slice(0, 7) : 'Tanpa Tanggal';
                if (!monthMap.has(key)) {
                    monthMap.set(key, {
                        key, count: 0,
                        unpaidIdr: 0, unpaidUsd: 0,
                        dpRemIdr: 0, dpRemUsd: 0,
                        paidIdr: 0, paidUsd: 0
                    });
                }
                const g = monthMap.get(key);
                g.count++;
                const curr = inv.currency === 'USD' ? 'USD' : 'IDR';
                const grand = Number(inv.grandTotal) || 0;
                const dp = Number(inv.dpAmount) || 0;
                if (inv.status === 'Lunas') {
                    if (curr === 'USD') g.paidUsd += grand; else g.paidIdr += grand;
                } else if (inv.status === 'DP / Sebagian') {
                    const paidPart = Math.min(grand, dp);
                    const remPart = Math.max(0, grand - paidPart);
                    if (curr === 'USD') { g.paidUsd += paidPart; g.dpRemUsd += remPart; }
                    else { g.paidIdr += paidPart; g.dpRemIdr += remPart; }
                } else {
                    if (curr === 'USD') g.unpaidUsd += grand; else g.unpaidIdr += grand;
                }
            });

            const monthNamesId = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            const formatMonthLabel = (k) => {
                if (!/^\d{4}-\d{2}$/.test(k)) return k;
                const [y, m] = k.split('-');
                return `${monthNamesId[Math.max(0, parseInt(m, 10) - 1)]} ${y}`;
            };
            const fmtPair = (idrVal, usdVal) => {
                const parts = [];
                if (idrVal > 0 || (currencyFilter === 'IDR')) parts.push(formatCurrency(idrVal, 'IDR'));
                if (usdVal > 0 || (currencyFilter === 'USD')) parts.push(formatCurrency(usdVal, 'USD'));
                return parts.length > 0 ? parts.join('<br>') : '<span class="text-slate-300">-</span>';
            };

            const sortedKeys = Array.from(monthMap.keys()).sort((a, b) => b.localeCompare(a));
            const activeMonth = document.getElementById('rekap-filter-month')?.value || '';

            if (sortedKeys.length === 0) {
                body.innerHTML = '<tr><td colspan="5" class="py-4 px-4 text-center text-slate-400">Belum ada data invoice pada filter ini.</td></tr>';
                return;
            }

            body.innerHTML = sortedKeys.map(k => {
                const g = monthMap.get(k);
                const isActiveMonth = activeMonth === k;
                const clickable = /^\d{4}-\d{2}$/.test(k);
                return `
                    <tr ${clickable ? `onclick="filterRekapByMonthKey('${k}')"` : ''} class="${clickable ? 'cursor-pointer hover:bg-ocean-50/60' : ''} ${isActiveMonth ? 'bg-ocean-50 ring-1 ring-inset ring-ocean-200' : ''} transition">
                        <td class="py-2.5 px-4 font-bold text-navy-950 whitespace-nowrap">${escapeHtml(formatMonthLabel(k))}${isActiveMonth ? ' <span class="ml-1 text-[10px] font-semibold text-ocean-700 bg-ocean-100 px-1.5 py-0.5 rounded">Aktif</span>' : ''}</td>
                        <td class="py-2.5 px-3 text-center font-semibold text-slate-600">${g.count}</td>
                        <td class="py-2.5 px-4 text-right font-semibold text-amber-700 whitespace-nowrap">${fmtPair(g.unpaidIdr, g.unpaidUsd)}</td>
                        <td class="py-2.5 px-4 text-right font-semibold text-sky-700 whitespace-nowrap">${fmtPair(g.dpRemIdr, g.dpRemUsd)}</td>
                        <td class="py-2.5 px-4 text-right font-semibold text-emerald-700 whitespace-nowrap">${fmtPair(g.paidIdr, g.paidUsd)}</td>
                    </tr>
                `;
            }).join('');
        }

        let _activeToastTimer = null;
        let _activeToastRemoveTimer = null;
        function showToast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            if (!container) return;

            if (_activeToastTimer) {
                clearTimeout(_activeToastTimer);
                _activeToastTimer = null;
            }
            if (_activeToastRemoveTimer) {
                clearTimeout(_activeToastRemoveTimer);
                _activeToastRemoveTimer = null;
            }
            container.innerHTML = '';

            const colorMap = {
                success: 'bg-emerald-900 border-emerald-700 text-white',
                warning: 'bg-amber-900 border-amber-700 text-white',
                error: 'bg-rose-900 border-rose-700 text-white',
                info: 'bg-navy-900 border-navy-700 text-white'
            };

            const toast = document.createElement('div');
            toast.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-xl text-xs font-medium flex items-center justify-between gap-3 transition-all duration-200 ${colorMap[type] || colorMap.info}`;
            toast.innerHTML = `
                <span class="leading-snug">${escapeHtml(message)}</span>
                <button type="button" onclick="this.parentElement.remove()" class="text-white/70 hover:text-white shrink-0 cursor-pointer">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            `;
            container.appendChild(toast);
            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                try { window.lucide.createIcons({ nodes: [toast] }); } catch (e) {}
            }

            _activeToastTimer = setTimeout(() => {
                toast.style.opacity = '0';
                _activeToastRemoveTimer = setTimeout(() => {
                    toast.remove();
                    _activeToastRemoveTimer = null;
                }, 220);
                _activeToastTimer = null;
            }, 4000);
        }

        function openConfirmModal(title, message, onConfirm, options) {
            const opts = options || {};
            const modal = document.getElementById('confirm-modal');
            const titleEl = document.getElementById('confirm-title');
            const msgEl = document.getElementById('confirm-message');
            const okBtn = document.getElementById('confirm-ok');
            const cancelBtn = document.getElementById('confirm-cancel');
            if (!modal || !okBtn || !cancelBtn) {
                if (typeof onConfirm === 'function' && window.confirm(`${title}\n\n${message}`)) {
                    Promise.resolve(onConfirm()).catch(() => {});
                } else if (typeof opts.onCancel === 'function') {
                    opts.onCancel();
                }
                return;
            }

            const defaultOkClass = okBtn.dataset.defaultClass || okBtn.className;
            const defaultOkText = okBtn.dataset.defaultText || okBtn.textContent;
            const defaultCancelText = cancelBtn.dataset.defaultText || cancelBtn.textContent;
            okBtn.dataset.defaultClass = defaultOkClass;
            okBtn.dataset.defaultText = defaultOkText;
            cancelBtn.dataset.defaultText = defaultCancelText;

            if (titleEl) titleEl.textContent = title;
            if (msgEl) {
                msgEl.textContent = message;
                msgEl.style.whiteSpace = opts.preserveLines ? 'pre-line' : '';
            }
            okBtn.textContent = opts.okText || defaultOkText;
            okBtn.className = opts.okClass || defaultOkClass;
            cancelBtn.textContent = opts.cancelText || defaultCancelText;

            const closeModal = () => {
                modal.classList.add('hidden', 'pointer-events-none');
                modal.classList.remove('flex');
                if (msgEl) msgEl.style.whiteSpace = '';
                okBtn.textContent = defaultOkText;
                okBtn.className = defaultOkClass;
                cancelBtn.textContent = defaultCancelText;
            };

            okBtn.onclick = async () => {
                closeModal();
                if (typeof onConfirm === 'function') await onConfirm();
            };
            cancelBtn.onclick = () => {
                closeModal();
                if (typeof opts.onCancel === 'function') opts.onCancel();
            };

            modal.classList.remove('hidden', 'pointer-events-none');
            modal.classList.add('flex');
        }

        function escapeHtml(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function initAutoResizeTextareas() {
            document.querySelectorAll('textarea').forEach(ta => autoResizeTextarea(ta));
        }

        window.addEventListener('resize', () => {
            initAutoResizeTextareas();
        });

        window.addEventListener('DOMContentLoaded', () => {
            initDates();
            loadCompanyLogo();
            updateElectronicSignatureQR();
            document.getElementById('inv-number')?.addEventListener('input', updateElectronicSignatureQR);
            document.getElementById('doc-mode-select')?.addEventListener('change', updateElectronicSignatureQR);
            loadBankSettings();

            const restored = loadDraftState();
            if (!restored) {
                generateAutoInvoiceNumber();
                renderItemsTable();
                renderContainerLampiranTable();
                recalculateAll();
            }
            updateElectronicSignatureQR();

            updateActiveChecklistCount();
            initAutoResizeTextareas();
            populateStockOwnerDropdown();

            // Jika Invoice dibuka dari tombol cepat di StockPack sebelum iframe siap
            try {
                const pendingOpenInv = localStorage.getItem('mjm_pending_open_invoice_v1');
                if (pendingOpenInv) {
                    localStorage.removeItem('mjm_pending_open_invoice_v1');
                    setTimeout(() => {
                        if (typeof loadInvoiceFromRekap === 'function') loadInvoiceFromRekap(pendingOpenInv);
                    }, 350);
                }
            } catch (_) {}

            // Sinkronisasi: terima permintaan hapus/buka invoice dan pembaruan katalog dari Portal / StockPack
            const refreshInvoiceCatalogFromStockPack = () => {
                if (typeof populateStockOwnerDropdown === 'function') populateStockOwnerDropdown();
                if (typeof updateProductBadge === 'function') updateProductBadge();
                if (typeof populateProductDropdown === 'function') populateProductDropdown();
                if (typeof renderProductsTable === 'function') renderProductsTable();
            };

            if (window.MJMBridge && typeof window.MJMBridge.on === 'function') {
                window.MJMBridge.on(async (msg) => {
                    if (!msg) return;
                    if (msg.type === 'CATALOG_SYNCED') {
                        refreshInvoiceCatalogFromStockPack();
                        return;
                    }
                    if (msg.type === 'OPEN_INVOICE' && msg.payload && msg.payload.invNumber) {
                        try { localStorage.removeItem('mjm_pending_open_invoice_v1'); } catch (_) {}
                        if (typeof loadInvoiceFromRekap === 'function') {
                            loadInvoiceFromRekap(msg.payload.invNumber);
                        }
                        return;
                    }
                    if (msg.type !== 'INVOICE_DELETE_REQUESTED') return;
                    const invNo = msg.payload && msg.payload.invNumber;
                    if (!invNo) return;
                    try {
                        if (window.CloudBridge && typeof window.CloudBridge.deleteInvoice === 'function') {
                            await window.CloudBridge.deleteInvoice(invNo);
                        }
                        if (typeof updateRekapBadge === 'function') updateRekapBadge();
                        if (typeof updateOverdueAlertBanner === 'function') updateOverdueAlertBanner();
                        if (typeof populateLogisticsInvoiceSourceDropdown === 'function') populateLogisticsInvoiceSourceDropdown();
                        if (typeof renderRekapTable === 'function') renderRekapTable();
                    } catch (e) {
                        console.warn('[Invoice bridge delete error]', e);
                    }
                });
            }

            // Sinkronisasi lintas tab/iframe saat StockPack memperbarui localStorage stokpack_inventory_v1
            window.addEventListener('storage', (e) => {
                if (e.key === 'stokpack_inventory_v1') {
                    refreshInvoiceCatalogFromStockPack();
                }
            });
            if (window.__MJM_VERIFY_MODE__) {
                if (typeof window.renderVerifyScreen === 'function') window.renderVerifyScreen();
                return;
            }
            const fbAuthBoot = typeof getInvFirebaseAuth === 'function' ? getInvFirebaseAuth() : null;
            if (fbAuthBoot) {
                fbAuthBoot.onAuthStateChanged((fbUser) => {
                    if (window.__MJM_VERIFY_MODE__) return;
                    const activeSessionUser = typeof getInvoiceAuthenticatedUser === 'function' ? getInvoiceAuthenticatedUser() : null;
                    let authMode = null;
                    try { authMode = sessionStorage.getItem('mjm_invoice_auth_mode_v1'); } catch (e) {}
                    if (fbUser) {
                        const isLoggingIn = Boolean(window.__MJM_IS_LOGGING_IN__) || ((Date.now() - (window.__MJM_LAST_LOGIN_AT__ || 0)) < 8000);
                        if (activeSessionUser || isLoggingIn) {
                            currentUser = fbUser;
                            try { sessionStorage.setItem('mjm_invoice_auth_mode_v1', 'firebase'); } catch (e) {}
                            if (activeSessionUser) {
                                if (typeof updateAuthGateUI === 'function') updateAuthGateUI();
                                if (typeof syncInvFromCloudOnce === 'function') syncInvFromCloudOnce();
                            }
                        } else {
                            // Tab/browser/aplikasi sebelumnya sudah ditutup: paksa logout agar wajib login ulang
                            currentUser = null;
                            document.documentElement.classList.remove('mjm-auth-ok');
                            try { sessionStorage.removeItem('mjm_invoice_auth_mode_v1'); } catch (e) {}
                            fbAuthBoot.signOut().catch(() => {});
                            if (typeof updateAuthGateUI === 'function') updateAuthGateUI();
                        }
                    } else if (activeSessionUser && authMode === 'firebase') {
                        // Jangan tendang user saat proses login baru saja selesai / sedang berlangsung
                        const justLoggedIn = (Date.now() - (window.__MJM_LAST_LOGIN_AT__ || 0)) < 6000;
                        if (justLoggedIn || fbAuthBoot.currentUser) {
                            return;
                        }
                        // Cek sekali lagi setelah singkat apakah Firebase masih memulihkan sesi di browser
                        setTimeout(() => {
                            if (window.__MJM_VERIFY_MODE__) return;
                            if ((Date.now() - (window.__MJM_LAST_LOGIN_AT__ || 0)) < 6000) return;
                            if (fbAuthBoot.currentUser) {
                                currentUser = fbAuthBoot.currentUser;
                                if (typeof updateAuthGateUI === 'function') updateAuthGateUI();
                                return;
                            }
                            currentUser = null;
                            document.documentElement.classList.remove('mjm-auth-ok');
                            try { sessionStorage.removeItem(INV_AUTH_SESSION_KEY); } catch (e) {}
                            try { sessionStorage.removeItem('mjm_invoice_auth_mode_v1'); } catch (e) {}
                            if (typeof updateAuthGateUI === 'function') updateAuthGateUI();
                        }, 800);
                    }
                });
            }
            if (typeof getInvlocalStore === 'function') getInvlocalStore();
            if (typeof updateAuthGateUI === 'function') updateAuthGateUI();
            if (typeof switchTab === 'function') switchTab('dashboard');
            else document.getElementById('view-editor')?.classList.remove('hidden');
            if (window.lucide) window.lucide.createIcons();
        });
    
        (function bindDashboardLanguageSwitch() {
            const origApply = typeof window.applyInvoiceLanguage === 'function' ? window.applyInvoiceLanguage : null;
            window.applyInvoiceLanguage = function(lang) {
                const resolved = (lang === 'en' || lang === 'id')
                    ? lang
                    : (typeof invoiceLang !== 'undefined' && invoiceLang === 'en' ? 'en' : 'id');
                invoiceLang = resolved;
                window.invoiceLang = resolved;
                if (origApply) {
                    try { origApply(resolved); } catch (e) {}
                }
                try { applyDashboardLanguage(resolved); } catch (e) {}
                document.querySelectorAll('.inv-lang-btn').forEach(btn => {
                    const active = btn.getAttribute('data-inv-lang') === resolved;
                    btn.className = active
                        ? 'inv-lang-btn px-2.5 h-6 rounded-full bg-sky-700 text-white shadow-2xs transition cursor-pointer leading-none'
                        : 'inv-lang-btn px-2.5 h-6 rounded-full text-slate-600 hover:text-slate-900 transition cursor-pointer leading-none';
                });
            };
            window.setInvoiceLanguage = function(lang) {
                const resolved = lang === 'en' ? 'en' : 'id';
                invoiceLang = resolved;
                window.invoiceLang = resolved;
                try { localStorage.setItem('mjm_landing_lang', resolved); } catch (e) {}
                window.applyInvoiceLanguage(resolved);
                window.showToast?.(resolved === 'en' ? 'Language switched to English (EN)' : 'Bahasa diubah ke Indonesia (ID)', 'info');
            };
        })();

    
        // =====================================================================
        // PENGATURAN PERUSAHAAN & PENCARIAN CEPAT SIDEBAR
        // =====================================================================
        const MJM_EXTRA_SETTINGS_KEY = 'mjm_company_extra_settings_v1';

        function getMergedCompanySettings() {
            let base = {};
            try {
                if (window.CloudBridge && window.CloudBridge.isReady() && typeof window.CloudBridge.getBankSettings === 'function') {
                    base = Object.assign({}, window.CloudBridge.getBankSettings() || {});
                }
            } catch (e) {}
            let extra = {};
            try {
                extra = JSON.parse(localStorage.getItem(MJM_EXTRA_SETTINGS_KEY) || '{}') || {};
            } catch (e) {}
            return Object.assign({}, extra, base);
        }

        function loadCompanySettingsToPage(showFeedback) {
            const s = getMergedCompanySettings();
            const valOr = (key, fallbackElId) => {
                if (s[key] !== undefined && s[key] !== null && String(s[key]).trim() !== '') return String(s[key]);
                const fb = fallbackElId ? document.getElementById(fallbackElId) : null;
                return fb ? fb.value : '';
            };
            const setV = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };

            setV('set-comp-address', valOr('compAddress', 'comp-address'));
            setV('set-comp-phone', valOr('compPhone', 'comp-phone'));
            setV('set-comp-email', valOr('compEmail', 'comp-email'));
            setV('set-comp-website', valOr('compWebsite', 'comp-website') || 'marindojayamaros.com');
            setV('set-sign-name', valOr('signName', 'sign-name'));
            setV('set-sign-title', valOr('signTitle', 'sign-title'));
            setV('set-bank-name', valOr('bankName', 'bank-name'));
            setV('set-bank-swift', valOr('bankSwift', 'bank-swift'));
            setV('set-bank-account', valOr('bankAccount', 'bank-account'));
            setV('set-bank-holder', valOr('bankHolder', 'bank-holder'));

            setV('set-bank-usd-name', s.bankUsdName || '');
            setV('set-bank-usd-swift', s.bankUsdSwift || '');
            setV('set-bank-usd-account', s.bankUsdAccount || '');
            setV('set-bank-usd-holder', s.bankUsdHolder || '');
            setV('set-inv-prefix', s.invNumberPrefix || 'INV.{NO}-{DDMMYY}');

            const taxChk = document.getElementById('set-tax-enabled');
            if (taxChk) taxChk.checked = Boolean(s.defaultTaxEnabled);
            setV('set-tax-rate', (s.defaultTaxRate !== undefined && s.defaultTaxRate !== '') ? String(s.defaultTaxRate) : '11');

            if (showFeedback && typeof showToast === 'function') {
                showToast('Pengaturan perusahaan dimuat ulang.', 'info');
            }
        }

        async function saveCompanySettingsFromPage() {
            const g = (id) => (document.getElementById(id)?.value || '').trim();
            const settings = {
                bankName: g('set-bank-name'),
                bankSwift: g('set-bank-swift'),
                bankAccount: g('set-bank-account'),
                bankHolder: g('set-bank-holder'),
                signName: g('set-sign-name'),
                signTitle: g('set-sign-title'),
                compAddress: g('set-comp-address'),
                compPhone: g('set-comp-phone'),
                compEmail: g('set-comp-email'),
                compWebsite: g('set-comp-website') || 'marindojayamaros.com',
                bankUsdName: g('set-bank-usd-name'),
                bankUsdSwift: g('set-bank-usd-swift'),
                bankUsdAccount: g('set-bank-usd-account'),
                bankUsdHolder: g('set-bank-usd-holder'),
                invNumberPrefix: g('set-inv-prefix') || 'INV.{NO}-{DDMMYY}',
                defaultTaxEnabled: Boolean(document.getElementById('set-tax-enabled')?.checked),
                defaultTaxRate: parseFloat(g('set-tax-rate')) || 11
            };

            try {
                localStorage.setItem(MJM_EXTRA_SETTINGS_KEY, JSON.stringify(settings));
            } catch (e) {}

            if (typeof applyBankSettingsObject === 'function') {
                applyBankSettingsObject(settings);
            }

            if (window.CloudBridge && window.CloudBridge.isReady() && typeof window.CloudBridge.saveBankSettings === 'function') {
                try {
                    await window.CloudBridge.saveBankSettings(settings);
                    showToast('Pengaturan perusahaan tersimpan ke Cloud & Editor!', 'success');
                } catch (err) {
                    showToast('Tersimpan lokal, gagal sinkron Cloud: ' + err.message, 'warning');
                }
            } else {
                showToast('Pengaturan perusahaan tersimpan di perangkat ini.', 'success');
            }
        }

        function handleSidebarQuickSearch(rawQuery) {
            const box = document.getElementById('sidebar-quick-results');
            if (!box) return;
            const q = String(rawQuery || '').trim().toLowerCase();
            if (!q) {
                box.classList.add('hidden');
                box.innerHTML = '';
                return;
            }

            const results = [];
            // Invoices
            try {
                const invs = (typeof getRekapList === 'function') ? getRekapList() : [];
                invs.filter(inv =>
                    String(inv.invNumber || '').toLowerCase().includes(q) ||
                    String(inv.customer || '').toLowerCase().includes(q)
                ).slice(0, 4).forEach(inv => {
                    results.push({
                        type: 'invoice',
                        badge: 'INV',
                        badgeClass: 'bg-sky-100 text-sky-700',
                        title: inv.invNumber || '-',
                        sub: inv.customer || 'Customer',
                        val: String(inv.invNumber || '')
                    });
                });
            } catch (e) {}

            // Buyers
            try {
                const buyers = (typeof getBuyersList === 'function') ? getBuyersList() : [];
                buyers.filter(b =>
                    String(b.name || '').toLowerCase().includes(q) ||
                    String(b.address || '').toLowerCase().includes(q)
                ).slice(0, 3).forEach(b => {
                    results.push({
                        type: 'buyer',
                        badge: 'BUYER',
                        badgeClass: 'bg-emerald-100 text-emerald-700',
                        title: b.name || '-',
                        sub: (b.address || '').split('\n')[0] || 'Database Buyer',
                        val: String(b.name || '')
                    });
                });
            } catch (e) {}

            // Products
            try {
                const prods = (typeof getProductsList === 'function') ? getProductsList() : [];
                prods.filter(p =>
                    String(p.name || '').toLowerCase().includes(q) ||
                    String(p.code || '').toLowerCase().includes(q)
                ).slice(0, 3).forEach(p => {
                    results.push({
                        type: 'product',
                        badge: 'PRODUK',
                        badgeClass: 'bg-amber-100 text-amber-700',
                        title: p.name || '-',
                        sub: p.code || 'Master Produk',
                        val: String(p.name || '')
                    });
                });
            } catch (e) {}

            if (!results.length) {
                box.innerHTML = `<div class="px-3 py-2.5 text-center text-slate-400">Tidak ada hasil untuk "${q.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}"</div>`;
            } else {
                const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
                box.innerHTML = results.map(r => `
                    <button type="button" onclick="openQuickSearchResult('${r.type}', '${esc(r.val)}')" class="w-full px-2.5 py-2 flex items-center gap-2 hover:bg-slate-50 text-left border-b border-slate-100 last:border-b-0 cursor-pointer">
                        <span class="px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${r.badgeClass}">${r.badge}</span>
                        <span class="min-w-0 flex-1">
                            <span class="block font-semibold text-slate-800 truncate">${esc(r.title)}</span>
                            <span class="block text-[10px] text-slate-400 truncate">${esc(r.sub)}</span>
                        </span>
                    </button>
                `).join('');
            }
            box.classList.remove('hidden');
        }

        function openQuickSearchResult(type, val) {
            const box = document.getElementById('sidebar-quick-results');
            const input = document.getElementById('sidebar-quick-search');
            if (box) box.classList.add('hidden');
            if (input) input.value = '';

            if (type === 'invoice') {
                switchTab('rekap');
                const rs = document.getElementById('rekap-search');
                if (rs) {
                    rs.value = val;
                    if (typeof renderRekapTable === 'function') renderRekapTable();
                }
            } else if (type === 'buyer') {
                switchTab('buyers');
            } else if (type === 'product') {
                switchTab('products');
            }
        }

        document.addEventListener('click', (e) => {
            const wrap = document.getElementById('sidebar-quick-search-wrap');
            const box = document.getElementById('sidebar-quick-results');
            if (wrap && box && !wrap.contains(e.target)) {
                box.classList.add('hidden');
            }
        });
