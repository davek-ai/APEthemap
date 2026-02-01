# Coordinate NFT Web App

A beautiful web application for minting geographic coordinates as NFTs on ApeChain blockchain.

## Features

- 🔐 **Multiple Wallet Options**: MetaMask, Coinbase Wallet, Email, Google, Discord, Telegram, and more
- 📍 **Auto-Location Detection**: Get your current GPS coordinates automatically
- ✍️ **Manual Input**: Enter any coordinates manually
- 🎨 **Dynamic NFT Generation**: Each coordinate gets a unique SVG image
- ⛓️ **ApeChain Integration**: Mint directly on ApeChain Curtis Testnet
- 🗺️ **Location Names**: Automatic reverse geocoding for location names
- 💾 **IPFS Storage**: Images and metadata stored on IPFS

## Quick Start

### 1. Install Dependencies

```bash
cd webapp
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update with your values:

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_THIRDWEB_CLIENT_ID=your_thirdweb_client_id
VITE_CONTRACT_ADDRESS=your_apechain_contract_address
```

### 3. Run Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### 4. Build for Production

```bash
npm run build
npm run preview
```

## How to Use

1. **Connect Wallet**
   - Click "Connect Wallet" button
   - Choose from multiple options (MetaMask, email, social logins, etc.)
   - Approve the connection

2. **Get Coordinates**
   - Click "Use My Current Location" to auto-detect GPS
   - OR enter latitude/longitude manually
   - Optionally add a location name

3. **Mint NFT**
   - Click "Mint Coordinate NFT"
   - Confirm the transaction in your wallet
   - Wait for confirmation (~10 seconds)
   - NFT is minted to your wallet!

## Wallet Options

The app supports multiple wallet connection methods:

- **Browser Wallets**: MetaMask, Coinbase Wallet, Rainbow, Rabby, Zerion
- **Email/Social Login**: Google, Discord, Telegram, X (Twitter), Farcaster
- **Phone**: SMS authentication
- **Passkey**: Biometric authentication

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **Thirdweb SDK v5** - Web3 integration
- **Tailwind CSS** - Styling
- **ApeChain** - Blockchain network

## Project Structure

```
webapp/
├── src/
│   ├── App.jsx           # Main application component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── index.html            # HTML template
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind configuration
├── .env                  # Environment variables
└── package.json          # Dependencies
```

## Features Explained

### Wallet Connection
- Uses Thirdweb's `ConnectButton` component
- Supports 6+ wallet types
- Compact modal UI
- Auto-connects to ApeChain

### Location Detection
- Uses browser's Geolocation API
- High accuracy mode
- Reverse geocoding via OpenStreetMap
- Fallback to manual input

### NFT Minting
- Generates dynamic SVG image
- Uploads to IPFS automatically
- Creates metadata with coordinates
- Mints to connected wallet address

### Metadata Structure
```json
{
  "name": "Location Name NFT",
  "description": "Geographic coordinates...",
  "image": "ipfs://...",
  "attributes": [
    { "trait_type": "Latitude", "value": 37.7764 },
    { "trait_type": "Longitude", "value": -122.417 }
  ],
  "properties": {
    "latitude": 37.7764,
    "longitude": -122.417,
    "coordinates": {...},
    "map_link": "..."
  }
}
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_THIRDWEB_CLIENT_ID` | Thirdweb API key | `abc123...` |
| `VITE_CONTRACT_ADDRESS` | NFT contract on ApeChain | `0xdfd0...` |

## Network Details

- **Network**: ApeChain Curtis Testnet
- **Chain ID**: 33111
- **RPC**: https://curtis.rpc.caldera.xyz/http
- **Explorer**: https://curtis.explorer.caldera.xyz
- **Currency**: APE (test tokens)

## Troubleshooting

### "Please connect your wallet"
- Click the Connect Wallet button
- Choose a wallet option
- Approve the connection

### "Location access denied"
- Enable location permissions in browser
- Or use manual coordinate input

### "Transaction failed"
- Make sure you have APE tokens for gas
- Get test APE from Curtis faucet
- Check you're on the correct network

### "Wallet not detected"
- Install MetaMask or another wallet extension
- Or use email/social login option

## Development

### Add New Features

The main app logic is in `src/App.jsx`. Key functions:

- `getCurrentLocation()` - Get GPS coordinates
- `reverseGeocode()` - Get location name
- `mintCoordinateNFT()` - Mint the NFT
- `generateCoordinateSVG()` - Create image

### Styling

Uses Tailwind CSS with custom gradient backgrounds. Modify in:
- `src/App.jsx` - Component styles
- `tailwind.config.js` - Theme configuration
- `src/index.css` - Global styles

## Deployment

### Deploy to Vercel

```bash
npm run build
vercel deploy
```

### Deploy to Netlify

```bash
npm run build
netlify deploy --prod --dir=dist
```

### Environment Variables

Don't forget to set environment variables in your deployment platform:
- `VITE_THIRDWEB_CLIENT_ID`
- `VITE_CONTRACT_ADDRESS`

## Security

- Never commit `.env` to git (already in `.gitignore`)
- Client ID is safe to expose (it's public)
- Contract address is public on blockchain
- No private keys in frontend code

## Links

- **Thirdweb Dashboard**: https://thirdweb.com/dashboard
- **ApeChain Docs**: https://docs.apechain.com
- **Block Explorer**: https://curtis.explorer.caldera.xyz

## License

MIT

---

Built with ❤️ using Thirdweb and ApeChain
