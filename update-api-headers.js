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
    
    // Add authHeader extraction if not present
    if (!content.includes('const authHeader = request.headers.get("Authorization");') && !content.includes("const authHeader = request.headers.get('Authorization');")) {
      content = content.replace(/(export async function (GET|POST|PUT|DELETE)\(request.*?\)\s*\{\s*try\s*\{)/g, 
        '$1\n    const authHeader = request.headers.get("Authorization");\n    const customHeaders = { "Content-Type": "application/json" };\n    if (authHeader) customHeaders["Authorization"] = authHeader;\n');
      
      // Update fetch headers for JSON requests
      content = content.replace(/headers:\s*\{\s*["']Content-Type["']:\s*["']application\/json["']\s*\}/g, 'headers: customHeaders');
      
      // Also handle fetch calls without headers (e.g. GET requests)
      // fetch(url) -> fetch(url, { headers: { ...(authHeader && { Authorization: authHeader }) } })
      content = content.replace(/fetch\(([^,]+)\);/g, 
        'fetch($1, { headers: { ...(authHeader && { Authorization: authHeader }) } });');
    }
    
    if (content !== original) {
      fs.writeFileSync(filePath, content);
      console.log(`Updated ${filePath}`);
    }
  }
});
