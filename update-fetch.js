const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('src', (filePath) => {
  if (filePath.endsWith('.js') || filePath.endsWith('.jsx')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    // Look for fetch("/api/...") or fetch(`/api/...`) calls
    if (content.match(/fetch\(\s*[`'"]\/api\//)) {
      
      // Ensure fetchWithAuth import is present
      if (!content.includes('fetchWithAuth')) {
        // Find the right import path for fetchWithAuth depending on file depth
        const depth = filePath.split('/').length - 2;
        let prefix = depth === 0 ? './' : '../'.repeat(depth);
        if (filePath.startsWith('src/')) {
           prefix = '@/lib/'; // Next.js absolute alias is safer
        }
        
        const importStmt = `import { fetchWithAuth } from "${prefix}fetchWithAuth";\n`;
        
        // Insert after first line or use client
        if (content.startsWith('"use client";')) {
          content = content.replace('"use client";', `"use client";\n${importStmt}`);
        } else if (content.startsWith("'use client';")) {
          content = content.replace("'use client';", `'use client';\n${importStmt}`);
        } else {
          content = importStmt + content;
        }
      }
      
      // Replace fetch( with fetchWithAuth( but ONLY for /api/ calls
      content = content.replace(/fetch\(\s*([`'"]\/api\/)/g, 'fetchWithAuth($1');
    }
    
    if (content !== original) {
      fs.writeFileSync(filePath, content);
      console.log(`Updated fetch calls in ${filePath}`);
    }
  }
});
