"use client"

import { useWallet } from "@solana/wallet-adapter-react"
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, LogOut, CheckCircle } from "lucide-react"

/**
 * Wallet Connection Component
 * Handles wallet connection/disconnection and displays connection status
 */
export default function WalletConnection() {
  const { connected, disconnect, wallet } = useWallet()

  // Show disconnect button and status when connected
  if (connected) {
    return (
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium text-green-700">{wallet?.adapter.name} Connected</span>
        </div>
        <Button onClick={disconnect} variant="outline" size="sm" className="flex items-center gap-2">
          <LogOut className="h-4 w-4" />
          Disconnect
        </Button>
      </div>
    )
  }

  // Show connection card when not connected
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Wallet className="h-5 w-5" />
          Connect Your Wallet
        </CardTitle>
        <CardDescription>Connect your Phantom or Solflare wallet to get started</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <WalletMultiButton className="!bg-blue-600 hover:!bg-blue-700 !rounded-lg !font-medium !px-6 !py-3" />
      </CardContent>
    </Card>
  )
}
