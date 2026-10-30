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
                           '播客节目';

                updateMiniPlayer(title);
                showNotification('正在播放: ' + title);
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
                showNotification(this.textContent.includes('⏪') ? '后退15秒' : '前进30秒');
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
                    showNotification('未找到与「' + this.value.trim() + '」相关的播客');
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
        h += '<button type="button" class="site-dialog-cancel" style="background:transparent;border:1px solid ' + T.border + ';color:' + T.fg + ';padding:9px 16px;border-radius:6px;cursor:pointer;font-size:14px;">' + esc(o.cancel || '取消') + '</button>';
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
        label = (label || '').replace(/[^一-龥A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 14);
        dialog({
            title: '请先登录',
            text: label ? '登录后即可使用「' + label + '」。' : '登录后即可使用此功能。',
            link: { label: '注册账号', href: P + 'register.html' },
            primary: { label: '登录', onClick: function () { location.href = P + 'login.html'; } }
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
        btn.textContent = n + 's 后重新获取';
        var id = setInterval(function () {
            n--;
            if (n <= 0) { clearInterval(id); btn.disabled = false; btn.textContent = label || t; }
            else btn.textContent = n + 's 后重新获取';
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

    function maskPhone(v) { return v.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'); }

    var actions = {
        forgot: function () {
            dialog({
                title: '重置密码',
                text: '输入注册时使用的邮箱，我们会把重置链接发送给您。',
                input: { type: 'email', placeholder: '邮箱地址' },
                primary: { label: '发送重置邮件', onClick: function (v, close) {
                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast('请输入有效的邮箱地址'); return; }
                    close();
                    toast('如果该邮箱已注册，重置邮件将在几分钟内送达，请注意查收');
                } }
            });
        },
        oauth: function (a) {
            var p = a.getAttribute('data-provider') || '第三方账号';
            var d = dialog({ title: '正在连接 ' + p + '…', text: '请稍候，正在跳转到 ' + p + ' 授权页面。', cancel: '取消' });
            setTimeout(function () {
                setText(d.box, '.site-dialog-title', '无法完成授权');
                setText(d.box, '.site-dialog-text', '未检测到与 ' + p + ' 关联的账户。请先使用邮箱登录，再到「账户设置」中绑定 ' + p + '。');
                var c = d.box.querySelector('.site-dialog-cancel'); if (c) c.textContent = '知道了';
            }, 1400);
        },
        wechat: function () {
            dialog({
                title: '微信扫码登录',
                html: qr() + '<div style="text-align:center;color:' + T.muted + ';font-size:13px;margin-bottom:16px;line-height:1.6;">请使用微信「扫一扫」<br>二维码 2 分钟内有效，过期请重新打开</div>',
                cancel: '返回'
            });
        },
        sms: function () {
            var sent = false;
            dialog({
                title: '手机验证码登录',
                input: { type: 'tel', placeholder: '手机号' },
                primary: { label: '获取验证码', onClick: function (v, close, box) {
                    var input = box.querySelector('.site-dialog-input');
                    if (!sent) {
                        if (!/^1\d{10}$/.test(v)) { toast('请输入正确的手机号'); return; }
                        sent = true;
                        toast('验证码已发送至 ' + maskPhone(v));
                        input.value = ''; input.type = 'text'; input.placeholder = '6 位验证码';
                        box.querySelector('.site-dialog-ok').textContent = '登录';
                        return;
                    }
                    if (!/^\d{6}$/.test(v)) { toast('请输入 6 位验证码'); return; }
                    toast('验证码错误或已过期');
                } }
            });
        },
        apikey: function () {
            dialog({
                title: '使用 API Key 登录',
                text: '输入在控制台创建的密钥（以 sk- 开头）。',
                input: { placeholder: 'sk-…' },
                primary: { label: '登录', onClick: function (v) {
                    toast(/^sk-[A-Za-z0-9_-]{8,}$/.test(v) ? 'API Key 无效或已被禁用' : '请输入有效的 API Key');
                } }
            });
        },
        search: function () {
            dialog({
                title: '搜索',
                input: { placeholder: '歌曲、艺人、专辑或播客' },
                primary: { label: '搜索', onClick: function (v, close) {
                    if (!v) return;
                    close();
                    toast('未找到与「' + v + '」相关的内容');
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
            if (btn) { btn.disabled = true; btn.textContent = '登录中…'; }
            setTimeout(function () {
                if (btn) { btn.disabled = false; btn.textContent = label; }
                var msg = '账号或密码错误';
                if (left) {
                    left--;
                    if (left > 0) msg += '，还可尝试 ' + left + ' 次';
                    else { msg = '错误次数过多，该账号已临时锁定，请 15 分钟后再试'; if (btn) btn.disabled = true; }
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
