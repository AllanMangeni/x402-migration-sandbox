require('dotenv').config();
const axios = require('axios');
const { wrapAxiosWithPaymentFromConfig } = require('@x402/axios');
const { ExactEvmScheme } = require('@x402/evm');
const { privateKeyToAccount } = require('viem/accounts');

const TARGET_URL = 'http://localhost:4001/data';
const PRIVATE_KEY = process.env.AGENT_PRIVATE_KEY;

async function runAgent() {
  if (!PRIVATE_KEY || PRIVATE_KEY === '0x0000000000000000000000000000000000000000000000000000000000000000') {
    console.error('[Agent] ERROR: Missing or invalid AGENT_PRIVATE_KEY in .env');
    return;
  }

  console.log('[Agent] Attempting to retrieve protected data...');

  try {
    // Create account from private key
    const account = privateKeyToAccount(PRIVATE_KEY);

    // Wrap standard axios with payment handling
    const api = wrapAxiosWithPaymentFromConfig(axios.create(), {
      schemes: [
        {
          network: 'eip155:84532',
          client: new ExactEvmScheme(account),
        },
      ],
    });

    // Single synchronous flow: handles 402 automatically
    const response = await api.get(TARGET_URL);

    console.log('[Agent] Data retrieved successfully in a single synchronous flow:');
    console.log(response.data);
  } catch (error) {
    if (error.code === 'INSUFFICIENT_FUNDS') {
        console.error('[Agent] RECOVERY: Insufficient funds on Base Sepolia. Please top up your wallet.');
    } else if (error.code === 'SIGNATURE_REJECTED') {
        console.error('[Agent] RECOVERY: Signature rejected. Check your private key permissions.');
    } else if (error.response && error.response.status === 402) {
        console.error('[Agent] ERROR: 402 Payment Required received but autonomous settlement failed.');
    } else {
        console.error(`[Agent] ERROR: ${error.message}`);
    }
  }
}

runAgent();
