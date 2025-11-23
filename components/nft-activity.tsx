"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"
import Image from "next/image"

interface NFTActivity {
  mint: string
  name: string
  image: string
  collection: string
  activity: "mint" | "transfer" | "sale"
  timestamp: number
  price?: number
  from?: string
  to?: string
}

interface NFTActivityProps {
  walletAddress: string
}

export default function NFTActivity({ walletAddress }: NFTActivityProps) {
  const [activities, setActivities] = useState<NFTActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNFTActivity = async () => {
      if (!walletAddress) return

      setLoading(true)
      try {
        // Simulate API call - In production, use Metaplex or Magic Eden API
        await new Promise((resolve) => setTimeout(resolve, 1800))

        // Mock NFT activity data
        const mockActivities: NFTActivity[] = [
          {
            mint: "ABC123def456ghi789jkl012mno345pqr678stu901vwx234yz",
            name: "Solana Monkey #1234",
            image: "/placeholder.svg?height=80&width=80",
            collection: "Solana Monkey Business",
            activity: "mint",
            timestamp: Date.now() - 3600000,
            price: 2.5,
          },
          {
            mint: "DEF456ghi789jkl012mno345pqr678stu901vwx234yz567abc",
            name: "DeGods #5678",
            image: "/placeholder.svg?height=80&width=80",
            collection: "DeGods",
            activity: "sale",
            timestamp: Date.now() - 7200000,
            price: 15.8,
            from: "ABC...XYZ",
            to: walletAddress.slice(0, 3) + "..." + walletAddress.slice(-3),
          },
          {
            mint: "GHI789jkl012mno345pqr678stu901vwx234yz567abc890def",
            name: "Okay Bears #9012",
            image: "/placeholder.svg?height=80&width=80",
            collection: "Okay Bears",
            activity: "transfer",
            timestamp: Date.now() - 10800000,
            from: walletAddress.slice(0, 3) + "..." + walletAddress.slice(-3),
            to: "XYZ...ABC",
          },
          {
            mint: "JKL012mno345pqr678stu901vwx234yz567abc890def123ghi",
            name: "Famous Fox #3456",
            image: "/placeholder.svg?height=80&width=80",
            collection: "Famous Fox Federation",
            activity: "mint",
            timestamp: Date.now() - 14400000,
            price: 1.2,
          },
        ]

        setActivities(mockActivities)
      } catch (error) {
        console.error("Error fetching NFT activity:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchNFTActivity()
  }, [walletAddress])

  const getActivityColor = (activity: string) => {
    switch (activity) {
      case "mint":
        return "bg-green-100 text-green-800 border-green-200"
      case "sale":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "transfer":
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
          <CardTitle>NFT Activity</CardTitle>
          <CardDescription>Recent NFT mints, transfers, and sales</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-20 w-20 rounded-lg" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-4 w-[150px]" />
                <Skeleton className="h-4 w-[100px]" />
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
        <CardTitle>NFT Activity</CardTitle>
        <CardDescription>Recent NFT mints, transfers, and sales</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No recent NFT activity found</p>
            </div>
          ) : (
            activities.map((activity) => (
              <div
                key={activity.mint}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Image
                      src={activity.image || "/placeholder.svg"}
                      alt={activity.name}
                      width={80}
                      height={80}
                      className="rounded-lg object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold truncate">{activity.name}</h3>
                      <Badge className={getActivityColor(activity.activity)}>
                        {activity.activity.charAt(0).toUpperCase() + activity.activity.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{activity.collection}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(activity.timestamp)}</p>
                    {(activity.from || activity.to) && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.from && `From: ${activity.from}`}
                        {activity.from && activity.to && " → "}
                        {activity.to && `To: ${activity.to}`}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  {activity.price && (
                    <div className="text-right">
                      <p className="font-semibold">{activity.price} SOL</p>
                      <p className="text-xs text-muted-foreground">≈ ${(activity.price * 100).toFixed(2)}</p>
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(`https://solscan.io/token/${activity.mint}`, "_blank")}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
