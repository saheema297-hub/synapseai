import { DataPoint } from "./types.js";

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const USERNAMES = [
  "admin", "j.smith", "m.rossi", "a.patel", "dev_ops_1", "c_security", "system_dae",
  "d.miller", "s.choi", "finance_svc", "k.jones", "backup_agent", "t.taylor", "root"
];

const LOCATIONS = [
  "New York, USA", "London, UK", "Tokyo, Japan", "Frankfurt, Germany", "Sydney, Australia",
  "Singapore", "Mumbai, India", "São Paulo, Brazil", "Cape Town, South Africa", "Paris, France"
];

const SUSPICIOUS_LOCATIONS = [
  "Unknown Proxy Node", "Tor Exit Node 84", "Data Center Block 12", "Encrypted Tunnel Endpoint"
];

const IPS = [
  "192.168.1.45", "10.0.4.12", "172.16.55.4", "8.8.8.8", "109.24.115.3",
  "203.0.113.195", "198.51.100.12", "45.223.11.2", "91.198.174.192", "185.220.101.4"
];

export function generateSyntheticData(): DataPoint[] {
  const data: DataPoint[] = [];
  const count = 50;
  
  // We'll inject some specific anomalies so that we guarantee the model finds them,
  // and the rest will be relatively normal.
  
  for (let i = 0; i < count; i++) {
    const id = `EVT-${1000 + i}`;
    const timestamp = new Date(Date.now() - i * 15 * 60 * 1000).toISOString(); // 15-minute intervals
    
    // Randomize normal IPs and locations
    const sourceIp = IPS[randomInt(0, IPS.length - 1)];
    const destIp = `10.120.40.${randomInt(1, 254)}`;
    const username = USERNAMES[randomInt(0, USERNAMES.length - 1)];
    const location = LOCATIONS[randomInt(0, LOCATIONS.length - 1)];
    
    let ipDistance = 0;
    let payloadSize = 0;
    let encrypted = false;
    let amount = 0;
    let failedLogins = 0;
    
    // Classify indices to guarantee certain behavior
    if (i === 4 || i === 18 || i === 35) {
      // INJECTED CYBER/QUANTUM EXFILTRATION ANOMALIES (High distance, huge encrypted payload)
      ipDistance = randomFloat(7500, 12000); // extreme distance
      payloadSize = randomFloat(120, 480);    // > 100MB
      encrypted = true;                       // encrypted
      amount = randomFloat(20, 200);          // small amount
      failedLogins = randomInt(2, 5);         // suspicious login activity
    } else if (i === 12 || i === 29 || i === 44) {
      // INJECTED FINANCIAL FRAUD ANOMALIES (Normal payload, extreme transaction amount, high login failures)
      ipDistance = randomFloat(2000, 6000);
      payloadSize = randomFloat(2, 25);
      encrypted = Math.random() > 0.5;
      amount = randomFloat(15000, 49500);     // massive amount
      failedLogins = randomInt(5, 10);        // high brute force logins
    } else {
      // NORMAL SENSORS/LOGS
      ipDistance = randomFloat(0, 150);       // local or typical distance
      payloadSize = randomFloat(0.1, 40);     // normal size
      encrypted = Math.random() > 0.4;        // sometimes encrypted
      amount = randomFloat(5, 1200);          // normal purchases/transactions
      failedLogins = Math.random() > 0.85 ? 1 : 0; // mostly 0, occasionally 1 failed attempt
    }
    
    // Enhance descriptive fields for anomalies
    let finalLocation = location;
    let finalUsername = username;
    if (i === 4 || i === 18 || i === 35) {
      finalLocation = SUSPICIOUS_LOCATIONS[randomInt(0, SUSPICIOUS_LOCATIONS.length - 1)];
      finalUsername = "backup_agent"; // exfiltration masquerade
    } else if (i === 12 || i === 29 || i === 44) {
      finalLocation = LOCATIONS[randomInt(0, LOCATIONS.length - 1)];
      finalUsername = "admin"; // privilege abuse brute force
    }

    data.push({
      id,
      timestamp,
      sourceIp,
      destIp,
      username: finalUsername,
      location: finalLocation,
      ipDistance: parseFloat(ipDistance.toFixed(2)),
      payloadSize: parseFloat(payloadSize.toFixed(2)),
      encrypted,
      amount: parseFloat(amount.toFixed(2)),
      failedLogins
    });
  }
  
  return data;
}
