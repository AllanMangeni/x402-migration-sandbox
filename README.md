# x402 Migration Sandbox

This project provides a comparative analysis between traditional callback-based payment systems and modern automated settlement using the `@x402` framework. It is designed to quantify the reduction in code complexity and reconciliation effort when moving toward programmable settlement.

## Execution Tracks

### Track A: Legacy Callback Simulation
This track simulates a traditional payment provider experience where a request is made, followed by a significant delay before a callback confirmation is received.

- **Complexity**: High (Requires local state management, a listening server for updates, and reconciliation logic).
- **Failure Mode**: State desynchronization if the callback is missed or delayed.

### Track B: Autonomous Settlement
This track demonstrates the streamlined flow using the `@x402` framework. The client handles the payment requirement and completes the transaction in a single synchronous step.

- **Complexity**: Minimal (Standard request flow with automated settlement handling).
- **Failure Mode**: Cleanly handled via specific error codes (e.g., insufficient funds).

---

## Technical Metrics: Lines of Code (LOC) Comparison

The core thesis of this sandbox is the radical reduction in state management complexity.

| Metric | Track A (Legacy) | Track B (x402) | Improvement |
| :--- | :--- | :--- | :--- |
| **Total Client LOC** | ~64 | ~55 | ~14% Reduction |
| **State Management LOC** | ~31 | **0** | **100% Reduction** |

In Track A, the client must maintain a local record of pending transactions and run a background process to monitor for reconciliation timeouts. In Track B, the settlement is handled at the protocol layer, removing the need for local state tracking entirely.

---

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   Copy the example environment file and add your Base Sepolia details.
   ```bash
   cp .env.example .env
   ```
   > [!IMPORTANT]
   > You must provide a valid `AGENT_PRIVATE_KEY` in `.env` for Track B to function correctly.

3. **Run Track A (Legacy)**
   Open two terminals:
   - Terminal 1 (Server): `npm run track-a:server`
   - Terminal 2 (Client): `npm run track-a:client`

4. **Run Track B (x402)**
   Open two terminals:
   - Terminal 1 (Server): `npm run track-b:server`
   - Terminal 2 (Client): `npm run track-b:client`

## Error Handling

- **Track A**: Explicitly logs state desynchronization if a callback arrives for an unknown transaction or if the reconciliation window expires.
- **Track B**: Catches securely signed message failures or balance issues on the network.
