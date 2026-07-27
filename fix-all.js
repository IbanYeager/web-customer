const fs = require('fs');
const path = require('path');
const dir = 'c:\\laragon\\www\\customer_pov';
const cssPath = path.join(dir, 'styles', 'customer-pov.css');

const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
let globalCssAppends = '';

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let hasChanges = false;
  
  // Extract all <style>...</style> blocks
  let match;
  const styleRegex = /<style>([\s\S]*?)<\/style>/gi;
  let matches = [];
  while ((match = styleRegex.exec(content)) !== null) {
      matches.push(match[1]);
  }
  
  if (matches.length > 0) {
      globalCssAppends += '\n\n/* =========================================\n   PINDAHAN DARI ' + file.toUpperCase() + '\n========================================= */\n' + matches.join('\n');
      content = content.replace(/<style>[\s\S]*?<\/style>\s*/gi, '');
      hasChanges = true;
  }
  
  // Cache bust replace: href="styles/customer-pov.css" or ?v=xx -> ?v=3.1
  const newContent = content.replace(/href="styles\/customer-pov\.css(\?v=[0-9.]+)?"/g, 'href="styles/customer-pov.css?v=3.1"');
  
  if (content !== newContent) {
      content = newContent;
      hasChanges = true;
  }
  
  if (hasChanges) {
      fs.writeFileSync(filePath, content);
      console.log('Processed', file);
  }
});

if (globalCssAppends) {
  fs.appendFileSync(cssPath, globalCssAppends);
  console.log('Appended styles to customer-pov.css');
}
