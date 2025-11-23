"use client"

import { WalletAdapterNetwork } from "@solana/wallet-adapter-base"
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react"
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui"
import { PhantomWalletAdapter, SolflareWalletAdapter } from "@solana/wallet-adapter-wallets"
import { useEffect, useMemo } from "react"
import MobileAppContainer from "@/components/mobile-app-container"

// Import wallet adapter CSS
import "@solana/wallet-adapter-react-ui/styles.css"
import { BridjetComponent, BridjetProvider, sdk, SendContractActionWeb, setupBridjet } from "@/bridjet"
import { MiniKitProvider } from "@worldcoin/minikit-js/minikit-provider";

/**
 * Mobile Banking App UI
 * A mobile-first wallet visualizer based on the provided design
 */
export default function Home() {
  // Configure network
  const network = WalletAdapterNetwork.Mainnet

  // RPC endpoint (client-side safe)
  const endpoint = useMemo(() => {
    return "https://api.mainnet-beta.solana.com"
  }, [])

  // Configure supported wallets
  const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter()], [])
  setupBridjet({
    providers: {
      types: [
        "worldcoin",
        "lemon",
        "farcaster",
        "base",
        "rostock",
        "xmtp",
        "default",
      ],
      defaultType: "default",
      detectProvider: (host: string) => {
        const lowerHost = host.toLowerCase();
        if (lowerHost.includes("worldcoin.")) return "worldcoin";
        if (lowerHost.includes("lemon.")) return "lemon";
        if (lowerHost.includes("farcaster.")) return "farcaster";
        if (lowerHost.includes("base.")) return "base";
        if (lowerHost.includes("rostock.")) return "rostock";
        if (lowerHost.includes("xmtp.")) return "xmtp";
        return "default";
      },
    },
    switchAdapter: {
      defaultPath: "/.well-known/farcaster.json",
    },
    messages: {
      useBridjetError: "useBridjet debe ser usado dentro de un BridjetProvider",
    },
    autoInitializeAdapters: true,
  });

  useEffect(() => {
    sdk.actions.ready();
  }, []);

  return (
    <BridjetProvider>
      {/* <ConnectionProvider endpoint={endpoint}> */}
      {/* <WalletProvider wallets={wallets} autoConnect>  */}
      {/* <WalletModalProvider> */}
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white h-[844px] rounded-[40px] shadow-2xl overflow-hidden relative border-8 border-gray-900 ring-2 ring-gray-900/50">
          <BridjetComponent provider={"default"}>
            <MobileAppContainer />
          </BridjetComponent>

          <BridjetComponent provider={"worldcoin"}>
            <MiniKitProvider>
              <MobileAppContainer />
            </MiniKitProvider>
          </BridjetComponent>


          <BridjetComponent provider={"base"}>
            <MobileAppContainer />
          </BridjetComponent>
        </div>
      </div>
      {/* </WalletModalProvider> */}
      {/* </WalletProvider> */}
      {/* </ConnectionProvider> */}
    </BridjetProvider>
  )
}
