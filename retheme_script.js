import fs from 'fs';

let content = fs.readFileSync('src/components/LandingPage.tsx', 'utf-8');

// Basic replacements
content = content.replace(/bg-\[#050505\]/g, 'bg-gray-50 dark:bg-[#050505]');
content = content.replace(/bg-\[#0a0a0a\]/g, 'bg-white dark:bg-[#0a0a0a]');
content = content.replace(/border-white\/5/g, 'border-gray-200 dark:border-white/5');
content = content.replace(/border-white\/10/g, 'border-gray-300 dark:border-white/10');
content = content.replace(/bg-white\/5/g, 'bg-gray-100 dark:bg-white/5');
content = content.replace(/bg-white\/10/g, 'bg-gray-200 dark:bg-white/10');
content = content.replace(/bg-white\/20/g, 'bg-gray-300 dark:bg-white/20');
content = content.replace(/text-gray-400/g, 'text-gray-500 dark:text-gray-400');
content = content.replace(/text-gray-300/g, 'text-gray-600 dark:text-gray-300');
content = content.replace(/bg-slate-900/g, 'bg-white dark:bg-slate-900');
content = content.replace(/bg-slate-955/g, 'bg-white dark:bg-slate-955');
content = content.replace(/bg-slate-950/g, 'bg-gray-50 dark:bg-slate-950');
content = content.replace(/bg-slate-800/g, 'bg-gray-100 dark:bg-slate-800');
content = content.replace(/border-slate-800/g, 'border-gray-200 dark:border-slate-800');
content = content.replace(/border-slate-805/g, 'border-gray-200 dark:border-slate-805');
content = content.replace(/text-slate-400/g, 'text-gray-500 dark:text-slate-400');
content = content.replace(/text-slate-450/g, 'text-gray-500 dark:text-slate-450');
content = content.replace(/text-slate-250/g, 'text-gray-700 dark:text-slate-250');
content = content.replace(/text-slate-350/g, 'text-gray-600 dark:text-slate-350');
content = content.replace(/hover:text-white/g, 'hover:text-gray-900 dark:hover:text-white');
content = content.replace(/hover:bg-slate-900/g, 'hover:bg-gray-100 dark:hover:bg-slate-900');

// Smart replace of text-white
content = content.replace(/className="([^"]+)"/g, (match, classes) => {
    // Check if background is something that needs text-white regardless of theme
    if (classes.includes('bg-emerald-') || 
        classes.includes('bg-red-') || 
        classes.includes('bg-brand-') || 
        classes.includes('bg-gradient-') ||
        classes.includes('bg-[#111]') ||
        classes.match(/text-white(?=\s+shadow-lg\s+shadow-emerald)/)) {
        return `className="${classes}"`; 
    }
    
    // Otherwise, replace text-white
    let newClasses = classes.replace(/\btext-white\b/g, 'text-gray-900 dark:text-white');
    return `className="${newClasses}"`;
});

// Fix some missed edge cases
content = content.replace(/text-gray-900 dark:text-white(?=\s+font-black\s+text-\[\d+px\]\s+sm:text-\[\d+px\]\s+uppercase)/g, 'text-white'); // the tiny gradient buttons
content = content.replace(/className={`([^`]+)`}/g, (match, classes) => {
    let newClasses = classes.replace(/\btext-white\b/g, 'text-gray-900 dark:text-white');
    return `className={\`${newClasses}\`}`;
});

fs.writeFileSync('src/components/LandingPage.tsx', content);
console.log('LandingPage.tsx updated successfully.');
