const fs = require('fs');

const files = [
  'src/components/CustomerDashboard.tsx',
  'src/components/VendorDashboard.tsx',
  'src/components/AdminDashboard.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Replace the specific username usages with the first name
  content = content.replace(/\{profile\.full_name\}/g, "{profile.full_name.split(' ')[0]}");

  // Fix flex child truncation issue in Sidebars
  content = content.replace(
    /<div className="text-left overflow-hidden">/g, 
    '<div className="text-left overflow-hidden min-w-0 flex-1">'
  );

  fs.writeFileSync(file, content);
});

console.log('Fixed full_name and responsiveness issues in Dashboards.');
