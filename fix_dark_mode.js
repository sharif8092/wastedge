import fs from 'fs';

let content = fs.readFileSync('src/components/pages/HomePage.tsx', 'utf-8');

// Fix dark mode root background corruption
content = content.replace(/selection:bg-brand-green-500\/30 dark:bg-emerald-500\/30/g, 'selection:bg-brand-green-500/30 dark:selection:bg-emerald-500/30');

// Fix Live Scrap Rates button corruption
content = content.replace(/bg-white dark:bg-white dark:bg-white\/5/g, 'bg-white dark:bg-white/5');
content = content.replace(/border-gray-200 dark:border-gray-200 dark:border-white\/10/g, 'border-gray-200 dark:border-white/10');

// Fix any other `dark:bg-white` that is not supposed to be there
content = content.replace(/dark:bg-white dark:bg-white\/5/g, 'dark:bg-white/5');
content = content.replace(/dark:border-gray-200 dark:border-white\/10/g, 'dark:border-white/10');

fs.writeFileSync('src/components/pages/HomePage.tsx', content);

// Also check AboutPage.tsx just in case
let aboutContent = fs.readFileSync('src/components/pages/AboutPage.tsx', 'utf-8');
aboutContent = aboutContent.replace(/selection:bg-brand-green-500\/30 dark:bg-emerald-500\/30/g, 'selection:bg-brand-green-500/30 dark:selection:bg-emerald-500/30');
aboutContent = aboutContent.replace(/dark:bg-white dark:bg-white\/5/g, 'dark:bg-white/5');
fs.writeFileSync('src/components/pages/AboutPage.tsx', aboutContent);

// RatesPage.tsx
let ratesContent = fs.readFileSync('src/components/pages/RatesPage.tsx', 'utf-8');
ratesContent = ratesContent.replace(/selection:bg-brand-green-500\/30 dark:bg-emerald-500\/30/g, 'selection:bg-brand-green-500/30 dark:selection:bg-emerald-500/30');
ratesContent = ratesContent.replace(/dark:bg-white dark:bg-white\/5/g, 'dark:bg-white/5');
fs.writeFileSync('src/components/pages/RatesPage.tsx', ratesContent);

// TermsPage.tsx
let termsContent = fs.readFileSync('src/components/pages/TermsPage.tsx', 'utf-8');
termsContent = termsContent.replace(/selection:bg-brand-green-500\/30 dark:bg-emerald-500\/30/g, 'selection:bg-brand-green-500/30 dark:selection:bg-emerald-500/30');
termsContent = termsContent.replace(/dark:bg-white dark:bg-white\/5/g, 'dark:bg-white/5');
fs.writeFileSync('src/components/pages/TermsPage.tsx', termsContent);

console.log('Fixed dark mode corruptions.');
