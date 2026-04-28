const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const PORT = 3001;

app.post('/initiate-transfer', (req, res) => {
  const { amount, currency, callbackUrl } = req.body;
  const txId = `tx_${Math.random().toString(36).substring(2, 11)}`;

  console.log(`[PSP] Received transfer request: ${amount} ${currency}`);
  console.log(`[PSP] Status: Initiated. Transaction ID: ${txId}`);

  // Artificial 15-second delay to simulate legacy settlement lag
  setTimeout(async () => {
    try {
      console.log(`[PSP] Processing transaction ${txId}...`);
      await axios.post(callbackUrl, {
        txId,
        status: 'confirmed',
        timestamp: new Date().toISOString()
      });
      console.log(`[PSP] Webhook sent to ${callbackUrl} for ${txId}`);
    } catch (error) {
      console.error(`[PSP] Failed to send webhook: ${error.message}`);
    }
  }, 15000);

  res.status(202).json({
    message: 'Transfer initiated. Confirmation will be sent via webhook.',
    txId
  });
});

app.listen(PORT, () => {
  console.log(`Track A: Legacy PSP Server running on http://localhost:${PORT}`);
});
