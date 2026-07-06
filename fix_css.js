import fs from 'fs';

let content = fs.readFileSync('src/index.css', 'utf-8');

// remove lines 38 and 39
content = content.replace(/@import url\("https:\/\/fonts.googleapis.com[^"]+"\);\n@import "tailwindcss";\n/, '');

// prepend the font import
content = '@import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400&family=Inter:wght@400;500;600;700;800&display=swap");\n' + content;

fs.writeFileSync('src/index.css', content);
