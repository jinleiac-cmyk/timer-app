// 获取DOM元素
const remainingTimeDisplay = document.getElementById('remaining-time');
const currentNumberDisplay = document.getElementById('current-number');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const stopBtn = document.getElementById('stop-btn');
const statusText = document.getElementById('status-text');
const presetButtons = document.querySelectorAll('.preset-btn');
const customTimeWrapper = document.getElementById('custom-time-wrapper');
const customDurationInput = document.getElementById('custom-duration');
const langButtons = document.querySelectorAll('.lang-btn');

// 状态变量
let remainingTime = 0;
let currentNumber = 0;
let timer = null;
let isPaused = false;
let selectedDuration = 60; // 默认1分钟
let selectedVoice = null;
let currentLanguage = 'zh'; // 默认中文
let isRunning = false; // 是否正在运行

// 语音合成
const synth = window.speechSynthesis;

// 鼓励话语列表
const ENCOURAGE_MESSAGES_ZH = [
    "宝贝，你很棒，加油",
    "金麟，胜利就在前方",
    "太棒啦，宝宝你真棒",
    "舞蹈对你来说，就是小事一桩",
    "小金麟，你是大家的榜样"
];

const ENCOURAGE_MESSAGES_EN = [
    "Baby, you're doing great, keep it up",
    "Jinlin, victory is ahead",
    "Awesome, baby you're amazing",
    "Dance is just a piece of cake for you",
    "Little Jinlin, you're an example to everyone"
];

let lastSoundPlayTime = 0;
const SOUND_INTERVAL = 10; // 每10秒播报一次鼓励（5个数）

// 初始化语音
function initVoice() {
    let voices = synth.getVoices();
    
    // 如果没有加载完成，延迟重试
    if (voices.length === 0) {
        setTimeout(initVoice, 100);
        return;
    }
    
    // 查找Google普通话（中国大陆）
    selectedVoice = voices.find(voice => 
        voice.name === 'Google 普通话（中国大陆）' || 
        voice.name === 'Google Chinese (China)' ||
        (voice.lang.includes('zh-CN') && voice.name.toLowerCase().includes('google'))
    );
    
    // 如果找不到Google，选择第一个中文语音
    if (!selectedVoice) {
        const chineseVoices = voices.filter(v => 
            v.lang.includes('zh-CN') || v.lang.includes('zh-TW') || v.lang.includes('zh')
        );
        if (chineseVoices.length > 0) {
            selectedVoice = chineseVoices[0];
        } else if (voices.length > 0) {
            selectedVoice = voices[0];
        }
    }
    
    console.log('当前选择的语音:', selectedVoice ? selectedVoice.name : '无');
}

// 获取语音
function getVoice(lang) {
    let voices = synth.getVoices();
    
    if (lang === 'zh') {
        // 中文：优先Google普通话
        return voices.find(voice => 
            voice.name === 'Google 普通话（中国大陆）' || 
            voice.name === 'Google Chinese (China)' ||
            (voice.lang.includes('zh-CN') && voice.name.toLowerCase().includes('google'))
        ) || voices.find(v => v.lang.includes('zh-CN') || v.lang.includes('zh-TW') || v.lang.includes('zh'));
    } else {
        // 英文：优先Google女声
        // 先找Google的女声
        let googleFemale = voices.find(voice => 
            voice.name.toLowerCase().includes('google') && 
            voice.lang.includes('en-US') &&
            (voice.name.toLowerCase().includes('female') || 
             voice.name.toLowerCase().includes('woman') ||
             voice.name.toLowerCase().includes('samantha') ||
             voice.gender === 'female')
        );
        
        if (googleFemale) {
            return googleFemale;
        }
        
        // 如果没找到，尝试找Google默认英文语音
        let googleEn = voices.find(voice => 
            voice.name.toLowerCase().includes('google') && 
            voice.lang.includes('en')
        );
        
        if (googleEn) {
            return googleEn;
        }
        
        // 最后找任何英文女声
        let enFemale = voices.find(voice => 
            voice.lang.includes('en') && 
            (voice.name.toLowerCase().includes('female') || 
             voice.name.toLowerCase().includes('woman') ||
             voice.gender === 'female')
        );
        
        return enFemale || voices.find(v => v.lang.includes('en'));
    }
}

