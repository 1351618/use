// ----------------------------
// ползунок
const speedInput = document.getElementById("speed");
const speedValDisplay = document.getElementById("speed-val");

// 1. Инициализация: берем из localStorage или ставим 1.0
const savedSpeed = localStorage.getItem("speed") || "1.0";
speedInput.value = savedSpeed;
speedValDisplay.textContent = savedSpeed;

// 2. Слушатель изменения: обновляем визуально и сохраняем в localStorage
speedInput.addEventListener("input", (e) => {
  const val = e.target.value;
  speedValDisplay.textContent = val;
  localStorage.setItem("speed", val);
});

// ----------------------------
// языки
const allLanguages = ["Русский", "Английский", "Греческий"];
const selects = document.querySelectorAll(".lang-select");

function updateLanguageOptions() {
  // Собираем все выбранные значения, исключая пустые
  const selectedValues = Array.from(selects)
    .map((s) => s.value)
    .filter((val) => val !== "");

  selects.forEach((select) => {
    const currentValue = select.value;

    // Очищаем текущий список
    select.innerHTML = '<option value="">Выберите язык</option>';

    allLanguages.forEach((lang) => {
      // Добавляем, если язык еще не выбран, ИЛИ это текущий выбор данного поля
      if (!selectedValues.includes(lang) || lang === currentValue) {
        const option = document.createElement("option");
        option.value = lang;
        option.textContent = lang;
        if (lang === currentValue) option.selected = true;
        select.appendChild(option);
      }
    });
  });
}

// Слушатели событий
selects.forEach((s) =>
  s.addEventListener("change", () => {
    updateLanguageOptions();
    // Сохраняем выбор в localStorage для каждого select
    localStorage.setItem(s.id, s.value);
  }),
);

// Инициализация при загрузке страницы
selects.forEach((s) => {
  s.value = localStorage.getItem(s.id) || "";
});
updateLanguageOptions();

// ----------------------------
// запуск обучения
document.getElementById("btn1").addEventListener("click", async () => {
  document.getElementById("menu").style.display = "none";
  document.getElementById("load-info").style.display = "block";
  prepareSession([2, 3]);
  const currentSpeed = localStorage.getItem("speed") || "1.0";
  console.log("Текущая скорость:", currentSpeed);
});

async function prepareSession(range) {
  const dataRes = await fetch("./data.json");
  const data = await dataRes.json();

  for (const index of range) {
    const item = data[index];
    console.log(item);

    // Получаем код без "U+" и без лишних нулей
    const code = item.unicode.replace("U+", "").replace(/^0+/, "");
    const digits = code.split("").reverse();

    // Динамический вызов для каждой цифры
    digits.forEach((digit, i) => {
      const group = i + 1;
      console.log(`Воспроизведение: группа ${group}, цифра ${digit}`);

      // Вызываем динамическую функцию, которая берет параметры из цикла
      playSound(group, digit, 0.2, 1.0);
    });

    // Параллельный запуск озвучки
  }
}

// --------------------------------
// воспроизведение милодии
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

async function playSound(group, digit, volume = 1.0, playbackRate = 1.0) {
  const res = await fetch(`./sounds/${group}.${digit}.wav`);
  const buffer = await res.arrayBuffer();
  const audioBuffer = await audioCtx.decodeAudioData(buffer);

  const source = audioCtx.createBufferSource();
  const gainNode = audioCtx.createGain();

  source.buffer = audioBuffer;
  source.playbackRate.value = playbackRate;
  gainNode.gain.value = volume;

  source.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  source.start();
}

// -------------------------
// озвучка текста
/**
 * Функция озвучки текста
 * @param {string} text - текст для озвучивания
 * @param {string} lang - язык (например, "ru-RU")
 * @param {number} rate - скорость (0.1 - 10.0)
 * @param {string} voiceGender - "Male" или "Female"
 * @param {number} volume - громкость (0.0 - 1.0)
 */
// Для реализации одновременного микширования через OfflineAudioContext:

// Заменить speakText: Перестать использовать системный speechSynthesis. Вместо этого использовать API (например, Yandex или Google TTS), которое возвращает аудиоданные (blob/mp3).
async function playAllAtOnce(items, settings) {
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  // Функция получения аудио-буфера для конкретного текста
  const getBuffer = async (text) => {
    // Замени на реальный путь к файлам или API
    const response = await fetch(`./audio/${text}.mp3`);
    const arrayBuffer = await response.arrayBuffer();
    return await audioCtx.decodeAudioData(arrayBuffer);
  };

  // Загружаем все аудио
  const buffers = await Promise.all(items.map((text) => getBuffer(text)));

  // Воспроизводим всё одновременно
  buffers.forEach((buffer) => {
    const source = audioCtx.createBufferSource();
    const gainNode = audioCtx.createGain();

    gainNode.gain.value = settings.volume || 1.0;
    source.buffer = buffer;

    source.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    source.playbackRate.value = settings.rate || 1.0;
    source.start(0);
  });
}
// Загрузка: Получить 3 аудиофайла через fetch для каждого item.

// Декодирование: Преобразовать все 3 файла в AudioBuffer через audioContext.decodeAudioData.

// Сборка: Использовать OfflineAudioContext для суммирования всех трех буферов в одну общую звуковую дорожку.

// Воспроизведение: Передать полученный итоговый буфер в AudioBufferSourceNode и запустить на выход.

// Этот метод превращает текст в один общий «микс», который проигрывается как единое целое.
