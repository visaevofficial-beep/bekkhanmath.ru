// сохранение и открытие файла конфигурации инструмента
document.querySelectorAll('.graph-layout').forEach(box => {
  const bar = box.querySelector('.graph-tools'), tool = box.closest('[id^="subpanel-"]')?.id.slice(9);
  const io = () => box.io || box.querySelector('canvas')?.io;
  if (!bar || !tool || tool === 'trigonometry' || !io()) return;
  const button = (label, d, run) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = ICON(d); b.title = label; b.setAttribute('aria-label', label); b.onclick = run;
    return b;
  };
  const file = document.createElement('input');
  file.type = 'file'; file.accept = '.json,application/json'; file.hidden = true;
  file.onchange = async () => {
    const f = file.files[0]; file.value = '';
    if (!f) return;
    const before = io().get();
    try {
      const saved = JSON.parse(await f.text());
      if (saved.tool !== tool) throw new Error('tool');
      io().set(saved.data);
    } catch (e) {
      if (e.message !== 'tool') io().set(before);
      alert(e.message === 'tool' ? 'Этот файл сохранён из другого инструмента.' : 'Не удалось прочитать файл.');
    }
  };
  box.append(file);
  bar.prepend(
    button('Сохранить файл', 'M12 4v11M7 11l5 5 5-5M5 20h14', () => {
      const name = document.getElementById('sub-' + tool)?.getAttribute('aria-label') || tool;
      SAVE_AS(name, new Blob([JSON.stringify({ tool, data: io().get() })], { type: 'application/json' }));
    }),
    button('Открыть файл', 'M12 16V5M7 9l5-5 5 5M5 20h14', () => file.click()));
});
