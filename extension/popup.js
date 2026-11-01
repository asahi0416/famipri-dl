let detectedImages = [];

const statusLabel = document.getElementById('statusLabel');
const imageCount = document.getElementById('imageCount');
const previewContainer = document.getElementById('previewContainer');
const zipBtn = document.getElementById('zipDownloadBtn');
const singleBtn = document.getElementById('singleDownloadBtn');
const progressArea = document.getElementById('progressArea');
const progressText = document.getElementById('progressText');
const progressCount = document.getElementById('progressCount');
const progressBar = document.getElementById('progressBar');
const errorArea = document.getElementById('errorArea');

// ページ内の画像URLを抽出する関数（アクティブタブ側で実行される）
function scanPageImages() {
  const foundUrls = new Set();

  document.querySelectorAll('img').forEach(img => {
    ['src', 'data-src', 'data-original'].forEach(attr => {
      const val = img.getAttribute(attr);
      if (val && val.includes('MainPuriGetThumb')) {
        foundUrls.add(val.trim());
      }
    });
  });

  document.querySelectorAll('a').forEach(a => {
    const href = a.getAttribute('href');
    if (href && href.includes('MainPuriGetThumb')) {
      foundUrls.add(href.trim());
    }
  });

  document.querySelectorAll('*').forEach(el => {
    const bg = el.style.backgroundImage;
    if (bg && bg.includes('MainPuriGetThumb')) {
      const match = bg.match(/url\(["']?(.*?)["']?\)/);
      if (match && match[1]) {
        foundUrls.add(match[1].trim());
      }
    }
  });

  const regex = /(https?:\/\/[^"'\s<>]+MainPuriGetThumb\?[^"'\s<>]+|\/[^"'\s<>]*MainPuriGetThumb\?[^"'\s<>]+)/g;
  const htmlMatches = document.documentElement.innerHTML.match(regex);
  if (htmlMatches) {
    htmlMatches.forEach(url => {
      foundUrls.add(url.replace(/&amp;/g, '&').trim());
    });
  }

  const results = [];
  foundUrls.forEach(url => {
    let absThumb = url;
    if (url.startsWith('/')) {
      absThumb = window.location.origin + url;
    } else if (!url.startsWith('http')) {
      absThumb = new URL(url, window.location.href).href;
    }
    const absOriginal = absThumb.replace(/MainPuriGetThumb(\?|$)/i, 'MainPuriGet$1');
    if (!results.some(r => r.original === absOriginal)) {
      results.push({
        thumb: absThumb,
        original: absOriginal
      });
    }
  });

  return results;
}

// 初期化：現在のアクティブタブから画像スキャン
async function init() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      showError('アクティブなタブが見つかりません。');
      return;
    }

    if (!tab.url || !tab.url.includes('famipri.jp')) {
      statusLabel.textContent = 'ファミプリ以外のページです';
      showError('ファミプリ（https://famipri.jp/site/MyPage/Album）を開いてから実行してください。');
      return;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: scanPageImages
    });

    if (results && results[0] && results[0].result) {
      detectedImages = results[0].result;
    }

    if (detectedImages.length === 0) {
      statusLabel.textContent = 'プリ画像が見つかりません';
      showError('ページ内に画像が見つかりませんでした。アルバムページを開き直してください。');
      return;
    }

    statusLabel.textContent = 'プリ画像を検出しました';
    imageCount.textContent = `${detectedImages.length} 枚`;
    zipBtn.disabled = false;
    singleBtn.disabled = false;

    // プレビュー表示
    previewContainer.innerHTML = '';
    detectedImages.forEach((img, idx) => {
      const thumb = document.createElement('img');
      thumb.src = img.thumb;
      thumb.className = 'preview-thumb';
      thumb.title = `画像 ${idx + 1}`;
      previewContainer.appendChild(thumb);
    });
    previewContainer.style.display = 'flex';

  } catch (err) {
    console.error(err);
    showError('スキャン中にエラーが発生しました: ' + err.message);
  }
}

function showError(msg) {
  errorArea.textContent = msg;
  errorArea.style.display = 'block';
}

function padZero(num, length) {
  return String(num).padStart(length, '0');
}

function getTimestamp() {
  const d = new Date();
  return `${d.getFullYear()}${padZero(d.getMonth() + 1, 2)}${padZero(d.getDate(), 2)}_${padZero(d.getHours(), 2)}${padZero(d.getMinutes(), 2)}${padZero(d.getSeconds(), 2)}`;
}

// ZIP保存
zipBtn.onclick = async () => {
  zipBtn.disabled = true;
  singleBtn.disabled = true;
  progressArea.style.display = 'block';

  try {
    const zip = new JSZip();
    const padLen = String(detectedImages.length).length > 2 ? String(detectedImages.length).length : 2;

    for (let i = 0; i < detectedImages.length; i++) {
      const item = detectedImages[i];
      progressText.textContent = `ダウンロード中...`;
      progressCount.textContent = `${i + 1}/${detectedImages.length}`;
      progressBar.style.width = `${Math.round(((i + 1) / detectedImages.length) * 85)}%`;

      try {
        const res = await fetch(item.original, { credentials: 'include' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();

        let ext = 'jpg';
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('png')) ext = 'png';
        else if (contentType.includes('webp')) ext = 'webp';

        zip.file(`famipri_${padZero(i + 1, padLen)}.${ext}`, blob);
      } catch (e) {
        console.error(`画像 ${i + 1} 取得エラー:`, e);
      }

      await new Promise(r => setTimeout(r, 40));
    }

    progressText.textContent = 'ZIPファイル作成中...';
    progressBar.style.width = '95%';

    const zipBlob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });

    const url = URL.createObjectURL(zipBlob);
    await chrome.downloads.download({
      url: url,
      filename: `famipri_album_${getTimestamp()}.zip`,
      saveAs: false
    });

    progressBar.style.width = '100%';
    progressText.textContent = '保存完了！';

    setTimeout(() => {
      zipBtn.disabled = false;
      singleBtn.disabled = false;
    }, 1500);

  } catch (err) {
    console.error(err);
    showError('ZIP作成エラー: ' + err.message);
    zipBtn.disabled = false;
    singleBtn.disabled = false;
  }
};

// 1枚ずつ保存
singleBtn.onclick = async () => {
  zipBtn.disabled = true;
  singleBtn.disabled = true;
  progressArea.style.display = 'block';

  const padLen = String(detectedImages.length).length > 2 ? String(detectedImages.length).length : 2;

  for (let i = 0; i < detectedImages.length; i++) {
    const item = detectedImages[i];
    progressText.textContent = `ダウンロード中...`;
    progressCount.textContent = `${i + 1}/${detectedImages.length}`;
    progressBar.style.width = `${Math.round(((i + 1) / detectedImages.length) * 100)}%`;

    try {
      await chrome.downloads.download({
        url: item.original,
        filename: `famipri/famipri_${padZero(i + 1, padLen)}.jpg`,
        saveAs: false
      });
    } catch (e) {
      console.error(e);
    }

    await new Promise(r => setTimeout(r, 200));
  }

  progressText.textContent = '保存完了！';
  setTimeout(() => {
    zipBtn.disabled = false;
    singleBtn.disabled = false;
  }, 1000);
};

init();
