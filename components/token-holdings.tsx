"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"

interface Token {
  mint: string
  symbol: string
  name: string
  balance: number
  decimals: number
  logoURI?: string
  price?: number
}

interface TokenHoldingsProps {
  walletAddress: string
}

export default function TokenHoldings({ walletAddress }: TokenHoldingsProps) {
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTokens = async () => {
      if (!walletAddress) return

      setLoading(true)
      try {
        // Simulate API call - In production, use Solana RPC or token registry
        await new Promise((resolve) => setTimeout(resolve, 1200))

        // Mock token data
        const mockTokens: Token[] = [
          {
            mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
            symbol: "USDC",
            name: "USD Coin",
            balance: 150.25,
            decimals: 6,
            logoURI: "/placeholder.svg?height=32&width=32",
            price: 1.0,
          },
          {
            mint: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
            symbol: "USDT",
            name: "Tether USD",
            balance: 75.5,
            decimals: 6,
            logoURI: "/placeholder.svg?height=32&width=32",
            price: 1.0,
          },
          {
            mint: "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So",
            symbol: "mSOL",
            name: "Marinade Staked SOL",
            balance: 12.8,
            decimals: 9,
            logoURI: "/placeholder.svg?height=32&width=32",
            price: 105.5,
          },
          {
            mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
            symbol: "BONK",
            name: "Bonk",
            balance: 1000000,
            decimals: 5,
            logoURI: "/placeholder.svg?height=32&width=32",
            price: 0.000015,
          },
          {
            mint: "7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs",
            symbol: "WIF",
            name: "dogwifhat",
            balance: 25.5,
            decimals: 6,
            logoURI: "/placeholder.svg?height=32&width=32",
            price: 2.85,
          },
        ]

        setTokens(mockTokens)
      } catch (error) {
        console.error("Error fetching tokens:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTokens()
  }, [walletAddress])

  const formatBalance = (balance: number, decimals: number) => {
    if (balance >= 1000000) {
      return `${(balance / 1000000).toFixed(2)}M`
    } else if (balance >= 1000) {
      return `${(balance / 1000).toFixed(2)}K`
    }
    return balance.toFixed(decimals > 2 ? 2 : decimals)
  }

  const calculateValue = (balance: number, price = 0) => {
    return (balance * price).toFixed(2)
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Token Holdings</CardTitle>
          <CardDescription>Your SPL token balances</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-4 w-[80px]" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-4 w-[60px]" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  const totalValue = tokens.reduce((sum, token) => sum + token.balance * (token.price || 0), 0)

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-green-500 to-emerald-600 text-white">
        <CardHeader>
          <CardTitle>Total Token Value</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">${totalValue.toFixed(2)}</div>
          <p className="text-green-100 mt-1">Across {tokens.length} tokens</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Token Holdings</CardTitle>
          <CardDescription>Your SPL token balances</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tokens.map((token) => (
              <div
                key={token.mint}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Image
                      src={token.logoURI || "/placeholder.svg?height=48&width=48"}
                      alt={token.symbol}
                      width={48}
                      height={48}
                      className="rounded-full"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{token.symbol}</h3>
                      <Badge variant="secondary" className="text-xs">
                        SPL
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{token.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    {formatBalance(token.balance, token.decimals)} {token.symbol}
                  </p>
                  {token.price && (
                    <p className="text-sm text-muted-foreground">≈ ${calculateValue(token.balance, token.price)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
