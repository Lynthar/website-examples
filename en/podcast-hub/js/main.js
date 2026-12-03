/**
 * PodcastHub - Main JavaScript
 * Podcast Discovery Platform
 */

(function() {
    'use strict';

    // DOM Ready
    document.addEventListener('DOMContentLoaded', function() {
        initPlayButtons();
        initMiniPlayer();
        initSearch();
        initCategoryHover();
    });

    // Show notification toast
    function showNotification(message) {
        var existing = document.querySelector('.toast-notification');
        if (existing) existing.remove();

        var toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        toast.style.cssText = 'position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:12px 24px;border-radius:25px;font-size:14px;z-index:10000;animation:fadeInUp 0.3s ease;box-shadow:0 4px 12px rgba(0,0,0,0.15);';
        document.body.appendChild(toast);

        setTimeout(function() {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease';
            setTimeout(function() { toast.remove(); }, 300);
        }, 2500);
    }

    // Initialize play buttons
    function initPlayButtons() {
        document.querySelectorAll('.play-btn, .episode-play').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();

                var title = this.closest('[data-title]')?.dataset.title ||
                           this.closest('.episode-item')?.querySelector('.episode-title')?.textContent ||
                           'Podcast';

                updateMiniPlayer(title);
                showNotification('Now playing: ' + title);
            });
        });
    }

    // Mini player functionality
    function initMiniPlayer() {
        var miniPlayer = document.querySelector('.mini-player');
        if (!miniPlayer) return;

        var playPauseBtn = miniPlayer.querySelector('.mini-play-pause');
        var progressBar = miniPlayer.querySelector('.mini-progress-bar');
        var isPlaying = false;

        if (playPauseBtn) {
            playPauseBtn.addEventListener('click', function() {
                isPlaying = !isPlaying;
                this.textContent = isPlaying ? '⏸️' : '▶️';

                if (isPlaying) {
                    simulateProgress(progressBar);
                }
            });
        }

        // Skip buttons
        miniPlayer.querySelectorAll('.mini-skip').forEach(function(btn) {
            btn.addEventListener('click', function() {
                showNotification(this.textContent.includes('⏪') ? 'Rewound 15 seconds' : 'Skipped ahead 30 seconds');
            });
        });
    }

    // Simulate progress bar
    function simulateProgress(progressBar) {
        if (!progressBar) return;

        var fill = progressBar.querySelector('.mini-progress-fill');
        if (!fill) return;

        var width = parseInt(fill.style.width) || 35;

        var interval = setInterval(function() {
            width += 0.1;
            if (width >= 100) {
                width = 0;
            }
            fill.style.width = width + '%';
        }, 500);

        // Store interval for potential cleanup
        progressBar.dataset.interval = interval;
    }

    // Update mini player with current track
    function updateMiniPlayer(title) {
        var miniTitle = document.querySelector('.mini-info .mini-title');
        var miniPlay = document.querySelector('.mini-play-pause');

        if (miniTitle) {
            miniTitle.textContent = title;
        }
        if (miniPlay) {
            miniPlay.textContent = '⏸️';
        }
    }

    // Search functionality
    function initSearch() {
        var searchInput = document.querySelector('.search-box input');
        if (!searchInput) return;

        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (this.value.trim()) {
                    showNotification('No podcasts found for "' + this.value.trim() + '"');
                }
            }
        });
    }

    // Category card hover effects
    function initCategoryHover() {
        document.querySelectorAll('.category-card').forEach(function(card) {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-5px)';
            });
            card.addEventListener('mouseleave', function() {
                this.style.transform = '';
            });
        });
    }

    // Lazy load images (placeholder for future implementation)
    function initLazyLoad() {
        if ('IntersectionObserver' in window) {
            var imageObserver = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                        var img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.classList.add('loaded');
                            imageObserver.unobserve(img);
                        }
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(function(img) {
                imageObserver.observe(img);
            });
        }
    }

    // Export for potential external use
    window.PodcastHub = {
        showNotification: showNotification
    };

})();

// Add CSS animation
(function() {
    var style = document.createElement('style');
    style.textContent = '@keyframes fadeInUp{from{opacity:0;transform:translate(-50%,20px)}to{opacity:1;transform:translate(-50%,0)}}';
    document.head.appendChild(style);
})();

// ---- Account gate, auth dialogs and login handling ----
(function () {
    var T = { bg: '#ffffff', fg: '#1a1a2e', muted: '#666666', accent: '#ff6b35', border: '#eeeeee', radius: '12px' };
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
            title: 'Please log in',
            text: label ? 'Log in to open "' + label + '".' : 'Log in to use this feature.',
            link: { label: 'Create an account', href: P + 'register.html' },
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
                text: 'Enter the email you signed up with and we will send you a link to reset your password.',
                input: { type: 'email', placeholder: 'Email address' },
                primary: { label: 'Send reset link', onClick: function (v, close) {
                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast('Please enter a valid email address'); return; }
                    close();
                    toast('If that email is registered, a reset link will arrive within a few minutes. Check your inbox.');
                } }
            });
        },
        oauth: function (a) {
            var p = a.getAttribute('data-provider') || 'your provider';
            var d = dialog({ title: 'Connecting to ' + p + '…', text: 'Hold on while we take you to ' + p + ' to sign in.', cancel: 'Cancel' });
            setTimeout(function () {
                setText(d.box, '.site-dialog-title', 'Unable to complete sign-in');
                setText(d.box, '.site-dialog-text', 'No account is linked to ' + p + ' yet. Log in with your email first, then connect ' + p + ' in Account Settings.');
                var c = d.box.querySelector('.site-dialog-cancel'); if (c) c.textContent = 'Got it';
            }, 1400);
        },
        qrcode: function () {
            dialog({
                title: 'Log in with a QR code',
                html: qr() + '<div style="text-align:center;color:' + T.muted + ';font-size:13px;margin-bottom:16px;line-height:1.6;">Scan this code with the PodcastHub app on your phone.<br>It expires in 2 minutes. Reopen this window to get a new one.</div>',
                cancel: 'Back'
            });
        },
        sms: function () {
            var sent = false;
            dialog({
                title: 'Log in with an SMS code',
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
                    toast('That code is incorrect or has expired');
                } }
            });
        },
        apikey: function () {
            dialog({
                title: 'Log in with an API key',
                text: 'Enter a key you created in the console. Keys start with sk-.',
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
                var msg = 'Incorrect email, phone number or password';
                if (left) {
                    left--;
                    if (left > 0) msg += '. Attempts left: ' + left;
                    else { msg = 'Too many failed attempts. This account is locked for 15 minutes.'; if (btn) btn.disabled = true; }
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
