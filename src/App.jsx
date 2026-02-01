import { useState, useEffect } from 'react';
import { ConnectButton, useActiveAccount, useFetchWithPayment } from "thirdweb/react";
import { createThirdwebClient } from "thirdweb";
import { inAppWallet, createWallet } from "thirdweb/wallets";
import { defineChain } from "thirdweb/chains";
import TerritoryMap from './TerritoryMap';

// Configuration - Replace with your values
const THIRDWEB_CLIENT_ID = import.meta.env.VITE_THIRDWEB_CLIENT_ID || "0b85dae8b69b610db48a013fe8904b54";
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0xdfd042B29e1F0e99A0df00B4a75aDf24c7c84848";
const CHAIN_ID = 33111; // ApeChain Curtis Testnet

// Initialize Thirdweb client
const client = createThirdwebClient({
  clientId: THIRDWEB_CLIENT_ID,
});

// Define ApeChain
const apeChain = defineChain({
  id: CHAIN_ID,
  name: "ApeChain Curtis Testnet",
  rpc: "https://curtis.rpc.caldera.xyz/http",
  nativeCurrency: {
    name: "ApeCoin",
    symbol: "APE",
    decimals: 18
  },
  blockExplorers: [
    {
      name: "Explorer",
      url: "https://curtis.explorer.caldera.xyz"
    }
  ]
});

// Wallet options
const wallets = [
  inAppWallet({
    auth: {
      options: [
        "google",
        "discord",
        "telegram",
        "farcaster",
        "email",
        "x",
        "passkey",
        "phone",
      ],
    },
  }),
  createWallet("io.metamask"),
  createWallet("com.coinbase.wallet"),
  createWallet("me.rainbow"),
  createWallet("io.rabby"),
  createWallet("io.zerion.wallet"),
];

// Generate SVG for coordinates
function generateCoordinateSVG(lat, lng, locationName) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="500" height="500" fill="url(#bg)"/>
  <circle cx="250" cy="180" r="60" fill="#fff" opacity="0.9"/>
  <path d="M250 150 L250 210 M220 180 L280 180" stroke="#667eea" stroke-width="4" stroke-linecap="round"/>
  <circle cx="250" cy="180" r="25" fill="none" stroke="#764ba2" stroke-width="3"/>
  <text x="250" y="280" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#fff" text-anchor="middle">COORDINATES</text>
  <text x="250" y="320" font-family="monospace" font-size="18" fill="#fff" text-anchor="middle" opacity="0.95">${lat}</text>
  <text x="250" y="345" font-family="monospace" font-size="18" fill="#fff" text-anchor="middle" opacity="0.95">${lng}</text>
  <text x="250" y="390" font-family="Arial, sans-serif" font-size="14" fill="#fff" text-anchor="middle" opacity="0.8">${locationName}</text>
  <text x="250" y="450" font-family="Arial, sans-serif" font-size="12" fill="#fff" text-anchor="middle" opacity="0.6">Minted on ApeChain</text>
