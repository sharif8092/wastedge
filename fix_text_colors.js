import fs from 'fs';
import path from 'path';

function fixFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf-8');
  content = content.replace(/dark:text-gray-900 dark:text-white/g, 'dark:text-white');
  content = content.replace(/dark:text-gray-950 dark:text-gray-100/g, 'dark:text-gray-100');
  content = content.replace(/dark:bg-emerald-400 dark:bg-emerald-500/g, 'dark:bg-emerald-500');
  // text-gray-900 dark:text-white is standard, but some are dark:text-gray-900 dark:text-white
  fs.writeFileSync(filePath, content);
}

const files = [
  'src/components/pages/HomePage.tsx',
  'src/components/pages/AboutPage.tsx',
  'src/components/pages/RatesPage.tsx',
  'src/components/pages/TermsPage.tsx',
  'src/components/LandingPage.tsx'
];

files.forEach(fixFile);
console.log('Fixed text corruptions.');
