// GameZone - Gaming Portal JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Carousel functionality
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');
    let currentSlide = 0;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        if (index >= slides.length) currentSlide = 0;
        if (index < 0) currentSlide = slides.length - 1;

        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentSlide = index;
            showSlide(currentSlide);
        });
    });

    // Auto-advance carousel
    setInterval(() => {
        currentSlide++;
        showSlide(currentSlide);
    }, 5000);

    // Tab buttons
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Countdown timer
    function updateCountdown() {
        const timeBoxes = document.querySelectorAll('.time-box');
        if (timeBoxes.length === 3) {
            let hours = parseInt(timeBoxes[0].textContent);
            let minutes = parseInt(timeBoxes[1].textContent);
            let seconds = parseInt(timeBoxes[2].textContent);

            seconds--;
            if (seconds < 0) {
                seconds = 59;
                minutes--;
            }
            if (minutes < 0) {
                minutes = 59;
                hours--;
            }
            if (hours < 0) {
                hours = 23;
            }

            timeBoxes[0].textContent = hours.toString().padStart(2, '0');
            timeBoxes[1].textContent = minutes.toString().padStart(2, '0');
            timeBoxes[2].textContent = seconds.toString().padStart(2, '0');
        }
    }

    setInterval(updateCountdown, 1000);

    // Game card hover effects
    const gameCards = document.querySelectorAll('.game-card, .offer-card');
    gameCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Search functionality
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim();
                if (query) {
                    showNotification(`No games found for "${query}"`);
                }
            }
        });
    }

    // Add to cart animation
    const buyButtons = document.querySelectorAll('.btn-primary');
    buyButtons.forEach(btn => {
        if (btn.textContent.includes('Buy') || btn.textContent.includes('Claim')) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const cart = document.querySelector('.cart-count');
                if (cart) {
                    const count = parseInt(cart.textContent) + 1;
                    cart.textContent = count;
                    cart.style.animation = 'bounce 0.3s ease';
                    setTimeout(() => cart.style.animation = '', 300);
                }
                showNotification('Added to cart!');
            });
        }
    });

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

    document.querySelectorAll('.game-card, .offer-card, .category-card, .seller-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
});

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        padding: 16px 24px;
        background: linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%);
        color: white;
        border-radius: 10px;
        font-weight: 500;
        box-shadow: 0 10px 30px rgba(108, 92, 231, 0.4);
        z-index: 9999;
        animation: slideIn 0.4s ease;
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.4s ease';
        setTimeout(() => notification.remove(), 400);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    @keyframes bounce {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.3); }
    }
`;
document.head.appendChild(style);

// ---- Account gate, auth dialogs and login handling ----
(function () {
    var T = { bg: '#1e1e32', fg: '#ffffff', muted: '#9a9ab0', accent: '#6c5ce7', border: '#2d2d44', radius: '12px' };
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
            title: 'Sign in required',
            text: label ? 'Sign in to use "' + label + '".' : 'Sign in to use this feature.',
            link: { label: 'Create an account', href: P + 'register.html' },
            primary: { label: 'Sign In', onClick: function () { location.href = P + 'login.html'; } }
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
                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast('Enter a valid email address'); return; }
                    close();
                    toast('If that email has an account, a reset link will arrive within a few minutes');
                } }
            });
        },
        oauth: function (a) {
            var p = a.getAttribute('data-provider') || 'the provider';
            var d = dialog({ title: 'Connecting to ' + p + '…', text: 'Hold on, taking you to ' + p + ' to sign in.', cancel: 'Cancel' });
            setTimeout(function () {
                setText(d.box, '.site-dialog-title', 'Sign-in failed');
                setText(d.box, '.site-dialog-text', 'No GameZone account is linked to ' + p + '. Sign in with your email first, then link ' + p + ' in Account Settings.');
                var c = d.box.querySelector('.site-dialog-cancel'); if (c) c.textContent = 'Got it';
            }, 1400);
        },
        qrcode: function () {
            dialog({
                title: 'Scan to sign in',
                html: qr() + '<div style="text-align:center;color:' + T.muted + ';font-size:13px;margin-bottom:16px;line-height:1.6;">Scan this code with the GameZone mobile app<br>The code expires in 2 minutes. Reopen this window for a new one.</div>',
                cancel: 'Back'
            });
        },
        sms: function () {
            var sent = false;
            dialog({
                title: 'Sign in with a text code',
                input: { type: 'tel', placeholder: 'Phone number' },
                primary: { label: 'Send code', onClick: function (v, close, box) {
                    var input = box.querySelector('.site-dialog-input');
                    if (!sent) {
                        if (!/^\+?\d{7,15}$/.test(v)) { toast('Enter a valid phone number'); return; }
                        sent = true;
                        toast('Code sent to ' + maskPhone(v));
                        input.value = ''; input.type = 'text'; input.placeholder = '6-digit code';
                        box.querySelector('.site-dialog-ok').textContent = 'Sign In';
                        return;
                    }
                    if (!/^\d{6}$/.test(v)) { toast('Enter the 6-digit code'); return; }
                    toast('That code is incorrect or has expired');
                } }
            });
        },
        apikey: function () {
            dialog({
                title: 'Sign in with an API key',
                text: 'Enter a key you created in the console (it starts with sk-).',
                input: { placeholder: 'sk-…' },
                primary: { label: 'Sign In', onClick: function (v) {
                    toast(/^sk-[A-Za-z0-9_-]{8,}$/.test(v) ? 'This API key is invalid or has been disabled' : 'Enter a valid API key');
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
        var left = 5;
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = form.querySelector('button[type="submit"]');
            var label = btn ? btn.textContent : '';
            if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
            setTimeout(function () {
                if (btn) { btn.disabled = false; btn.textContent = label; }
                var msg = 'Incorrect username or password';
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
