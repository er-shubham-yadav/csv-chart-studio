# CSV Chart Studio

Open **index.html** directly in a current desktop or mobile browser. No server, installation, dependencies, or internet connection are required. Files and pasted text are processed in memory on your device.

## Make a chart

1. Open a UTF-8 CSV file, paste CSV and choose **Load pasted CSV**, or choose **Load sample**. The example is already loaded when the page opens.
2. Choose a label column, a numeric column, and **Bar** or **Line**.
3. Use **View chart data** for the full labels and values, and **Export SVG** to download a standalone vector image.

## CSV format and limits

- Use comma-separated fields and a named header row with at least two columns. Each row must have the same field count. Empty lines are skipped.
- Double quotes can enclose commas and line breaks. Use two double quotes for a literal quote inside a quoted field.
- Numeric columns accept plain decimals and scientific notation. Currency symbols, thousands separators, and percentages require cleanup first. Blank values leave gaps. Blank labels use their data row number.
- The app supports up to 5,000 data rows, 200 columns, and 2 MiB for files. Pasted text is capped at 2,097,152 UTF-16 code units.
- Charts show one numeric series, preserve CSV row order, and use a linear scale that includes zero. Long labels are shortened and dense charts show fewer axis labels. On narrow screens, scroll the chart horizontally.
- If a new load fails, the last valid chart remains available. Reloading the page resets it to the sample.

## Project files

- **index.html** and **style.css** define the interface and responsive layout.
- **csv.js** parses and validates CSV. **chart.js** builds the SVG. **app.js** wires up sample data, input, chart controls, the data table, and export.

## Local smoke test

Open the page, switch to Line, select Signups, and export the SVG. Open the downloaded file to verify it renders independently. Paste the example below and check that the label retains its comma and quotes, the blank leaves a gap, and the negative value appears below zero. Then remove the closing quote and attempt to load it again. The page should report the error and keep the previous chart.

```csv
Region,Change
"North, ""West""",12.5
Central,
South,-4
```

## Online demo

[Open CSV Chart Studio](https://er-shubham-yadav.github.io/csv-chart-studio/)

## Feedback

[Open an issue](https://github.com/er-shubham-yadav/csv-chart-studio/issues) to report a bug or suggest an improvement. Include steps, expected and actual results, and a small non-sensitive CSV if useful.
