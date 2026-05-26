document.getElementById("btn1").addEventListener("click", async () => {
  document.getElementById("menu").style.display = "none";
  document.getElementById("load-info").style.display = "block";
  prepareSession([0, 1, 2]);

  // генератор звука
  const ac = new AudioContext();
  Soundfont.instrument(ac, "violin").then((violin) => {
    violin.play("E4");
  });
});

async function prepareSession(range) {
  // подгружаем файлы
  const [dataRes, soundsRes] = await Promise.all([
    fetch("./data.json"),
    fetch("./sounds.json"),
  ]);
  const data = await dataRes.json();
  const sounds = await soundsRes.json();

  //   переданный массив обрабатываем по 1
  for (const index of range) {
    const item = data[index];
    console.log(item);

    // получаем полные данные
    const code = item.unicode.replace("U+", "");
    const digits = code.replace(/^0+/, "").split("");
    console.log(digits);

    // поллучаем данные аудио
    const reversed = digits.reverse();
    reversed.forEach((digit, i) => {
      const group = String(i + 1);
      const sound = sounds[group][digit];
      console.log(`группа ${group}, цифра ${digit}:`, sound);
    });
  }
}
