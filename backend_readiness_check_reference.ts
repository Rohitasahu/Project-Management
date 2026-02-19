
import { Client } from 'pg';

/**
 * BACKEND LOGIC: MATERIAL READINESS CHECK
 * 
 * This file demonstrates how to implement the Material Readiness Check
 * in a Node.js backend job or API.
 * 
 * Logic:
 * 1. Find tasks starting in next 7 days.
 * 2. Join with materials table.
 * 3. Compare stock_level vs estimated_quantity.
 * 4. Insert alerts into 'notifications' table.
 */

const client = new Client({ /* config */ });

async function checkMaterialReadiness() {
  await client.connect();
  
  try {
    console.log("Running Material Readiness Check...");

    // Query: Find tasks starting in next 7 days where stock is insufficient
    // Assuming 'tasks' has 'material_link_id' and 'estimated_material_quantity'
    const query = `
      SELECT 
        t.id as task_id,
        t.title as task_title,
        t.start_date,
        m.name as material_name,
        m.stock_level,
        t.estimated_material_quantity as required_qty,
        (t.estimated_material_quantity - m.stock_level) as shortage
      FROM tasks t
      JOIN materials m ON t.material_link_id = m.id
      WHERE 
        t.start_date BETWEEN CURRENT_DATE AND (CURRENT_DATE + INTERVAL '7 days')
        AND t.status != 'Done'
        AND m.stock_level < t.estimated_material_quantity
    `;

    const result = await client.query(query);

    if (result.rowCount > 0) {
      console.log(`⚠️ Found ${result.rowCount} tasks with material shortage!`);

      for (const row of result.rows) {
        // Create Notification / Alert
        const alertMessage = `CRITICAL: Task '${row.task_title}' starts on ${row.start_date.toISOString().split('T')[0]} but is short of ${row.shortage} units of ${row.material_name}.`;
        
        await client.query(`
          INSERT INTO notifications (type, message, severity, created_at)
          VALUES ('MATERIAL_SHORTAGE', $1, 'CRITICAL', NOW())
        `, [alertMessage]);
        
        console.log(`   -> Alert created: ${alertMessage}`);
      }
    } else {
      console.log("✅ All upcoming tasks have sufficient material.");
    }

  } catch (error) {
    console.error('Readiness Check Failed:', error);
  } finally {
    await client.end();
  }
}

// Run the check
// checkMaterialReadiness();
