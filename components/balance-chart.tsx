"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, PieChart, Pie, Cell } from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { TrendingUp, TrendingDown } from "lucide-react"

interface BalanceData {
  date: string
  balance: number
  timestamp: number
}

interface TokenDistribution {
  name: string
  value: number
  color: string
}

interface BalanceChartProps {
  walletAddress: string
}

export default function BalanceChart({ walletAddress }: BalanceChartProps) {
  const [balanceHistory, setBalanceHistory] = useState<BalanceData[]>([])
  const [tokenDistribution, setTokenDistribution] = useState<TokenDistribution[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!walletAddress) return

      setLoading(true)
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500))

        // Mock balance history data (last 30 days)
        const mockBalanceHistory: BalanceData[] = []
        const now = Date.now()
        for (let i = 29; i >= 0; i--) {
          const date = new Date(now - i * 24 * 60 * 60 * 1000)
          mockBalanceHistory.push({
            date: date.toLocaleDateString(),
            balance: 8 + Math.random() * 4 + Math.sin(i / 5) * 2,
            timestamp: date.getTime(),
          })
        }

        // Mock token distribution data
        const mockTokenDistribution: TokenDistribution[] = [
          { name: "SOL", value: 45, color: "#8B5CF6" },
          { name: "USDC", value: 25, color: "#06B6D4" },
          { name: "mSOL", value: 15, color: "#10B981" },
          { name: "BONK", value: 10, color: "#F59E0B" },
          { name: "Others", value: 5, color: "#6B7280" },
        ]

        setBalanceHistory(mockBalanceHistory)
        setTokenDistribution(mockTokenDistribution)
      } catch (error) {
        console.error("Error fetching analytics:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [walletAddress])

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Balance History</CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Portfolio Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentBalance = balanceHistory[balanceHistory.length - 1]?.balance || 0
  const previousBalance = balanceHistory[balanceHistory.length - 2]?.balance || 0
  const balanceChange = currentBalance - previousBalance
  const balanceChangePercent = previousBalance ? (balanceChange / previousBalance) * 100 : 0

  const chartConfig = {
    balance: {
      label: "Balance",
      color: "hsl(var(--chart-1))",
    },
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Balance History Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Balance History
            <div
              className={`flex items-center gap-1 text-sm ${balanceChange >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {balanceChange >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              {balanceChangePercent >= 0 ? "+" : ""}
              {balanceChangePercent.toFixed(2)}%
            </div>
          </CardTitle>
          <CardDescription>SOL balance over the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={balanceHistory}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => {
                    const date = new Date(value)
                    return `${date.getMonth() + 1}/${date.getDate()}`
                  }}
                />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `${value.toFixed(1)}`} />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                  labelFormatter={(value) => `Date: ${value}`}
                  formatter={(value: number) => [`${value.toFixed(4)} SOL`, "Balance"]}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorBalance)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Token Distribution Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Distribution</CardTitle>
          <CardDescription>Token allocation by value</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={tokenDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {tokenDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip formatter={(value: number) => [`${value}%`, "Allocation"]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-4 mt-4 w-full">
              {tokenDistribution.map((token, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: token.color }} />
                  <span className="text-sm font-medium">{token.name}</span>
                  <span className="text-sm text-muted-foreground ml-auto">{token.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
