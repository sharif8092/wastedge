import fs from 'fs';

const files = [
  'src/components/pages/HomePage.tsx',
  'src/components/pages/AboutPage.tsx',
  'src/components/pages/RatesPage.tsx',
  'src/components/pages/TermsPage.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf-8');

  // Fix opacities on brand-green-600
  // "bg-brand-green-600 dark:bg-emerald-500/5" -> "bg-brand-green-600/5 dark:bg-emerald-500/5"
  content = content.replace(/bg-brand-green-600 dark:bg-emerald-500\/([0-9]+)/g, 'bg-brand-green-500/$1 dark:bg-emerald-500/$1');

  // "shadow-brand-green-600 dark:shadow-[0_0_20px_rgba(16,185,129,0.3)]"
  // shadow-brand-green-600 is invalid tailwind without a size, it should be shadow-lg shadow-brand-green-600/20
  
  // Fix the messy button in HomePage:
  content = content.replace(/bg-brand-green-600 hover:bg-brand-green-700 text-white dark:bg-brand-green-600 dark:bg-emerald-500 dark:hover:bg-brand-green-700 dark:bg-emerald-400 dark:text-gray-950/g, 'bg-brand-green-600 hover:bg-brand-green-700 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-gray-950');
  
  // Another messy button in RatesPage:
  content = content.replace(/bg-brand-green-600 dark:bg-emerald-500 text-gray-950 font-black text-sm rounded-xl shadow-\[0_0_20px_rgba\(16,185,129,0\.3\)\] hover:bg-brand-green-700 dark:bg-emerald-400/g, 'bg-brand-green-600 text-white dark:bg-emerald-500 dark:text-gray-950 font-black text-sm rounded-xl shadow-lg shadow-brand-green-600/30 dark:shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:bg-brand-green-700 dark:hover:bg-emerald-400');

  // In RatesPage, the search input focus ring might be messed up
  
  // About Page stats borders
  content = content.replace(/hover:border-brand-green-200 dark:border-emerald-500\/20/g, 'hover:border-brand-green-300 dark:hover:border-emerald-500/20');
  
  // Also check "dark:hover:border-emerald-500/30" which lost the dark:hover part
  content = content.replace(/hover:border-brand-green-300 dark:border-emerald-500\/30/g, 'hover:border-brand-green-300 dark:hover:border-emerald-500/30');

  // Fix stray text colors in AboutPage
  content = content.replace(/text-gray-600 dark:text-gray-500 dark:text-gray-400/g, 'text-gray-500 dark:text-gray-400');
  
  // Fix group-hover missing opacity in AboutPage
  // group-hover:bg-brand-green-600 dark:bg-emerald-500/10 -> group-hover:bg-brand-green-100 dark:group-hover:bg-emerald-500/10
  content = content.replace(/group-hover:bg-brand-green-600 dark:bg-emerald-500\/10/g, 'group-hover:bg-brand-green-100 dark:group-hover:bg-emerald-500/10');
  
  // Fix text colors inside group-hover in AboutPage
  // group-hover:text-brand-green-700 dark:text-emerald-400
  content = content.replace(/group-hover:text-brand-green-700 dark:text-emerald-400/g, 'group-hover:text-brand-green-700 dark:group-hover:text-emerald-400');

  fs.writeFileSync(file, content);
  console.log(`Cleaned up hover effects in ${file}`);
});
