/**
 * HMS Seed Script — uses built-in http (no extra dependencies)
 * Run with: node seed.js
 */

const http = require('http');
require('dotenv').config();

const HOST = 'localhost';
const PORT = 5000;

const USERS = [
  { name: 'Admin User',    email: 'admin@hospital.com',        password: 'admin123',  role: 'admin' },
  { name: 'Dr. Raj Sharma',email: 'doctor@hospital.com',       password: 'doctor123', role: 'doctor',       specialization: 'Cardiology', contact: '9811122233' },
  { name: 'Sara Smith',    email: 'receptionist@hospital.com', password: 'recept123', role: 'receptionist' },
  { name: 'John Patient',  email: 'patient@hospital.com',      password: 'patient123',role: 'patient',      age: 30, gender: 'male', contact: '9876543210', address: '123, Main Street, Delhi' },
];

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const options = {
      hostname: HOST, port: PORT, path,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    };
    const req = http.request(options, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => { try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); } catch { resolve({ status: res.statusCode, body: raw }); } });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function delay(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function seed() {
  console.log('🌱 HMS Seed Script Starting...\n');

  for (const user of USERS) {
    try {
      const res = await post('/api/auth/register', user);
      if (res.status === 201) {
        console.log(`✅ Created [${user.role.toUpperCase().padEnd(12)}] ${user.email}  →  password: ${user.password}`);
      } else {
        const msg = res.body?.message || 'Unknown error';
        if (msg.toLowerCase().includes('already')) {
          console.log(`ℹ️  Skip   [${user.role.toUpperCase().padEnd(12)}] ${user.email}  →  already exists`);
        } else {
          console.error(`❌ Failed [${user.role.toUpperCase().padEnd(12)}] ${user.email}  →  ${msg}`);
        }
      }
    } catch (err) {
      console.error(`❌ Error  [${user.role.padEnd(12)}] ${user.email}  →  ${err.message}`);
    }
    await delay(300);
  }

  console.log('\n🎉 Done! Login at http://localhost:5174\n');
  console.log('  Role            Email                        Password');
  console.log('  ─────────────────────────────────────────────────────');
  USERS.forEach((u) =>
    console.log(`  ${u.role.padEnd(14)} ${u.email.padEnd(30)} ${u.password}`)
  );
}

seed();
