(function() {
    'use strict';

    // 既にUIが存在する場合は削除
    const MODAL_ID = 'famipri-downloader-modal-root';
    const existingModal = document.getElementById(MODAL_ID);
    if (existingModal) {
        existingModal.remove();
    }

    // 1. 画像URLの検出
    const foundUrls = new Set();

    // imgタグから検索
    document.querySelectorAll('img').forEach(img => {
        ['src', 'data-src', 'data-original'].forEach(attr => {
            const val = img.getAttribute(attr);
            if (val && val.includes('MainPuriGetThumb')) {
                foundUrls.add(val.trim());
            }
        });
    });

    // aタグから検索
    document.querySelectorAll('a').forEach(a => {
        const href = a.getAttribute('href');
        if (href && href.includes('MainPuriGetThumb')) {
            foundUrls.add(href.trim());
        }
    });

    // 背景画像から検索
    document.querySelectorAll('*').forEach(el => {
        const bg = el.style.backgroundImage;
        if (bg && bg.includes('MainPuriGetThumb')) {
            const match = bg.match(/url\(["']?(.*?)["']?\)/);
            if (match && match[1]) {
                foundUrls.add(match[1].trim());
            }
        }
    });

    // 念のためHTMLソース全体からも抽出
    const regex = /(https?:\/\/[^"'\s<>]+MainPuriGetThumb\?[^"'\s<>]+|\/[^"'\s<>]*MainPuriGetThumb\?[^"'\s<>]+)/g;
    const htmlMatches = document.documentElement.innerHTML.match(regex);
    if (htmlMatches) {
        htmlMatches.forEach(url => {
            foundUrls.add(url.replace(/&amp;/g, '&').trim());
        });
    }

    // オリジナル画像URLリストの整形
    const images = [];
    foundUrls.forEach(url => {
        let absThumb = url;
        if (url.startsWith('/')) {
            absThumb = window.location.origin + url;
        } else if (!url.startsWith('http')) {
            absThumb = new URL(url, window.location.href).href;
        }

        // MainPuriGetThumb -> MainPuriGet に置換
        const absOriginal = absThumb.replace(/MainPuriGetThumb(\?|$)/i, 'MainPuriGet$1');

        // 重複チェック
        if (!images.some(img => img.original === absOriginal)) {
            images.push({
                thumb: absThumb,
                original: absOriginal
            });
        }
    });

    // UI作成
    const container = document.createElement('div');
    container.id = MODAL_ID;
    container.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        left: 20px;
        max-width: 480px;
        margin: 0 auto;
        background: #ffffff;
        border-radius: 16px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(0, 0, 0, 0.08);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        color: #333333;
        z-index: 2147483647;
        padding: 20px;
        box-sizing: border-box;
        animation: famipriSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    // アニメーション用CSSの追加
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes famipriSlideUp {
            from { transform: translateY(40px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
        .famipri-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            padding: 13px 18px;
            font-size: 15px;
            font-weight: 600;
            border-radius: 10px;
            border: none;
            cursor: pointer;
            transition: all 0.2s ease;
            text-decoration: none;
            box-sizing: border-box;
        }
        .famipri-btn-primary {
            background: linear-gradient(135deg, #ff5e98 0%, #ff2a6d 100%);
            color: #ffffff !important;
            box-shadow: 0 4px 14px rgba(255, 42, 109, 0.35);
        }
        .famipri-btn-primary:active {
            transform: scale(0.98);
        }
        .famipri-btn-secondary {
            background: #f1f3f5;
            color: #495057 !important;
            margin-top: 8px;
        }
        .famipri-btn-secondary:active {
            background: #e9ecef;
        }
        .famipri-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none !important;
        }
    `;
    document.head.appendChild(styleSheet);

    if (images.length === 0) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <div style="font-weight: 700; font-size: 16px; color: #e03131;">⚠️ 画像が見つかりませんでした</div>
                <button id="famipri-close-btn" style="background:none;border:none;font-size:22px;color:#888;cursor:pointer;padding:0 6px;">×</button>
            </div>
            <p style="font-size: 13.5px; line-height: 1.5; color: #555; margin: 0 0 16px 0;">
                アルバムページ（<code>https://famipri.jp/site/MyPage/Album</code>）を開いた状態で再度実行してください。<br>
                ※画像が表示されるまで少し待ってから実行すると検出される場合があります。
            </p>
            <button id="famipri-close-btn2" class="famipri-btn famipri-btn-secondary">閉じる</button>
        `;
        document.body.appendChild(container);
        const close = () => container.remove();
        document.getElementById('famipri-close-btn').onclick = close;
        document.getElementById('famipri-close-btn2').onclick = close;
        return;
    }

    // 検出成功時UI
    container.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 20px;">📸</span>
                <span style="font-weight: 700; font-size: 16px; color: #212529;">ファミプリ一括保存</span>
            </div>
            <button id="famipri-close-btn" style="background:none;border:none;font-size:22px;color:#888;cursor:pointer;padding:0 6px;line-height:1;">×</button>
        </div>

        <div style="background: #f8f9fa; border-radius: 8px; padding: 10px 14px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 13.5px; color: #495057;">検出されたプリ画像</span>
            <span style="font-weight: 700; font-size: 16px; color: #ff2a6d;">${images.length} 枚</span>
        </div>

        <!-- プレビュー一覧（横スクロール） -->
        <div style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px; margin-bottom: 14px; -webkit-overflow-scrolling: touch;">
            ${images.map((img, i) => `
                <img src="${img.thumb}" style="width: 56px; height: 56px; object-fit: cover; border-radius: 8px; border: 1px solid #dee2e6; flex-shrink: 0;" alt="画像 ${i+1}">
            `).join('')}
        </div>

        <!-- 進捗表示エリア（初期非表示） -->
        <div id="famipri-progress-area" style="display: none; margin-bottom: 14px;">
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; color: #495057;">
                <span id="famipri-progress-status">高画質画像をダウンロード中...</span>
                <span id="famipri-progress-count" style="font-weight: 600;">0 / ${images.length}</span>
            </div>
            <div style="width: 100%; height: 8px; background: #e9ecef; border-radius: 4px; overflow: hidden;">
                <div id="famipri-progress-bar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #ff5e98, #ff2a6d); transition: width 0.2s ease;"></div>
            </div>
        </div>

        <!-- アクションボタン -->
        <button id="famipri-download-zip" class="famipri-btn famipri-btn-primary">
            📦 まとめてZIPで保存（スマホ・PC推奨）
        </button>
        <button id="famipri-download-individual" class="famipri-btn famipri-btn-secondary" style="font-size: 13.5px;">
            📥 1枚ずつ通常保存（PC向け）
        </button>
    `;

    document.body.appendChild(container);

    const closeBtn = document.getElementById('famipri-close-btn');
    closeBtn.onclick = () => container.remove();

    const progressArea = document.getElementById('famipri-progress-area');
    const progressStatus = document.getElementById('famipri-progress-status');
    const progressCount = document.getElementById('famipri-progress-count');
    const progressBar = document.getElementById('famipri-progress-bar');
    const zipBtn = document.getElementById('famipri-download-zip');
    const indBtn = document.getElementById('famipri-download-individual');

    // JSZipのロード
    function loadJSZip() {
        return new Promise((resolve, reject) => {
            if (window.JSZip) {
                resolve(window.JSZip);
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
            script.onload = () => resolve(window.JSZip);
            script.onerror = () => reject(new Error('JSZipの読み込みに失敗しました'));
            document.head.appendChild(script);
        });
    }

    // 0埋め連番
    function padZero(num, length) {
        return String(num).padStart(length, '0');
    }

    // 日付フォーマット YYYYMMDD_HHmmss
    function getTimestamp() {
        const d = new Date();
        const y = d.getFullYear();
        const m = padZero(d.getMonth() + 1, 2);
        const day = padZero(d.getDate(), 2);
        const h = padZero(d.getHours(), 2);
        const min = padZero(d.getMinutes(), 2);
        const s = padZero(d.getSeconds(), 2);
        return `${y}${m}${day}_${h}${min}${s}`;
    }

    // ZIP一括保存処理
    zipBtn.onclick = async function() {
        zipBtn.disabled = true;
        indBtn.disabled = true;
        progressArea.style.display = 'block';

        try {
            progressStatus.textContent = '準備中（ライブラリ読み込み）...';
            const JSZip = await loadJSZip();
            const zip = new JSZip();
            const padLen = String(images.length).length > 2 ? String(images.length).length : 2;

            for (let i = 0; i < images.length; i++) {
                const item = images[i];
                progressStatus.textContent = `高画質画像を取得中 (${i + 1}/${images.length})...`;
                progressCount.textContent = `${i + 1} / ${images.length}`;
                progressBar.style.width = `${Math.round(((i + 1) / images.length) * 80)}%`;

                try {
                    const res = await fetch(item.original, { credentials: 'include' });
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    const blob = await res.blob();

                    // 拡張子の判別（Content-Typeから判定）
                    let ext = 'jpg';
                    const contentType = res.headers.get('content-type') || '';
                    if (contentType.includes('png')) ext = 'png';
                    else if (contentType.includes('webp')) ext = 'webp';

                    const fileName = `famipri_${padZero(i + 1, padLen)}.${ext}`;
                    zip.file(fileName, blob);
                } catch (err) {
                    console.error(`画像 ${i + 1} の取得に失敗:`, err);
                }

                // サーバーへの負荷軽減のためのウェイト (50ms)
                await new Promise(r => setTimeout(r, 50));
            }

            progressStatus.textContent = 'ZIPファイルを作成中...';
            progressBar.style.width = '95%';

            const content = await zip.generateAsync({
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 6 }
            });

            progressBar.style.width = '100%';
            progressStatus.textContent = 'ダウンロード完了！';

            const url = URL.createObjectURL(content);
            const a = document.createElement('a');
            a.href = url;
            a.download = `famipri_album_${getTimestamp()}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 10000);

            setTimeout(() => {
                zipBtn.disabled = false;
                indBtn.disabled = false;
                progressStatus.textContent = '保存が完了しました！';
            }, 1000);

        } catch (error) {
            console.error(error);
            alert('ダウンロード中にエラーが発生しました: ' + error.message);
            zipBtn.disabled = false;
            indBtn.disabled = false;
        }
    };

    // 1枚ずつ個別保存処理
    indBtn.onclick = async function() {
        if (!confirm(`${images.length}枚の画像を連続ダウンロードします。よろしいですか？\n※ブラウザから「複数ファイルのダウンロード許可」を求められる場合があります。`)) {
            return;
        }

        zipBtn.disabled = true;
        indBtn.disabled = true;
        progressArea.style.display = 'block';

        const padLen = String(images.length).length > 2 ? String(images.length).length : 2;

        for (let i = 0; i < images.length; i++) {
            const item = images[i];
            progressStatus.textContent = `ダウンロード中 (${i + 1}/${images.length})...`;
            progressCount.textContent = `${i + 1} / ${images.length}`;
            progressBar.style.width = `${Math.round(((i + 1) / images.length) * 100)}%`;

            try {
                const res = await fetch(item.original, { credentials: 'include' });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const blob = await res.blob();

                let ext = 'jpg';
                const contentType = res.headers.get('content-type') || '';
                if (contentType.includes('png')) ext = 'png';
                else if (contentType.includes('webp')) ext = 'webp';

                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `famipri_${padZero(i + 1, padLen)}.${ext}`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 5000);
            } catch (err) {
                console.error(`画像 ${i + 1} の取得に失敗:`, err);
            }

            // ブラウザのダウンロードキュー詰まり防止 (300ms)
            await new Promise(r => setTimeout(r, 300));
        }

        progressStatus.textContent = '全画像の保存が完了しました！';
        setTimeout(() => {
            zipBtn.disabled = false;
            indBtn.disabled = false;
        }, 1000);
    };

})();
