import fs from 'fs';

let content = fs.readFileSync('src/components/pages/HomePage.tsx', 'utf-8');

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

// Buttons
content = content.replace(/bg-emerald-500 hover:bg-emerald-400 text-gray-950/g, 'bg-brand-green-600 hover:bg-brand-green-700 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-gray-950');
content = content.replace(/bg-white\/5 hover:bg-white\/10 backdrop-blur-md border border-white\/10/g, 'bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 backdrop-blur-md border border-gray-200 dark:border-white/10 shadow-sm dark:shadow-none');
content = content.replace(/hover:border-white\/20/g, 'hover:border-gray-300 dark:hover:border-white/20');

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
content = content.replace(/border-white\/5/g, 'border-gray-100 dark:border-white/5');
content = content.replace(/border-white\/10/g, 'border-gray-200 dark:border-white/10');
content = content.replace(/bg-white\/5/g, 'bg-white dark:bg-white/5');

// Gradients
content = content.replace(/bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500/g, 'bg-gradient-to-r from-brand-green-700 via-brand-green-600 to-brand-green-500 dark:from-emerald-400 dark:via-teal-300 dark:to-emerald-500');
content = content.replace(/bg-gradient-to-br from-emerald-950\/40 to-\[\#0a0a0a\]/g, 'bg-gradient-to-br from-brand-green-50 to-white dark:from-emerald-950/40 dark:to-[#0a0a0a]');
content = content.replace(/bg-gradient-to-r from-transparent via-emerald-500\/20 to-transparent/g, 'bg-gradient-to-r from-transparent via-brand-green-200 dark:via-emerald-500/20 to-transparent');

// Overlays/shadows
content = content.replace(/shadow-\[0_0_15px_rgba\(16,185,129,0.1\)\]/g, 'shadow-sm dark:shadow-[0_0_15px_rgba(16,185,129,0.1)]');
content = content.replace(/shadow-\[0_0_20px_rgba\(16,185,129,0.3\)\]/g, 'shadow-lg shadow-brand-green-600/20 dark:shadow-[0_0_20px_rgba(16,185,129,0.3)]');
content = content.replace(/shadow-\[0_0_30px_rgba\(16,185,129,0.3\)\]/g, 'shadow-xl shadow-brand-green-600/30 dark:shadow-[0_0_30px_rgba(16,185,129,0.3)]');

// Re-adjust specific text instances that got wrong replacement
content = content.replace(/text-gray-900 dark:text-gray-900 dark:text-white/g, 'text-gray-900 dark:text-white');
content = content.replace(/text-gray-600 dark:text-gray-600 dark:text-gray-500/g, 'text-gray-600 dark:text-gray-500');

// Remove white/black from some specific components
content = content.replace(/text-white font-mono/g, 'text-gray-900 dark:text-white font-mono');
content = content.replace(/text-white font-medium/g, 'text-gray-900 dark:text-white font-medium');

fs.writeFileSync('src/components/pages/HomePage.tsx', content);
console.log('HomePage.tsx updated to support light theme!');
