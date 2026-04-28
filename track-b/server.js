require('dotenv').config();
const express = require('express');
const { paymentMiddleware, x402ResourceServer } = require('@x402/express');
const { HTTPFacilitatorClient } = require('@x402/core/server');
const { ExactEvmScheme } = require('@x402/evm/exact/server');

const app = express();
const PORT = 4001;

// Create facilitator client pointing to public facilitator
const facilitator = new HTTPFacilitatorClient({
  url: 'https://facilitator.x402.org'
});

// Create resource server and register Base Sepolia EVM scheme
const resourceServer = new x402ResourceServer(facilitator)
  .register('eip155:84532', new ExactEvmScheme());

// Define route config with payment requirements
const routes = {
  'GET /data': {
    accepts: {
      scheme: 'exact',
      price: '$0.10',
      network: 'eip155:84532',
      payTo: process.env.AGENT_PAY_TO_ADDRESS || '0x994B2314e07B4Ed3A343b9386Baa4fcC680903F2',
    },
    description: 'Access to premium data endpoint',
  },
};

// Apply middleware
app.use(paymentMiddleware(routes, resourceServer));

app.get('/data', (req, res) => {
  console.log('[Server] Payment verified. Delivering protected data...');
  res.json({
    status: 'success',
    data: 'This is the premium content retrieved after autonomous settlement.',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Track B: x402 Protected Server running on http://localhost:${PORT}`);
});
