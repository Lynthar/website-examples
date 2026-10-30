/**
 * AIForge - Main JavaScript
 * AI Model Aggregation Platform
 */

(function() {
    'use strict';

    document.addEventListener('DOMContentLoaded', function() {
        initCodeTabs();
        initCopyButton();
        initChatDemo();
        initModelCards();
        initMobileMenu();
        initSmoothScroll();
    });

    // Show toast notification
    function showToast(message, type) {
        var existing = document.querySelector('.toast');
        if (existing) existing.remove();

        var toast = document.createElement('div');
        toast.className = 'toast';
        if (type) toast.classList.add('toast-' + type);
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(function() {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease';
            setTimeout(function() { toast.remove(); }, 300);
        }, 2500);
    }

    // Code tabs switching
    function initCodeTabs() {
        var tabs = document.querySelectorAll('.code-tab');
        var blocks = document.querySelectorAll('.code-block');

        tabs.forEach(function(tab) {
            tab.addEventListener('click', function() {
                var lang = this.dataset.lang;

                // Update active tab
                tabs.forEach(function(t) { t.classList.remove('active'); });
                this.classList.add('active');

                // Show corresponding code block
                blocks.forEach(function(block) {
                    block.style.display = block.dataset.lang === lang ? 'block' : 'none';
                });
            });
        });
    }

    // Copy code button
    function initCopyButton() {
        var copyBtn = document.querySelector('.copy-btn');
        if (!copyBtn) return;

        copyBtn.addEventListener('click', function() {
            var activeBlock = document.querySelector('.code-block[style*="block"]') ||
                             document.querySelector('.code-block');
            if (!activeBlock) return;

            var code = activeBlock.textContent;

            if (navigator.clipboard) {
                navigator.clipboard.writeText(code).then(function() {
                    showToast('代码已复制到剪贴板');
                    copyBtn.textContent = '✓ 已复制';
                    setTimeout(function() {
                        copyBtn.textContent = '📋 复制代码';
                    }, 2000);
                }).catch(function() {
                    showToast('复制失败，请手动复制');
                });
            } else {
                // Fallback
                var textArea = document.createElement('textarea');
                textArea.value = code;
                textArea.style.position = 'fixed';
                textArea.style.opacity = '0';
                document.body.appendChild(textArea);
                textArea.select();
                try {
                    document.execCommand('copy');
                    showToast('代码已复制到剪贴板');
                } catch (e) {
                    showToast('复制失败');
                }
                document.body.removeChild(textArea);
            }
        });
    }

    // Chat demo interaction
    function initChatDemo() {
        var chatInput = document.querySelector('.chat-input input');
        var sendBtn = document.querySelector('.send-btn');
        var modelSelect = document.getElementById('modelSelect');

        if (sendBtn) {
            sendBtn.addEventListener('click', function() {
                var message = chatInput ? chatInput.value.trim() : '';
                if (message) {
                    showToast('请登录后使用对话功能');
                    chatInput.value = '';
                } else {
                    showToast('请登录后使用对话功能');
                }
            });
        }

        if (chatInput) {
            chatInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    sendBtn.click();
                }
            });
        }

        if (modelSelect) {
            modelSelect.addEventListener('change', function() {
                var modelName = this.options[this.selectedIndex].text;
                showToast('已切换到 ' + modelName);
            });
        }

        // Chat action buttons
        document.querySelectorAll('.chat-actions .icon-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var title = this.getAttribute('title');
                showToast(title + '功能需登录使用');
            });
        });
    }

    // Model cards click
    function initModelCards() {
        document.querySelectorAll('.model-card').forEach(function(card) {
            if (card.classList.contains('more-models')) return;

            card.addEventListener('click', function() {
                var modelName = this.querySelector('h3').textContent;
                showToast('查看 ' + modelName + ' 详情');
            });
        });

        // Download cards
        document.querySelectorAll('.download-card .btn-download').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                showToast('下载功能需要登录账号');
            });
        });

        document.querySelectorAll('.download-card .btn-secondary').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                var modelName = this.closest('.download-card').querySelector('h3').textContent;
                showToast('查看 ' + modelName + ' 详情');
            });
        });

        // Community cards
        document.querySelectorAll('.community-card').forEach(function(card) {
            card.addEventListener('click', function() {
                var title = this.querySelector('h3').textContent;
                showToast('阅读: ' + title);
            });
        });
    }

    // Mobile menu toggle
    function initMobileMenu() {
        var menuBtn = document.querySelector('.mobile-menu-btn');
        if (!menuBtn) return;

        var links = document.querySelector('.nav-links');
        menuBtn.addEventListener('click', function() {
            if (links) links.classList.toggle('open');
        });
    }

    // Smooth scroll for anchor links
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(function(link) {
            link.addEventListener('click', function(e) {
                var targetId = this.getAttribute('href').substring(1);
                var target = document.getElementById(targetId);

                if (target) {
                    e.preventDefault();
                    var offsetTop = target.getBoundingClientRect().top + window.pageYOffset - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // Navbar scroll effect
    var navbar = document.querySelector('.navbar');
    var lastScroll = 0;

    window.addEventListener('scroll', function() {
        var currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            navbar.style.background = 'rgba(15, 23, 42, 0.98)';
        } else {
            navbar.style.background = 'rgba(15, 23, 42, 0.9)';
        }

        lastScroll = currentScroll;
    });

    // Lazy load animation on scroll
    function initScrollAnimations() {
        var observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        var observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.model-card, .download-card, .community-card, .pricing-card, .feature-item').forEach(function(el) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            observer.observe(el);
        });
    }

    // Initialize animations after a short delay
    setTimeout(initScrollAnimations, 100);

    // Export for potential external use
    window.AIForge = {
        showToast: showToast
    };

})();

// ---- Account gate, auth dialogs and login handling ----
(function () {
    var T = { bg: '#1e293b', fg: '#f8fafc', muted: '#94a3b8', accent: '#6366f1', border: '#334155', radius: '16px' };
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
                var msg = '邮箱或密码错误';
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
