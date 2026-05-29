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
    
    // Inject authHeader extraction if not present
    if (!content.includes('const authHeader = request.headers.get("Authorization");')) {
      content = content.replace(/(export async function (GET|POST|PUT|DELETE)\(request(?:,\s*\{.*?\}\s*)?\)\s*\{\s*try\s*\{)/g, 
        '$1\n    const authHeader = request.headers.get("Authorization");');
    }
    
    // Inject Authorization header in fetch(..., { headers: { ... } })
    if (!content.includes('...(authHeader && { Authorization: authHeader })')) {
        content = content.replace(/(headers:\s*\{)/g, '$1\n        ...(authHeader && { Authorization: authHeader }),');
    }

    // Replace simple fetch(url) with fetch(url, { headers: { ...(authHeader && { Authorization: authHeader }) } })
    // We only replace cases where fetch has a single argument and hasn't been updated yet.
    if (!content.includes('...(authHeader && { Authorization: authHeader })')) {
      // Actually the above replace might have hit. If not, this is a single arg fetch.
    }
    // A regex to match fetch(arg) but NOT fetch(arg, { ... })
    // It looks for fetch followed by one argument, then a closing parenthesis.
    // Argument can't contain commas unless in quotes. 
    // Easier: Just replace fetch(url) in specific lines or using simple regex since it's only a few
    content = content.replace(/fetch\(([^,]+?)\)(?![\s\S]*?(?:then|catch))/g, (match, p1) => {
       // if it already has headers, skip it
       if (match.includes('headers')) return match;
       return `fetch(${p1}, { headers: { ...(authHeader && { Authorization: authHeader }) } })`;
    });
    
    if (content !== original) {
      fs.writeFileSync(filePath, content);
      console.log(`Updated ${filePath}`);
    }
  }
});
