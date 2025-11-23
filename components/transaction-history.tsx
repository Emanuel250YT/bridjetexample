"use client"

import { useState, useEffect } from "react"
import { useConnection } from "@solana/wallet-adapter-react"
import {
  PublicKey,
  type ConfirmedSignatureInfo,
  type ParsedTransactionWithMeta,
  LAMPORTS_PER_SOL,
  Connection,
} from "@solana/web3.js"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Activity, ArrowUpRight, ArrowDownLeft, ExternalLink, AlertCircle, Loader2 } from "lucide-react"
import { demoTransactions } from "./demo-data"

/**
 * Interface for processed transaction data
 */
interface ProcessedTransaction {
  signature: string
  timestamp: number
  type: "send" | "receive" | "unknown"
  amount: number
  fee: number
  status: "success" | "failed"
  from?: string
  to?: string
}

interface TransactionHistoryProps {
  walletAddress: string
}

/**
 * Transaction History Component
 * Fetches and displays the last 10 transactions using Solana RPC methods
 */
export default function TransactionHistory({ walletAddress }: TransactionHistoryProps) {
  const { connection } = useConnection()
  const [transactions, setTransactions] = useState<ProcessedTransaction[]>([])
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
   * Fetch transaction history with multiple fallback endpoints
   */
  useEffect(() => {
    const fetchTransactions = async () => {
      if (!walletAddress) return

      setLoading(true)
      setError(null)

      const publicKey = new PublicKey(walletAddress)
      let lastError: any = null

      // Try primary connection first
      try {
        const signatures = await connection.getSignaturesForAddress(publicKey, { limit: 10 })
        const processedTransactions = await processTransactionSignatures(signatures, connection, walletAddress)
        setTransactions(processedTransactions)
        setLoading(false)
        return
      } catch (error) {
        console.warn("Primary RPC failed for transactions:", error)
        lastError = error
      }

      // Try fallback endpoints
      const fallbackEndpoints = getFallbackEndpoints()

      for (const endpoint of fallbackEndpoints) {
        try {
          console.log(`Trying fallback endpoint for transactions: ${endpoint}`)
          const fallbackConnection = new Connection(endpoint)
          const signatures = await fallbackConnection.getSignaturesForAddress(publicKey, { limit: 10 })
          const processedTransactions = await processTransactionSignatures(
            signatures,
            fallbackConnection,
            walletAddress,
          )
          setTransactions(processedTransactions)
          console.log(`Successfully fetched transactions from: ${endpoint}`)
          setLoading(false)
          return
        } catch (error) {
          console.warn(`Fallback endpoint ${endpoint} failed for transactions:`, error)
          lastError = error
        }
      }

      // If all endpoints fail, show demo data
      console.error("All RPC endpoints failed for transactions:", lastError)
      console.log("Using demo transaction data due to RPC limitations")
      setTransactions(demoTransactions)
      setError("Using demo data - RPC access limited. Connect to see your actual transactions.")
      setLoading(false)
    }

    fetchTransactions()
  }, [walletAddress, connection])

  /**
   * Process transaction signatures into detailed transaction data
   */
  const processTransactionSignatures = async (
    signatures: ConfirmedSignatureInfo[],
    connectionToUse: Connection,
    walletAddress: string,
  ): Promise<ProcessedTransaction[]> => {
    const transactionPromises = signatures.map(async (signatureInfo: ConfirmedSignatureInfo) => {
      try {
        const transaction = await connectionToUse.getParsedTransaction(signatureInfo.signature, {
          maxSupportedTransactionVersion: 0,
        })

        return { signatureInfo, transaction }
      } catch (error) {
        console.error(`Error fetching transaction ${signatureInfo.signature}:`, error)
        return { signatureInfo, transaction: null }
      }
    })

    const transactionResults = await Promise.all(transactionPromises)

    return transactionResults
      .filter((result) => result.transaction !== null)
      .map(({ signatureInfo, transaction }) => {
        return processTransaction(signatureInfo, transaction!, walletAddress)
      })
  }

  /**
   * Process raw transaction data into a more usable format
   */
  const processTransaction = (
    signatureInfo: ConfirmedSignatureInfo,
    transaction: ParsedTransactionWithMeta,
    walletAddress: string,
  ): ProcessedTransaction => {
    const { signature } = signatureInfo
    const timestamp = (signatureInfo.blockTime || 0) * 1000
    const fee = (transaction.meta?.fee || 0) / LAMPORTS_PER_SOL
    const status = transaction.meta?.err ? "failed" : "success"

    // Default values
    let type: "send" | "receive" | "unknown" = "unknown"
    let amount = 0
    let from: string | undefined
    let to: string | undefined

    try {
      // Get pre and post balances to determine transaction type and amount
      const accountKeys = transaction.transaction.message.accountKeys
      const walletIndex = accountKeys.findIndex((key) => key.pubkey.toString() === walletAddress)

      if (walletIndex !== -1 && transaction.meta?.preBalances && transaction.meta?.postBalances) {
        const preBalance = transaction.meta.preBalances[walletIndex] / LAMPORTS_PER_SOL
        const postBalance = transaction.meta.postBalances[walletIndex] / LAMPORTS_PER_SOL
        const balanceChange = postBalance - preBalance

        // Determine transaction type based on balance change
        if (balanceChange > 0) {
          type = "receive"
          amount = balanceChange
        } else if (balanceChange < 0) {
          type = "send"
          amount = Math.abs(balanceChange) - fee
        }
      }
    } catch (error) {
      console.error("Error processing transaction:", error)
    }

    return {
      signature,
      timestamp,
      type,
      amount,
      fee,
      status,
      from,
      to,
    }
  }

  /**
   * Get icon for transaction type
   */
  const getTransactionIcon = (type: string, status: string) => {
    if (status === "failed") {
      return <AlertCircle className="h-4 w-4 text-red-500" />
    }

    switch (type) {
      case "send":
        return <ArrowUpRight className="h-4 w-4 text-red-500" />
      case "receive":
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  /**
   * Get badge color for transaction type
   */
  const getBadgeVariant = (type: string, status: string) => {
    if (status === "failed") return "destructive"

    switch (type) {
      case "send":
        return "destructive"
      case "receive":
        return "default"
      default:
        return "secondary"
    }
  }

  /**
   * Format date for display
   */
  const formatDate = (timestamp: number): string => {
    if (timestamp === 0) return "Unknown"
    return new Date(timestamp).toLocaleString()
  }

  /**
   * Format transaction type for display
   */
  const formatType = (type: string, status: string): string => {
    if (status === "failed") return "Failed"
    return type.charAt(0).toUpperCase() + type.slice(1)
  }

  // Loading state
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Transaction History
            <Loader2 className="h-4 w-4 animate-spin" />
          </CardTitle>
          <CardDescription>Loading your recent transactions...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-4 w-[150px]" />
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
          <Activity className="h-5 w-5" />
          Transaction History
        </CardTitle>
        <CardDescription>
          {error ? "Demo data shown" : `Last ${transactions.length} transactions for your wallet`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No transactions found for this wallet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((tx) => (
              <div
                key={tx.signature}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  {/* Transaction Icon */}
                  <div className="flex-shrink-0">{getTransactionIcon(tx.type, tx.status)}</div>

                  {/* Transaction Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={getBadgeVariant(tx.type, tx.status)}>{formatType(tx.type, tx.status)}</Badge>
                      <span className="text-sm text-gray-500">{formatDate(tx.timestamp)}</span>
                    </div>
                    <p className="text-sm text-gray-600 truncate font-mono">
                      {tx.signature.slice(0, 20)}...{tx.signature.slice(-20)}
                    </p>
                  </div>
                </div>

                {/* Amount and Actions */}
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    {tx.amount > 0 && (
                      <p className={`font-medium ${tx.type === "send" ? "text-red-600" : "text-green-600"}`}>
                        {tx.type === "send" ? "-" : "+"}
                        {tx.amount.toFixed(4)} SOL
                      </p>
                    )}
                    <p className="text-xs text-gray-500">Fee: {tx.fee.toFixed(6)} SOL</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(`https://solscan.io/tx/${tx.signature}`, "_blank")}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
