        
        (function earlyVerifyModeCheck() {
            try {
                const p = new URLSearchParams(window.location.search);
                const v = (p.get('view') || '').toLowerCase();
                if (v === 'verify' || v === 'pdf') {
                    window.__MJM_VERIFY_MODE__ = true;
                    document.documentElement.classList.add('mjm-verify-mode');
                    const applyCls = () => {
                        document.body?.classList.add('cloud-verify-view');
                        const gate = document.getElementById('auth-gate-overlay');
                        const login = document.getElementById('login-screen');
                        const shell = document.getElementById('app-shell-wrap');
                        if (gate) { gate.classList.add('hidden'); gate.classList.remove('flex'); }
                        if (login) login.classList.add('hidden');
                        if (shell) shell.classList.add('hidden');
                    };
                    applyCls();
                    document.addEventListener('DOMContentLoaded', applyCls, { once: true });
                }
            } catch (e) {}
        })();

        const REGISTRATION_SECURITY_CODE = 'Marindo888_';
        const SESSION_HINT_KEY = 'mjm_auth_session_invoice_v1';
        const LOCAL_ACCOUNTS_KEY = 'mjm_portal_accounts_v1';

const IDLE_LOGOUT_MINUTES = 30;
        let idleLogoutTimer = null;

        function hasSessionHint() { return true; //
            try {
                if (sessionStorage.getItem(SESSION_HINT_KEY) === '1') return true;
            } catch (e) {}
            return /(?:^|;\s*)mjm_auth_invoice=1(?:;|$)/.test(document.cookie || '');
        }

        function setSessionHint(active) {
            try {
                if (active) {
                    sessionStorage.setItem(SESSION_HINT_KEY, '1');
                } else {
                    sessionStorage.removeItem(SESSION_HINT_KEY);
                }
                localStorage.removeItem(SESSION_HINT_KEY);
            } catch (e) {}
            const isDomain = location.hostname.endsWith('marindojayamaros.com');
            const domainAttr = isDomain ? '' : '';
            const secAttr = location.protocol === 'https:' ? '; Secure' : '';
            document.cookie = active
                ? `mjm_auth_invoice=1; Path=/${domainAttr}; Max-Age=28800; SameSite=Lax${secAttr}`
                : `mjm_auth_invoice=; Path=/${domainAttr}; Max-Age=0; SameSite=Lax${secAttr}`;
        }

        let currentUser = null;
        let currentAuthMode = 'login';
        let currentLoginTarget = 'invoice';

        function resetIdleLogoutTimer() {
            if (idleLogoutTimer) clearTimeout(idleLogoutTimer);
            if (!currentUser) return;
            idleLogoutTimer = setTimeout(() => {
                setSessionHint(false);
                currentUser = null;
                window.showToast?.('Sesi berakhir otomatis karena tidak ada aktivitas. Silakan login kembali.', 'info');
                updateAuthGateUI(null);
            }, IDLE_LOGOUT_MINUTES * 60 * 1000);
        }

        ['click', 'keydown', 'mousemove', 'touchstart'].forEach((evt) => {
            window.addEventListener(evt, resetIdleLogoutTimer, { passive: true });
        });

        window.addEventListener('DOMContentLoaded', function() { window.setLoginTarget?.(currentLoginTarget); });
        window.setLoginTarget = function(target) {
            currentLoginTarget = (target === 'stuffing' || target === 'absensi') ? target : 'invoice';
            const btnInv = document.getElementById('auth-target-invoice');
            const btnStf = document.getElementById('auth-target-stuffing');
            const btnAbs = document.getElementById('auth-target-absensi');
            const submitLabel = document.getElementById('auth-submit-label');
            const inactiveBase = 'flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-[11px] font-semibold border-2 border-slate-200 bg-white text-slate-600 transition cursor-pointer';
            if (btnInv) btnInv.className = inactiveBase + ' hover:border-ocean-400 hover:text-navy-900';
            if (btnStf) btnStf.className = inactiveBase + ' hover:border-emerald-400 hover:text-emerald-800';
            if (btnAbs) btnAbs.className = inactiveBase + ' hover:border-amber-400 hover:text-amber-800';
            if (currentLoginTarget === 'stuffing' && btnStf) {
                btnStf.className = 'flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-[11px] font-bold border-2 border-emerald-600 bg-emerald-50 text-emerald-950 transition cursor-pointer';
            } else if (currentLoginTarget === 'absensi' && btnAbs) {
                btnAbs.className = 'flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-[11px] font-bold border-2 border-amber-500 bg-amber-50 text-amber-950 transition cursor-pointer';
            } else if (btnInv) {
                btnInv.className = 'flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-[11px] font-bold border-2 border-ocean-600 bg-sky-50 text-navy-950 transition cursor-pointer';
            }
            if (submitLabel && currentAuthMode === 'login') {
                const isEn = typeof invoiceLang !== 'undefined' && invoiceLang === 'en';
                if (currentLoginTarget === 'stuffing') {
                    submitLabel.textContent = isEn ? 'Sign In to Stuffing System' : 'Masuk ke Sistem Stuffing';
                } else if (currentLoginTarget === 'absensi') {
                    submitLabel.textContent = isEn ? 'Sign In to Attendance System' : 'Masuk ke Sistem Absensi';
                } else {
                    submitLabel.textContent = isEn ? 'Sign In to Invoice System' : 'Masuk ke Sistem Invoice';
                }
            }
        };

        function readJsonCache(key) {
            try {
                const v = JSON.parse(localStorage.getItem(key) || '[]');
                return Array.isArray(v) ? v : [];
            } catch (e) { return []; }
        }

        let localRekapList = readJsonCache('mjm_cloud_rekap_cache_v1');
        let localBuyerList = readJsonCache('mjm_cloud_buyers_cache_v1');
        let localProductList = readJsonCache('mjm_cloud_products_cache_v1');
        let localCounter = (function() {
            try { return parseInt(localStorage.getItem('mjm_invoice_counter_v1') || '1', 10) || 1; } catch (e) { return 1; }
        })();
        let localBankSettings = (function() {
            try { return JSON.parse(localStorage.getItem('mjm_bank_settings_v1') || '{}') || {}; } catch (e) { return {}; }
        })();

        function setAuthFeedback(message, type = 'error') {
            const box = document.getElementById('auth-feedback-box');
            if (!box) return;
            if (!message) {
                box.classList.add('hidden');
                box.textContent = '';
                return;
            }
            box.classList.remove('hidden', 'bg-rose-50', 'text-rose-800', 'border-rose-200', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200');
            box.classList.add(...(type === 'success'
                ? ['bg-emerald-50', 'text-emerald-800', 'border-emerald-200']
                : ['bg-rose-50', 'text-rose-800', 'border-rose-200']));
            box.textContent = message;
        }

        const INV_AUTH_SESSION_KEY = 'mjm_invoice_auth_user_v1';
        const INV_CUSTOM_USERS_KEY = 'mjm_invoice_users_v1';
        const INV_SECURITY_CODE = 'Marindo888_';
        const INV_AUTHORIZED_USERS = [];
        let currentInvoiceAuthTab = 'signin';

        function getAllInvoiceUsers() {
            let custom = [];
            try {
                const raw = JSON.parse(localStorage.getItem(INV_CUSTOM_USERS_KEY) || '[]');
                if (Array.isArray(raw)) custom = raw;
            } catch (e) {}
            return [...INV_AUTHORIZED_USERS, ...custom];
        }

        function saveCustomInvoiceUser(userObj) {
            let custom = [];
            try {
                const raw = JSON.parse(localStorage.getItem(INV_CUSTOM_USERS_KEY) || '[]');
                if (Array.isArray(raw)) custom = raw;
            } catch (e) {}
            custom.push(userObj);
            localStorage.setItem(INV_CUSTOM_USERS_KEY, JSON.stringify(custom));
        }

        window.switchInvoiceAuthTab = function(tab) {
            currentInvoiceAuthTab = tab === 'register' ? 'register' : 'signin';
            const isReg = currentInvoiceAuthTab === 'register';
            const tabSign = document.getElementById('login-tab-signin');
            const tabReg = document.getElementById('login-tab-register');
            const nameWrap = document.getElementById('register-name-wrap');
            const codeWrap = document.getElementById('register-code-wrap');
            const codeInput = document.getElementById('register-security-code');
            const submitText = document.getElementById('login-submit-text');
            const errEl = document.getElementById('login-error');
            if (errEl) errEl.classList.add('hidden');
            if (tabSign) tabSign.className = !isReg
                ? 'py-2 rounded-lg bg-white text-[#0369a1] shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer'
                : 'py-2 rounded-lg text-slate-500 hover:text-slate-800 transition-all flex items-center justify-center gap-1.5 cursor-pointer';
            if (tabReg) tabReg.className = isReg
                ? 'py-2 rounded-lg bg-white text-[#0369a1] shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer'
                : 'py-2 rounded-lg text-slate-500 hover:text-slate-800 transition-all flex items-center justify-center gap-1.5 cursor-pointer';
            if (nameWrap) nameWrap.classList.toggle('hidden', !isReg);
            if (codeWrap) codeWrap.classList.toggle('hidden', !isReg);
            if (codeInput) codeInput.required = isReg;
            if (submitText) submitText.textContent = isReg ? 'Daftar & Masuk' : 'Masuk ke Aplikasi';
        };

        function getInvoiceAuthenticatedUser() {
            try {
                const local = sessionStorage.getItem(INV_AUTH_SESSION_KEY);
                if (local) return local;
                if (window.self !== window.top && window.MJMBridge && window.MJMBridge.auth) {
                    const sso = window.MJMBridge.auth.getSession();
                    if (sso && sso.user) return sso.user;
                }
            } catch (e) {}
            return null;
        }

        function updateAuthGateUI() {
            const loginScreen = document.getElementById('login-screen');
            const appShell = document.getElementById('app-shell-wrap');
            if (window.__MJM_VERIFY_MODE__) {
                document.documentElement.classList.remove('mjm-auth-ok');
                if (loginScreen) loginScreen.classList.add('hidden');
                if (appShell) appShell.classList.add('hidden');
                return;
            }
            const activeUser = getInvoiceAuthenticatedUser();
            if (!activeUser) {
                document.documentElement.classList.remove('mjm-auth-ok');
                if (loginScreen) loginScreen.classList.remove('hidden');
                if (appShell) appShell.classList.add('hidden');
                if (window.lucide) window.lucide.createIcons();
                return;
            }
            document.documentElement.classList.add('mjm-auth-ok');
            if (loginScreen) loginScreen.classList.add('hidden');
            if (appShell) appShell.classList.remove('hidden');
            const activeEl = document.getElementById('active-user-email');
            if (activeEl) activeEl.textContent = activeUser;
            if (typeof window.initInvoiceAppOnce === 'function') window.initInvoiceAppOnce();
            if (window.lucide) window.lucide.createIcons();
        }

        window.toggleRegisterCodeVisibility = function() {
            const inp = document.getElementById('register-security-code');
            const btn = document.getElementById('btn-toggle-reg-code');
            if (!inp || !btn) return;
            const show = inp.type === 'password';
            inp.type = show ? 'text' : 'password';
            btn.innerHTML = show ? '<i data-lucide="eye-off" class="w-4 h-4"></i>' : '<i data-lucide="eye" class="w-4 h-4"></i>';
            if (window.lucide) window.lucide.createIcons();
        };

        window.toggleInvoiceLoginPassword = function() {
            const passInput = document.getElementById('login-password');
            const toggleBtn = document.getElementById('btn-toggle-login-pass');
            if (!passInput || !toggleBtn) return;
            const show = passInput.type === 'password';
            passInput.type = show ? 'text' : 'password';
            toggleBtn.innerHTML = show ? '<i data-lucide="eye-off" class="w-4 h-4"></i>' : '<i data-lucide="eye" class="w-4 h-4"></i>';
            if (window.lucide) window.lucide.createIcons();
        };

        window.handleInvoiceLoginSubmit = async function(e) {
            if (e) e.preventDefault();
            const userVal = (document.getElementById('login-username')?.value || '').trim();
            const passVal = document.getElementById('login-password')?.value || '';
            const errEl = document.getElementById('login-error');
            const submitBtn = document.getElementById('login-submit-btn');
            const showErr = (msg) => {
                if (errEl) {
                    errEl.innerHTML = `<i data-lucide="alert-circle" class="w-4 h-4 shrink-0 text-rose-600"></i><span>${msg}</span>`;
                    errEl.classList.remove('hidden');
                    if (window.lucide) window.lucide.createIcons();
                }
                const card = document.getElementById('login-card-box');
                if (card) {
                    card.classList.remove('mjm-login-shake');
                    void card.offsetWidth;
                    card.classList.add('mjm-login-shake');
                }
            };
            const finishSignIn = (label, msg, mode) => {
                window.__MJM_LAST_LOGIN_AT__ = Date.now();
                try { sessionStorage.setItem(INV_AUTH_SESSION_KEY, label); } catch (err) {}
                try { sessionStorage.setItem('mjm_invoice_auth_mode_v1', mode || 'local'); } catch (err) {}
                if (errEl) errEl.classList.add('hidden');
                const passInput = document.getElementById('login-password');
                const codeInput = document.getElementById('register-security-code');
                if (passInput) passInput.value = '';
                if (codeInput) codeInput.value = '';
                window.switchInvoiceAuthTab?.('signin');
                updateAuthGateUI();
                if (typeof switchTab === 'function') switchTab('dashboard');
                if (typeof syncInvFromCloudOnce === 'function') syncInvFromCloudOnce();
                window.__MJM_IS_LOGGING_IN__ = false;
                window.showToast?.(msg || `Selamat datang, ${label}!`, 'success');
            };

            const fbAuth = typeof getInvFirebaseAuth === 'function' ? getInvFirebaseAuth() : null;
            const authEmail = typeof toInvoiceAuthEmail === 'function' ? toInvoiceAuthEmail(userVal) : '';
            window.__MJM_IS_LOGGING_IN__ = true;
            window.__MJM_LAST_LOGIN_AT__ = Date.now();

            if (currentInvoiceAuthTab === 'register') {
                const fullName = (document.getElementById('register-fullname')?.value || '').trim();
                const secCode = (document.getElementById('register-security-code')?.value || '').trim();
                if (!userVal || userVal.length < 3) { showErr('Username atau email minimal 3 karakter.'); return false; }
                if (!passVal || passVal.length < 6) { showErr('Password minimal 6 karakter.'); return false; }
                if (secCode !== INV_SECURITY_CODE) {
                    showErr('Kode keamanan admin tidak valid.');
                    document.getElementById('register-security-code')?.focus();
                    return false;
                }
                if (submitBtn) submitBtn.disabled = true;
                try {
                    if (fbAuth && authEmail) {
                        try {
                            if (firebase.auth && firebase.auth.Auth && firebase.auth.Auth.Persistence) {
                                await fbAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
                            }
                        } catch (pErr) {}
                        window.__MJM_LAST_LOGIN_AT__ = Date.now();
                        const cred = await fbAuth.createUserWithEmailAndPassword(authEmail, passVal);
                        const label = fullName || userVal;
                        if (cred.user && typeof cred.user.updateProfile === 'function') {
                            try { await cred.user.updateProfile({ displayName: label }); } catch (e2) {}
                        }
                        const fdb = getInvlocalStore();
                        if (fdb && cred.user) {
                            fdb.collection('users').doc(cred.user.uid).set({
                                uid: cred.user.uid,
                                username: userVal,
                                email: authEmail,
                                displayName: label,
                                role: 'staff',
                                createdAt: new Date().toISOString()
                            }, { merge: true }).catch(() => {});
                        }
                        currentUser = cred.user;
                        finishSignIn(label, `Akun ${userVal} berhasil terdaftar di Firebase!`, 'firebase');
                        return false;
                    }
                    const exists = getAllInvoiceUsers().some(u => u.username.toLowerCase() === userVal.toLowerCase());
                    if (exists) { showErr('Username sudah terdaftar. Silakan gunakan username lain.'); return false; }
                    const newUser = { username: userVal, password: passVal, name: fullName || userVal, createdAt: new Date().toISOString() };
                    saveCustomInvoiceUser(newUser);
                    finishSignIn(newUser.name, `Akun ${newUser.username} berhasil dibuat (Mode Lokal)!`, 'local');
                    return false;
                } catch (err) {
                    const code = err?.code || '';
                    if (code === 'auth/email-already-in-use') showErr('Username / email sudah terdaftar di Firebase.');
                    else if (code === 'auth/weak-password') showErr('Password terlalu lemah (minimal 6 karakter).');
                    else if (code === 'auth/invalid-email') showErr('Format username / email tidak valid.');
                    else showErr('Gagal mendaftar: ' + (err?.message || code || 'Periksa koneksi internet.'));
                    return false;
                } finally {
                    window.__MJM_IS_LOGGING_IN__ = false;
                    if (submitBtn) submitBtn.disabled = false;
                }
            }

            // SIGN IN
            if (submitBtn) submitBtn.disabled = true;
            try {
                if (fbAuth && authEmail) {
                    try {
                        try {
                            if (firebase.auth && firebase.auth.Auth && firebase.auth.Auth.Persistence) {
                                await fbAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
                            }
                        } catch (pErr) {}
                        window.__MJM_LAST_LOGIN_AT__ = Date.now();
                        const cred = await fbAuth.signInWithEmailAndPassword(authEmail, passVal);
                        currentUser = cred.user;
                        const label = cred.user?.displayName || userVal;
                        finishSignIn(label, `Selamat datang, ${label}!`, 'firebase');
                        return false;
                    } catch (fbErr) {
                        const localMatch = getAllInvoiceUsers().find(
                            (u) => u.username.toLowerCase() === userVal.toLowerCase() && u.password === passVal
                        );
                        if (localMatch) {
                            const displayLabel = localMatch.name || localMatch.username;
                            finishSignIn(displayLabel, `Masuk sebagai ${displayLabel} (Mode Lokal).`, 'local');
                            return false;
                        }
                        const code = fbErr?.code || '';
                        if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
                            showErr('Username atau password salah. Jika belum terdaftar di Firebase, silakan Daftar Akun.');
                        } else if (code === 'auth/too-many-requests') {
                            showErr('Terlalu banyak percobaan gagal. Coba lagi beberapa saat.');
                        } else {
                            showErr('Gagal masuk: ' + (fbErr?.message || code));
                        }
                        return false;
                    }
                }
                const matched = getAllInvoiceUsers().find(
                    (u) => u.username.toLowerCase() === userVal.toLowerCase() && u.password === passVal
                );
                if (!matched) {
                    showErr('Username atau password salah. Periksa kembali akun Anda.');
                    document.getElementById('login-password')?.focus();
                    return false;
                }
                finishSignIn(matched.name || matched.username, null, 'local');
                return false;
            } finally {
                window.__MJM_IS_LOGGING_IN__ = false;
                if (submitBtn) submitBtn.disabled = false;
            }
        };

        window.logoutInvoiceSession = function() {
            try {
                const fbAuth = typeof getInvFirebaseAuth === 'function' ? getInvFirebaseAuth() : null;
                if (fbAuth) fbAuth.signOut().catch(() => {});
            } catch (err) {}
            currentUser = null;
            try { sessionStorage.removeItem(INV_AUTH_SESSION_KEY); } catch (err) {}
            try { sessionStorage.removeItem('mjm_invoice_auth_mode_v1'); } catch (err) {}
            document.documentElement.classList.remove('mjm-auth-ok');
            const uInput = document.getElementById('login-username');
            const pInput = document.getElementById('login-password');
            const errEl = document.getElementById('login-error');
            if (uInput) uInput.value = '';
            if (pInput) pInput.value = '';
            if (errEl) errEl.classList.add('hidden');
            if (window.self !== window.top && window.MJMBridge && window.MJMBridge.auth) {
                window.MJMBridge.auth.clearSession();
                return;
            }
            updateAuthGateUI();
        };

        // Auto-sync Firebase Auth session from Portal unified login (same-origin, in-memory only)
        window.addEventListener('message', async function (evt) {
            if (!evt || evt.origin !== window.location.origin) return;
            const data = evt.data;
            if (!data || data.type !== 'MJM_PORTAL_AUTH_SYNC' || !data.invEmail || !data.password) return;
            const fbAuth = typeof getInvFirebaseAuth === 'function' ? getInvFirebaseAuth() : null;
            if (fbAuth && !fbAuth.currentUser) {
                try {
                    const cred = await fbAuth.signInWithEmailAndPassword(data.invEmail, data.password);
                    currentUser = cred.user;
                    try { sessionStorage.setItem('mjm_invoice_auth_mode_v1', 'firebase'); } catch (e) {}
                    if (typeof syncInvFromCloudOnce === 'function') syncInvFromCloudOnce();
                } catch (err) {}
            }
        });

        window.switchAuthMode = function(mode) {
            currentAuthMode = mode === 'signup' ? 'signup' : 'login';
            const tabLogin = document.getElementById('auth-tab-login');
            const tabSignup = document.getElementById('auth-tab-signup');
            const nameWrap = document.getElementById('auth-name-wrap');
            const secWrap = document.getElementById('auth-security-code-wrap');
            const submitLabel = document.getElementById('auth-submit-label');
            const forgotWrap = document.getElementById('auth-forgot-wrap');
            setAuthFeedback('');

            if (currentAuthMode === 'signup') {
                tabSignup?.classList.add('bg-white', 'text-navy-950', 'shadow-xs');
                tabSignup?.classList.remove('text-white/80');
                tabLogin?.classList.remove('bg-white', 'text-navy-950', 'shadow-xs');
                tabLogin?.classList.add('text-white/80');
                nameWrap?.classList.remove('hidden');
                secWrap?.classList.remove('hidden');
                forgotWrap?.classList.add('hidden');
                if (submitLabel) submitLabel.textContent = 'Daftar & Masuk';
            } else {
                tabLogin?.classList.add('bg-white', 'text-navy-950', 'shadow-xs');
                tabLogin?.classList.remove('text-white/80');
                tabSignup?.classList.remove('bg-white', 'text-navy-950', 'shadow-xs');
                tabSignup?.classList.add('text-white/80');
                nameWrap?.classList.add('hidden');
                secWrap?.classList.add('hidden');
                forgotWrap?.classList.remove('hidden');
                window.setLoginTarget?.(currentLoginTarget);
            }
            if (window.lucide) window.lucide.createIcons();
        };

        window.handleAuthSubmit = function(event) {
            event.preventDefault();
            const email = (document.getElementById('auth-email')?.value || '').trim().toLowerCase();
            const password = document.getElementById('auth-password')?.value || '';
            const submitBtn = document.getElementById('auth-submit-btn');
            setAuthFeedback('');

            if (!email || !password) {
                setAuthFeedback('Email dan kata sandi wajib diisi.');
                return;
            }
            if (password.length < 6) {
                setAuthFeedback('Kata sandi minimal 6 karakter.');
                return;
            }

            if (submitBtn) submitBtn.disabled = true;
            try {
                let accounts = [];
                try { accounts = JSON.parse(localStorage.getItem(LOCAL_ACCOUNTS_KEY) || '[]') || []; } catch (e) {}
                let label = email;
                if (currentAuthMode === 'signup') {
                    const displayName = (document.getElementById('auth-display-name')?.value || '').trim();
                    const secCode = (document.getElementById('auth-security-code')?.value || '').trim();
                    if (!displayName) { setAuthFeedback('Nama lengkap / jabatan staf wajib diisi.'); return; }
                    if (secCode !== REGISTRATION_SECURITY_CODE) { setAuthFeedback('Kode keamanan pendaftaran salah.'); return; }
                    const idx = accounts.findIndex(a => a.email === email);
                    const rec = { email, password, name: displayName };
                    if (idx >= 0) accounts[idx] = rec; else accounts.push(rec);
                    try { localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts)); } catch (e) {}
                    label = displayName;
                } else {
                    const matched = accounts.find(a => a.email === email && a.password === password);
                    label = matched?.name || email;
                }
                currentUser = { email, displayName: label, uid: 'local-' + btoa(email).slice(0, 12) };
                setSessionHint(true);
                try { sessionStorage.setItem('mjm_auth_user_label', label); } catch (e) {}
                updateAuthGateUI(currentUser); syncInvFromCloudOnce();
                resetIdleLogoutTimer();
                window.showToast?.('Berhasil masuk ke sistem (Mode Lokal).', 'success');
            } finally {
                window.__MJM_IS_LOGGING_IN__ = false;
                if (submitBtn) submitBtn.disabled = false;
            }
        };

        window.handleForgotPassword = function() {
            const email = (document.getElementById('auth-email')?.value || '').trim();
            if (!email) { setAuthFeedback('Masukkan alamat email terlebih dahulu.'); return; }
            setAuthFeedback('Mode lokal aktif: reset password dilakukan oleh administrator lokal.', 'success');
        };

        window.confirmUserLogout = function() {
            const isEn = typeof invoiceLang !== 'undefined' && invoiceLang === 'en';
            const title = isEn ? 'Sign Out?' : 'Keluar dari Sistem?';
            const msg = isEn
                ? 'Your current session will be cleared and you will return to the portal login page.'
                : 'Sesi aktif Anda akan dihapus dan Anda akan kembali ke halaman login portal.';
            if (typeof window.openConfirmModal === 'function') {
                window.openConfirmModal(title, msg, () => window.performUserLogout?.());
            } else {
                window.performUserLogout?.();
            }
        };
        window.performUserLogout = function() {
            setSessionHint(false);
            currentUser = null;
            if (idleLogoutTimer) clearTimeout(idleLogoutTimer);
            const isDomain = location.hostname.endsWith('marindojayamaros.com');
            const portalLogoutUrl = isDomain
                ? 'https://portal.marindojayamaros.com/?action=logout&target=invoice'
                : 'login.html?action=logout&target=invoice';
            window.location.replace(portalLogoutUrl);
        };

        let invlocalStoreDb = null;
        const INV_APP_ID = 'marindo-invoice-app';
        function setCloudSyncPill(active, label) {
            const pill = document.getElementById('cloud-sync-pill');
            if (pill) {
                if (active) {
                    pill.className = 'hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 whitespace-nowrap';
                    pill.title = `Project: ${label || 'local-app'}`; pill.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span><span>Cloud Sync Aktif</span>`;
                } else {
                    pill.className = 'hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600 whitespace-nowrap';
                    pill.innerHTML = `<span>${label || 'Mode Lokal'}</span>`;
                }
            }
            const sbCloud = document.getElementById('sidebar-cloud-status');
            if (sbCloud) {
                if (active) {
                    sbCloud.className = 'flex items-center justify-center gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-300/30 text-[10.5px] font-semibold text-emerald-100';
                    sbCloud.title = `Cloud aktif: ${label || 'invoice-marindojayamaros'}`;
                    sbCloud.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span><span class="truncate">Cloud Sync</span>`;
                } else {
                    sbCloud.className = 'flex items-center justify-center gap-2 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-300/25 text-[10.5px] font-semibold text-amber-200';
                    sbCloud.title = label || 'Mode Lokal';
                    sbCloud.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span><span class="truncate">${label || 'Mode Lokal'}</span>`;
                }
            }
        }
        window.MJM_FIREBASE_CONFIG = {
            apiKey: "AIzaSyBPrYLh4JaUzQL0WVRfLJw2TFiTi_keGUw",
            authDomain: "invoice-marindojayamaros.firebaseapp.com",
            projectId: "invoice-marindojayamaros",
            storageBucket: "invoice-marindojayamaros.firebasestorage.app",
            messagingSenderId: "132416481850",
            appId: "1:132416481850:web:b16e5691c73223f4bca303",
            measurementId: "G-M9MV9LECY4"
        };
        window.getMjmlocalStoreConfig = () => window.MJM_FIREBASE_CONFIG;

        function ensureInvFirebaseApp() {
            if (typeof firebase === 'undefined') return null;
            try {
                if (!firebase.apps || !firebase.apps.length) {
                    firebase.initializeApp(window.MJM_FIREBASE_CONFIG);
                }
                return firebase.app();
            } catch (e) {
                console.warn('Firebase init warning:', e);
                return null;
            }
        }

        function getInvFirebaseAuth() {
            const app = ensureInvFirebaseApp();
            if (!app || typeof firebase.auth !== 'function') return null;
            try { return firebase.auth(); } catch (e) { return null; }
        }

        function toInvoiceAuthEmail(userOrEmail) {
            const raw = String(userOrEmail || '').trim().toLowerCase();
            if (!raw) return '';
            if (raw.includes('@')) return raw;
            const slug = raw.replace(/[^a-z0-9._-]/g, '');
            return slug ? `${slug}@inv.marindojayamaros.com` : '';
        }

        function getInvlocalStore() {
            if (invlocalStoreDb) return invlocalStoreDb;
            try {
                const app = ensureInvFirebaseApp();
                if (!app || typeof firebase.firestore !== 'function') {
                    setCloudSyncPill(false, 'Mode Lokal');
                    return null;
                }
                invlocalStoreDb = firebase.firestore();
                setCloudSyncPill(true, window.MJM_FIREBASE_CONFIG.projectId || 'Cloud Sync Aktif');
                return invlocalStoreDb;
            } catch (e) {
                setCloudSyncPill(false, 'Mode Lokal');
                return null;
            }
        }
        function invDocKey(rawKey) {
            return encodeURIComponent(String(rawKey || '').trim()).replace(/\./g, '%2E');
        }
        async function syncInvFromCloudOnce() {
            window.updateRekapBadge?.();
            window.updateBuyerBadge?.();
            window.updateProductBadge?.();
            const fdb = getInvlocalStore();
            if (!fdb) return;
            try {
                const baseCol = fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data');
                const [snapInv, snapBuy, snapProd] = await Promise.all([
                    baseCol.collection('invoices').get().catch(() => null),
                    baseCol.collection('buyers').get().catch(() => null),
                    baseCol.collection('products').get().catch(() => null)
                ]);
                if (snapInv && !snapInv.empty) {
                    const cloudItems = [];
                    snapInv.forEach(d => { const data = d.data(); if (data && data.invNumber) cloudItems.push(data); });
                    cloudItems.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
                    localRekapList = cloudItems;
                    try { localStorage.setItem('mjm_cloud_rekap_cache_v1', JSON.stringify(localRekapList)); } catch (e) {}
                }
                if (snapBuy && !snapBuy.empty) {
                    const cloudBuyers = [];
                    snapBuy.forEach(d => { const data = d.data(); if (data && data.name) cloudBuyers.push(data); });
                    cloudBuyers.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
                    localBuyerList = cloudBuyers;
                    try { localStorage.setItem('mjm_cloud_buyers_cache_v1', JSON.stringify(localBuyerList)); } catch (e) {}
                }
                if (snapProd && !snapProd.empty) {
                    const cloudProds = [];
                    snapProd.forEach(d => { const data = d.data(); if (data && data.name) cloudProds.push(data); });
                    cloudProds.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
                    localProductList = cloudProds;
                    try { localStorage.setItem('mjm_cloud_products_cache_v1', JSON.stringify(localProductList)); } catch (e) {}
                }
                window.updateRekapBadge?.();
                window.updateBuyerBadge?.();
                window.updateProductBadge?.();
                window.populateBuyerDropdown?.();
                window.populateProductDropdown?.();
                window.renderRekapTable?.();
                window.renderBuyersTable?.();
                window.renderProductsTable?.();
            } catch (e) {}
        }
        window.CloudBridge = {
            isReady: () => true,
            getUserId: () => currentUser?.uid || 'local-user',
            getRekap: () => localRekapList,
            getInvoiceByNumber: async (invNumber) => {
                const key = String(invNumber || '').trim();
                if (!key) return null;
                const localHit = localRekapList.find(x => String(x?.invNumber || '').trim() === key);
                if (localHit) return localHit;
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        const docSnap = await fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('invoices').doc(invDocKey(key)).get();
                        if (docSnap.exists) return docSnap.data();
                    } catch (e) {}
                }
                return null;
            },
            saveInvoice: async (record) => {
                const payload = { ...record, lastEditedBy: currentUser?.displayName || currentUser?.email || 'portal-staff' };
                const idx = localRekapList.findIndex(x => x.invNumber === record.invNumber);
                if (idx >= 0) localRekapList[idx] = payload; else localRekapList.unshift(payload);
                try { localStorage.setItem('mjm_cloud_rekap_cache_v1', JSON.stringify(localRekapList)); } catch (e) {}
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        const _fbAuthObj = (typeof getInvFirebaseAuth === 'function' ? getInvFirebaseAuth() : null);
                        let _fbAuthUser = _fbAuthObj?.currentUser || null;
                        if (!_fbAuthUser && _fbAuthObj && typeof _fbAuthObj.onAuthStateChanged === 'function') {
                            _fbAuthUser = await new Promise((resolve) => {
                                let settled = false;
                                const timer = setTimeout(() => { if (!settled) { settled = true; resolve(null); } }, 1800);
                                const unsub = _fbAuthObj.onAuthStateChanged((u) => {
                                    if (!settled) {
                                        settled = true;
                                        clearTimeout(timer);
                                        try { unsub(); } catch (e) {}
                                        resolve(u || null);
                                    }
                                });
                            });
                        }
                        if (!_fbAuthUser && currentUser && currentUser.uid && !String(currentUser.uid).startsWith('local-')) {
                            _fbAuthUser = currentUser;
                        }
                        if (!_fbAuthUser) {
                            const _mode = (() => { try { return sessionStorage.getItem('mjm_invoice_auth_mode_v1') || 'none'; } catch (e) { return 'err'; } })();
                            const _info = `mode=${_mode}, proto=${location.protocol}, memUid=${currentUser?.uid || 'null'}`;
                            console.warn('[MJM Sync] Sesi Firebase kosong:', _info);
                            window.showToast?.("Simpan lokal OK; sync Firebase gagal: sesi Firebase kosong (" + _info + "). Silakan Keluar lalu login ulang.", "warning");
                            return true;
                        }
                        const _invPath = `artifacts/${INV_APP_ID}/public/data/invoices/${invDocKey(record.invNumber)}`;
                        fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('invoices').doc(invDocKey(record.invNumber)).set(payload, { merge: true }).catch((err) => {
                            console.error('[MJM Sync] Gagal tulis Firestore:', {
                                path: _invPath,
                                projectId: window.MJM_FIREBASE_CONFIG?.projectId,
                                uid: _fbAuthUser?.uid,
                                email: _fbAuthUser?.email,
                                code: err?.code,
                                message: err?.message
                            });
                            window.showToast?.("Simpan lokal OK; sync Firebase gagal: " + (err?.code || err?.message || "izin") + " (uid: " + (_fbAuthUser?.email || _fbAuthUser?.uid) + ")", "warning");
                        });
                        const verifySummary = {
                            invNumber: payload.invNumber || '',
                            mode: payload.docMode || payload.mode || 'INVOICE',
                            invDate: payload.invDateDisplay || payload.invDate || '',
                            custName: payload.custName || '',
                            poNumber: payload.poNumber || '',
                            shipNotes: payload.shipNotes || '',
                            currency: payload.currency || 'IDR',
                            grandTotal: Number(payload.grandTotal) || 0,
                            dpAmount: payload.includeDp ? (Number(payload.dpAmount) || 0) : 0,
                            balanceDue: payload.includeDp ? (Number(payload.balanceDue) || 0) : 0,
                            status: payload.status || 'Belum Lunas',
                            signName: payload.signName || '',
                            signTitle: payload.signTitle || '',
                            updatedAt: new Date().toISOString()
                        };
                        fdb.collection('verify_docs').doc(invDocKey(record.invNumber)).set(verifySummary, { merge: true }).catch(() => {});
                    } catch (e) {}
                }
                return true;
            },
            deleteInvoice: async (invNumber) => {
                localRekapList = localRekapList.filter(x => x.invNumber !== invNumber);
                try { localStorage.setItem('mjm_cloud_rekap_cache_v1', JSON.stringify(localRekapList)); } catch (e) {}
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('invoices').doc(invDocKey(invNumber)).delete().catch((err) => { window.showToast?.("Hapus lokal OK; sync Firebase gagal: " + (err?.code || err?.message || "izin"), "warning"); });
                        fdb.collection('verify_docs').doc(invDocKey(invNumber)).delete().catch(() => {});
                    } catch (e) {}
                }
                return true;
            },
            getBuyers: () => localBuyerList,
            saveBuyer: async (buyerObj) => {
                const idx = localBuyerList.findIndex(x => String(x.id) === String(buyerObj.id));
                if (idx >= 0) localBuyerList[idx] = buyerObj; else localBuyerList.unshift(buyerObj);
                try { localStorage.setItem('mjm_cloud_buyers_cache_v1', JSON.stringify(localBuyerList)); } catch (e) {}
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('buyers').doc(String(buyerObj.id)).set(buyerObj, { merge: true }).catch(() => {});
                    } catch (e) {}
                }
                return true;
            },
            deleteBuyer: async (buyerId) => {
                localBuyerList = localBuyerList.filter(x => String(x.id) !== String(buyerId));
                try { localStorage.setItem('mjm_cloud_buyers_cache_v1', JSON.stringify(localBuyerList)); } catch (e) {}
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('buyers').doc(String(buyerId)).delete().catch((err) => { window.showToast?.("Hapus lokal OK; sync localStore gagal: " + (err?.code || err?.message || "izin"), "warning"); });
                    } catch (e) {}
                }
                return true;
            },
            getProducts: () => localProductList,
            saveProduct: async (prodObj) => {
                const idx = localProductList.findIndex(x => String(x.id) === String(prodObj.id));
                if (idx >= 0) localProductList[idx] = prodObj; else localProductList.unshift(prodObj);
                try { localStorage.setItem('mjm_cloud_products_cache_v1', JSON.stringify(localProductList)); } catch (e) {}
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('products').doc(String(prodObj.id)).set(prodObj, { merge: true }).catch(() => {});
                    } catch (e) {}
                }
                return true;
            },
            deleteProduct: async (productId) => {
                localProductList = localProductList.filter(x => String(x.id) !== String(productId));
                try { localStorage.setItem('mjm_cloud_products_cache_v1', JSON.stringify(localProductList)); } catch (e) {}
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('products').doc(String(productId)).delete().catch((err) => { window.showToast?.("Hapus lokal OK; sync localStore gagal: " + (err?.code || err?.message || "izin"), "warning"); });
                    } catch (e) {}
                }
                return true;
            },
            getCounter: () => localCounter,
            setCounter: async (newVal) => {
                localCounter = newVal;
                try { localStorage.setItem('mjm_invoice_counter_v1', String(newVal)); } catch (e) {}
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('company_meta').doc('main').set({ counter: newVal }, { merge: true }).catch(() => {});
                    } catch (e) {}
                }
            },
            getBankSettings: () => localBankSettings,
            saveBankSettings: async (settings) => {
                localBankSettings = settings;
                try { localStorage.setItem('mjm_bank_settings_v1', JSON.stringify(settings)); } catch (e) {}
                const fdb = getInvlocalStore();
                if (fdb) {
                    try {
                        fdb.collection('artifacts').doc(INV_APP_ID).collection('public').doc('data').collection('company_meta').doc('main').set({ bankSettings: settings }, { merge: true }).catch(() => {});
                    } catch (e) {}
                }
                return true;
            }
        };
window.addEventListener('load', () => {
            try { getInvlocalStore(); } catch (e) {}
            if (typeof window.initInvoiceAppOnce === 'function') {
                const appShell = document.getElementById('app-shell-wrap');
                if (appShell && !appShell.classList.contains('hidden')) window.initInvoiceAppOnce();
            }
        });

        window.addEventListener('DOMContentLoaded', () => {
            updateAuthGateUI(currentUser);
        });