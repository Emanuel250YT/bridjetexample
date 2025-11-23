"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowUpRight, ArrowDownLeft, Repeat, Coins, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Transaction {
  signature: string
  timestamp: number
  type: "send" | "receive" | "swap" | "stake"
  amount: number
  status: "success" | "failed"
  fee: number
}

interface TransactionsListProps {
  walletAddress: string
}

export default function TransactionsList({ walletAddress }: TransactionsListProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!walletAddress) return

      setLoading(true)
      try {
        // Simulate API call - In production, use Solscan API or Solana RPC
        await new Promise((resolve) => setTimeout(resolve, 1500))

        // Mock transaction data
        const mockTransactions: Transaction[] = [
          {
            signature: "5j7s8K9mN2pQ3rT4uV5wX6yZ7aB8cD9eF0gH1iJ2kL3mN4oP5qR6sT7uV8wX9yZ0aB1cD2eF3gH4i",
            timestamp: Date.now() - 3600000,
            type: "receive",
            amount: 2.5,
            status: "success",
            fee: 0.000005,
          },
          {
            signature: "4i6r7K8mL1nO2pP3qQ4rR5sS6tT7uU8vV9wW0xX1yY2zZ3aA4bB5cC6dD7eE8fF9gG0hH1iI2jJ3k",
            timestamp: Date.now() - 7200000,
            type: "send",
            amount: 1.2,
            status: "success",
            fee: 0.000005,
          },
          {
            signature: "3h5q6J7kK8lL9mM0nN1oO2pP3qQ4rR5sS6tT7uU8vV9wW0xX1yY2zZ3aA4bB5cC6dD7eE8fF9gG0h",
            timestamp: Date.now() - 10800000,
            type: "swap",
            amount: 0.8,
            status: "success",
            fee: 0.000025,
          },
          {
            signature: "2g4p5I6jJ7kK8lL9mM0nN1oO2pP3qQ4rR5sS6tT7uU8vV9wW0xX1yY2zZ3aA4bB5cC6dD7eE8fF9g",
            timestamp: Date.now() - 14400000,
            type: "stake",
            amount: 5.0,
            status: "success",
            fee: 0.000005,
          },
          {
            signature: "1f3o4H5iI6jJ7kK8lL9mM0nN1oO2pP3qQ4rR5sS6tT7uU8vV9wW0xX1yY2zZ3aA4bB5cC6dD7eE8f",
            timestamp: Date.now() - 18000000,
            type: "receive",
            amount: 0.3,
            status: "success",
            fee: 0.000005,
          },
        ]

        setTransactions(mockTransactions)
      } catch (error) {
        console.error("Error fetching transactions:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [walletAddress])

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "send":
        return <ArrowUpRight className="h-4 w-4 text-red-500" />
      case "receive":
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />
      case "swap":
        return <Repeat className="h-4 w-4 text-blue-500" />
      case "stake":
        return <Coins className="h-4 w-4 text-purple-500" />
      default:
        return <ArrowUpRight className="h-4 w-4" />
    }
  }

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "send":
        return "bg-red-100 text-red-800 border-red-200"
      case "receive":
        return "bg-green-100 text-green-800 border-green-200"
      case "swap":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "stake":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Your latest wallet activity</CardDescription>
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
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Your latest wallet activity</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((tx) => (
            <div
              key={tx.signature}
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">{getTransactionIcon(tx.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className={getTransactionColor(tx.type)}>
                      {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{formatDate(tx.timestamp)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {tx.signature.slice(0, 20)}...{tx.signature.slice(-20)}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className={`font-medium ${tx.type === "send" ? "text-red-600" : "text-green-600"}`}>
                    {tx.type === "send" ? "-" : "+"}
                    {tx.amount} SOL
                  </p>
                  <p className="text-xs text-muted-foreground">Fee: {tx.fee} SOL</p>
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
      </CardContent>
    </Card>
  )
}
