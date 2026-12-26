import fs from 'fs';

let content = fs.readFileSync('src/components/LandingPage.tsx', 'utf-8');

// The user wants the light theme to match BookPage exactly.
// BookPage uses:
// - text-gray-900 for headings
// - text-gray-500 for descriptions
// - text-brand-green-700 for highlighted text
// - bg-brand-green-100 for pill backgrounds
// - bg-brand-green-600 for primary buttons

// Let's replace the light mode 'emerald' classes with 'brand-green' equivalents in LandingPage.tsx
// To preserve dark mode, we add the emerald back via `dark:` variant if it was previously just emerald.

// Example: `bg-emerald-500/10` -> `bg-brand-green-100 dark:bg-emerald-500/10`
content = content.replace(/bg-emerald-500\/10/g, 'bg-brand-green-100 dark:bg-emerald-500/10');
content = content.replace(/bg-emerald-500\/15/g, 'bg-brand-green-100 dark:bg-emerald-500/15');
content = content.replace(/bg-emerald-500\/20/g, 'bg-brand-green-100 dark:bg-emerald-500/20');
content = content.replace(/border-emerald-500\/20/g, 'border-brand-green-200 dark:border-emerald-500/20');
content = content.replace(/border-emerald-500\/15/g, 'border-brand-green-200 dark:border-emerald-500/15');

// `text-emerald-400` -> `text-brand-green-700 dark:text-emerald-400`
content = content.replace(/text-emerald-400/g, 'text-brand-green-700 dark:text-emerald-400');
content = content.replace(/text-emerald-405/g, 'text-brand-green-700 dark:text-emerald-405');
content = content.replace(/text-emerald-450/g, 'text-brand-green-700 dark:text-emerald-450');
content = content.replace(/text-emerald-505/g, 'text-brand-green-700 dark:text-emerald-505');

// `bg-emerald-500` -> `bg-brand-green-600 dark:bg-emerald-500`
content = content.replace(/bg-emerald-500(?!\/)/g, 'bg-brand-green-600 dark:bg-emerald-500');
content = content.replace(/bg-emerald-600(?!\/)/g, 'bg-brand-green-600 dark:bg-emerald-600');

// Fix `bg-emerald-400` hover states
content = content.replace(/hover:bg-emerald-400/g, 'hover:bg-brand-green-700 dark:hover:bg-emerald-400');
content = content.replace(/hover:bg-emerald-555/g, 'hover:bg-brand-green-700 dark:hover:bg-emerald-555');
content = content.replace(/hover:bg-emerald-550/g, 'hover:bg-brand-green-700 dark:hover:bg-emerald-550');
content = content.replace(/hover:text-emerald-300/g, 'hover:text-brand-green-800 dark:hover:text-emerald-300');
content = content.replace(/hover:text-emerald-450/g, 'hover:text-brand-green-800 dark:hover:text-emerald-450');

// Fix any slate text colors that are still around in light mode
content = content.replace(/\btext-slate-500\b/g, 'text-gray-500 dark:text-slate-500');
content = content.replace(/\btext-slate-600\b/g, 'text-gray-600 dark:text-slate-600');
content = content.replace(/\btext-slate-800\b/g, 'text-gray-800 dark:text-slate-800');
content = content.replace(/\btext-slate-300\b/g, 'text-gray-500 dark:text-slate-300'); // make it grey-500 in light

// Make sure the main hero title and subtitle have exactly the right colors
// Title has 'text-gray-900 dark:text-white', which is correct.
// Subtitle has 'text-gray-600 dark:text-slate-350' -> change to text-gray-500 to match BookPage
content = content.replace(/text-gray-600 dark:text-slate-350 max-w-2xl/g, 'text-gray-500 dark:text-slate-350 max-w-2xl');

// The main CTA button: Book Doorstep Collection Slot
// It currently has text-slate-950. We want text-white in light mode because background is brand-green-600.
// But in dark mode, bg is emerald-500 so text should be slate-950.
content = content.replace(/text-slate-950/g, 'text-white dark:text-slate-950');

// Fix "Turn Household Scrap Into Instant Physical Payouts" gradient text
// Currently: from-emerald-400 via-teal-400 to-emerald-300
// BookPage doesn't use gradient text for headings, it uses solid brand-green-600, or gray-900.
// Let's make it from-brand-green-600 to-brand-green-500 in light mode, and dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-300
content = content.replace(/bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-300/g, 'bg-gradient-to-r from-brand-green-700 via-brand-green-600 to-brand-green-500 dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-300');

// Fix gradients in buttons
content = content.replace(/bg-gradient-to-r from-emerald-600 to-teal-600/g, 'bg-brand-green-600 dark:bg-gradient-to-r dark:from-emerald-600 dark:to-teal-600');
content = content.replace(/bg-gradient-to-tr from-emerald-600 to-teal-500/g, 'bg-brand-green-600 dark:bg-gradient-to-tr dark:from-emerald-600 dark:to-teal-500');

fs.writeFileSync('src/components/LandingPage.tsx', content);
console.log('LandingPage updated to match BookPage colors.');
