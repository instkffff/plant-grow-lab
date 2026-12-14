import { login, fetchTags, insertTags } from './tagManager.js';
import fs from 'fs';
import { COOLHUM, COOLHUM_BASE } from './COOLHUM.js';
import { PLANT } from './PLANT.js';
import { SETTING } from './SETTING.js';
import { ENV } from './ENV.js';
import { EQ } from './EQ.js';



// login 
const baseUrl = 'http://192.168.50.127:7000';
const name = 'admin';
const password = '0000';

/* 
const token = await login(baseUrl, name, password);
console.log(token); */

const key = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJuZXVyb24iLCJib2R5RW5jb2RlIjowLCJleHAiOjE3OTcyNTc2MzgsImlhdCI6MTc5NzI1NDAzOCwiaXNzIjoibmV1cm9uIn0.yk-WtzvezIVSAGARPukR2hfuvUEy0f0GzFnem1zlWIThIUpWfY8FOosq4Ddo3HEecn5dgcQOEBTJRAqK7_Hp3isFDqSfE4byyJ5F6SiRYSms9tfK1iM3UtEPTW3tQZu0qKUNdGCygVK1YKbw0dQ6qB1u_tRiXTLcWZjDNSw_JpDy24Bd3tQ5jolbdMkTHF8GksXA_Pi26DZSBtEGQnZcXj8HLzaZlctDqHnDdPNbUCXLMdINtdFKkz_Mr-QqnmtVWOwmCPcZoSu-WHmItgOPsq_LyUYyr04MKQ0FxZfUlh07_8LytmU4C8l7wG5X0xqtvn8xQA8oF9q6X-r6xtRNig';

/* const node = await fetchTags(baseUrl, key, 'ENVSYSTEM', 'SETTING');

// Write output to temp file
const tempPath = './temp';
fs.writeFileSync(tempPath, JSON.stringify(node, null, 2), 'utf-8');
console.log('Written to', tempPath); */

/* const node = COOLHUM("17", "18", "19", "20", COOLHUM_BASE);

await insertTags(baseUrl, key, 'COOLHUM', 'S5', node); */

const node = PLANT("12");

await insertTags(baseUrl, key, 'PLANT', 'G43', node);

/* await insertTags(baseUrl, key, 'ENVSYSTEM', 'EQ', EQ); */
