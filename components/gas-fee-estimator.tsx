"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useConnection } from "@solana/wallet-adapter-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Fuel, ArrowUpDown, ImageIcon, Coins, RefreshCw, TrendingUp, AlertCircle, DollarSign, Zap } from "lucide-react"

interface GasFeeData {
  currentFee: number // in lamports
  currentFeeSOL: number // in SOL
  currentFeeUSD: number // in USD
  solPrice: number // SOL price in USD
  lastUpdated: number
  networkCongestion: "low" | "medium" | "high"
}

interface TransactionType {
  name: string
  description: string
  estimatedFee: number // in lamports
  estimatedFeeSOL: number
  estimatedFeeUSD: number
  icon: React.ReactNode
  complexity: "simple" | "medium" | "complex"
  color: string
}

export default function GasFeeEstimator() {
  const { connection } = useConnection()
  const [gasFeeData, setGasFeeData] = useState<GasFeeData | null>(null)
  const [transactionTypes, setTransactionTypes] = useState<TransactionType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastRefresh, setLastRefresh] = useState<number>(0)

  /**
   * Fetch current SOL price from CoinGecko
   */
  const fetchSOLPrice = async (): Promise<number> => {
    try {
      const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd")
      const data = await response.json()
      return data.solana?.usd || 100 // fallback to $100 if API fails
    } catch (error) {
      console.error("Error fetching SOL price:", error)
      return 100 // fallback price
    }
  }

  /**
   * Fetch recent transaction fees from Solana RPC
   */
  const fetchRecentFees = async (): Promise<number> => {
    try {
      // Get recent block with transactions
      const slot = await connection.getSlot()
      const block = await connection.getBlock(slot - 1, {
        maxSupportedTransactionVersion: 0,
      })

      if (block && block.transactions.length > 0) {
        // Calculate average fee from recent transactions
        const fees = block.transactions
          .filter((tx) => tx.meta && !tx.meta.err)
          .map((tx) => tx.meta!.fee)
          .filter((fee) => fee > 0)

        if (fees.length > 0) {
          return fees.reduce((sum, fee) => sum + fee, 0) / fees.length
        }
      }

      // Fallback to standard fee
      return 5000 // 0.000005 SOL
    } catch (error) {
      console.error("Error fetching recent fees:", error)
      return 5000 // fallback fee
    }
  }

  /**
   * Determine network congestion based on current fees
   */
  const getNetworkCongestion = (currentFee: number): "low" | "medium" | "high" => {
    if (currentFee <= 5000) return "low"
    if (currentFee <= 10000) return "medium"
    return "high"
  }

  /**
   * Generate transaction type estimates
   */
  const generateTransactionEstimates = (baseFee: number, solPrice: number): TransactionType[] => {
    const LAMPORTS_PER_SOL = 1000000000

    const types = [
      {
        name: "Simple Transfer",
        description: "Send SOL to another wallet",
        estimatedFee: baseFee,
        complexity: "simple" as const,
        icon: <ArrowUpDown className="h-4 w-4" />,
        color: "bg-blue-500",
      },
      {
        name: "Token Transfer",
        description: "Send SPL tokens",
        estimatedFee: baseFee * 1.2, // slightly higher for token accounts
        complexity: "simple" as const,
        icon: <Coins className="h-4 w-4" />,
        color: "bg-green-500",
      },
      {
        name: "DEX Swap",
        description: "Swap tokens on Jupiter/Raydium",
        estimatedFee: baseFee * 2.5, // multiple instructions
        complexity: "medium" as const,
        icon: <Zap className="h-4 w-4" />,
        color: "bg-purple-500",
      },
      {
        name: "NFT Mint",
        description: "Mint a new NFT",
        estimatedFee: baseFee * 3, // metadata + mint instructions
        complexity: "complex" as const,
        icon: <ImageIcon className="h-4 w-4" />,
        color: "bg-pink-500",
      },
      {
        name: "Staking",
        description: "Delegate SOL to validator",
        estimatedFee: baseFee * 1.5, // create stake account + delegate
        complexity: "medium" as const,
        icon: <TrendingUp className="h-4 w-4" />,
        color: "bg-orange-500",
      },
      {
        name: "Program Interaction",
        description: "Complex DeFi operations",
        estimatedFee: baseFee * 4, // multiple program calls
        complexity: "complex" as const,
        icon: <Fuel className="h-4 w-4" />,
        color: "bg-red-500",
      },
    ]

    return types.map((type) => ({
      ...type,
      estimatedFeeSOL: type.estimatedFee / LAMPORTS_PER_SOL,
      estimatedFeeUSD: (type.estimatedFee / LAMPORTS_PER_SOL) * solPrice,
    }))
  }

  /**
   * Fetch all gas fee data
   */
  const fetchGasFeeData = async () => {
    setLoading(true)
    setError(null)

    try {
      // Fetch SOL price and recent fees in parallel
      const [solPrice, recentFee] = await Promise.all([fetchSOLPrice(), fetchRecentFees()])

      const LAMPORTS_PER_SOL = 1000000000
      const currentFeeSOL = recentFee / LAMPORTS_PER_SOL
      const currentFeeUSD = currentFeeSOL * solPrice
      const networkCongestion = getNetworkCongestion(recentFee)

      const gasFeeData: GasFeeData = {
        currentFee: recentFee,
        currentFeeSOL,
        currentFeeUSD,
        solPrice,
        lastUpdated: Date.now(),
        networkCongestion,
      }

      const transactionEstimates = generateTransactionEstimates(recentFee, solPrice)

      setGasFeeData(gasFeeData)
      setTransactionTypes(transactionEstimates)
      setLastRefresh(Date.now())
    } catch (error) {
      console.error("Error fetching gas fee data:", error)
      setError("Failed to fetch gas fee data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  /**
   * Auto-refresh every 30 seconds
   */
  useEffect(() => {
    fetchGasFeeData()

    const interval = setInterval(() => {
      fetchGasFeeData()
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [connection])

  /**
   * Manual refresh
   */
  const handleRefresh = () => {
    fetchGasFeeData()
  }

  /**
   * Get congestion color
   */
  const getCongestionColor = (congestion: string) => {
    switch (congestion) {
      case "low":
        return "text-green-600 bg-green-50 border-green-200"
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "high":
        return "text-red-600 bg-red-50 border-red-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  /**
   * Get complexity color
   */
  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case "simple":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "complex":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fuel className="h-5 w-5 animate-pulse" />
              Loading Gas Fee Data...
            </CardTitle>
            <CardDescription>Fetching current Solana transaction costs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
            <Skeleton className="h-4 w-full" />
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          {error}
          <Button onClick={handleRefresh} size="sm" variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  if (!gasFeeData) return null

  return (
    <div className="space-y-6">
      {/* Current Gas Fee Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Fuel className="h-5 w-5" />
              Solana Gas Fee Estimator
            </div>
            <Button onClick={handleRefresh} size="sm" variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </CardTitle>
          <CardDescription>
            Real-time transaction costs on Solana • Last updated:{" "}
            {new Date(gasFeeData.lastUpdated).toLocaleTimeString()}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Fee Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg bg-blue-50">
              <div className="text-2xl font-bold text-blue-600">{gasFeeData.currentFeeSOL.toFixed(6)} SOL</div>
              <div className="text-sm text-blue-700">Current Average Fee</div>
            </div>
            <div className="text-center p-4 border rounded-lg bg-green-50">
              <div className="text-2xl font-bold text-green-600">${gasFeeData.currentFeeUSD.toFixed(4)}</div>
              <div className="text-sm text-green-700">USD Equivalent</div>
            </div>
            <div className="text-center p-4 border rounded-lg bg-purple-50">
              <div className="text-2xl font-bold text-purple-600">${gasFeeData.solPrice.toFixed(2)}</div>
              <div className="text-sm text-purple-700">SOL Price</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Badge className={getCongestionColor(gasFeeData.networkCongestion)}>
                {gasFeeData.networkCongestion.toUpperCase()} CONGESTION
              </Badge>
              <div className="text-sm text-gray-600 mt-1">Network Status</div>
            </div>
          </div>

          {/* Network Congestion Indicator */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Network Congestion</span>
              <span className="capitalize">{gasFeeData.networkCongestion}</span>
            </div>
            <Progress
              value={gasFeeData.networkCongestion === "low" ? 25 : gasFeeData.networkCongestion === "medium" ? 60 : 90}
              className="h-2"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Type Estimates */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction Cost Estimates</CardTitle>
          <CardDescription>Estimated fees for different types of Solana transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transactionTypes.map((txType, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${txType.color} text-white`}>{txType.icon}</div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{txType.name}</h3>
                      <Badge className={getComplexityColor(txType.complexity)}>{txType.complexity}</Badge>
                    </div>
                    <p className="text-sm text-gray-600">{txType.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{txType.estimatedFeeSOL.toFixed(6)} SOL</div>
                  <div className="text-sm text-gray-500">${txType.estimatedFeeUSD.toFixed(4)}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cost Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Cost Comparison</CardTitle>
          <CardDescription>Compare Solana fees with other blockchains</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Blockchain</th>
                  <th className="text-right p-2">Simple Transfer</th>
                  <th className="text-right p-2">Token Swap</th>
                  <th className="text-right p-2">NFT Mint</th>
                  <th className="text-right p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b bg-blue-50">
                  <td className="p-2 font-semibold">Solana</td>
                  <td className="text-right p-2">${transactionTypes[0]?.estimatedFeeUSD.toFixed(4)}</td>
                  <td className="text-right p-2">${transactionTypes[2]?.estimatedFeeUSD.toFixed(4)}</td>
                  <td className="text-right p-2">${transactionTypes[3]?.estimatedFeeUSD.toFixed(4)}</td>
                  <td className="text-right p-2">
                    <Badge className="bg-green-100 text-green-800">Live</Badge>
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="p-2">Ethereum</td>
                  <td className="text-right p-2">$15.00</td>
                  <td className="text-right p-2">$45.00</td>
                  <td className="text-right p-2">$80.00</td>
                  <td className="text-right p-2">
                    <Badge variant="outline">Estimate</Badge>
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="p-2">Polygon</td>
                  <td className="text-right p-2">$0.01</td>
                  <td className="text-right p-2">$0.05</td>
                  <td className="text-right p-2">$0.10</td>
                  <td className="text-right p-2">
                    <Badge variant="outline">Estimate</Badge>
                  </td>
                </tr>
                <tr className="border-b">
                  <td className="p-2">BSC</td>
                  <td className="text-right p-2">$0.20</td>
                  <td className="text-right p-2">$0.50</td>
                  <td className="text-right p-2">$1.00</td>
                  <td className="text-right p-2">
                    <Badge variant="outline">Estimate</Badge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Fee Optimization Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Fee Optimization Tips
          </CardTitle>
          <CardDescription>How to minimize your transaction costs on Solana</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-green-600">Cost-Saving Tips</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                  <span>Batch multiple operations in a single transaction</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                  <span>Use Jupiter aggregator for optimal swap routing</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                  <span>Close unused token accounts to reclaim rent</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                  <span>Monitor network congestion before large operations</span>
                </li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-blue-600">Understanding Fees</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <span>Fees are paid in SOL regardless of transaction type</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <span>Complex transactions require more compute units</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <span>Failed transactions still consume fees</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <span>Priority fees can speed up transaction processing</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
