import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const directoryPath = path.join(__dirname, 'src');

const replacements = [
  { search: /wastEdge<span className="text-brand-green-600 underline decoration-brand-sky-500 decoration-3">Solution<\/span>/g, replace: "WasteEdge Global Solution" },
  { search: /wastEdge<span className="text-brand-green-600 underline decoration-brand-sky-500 decoration-2">Solution<\/span>/g, replace: "WasteEdge Global Solution" },
  { search: /wastEdge Solution India Pvt\. Ltd\./g, replace: "WasteEdge Global Solution" },
  { search: /wastEdge Solution India Ltd\./g, replace: "WasteEdge Global Solution" },
  { search: /wastEdge<span className="text-emerald-500 font-black text-xl">\.<\/span>/g, replace: "WasteEdge Global Solution" },
  { search: />wastEdge</g, replace: ">WasteEdge Global Solution<" },
  { search: /About <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 drop-shadow-sm">wastEdge<\/span>/g, replace: "About <span className=\"text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 drop-shadow-sm\">WasteEdge Global Solution</span>" },
  { search: /wastEdge is a modern/g, replace: "WasteEdge Global Solution is a modern" },
  { search: /wastEdge's services/g, replace: "WasteEdge Global Solution's services" },
  { search: /wastEdge provides/g, replace: "WasteEdge Global Solution provides" },
  { search: /wastEdge collectors/g, replace: "WasteEdge Global Solution collectors" },
  { search: /wastEdge is committed/g, replace: "WasteEdge Global Solution is committed" },
  { search: /wastEdge shall not/g, replace: "WasteEdge Global Solution shall not" },
  { search: /wastEdge reserves/g, replace: "WasteEdge Global Solution reserves" },
  { search: /wastEdge Admin/g, replace: "WasteEdge Global Solution Admin" },
  { search: /alt="wastEdge Logo"/g, replace: 'alt="WasteEdge Global Solution Logo"' }
];

function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  
  for (const file of files) {
    const filePath = path.join(directory, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      processDirectory(filePath);
    } else if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
      let content = fs.readFileSync(filePath, 'utf-8');
      let updated = content;
      for (const replacement of replacements) {
        updated = updated.replace(replacement.search, replacement.replace);
      }
      if (updated !== content) {
        fs.writeFileSync(filePath, updated, 'utf-8');
        console.log(`Updated ${filePath}`);
      }
    }
  }
}

processDirectory(directoryPath);

const indexPath = path.join(__dirname, 'index.html');
let indexContent = fs.readFileSync(indexPath, 'utf-8');
indexContent = indexContent.replace(/<title>wastEdge<\/title>/, '<title>WasteEdge Global Solution</title>');
fs.writeFileSync(indexPath, indexContent, 'utf-8');
console.log('Updated index.html');
