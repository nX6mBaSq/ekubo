(() => {
  const grid = document.querySelector('body.cd-glass .cd-groups');
  const ctx = document.createElement('canvas').getContext('2d');
  if (!grid || !ctx) return;
  const entries = Array.from(grid.querySelectorAll('.cd-label')).map(label => {
    const lines = [...label.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    return {label, lines: lines.map(node => {
      const mark = document.createElement('span');
      mark.className = 'cd-label-baseline';
      mark.setAttribute('aria-hidden', 'true');
      node.after(mark);
      return {text: node.textContent.trim(), mark};
    })};
  });
  function align() {
    const values = entries.map(({label, lines}) => {
      const box = label.getBoundingClientRect();
      const style = getComputedStyle(label);
      ctx.font = style.fontStyle + ' ' + style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
      let top = Infinity, bottom = -Infinity;
      for (const {text, mark} of lines) {
        const meta = ctx.measureText(text);
        const up = meta.actualBoundingBoxAscent, down = meta.actualBoundingBoxDescent;
        if (!Number.isFinite(up) || !Number.isFinite(down) || up + down <= 0) continue;
        const baseline = mark.getBoundingClientRect().top - box.top;
        top = Math.min(top, baseline - up);
        bottom = Math.max(bottom, baseline + down);
      }
      const offset = Number.isFinite(top) && Number.isFinite(bottom)
        ? Math.max(-3, Math.min(4, (box.height - top - bottom) / 2))
        : 1;
      return [label, Math.round(offset * 4) / 4];
    });
    for (const [label, value] of values) label.style.setProperty('--cd-label-ink-offset', value + 'px');
  }
  let frame;
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(align);
  }
  schedule();
  document.fonts?.ready.then(schedule);
  addEventListener('resize', schedule, {passive:true});
})();
