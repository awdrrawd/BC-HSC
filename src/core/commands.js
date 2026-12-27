import { CONFIG, MOD_VER, PREF_ID } from './config.js';
import { triggerClimaxEffect } from '../effects/climax.js';
import { ui } from '../expansion/i18n.js';
import { _panel, buildPanel, removePanel } from '../ui/panel.js';
import { triggerVoiceEffect } from '../util/util.js';
import { wake } from '../hypno/hypno.js';
import { warnOnce } from '../util/diag.js';

    // ════════════════════════════════════════
    //  /hsc 指令系統
    // ════════════════════════════════════════
    // timeoutMs: 若 > 0，訊息在 N 毫秒後自動淡出移除
    function printChat(text, timeoutMs = 0, actions = []) {
        try {
            const log = document.getElementById('TextAreaChatLog');
            if (!log) throw new Error('no log');
            const el = document.createElement('div');
            el.className = 'ChatMessage ChatMessageLocalMessage';
            // HSC 自己產生的訊息：標記後 handleChatNode 會略過，避免「輸出被當輸入再解析」
            //（HSC_Access 的 Name 等遠端可控文字若含 [Voice]，會被當成自身催眠觸發 → 授權繞過）。
            el.dataset.hscOwned = '1';
            Object.assign(el.style, {
                background:   'rgba(53,0,155,0.18)',
                borderLeft:   '3px solid rgb(162,71,255)',
                padding:      '4px 8px',
                margin:       '2px 0',
                color:        'rgb(162,71,255)',
                fontSize:     '0.92em',
                fontFamily:   'inherit',
                whiteSpace:   'pre-wrap',
                transition:   'opacity 0.5s ease',
            });
            const prefix = document.createElement('span');
            prefix.style.cssText = 'opacity:0.6;font-size:0.85em';
            prefix.textContent = '🌀 HSC';
            el.append(prefix, document.createTextNode('　' + String(text)));
            // 可直接在聊天室操作的按鈕；按過一次即移除
            const buttons = actions.map(({ label, onClick }) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = label;
                b.style.cssText = 'margin:4px 8px 0 0;padding:3px 14px;cursor:pointer;font:inherit;border:1px solid rgb(162,71,255);border-radius:6px';
                b.addEventListener('click', () => { buttons.forEach(x => x.remove()); onClick(); });
                return b;
            });
            if (buttons.length) el.append(document.createTextNode('\n'), ...buttons);
            log.appendChild(el);
            log.scrollTop = log.scrollHeight;
            if (timeoutMs > 0) {
                setTimeout(() => {
                    el.style.opacity = '0';
                    setTimeout(() => el.remove(), 500);
                }, timeoutMs);
            }
            return;
        } catch (err) { warnOnce('commands:printChat', err); }
        try {
            if (typeof ChatRoomMessage === 'function') {
                ChatRoomMessage({
                    Type:    'LocalMessage',
                    Sender:  Player.MemberNumber,
                    Content: `<font color="#ffb3d9">🌀 [HSC] ${String(text)
                        .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
                        .replaceAll('"', '&quot;').replaceAll("'", '&#39;')}</font>`,
                });
                return;
            }
        } catch (err) { warnOnce('commands:printChat#2', err); }
    }

    // 重要失敗通知：不在聊天室時先等聊天紀錄出現，訊息不自動消失；相同內容不重複排隊。
    const _pendingNotices = new Set();
    function notifyUser(text) {
        if (_pendingNotices.has(text)) return;
        _pendingNotices.add(text);
        const flush = () => {
            if (!document.getElementById('TextAreaChatLog')) { setTimeout(flush, 3000); return; }
            _pendingNotices.delete(text);
            printChat(text);
        };
        flush();
    }

    function handleHSCCommand(input) {
        const parts = input.trim().split(/\s+/);
        if (parts[0].toLowerCase() !== '/hsc') return false;

        const sub = (parts[1] ?? '').toLowerCase();

        if (!sub || sub === 'help') {
            printChat(ui('help', { v: MOD_VER }));
            return true;
        }

        if (sub === 'test') {
            const testText = parts.slice(2).join(' ') || '你的意識正在沉睡…放鬆，放鬆…';
            triggerVoiceEffect(testText, true);
            printChat(`🌀 [HSC] 觸發測試效果：「${testText}」`);
            return true;
        }

        if (sub === 'setting' || sub === 'settings') {
            try {
                if (typeof PreferenceSubscreenExtensionsOpen === 'function') {
                    PreferenceSubscreenExtensionsOpen(PREF_ID);
                } else {
                    printChat(ui('cantOpenSettings'));
                }
            } catch (e) {
                console.warn('🐈‍⬛ [HSC] 開啟設定頁失敗:', e);
                printChat('⚠️ ' + ui('errOpenSettings') + ': ' + e.message);
            }
            return true;
        }

        // 自助解除：強控中不應只能靠「他人說清醒詞」或計時器；本人隨時可用 /hsc wake 立即清醒。
        if (sub === 'wake') {
            wake();
            return true;
        }

        if (sub === 'climax') {
            triggerClimaxEffect(CONFIG.intensity);
            printChat('💥 [HSC] 高潮特效測試觸發');
            return true;
        }

        if (sub === 'show') {
            const chatContainer = document.getElementById('TextAreaChatLog') ||
                  document.querySelector('.ChatLog');
            if (!chatContainer) { printChat('⚠️ ' + ui('errChatBox')); return true; }
            // 已開啟則關閉並重建（避免殘留舊面板而無法操作）
            if (_panel) removePanel();
            buildPanel(chatContainer);
            return true;
        }



        printChat(ui('cmdUnknown', { sub }));
        return true;
    }

    // ════════════════════════════════════════
    //  聊天指令註冊：透過 BC 原生的 CommandCombine，與其他插件共存
    // ════════════════════════════════════════
    function tryRegisterCommand() {
        try {
            CommandCombine([{
                Tag: 'hsc',
                Description: '[HSC] 沉浸式催眠效果指令（/hsc help 查看說明）',
                Action: (text) => {
                    // CommandCombine 傳入的是去掉 /hsc 後的部分
                    handleHSCCommand('/hsc ' + (text ?? ''));
                },
            }]);
            return true;
        } catch (e) {
            console.warn('🐈‍⬛ [HSC] CommandCombine 註冊失敗:', e);
            return false;
        }
    }

    // 指令只需要註冊一次
    let _cmdRegistered = false;

    function registerCommandOnce() {
        if (_cmdRegistered) return;
        _cmdRegistered = true;
        tryRegisterCommand();
    }


export {
    printChat, notifyUser,
    handleHSCCommand,
    registerCommandOnce,
};
