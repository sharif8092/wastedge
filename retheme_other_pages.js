import fs from 'fs';
import path from 'path';

const files = [
  'src/components/pages/AboutPage.tsx',
  'src/components/pages/RatesPage.tsx',
  'src/components/pages/TermsPage.tsx',
  'src/components/pages/SubdomainsPage.tsx' // Add this one too just in case
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  
  let content = fs.readFileSync(file, 'utf-8');

  // Colors & text
  content = content.replace(/bg-\[\#050505\]/g, 'bg-white dark:bg-[#050505]');
  content = content.replace(/text-gray-100/g, 'text-gray-900 dark:text-gray-100');
  content = content.replace(/text-white/g, 'text-gray-900 dark:text-white');
  content = content.replace(/text-gray-400/g, 'text-gray-500 dark:text-gray-400');
  content = content.replace(/text-gray-500/g, 'text-gray-600 dark:text-gray-500');
  content = content.replace(/text-gray-300/g, 'text-gray-700 dark:text-gray-300');
  content = content.replace(/text-gray-200/g, 'text-gray-900 dark:text-gray-200');

  // Backgrounds
  content = content.replace(/bg-\[\#0a0a0a\]/g, 'bg-gray-50 dark:bg-[#0a0a0a]');
  content = content.replace(/bg-\[\#111\]/g, 'bg-white dark:bg-[#111]');
  content = content.replace(/bg-\[\#151515\]/g, 'bg-gray-50 dark:bg-[#151515]');
  content = content.replace(/hover:bg-\[\#151515\]/g, 'hover:bg-gray-50 dark:hover:bg-[#151515]');
  content = content.replace(/bg-emerald-950\/20/g, 'bg-brand-green-50 dark:bg-emerald-950/20');
  content = content.replace(/bg-\[\#0f0f0f\]/g, 'bg-white dark:bg-[#0f0f0f]');
  content = content.replace(/bg-emerald-950\/50/g, 'bg-brand-green-100 dark:bg-emerald-950/50');

  // Emeralds
  content = content.replace(/text-emerald-400/g, 'text-brand-green-700 dark:text-emerald-400');
  content = content.replace(/text-emerald-500/g, 'text-brand-green-600 dark:text-emerald-500');
  content = content.replace(/text-emerald-300/g, 'text-brand-green-800 dark:text-emerald-300');
  content = content.replace(/bg-emerald-400/g, 'bg-brand-green-700 dark:bg-emerald-400');
  content = content.replace(/bg-emerald-500/g, 'bg-brand-green-600 dark:bg-emerald-500');
  
  content = content.replace(/border-emerald-800\/50/g, 'border-brand-green-200 dark:border-emerald-800/50');
  content = content.replace(/border-emerald-500\/30/g, 'border-brand-green-300 dark:border-emerald-500/30');
  content = content.replace(/hover:border-emerald-500\/30/g, 'hover:border-brand-green-300 dark:hover:border-emerald-500/30');
  content = content.replace(/border-emerald-900\/30/g, 'border-brand-green-200 dark:border-emerald-900/30');
  content = content.replace(/border-emerald-500\/20/g, 'border-brand-green-200 dark:border-emerald-500/20');
  content = content.replace(/hover:border-emerald-500\/20/g, 'hover:border-brand-green-300 dark:hover:border-emerald-500/20');

  // White / borders
  content = content.replace(/border-white\/5/g, 'border-gray-200 dark:border-white/5');
  content = content.replace(/border-white\/10/g, 'border-gray-200 dark:border-white/10');
  content = content.replace(/bg-white\/5/g, 'bg-white dark:bg-white/5');
  content = content.replace(/bg-white\/10/g, 'bg-gray-50 dark:bg-white/10');

  // Gradients
  content = content.replace(/bg-gradient-to-r from-emerald-400 to-teal-300/g, 'bg-gradient-to-r from-brand-green-700 to-brand-green-500 dark:from-emerald-400 dark:to-teal-300');

  // Re-adjust
  content = content.replace(/text-gray-900 dark:text-gray-900 dark:text-white/g, 'text-gray-900 dark:text-white');
  content = content.replace(/text-gray-600 dark:text-gray-600 dark:text-gray-500/g, 'text-gray-600 dark:text-gray-500');

  // Form inputs etc inside RatesPage or TermsPage if any
  content = content.replace(/bg-\[\#111111\]/g, 'bg-white dark:bg-[#111111]');

  fs.writeFileSync(file, content);
  console.log(`Processed ${file}`);
});