</svg>`;
}

function App() {
  const account = useActiveAccount();
  const { fetchWithPayment, isPending: isPaymentPending } = useFetchWithPayment(client);
  
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [locationName, setLocationName] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [mintStatus, setMintStatus] = useState('');
  const [txHash, setTxHash] = useState('');
  const [claimedCoordinates, setClaimedCoordinates] = useState([]);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [selectedTerritory, setSelectedTerritory] = useState(null); // NEW: For clicked territories
  const [paymentStatus, setPaymentStatus] = useState(''); // NEW: For x402 payment status

  // Load claimed coordinates on mount
  useEffect(() => {
    loadClaimedCoordinates();
  }, []);

  // Load claimed coordinates from backend
  const loadClaimedCoordinates = async () => {
    try {
      console.log('📍 Loading claimed territories...');
      const response = await fetch('http://localhost:3001/api/claimed-coordinates');
      const data = await response.json();
      setClaimedCoordinates(data.coordinates || []);
      console.log('✅ Loaded', data.coordinates?.length || 0, 'claimed territories');
    } catch (error) {
      console.error('❌ Failed to load claimed coordinates:', error);
    }
  };

  // Check coordinate availability
  const checkAvailability = async (lat, lng) => {
    if (!lat || !lng) return;
    
    setIsCheckingAvailability(true);
    setAvailabilityStatus(null);
    
    try {
      console.log('🔍 Checking availability for:', lat, lng);
      const response = await fetch('http://localhost:3001/api/check-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: lat, longitude: lng })
      });
      
      const result = await response.json();
      setAvailabilityStatus(result);
      
      if (result.valid) {
        console.log('✅ Territory available!');
      } else {
        console.log('❌ Territory unavailable:', result.message);
      }
    } catch (error) {
      console.error('❌ Failed to check availability:', error);
      setAvailabilityStatus({ valid: false, message: 'Failed to check availability' });
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  // Check availability when coordinates change
  useEffect(() => {
    if (latitude && longitude) {
      const timeoutId = setTimeout(() => {
        checkAvailability(latitude, longitude);
      }, 500); // Debounce for 500ms
      
      return () => clearTimeout(timeoutId);
    } else {
      setAvailabilityStatus(null);
    }
  }, [latitude, longitude]);

  // Log configuration on mount
  useEffect(() => {
    console.log('\n🎨 ===== COORDINATE NFT MINTER INITIALIZED =====');
    console.log('📅 Timestamp:', new Date().toISOString());
    console.log('\n⚙️ Configuration:');
    console.log('   Client ID:', THIRDWEB_CLIENT_ID);
    console.log('   Contract:', CONTRACT_ADDRESS);
    console.log('   Chain ID:', CHAIN_ID);
    console.log('   Chain Name:', apeChain.name);
    console.log('   RPC:', apeChain.rpc);
    console.log('   Explorer:', apeChain.blockExplorers[0].url);
    console.log('\n💰 Network:');
    console.log('   Name:', apeChain.nativeCurrency.name);
    console.log('   Symbol:', apeChain.nativeCurrency.symbol);
    console.log('   Decimals:', apeChain.nativeCurrency.decimals);
    console.log('\n👛 Wallet Status:');
    console.log('   Connected:', account ? 'Yes' : 'No');
    if (account) {
      console.log('   Address:', account.address);
    }
    console.log('\n✅ App ready for minting!\n');
  }, []);

  // Log wallet connection changes
  useEffect(() => {
    if (account) {
      console.log('\n👛 ===== WALLET CONNECTED =====');
      console.log('Address:', account.address);
      console.log('Timestamp:', new Date().toISOString());
    } else {
      console.log('\n👛 Wallet disconnected');
    }
  }, [account]);

  // Fallback: Get approximate location from IP
  const getLocationFromIP = async () => {
    console.log('\n🌐 ===== GETTING LOCATION FROM IP =====');
    setIsGettingLocation(true);
    setMintStatus('🌐 Getting approximate location from IP...');
    
    try {
      console.log('   → Fetching from ipapi.co...');
      const fetchStartTime = Date.now();
      const response = await fetch('https://ipapi.co/json/');
      
      // Check if response is ok
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      const fetchDuration = Date.now() - fetchStartTime;
      
      console.log('   ✅ Response received in', fetchDuration, 'ms');
      console.log('   📍 Raw data:', data);
      
      // Check for rate limit
      if (data.error) {
        console.warn('   ⚠️ API Error:', data.reason);
        throw new Error(data.reason || 'API rate limit exceeded');
      }
      
      if (data.latitude && data.longitude) {
        const lat = parseFloat(data.latitude).toFixed(7);
        const lng = parseFloat(data.longitude).toFixed(7);
        setLatitude(lat);
        setLongitude(lng);
        
        const locationName = data.city && data.region 
          ? `${data.city}, ${data.region}` 
          : data.city || 'Unknown';
        setLocationName(locationName);
        
        console.log('   ✅ Coordinates extracted:');
        console.log('      Latitude:', lat);
        console.log('      Longitude:', lng);
        console.log('      Location:', locationName);
        console.log('      Country:', data.country_name);
        console.log('      IP:', data.ip);
        
        setMintStatus(`✅ Approximate location: ${lat}, ${lng} (${locationName})`);
      } else {
        console.log('   ❌ No coordinates in response');
        setMintStatus('❌ Could not determine location. Please enter manually.');
      }
    } catch (error) {
      console.error('   ❌ IP location fetch failed:', error.message);
      console.error('   → Error details:', error);
      setMintStatus('❌ Could not get location. Please enter coordinates manually.');
    } finally {
      setIsGettingLocation(false);
      console.log('🏁 IP location process ended\n');
    }
  };

  // Get user's current location
  const getCurrentLocation = () => {
    console.log('\n🌍 ===== GETTING GPS LOCATION =====');
    setIsGettingLocation(true);
    setMintStatus('🌍 Getting your location...');

    if (!navigator.geolocation) {
      console.log('   ❌ Geolocation API not supported by browser');
      setMintStatus('❌ Geolocation not supported. Trying IP location...');
      getLocationFromIP();
      return;
    }
    console.log('   ✅ Geolocation API available');

    // Try with high accuracy first, then fallback to lower accuracy
    const tryGetLocation = (useHighAccuracy) => {
      const accuracyType = useHighAccuracy ? 'HIGH' : 'LOW';
      console.log(`\n📡 Attempting ${accuracyType} accuracy GPS...`);
      console.log('   Options:', {
        enableHighAccuracy: useHighAccuracy,
        timeout: useHighAccuracy ? 10000 : 15000,
        maximumAge: useHighAccuracy ? 0 : 300000
      });
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('   ✅ GPS position acquired!');
          console.log('   📍 Raw position:', {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy + 'm',
            altitude: position.coords.altitude,
            heading: position.coords.heading,
            speed: position.coords.speed,
            timestamp: new Date(position.timestamp).toISOString()
          });
          
          const lat = position.coords.latitude.toFixed(7);
          const lng = position.coords.longitude.toFixed(7);
          setLatitude(lat);
          setLongitude(lng);
          setMintStatus(`✅ Location found: ${lat}, ${lng}`);
          setIsGettingLocation(false);
          
          console.log('   ✅ Coordinates formatted:');
          console.log('      Latitude:', lat);
          console.log('      Longitude:', lng);
          console.log('      Accuracy:', position.coords.accuracy.toFixed(2), 'meters');
          
          // Try to get location name from reverse geocoding
          console.log('   → Starting reverse geocoding...');
          reverseGeocode(lat, lng);
        },
        (error) => {
          console.error('   ❌ GPS error:', {
            code: error.code,
            message: error.message,
            PERMISSION_DENIED: error.code === 1,
            POSITION_UNAVAILABLE: error.code === 2,
            TIMEOUT: error.code === 3
          });
          
          // If high accuracy failed, try without it
          if (useHighAccuracy) {
            console.log('   → Trying low accuracy fallback...');
            setMintStatus('⏳ Trying alternative location method...');
            setTimeout(() => tryGetLocation(false), 500);
          } else {
            // Final fallback: try IP-based location
            console.log('   → GPS failed, falling back to IP location...');
            setMintStatus('⏳ Trying IP-based location...');
            setTimeout(() => getLocationFromIP(), 500);
          }
        },
        {
          enableHighAccuracy: useHighAccuracy,
          timeout: useHighAccuracy ? 10000 : 15000,
          maximumAge: useHighAccuracy ? 0 : 300000 // 5 minutes cache for low accuracy
        }
      );
    };

    // Start with high accuracy
    tryGetLocation(true);
  };

  // Reverse geocode to get location name
  const reverseGeocode = async (lat, lng) => {
    console.log('\n🗺️  Starting reverse geocoding...');
    console.log('   Coordinates:', lat, lng);
    
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
      console.log('   → Fetching from Nominatim...');
      
      const fetchStartTime = Date.now();
      const response = await fetch(url);
      const data = await response.json();
      const fetchDuration = Date.now() - fetchStartTime;
      
      console.log('   ✅ Response received in', fetchDuration, 'ms');
      console.log('   📍 Full address:', data.display_name);
      
      const name = data.display_name?.split(',').slice(0, 2).join(', ') || `Location ${lat}, ${lng}`;
      setLocationName(name);
      
      console.log('   ✅ Location name set:', name);
      console.log('   Additional details:', {
        type: data.type,
        osm_type: data.osm_type,
        addresstype: data.addresstype
      });
    } catch (error) {
      console.error('   ❌ Reverse geocoding failed:', error.message);
      const fallbackName = `Location ${lat}, ${lng}`;
      setLocationName(fallbackName);
      console.log('   → Using fallback name:', fallbackName);
    }
    console.log('🏁 Reverse geocoding ended\n');
  };

  // Mint NFT via backend API
  const mintCoordinateNFT = async () => {
    console.log('\n🚀 ===== MINT NFT PROCESS STARTED =====');
    console.log('Timestamp:', new Date().toISOString());
    
    if (!account) {
      console.log('❌ No wallet connected');
      setMintStatus('❌ Please connect your wallet first');
      return;
    }
    console.log('✅ Wallet connected:', account.address);

    if (!latitude || !longitude) {
      console.log('❌ Missing coordinates');
      setMintStatus('❌ Please provide coordinates');
      return;
    }

    setIsMinting(true);
    setMintStatus('🎨 Sending mint request to backend...');

    try {
      const backendUrl = 'http://localhost:3001/api/mint';
      console.log('📡 Calling backend API:', backendUrl);

      const response = await fetch(backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          latitude,
          longitude,
          locationName: locationName || `Coordinate ${latitude}, ${longitude}`,
          toAddress: account.address
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Backend minting failed');
      }

      const result = await response.json();
      console.log('✅ Mint successful!', result);

      setTxHash(result.transactionHash);
      setMintStatus('✅ NFT Minted Successfully!');

      // Reload claimed coordinates to update map
      await loadClaimedCoordinates();
      
      // Clear the selection so green circle disappears and new red circle shows
      setTimeout(() => {
        setLatitude('');
        setLongitude('');
        setLocationName('');
        setAvailabilityStatus(null);
      }, 2000); // Wait 2 seconds so user sees success message

    } catch (error) {
      console.error('❌ Mint failed:', error.message);
      
      let errorMsg = error.message;
      if (errorMsg.includes('Failed to fetch')) {
        errorMsg = 'Cannot connect to backend. Make sure backend is running: cd backend && npm start';
      }
      
      setMintStatus(`❌ Error: ${errorMsg}`);
    } finally {
      setIsMinting(false);
    }
  };

  // Enable x402 payments on a territory (owner only)
  const enablePayments = async (tokenId, priceInAPE = "0.01") => {
    if (!account) {
      setPaymentStatus('❌ Please connect your wallet first');
      return;
    }

    try {
      setPaymentStatus('🔄 Enabling payments...');
      
      const response = await fetch(`http://localhost:3001/api/territory/${tokenId}/enable-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerAddress: account.address,
          priceInAPE
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to enable payments');
      }

      const result = await response.json();
      console.log('✅ Payments enabled:', result);
      
      setPaymentStatus(`✅ Payments enabled! Price: ${priceInAPE} APE`);
      
      // Reload territories to update UI
      await loadClaimedCoordinates();
      
      setTimeout(() => setPaymentStatus(''), 3000);
    } catch (error) {
      console.error('❌ Enable payments error:', error);
      setPaymentStatus(`❌ Error: ${error.message}`);
    }
  };

  // Disable x402 payments on a territory (owner only)
  const disablePayments = async (tokenId) => {
    if (!account) {
      setPaymentStatus('❌ Please connect your wallet first');
      return;
    }

    try {
      setPaymentStatus('🔄 Disabling payments...');
      
      const response = await fetch(`http://localhost:3001/api/territory/${tokenId}/disable-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerAddress: account.address
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to disable payments');
      }

      const result = await response.json();
      console.log('✅ Payments disabled:', result);
      
      setPaymentStatus('✅ Payments disabled - territory is now free!');
      
      // Reload territories to update UI
      await loadClaimedCoordinates();
      
      setTimeout(() => setPaymentStatus(''), 3000);
    } catch (error) {
      console.error('❌ Disable payments error:', error);
      setPaymentStatus(`❌ Error: ${error.message}`);
    }
  };

  // Fetch territory details with x402 payment (if required)
  const fetchTerritoryDetails = async (tokenId) => {
    try {
      setPaymentStatus('🔄 Fetching details...');
      
      // Use useFetchWithPayment hook for x402 payment
      const data = await fetchWithPayment(`http://localhost:3001/api/territory/${tokenId}/details`);
      
      console.log('✅ Territory details fetched:', data);
      
      if (data.paid) {
        setPaymentStatus(`✅ Payment successful! Paid ${data.paidAmount} APE`);
      } else if (data.free) {
        setPaymentStatus('✅ Free territory - no payment required');
      }
      
      // Update selected territory with full details
      setSelectedTerritory(data.territory);
      
      setTimeout(() => setPaymentStatus(''), 3000);
      
      return data;
    } catch (error) {
      console.error('❌ Fetch territory error:', error);
      setPaymentStatus(`❌ Error: ${error.message}`);
      throw error;
    }
  };

  return (
    <div className="h-screen flex bg-black overflow-hidden">
      {/* Full-Screen Map - Left Side */}
      <div className="flex-1 relative">
        <TerritoryMap
          claimedCoordinates={claimedCoordinates}
          selectedLocation={
            latitude && longitude
              ? { lat: parseFloat(latitude), lng: parseFloat(longitude), name: locationName }
              : null
          }
          onMapClick={(lat, lng) => {
            if (account) {
              setLatitude(lat.toFixed(7));
              setLongitude(lng.toFixed(7));
              reverseGeocode(lat, lng);
              setSelectedTerritory(null); // Clear selected territory when selecting new coords
            }
          }}
          onTerritoryClick={(territory) => {
            setSelectedTerritory(territory); // NEW: Show details when clicking claimed territory
          }}
        />
      </div>

      {/* Control Panel - Right Sidebar */}
      <div className="w-96 bg-gradient-to-br from-purple-900/95 via-indigo-900/95 to-purple-800/95 backdrop-blur-xl border-l border-white/10 overflow-y-auto shadow-2xl">
        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="text-center border-b border-white/10 pb-4">
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-400">
              APE the Map
            </h1>
            <p className="text-white/50 text-xs mt-1">Claim Coordinates on ApeChain</p>
          </div>

          {/* Connect Wallet */}
          <ConnectButton
            client={client}
            connectModal={{ size: "compact" }}
            wallets={wallets}
            chain={apeChain}
          />

          {/* Wallet Status */}
          {account ? (
            <div className="p-2 bg-green-500/20 border border-green-500/50 rounded-lg">
              <p className="text-green-100 text-xs">
                ✅ {account.address.slice(0, 6)}...{account.address.slice(-4)}
              </p>
            </div>
          ) : (
            <div className="p-2 bg-yellow-500/20 border border-yellow-500/50 rounded-lg">
              <p className="text-yellow-100 text-xs">⚠️ Connect wallet</p>
            </div>
          )}

          {/* Manual Input */}
          <div className="space-y-2.5">
            <div>
              <label className="block text-white/70 text-xs font-medium mb-1">Latitude</label>
              <input
                type="number"
                step="0.0000001"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="Click map or enter manually"
                disabled={!account}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-white/70 text-xs font-medium mb-1">Longitude</label>
              <input
                type="number"
                step="0.0000001"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="Click map or enter manually"
                disabled={!account}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-white/70 text-xs font-medium mb-1">Name (Optional)</label>
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Location name"
                disabled={!account}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
              />
            </div>
          </div>

          {/* Availability Status - SIMPLIFIED */}
          {latitude && longitude && !selectedTerritory && (
            <div>
              {isCheckingAvailability ? (
                <div className="p-2.5 bg-blue-500/20 border border-blue-500/50 rounded-lg">
                  <p className="text-blue-100 text-xs">🔍 Checking availability...</p>
                </div>
              ) : availabilityStatus ? (
                availabilityStatus.valid ? (
                  <div className="p-2.5 bg-green-500/20 border border-green-500/50 rounded-lg">
                    <p className="text-green-100 text-xs font-bold">✅ Available!</p>
                    <p className="text-green-100/60 text-xs mt-0.5">Ready to mint</p>
                  </div>
                ) : (
                  <div className="p-2.5 bg-red-500/20 border border-red-500/50 rounded-lg">
                    <p className="text-red-100 text-xs font-bold">❌ Too close to existing claim</p>
                    <p className="text-red-100/60 text-xs mt-0.5">
                      {availabilityStatus.conflictingClaim?.distanceAway?.toFixed(2)} mi away • Min: 0.15 mi
                    </p>
                  </div>
                )
              ) : null}
            </div>
          )}

          {/* Selected Territory Details - ONLY when clicked on map */}
          {selectedTerritory && (
            <div className="p-3 bg-purple-500/20 border border-purple-500/50 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-purple-100 text-xs font-bold">📍 Territory Details</p>
                <button 
                  onClick={() => setSelectedTerritory(null)}
                  className="text-purple-300 hover:text-purple-100 text-xs"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-1.5 text-xs">
                {/* Location */}
                <div className="bg-purple-500/10 rounded p-1.5">
                  <p className="text-purple-100/80 font-medium">{selectedTerritory.locationName}</p>
                  <p className="text-purple-100/50 text-xs">
                    {selectedTerritory.latitude?.toFixed(4)}, {selectedTerritory.longitude?.toFixed(4)}
                  </p>
                </div>

                {/* Owner */}
                {selectedTerritory.owner && (
                  <div>
                    <p className="text-purple-100/60 text-xs mb-0.5">👤 Owner:</p>
                    <a
                      href={`https://curtis.explorer.caldera.xyz/address/${selectedTerritory.owner}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-300 hover:text-purple-200 underline break-all"
                    >
                      {selectedTerritory.owner?.slice(0, 6)}...{selectedTerritory.owner?.slice(-4)}
                    </a>
                  </div>
                )}

                {/* Transaction */}
                {selectedTerritory.transactionHash && (
                  <div>
                    <p className="text-purple-100/60 text-xs mb-0.5">🔗 Transaction:</p>
                    <a
                      href={`https://curtis.explorer.caldera.xyz/tx/${selectedTerritory.transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-300 hover:text-purple-200 underline break-all"
                    >
                      {selectedTerritory.transactionHash?.slice(0, 8)}...{selectedTerritory.transactionHash?.slice(-6)}
                    </a>
                  </div>
                )}

                {/* IPFS */}
                {selectedTerritory.ipfsUrl && (
                  <div>
                    <p className="text-purple-100/60 text-xs mb-0.5">📦 Metadata:</p>
                    <a
                      href={selectedTerritory.ipfsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-300 hover:text-purple-200 underline break-all"
                    >
                      View on IPFS ↗
                    </a>
                  </div>
                )}

                {/* Token ID */}
                {selectedTerritory.tokenId && (
                  <div>
                    <p className="text-purple-100/60 text-xs">🎨 Token ID: <span className="text-purple-200 font-mono">{selectedTerritory.tokenId}</span></p>
                  </div>
                )}

                {/* Claimed Date */}
                {selectedTerritory.claimedAt && (
                  <div>
                    <p className="text-purple-100/60 text-xs">📅 Claimed: <span className="text-purple-200">{new Date(selectedTerritory.claimedAt).toLocaleDateString()}</span></p>
                  </div>
                )}

                {/* Payment Status */}
                {selectedTerritory.paymentsEnabled !== undefined && (
                  <div className="border-t border-purple-500/30 pt-2 mt-2">
                    <p className="text-purple-100/80 text-xs font-bold mb-1.5">💰 Payment Status:</p>
                    {selectedTerritory.paymentsEnabled ? (
                      <div className="bg-yellow-500/20 border border-yellow-500/50 rounded p-1.5">
                        <p className="text-yellow-100 text-xs font-bold">🔒 Paid Territory</p>
                        <p className="text-yellow-100/70 text-xs">{selectedTerritory.priceInAPE} APE to view full details</p>
                      </div>
                    ) : (
                      <div className="bg-green-500/20 border border-green-500/50 rounded p-1.5">
                        <p className="text-green-100 text-xs font-bold">🆓 Free Territory</p>
                        <p className="text-green-100/70 text-xs">No payment required</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Owner Controls - Show ONLY if user is the owner */}
                {account && selectedTerritory.owner && 
                 account.address.toLowerCase() === selectedTerritory.owner.toLowerCase() && (
                  <div className="border-t border-purple-500/30 pt-2 mt-2 space-y-2">
                    <p className="text-purple-100/80 text-xs font-bold">👑 Owner Controls:</p>
                    
                    {selectedTerritory.paymentsEnabled ? (
                      <button
                        onClick={() => disablePayments(selectedTerritory.tokenId)}
                        disabled={isPaymentPending}
                        className="w-full bg-red-500/80 hover:bg-red-600 text-white text-xs font-bold py-2 px-3 rounded transition-colors disabled:opacity-50"
                      >
                        {isPaymentPending ? '⏳ Processing...' : '🚫 Disable Payments (Make Free)'}
                      </button>
                    ) : (
                      <button
                        onClick={() => enablePayments(selectedTerritory.tokenId, "0.01")}
                        disabled={isPaymentPending}
                        className="w-full bg-green-500/80 hover:bg-green-600 text-white text-xs font-bold py-2 px-3 rounded transition-colors disabled:opacity-50"
                      >
                        {isPaymentPending ? '⏳ Processing...' : '💰 Enable Payments (0.01 APE)'}
                      </button>
                    )}
                  </div>
                )}

                {/* Non-Owner: Pay to View (if payments enabled) */}
                {account && selectedTerritory.owner && 
                 selectedTerritory.paymentsEnabled &&
                 account.address.toLowerCase() !== selectedTerritory.owner.toLowerCase() && (
                  <div className="border-t border-purple-500/30 pt-2 mt-2">
                    <button
                      onClick={() => fetchTerritoryDetails(selectedTerritory.tokenId)}
                      disabled={isPaymentPending}
                      className="w-full bg-yellow-500/80 hover:bg-yellow-600 text-black text-xs font-bold py-2 px-3 rounded transition-colors disabled:opacity-50"
                    >
                      {isPaymentPending ? '⏳ Processing Payment...' : `🔓 Pay ${selectedTerritory.priceInAPE} APE to View Full Details`}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mint Button */}
          <button
            onClick={mintCoordinateNFT}
            disabled={isMinting || !account || !latitude || !longitude || (availabilityStatus && !availabilityStatus.valid)}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-3 px-4 rounded-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
          >
            {isMinting ? '⏳ Minting...' : '🎨 Mint NFT'}
          </button>

          {/* Status Messages */}
          {mintStatus && (
            <div className="p-2.5 bg-white/10 border border-white/20 rounded-lg">
              <p className="text-white text-xs">{mintStatus}</p>
            </div>
          )}

          {/* Payment Status Messages */}
          {paymentStatus && (
            <div className="p-2.5 bg-white/10 border border-white/20 rounded-lg">
              <p className="text-white text-xs">{paymentStatus}</p>
            </div>
          )}

          {/* Transaction Hash */}
          {txHash && (
            <div className="p-2.5 bg-green-500/20 border border-green-500/50 rounded-lg">
              <p className="text-green-100 text-xs mb-1">TX:</p>
              <a
                href={`https://curtis.explorer.caldera.xyz/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-300 text-xs break-all hover:underline"
              >
                {txHash.slice(0, 10)}...{txHash.slice(-8)}
              </a>
            </div>
          )}

          {/* Info Tooltip - Compact */}
          <div className="relative group">
            <button className="w-full bg-white/5 hover:bg-white/10 rounded-lg p-2.5 border border-white/10 hover:border-white/20 transition-all flex items-center justify-center gap-2 text-white/70 hover:text-white text-xs">
              <span className="text-lg">ℹ️</span>
              <span className="font-medium">How it works</span>
              <span className="text-white/40 text-xs">(hover)</span>
            </button>
            
            {/* Hover Tooltip */}
            <div className="absolute bottom-full left-0 right-0 mb-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none">
              <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-lg p-3 border border-purple-400/50 shadow-2xl">
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-purple-900 rotate-45 border-r border-b border-purple-400/50"></div>
                <p className="text-white font-bold text-xs mb-2">📍 Quick Guide</p>
                <ul className="space-y-1.5 text-white/80 text-xs">
                  <li className="flex items-start gap-1.5">
                    <span className="text-green-400 mt-0.5">•</span>
                    <span>Connect wallet</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-blue-400 mt-0.5">•</span>
                    <span>Click map to select coordinates</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-yellow-400 mt-0.5">•</span>
                    <span>Check availability (0.15 mi)</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-purple-400 mt-0.5">•</span>
                    <span>Mint to claim territory</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3 text-center">
            <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-400">
              {claimedCoordinates.length}
            </p>
            <p className="text-white/50 text-xs mt-0.5">Claimed Territories</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