// 加载音效文件列表
async function loadSoundFiles() {
    // 尝试加载配置文件中指定的音效文件
    // 配置在 sound-config.js 中
    if (typeof SOUND_FILES !== 'undefined' && SOUND_FILES.length > 0) {
        // 验证每个文件是否存在
        for (let file of SOUND_FILES) {
            try {
                const response = await fetch(file);
                if (response.ok) {
                    soundFiles.push(file);
                    console.log('找到音效文件:', file);
                }
            } catch (e) {
                console.log('音效文件不存在:', file);
            }
        }
    }
    
    console.log('已加载音效文件数量:', soundFiles.length);
    
    if (soundFiles.length === 0) {
        console.log('提示：如需添加音效，请编辑 sound-config.js 文件并添加音频文件路径');
    }
}

// 播报鼓励话语
function speakEncourageMessage() {
    // 不要取消之前的语音，让它完成后再播报
    // synth.cancel();  // 注释掉，避免取消正在播报的数字
    
    const messages = currentLanguage === 'zh' ? ENCOURAGE_MESSAGES_ZH : ENCOURAGE_MESSAGES_EN;
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    console.log('准备播报鼓励:', randomMessage);
    
    // 延迟播报，确保数字报完
    setTimeout(() => {
        const voice = getVoice(currentLanguage);
        const utterance = new SpeechSynthesisUtterance(randomMessage);
        
        // 设置语音参数
        if (currentLanguage === 'zh') {
            utterance.lang = 'zh-CN';
        } else {
            utterance.lang = 'en-US';
        }
        
        utterance.rate = 0.9;  // 稍慢一点，更清晰
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        // 使用选中的语音
        if (voice) {
            utterance.voice = voice;
        }
        
        synth.speak(utterance);
        console.log('播报鼓励:', randomMessage);
    }, 800);
}

// 监听语音加载
if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = initVoice;
}

// 初始化
initVoice();

// 报数函数 - 根据语言播报
function speakNumber(number) {
    // 停止之前的语音
    synth.cancel();
    
    const voice = getVoice(currentLanguage);
    const utterance = new SpeechSynthesisUtterance(number.toString());
    
    // 设置语音参数
    if (currentLanguage === 'zh') {
        utterance.lang = 'zh-CN';
    } else {
        utterance.lang = 'en-US';
    }
    
    utterance.rate = 0.95;
    utterance.pitch = 0.98;
    utterance.volume = 0.95;
    
    // 使用选中的语音
    if (voice) {
        utterance.voice = voice;
    }
    
    synth.speak(utterance);
}

// 播放滴滴声
function playBeepSound() {
    // 使用语音播报"滴"来表示结束
    const voice = getVoice(currentLanguage);
    const beepText = currentLanguage === 'zh' ? '滴' : 'beep';
    const utterance = new SpeechSynthesisUtterance(beepText);
    
    if (currentLanguage === 'zh') {
        utterance.lang = 'zh-CN';
    } else {
        utterance.lang = 'en-US';
    }
    
    utterance.rate = 0.7;
    utterance.pitch = 1.2;
    utterance.volume = 0.8;
    
    if (voice) {
        utterance.voice = voice;
    }
    
    synth.speak(utterance);
}

// 检查是否需要播报鼓励话语
function checkAndPlaySound(elapsedSeconds) {
    // 每10秒播报一次鼓励话语（5个数）
    if (elapsedSeconds >= lastSoundPlayTime + SOUND_INTERVAL && elapsedSeconds > 0) {
        lastSoundPlayTime = elapsedSeconds;
        
        // 延迟一小段时间确保报数完成后再播报
        speakEncourageMessage();
    }
}

// 监听预设按钮点击
presetButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const minutes = this.dataset.minutes;
        
        // 移除所有按钮的选中状态
        presetButtons.forEach(b => b.classList.remove('active'));
        
        if (minutes) {
            // 选择预设时长
            selectedDuration = parseInt(minutes) * 60;
            customTimeWrapper.style.display = 'none';
            this.classList.add('active');
        } else {
            // 选择"其他"
            customTimeWrapper.style.display = 'flex';
            this.classList.add('active');
        }
    });
});

// 监听自定义时长输入
customDurationInput.addEventListener('input', function() {
    const minutes = parseInt(this.value);
    if (minutes > 0 && minutes <= 60) {
        selectedDuration = minutes * 60;
    }
});

