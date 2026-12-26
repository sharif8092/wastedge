import fs from 'fs';

function fixFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Fix hover text colors in LandingPage.tsx
  content = content.replace(/dark:hover:text-gray-900 dark:text-white/g, 'dark:hover:text-white');
  
  // Fix missing dark:hover in RatesPage and others
  content = content.replace(/hover:bg-gray-50 dark:bg-white\/10 hover:text-gray-900 dark:text-white/g, 'hover:bg-gray-50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white');
  
  // Fix any other `hover:text-gray-900 dark:text-white` missing dark:hover:text-white
  content = content.replace(/hover:text-gray-900 dark:text-white/g, 'hover:text-gray-900 dark:text-white dark:hover:text-white');
  // Avoid duplicating dark:hover:text-white if it already exists
  content = content.replace(/dark:text-white dark:hover:text-white/g, 'dark:text-white');
  
  fs.writeFileSync(filePath, content);
}

const files = [
  'src/components/LandingPage.tsx',
  'src/components/pages/HomePage.tsx',
  'src/components/pages/AboutPage.tsx',
  'src/components/pages/RatesPage.tsx',
  'src/components/pages/TermsPage.tsx'
];

files.forEach(fixFile);
console.log('Fixed hover text conflicts.');
