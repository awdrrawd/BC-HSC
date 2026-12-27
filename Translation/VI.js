// ════════════════════════════════════════
//  Liko - HSC 字庫 — VI（Tiếng Việt）
//  一國一檔，含 UI(i18n) 與聊天(L10N) 兩套；可用 Translation/index.html 編輯後匯出。
//  載入後註冊到共用引擎：__Sys_i18n__（UI）與 __Sys_L10N__（聊天在地化）。
//  佔位符：UI 用 {name}；L10N 用 {0}（觸發者名稱）。
// ════════════════════════════════════════
(function () {
    var L = (typeof window !== 'undefined') ? window.Liko : (globalThis.Liko);
    if (!L) { console.error('[Liko HSC VI] Liko 尚未載入'); return; }
    var UI = {
    "loaded": {
        "VI": "Đã tải HSC v{v}\n/hsc help | /hsc setting | /hsc show bảng\nHãy kiểm tra trang cài đặt ở lần dùng đầu tiên hoặc sau khi cập nhật!"
    },
    "help": {
        "VI": "🌀 Lệnh HSC v{v}:\n  /hsc setting       — Mở cài đặt\n  /hsc show          — Hiện bảng điều khiển\n  /hsc test [văn bản] — Kích hoạt hiệu ứng ngay\n  /hsc climax        — Thử hiệu ứng cao trào\n  /hsc wake          — Tỉnh lại ngay"
    },
    "cmdUnknown": {
        "VI": "⚠️ [HSC] Không rõ lệnh “{sub}”, hãy nhập /hsc help"
    },
    "cantOpenSettings": {
        "VI": "⚠️ Không thể mở cài đặt (tùy chọn chưa sẵn sàng)"
    },
    "exportDone": {
        "VI": "📤 Đã xuất cài đặt HSC (HSC-settings.json)"
    },
    "importDone": {
        "VI": "📥 Đã nhập cài đặt HSC"
    },
    "xferExportTitle": {
        "VI": "Xuất cài đặt"
    },
    "xferImportTitle": {
        "VI": "Nhập cài đặt"
    },
    "xferImportRemoteTitle": {
        "VI": "Nhập cài đặt cho {name}"
    },
    "exportJson": {
        "VI": "Xuất ra JSON"
    },
    "importBtn": {
        "VI": "Nhập"
    },
    "noPermission": {
        "VI": "Bạn không có quyền"
    },
    "secAbsent": {
        "VI": "Không có trong tệp"
    },
    "secNoEdit": {
        "VI": "Bạn không có quyền sửa văn bản"
    },
    "secPartialEdit": {
        "VI": "Chỉ nhập những văn bản bạn được phép sửa"
    },
    "secOwnerOnly": {
        "VI": "Công tắc và danh sách quyền chỉ chủ nhân mới đổi được"
    },
    "exportSoundNote": {
        "VI": "Âm thanh tải lên từ máy không được xuất"
    },
    "resultTitle": {
        "VI": "Kết quả nhập"
    },
    "resOk": {
        "VI": "✅ Thành công"
    },
    "resSkipped": {
        "VI": "➖ Không chọn, đã bỏ qua"
    },
    "resAbsent": {
        "VI": "➖ Không có trong tệp"
    },
    "resDenied": {
        "VI": "⛔ Không có quyền"
    },
    "resPartial": {
        "VI": "⚠️ Thành công một phần"
    },
    "resFailed": {
        "VI": "❌ Thất bại"
    },
    "resDeniedList": {
        "VI": "Không có quyền: {list}"
    },
    "resAdjusted": {
        "VI": "Đã sửa hoặc bỏ qua {n} giá trị không hợp lệ"
    },
    "resBadSound": {
        "VI": "Không nhập {n} URL âm thanh sai định dạng"
    },
    "resPendingSound": {
        "VI": "{n} URL âm thanh cần được cho phép trong cài đặt âm thanh mới phát (có nút cho phép tất cả)"
    },
    "resNone": {
        "VI": "Không có mục nào được nhập"
    },
    "sndTrustConfirm": {
        "VI": "Cho phép URL âm thanh này?\nTrang: {host}\n{url}\n\nKhi phát, trang này sẽ thấy địa chỉ IP của bạn. Chỉ cho phép nguồn tin cậy."
    },
    "sndTrustHint": {
        "VI": "⚠️ Có URL âm thanh do người khác đặt chưa được phép (chưa phát)"
    },
    "panel_pinkFlash": {
        "VI": "Quầng hồng"
    },
    "panel_spiral": {
        "VI": "Xoáy thôi miên"
    },
    "panel_waves": {
        "VI": "Sóng đồng tâm"
    },
    "panel_distort": {
        "VI": "Méo hình"
    },
    "panel_vignette": {
        "VI": "Tối viền"
    },
    "panel_danmaku": {
        "VI": "Chữ bay"
    },
    "panel_steam": {
        "VI": "Hơi thở"
    },
    "panel_expression": {
        "VI": "Biểu cảm"
    },
    "panel_climax": {
        "VI": "Hiệu ứng cực khoái"
    },
    "panel_sound": {
        "VI": "Tiếng thở"
    },
    "panel_dualSound": {
        "VI": "Âm kép"
    },
    "panel_headshot": {
        "VI": "Chân dung"
    },
    "panel_openSettings": {
        "VI": "Mở cài đặt"
    },
    "panel_allOn": {
        "VI": "Bật hết"
    },
    "panel_allOff": {
        "VI": "Tắt hết"
    },
    "panel_intensity": {
        "VI": "Cường độ"
    },
    "panel_testPh": {
        "VI": "Chữ thử…"
    },
    "panel_test": {
        "VI": "▶ Thử"
    },
    "panel_daily": {
        "VI": "🌀 Hằng ngày"
    },
    "panel_hypno": {
        "VI": "💫 Thôi miên"
    },
    "errOpenSettings": {
        "VI": "Không mở được cài đặt"
    },
    "errChatBox": {
        "VI": "Không tìm thấy khung chat"
    },
    "errSoundLoad": {
        "VI": "🔇 Không tải được âm thanh HSC, tạm tắt tiếng"
    },
    "errSoundStore": {
        "VI": "⚠️ HSC không lưu được âm thanh (bộ nhớ đầy hoặc không dùng được)"
    },
    "sndCheckFail": {
        "VI": "⚠️ Không thể phát âm thanh ({reason}): {url}"
    },
    "sndReasonType": {
        "VI": "định dạng âm thanh không được hỗ trợ"
    },
    "sndReasonMismatch": {
        "VI": "phần mở rộng không khớp với nội dung"
    },
    "sndReasonSize": {
        "VI": "lớn hơn 5 MB"
    },
    "sndReasonNetwork": {
        "VI": "tải xuống thất bại; hãy kiểm tra URL và xem trang web có cho phép truy cập chéo nguồn không"
    },
    "sndImportWarn": {
        "VI": "⚠️ Cảnh báo bảo mật\nURL âm thanh được nhập có thể đến từ người khác. Khi phát, trang web có thể thấy IP của bạn.\nSau khi nhập, hãy kiểm tra URL trong mục “Âm thanh” và tự cho phép.\nNhập âm thanh?"
    },
    "sndRemoteWarn": {
        "VI": "⚠️ Âm thanh chỉ được áp dụng khi người kia đồng ý.\nCác mục đã chọn khác được áp dụng ngay; bạn không cần chờ."
    },
    "agree": {
        "VI": "Đồng ý"
    },
    "decline": {
        "VI": "Từ chối"
    },
    "sndOffer": {
        "VI": "{who} muốn cài đặt âm thanh cho bạn:\n{list}\nCác trang web này có thể thấy IP của bạn khi phát.\nSau khi đồng ý, hãy kiểm tra URL trong mục “Âm thanh” và tự cho phép; URL chưa được cho phép sẽ không phát."
    },
    "sndOfferDone": {
        "VI": "✅ Đã áp dụng cài đặt âm thanh của {who}"
    },
    "sndOfferDenied": {
        "VI": "Đã từ chối cài đặt âm thanh của {who}; âm thanh của bạn không thay đổi"
    },
    "sndOfferGone": {
        "VI": "Yêu cầu âm thanh này đã hết hạn hoặc không thể áp dụng"
    },
    "resAwait": {
        "VI": "Đang chờ đồng ý"
    },
    "errSoundRead": {
        "VI": "⚠️ HSC không đọc được tệp âm thanh"
    },
    "errSoundDelete": {
        "VI": "⚠️ HSC không xóa được âm thanh"
    },
    "errSoundLib": {
        "VI": "⚠️ Không đọc được âm thanh cục bộ"
    },
    "errBackupWrite": {
        "VI": "⚠️ HSC không ghi được bản sao lưu cục bộ (bộ nhớ trình duyệt đầy hoặc bị tắt)"
    },
    "errSoundSave": {
        "VI": "⚠️ HSC không lưu được cài đặt âm thanh (bộ nhớ trình duyệt đầy hoặc bị tắt)"
    },
    "errLoadBlocked": {
        "VI": "⚠️ HSC không đọc được cài đặt nên đã tạm dừng lưu để bảo vệ dữ liệu. Hãy nhập tệp cài đặt, hoặc đặt lại nếu chấp nhận mất dữ liệu cũ."
    },
    "errLoadCorrupt": {
        "VI": "⚠️ Một bản cài đặt HSC bị hỏng, đã tải bản còn lại. Bản gốc được giữ trong localStorage (HSC_settings_corrupt_…)."
    },
    "errExport": {
        "VI": "⚠️ Xuất cài đặt HSC thất bại: {msg}"
    },
    "errImport": {
        "VI": "⚠️ Nhập cài đặt HSC thất bại: {msg}"
    },
    "errImportRead": {
        "VI": "⚠️ HSC không đọc được tệp nhập"
    },
    "sndTrustAll": {
        "VI": "⚠️ Cho phép tất cả ({n})"
    },
    "sndTrustAllConfirm": {
        "VI": "Cho phép {n} URL âm thanh sau?\n\n{list}\n\nCác trang này sẽ thấy IP của bạn khi phát. Chỉ cho phép nguồn tin cậy."
    },
    "editedYourText": {
        "VI": "📝 {who} đã sửa lời thôi miên HSC của bạn"
    },
    "accessedYourText": {
        "VI": "👁 {who} đang xem lời HSC của bạn"
    },
    "tab_basic": {
        "VI": "Cơ bản"
    },
    "tab_effects": {
        "VI": "Hiệu ứng"
    },
    "tab_texts": {
        "VI": "Văn bản"
    },
    "tab_expr": {
        "VI": "Biểu cảm"
    },
    "tab_sounds": {
        "VI": "Âm thanh"
    },
    "tab_about": {
        "VI": "Giới thiệu"
    },
    "exit": {
        "VI": "Thoát"
    },
    "info": {
        "VI": "── Thông tin ──"
    },
    "cancel": {
        "VI": "Hủy"
    },
    "confirm": {
        "VI": "Xác nhận"
    },
    "save": {
        "VI": "💾 Lưu"
    },
    "delete": {
        "VI": "🗑 Xóa"
    },
    "upload": {
        "VI": "Tải lên"
    },
    "clear": {
        "VI": "Xóa"
    },
    "other": {
        "VI": "Khác"
    },
    "restoreDefault": {
        "VI": "Đặt lại"
    },
    "export": {
        "VI": "Xuất"
    },
    "import": {
        "VI": "Nhập"
    },
    "enabledOn": {
        "VI": "Đã bật HSC"
    },
    "enabledOff": {
        "VI": "Đã tắt HSC"
    },
    "enabledDesc": {
        "VI": "Khi bật, tiện ích thêm các hiệu ứng nhập vai mạnh; một số có thể gây khó chịu (chớp sáng, màn hình vỡ, rung lắc). Hãy cân nhắc trước khi dùng."
    },
    "intensity": {
        "VI": "Cường độ"
    },
    "depthMax": {
        "VI": "Độ sâu"
    },
    "depthNone": {
        "VI": "Tắt"
    },
    "depthLight": {
        "VI": "Nhẹ"
    },
    "depthMed": {
        "VI": "Vừa"
    },
    "depthHeavy": {
        "VI": "Mạnh"
    },
    "interval": {
        "VI": "Chu kỳ"
    },
    "minutes": {
        "VI": "phút (1~99)"
    },
    "depthEffects": {
        "VI": "── Hiệu ứng chiều sâu ──"
    },
    "triggerTarget": {
        "VI": "Người kích hoạt"
    },
    "anyone": {
        "VI": "Bất kỳ ai"
    },
    "whitelistOnly": {
        "VI": "Danh sách trắng"
    },
    "whitelist": {
        "VI": "Danh sách trắng"
    },
    "allowOthersOn": {
        "VI": "Cho người khác sửa lời của tôi: BẬT"
    },
    "allowOthersOff": {
        "VI": "Cho người khác sửa lời của tôi: TẮT"
    },
    "climaxMode": {
        "VI": "Chế độ cao trào"
    },
    "climaxOnOrgasm": {
        "VI": "Khi cực khoái"
    },
    "climaxAlways": {
        "VI": "Mỗi lần"
    },
    "sec_hypnoText": {
        "VI": "Lời thôi miên"
    },
    "sec_statusMsg": {
        "VI": "Thông báo trạng thái"
    },
    "sec_triggerWords": {
        "VI": "Từ kích hoạt"
    },
    "expr_edit": {
        "VI": "🎭 Sửa biểu cảm"
    },
    "expr_item": {
        "VI": "Khuôn mặt {n}"
    },
    "expr_add": {
        "VI": "＋ Thêm từ trình chỉnh sửa"
    },
    "expr_hint": {
        "VI": "Chỉnh biểu cảm bên phải, rồi nhấn Lưu ở một dòng hoặc nhấn Thêm"
    },
    "eyebrows": {
        "VI": "Lông mày"
    },
    "eyes": {
        "VI": "Mắt"
    },
    "mouth": {
        "VI": "Miệng"
    },
    "blush": {
        "VI": "Má hồng"
    },
    "exprNone": {
        "VI": "— Không có —"
    },
    "previewLoading": {
        "VI": "Đang tải xem trước…"
    },
    "confirmReplace": {
        "VI": "Thay “{name}” bằng nội dung đang chỉnh?"
    },
    "confirmDelete": {
        "VI": "Xóa “{name}”?"
    },
    "confirmReset": {
        "VI": "Xóa mọi khuôn mặt tùy chỉnh và khôi phục 4 mẫu có sẵn?"
    },
    "snd_lib": {
        "VI": "🔊 Thư viện âm thanh"
    },
    "snd_preset": {
        "VI": "Có sẵn"
    },
    "snd_local": {
        "VI": "Cục bộ"
    },
    "snd_assignTo": {
        "VI": "Gán cho “{label}”: nhấp một âm thanh phía trên"
    },
    "snd_pickHint": {
        "VI": "Nhấp “Khác” trong ô để gán vào đây; nhấp trực tiếp để nghe thử."
    },
    "about_author": {
        "VI": "Tác giả: Likolisu"
    },
    "about_dev": {
        "VI": "Dự án sở thích cá nhân; có thể còn lỗi — vui lòng báo trên GitHub."
    },
    "about_report": {
        "VI": "🐛 Báo lỗi trên GitHub"
    },
    "about_assets": {
        "VI": "── Mọi tài nguyên đều miễn phí ──"
    },
    "intensityD": {
        "VI": "Độ mạnh tổng thể (0,1~3,0); đồng thời đặt độ sâu nền (≈1 nhẹ/2 vừa/3 mạnh, không vượt giới hạn Độ sâu). Kéo thanh trượt."
    },
    "depthMaxD": {
        "VI": "Mức thôi miên nền tối đa (tách biệt với VOICE). “Tắt” sẽ ngừng vòng lặp."
    },
    "intervalD": {
        "VI": "Khoảng cách giữa các lần thôi miên nền (1~99 phút). Không lặp khi Độ sâu đang tắt."
    },
    "depthRowLight": {
        "VI": "Nhẹ"
    },
    "depthRowMed": {
        "VI": "Vừa"
    },
    "depthRowHeavy": {
        "VI": "Mạnh"
    },
    "fx_smoke": {
        "VI": "Khói"
    },
    "fx_smokeD": {
        "VI": "Thỉnh thoảng phủ sương hồng"
    },
    "fx_pant": {
        "VI": "Thở dốc"
    },
    "fx_pantD": {
        "VI": "Hơi thở mờ theo nhịp"
    },
    "fx_danmaku": {
        "VI": "Danmaku"
    },
    "fx_danmakuD": {
        "VI": "Dòng chat biến thành danmaku thôi miên"
    },
    "fx_ghost": {
        "VI": "Bóng ma"
    },
    "fx_ghostD": {
        "VI": "Bóng người thì thầm phía sau, chữ hiện bên tai"
    },
    "fx_figblur": {
        "VI": "Làm mờ nhân vật"
    },
    "fx_figblurD": {
        "VI": "Màn hình mờ đi nhưng bóng người vẫn rõ"
    },
    "fx_sfx": {
        "VI": "Hiệu ứng âm thanh"
    },
    "fx_sfxD": {
        "VI": "Phát âm thanh chiều sâu"
    },
    "fx_chatblur": {
        "VI": "Làm mờ chat"
    },
    "fx_chatblurD": {
        "VI": "Làm mờ nhật ký chat bên phải"
    },
    "fx_fade": {
        "VI": "Tin nhắn hiện dần"
    },
    "fx_fadeD": {
        "VI": "Tin nhắn mới từ từ hiện ra"
    },
    "triggerTargetD": {
        "VI": "Ai có thể thôi miên bạn bằng từ kích hoạt. “Danh sách trắng” = chỉ người trong danh sách."
    },
    "allowEdit": {
        "VI": "Cho phép sửa lời"
    },
    "allowEditD": {
        "VI": "Ai có thể thêm/xóa lời thôi miên trên hồ sơ của bạn. “Chỉ tôi” = riêng bạn; “Danh sách trắng” = người được liệt kê (gồm cả bạn)."
    },
    "editOff": {
        "VI": "Chỉ tôi"
    },
    "editAny": {
        "VI": "Bất kỳ ai"
    },
    "editWhitelist": {
        "VI": "Danh sách trắng"
    },
    "editPermTitle": {
        "VI": "Ai được sửa"
    },
    "editPermTitleD": {
        "VI": "Ai có thể thêm/xóa từng loại nội dung trên hồ sơ. “Chỉ tôi”, “Danh sách trắng” hoặc “Bất kỳ ai”. Tất cả dùng chung danh sách bên dưới."
    },
    "on": {
        "VI": "Bật"
    },
    "off": {
        "VI": "Tắt"
    },
    "seeOthersPant": {
        "VI": "Xem người khác thở dốc"
    },
    "seeOthersPantD": {
        "VI": "Hiện hơi thở của người khác trong phòng khi họ bị thôi miên và phát trạng thái đó. Mặc định tắt."
    },
    "seeOthersHypnoLabel": {
        "VI": "Tiến độ thôi miên"
    },
    "seeOthersHypnoD": {
        "VI": "Hiện quả cầu tiến độ trên đầu người dùng HSC khác trong phòng từ giá trị họ phát. Mặc định bật."
    },
    "seeOthersTalisLabel": {
        "VI": "Bùa thôi miên"
    },
    "seeOthersTalisD": {
        "VI": "Hiện bùa trên đầu người đang bị khống chế sâu. Mặc định bật."
    },
    "hscOrbTip": {
        "VI": "Tiến độ thôi miên HSC: {n}%"
    },
    "hscOrbTipTime": {
        "VI": "HSC tỉnh sau {t}"
    },
    "hscOrbTipInf": {
        "VI": "Đang bị thôi miên HSC (không tự tỉnh)"
    },
    "hypnoClimaxLabel": {
        "VI": "Cao trào thôi miên"
    },
    "tab_voice": {
        "VI": "Thôi miên bằng giọng"
    },
    "tab_daily": {
        "VI": "Can thiệp định kỳ"
    },
    "tab_state": {
        "VI": "Trạng thái thôi miên"
    },
    "sec_effects": {
        "VI": "Cài đặt hiệu ứng"
    },
    "voiceEnabledLabel": {
        "VI": "Thôi miên bằng giọng"
    },
    "voiceEnabledD": {
        "VI": "Sửa lời, từ kích hoạt và hiệu ứng qua “Hear my voice” của BCX hoặc cài đặt HSC. Xem thẻ Thôi miên bằng giọng."
    },
    "dailyEnabledLabel": {
        "VI": "Can thiệp định kỳ"
    },
    "dailyEnabledD": {
        "VI": "Thôi miên tự kích hoạt định kỳ, không cần từ khóa. Xem thẻ Can thiệp định kỳ."
    },
    "stateEnabledLabel": {
        "VI": "Trạng thái thôi miên"
    },
    "stateEnabledD": {
        "VI": "Hiệu ứng biến đổi trạng thái của HSC, kích hoạt khi thôi miên đạt 100%. Xem thẻ Trạng thái thôi miên."
    },
    "arousalVoiceLabel": {
        "VI": "Hưng phấn – Giọng"
    },
    "arousalVoiceD": {
        "VI": "Hưng phấn cộng mỗi lần thôi miên bằng giọng (0–20; 0 = tắt)."
    },
    "arousalDailyLabel": {
        "VI": "Hưng phấn – Định kỳ"
    },
    "arousalDailyD": {
        "VI": "Hưng phấn cộng mỗi lần can thiệp định kỳ (0–20; 0 = tắt)."
    },
    "hypnoVoiceLabel2": {
        "VI": "Thôi miên – Giọng"
    },
    "hypnoVoiceD2": {
        "VI": "Giá trị cộng mỗi lần thôi miên bằng giọng (0–20). Không tác dụng nếu Trạng thái thôi miên tắt."
    },
    "hypnoDailyLabel": {
        "VI": "Thôi miên – Định kỳ"
    },
    "hypnoDailyD": {
        "VI": "Giá trị cộng mỗi lần can thiệp định kỳ (0–20). Không tác dụng nếu Trạng thái thôi miên tắt."
    },
    "seeOthersEffect": {
        "VI": "Xem hiệu ứng của người khác"
    },
    "autoWakeLabel": {
        "VI": "Tự tỉnh"
    },
    "autoWakeD": {
        "VI": "Bật: vào trạng thái thôi miên sẽ đếm ngược (15–99 phút), về 0 thì tự tỉnh. Tắt: chỉ từ đánh thức mới giải thoát (hiện ∞ trên đầu)."
    },
    "hypnoExtendLabel": {
        "VI": "Kéo dài thôi miên"
    },
    "hypnoExtendD": {
        "VI": "Mỗi lần kích hoạt bằng giọng/môi trường khi đang bị thôi miên sẽ kéo dài giờ tỉnh (10–990 giây, bước 10 giây; có thể vượt thời gian gốc)."
    },
    "minUnit": {
        "VI": "phút"
    },
    "secUnit": {
        "VI": "giây"
    },
    "showProfileBtnLabel": {
        "VI": "Sửa lời của người khác"
    },
    "showProfileBtnD": {
        "VI": "Bật/tắt nút sửa lời HSC trên hồ sơ của người khác."
    },
    "hypnoAnimLabel": {
        "VI": "Hoạt ảnh thôi miên"
    },
    "hypnoAnimD": {
        "VI": "Bật hoạt ảnh bùa thôi miên (đang phát triển)."
    },
    "hypnoStyleLabel": {
        "VI": "Kiểu bùa"
    },
    "hypnoStyleD": {
        "VI": "Hoa văn bùa dùng trong hoạt ảnh (12 kiểu); rê chuột để xem trước."
    },
    "hypnoStyleName": {
        "VI": "Kiểu {n}"
    },
    "fx_headTalisman": {
        "VI": "Bùa trên trán"
    },
    "fx_headTalismanD": {
        "VI": "Khi bị khống chế sâu, bùa nằm trên trán và rung lên (tùy chọn độc lập, không cần hoạt ảnh)."
    },
    "fx_faceCensor": {
        "VI": "Chặn nhận diện khuôn mặt"
    },
    "fx_faceCensorD": {
        "VI": "Khi bị khống chế sâu, bạn không thể nhìn rõ mặt người khác; nét nguệch ngoạc uốn động che phủ họ."
    },
    "fx_nameCensor": {
        "VI": "Chặn nhận diện tên"
    },
    "nameCensorPlayer": {
        "VI": "Chỉ nhân vật"
    },
    "nameCensorNetwork": {
        "VI": "Gồm cả quan hệ"
    },
    "fx_nameCensorD": {
        "VI": "Khi bị khống chế sâu, bạn không đọc được tên/ID người khác (nhãn phòng và hồ sơ bị che)."
    },
    "censorStyleLabel": {
        "VI": "Kiểu nét che"
    },
    "censorStyleD": {
        "VI": "Chọn một trong hai kiểu nét che mặt."
    },
    "censorOff": {
        "VI": "Tắt"
    },
    "censorStyleCircle": {
        "VI": "Vòng tròn"
    },
    "censorStyleLine": {
        "VI": "Đường nét"
    },
    "fx_crowd": {
        "VI": "Hiện đám đông"
    },
    "fx_crowdD": {
        "VI": "Khi bị khống chế sâu, một hàng người quan sát dần hiện phía dưới, gợi cảm giác bị vây quanh và theo dõi."
    },
    "resetAll": {
        "VI": "Khôi phục mặc định"
    },
    "resetAllD": {
        "VI": "Đặt lại toàn bộ cài đặt HSC."
    },
    "confirmResetAll": {
        "VI": "Đặt lại mọi cài đặt HSC? Không thể hoàn tác."
    },
    "hypnoLabel": {
        "VI": "Mức thôi miên"
    },
    "hypnoD": {
        "VI": "Giá trị tích lũy khi bị thôi miên (0–100; giảm 1 mỗi 12 giây). 100% bước vào khống chế sâu; dưới 15% được giải thoát."
    },
    "hypnoVoiceLabel": {
        "VI": "Giá trị thôi miên bằng giọng"
    },
    "hypnoVoiceD": {
        "VI": "Cộng mỗi lần thôi miên bằng giọng (0–20; 0 = tắt)."
    },
    "hypnoDepthLabel": {
        "VI": "Giá trị thôi miên chiều sâu"
    },
    "hypnoDepthD": {
        "VI": "Cộng mỗi lần thôi miên chiều sâu (0–10; 0 = tắt)."
    },
    "sec_wakeWord": {
        "VI": "Từ đánh thức"
    },
    "wakeWordD": {
        "VI": "Khi người khác trong phòng nói từ này, bạn tỉnh ngay (nếu >80% thì giảm còn 80%); tự nói không có tác dụng. Mỗi dòng một từ."
    },
    "wakeWordPh": {
        "VI": "VD: tỉnh dậy"
    },
    "sec_hypnoResponse": {
        "VI": "Phản ứng thôi miên"
    },
    "hypnoResponseD": {
        "VI": "Khi bị khống chế sâu (100%), lời nói có thể bị chặn và thay bằng một câu trong đây. Mỗi dòng một câu; $me = tên bạn."
    },
    "hypnoResponsePh": {
        "VI": "VD: Vâng, thưa Chủ nhân"
    },
    "allowedPhrasesLabel": {
        "VI": "Câu được phép"
    },
    "allowedPhrasesD": {
        "VI": "Khi bị khống chế sâu, câu nói trùng khớp hoàn toàn với một mục sẽ được nói bình thường. Mỗi dòng một câu."
    },
    "allowedPhrasesPh": {
        "VI": "VD: Vâng, thưa Chủ nhân"
    },
    "arousalStepLabel": {
        "VI": "Hưng phấn"
    },
    "arousalStepD": {
        "VI": "Hưng phấn cộng mỗi lần kích hoạt thôi miên (0–20; 0 = tắt)."
    },
    "depthEffectsHint": {
        "VI": "Chọn hiệu ứng xuất hiện ở mỗi lần kích hoạt định kỳ."
    },
    "expr_new": {
        "VI": "Thêm"
    },
    "defaultResponses": {
        "VI": "Vâng, thưa Chủ nhân\n$me là một cô gái ngoan\n$me sẽ vâng lời\nMmm!! Ahhh~!"
    },
    "hs_enterForced": {
        "VI": "Tâm trí $me bị bào mòn không ngừng; ánh mắt ngày càng trống rỗng, cho đến khi chìm hẳn vào vũng lầy mê trance."
    },
    "hs_forcedIdle": {
        "VI": "$me nhìn vô định bằng đôi mắt rỗng không; môi đôi lúc run lên như muốn nói nhưng chẳng phát ra âm thanh — hoàn toàn vô phản ứng, như con rối bị điều khiển tuyệt đối."
    },
    "hs_exitForced": {
        "VI": "Một lúc sau, sự xâm thực dần rút khỏi tâm trí $me; tia sáng yếu ớt trở lại trong đôi mắt trống rỗng khi ý thức từ từ hồi phục."
    },
    "hs_thinking": {
        "VI": "$me khựng lại, ngơ ngác suy nghĩ một lát…"
    },
    "hs_blank": {
        "VI": "$me chỉ đứng ngây ra đó, không nói gì"
    },
    "hs_pause": {
        "VI": "$me ngập ngừng một lát rồi mới nói"
    },
    "hs_intercept": {
        "VI": "$me muốn nói gì đó, nhưng ý nghĩ lập tức bị phá vỡ"
    },
    "hs_lewd": {
        "VI": "Đầu óc $me giờ chỉ còn những ý nghĩ dâm đãng"
    },
    "hs_lewdFallback": {
        "VI": "$me bắt đầu thủ dâm ngoài ý muốn…"
    },
    "l10n_test": {
        "VI": "[Kiểm tra bản dịch] Tin nhắn từ {name} đã được HSC bản địa hóa tức thì ✅"
    },
    "hypnoClimaxD": {
        "VI": "Khi bật, đạt khống chế sâu (100%) sẽ gây cực khoái do thôi miên (dùng luồng cực khoái gốc của BC, tôn trọng denial/edging; không tác dụng nếu hưng phấn tắt)."
    },
    "sec_stateMsgFx": {
        "VI": "Hiệu ứng tin nhắn"
    },
    "stateDanmakuChatLabel": {
        "VI": "Danmaku — chat"
    },
    "stateDanmakuChatD": {
        "VI": "Khi bị khống chế sâu, tin chat của người khác bay ngang như danmaku (cỡ ngẫu nhiên 14–20)."
    },
    "stateDanmakuWhisperLabel": {
        "VI": "Danmaku — thì thầm"
    },
    "stateDanmakuWhisperD": {
        "VI": "Khi bị khống chế sâu, lời thì thầm với bạn hiện thành danmaku tím bên tai."
    },
    "stateMsgSmokeLabel": {
        "VI": "Che khuất tin nhắn"
    },
    "stateMsgSmokeD": {
        "VI": "Khi bị khống chế sâu, mọi tin nhắn (trừ hệ thống cục bộ và vào/rời phòng) bị khói che; nhấp để từ từ xua đi."
    },
    "stateMsgInterfereLabel": {
        "VI": "Nhiễu tin nhắn"
    },
    "stateMsgInterfereD": {
        "VI": "Khi bị khống chế sâu, tin vào/rời phòng được viết lại thành cảm giác mơ hồ như trong mơ."
    },
    "stateSmokeHint": {
        "VI": "Nhấp để hiện"
    },
    "stateInterfereEnter": {
        "VI": "Có người bước vào…\nGiờ có vẻ đông hơn…\nKhông khí trở nên ồn ào hơn…\nCó thêm nhiều ánh mắt nhìn bạn…"
    },
    "stateInterfereLeave": {
        "VI": "Có người rời đi…\nGiờ có vẻ vắng hơn…"
    },
    "remoteEditTitle": {
        "VI": "Sửa lời HSC của {name}"
    },
    "remoteEditHint": {
        "VI": "Mỗi dòng một câu. $me = người bị thôi miên; $n = xuống dòng; dòng trạng thái mở đầu bằng $a được gửi dưới dạng Hành động. Lưu sẽ gửi cho họ (chỉ áp dụng nếu họ vẫn cho phép sửa)."
    },
    "remoteEditSave": {
        "VI": "💾 Lưu và gửi"
    },
    "remoteEditSent": {
        "VI": "📤 Đã gửi tới {name}, đang chờ áp dụng…"
    },
    "remoteEditLoading": {
        "VI": "⏳ Đang đọc lời HSC hiện tại của {name}…"
    },
    "remoteEditLoadFail": {
        "VI": "⚠️ Không lấy được lời hiện tại của {name} (có thể họ ngoại tuyến hoặc không có HSC). Hãy thử lại."
    },
    "remoteEditOk": {
        "VI": "✅ {name} đã áp dụng chỉnh sửa"
    },
    "remoteEditDenied": {
        "VI": "⚠️ {name} không áp dụng chỉnh sửa (bạn không nằm trong danh sách trắng)"
    },
    "profileEditBtn": {
        "VI": "Sửa lời HSC của họ"
    },
    "profileEditOff": {
        "VI": "Họ không cho phép sửa lời"
    },
    "profileEditDisabled": {
        "VI": "Họ đã tắt HSC"
    },
    "profileEditNoPerm": {
        "VI": "Không nằm trong danh sách trắng — không thể sửa"
    },
    "remoteEditNoPerm": {
        "VI": "Bạn không thể sửa mục này"
    },
    "whitelistOwner": {
        "VI": "Chủ nhân"
    },
    "whitelistLover": {
        "VI": "Người yêu"
    },
    "whitelistFriend": {
        "VI": "Bạn bè"
    },
    "whitelistD": {
        "VI": "Mã thành viên hoặc biến ($owner = chủ nhân, $lover = người yêu gồm AFC, $friend = bạn bè, $white = danh sách trắng BC), cách nhau bằng dấu phẩy/khoảng trắng. Dùng chung cho mọi quyền “Danh sách trắng”."
    },
    "textsResetD": {
        "VI": "Đặt lại lời thôi miên / trạng thái / từ kích hoạt theo mặc định của ngôn ngữ hiện tại (dùng sau khi đổi ngôn ngữ)."
    },
    "confirmTextsReset": {
        "VI": "Ghi đè lời thôi miên, thông báo trạng thái và từ kích hoạt bằng mặc định của ngôn ngữ hiện tại?"
    },
    "whitelistPh": {
        "VI": "VD: 12345, 67890"
    },
    "dataMenu": {
        "VI": "Nhập / xuất cài đặt"
    },
    "importPerm": {
        "VI": "Ai được nhập cài đặt"
    },
    "importPermD": {
        "VI": "Người trong danh sách có thể xuất và nhập cài đặt HSC của bạn (không đổi công tắc và danh sách quyền; văn bản cần thêm quyền sửa). Mặc định chỉ chủ nhân."
    },
    "importNoPerm": {
        "VI": "Bạn không được phép nhập hoặc xuất cài đặt của họ"
    },
    "confirmRemoteImport": {
        "VI": "Nhập cài đặt này cho {name}? Cài đặt của họ sẽ bị ghi đè."
    },
    "remoteImportOk": {
        "VI": "✅ Đã nhập cài đặt cho {name}"
    },
    "xferTimeout": {
        "VI": "⚠️ {name} không phản hồi"
    },
    "xferDenied": {
        "VI": "⚠️ {name} đã từ chối hoặc không thể hoàn tất"
    },
    "xferTooBig": {
        "VI": "⚠️ Cài đặt HSC quá lớn để gửi"
    },
    "settingsExportedBy": {
        "VI": "👁 {who} đã xuất cài đặt HSC của bạn"
    },
    "settingsImportedBy": {
        "VI": "📥 {who} đã nhập cài đặt vào HSC của bạn"
    },
    "exportD": {
        "VI": "Chọn mục rồi tải tệp JSON (không gồm ngôn ngữ, âm lượng và âm thanh tự tải lên)."
    },
    "volume": {
        "VI": "Âm lượng HSC: {n}%"
    },
    "mute": {
        "VI": "Tắt tiếng"
    },
    "unmute": {
        "VI": "Bật tiếng"
    },
    "language": {
        "VI": "Ngôn ngữ"
    },
    "importD": {
        "VI": "Nhập từ tệp JSON, chọn mục muốn áp dụng."
    },
    "effectsHint": {
        "VI": "Bật/tắt từng hiệu ứng do VOICE kích hoạt; rê chuột để xem mô tả."
    },
    "ev_pinkFlash": {
        "VI": "Ánh hồng"
    },
    "ev_pinkFlashD": {
        "VI": "Ánh hồng phủ màn hình tạo cảm giác mơ màng."
    },
    "ev_hypnoSpiral": {
        "VI": "Xoáy thôi miên"
    },
    "ev_hypnoSpiralD": {
        "VI": "Một vòng xoáy xuất hiện trên đầu."
    },
    "ev_hypnoWaves": {
        "VI": "Sóng lan"
    },
    "ev_hypnoWavesD": {
        "VI": "Các vòng sóng lan ra từ bên trái."
    },
    "ev_screenDistort": {
        "VI": "Biến dạng"
    },
    "ev_screenDistortD": {
        "VI": "Màn hình hơi vặn xoắn và nhòe."
    },
    "ev_vignette": {
        "VI": "Tối viền"
    },
    "ev_vignetteD": {
        "VI": "Viền tối lại để tập trung vào giữa."
    },
    "ev_danmaku": {
        "VI": "Chữ danmaku"
    },
    "ev_danmakuD": {
        "VI": "Dòng chính nằm trên đầu; lời dẫn rải bên trái (gồm lịch sử chat)."
    },
    "ev_steam": {
        "VI": "Hơi thở"
    },
    "ev_steamD": {
        "VI": "Làn sương nhẹ bay ra từ miệng."
    },
    "ev_expression": {
        "VI": "Biểu cảm"
    },
    "ev_expressionD": {
        "VI": "Áp dụng biểu cảm ngẫu nhiên khi bị thôi miên rồi khôi phục."
    },
    "ev_chatFade": {
        "VI": "Tin nhắn hiện dần"
    },
    "ev_chatFadeD": {
        "VI": "Trong 10 giây sau kích hoạt, tin mới từ từ hiện ra (kiểu bóng ma LSCG)."
    },
    "ev_climax": {
        "VI": "Hiệu ứng cao trào"
    },
    "ev_climaxD": {
        "VI": "Màn hình vỡ + chớp đỏ/trắng + rung."
    },
    "ev_sound": {
        "VI": "Âm thanh hơi thở"
    },
    "ev_soundD": {
        "VI": "Phát tiếng thở (cần cài đặt Âm thanh)."
    },
    "ev_headshot": {
        "VI": "Cận cảnh chính giữa"
    },
    "ev_headshotD": {
        "VI": "Cắt cận cảnh đầu ở mỗi lần kích hoạt; xoáy/hơi thở bám theo ảnh (bỏ qua phân trang)."
    },
    "ev_dualSound": {
        "VI": "Âm thanh kép"
    },
    "ev_dualSoundD": {
        "VI": "Chồng âm kích hoạt (con lắc, v.v. từ mục Thôi miên) lên giọng nói."
    },
    "ev_emote": {
        "VI": "Emote trạng thái"
    },
    "ev_emoteD": {
        "VI": "Gửi tin hành động khi kích hoạt để người khác thấy trạng thái của bạn."
    },
    "climaxModeD": {
        "VI": "“Khi cực khoái” chỉ gây hiệu ứng vỡ khi cực khoái BC thật; “Mỗi lần kích hoạt” áp dụng cho mọi lần thôi miên."
    },
    "climaxEvery": {
        "VI": "Mỗi lần kích hoạt"
    },
    "climaxOrgasm": {
        "VI": "Khi cực khoái"
    },
    "textsHint": {
        "VI": "Mỗi dòng một câu.\n$me = người bị thôi miên; $n = xuống dòng (danmaku/bóng);\ndòng trạng thái mở đầu bằng $a được gửi dạng Hành động."
    },
    "hypnoTextD": {
        "VI": "Nguồn lời dẫn danmaku/bóng; dùng cùng “listen to me” của BCX và chỉ người bị thôi miên nhìn thấy."
    },
    "hypnoTextPh": {
        "VI": "VD: $me, ngoan lắm…$nthả lỏng…"
    },
    "statusMsgD": {
        "VI": "Tin nhắn ngẫu nhiên khi kích hoạt. Tiền tố $a = Hành động (hệ thống), $c = Chat (lời nói thường, VD tiếng rên); không tiền tố = Emote."
    },
    "statusMsgPh": {
        "VI": "VD: $a Tâm trí $me mơ hồ / $c ah… mmh…"
    },
    "triggerWordsD": {
        "VI": "Mỗi dòng một từ. Thôi miên kích hoạt khi chat chứa một từ trong đây (“listen to me” của BCX luôn hoạt động)."
    },
    "triggerWordsPh": {
        "VI": "VD: thôi miên  ngủ đi"
    },
    "soundsHint": {
        "VI": "Dán URL hoặc “Tải lên” tệp cục bộ cho mỗi ô. ▶ nghe thử, ✕ xóa, “Khác” chọn từ thư viện bên phải. Trống = mặc định."
    },
    "sndCat_hypno": {
        "VI": "Thôi miên"
    },
    "sndCat_voice": {
        "VI": "Thôi miên 2"
    },
    "sndCat_climax": {
        "VI": "Cao trào"
    },
    "sndCat_depth": {
        "VI": "Chiều sâu"
    },
    "sndSlotHead": {
        "VI": "Âm thanh {name} (tối đa {max})"
    },
    "sndDefaultPh": {
        "VI": "(mặc định) {file}"
    },
    "sndUnsetPh": {
        "VI": "Chưa đặt — URL / Tải lên / Khác"
    },
    "sndLocalName": {
        "VI": "Âm thanh cục bộ"
    },
    "defaultTexts": {
        "VI": "Thả lỏng… thả lỏng…\nTâm trí bạn đang chìm vào giấc ngủ\nHãy nghe giọng tôi\nKhông cần suy nghĩ\nSâu hơn nữa\nVâng lời thật dễ chịu\nChìm xuống…\nNgoan lắm… ngoan lắm…"
    },
    "defaultEmotes": {
        "VI": "Tâm trí $me dần mơ hồ\nMắt $me trở nên trống rỗng…\nÝ thức $me chìm xuống\n$me khẽ đung đưa, ngơ ngác\nNét mặt $me trở nên vô hồn"
    },
    "prefButton": {
        "VI": "Cài đặt HSC"
    }
};
    var MSG = {
    "hs_enterForced": {
        "VI": "Tâm trí {0} bị bào mòn không ngừng; ánh mắt ngày càng trống rỗng, cho đến khi chìm hẳn vào cơn mê."
    },
    "hs_forcedIdle": {
        "VI": "{0} nhìn vô định bằng đôi mắt rỗng không; môi run lên như muốn nói nhưng chẳng có âm thanh — vô phản ứng như con rối bị điều khiển tuyệt đối."
    },
    "hs_exitForced": {
        "VI": "Một lúc sau, sự xâm thực dần rút khỏi tâm trí {0}; tia sáng yếu ớt trở lại trong mắt khi ý thức từ từ hồi phục."
    },
    "hs_thinking": {
        "VI": "{0} khựng lại, ngơ ngác suy nghĩ một lát…"
    },
    "hs_blank": {
        "VI": "{0} chỉ đứng ngây ra đó, không nói gì"
    },
    "hs_pause": {
        "VI": "{0} ngập ngừng một lát rồi mới nói"
    },
    "hs_intercept": {
        "VI": "{0} muốn nói gì đó, nhưng ý nghĩ lập tức bị phá vỡ"
    },
    "hs_lewd": {
        "VI": "Đầu óc {0} giờ chỉ còn những ý nghĩ dâm đãng"
    },
    "hs_lewdFallback": {
        "VI": "{0} bắt đầu thủ dâm ngoài ý muốn…"
    },
    "l10n_test": {
        "VI": "[Kiểm tra bản dịch] Tin nhắn từ {0} đã được HSC bản địa hóa tức thì ✅"
    }
};
    if (L.__Sys_i18n__ && L.__Sys_i18n__.register) L.__Sys_i18n__.register('HSC', UI);
    if (L.__Sys_L10N__ && L.__Sys_L10N__.register) L.__Sys_L10N__.register('HSC', MSG);
})();
