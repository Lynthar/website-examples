// MusicFlow - Music Streaming JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Play button click handlers
    const playButtons = document.querySelectorAll('.play-btn, .btn-play, .btn-play-large');
    playButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            showNotification('Now playing...');
            // Toggle play/pause icon simulation
            const icon = this.textContent;
            if (icon === '▶') {
                this.textContent = '⏸';
            } else {
                this.textContent = '▶';
            }
        });
    });

    // Music card click
    const musicCards = document.querySelectorAll('.music-card, .artist-card');
    musicCards.forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('h3')?.textContent;
            if (title) {
                showNotification(`Loading ${title}...`);
            }
        });
    });

    // Track item click
    const trackItems = document.querySelectorAll('.track-item');
    trackItems.forEach(item => {
        item.addEventListener('click', function() {
            const title = this.querySelector('h4')?.textContent;
            if (title) {
                showNotification(`Now playing: ${title}`);
            }
        });
    });

    // Like button
    const likeButtons = document.querySelectorAll('.btn-icon-large, .player-track .btn-icon');
    likeButtons.forEach(btn => {
        if (btn.textContent.includes('♡')) {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                if (this.textContent === '♡') {
                    this.textContent = '❤️';
                    showNotification('Added to Liked Songs');
                } else {
                    this.textContent = '♡';
                    showNotification('Removed from Liked Songs');
                }
            });
        }
    });

    // Progress bar click simulation
    const progressTrack = document.querySelector('.progress-track');
    if (progressTrack) {
        progressTrack.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const percent = ((e.clientX - rect.left) / rect.width) * 100;
            this.querySelector('.progress-fill').style.width = percent + '%';
        });
    }

    // Volume bar click simulation
    const volumeBar = document.querySelector('.volume-bar');
    if (volumeBar) {
        volumeBar.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const percent = ((e.clientX - rect.left) / rect.width) * 100;
            this.querySelector('.volume-fill').style.width = percent + '%';
        });
    }

    // Scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.music-card, .artist-card, .track-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        observer.observe(el);
    });
});

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 100px;
        left: 50%;
        transform: translateX(-50%);
        padding: 12px 24px;
        background: #282828;
        color: white;
        border-radius: 8px;
        font-size: 0.9rem;
        font-weight: 500;
        z-index: 9999;
        animation: slideUp 0.3s ease;
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideDown 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideUp {
        from { transform: translateX(-50%) translateY(20px); opacity: 0; }
        to { transform: translateX(-50%) translateY(0); opacity: 1; }
    }
    @keyframes slideDown {
        from { transform: translateX(-50%) translateY(0); opacity: 1; }
        to { transform: translateX(-50%) translateY(20px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ---- Account gate, auth dialogs and login handling ----
(function () {
    var T = { bg: '#282828', fg: '#ffffff', muted: '#b3b3b3', accent: '#1db954', border: '#3e3e3e', radius: '8px' };
    var inPages = location.pathname.indexOf('/pages/') !== -1;
    var P = inPages ? '' : 'pages/';
    var page = location.pathname.split('/').pop();

    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    }

    function toast(msg) {
        var old = document.querySelector('.site-toast');
        if (old) old.remove();
        var el = document.createElement('div');
        el.className = 'site-toast';
        el.textContent = msg;
        el.style.cssText = 'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);background:' + T.fg + ';color:' + T.bg + ';padding:12px 22px;border-radius:8px;font-size:14px;z-index:10001;box-shadow:0 8px 30px rgba(0,0,0,.25);max-width:90vw;text-align:center;';
        document.body.appendChild(el);
        setTimeout(function () { el.remove(); }, 3200);
    }

    function dialog(o) {
        var old = document.querySelector('.site-dialog');
        if (old) old.remove();
        var wrap = document.createElement('div');
        wrap.className = 'site-dialog';
        wrap.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;';
        var box = document.createElement('div');
        box.style.cssText = 'background:' + T.bg + ';color:' + T.fg + ';border:1px solid ' + T.border + ';border-radius:' + T.radius + ';padding:28px;width:100%;max-width:380px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-size:14px;';
        var h = '<div class="site-dialog-title" style="font-size:18px;font-weight:700;margin-bottom:10px;">' + esc(o.title) + '</div>';
        h += '<div class="site-dialog-text" style="color:' + T.muted + ';line-height:1.6;margin-bottom:18px;' + (o.text ? '' : 'display:none;') + '">' + esc(o.text || '') + '</div>';
        if (o.html) h += o.html;
        if (o.input) h += '<input class="site-dialog-input" type="' + (o.input.type || 'text') + '" placeholder="' + esc(o.input.placeholder) + '" style="width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid ' + T.border + ';border-radius:6px;background:transparent;color:' + T.fg + ';font-size:14px;margin-bottom:16px;outline:none;">';
        h += '<div style="display:flex;gap:10px;justify-content:flex-end;align-items:center;flex-wrap:wrap;">';
        if (o.link) h += '<a href="' + esc(o.link.href) + '" style="margin-right:auto;color:' + T.accent + ';text-decoration:none;">' + esc(o.link.label) + '</a>';
        h += '<button type="button" class="site-dialog-cancel" style="background:transparent;border:1px solid ' + T.border + ';color:' + T.fg + ';padding:9px 16px;border-radius:6px;cursor:pointer;font-size:14px;">' + esc(o.cancel || 'Cancel') + '</button>';
        if (o.primary) h += '<button type="button" class="site-dialog-ok" style="background:' + T.accent + ';border:none;color:#fff;padding:9px 18px;border-radius:6px;cursor:pointer;font-size:14px;font-weight:600;">' + esc(o.primary.label) + '</button>';
        h += '</div>';
        box.innerHTML = h;
        wrap.appendChild(box);
        document.body.appendChild(wrap);
        function close() { wrap.remove(); document.removeEventListener('keydown', onKey); }
        function onKey(e) { if (e.key === 'Escape') close(); }
        document.addEventListener('keydown', onKey);
        wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
        box.querySelector('.site-dialog-cancel').addEventListener('click', close);
        var input = box.querySelector('.site-dialog-input');
        var ok = box.querySelector('.site-dialog-ok');
        if (ok) ok.addEventListener('click', function () { o.primary.onClick(input ? input.value.trim() : '', close, box); });
        if (input) {
            input.focus();
            input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && ok) ok.click(); });
        }
        return { close: close, box: box };
    }

    function setText(box, sel, text) {
        var el = box.querySelector(sel);
        if (el) { el.textContent = text; el.style.display = ''; }
    }

    function gate(label) {
        label = (label || '').replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 28);
        dialog({
            title: 'Log in to continue',
            text: label ? 'Log in to access "' + label + '".' : 'Log in to access this feature.',
            link: { label: 'Sign up', href: P + 'register.html' },
            primary: { label: 'Log in', onClick: function () { location.href = P + 'login.html'; } }
        });
    }

    function qr() {
        var n = 25, s = 6, seed = 20260301, cells = '';
        function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
        function finder(x, y, ox, oy) {
            var dx = x - ox, dy = y - oy;
            if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
            return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
        }
        for (var y = 0; y < n; y++) {
            for (var x = 0; x < n; x++) {
                var f = finder(x, y, 0, 0); if (f === null) f = finder(x, y, n - 7, 0); if (f === null) f = finder(x, y, 0, n - 7);
                var on = f === null ? rnd() > 0.52 : f;
                if (on) cells += '<rect x="' + (x * s + s * 2) + '" y="' + (y * s + s * 2) + '" width="' + s + '" height="' + s + '"/>';
            }
        }
        var size = (n + 4) * s;
        return '<div style="display:flex;justify-content:center;margin:4px 0 14px;"><svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" style="background:#fff;border-radius:8px;"><g fill="#111">' + cells + '</g></svg></div>';
    }

    function countdown(btn, label) {
        if (btn.disabled) return;
        var n = 60, t = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Resend in ' + n + 's';
        var id = setInterval(function () {
            n--;
            if (n <= 0) { clearInterval(id); btn.disabled = false; btn.textContent = label || t; }
            else btn.textContent = 'Resend in ' + n + 's';
        }, 1000);
    }

    function formError(form, msg) {
        var el = form.querySelector('.site-form-error');
        if (!el) {
            el = document.createElement('div');
            el.className = 'site-form-error';
            el.style.cssText = 'background:rgba(220,38,38,.08);border:1px solid rgba(220,38,38,.35);color:#dc2626;padding:10px 12px;border-radius:6px;font-size:13px;line-height:1.5;margin-bottom:16px;';
            var btn = form.querySelector('button[type="submit"]');
            if (btn) btn.parentNode.insertBefore(el, btn); else form.appendChild(el);
        }
        el.textContent = msg;
        return el;
    }

    function maskPhone(v) { return v.replace(/\d(?=\d{4})/g, '*'); }

    var actions = {
        forgot: function () {
            dialog({
                title: 'Reset your password',
                text: 'Enter the email address you signed up with and we\'ll send you a reset link.',
                input: { type: 'email', placeholder: 'Email address' },
                primary: { label: 'Send reset link', onClick: function (v, close) {
                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast('Please enter a valid email address'); return; }
                    close();
                    toast('If that email is registered, a reset link will arrive within a few minutes.');
                } }
            });
        },
        oauth: function (a) {
            var p = a.getAttribute('data-provider') || 'your provider';
            var d = dialog({ title: 'Connecting to ' + p + '…', text: 'One moment, taking you to ' + p + ' to sign in.', cancel: 'Cancel' });
            setTimeout(function () {
                setText(d.box, '.site-dialog-title', 'Unable to sign in');
                setText(d.box, '.site-dialog-text', 'No account is linked to ' + p + ' yet. Log in with your email first, then connect ' + p + ' in Account Settings.');
                var c = d.box.querySelector('.site-dialog-cancel'); if (c) c.textContent = 'Got it';
            }, 1400);
        },
        qrcode: function () {
            dialog({
                title: 'Log in with QR code',
                html: qr() + '<div style="text-align:center;color:' + T.muted + ';font-size:13px;margin-bottom:16px;line-height:1.6;">Scan this code with the MusicFlow app on your phone<br>It expires in 2 minutes. Reopen this window for a new one.</div>',
                cancel: 'Back'
            });
        },
        sms: function () {
            var sent = false;
            dialog({
                title: 'Log in with phone number',
                input: { type: 'tel', placeholder: 'Phone number' },
                primary: { label: 'Send code', onClick: function (v, close, box) {
                    var input = box.querySelector('.site-dialog-input');
                    if (!sent) {
                        if (!/^\+?\d{7,15}$/.test(v)) { toast('Please enter a valid phone number'); return; }
                        sent = true;
                        toast('Code sent to ' + maskPhone(v));
                        input.value = ''; input.type = 'text'; input.placeholder = '6-digit code';
                        box.querySelector('.site-dialog-ok').textContent = 'Log in';
                        return;
                    }
                    if (!/^\d{6}$/.test(v)) { toast('Please enter the 6-digit code'); return; }
                    toast('Incorrect or expired code');
                } }
            });
        },
        apikey: function () {
            dialog({
                title: 'Log in with an API key',
                text: 'Enter a key you created in the console (it starts with sk-).',
                input: { placeholder: 'sk-…' },
                primary: { label: 'Log in', onClick: function (v) {
                    toast(/^sk-[A-Za-z0-9_-]{8,}$/.test(v) ? 'This API key is invalid or has been disabled' : 'Please enter a valid API key');
                } }
            });
        },
        search: function () {
            dialog({
                title: 'Search',
                input: { placeholder: 'Songs, artists, albums or podcasts' },
                primary: { label: 'Search', onClick: function (v, close) {
                    if (!v) return;
                    close();
                    toast('No results for "' + v + '"');
                } }
            });
        }
    };

    function bindLogin() {
        var form = document.querySelector('form');
        if (!form) return;
        var left = 0;
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = form.querySelector('button[type="submit"]');
            var label = btn ? btn.textContent : '';
            if (btn) { btn.disabled = true; btn.textContent = 'Logging in…'; }
            setTimeout(function () {
                if (btn) { btn.disabled = false; btn.textContent = label; }
                var msg = 'Incorrect email or password';
                if (left) {
                    left--;
                    if (left > 0) msg += '. Attempts left: ' + left;
                    else { msg = 'Too many failed attempts. Your account is temporarily locked. Try again in 15 minutes.'; if (btn) btn.disabled = true; }
                }
                formError(form, msg);
            }, 900);
        });
    }

    window.siteUI = { dialog: dialog, toast: toast, gate: gate, countdown: countdown, formError: formError, maskPhone: maskPhone };

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('a[href="#"]').forEach(function (a) {
            if (a.closest('.social-links') || a.hasAttribute('data-action') || a.classList.contains('category-pill')) return;
            a.addEventListener('click', function (e) { e.preventDefault(); gate(a.textContent); });
        });
        document.querySelectorAll('[data-action]').forEach(function (a) {
            a.addEventListener('click', function (e) {
                e.preventDefault();
                var fn = actions[a.getAttribute('data-action')];
                if (fn) fn(a);
            });
        });
        if (/login\.html$/.test(page)) bindLogin();
    });
})();
