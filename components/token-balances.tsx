"use client"

import { useState, useEffect } from "react"
import { useConnection } from "@solana/wallet-adapter-react"
import { PublicKey, type ParsedAccountData, Connection } from "@solana/web3.js"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Coins, ExternalLink, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { demoTokens } from "./demo-data"

/**
 * Interface for SPL Token Account Data
 */
interface TokenAccount {
  mint: string
  amount: string
  decimals: number
  uiAmount: number
}

/**
 * Interface for Token Metadata from Jupiter Token List
 */
interface TokenMetadata {
  address: string
  symbol: string
  name: string
  logoURI?: string
  decimals: number
}

interface TokenBalancesProps {
  walletAddress: string
}

/**
 * Token Balances Component
 * Fetches and displays SPL token balances using Solana RPC methods
 * Uses Jupiter Token List for metadata (symbols, names, logos)
 */
export default function TokenBalances({ walletAddress }: TokenBalancesProps) {
  const { connection } = useConnection()
  const [tokenAccounts, setTokenAccounts] = useState<TokenAccount[]>([])
  const [tokenMetadata, setTokenMetadata] = useState<Map<string, TokenMetadata>>(new Map())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /**
   * Get fallback RPC endpoints
   */
  const getFallbackEndpoints = () => [
    "https://api.mainnet-beta.solana.com",
    "https://rpc.ankr.com/solana",
    "https://solana-api.projectserum.com",
  ]

  /**
   * Fetch token metadata from Jupiter Token List
   */
  useEffect(() => {
    const fetchTokenMetadata = async () => {
      try {
        const response = await fetch("https://token.jup.ag/all")
        const tokens: TokenMetadata[] = await response.json()

        // Create a map for quick lookups by mint address
        const metadataMap = new Map<string, TokenMetadata>()
        tokens.forEach((token) => {
          metadataMap.set(token.address, token)
        })

        setTokenMetadata(metadataMap)
      } catch (error) {
        console.error("Error fetching token metadata:", error)
      }
    }

    fetchTokenMetadata()
  }, [])

  /**
   * Fetch SPL token accounts with multiple fallback endpoints
   */
  useEffect(() => {
    const fetchTokenBalances = async () => {
      if (!walletAddress) return

      setLoading(true)
      setError(null)

      const publicKey = new PublicKey(walletAddress)
      let lastError: any = null

      // Try primary connection first
      try {
        const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
          programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
        })

        const parsedTokens: TokenAccount[] = tokenAccounts.value
          .map((account) => {
            const parsedData = account.account.data as ParsedAccountData
            const tokenInfo = parsedData.parsed.info

            return {
              mint: tokenInfo.mint,
              amount: tokenInfo.tokenAmount.amount,
              decimals: tokenInfo.tokenAmount.decimals,
              uiAmount: tokenInfo.tokenAmount.uiAmount || 0,
            }
          })
          .filter((token) => token.uiAmount > 0)

        setTokenAccounts(parsedTokens)
        setLoading(false)
        return
      } catch (error) {
        console.warn("Primary RPC failed for tokens:", error)
        lastError = error
      }

      // Try fallback endpoints
      const fallbackEndpoints = getFallbackEndpoints()

      for (const endpoint of fallbackEndpoints) {
        try {
          console.log(`Trying fallback endpoint for tokens: ${endpoint}`)
          const fallbackConnection = new Connection(endpoint)
          const tokenAccounts = await fallbackConnection.getParsedTokenAccountsByOwner(publicKey, {
            programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
          })

          const parsedTokens: TokenAccount[] = tokenAccounts.value
            .map((account) => {
              const parsedData = account.account.data as ParsedAccountData
              const tokenInfo = parsedData.parsed.info

              return {
                mint: tokenInfo.mint,
                amount: tokenInfo.tokenAmount.amount,
                decimals: tokenInfo.tokenAmount.decimals,
                uiAmount: tokenInfo.tokenAmount.uiAmount || 0,
              }
            })
            .filter((token) => token.uiAmount > 0)

          setTokenAccounts(parsedTokens)
          console.log(`Successfully fetched tokens from: ${endpoint}`)
          setLoading(false)
          return
        } catch (error) {
          console.warn(`Fallback endpoint ${endpoint} failed for tokens:`, error)
          lastError = error
        }
      }

      // If all endpoints fail, show demo data
      console.error("All RPC endpoints failed for tokens:", lastError)
      console.log("Using demo token data due to RPC limitations")
      setTokenAccounts(demoTokens)
      setError("Using demo data - RPC access limited. Connect to see your actual tokens.")
      setLoading(false)
    }

    fetchTokenBalances()
  }, [walletAddress, connection])

  /**
   * Format token balance for display
   */
  const formatBalance = (balance: number, decimals: number): string => {
    if (balance >= 1000000) {
      return `${(balance / 1000000).toFixed(2)}M`
    } else if (balance >= 1000) {
      return `${(balance / 1000).toFixed(2)}K`
    }
    return balance.toFixed(Math.min(decimals, 6))
  }

  // Loading state
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-5 w-5" />
            SPL Token Balances
          </CardTitle>
          <CardDescription>Loading your token holdings...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-4 w-[80px]" />
              </div>
              <Skeleton className="h-4 w-[80px]" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="h-5 w-5" />
          SPL Token Balances
        </CardTitle>
        <CardDescription>
          {error ? "Demo data shown" : `${tokenAccounts.length} tokens found in your wallet`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {tokenAccounts.length === 0 ? (
          <div className="text-center py-8">
            <Coins className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No SPL tokens found in this wallet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tokenAccounts.map((token) => {
              const metadata = tokenMetadata.get(token.mint)

              return (
                <div
                  key={token.mint}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    {/* Token Logo */}
                    <div className="relative w-12 h-12">
                      {metadata?.logoURI ? (
                        <Image
                          src={metadata.logoURI || "/placeholder.svg"}
                          alt={metadata.symbol || "Token"}
                          width={48}
                          height={48}
                          className="rounded-full"
                          onError={(e) => {
                            e.currentTarget.src = "/placeholder.svg?height=48&width=48"
                          }}
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                          <Coins className="h-6 w-6 text-gray-500" />
                        </div>
                      )}
                    </div>

                    {/* Token Info */}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{metadata?.symbol || "Unknown Token"}</h3>
                        <Badge variant="secondary" className="text-xs">
                          SPL
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{metadata?.name || "Unknown Token Name"}</p>
                      <p className="text-xs text-gray-500 font-mono">
                        {token.mint.slice(0, 8)}...{token.mint.slice(-8)}
                      </p>
                    </div>
                  </div>

                  {/* Token Balance and Actions */}
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="font-semibold">{formatBalance(token.uiAmount, token.decimals)}</p>
                      <p className="text-sm text-gray-500">{metadata?.symbol || "TOKENS"}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`https://solscan.io/token/${token.mint}`, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
