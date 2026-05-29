const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('src/app/api', (filePath) => {
  if (filePath.endsWith('route.js')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    // Replace fetch(url) or fetch(`${API_BASE_URL}...`) with auth headers
    // We will match: await fetch(something);
    content = content.replace(/await\s+fetch\(([^,]+?)\);/g, (match, p1) => {
       if (match.includes('{')) return match; // already has options
       return `await fetch(${p1}, {\n      headers: {\n        ...(authHeader && { Authorization: authHeader })\n      }\n    });`;
    });
    
    if (content !== original) {
      fs.writeFileSync(filePath, content);
      console.log(`Updated GET fetches in ${filePath}`);
    }
  }
});
