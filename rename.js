const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        if (content.includes('TriageX')) {
            const newContent = content.replace(/TriageX/g, 'TriageX');
            fs.writeFileSync(filePath, newContent, 'utf8');
            console.log(`Replaced in ${filePath}`);
        }
    } catch (e) {
        console.error(`Error reading ${filePath}:`, e);
    }
}

function walk(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        if (file === 'node_modules' || file === '.git' || file === '.antigravityignore') continue;
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            walk(fullPath);
        } else {
            if (fullPath.endsWith('.html') || fullPath.endsWith('.js') || fullPath.endsWith('.json')) {
                replaceInFile(fullPath);
            }
        }
    }
}

walk('c:/Users/rishi/TriageX');
