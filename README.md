# Web3 Blockchain API

This project demonstrates a backend API that interacts with the Ethereum blockchain using **ethers.js**. It fetches real-time on-chain data including native ETH balance and ERC20 token details.

## Features

- Fetch **ETH balance** of any wallet address
- Fetch **ERC20 token data (USDT)**:
- Token name
- Token symbol
- Token balance
- Clean and modular backend structure
- Optimized blockchain calls using parallel execution

## Architecture

- **API Layer** -> Handles HTTP requests (`index.js`)
- **Service Layer** -> Handles blockchain interaction (`blockchainService.js`)

This separation keeps the route logic focused on HTTP handling while the service layer owns blockchain interaction.

## Tech Stack

- Node.js
- Express.js
- ethers.js (v6)
- Ethereum Mainnet (Public RPC)

## API Endpoint

### `GET /yogeshApiTest`

#### Query Parameters

- `address` (required): Ethereum wallet address

#### Example

```text
http://localhost:3072/yogeshApiTest?address=0x742d35Cc6634C0532925a3b844Bc454e4438f44e
```

#### Sample Response

```json
{
  "success": true,
  "data": {
    "address": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    "ethBalance": "36842.873983159623117766",
    "token": {
      "name": "Tether USD",
      "symbol": "USDT",
      "balance": "34708.000347"
    }
  }
}
```

## Running Locally

```bash
npm install
npm run dev
```

Then open:

```text
http://localhost:3072/
```

The root route is a simple health-check. The blockchain call happens on:

```text
http://localhost:3072/yogeshApiTest?address=0x742d35Cc6634C0532925a3b844Bc454e4438f44e
```

## Notes

- Uses a public Ethereum RPC with no API key required
- Supports overriding the default RPC with `ETH_RPC_URL`
- Uses `Promise.all` to fetch ETH balance and USDT token data in parallel
- Logs successful blockchain fetches to the console

## Purpose

This project demonstrates practical Web3 backend integration and clean system design using modern JavaScript tools.
