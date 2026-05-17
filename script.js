document.addEventListener('DOMContentLoaded', () => {
    // Smooth Scrolling for "Start Journey" button
    const startBtn = document.getElementById('startBtn');
    startBtn.addEventListener('click', () => {
        document.getElementById('virtues').scrollIntoView({ behavior: 'smooth' });
    });

    // Audio Control (Takbeerat)
    const audioBtn = document.getElementById('toggleAudioBtn');
    const audioIcon = audioBtn.querySelector('i');
    const audioPlayer = document.getElementById('takbeerAudio');
    let isPlaying = false;

    audioBtn.addEventListener('click', () => {
        if (isPlaying) {
            audioPlayer.pause();
            audioIcon.classList.remove('fa-pause');
            audioIcon.classList.add('fa-play');
            audioBtn.classList.remove('playing');
        } else {
            audioPlayer.play().then(() => {
                audioIcon.classList.remove('fa-play');
                audioIcon.classList.add('fa-pause');
                audioBtn.classList.add('playing');
            }).catch(error => {
                console.log("Audio playback failed:", error);
                alert("تعذر تشغيل الصوت. قد يكون بسبب إعدادات المتصفح.");
            });
        }
        isPlaying = !isPlaying;
    });

    // Storage Helpers (LocalStorage + Cookies)
    function setStorage(key, value) {
        const stringValue = JSON.stringify(value);
        try { localStorage.setItem(key, stringValue); } catch(e) {}
        const d = new Date();
        d.setTime(d.getTime() + (365*24*60*60*1000));
        document.cookie = key + "=" + encodeURIComponent(stringValue) + ";expires=" + d.toUTCString() + ";path=/";
    }

    function getStorage(key) {
        let val = null;
        try { val = localStorage.getItem(key); } catch(e) {}
        if(val) return JSON.parse(val);

        let name = key + "=";
        let decodedCookie = decodeURIComponent(document.cookie);
        let ca = decodedCookie.split(';');
        for(let i = 0; i <ca.length; i++) {
            let c = ca[i].trim();
            if (c.indexOf(name) === 0) {
                return JSON.parse(c.substring(name.length, c.length));
            }
        }
        return null;
    }

    // Tracker Data
    const numDays = 10;
    const tasksTemplate = [
        { id: 't1', text: 'صيام اليوم' },
        { id: 't2', text: 'أداء الصلوات الخمس في وقتها' },
        { id: 't3', text: 'قراءة جزء من القرآن' },
        { id: 't4', text: 'التكبير والتهليل المطلق' },
        { id: 't5', text: 'الصدقة ولو بالقليل' },
        { id: 't6', text: 'قيام الليل (ولو ركعتين)' },
        { id: 't7', text: 'أذكار الصباح والمساء' },
        { id: 't8', text: 'بر الوالدين أو صلة الرحم' }
    ];

    const arafahTasks = [...tasksTemplate];
    arafahTasks[0] = { id: 't1', text: 'صيام يوم عرفة (يكفر سنتين)' };
    arafahTasks.push({ id: 't9', text: 'الإكثار من الدعاء (خير الدعاء دعاء يوم عرفة)' });

    const eidTasks = [...tasksTemplate];
    eidTasks[0] = { id: 't1', text: 'صلاة العيد' };
    eidTasks.push({ id: 't10', text: 'الأضحية (إن تيسر)' });
    eidTasks.push({ id: 't11', text: 'إدخال السرور على الأهل والتهنئة' });

    // State management
    let state = getStorage('dhuAlHijjahTracker') || {};
    let currentActiveDay = 1;

    if (Object.keys(state).length === 0) {
        for (let i = 1; i <= numDays; i++) {
            let tasksForDay;
            if (i === 9) tasksForDay = arafahTasks;
            else if (i === 10) tasksForDay = eidTasks;
            else tasksForDay = tasksTemplate;

            state[`day${i}`] = tasksForDay.map(t => ({ ...t, completed: false }));
        }
        setStorage('dhuAlHijjahTracker', state);
    }

    function saveState() {
        setStorage('dhuAlHijjahTracker', state);
    }

    const daysSelector = document.getElementById('daysSelector');
    function renderDays() {
        daysSelector.innerHTML = '';
        for (let i = 1; i <= numDays; i++) {
            const btn = document.createElement('button');
            btn.className = `day-btn ${i === currentActiveDay ? 'active' : ''}`;
            
            let label = `اليوم ${i}`;
            if (i === 9) label = 'يوم عرفة (9)';
            if (i === 10) label = 'يوم العيد (10)';
            
            btn.textContent = label;
            btn.addEventListener('click', () => {
                document.querySelectorAll('.day-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentActiveDay = i;
                renderTasks();
            });
            daysSelector.appendChild(btn);
        }
    }

    const tasksList = document.getElementById('tasksList');
    const dayProgress = document.getElementById('dayProgress');
    const progressText = document.getElementById('progressText');
    const currentDayTitle = document.getElementById('currentDayTitle');

    function renderTasks() {
        if (currentActiveDay === 9) currentDayTitle.textContent = "أعمال يوم عرفة";
        else if (currentActiveDay === 10) currentDayTitle.textContent = "أعمال يوم النحر (العيد)";
        else currentDayTitle.textContent = `أعمال اليوم ${currentActiveDay} من ذي الحجة`;

        const tasks = state[`day${currentActiveDay}`];
        tasksList.innerHTML = '';
        let completedCount = 0;

        tasks.forEach((task) => {
            if (task.completed) completedCount++;

            const taskEl = document.createElement('div');
            taskEl.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskEl.innerHTML = `
                <div class="task-checkbox">
                    <i class="fas fa-check"></i>
                </div>
                <span class="task-text">${task.text}</span>
            `;

            taskEl.addEventListener('click', () => {
                task.completed = !task.completed;
                saveState();
                renderTasks();
            });

            tasksList.appendChild(taskEl);
        });

        const percent = Math.round((completedCount / tasks.length) * 100);
        dayProgress.style.width = `${percent}%`;
        progressText.textContent = `${percent}%`;
    }

    renderDays();
    renderTasks();

    // --- Digital Sebha Logic ---
    const sebhaCount = document.getElementById('sebhaCount');
    const sebhaText = document.getElementById('sebhaText');
    const sebhaClickBtn = document.getElementById('sebhaClickBtn');
    const sebhaResetBtn = document.getElementById('sebhaResetBtn');
    const sebhaSelect = document.getElementById('sebhaSelect');

    let currentDhikr = getStorage('sebhaDhikr') || 'سبحان الله';
    let currentCount = parseInt(getStorage('sebhaCount_' + currentDhikr)) || 0;

    sebhaSelect.value = currentDhikr;
    sebhaText.textContent = currentDhikr;
    sebhaCount.textContent = currentCount;

    sebhaSelect.addEventListener('change', (e) => {
        currentDhikr = e.target.value;
        sebhaText.textContent = currentDhikr;
        setStorage('sebhaDhikr', currentDhikr);
        currentCount = parseInt(getStorage('sebhaCount_' + currentDhikr)) || 0;
        sebhaCount.textContent = currentCount;
    });

    sebhaClickBtn.addEventListener('click', () => {
        currentCount++;
        sebhaCount.textContent = currentCount;
        setStorage('sebhaCount_' + currentDhikr, currentCount);
        
        sebhaCount.style.transform = 'scale(1.1)';
        setTimeout(() => {
            sebhaCount.style.transform = 'scale(1)';
        }, 100);
    });

    sebhaResetBtn.addEventListener('click', () => {
        if(confirm('هل أنت متأكد من تصفير العداد؟')) {
            currentCount = 0;
            sebhaCount.textContent = currentCount;
            setStorage('sebhaCount_' + currentDhikr, 0);
        }
    });

    // --- Quran and Tafseer Logic ---
    const surahSelect = document.getElementById('surahSelect');
    const loadSurahBtn = document.getElementById('loadSurahBtn');
    const quranLoading = document.getElementById('quranLoading');
    const quranContent = document.getElementById('quranContent');

    // 1. Fetch Surahs List
    fetch('https://api.alquran.cloud/v1/surah')
        .then(res => res.json())
        .then(data => {
            if(data.code === 200) {
                data.data.forEach(surah => {
                    const option = document.createElement('option');
                    option.value = surah.number;
                    option.textContent = `${surah.number}. سورة ${surah.name} - ${surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}`;
                    surahSelect.appendChild(option);
                });
            }
        })
        .catch(err => console.error("Error loading surahs", err));

    // 2. Fetch and Display Surah with Tafseer
    loadSurahBtn.addEventListener('click', async () => {
        const surahId = surahSelect.value;
        if(!surahId) {
            alert("الرجاء اختيار سورة أولاً");
            return;
        }

        quranContent.classList.add('hidden');
        quranLoading.classList.remove('hidden');

        try {
            // Fetch Quran Text (Uthmani)
            const quranRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahId}/quran-uthmani`);
            const quranData = await quranRes.json();
            
            // Fetch Tafseer (Al-Muyassar)
            const tafseerRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahId}/ar.muyassar`);
            const tafseerData = await tafseerRes.json();

            if(quranData.code === 200 && tafseerData.code === 200) {
                const verses = quranData.data.ayahs;
                const tafseerVerses = tafseerData.data.ayahs;
                
                quranContent.innerHTML = `<h3 style="text-align:center; margin-bottom: 20px; font-family:'Amiri'; color: var(--primary); font-size: 2.5rem;">سورة ${quranData.data.name}</h3>`;

                // If not Al-Fatiha, and not Tawbah, add Bismillah
                if(surahId != 1 && surahId != 9) {
                    quranContent.innerHTML += `<div class="verse-text" style="text-align:center; margin-bottom: 30px;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>`;
                }

                verses.forEach((verse, index) => {
                    const tafseerText = tafseerVerses[index].text;
                    // Remove Bismillah from the first verse text if it exists (except Fatiha)
                    let verseText = verse.text;
                    if(surahId != 1 && index === 0 && verseText.startsWith("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ")) {
                        verseText = verseText.replace("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ", "");
                    }

                    quranContent.innerHTML += `
                        <div class="verse-item">
                            <div class="verse-text">
                                ${verseText} <span class="verse-number">${verse.numberInSurah}</span>
                            </div>
                            <div class="tafseer-box">
                                <div class="tafseer-title">التفسير الميسر:</div>
                                ${tafseerText}
                            </div>
                        </div>
                    `;
                });

                quranLoading.classList.add('hidden');
                quranContent.classList.remove('hidden');
            }
        } catch (error) {
            console.error("Error fetching Quran data", error);
            quranLoading.innerHTML = "حدث خطأ أثناء جلب البيانات. يرجى التأكد من اتصالك بالإنترنت.";
        }
    });
});
