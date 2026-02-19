
import { Client } from 'pg';

/**
 * BACKEND LOGIC: MATERIAL RECONCILIATION
 * 
 * This file demonstrates how to implement the Material Reconciliation logic
 * in a Node.js backend API endpoint.
 * 
 * Scenario:
 * 1. User attempts to mark a Task as 'Complete'.
 * 2. Backend checks if linked material has sufficient stock.
 * 3. If YES: Deduct stock, Create Transaction Record, Update Task.
 * 4. If NO: Return 400 Error (Prevent Update).
 */

const client = new Client({ /* config */ });

async function completeTask(taskId: string, userId: string) {
  await client.connect();
  
  try {
    await client.query('BEGIN'); // Start Transaction

    // 1. Fetch Task and Linked Material Info
    const taskRes = await client.query(
      `SELECT t.*, m.id as material_id, m.stock_level, m.unit 
       FROM tasks t
       JOIN materials m ON t.material_link_id = m.id
       WHERE t.id = $1`,
      [taskId]
    );

    if (taskRes.rowCount === 0) throw new Error('Task or Material not found');
    const task = taskRes.rows[0];
    const requiredQty = task.estimated_material_quantity || 0;

    // 2. CHECK: Insufficient Stock?
    if (task.stock_level < requiredQty) {
      throw new Error(`Insufficient Stock. Required: ${requiredQty} ${task.unit}, Available: ${task.stock_level} ${task.unit}`);
    }

    // 3. Deduct Stock
    await client.query(
      `UPDATE materials SET stock_level = stock_level - $1 WHERE id = $2`,
      [requiredQty, task.material_id]
    );

    // 4. Create Inventory Transaction Record
    await client.query(
      `INSERT INTO inventory_transactions (material_id, quantity, type, reference_task_id, date)
       VALUES ($1, $2, 'CONSUMPTION', $3, NOW())`,
      [requiredQty, 'CONSUMPTION', taskId]
    );

    // 5. Update Task Status
    await client.query(
      `UPDATE tasks SET status = 'Done', progress = 100 WHERE id = $1`,
      [taskId]
    );

    await client.query('COMMIT');
    return { success: true, message: 'Task Completed and Material Deducted' };

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Reconciliation Failed:', error);
    throw error; // Propagate error to frontend
  } finally {
    await client.end();
  }
}
