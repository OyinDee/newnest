import ts from 'typescript';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configPath = ts.findConfigFile(root, ts.sys.fileExists, 'tsconfig.json');
if (!configPath) {
  console.log('FAIL: tsconfig.json not found');
  process.exit(1);
}

const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, path.dirname(configPath));

const host = {
  getScriptFileNames: () => parsed.fileNames,
  getScriptVersion: () => '1',
  getScriptSnapshot: (fileName) => {
    if (!ts.sys.fileExists(fileName)) return undefined;
    return ts.ScriptSnapshot.fromString(ts.sys.readFile(fileName));
  },
  getCurrentDirectory: () => root,
  getCompilationSettings: () => parsed.options,
  getDefaultLibFileName: (options) => ts.getDefaultLibFilePath(options),
  fileExists: ts.sys.fileExists,
  readFile: ts.sys.readFile,
  readDirectory: ts.sys.readDirectory,
  directoryExists: ts.sys.directoryExists,
  getDirectories: ts.sys.getDirectories,
};

const service = ts.createLanguageService(host);
const target = path.join(root, 'src', 'users', 'users.service.ts');
const source = ts.sys.readFile(target);
const marker = 'this.users.';
const markerIndex = source.indexOf(marker);

if (markerIndex === -1) {
  console.log('FAIL: marker not found in users.service.ts');
  process.exit(1);
}

const position = markerIndex + marker.length;
const completions = service.getCompletionsAtPosition(target, position, {});
const names = completions ? completions.entries.map((e) => e.name) : [];
const expected = ['findOne', 'find', 'save', 'create', 'update', 'remove'];
const missing = expected.filter((name) => !names.includes(name));

console.log('TS version:', ts.version);
console.log('Completion entries at this.users.:', names.length);
console.log('Includes expected repository methods:', missing.length === 0 ? 'YES' : 'NO (missing ' + missing.join(', ') + ')');

if (missing.length > 0) {
  console.log('Sample:', names.slice(0, 30).join(', '));
  process.exit(1);
}

const quickInfo = service.getQuickInfoAtPosition(target, position - 1);
console.log('Hover type at this.users:', ts.displayPartsToString(quickInfo?.displayParts || []).replace(/\s+/g, ' '));
console.log('PASS: TypeScript completions are available for the project');
