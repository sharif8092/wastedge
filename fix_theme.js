import fs from 'fs';

let content = fs.readFileSync('src/components/LandingPage.tsx', 'utf-8');

// Fix hovers that were broken
content = content.replace(/hover:bg-gray-50 dark:bg-slate-950\/50/g, 'hover:bg-gray-100 dark:hover:bg-slate-950/50');
content = content.replace(/hover:bg-white dark:bg-slate-900/g, 'hover:bg-gray-50 dark:hover:bg-slate-900');
content = content.replace(/hover:border-slate-700/g, 'hover:border-gray-300 dark:hover:border-slate-700');

// The radial gradient is probably what makes the hero section look bad in light mode. Let's remove it entirely for light mode.
content = content.replace(/bg-radial-gradient from-gray-100 dark:from-slate-900\/40 via-transparent to-transparent/g, 'dark:bg-radial-gradient dark:from-slate-900/40 dark:via-transparent dark:to-transparent');

// The 'text-slate-350' (which I mapped to gray-600)
// The hero subtitle:
content = content.replace(/text-gray-600 dark:text-slate-350/g, 'text-gray-500 dark:text-slate-350');

// Let's make sure the background of the entire LandingPage doesn't have stray dark backgrounds.
// The root div of LandingPage?
// It doesn't have a root div with bg, App.tsx has the root bg.

// "use k neeche ko modify nhi kra"
// The How It Works section:
content = content.replace(/bg-\[#0a0a0a\]/g, 'bg-white dark:bg-[#0a0a0a]'); 
// Wait, I already did this.

// Let's check for any `text-white` that I missed which is forcing text to be white in light mode in the How It Works section.
content = content.replace(/<h3 className="text-lg font-black text-white mt-3 font-display">/g, '<h3 className="text-lg font-black text-gray-900 dark:text-white mt-3 font-display">');
content = content.replace(/<h3 className="font-extrabold text-white text-base md:text-lg">/g, '<h3 className="font-extrabold text-gray-900 dark:text-white text-base md:text-lg">');
content = content.replace(/<span className="text-xs font-black block leading-tight text-white truncate">/g, '<span className="text-xs font-black block leading-tight text-gray-900 dark:text-white truncate">');
content = content.replace(/<span className="text-lg font-black text-white font-display flex items-center gap-1.5">/g, '<span className="text-lg font-black text-gray-900 dark:text-white font-display flex items-center gap-1.5">');
content = content.replace(/<h4 className="font-extrabold text-white text-sm leading-tight">/g, '<h4 className="font-extrabold text-gray-900 dark:text-white text-sm leading-tight">');
content = content.replace(/<h3 className="text-lg font-black text-white mt-3 font-display">/g, '<h3 className="text-lg font-black text-gray-900 dark:text-white mt-3 font-display">');
content = content.replace(/text-white font-mono font-bold">Mumbai/g, 'text-gray-900 dark:text-white font-mono font-bold">Mumbai');

// Fix 'hover:text-white' which was replaced to 'hover:text-gray-900 dark:hover:text-white'
// But wait, there are places where it was strictly text-white and didn't get replaced.
content = content.replace(/text-white/g, (match, offset, str) => {
    // Only replace if it is not inside a button or gradient
    let surrounding = str.substring(offset - 30, offset + 30);
    if (surrounding.includes('bg-emerald') || surrounding.includes('bg-red') || surrounding.includes('bg-brand') || surrounding.includes('bg-gradient') || surrounding.includes('bg-black') || surrounding.includes('dark:text-white')) {
        return match;
    }
    return 'text-gray-900 dark:text-white';
});

fs.writeFileSync('src/components/LandingPage.tsx', content);
console.log('Fixed LandingPage.tsx');
