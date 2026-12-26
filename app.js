'use strict';

(() => {
  const sample = [
    'Month,Visitors,Signups', 'January,1280,146', 'February,1480,171',
    'March,1390,160', 'April,1840,210', 'May,1780,205',
    'June,2150,256', 'July,1985,231', 'August,2410,292'
  ].join('\n');
  const byId = id => document.getElementById(id);
  const file = byId('file'), csv = byId('csv'), labels = byId('labels');
  const values = byId('values'), type = byId('type'), chart = byId('chart');
  const dataView = byId('data-view'), exportButton = byId('export');
  let data, svg, requestedLoad = 0;

  function render() {
    const labelColumn = Number(labels.value), valueColumn = Number(values.value);
    const labelName = data.headers[labelColumn], valueName = data.headers[valueColumn];
    const points = data.records.map(({ cells }, index) => ({
      label: cells[labelColumn].trim() || 'Row ' + (index + 1),
      value: cells[valueColumn].trim() ? Number(cells[valueColumn]) : null
    }));
    svg = Chart.create(type.value, labelName, valueName, points);
    chart.replaceChildren(svg);
    const blanks = points.filter(point => point.value === null).length;
    byId('chart-status').textContent = points.length.toLocaleString() + ' rows' +
      (blanks ? ' · ' + blanks.toLocaleString() + ' blank values' : '');

    const header = document.createElement('tr');
    for (const name of [labelName, valueName]) {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = name;
      header.append(cell);
    }
    const rows = document.createDocumentFragment();
    for (const { label, value } of points) {
      const row = document.createElement('tr');
      row.insertCell().textContent = label;
      row.insertCell().textContent = value ?? 'Missing';
      rows.append(row);
    }
    dataView.querySelector('thead').replaceChildren(header);
    dataView.querySelector('tbody').replaceChildren(rows);
    dataView.hidden = false;
    exportButton.disabled = false;
  }

  function report(error) {
    byId('load-status').textContent = data ? 'Showing the previous dataset.' : '';
    byId('error').textContent = error.message;
  }

  function load(text, source) {
    try {
      const next = Csv.parse(text);
      const options = next.headers.map((header, index) => [
        next.headers.indexOf(header) === next.headers.lastIndexOf(header) ? header : header + ' (column ' + (index + 1) + ')',
        String(index)
      ]);
      labels.replaceChildren(...options.map(([name, index]) => new Option(name, index)));
      values.replaceChildren(...options.flatMap(([name, index], position) => next.numeric[position] ? [new Option(name, index)] : []));
      labels.selectedIndex = next.numeric.includes(false) ? next.numeric.indexOf(false) : 0;
      const matchingValue = [...values.options].find(option => option.value !== labels.value);
      if (matchingValue) values.value = matchingValue.value;
      data = next;
      byId('settings').disabled = false;
      render();
      byId('error').textContent = '';
      byId('load-status').textContent = 'Loaded ' + source + ' · ' + data.headers.length + ' columns';
    } catch (error) {
      report(error);
    }
  }

  file.addEventListener('change', async () => {
    const selected = file.files[0];
    if (!selected) return;
    file.value = '';
    const request = ++requestedLoad;
    try {
      if (selected.size > Csv.maxSize) throw new Error('Use a CSV under 2 MiB.');
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await selected.arrayBuffer());
      if (request !== requestedLoad) return;
      csv.value = text;
      load(text, selected.name);
    } catch (error) {
      if (request === requestedLoad) report(new Error(
        error instanceof TypeError ? 'Could not read this file as UTF-8 CSV.' : error.message
      ));
    }
  });

  byId('paste').addEventListener('submit', event => {
    event.preventDefault();
    requestedLoad++;
    load(csv.value, 'pasted CSV');
  });
  byId('sample').addEventListener('click', () => {
    requestedLoad++;
    csv.value = sample;
    load(sample, 'sample data');
  });
  byId('settings').addEventListener('change', render);
  exportButton.addEventListener('click', () => {
    const content = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([content], { type: 'image/svg+xml;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = type.value + '-chart.svg';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });

  csv.value = sample;
  load(sample, 'sample data');
})();

