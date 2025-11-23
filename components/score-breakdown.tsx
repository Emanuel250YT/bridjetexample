"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Activity, Clock, Coins, ImageIcon, Zap } from "lucide-react"

interface ScoreBreakdownProps {
  score: {
    transactionScore: number
    ageScore: number
    tokenScore: number
    nftScore: number
    protocolScore: number
  }
}

export default function ScoreBreakdown({ score }: ScoreBreakdownProps) {
  const scoreFactors = [
    {
      name: "Transaction Volume",
      score: score.transactionScore,
      maxScore: 25,
      icon: <Activity className="h-4 w-4" />,
      description: "Based on number and frequency of transactions",
      color: "bg-blue-500",
    },
    {
      name: "Wallet Age",
      score: score.ageScore,
      maxScore: 20,
      icon: <Clock className="h-4 w-4" />,
      description: "How long you've been in the game",
      color: "bg-green-500",
    },
    {
      name: "Token Diversity",
      score: score.tokenScore,
      maxScore: 20,
      icon: <Coins className="h-4 w-4" />,
      description: "Variety of tokens in your portfolio",
      color: "bg-yellow-500",
    },
    {
      name: "NFT Holdings",
      score: score.nftScore,
      maxScore: 15,
      icon: <ImageIcon className="h-4 w-4" />,
      description: "NFT collection size and activity",
      color: "bg-purple-500",
    },
    {
      name: "Protocol Interactions",
      score: score.protocolScore,
      maxScore: 20,
      icon: <Zap className="h-4 w-4" />,
      description: "Usage of DeFi protocols and dApps",
      color: "bg-red-500",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Score Breakdown</CardTitle>
        <CardDescription>How your degen score is calculated</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {scoreFactors.map((factor, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`p-1 rounded ${factor.color} text-white`}>{factor.icon}</div>
                <span className="font-medium">{factor.name}</span>
              </div>
              <Badge variant="secondary">
                {factor.score}/{factor.maxScore}
              </Badge>
            </div>
            <Progress value={(factor.score / factor.maxScore) * 100} className="h-2" />
            <p className="text-xs text-gray-600">{factor.description}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
