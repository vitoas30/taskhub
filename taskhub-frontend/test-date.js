const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);

const d = String(tomorrow.getDate()).padStart(2, '0');
const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
const y = tomorrow.getFullYear();
const tomorrowStr = `${d}/${m}/${y}`;

console.log('Today:', new Date().toLocaleString());
console.log('Calculated Tomorrow String:', tomorrowStr);
