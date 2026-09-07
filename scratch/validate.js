const fs = require('fs');
const content = fs.readFileSync('chapter_1.html', 'utf8');

// Check sections
const sectionRegex = /<section\b[^>]*>|<\/section>/gi;
let match;
let depth = 0;
const sections = [];
while ((match = sectionRegex.exec(content)) !== null) {
    const isClose = match[0].startsWith('</');
    const line = content.substring(0, match.index).split('\n').length;
    sections.push({ tag: match[0], isClose, line, index: match.index });
}

console.log('--- SECTIONS ---');
sections.forEach(s => console.log(`Line ${s.line}: ${s.tag}`));

// Check tabs and their closing tags
const tabIds = ['tab-cia', 'tab-threats', 'tab-standards', 'tab-privacy'];
tabIds.forEach(id => {
    const startIdx = content.indexOf(`id="${id}"`);
    if (startIdx === -1) {
        console.log(`Tab ${id} NOT FOUND!`);
        return;
    }
    const startLine = content.substring(0, startIdx).split('\n').length;
    console.log(`Tab ${id} starts at line ${startLine}`);
});

// Check divs balance per tab
function checkDivBalance(startLine, endLine) {
    const lines = content.split('\n').slice(startLine - 1, endLine);
    let openDivs = 0;
    lines.forEach((l, idx) => {
        const opens = (l.match(/<div\b/gi) || []).length;
        const closes = (l.match(/<\/div>/gi) || []).length;
        openDivs += opens - closes;
    });
    console.log(`Lines ${startLine}-${endLine} net open divs: ${openDivs}`);
}

checkDivBalance(111, 974);
checkDivBalance(977, 1854);
checkDivBalance(1857, 3127);
checkDivBalance(3130, 3485);
