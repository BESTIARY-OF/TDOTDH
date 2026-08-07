#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const STATIC_FILES = [
  'index.html',
  'styles.css',
  'app.js',
  'search-worker.js',
  'family-steering.js',
  'favicon.svg',
  'AGENT_CONTINUITY.md',
  'data/agent-continuity.json'
];

function usage() {
  console.log([
    'Package a downloaded TDOTDH portable export with the static web app.',
    '',
    'Usage:',
    '  node scripts/package-opinionated-pack.js --bank <export.json> --out <directory>',
    '',
    'Options:',
    '  --bank    JSON produced by the app\'s “Export + bank” action (required)',
    '  --out     output directory to create (required)',
    '  --source  app directory (defaults to this web-designer-v1 directory)',
    '  --help    show this message'
  ].join('\n'));
}

function parseArgs(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--help' || token === '-h') options.help = true;
    else if (token.startsWith('--')) {
      const key = token.slice(2);
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) throw new Error(`Missing value for --${key}`);
      options[key] = value;
      index += 1;
    } else throw new Error(`Unknown argument: ${token}`);
  }
  return options;
}

function readJson(filename) {
  try {
    return JSON.parse(fs.readFileSync(filename, 'utf8'));
  } catch (error) {
    throw new Error(`Could not read JSON ${filename}: ${error.message}`);
  }
}

function validateExport(exportRecord) {
  if (!exportRecord || typeof exportRecord !== 'object') throw new Error('The bank export must be a JSON object.');
  if (exportRecord.schema !== 'tdotdh-portable-export/v1') throw new Error(`Unsupported export schema: ${exportRecord.schema || 'missing'}.`);
  if (!exportRecord.catalog?.id || !exportRecord.catalog?.area) throw new Error('The bank export is missing catalog metadata.');
  if (!exportRecord.preset?.id || !Array.isArray(exportRecord.preset?.pieces)) throw new Error('The bank export is missing its preset definition.');
  if (!Number.isInteger(Number(exportRecord.preset.centroidId))) throw new Error('The bank export is missing its centroid choice.');
  if (!Array.isArray(exportRecord.dynamic?.snapshots)) throw new Error('Use “Export + bank” so the dynamic arrangement bank is included.');
  return exportRecord;
}

function copyStaticApp(sourceDir, outputDir) {
  for (const relativeName of STATIC_FILES) {
    const source = path.join(sourceDir, relativeName);
    if (!fs.existsSync(source)) throw new Error(`Static app file is missing: ${source}`);
    fs.copyFileSync(source, path.join(outputDir, relativeName));
  }
}

function packagePack(options) {
  const sourceDir = path.resolve(options.source || path.resolve(__dirname, '..'));
  const bankPath = path.resolve(options.bank);
  const outputDir = path.resolve(options.out);
  const exportRecord = validateExport(readJson(bankPath));
  fs.mkdirSync(outputDir, { recursive: true });
  const dataDir = path.join(outputDir, 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  copyStaticApp(sourceDir, outputDir);

  const bankFilename = `${exportRecord.preset.id}-bank.json`;
  fs.copyFileSync(bankPath, path.join(dataDir, bankFilename));
  const snapshots = exportRecord.dynamic.snapshots;
  const packManifest = {
    schema: 'tdotdh-agent-pack/v1',
    packId: exportRecord.pack?.id || 'tdotdh-opinionated-field-guide',
    createdAt: new Date().toISOString(),
    app: {
      source: 'TDOTDH/prototypes/web-designer-v1',
      staticFiles: STATIC_FILES,
      serve: 'python -m http.server 5174 --bind 0.0.0.0'
    },
    dataset: {
      provenance: exportRecord.pack?.provenance || {
        islandOf: 'SEDLEC-00Q',
        bestiaryOf: 'QADENCE_TESSEL',
        collectedBy: 'OTTOBOT'
      },
      reference: exportRecord.pack?.reference || exportRecord.preset?.island?.reference || 'graph-paper-prototype',
      directionalHints: exportRecord.pack?.directionalHints || exportRecord.preset?.island?.directionalHints || {},
      catalog: exportRecord.catalog,
      preset: exportRecord.preset,
      centroidId: Number(exportRecord.preset.centroidId),
      pieceCount: exportRecord.preset.pieces.length,
      searchProfile: exportRecord.pack?.searchProfile || {
        ...(exportRecord.dynamic.searchSettings || {}),
        familySteering: exportRecord.dynamic.familySteering || {}
      }
    },
    bank: {
      filename: `data/${bankFilename}`,
      schema: exportRecord.schema,
      arrangementCount: snapshots.length,
      exportedAt: exportRecord.exportedAt || null,
      includes: ['arrangement signatures', 'search progress', 'family steering', 'search settings', 'piece colors']
    },
    install: {
      step1: 'Run the serve command from this directory.',
      step2: 'Open http://127.0.0.1:5174/ in the receiving agent browser.',
      step3: `Choose Method > Import JSON and select data/${bankFilename}.`,
      step4: 'Reload once after import; the arrangement bank should remain available offline.'
    }
  };
  fs.writeFileSync(path.join(outputDir, 'pack-manifest.json'), `${JSON.stringify(packManifest, null, 2)}\n`);
  fs.writeFileSync(path.join(outputDir, 'README.md'), [
    `# ${packManifest.packId}`,
    '',
    'Portable TDOTDH field-guide pack containing the static app and an opinionated dataset export.',
    '',
    '## Run',
    '',
    '```text',
    packManifest.app.serve,
    '```',
    '',
    'Open `http://127.0.0.1:5174/`, then choose **Method → Import JSON** and select the bank listed below.',
    '',
    `- Catalog: \`${packManifest.dataset.catalog.id}\``,
    `- Island source: \`island-of/${packManifest.dataset.provenance.islandOf}\``,
    `- Directional hints: \`${packManifest.dataset.reference}\` reference (${Object.keys(packManifest.dataset.directionalHints).length} saved)`,
    `- Bestiary collection: \`bestiary-of/${packManifest.dataset.provenance.bestiaryOf}/of/${packManifest.dataset.provenance.collectedBy}\``,
    `- Preset: \`${packManifest.dataset.preset.id}\``,
    `- Centroid: \`#${String(packManifest.dataset.centroidId).padStart(2, '0')}\``,
    `- Arrangements in bank: ${packManifest.bank.arrangementCount}`,
    `- Bank file: \`${packManifest.bank.filename}\``,
    '',
    'The app and catalog/preset are the static class layer. The JSON bank is the dynamic instance layer: captured arrangements, progress, family steering, search settings, and piece colors.',
    ''
  ].join('\n'));
  return packManifest;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) { usage(); return; }
  if (!options.bank || !options.out) { usage(); throw new Error('--bank and --out are required.'); }
  const manifest = packagePack(options);
  console.log(JSON.stringify({ output: path.resolve(options.out), arrangementCount: manifest.bank.arrangementCount, centroidId: manifest.dataset.centroidId }, null, 2));
}

if (require.main === module) {
  try { main(); } catch (error) { console.error(`packaging failed: ${error.message}`); process.exitCode = 1; }
}

module.exports = { STATIC_FILES, packagePack, validateExport };
