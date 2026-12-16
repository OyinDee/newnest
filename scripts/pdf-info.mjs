import fs from 'node:fs';

const file = process.argv[2];
const text = fs.readFileSync(file, 'latin1');
const pages = (text.match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log('pages:', pages);
console.log('complete:', text.trimEnd().endsWith('%%EOF'));
