
import cron from 'node-cron';
import { Client } from 'pg';

/**
 * BACKEND CRON JOB: DAILY LABOUR COST UPDATE
 * 
 * This file demonstrates how to implement a scheduled job using 'node-cron'
 * to calculate daily labour costs and update the budget.
 * 
 * Schedule: Runs every day at 11:59 PM (23:59).
 */

const client = new Client({ /* config */ });

// Schedule task to run at 23:59 every day
cron.schedule('59 23 * * *', async () => {
  console.log('Running Daily Labour Cost Calculation...');
  
  try {
    await client.connect();
    await client.query('BEGIN');

    // 1. Calculate Total Cost for Today
    // Sum of daily_wage for all workers marked 'Present' today
    const result = await client.query(`
      SELECT SUM(w.daily_wage) as total_cost
      FROM attendance a
      JOIN workers w ON a.worker_id = w.id
      WHERE a.date = CURRENT_DATE 
      AND a.status = 'Present'
    `);

    const totalCost = parseFloat(result.rows[0].total_cost || '0');

    if (totalCost > 0) {
      // 2. Update Budget 'Actual Spent'
      // Assuming a specific cost_code for General Labour (e.g., '01-300')
      const updateResult = await client.query(`
        UPDATE budget_items
        SET actual_cost = actual_cost + $1
        WHERE cost_code = '01-300'
        RETURNING actual_cost
      `, [totalCost]);

      if (updateResult.rowCount > 0) {
        console.log(`✅ Success: Added ₹${totalCost} to Labour Budget. New Total: ₹${updateResult.rows[0].actual_cost}`);
      } else {
        console.error("⚠️ Warning: Budget Item '01-300' not found.");
      }
    } else {
      console.log("ℹ️ No labour costs recorded for today.");
    }

    await client.query('COMMIT');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Cron Job Failed:', error);
  } finally {
    await client.end();
  }
});

console.log('Cron Job Scheduled: Daily Labour Cost Update at 23:59');
