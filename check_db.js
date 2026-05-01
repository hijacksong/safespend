const Database = require('@tauri-apps/plugin-sql');

async function checkData() {
  const db = await Database.load('sqlite:safespend.db');
  
  console.log('=== Transactions ===');
  const transactions = await db.select('SELECT * FROM transactions ORDER BY created_at DESC');
  console.log(JSON.stringify(transactions, null, 2));
  
  await db.close();
}

checkData().catch(console.error);
