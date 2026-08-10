const fs = require('fs');

const fileContent = fs.readFileSync('c:/Users/vinay/OneDrive/Attachments/Desktop/flow_capital/flowcapital/src/app/page.tsx', 'utf-8');
const lines = fileContent.split(/\r?\n/);
for (let i = 300; i <= 316; i++) {
  console.log(`Line ${i + 1}: ${JSON.stringify(lines[i])}`);
}
