// DOM要素の取得
const textInput = document.getElementById('text-input');
const speakBtn = document.getElementById('speak-btn');
const stopBtn = document.getElementById('stop-btn');
const clearBtn = document.getElementById('clear-btn');
const status = document.getElementById('status');

// SpeechSynthesis APIの初期化
let synth = window.speechSynthesis;
let utterance = null;
let isSpeaking = false;

// localStorageからテキストを読み込む
function loadSavedText() {
    const savedText = localStorage.getItem('morningVoiceText');
    if (savedText) {
        textInput.value = savedText;
    }
}

// テキストをlocalStorageに保存
function saveText() {
    localStorage.setItem('morningVoiceText', textInput.value);
}

// ステータスメッセージを表示
function showStatus(message, type = 'info') {
    status.textContent = message;
    status.className = `status ${type}`;
    setTimeout(() => {
        status.textContent = '';
        status.className = 'status';
    }, 3000);
}

// 音声読み上げ
function speakText() {
    const text = textInput.value.trim();
    
    if (!text) {
        showStatus('テキストを入力してください', 'error');
        return;
    }
    
    // 既に読み上げ中の場合は停止
    if (isSpeaking) {
        stopSpeaking();
    }
    
    // テキストを保存
    saveText();
    
    // 新しい発話オブジェクトを作成
    utterance = new SpeechSynthesisUtterance(text);
    
    // 日本語の音声を設定（利用可能な場合）
    const voices = synth.getVoices();
    const japaneseVoice = voices.find(voice => 
        voice.lang.includes('ja') || voice.lang === 'ja-JP'
    );
    
    if (japaneseVoice) {
        utterance.voice = japaneseVoice;
    }
    
    // 音声設定
    utterance.rate = 1.0; // 読み上げ速度（0.1〜10）
    utterance.pitch = 1.0; // 音の高さ（0〜2）
    utterance.volume = 1.0; // 音量（0〜1）
    utterance.lang = 'ja-JP';
    
    // イベントハンドラ
    utterance.onstart = () => {
        isSpeaking = true;
        speakBtn.disabled = true;
        stopBtn.disabled = false;
        showStatus('読み上げ中...', 'info');
    };
    
    utterance.onend = () => {
        isSpeaking = false;
        speakBtn.disabled = false;
        stopBtn.disabled = false;
        showStatus('読み上げが完了しました', 'success');
    };
    
    utterance.onerror = (event) => {
        isSpeaking = false;
        speakBtn.disabled = false;
        stopBtn.disabled = false;
        showStatus('エラーが発生しました: ' + event.error, 'error');
    };
    
    // 読み上げ開始
    synth.speak(utterance);
}

// 読み上げ停止
function stopSpeaking() {
    if (synth.speaking) {
        synth.cancel();
        isSpeaking = false;
        speakBtn.disabled = false;
        stopBtn.disabled = false;
        showStatus('読み上げを停止しました', 'info');
    }
}

// テキストクリア
function clearText() {
    if (confirm('テキストをクリアしますか？')) {
        textInput.value = '';
        localStorage.removeItem('morningVoiceText');
        showStatus('テキストをクリアしました', 'success');
    }
}

// イベントリスナー
speakBtn.addEventListener('click', speakText);
stopBtn.addEventListener('click', stopSpeaking);
clearBtn.addEventListener('click', clearText);

// テキスト入力時に自動保存
textInput.addEventListener('input', () => {
    saveText();
});

// Service Workerの登録
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then((registration) => {
                console.log('Service Worker registered:', registration.scope);
            })
            .catch((error) => {
                console.log('Service Worker registration failed:', error);
            });
    });
}

// ページ読み込み時に保存されたテキストを読み込む
window.addEventListener('DOMContentLoaded', () => {
    loadSavedText();
    
    // 音声リストの読み込みを待つ（一部のブラウザで必要）
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => {
            // 音声リストが読み込まれた後の処理
        };
    }
});

// ページを離れる前に読み上げを停止
window.addEventListener('beforeunload', () => {
    if (synth.speaking) {
        synth.cancel();
    }
});

