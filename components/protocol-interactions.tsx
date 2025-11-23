"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ExternalLink, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

interface Protocol {
  name: string
  category: string
  interactions: number
  lastUsed: string
  logo: string
  url: string
  score: number
}

interface ProtocolInteractionsProps {
  walletAddress: string
}

export default function ProtocolInteractions({ walletAddress }: ProtocolInteractionsProps) {
  const [protocols, setProtocols] = useState<Protocol[]>([])
  const [loading, setLoading] = useState(true)

  /**
   * Generate deterministic protocol data based on wallet address
   */
  const generateProtocolData = (walletAddress: string): Protocol[] => {
    // Create a hash from wallet address for consistency
    let hash = 0
    for (let i = 0; i < walletAddress.length; i++) {
      const char = walletAddress.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash
    }

    const seed = Math.abs(hash)

    const allProtocols = [
      {
        name: "Jupiter",
        category: "DEX Aggregator",
        logo: "/placeholder.svg?height=32&width=32",
        url: "https://jup.ag",
      },
      {
        name: "Raydium",
        category: "AMM",
        logo: "/placeholder.svg?height=32&width=32",
        url: "https://raydium.io",
      },
      {
        name: "Magic Eden",
        category: "NFT Marketplace",
        logo: "/placeholder.svg?height=32&width=32",
        url: "https://magiceden.io",
      },
      {
        name: "Tensor",
        category: "NFT Trading",
        logo: "/placeholder.svg?height=32&width=32",
        url: "https://tensor.trade",
      },
      {
        name: "Marinade",
        category: "Liquid Staking",
        logo: "/placeholder.svg?height=32&width=32",
        url: "https://marinade.finance",
      },
      {
        name: "Orca",
        category: "AMM",
        logo: "/placeholder.svg?height=32&width=32",
        url: "https://orca.so",
      },
    ]

    // Determine which protocols this wallet has used based on hash
    const usedProtocols: Protocol[] = []

    allProtocols.forEach((protocol, index) => {
      const protocolSeed = (seed >> (index * 3)) % 100

      // Only include protocol if seed indicates usage (60% chance)
      if (protocolSeed < 60) {
        const interactions = Math.max(1, Math.floor((protocolSeed % 20) + 1))
        const daysAgo = Math.floor((protocolSeed % 30) + 1)
        const score = Math.min(5, Math.floor(interactions / 3))

        usedProtocols.push({
          ...protocol,
          interactions,
          lastUsed: daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`,
          score,
        })
      }
    })

    return usedProtocols.sort((a, b) => b.score - a.score)
  }

  useEffect(() => {
    const fetchProtocolData = async () => {
      if (!walletAddress) return

      setLoading(true)
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500))

        // Generate consistent protocol data
        const protocolData = generateProtocolData(walletAddress)
        setProtocols(protocolData)
      } catch (error) {
        console.error("Error fetching protocol data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProtocolData()
  }, [walletAddress])

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "DEX Aggregator":
        return "bg-blue-100 text-blue-800"
      case "AMM":
        return "bg-green-100 text-green-800"
      case "NFT Marketplace":
        return "bg-purple-100 text-purple-800"
      case "NFT Trading":
        return "bg-pink-100 text-pink-800"
      case "Liquid Staking":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Protocol Interactions
          </CardTitle>
          <CardDescription>Your DeFi and dApp usage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-4 w-[80px]" />
              </div>
              <Skeleton className="h-4 w-[60px]" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  const totalScore = protocols.reduce((sum, protocol) => sum + protocol.score, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Protocol Interactions
        </CardTitle>
        <CardDescription>
          {protocols.length} protocols used • {totalScore}/20 points
        </CardDescription>
      </CardHeader>
      <CardContent>
        {protocols.length === 0 ? (
          <div className="text-center py-8">
            <Zap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No protocol interactions found</p>
            <p className="text-sm text-gray-400 mt-2">Start using DeFi protocols to increase your score!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {protocols.map((protocol, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <Image
                    src={protocol.logo || "/placeholder.svg"}
                    alt={protocol.name}
                    width={48}
                    height={48}
                    className="rounded-full"
                  />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{protocol.name}</h3>
                      <Badge className={getCategoryColor(protocol.category)}>{protocol.category}</Badge>
                    </div>
                    <p className="text-sm text-gray-600">
                      {protocol.interactions} interactions • Last used {protocol.lastUsed}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-semibold text-blue-600">+{protocol.score} pts</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => window.open(protocol.url, "_blank")}>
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
