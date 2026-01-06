const fs = require('fs');
const path = require('path');

function walk(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      walk(filePath, fileList);
    } else {
      if (file === 'route.ts') {
         fileList.push(filePath);
      }
    }
  });
  return fileList;
}

const files = walk('src/app/api');

let count = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;
  
  // Pattern: export async function METHOD(req: NextRequest, { params }: { params: { id: string } }) 
  // Supporting multiline with [\s\S]*? does not work well in simple replace unless careful.
  // We use [^)]* to match generic content until closing parenthesis, but we need to match the specificdestructuring pattern.
  
  // We will simply look for the exact string pattern if it is consistent, or use a flexible regex.
  // The tsc error suggests the pattern is consistent enough to cause the same error everywhere.
  
  const functionRegex = /(export\s+async\s+function\s+(?:GET|POST|PUT|PATCH|DELETE)\s*\(\s*[a-zA-Z0-9_]+\s*:\s*NextRequest\s*,\s*)(\{\s*params\s*\}\s*:\s*\{\s*params\s*:\s*\{([^}]+)\}\s*\})(\s*\)\s*\{)/g;
  
  content = content.replace(functionRegex, (match, p1, p2, p3, p4) => {
      // p1: export async function GET(req: NextRequest, 
      // p2: { params }: { params: { id: string } }
      // p3: id: string
      // p4: ) {
      
      return `${p1}props: { params: Promise<{ ${p3} }> }${p4}\n  const params = await props.params;`;
  });
  
  if (content !== originalContent) {
      count++;
      console.log(`Refactored: ${file}`);
      fs.writeFileSync(file, content);
  }
});

console.log(`Total files refactored: ${count}`);
