
import { Client } from 'pg';

/**
 * BACKEND TRIGGER IMPLEMENTATION (Reference)
 * 
 * This file demonstrates how to implement the requested trigger logic
 * in a real Node.js + Postgres environment.
 * 
 * Scenario:
 * When a Purchase Order status changes to 'APPROVED', we must:
 * 1. Calculate the total value of the PO.
 * 2. Update the 'committed_cost' in the 'budget_items' table.
 * 3. Ensure this happens atomically.
 */

// Database Configuration
const client = new Client({
  user: 'dbuser',
  host: 'database.server.com',
  database: 'constructflow_db',
  password: 'secretpassword',
  port: 5432,
});

async function setupTrigger() {
  try {
    await client.connect();

    // 1. Create the Function that performs the update
    const createFunctionQuery = `
      CREATE OR REPLACE FUNCTION update_budget_committed_cost()
      RETURNS TRIGGER AS $$
      BEGIN
        -- Check if status changed to 'APPROVED'
        IF NEW.status = 'APPROVED' AND (OLD.status IS DISTINCT FROM 'APPROVED') THEN
          
          -- Update the budget_items table
          -- Assuming 'budget_cost_code' links PO to Budget Item
          UPDATE budget_items
          SET committed_cost = committed_cost + NEW.amount
          WHERE cost_code = NEW.budget_cost_code;
          
          RAISE NOTICE 'Updated committed cost for budget code % by %', NEW.budget_cost_code, NEW.amount;
        END IF;
        
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `;

    await client.query(createFunctionQuery);
    console.log("Function 'update_budget_committed_cost' created successfully.");

    // 2. Create the Trigger that calls the function
    const createTriggerQuery = `
      DROP TRIGGER IF EXISTS on_po_approval ON purchase_orders;
      
      CREATE TRIGGER on_po_approval
      AFTER UPDATE ON purchase_orders
      FOR EACH ROW
      EXECUTE FUNCTION update_budget_committed_cost();
    `;

    await client.query(createTriggerQuery);
    console.log("Trigger 'on_po_approval' created successfully.");

  } catch (err) {
    console.error("Error setting up trigger:", err);
  } finally {
    await client.end();
  }
}

/**
 * Alternative: Node.js Application-Level Transaction
 * If you prefer handling this in the application layer instead of DB triggers:
 */
async function approvePurchaseOrder(poId: string, budgetCode: string, amount: number) {
  const client = new Client({ /* config */ });
  await client.connect();

  try {
    await client.query('BEGIN'); // Start Transaction

    // 1. Update PO Status
    const updatePoRes = await client.query(
      `UPDATE purchase_orders SET status = 'APPROVED' WHERE id = $1 RETURNING *`,
      [poId]
    );

    if (updatePoRes.rowCount === 0) {
      throw new Error('Purchase Order not found');
    }

    // 2. Update Budget Committed Cost
    await client.query(
      `UPDATE budget_items SET committed_cost = committed_cost + $1 WHERE cost_code = $2`,
      [amount, budgetCode]
    );

    await client.query('COMMIT'); // Commit Transaction
    console.log('Transaction Successful: PO Approved and Budget Updated.');

  } catch (e) {
    await client.query('ROLLBACK'); // Rollback on error
    console.error('Transaction Failed:', e);
    throw e;
  } finally {
    await client.end();
  }
}

// Run setup (for demonstration)
// setupTrigger();
