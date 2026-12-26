'use strict';

const Chart = (() => {
  const colors = { ink: '#173a32', muted: '#41645a', grid: '#cbded7', accent: '#087561' };
  const format = new Intl.NumberFormat('en', { maximumSignificantDigits: 4 });
  const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 });

  function create(type, labelName, valueName, points) {
    function element(tag, attributes = {}, content) {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
      if (content !== undefined) node.textContent = content;
      return node;
    }

    const width = 800, height = 445, left = 105, right = 764, top = 77, bottom = 343;
    const step = (right - left) / points.length;
    const numbers = points.map(point => point.value).filter(value => value !== null);
    const low = Math.min(0, ...numbers), high = Math.max(0, ...numbers);
    const scale = Math.max(Math.abs(low), Math.abs(high)) || 1;
    const min = low / scale, max = high / scale || (low === 0 ? 1 : 0);
    const x = index => left + step * (index + .5);
    const y = value => bottom - (bottom - top) * ((value - min) / (max - min));
    const title = valueName + ' by ' + labelName;
    const svg = element('svg', {
      viewBox: '0 0 ' + width + ' ' + height, width, height,
      role: 'img', 'aria-labelledby': 'svg-title svg-description',
      'font-family': 'system-ui, sans-serif'
    });
    const shorten = (value, limit) => {
      const chars = [...value.replace(/\s+/g, ' ').trim()];
      return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : chars.join('');
    };
    svg.append(
      element('title', { id: 'svg-title' }, title),
      element('desc', { id: 'svg-description' }, (type === 'bar' ? 'Bar' : 'Line') + ' chart with ' + numbers.length + ' values in CSV row order.'),
      element('rect', { width, height, fill: '#f7fbf9' }),
      element('text', { x: 28, y: 38, fill: colors.ink, 'font-size': 22, 'font-weight': 700 }, shorten(title, 48))
    );

    for (let tick = 0; tick <= 4; tick++) {
      const ratio = tick / 4;
      const value = min * (1 - ratio) + max * ratio;
      const position = y(value);
      const actual = value * scale;
      const label = actual && (Math.abs(actual) < .001 || Math.abs(actual) >= 1e12)
        ? actual.toExponential(2) : compact.format(actual);
      svg.append(
        element('line', { x1: left, x2: right, y1: position, y2: position, stroke: colors.grid }),
        element('text', { x: left - 10, y: position + 4, 'text-anchor': 'end', fill: colors.muted, 'font-size': 13 }, label)
      );
    }
    svg.append(element('line', { x1: left, x2: right, y1: y(0), y2: y(0), stroke: colors.muted }));

    let path = '', connected = false;
    const marks = element('g');
    const labelStride = Math.ceil(points.length / 7);
    points.forEach(({ label, value }, index) => {
      const center = x(index);
      if (index % labelStride === 0) {
        svg.append(element('text', { x: center, y: 367, 'text-anchor': 'middle', fill: colors.muted, 'font-size': 12 }, shorten(label, 12)));
      }
      if (value === null) {
        connected = false;
        return;
      }
      const position = y(value / scale);
      let mark;
      if (type === 'bar') {
        const barWidth = Math.min(step * .66, 56);
        mark = element('rect', {
          x: center - barWidth / 2, y: Math.min(position, y(0)), width: barWidth,
          height: Math.max(1, Math.abs(position - y(0))), rx: Math.min(3, barWidth / 3), fill: colors.accent
        });
      } else {
        path += (connected ? ' L ' : ' M ') + center + ' ' + position;
        connected = true;
        mark = element('circle', { cx: center, cy: position, r: points.length > 150 ? 1.5 : 3.5, fill: colors.accent });
      }
      mark.append(element('title', {}, label + ' · ' + format.format(value)));
      marks.append(mark);
    });
    if (path) svg.append(element('path', { d: path, fill: 'none', stroke: colors.accent, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    svg.append(marks, element('text', {
      x: (left + right) / 2, y: 414, 'text-anchor': 'middle', fill: colors.ink, 'font-size': 14, 'font-weight': 650
    }, shorten(labelName, 48)));
    return svg;
  }

  return { create };
})();

