'use strict';

const Csv = (() => {
  const maxRows = 5000;
  const maxSize = 2 * 1024 * 1024;

  function parse(input) {
    if (input.length > maxSize) throw new Error('Use a CSV under 2 MiB.');
    if (/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/u.test(input)) {
      throw new Error('Remove unsupported control characters from the CSV.');
    }
    const records = [];
    let record = [], field = '', state = 'start', touched = false;
    let line = 1, recordLine = 1;
    const source = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');

    function endField() {
      if (record.length === 200) throw new Error('Use at most 200 columns.');
      record.push(field);
      field = '';
      state = 'start';
    }

    function endRecord() {
      if (touched) {
        endField();
        records.push({ cells: record, line: recordLine });
        if (records.length > maxRows + 1) throw new Error('Use at most 5,000 data rows.');
      }
      touched = false;
      record = [];
      recordLine = line + 1;
    }

    for (const char of source) {
      if (state === 'quoted') {
        if (char === '"') state = 'closed';
        else field += char;
      } else if (char === '\n') {
        endRecord();
      } else {
        touched = true;
        if (char === ',') {
          endField();
        } else if (char === '"' && state === 'closed') {
          field += '"';
          state = 'quoted';
        } else if (char === '"' && state === 'start') {
          state = 'quoted';
        } else if (char === '"' || state === 'closed') {
          throw new Error('Unexpected character near a quote on line ' + line + '.');
        } else {
          field += char;
          state = 'plain';
        }
      }
      if (char === '\n') line++;
    }
    if (state === 'quoted') throw new Error('Unclosed quoted field beginning in the record on line ' + recordLine + '.');
    endRecord();
    if (records.length < 2) throw new Error('Enter a header and at least one data row.');

    const headers = records.shift().cells.map(header => header.trim());
    if (headers.length < 2 || headers.some(header => !header)) {
      throw new Error('The header needs at least two columns, each with a name.');
    }
    for (const row of records) {
      if (row.cells.length !== headers.length) {
        throw new Error('Line ' + row.line + ' has ' + row.cells.length + ' fields. Expected ' + headers.length + '.');
      }
    }
    const numeric = headers.map((_, column) => {
      let hasValue = false;
      for (const row of records) {
        const cell = row.cells[column].trim();
        if (!cell) continue;
        if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(cell) ||
            !Number.isFinite(Number(cell))) return false;
        hasValue = true;
      }
      return hasValue;
    });
    if (!numeric.some(Boolean)) throw new Error('Include a numeric column containing numbers or blank cells.');
    return { headers, records, numeric };
  }

  return { parse, maxSize };
})();


