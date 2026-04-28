const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const CLIENT_PORT = 3002;
const PSP_URL = 'http://localhost:3001/initiate-transfer';

// Local state for reconciliation overhead demonstration
const pendingTransactions = new Map();

app.post('/webhook', (req, res) => {
  const { txId, status } = req.body;
  console.log(`[Client] Received webhook for ${txId}: ${status}`);

  if (pendingTransactions.has(txId)) {
    console.log(`[Client] Transaction ${txId} reconciled successfully.`);
    pendingTransactions.delete(txId);
  } else {
    // Explicitly log state desync errors
    console.error(`[Client] ERROR: Received webhook for unknown transaction ${txId}. State desync detected!`);
  }
  res.sendStatus(200);
});

async function runPayment() {
  const txData = {
    amount: 100,
    currency: 'USDC',
    callbackUrl: `http://localhost:${CLIENT_PORT}/webhook`
  };

  try {
    console.log('[Client] Requesting payment from legacy PSP...');
    const response = await axios.post(PSP_URL, txData);
    const { txId } = response.data;
    
    pendingTransactions.set(txId, { status: 'pending', initiatedAt: Date.now() });
    console.log(`[Client] Request accepted. TX ID: ${txId}. Waiting for webhook (this usually takes 15s)...`);

    // Simulate monitoring for reconciliation overhead
    const checkInterval = setInterval(() => {
      if (pendingTransactions.has(txId)) {
        const elapsed = (Date.now() - pendingTransactions.get(txId).initiatedAt) / 1000;
        console.log(`[Client] RECONCILIATION WATCH: Transaction ${txId} still pending after ${elapsed.toFixed(1)}s`);
        if (elapsed > 30) {
          console.error(`[Client] ALERT: Reconciliation timeout for ${txId}. Manual intervention may be required.`);
          clearInterval(checkInterval);
        }
      } else {
        clearInterval(checkInterval);
      }
    }, 5000);

  } catch (error) {
    console.error(`[Client] Initial request failed: ${error.message}`);
  }
}

app.listen(CLIENT_PORT, () => {
  console.log(`Track A: Client Listener running on http://localhost:${CLIENT_PORT}`);
  runPayment();
});