// 更新显示
function updateDisplay() {
    remainingTimeDisplay.textContent = remainingTime;
    currentNumberDisplay.textContent = currentNumber;
}

// 开始计时
function startTimer() {
    if (remainingTime <= 0) {
        remainingTime = selectedDuration;
        currentNumber = 0;
        lastSoundPlayTime = 0; // 重置音效计时
    }
    
    isPaused = false;
    isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    stopBtn.disabled = false;
    statusText.textContent = '运行中...';
    
    // 禁用语言切换
    langButtons.forEach(btn => btn.disabled = true);
    
    // 立即报第一个数
    currentNumber++;
    speakNumber(currentNumber);
    
    // 每2秒执行一次
    timer = setInterval(() => {
        if (remainingTime > 0) {
            remainingTime -= 2; // 每次减2秒
            currentNumber++;
            speakNumber(currentNumber);
            updateDisplay();
            
            // 检查是否需要播放音效
            const elapsedSeconds = selectedDuration - remainingTime;
            checkAndPlaySound(elapsedSeconds);
        } else {
            // 播放滴滴声
            playBeepSound();
            setTimeout(() => {
                playBeepSound();
            }, 500);
            setTimeout(() => {
                playBeepSound();
            }, 1000);
            
            // 然后停止计时
            setTimeout(() => {
                stopTimer();
                statusText.textContent = '计时完成！';
            }, 1500);
        }
    }, 2000);
    
    updateDisplay();
}

// 暂停计时
function pauseTimer() {
    if (isPaused) {
        // 继续计时
        timer = setInterval(() => {
            if (remainingTime > 0) {
                remainingTime -= 2; // 每次减2秒
                currentNumber++;
                speakNumber(currentNumber);
                updateDisplay();
                
                // 检查是否需要播报鼓励话语
                const elapsedSeconds = selectedDuration - remainingTime;
                checkAndPlaySound(elapsedSeconds);
            } else {
                // 播放滴滴声
                playBeepSound();
                setTimeout(() => {
                    playBeepSound();
                }, 500);
                setTimeout(() => {
                    playBeepSound();
                }, 1000);
                
                // 然后停止计时
                setTimeout(() => {
                    stopTimer();
                    statusText.textContent = '计时完成！';
                }, 1500);
            }
        }, 2000);
        
        isPaused = false;
        isRunning = true;
        startBtn.disabled = true;
        pauseBtn.textContent = '暂停';
        statusText.textContent = '运行中...';
        
        // 禁用语言切换
        langButtons.forEach(btn => btn.disabled = true);
    } else {
        // 暂停
        clearInterval(timer);
        isPaused = true;
        isRunning = false;
        pauseBtn.textContent = '继续';
        statusText.textContent = '已暂停';
        
        // 启用语言切换
        langButtons.forEach(btn => btn.disabled = false);
    }
}

// 停止计时
function stopTimer() {
    clearInterval(timer);
    synth.cancel();
    
    remainingTime = 0;
    currentNumber = 0;
    isPaused = false;
    isRunning = false;
    lastSoundPlayTime = 0; // 重置音效计时
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = '暂停';
    stopBtn.disabled = true;
    statusText.textContent = '准备开始';
    
    // 重新启用语言切换
    langButtons.forEach(btn => btn.disabled = false);
    
    updateDisplay();
}

// 语言切换事件监听
langButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        // 如果正在运行，不允许切换
        if (isRunning) {
            return;
        }
        
        const lang = this.dataset.lang;
        
        // 更新按钮状态
        langButtons.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        // 更新语言
        currentLanguage = lang;
        console.log('切换语言为:', lang === 'zh' ? '中文' : 'English');
        
        // 测试播放
        synth.cancel();
        const testText = lang === 'zh' ? '测试' : 'test';
        const testUtterance = new SpeechSynthesisUtterance(testText);
        testUtterance.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
        testUtterance.voice = getVoice(lang);
        testUtterance.volume = 0.5;
        synth.speak(testUtterance);
    });
});

// 事件监听
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
stopBtn.addEventListener('click', stopTimer);

// 初始化显示
updateDisplay();

// 初始化
async function init() {
    // 加载音效文件
    await loadSoundFiles();
    
    // 默认选中1分钟按钮
    const firstBtn = presetButtons[0];
    if (firstBtn) {
        firstBtn.classList.add('active');
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);

