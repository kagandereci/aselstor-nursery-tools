# Aselstor Nursery Tools

**Aselstor Community Edition** · [Interactive demo](https://aselstor-community.brightjam14.chatgpt.site/?demo=1) · [Source code](https://github.com/kagandereci/aselstor-nursery-tools/tree/community-edition) · [Commercial platform at Aselstor.com](https://aselstor.com/)

The demo runs the GPL-3.0-only Community Edition with sample data. Try a sale, check the remaining stock and print a QR label. The commercial platform is separate and shares no customer data with the demo.

[English](README.md) · [Türkçe](README.tr.md) · [MIT](LICENSE)

Check plant height and stem diameter before importing a nursery spreadsheet. Normalize mixed units, flag invalid records and generate QR labels locally. No account, server or network access is needed after installation.

[Try stock validation](https://aselstor-nursery-tools.brightjam14.chatgpt.site/?lang=en#stock) · [Print QR labels](https://aselstor-nursery-tools.brightjam14.chatgpt.site/?lang=en#qr) · [Report a field experience](https://github.com/kagandereci/aselstor-nursery-tools/issues/new?template=experience.md)

![Aselstor Nursery Tools · CSV](docs/stock.png)

## Prepare stock for bulk import

[Open the tool](https://aselstor-nursery-tools.brightjam14.chatgpt.site/), switch to English and replace the question mark in the example. Paste an Excel range with headers or open UTF-8 CSV. Supply species and quantity, optionally one company species name per line for matching. No account access. Up to 1,000 lots and 256,000 bytes. Repeats are flagged and retained. Invalid rows are excluded. Blank units and stages default to adet and SATISA_HAZIR. Review the CSV and test a small batch in Aselstor before importing. QR labels use a separate code and size list.

```js
import { prepareStock } from "./src/index.js";
const { rows, valid, csv } = prepareStock("species;quantity\nDefne;10", "Defne");
```

## Print labels without installing Node.js

[Download the offline tool](https://github.com/kagandereci/aselstor-nursery-tools/raw/refs/heads/main/dist/Aselstor-Nursery-Tools.html) and open the saved HTML in a modern browser. If your browser shows source text, use Save As with the .html extension. Select English, try the sample or open a UTF-8 CSV, then choose Print labels. Turn off browser headers and footers for A4. Each code contains only the plant identifier. Review the preview and scan a test label before printing a full batch.

The offline tool accepts 200 records and 256,000 bytes per file. It reads semicolon, comma and tab delimiters. Edit the text and press Validate to refresh the preview. Error numbers count logical records including the header. Only valid records appear in the export. For privacy, no data is sent to an external QR service. The browser may keep local form history and downloaded files.

Run `npm run build` after installation to reproduce the standalone file in dist. The library also exports `exportCsv(valid, "en-US")` for validated rows. Output uses UTF-8 BOM, semicolons and centimetres. A leading apostrophe protects formula-like codes in spreadsheets and changes those identifiers in the export. QR labels preserve original codes. Import the code column as text to preserve leading zeroes.

## Quick start

Use Node.js 20 or newer. Run from the project root.

```sh
npm ci --ignore-scripts
npm test
npm run demo
```

The [example](examples/plants.csv) contains two valid records and a deliberately reversed range. The demo reports the error at record 4 and overwrites examples/preview.svg with the first valid code. Use synthetic data for shared screenshots. QR codes are readable by anyone with a scanner.

## JavaScript API

```js
import { parseRange, formatRange, convertLength, validateCsv, qrSvg } from './src/index.js'

const height = parseRange('80 cm – 1 m') // { min: 80, max: 100, unit: 'cm' }
formatRange(parseRange('8-12 mm'), 'en-US') // 0.8–1.2 cm
convertLength(1, 'ft', 'cm') // 30.48
const { valid, errors } = validateCsv('code;height\nA;1,5-2 m')
const svg = await qrSvg(valid[0].code)
```

- parseRange accepts a single value or two bounds with at least one unit. A shared unit applies to both ends. The second argument sets output units (default cm). Use mm, cm, m, in or ft. A comma or dot marks decimals. Thousands separators are unsupported. Blank, dash, Belirtilmedi and unspecified return null. Malformed or reversed ranges throw.
- validateCsv accepts UTF-8 text. Use code and at least one of height or diameter. Turkish aliases are kod, boy and çap. The default delimiter is a semicolon. Pass a comma or tab as argument two for other files. Quote decimal commas in comma-delimited files. Duplicate codes are case sensitive, with the first occurrence reserving the code. Record numbers include the header and exclude blank lines. Errors include record, field and reason. Invalid headers, broken quoting, empty files and oversized inputs throw. Limit input to 2 million characters and records to 16 KiB of plain ASCII.
- qrSvg returns a Promise for SVG text. The input limit is 512 UTF-8 bytes. The label contains exactly the supplied text. No external QR service is used.

## Contributing

Include a minimal synthetic input, expected units and a regression test. Run npm test before submitting. Keep customer identifiers, proprietary data and credentials out of issues and fixtures. Dependencies retain their respective licenses.
