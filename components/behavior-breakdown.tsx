"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Clock, Activity, ImageIcon, Zap, TrendingDown, TrendingUp } from "lucide-react"

interface BehaviorBreakdownProps {
  score: {
    walletAgeScore: number
    transactionScore: number
    holdingScore: number
    nftScore: number
    swapScore: number
    analysis: {
      walletAge: number
      totalTransactions: number
      avgHoldTime: number
      nftCount: number
      swapActivity: number
      jeetBehavior: number
      diamondHandsScore: number
    }
  }
}

export default function BehaviorBreakdown({ score }: BehaviorBreakdownProps) {
  const behaviorFactors = [
    {
      name: "Wallet Age",
      score: score.walletAgeScore,
      maxScore: 20,
      icon: <Clock className="h-4 w-4" />,
      description: `${score.analysis.walletAge} days in the ecosystem`,
      color: "bg-blue-500",
      analysis:
        score.analysis.walletAge > 200 ? "Veteran trader" : score.analysis.walletAge > 100 ? "Experienced" : "Newcomer",
    },
    {
      name: "Transaction Volume",
      score: score.transactionScore,
      maxScore: 20,
      icon: <Activity className="h-4 w-4" />,
      description: `${score.analysis.totalTransactions} total transactions`,
      color: "bg-green-500",
      analysis:
        score.analysis.totalTransactions > 300
          ? "High activity"
          : score.analysis.totalTransactions > 100
            ? "Active trader"
            : "Light usage",
    },
    {
      name: "Holding Behavior",
      score: score.holdingScore,
      maxScore: 25,
      icon:
        score.analysis.jeetBehavior > 60 ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />,
      description: `${score.analysis.avgHoldTime} days average hold time`,
      color: score.analysis.jeetBehavior > 60 ? "bg-red-500" : "bg-emerald-500",
      analysis:
        score.analysis.jeetBehavior > 70
          ? "Jeet behavior"
          : score.analysis.jeetBehavior > 40
            ? "Paper hands"
            : "Diamond hands",
    },
    {
      name: "NFT Engagement",
      score: score.nftScore,
      maxScore: 15,
      icon: <ImageIcon className="h-4 w-4" />,
      description: `${score.analysis.nftCount} NFTs owned`,
      color: "bg-purple-500",
      analysis: score.analysis.nftCount > 20 ? "NFT collector" : score.analysis.nftCount > 5 ? "NFT holder" : "No NFTs",
    },
    {
      name: "Swap Activity",
      score: score.swapScore,
      maxScore: 20,
      icon: <Zap className="h-4 w-4" />,
      description: `${score.analysis.swapActivity} swaps per month`,
      color: "bg-orange-500",
      analysis:
        score.analysis.swapActivity > 15
          ? "High frequency trader"
          : score.analysis.swapActivity > 5
            ? "Active swapper"
            : "Infrequent trader",
    },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Behavior Analysis</CardTitle>
          <CardDescription>Detailed breakdown of your degen behavior patterns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {behaviorFactors.map((factor, index) => (
            <div key={index} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded ${factor.color} text-white`}>{factor.icon}</div>
                  <span className="font-medium">{factor.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {factor.analysis}
                  </Badge>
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

      {/* Jeet Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {score.analysis.jeetBehavior > 60 ? (
              <TrendingDown className="h-5 w-5 text-red-500" />
            ) : (
              <TrendingUp className="h-5 w-5 text-green-500" />
            )}
            Holding Pattern Analysis
          </CardTitle>
          <CardDescription>Analysis of your diamond hands vs jeet behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">{score.analysis.diamondHandsScore}%</div>
              <div className="text-sm text-gray-600">Diamond Hands Score</div>
              <div className="text-xs text-gray-500 mt-1">
                {score.analysis.diamondHandsScore > 70
                  ? "Strong holder"
                  : score.analysis.diamondHandsScore > 40
                    ? "Average holder"
                    : "Weak hands"}
              </div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-red-600">{score.analysis.jeetBehavior}%</div>
              <div className="text-sm text-gray-600">Jeet Behavior</div>
              <div className="text-xs text-gray-500 mt-1">
                {score.analysis.jeetBehavior > 70
                  ? "High jeet risk"
                  : score.analysis.jeetBehavior > 40
                    ? "Moderate risk"
                    : "Low jeet risk"}
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-2">Recommendations</h4>
            <ul className="text-sm space-y-1">
              {score.analysis.jeetBehavior > 60 && (
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  Consider holding positions longer for better returns
                </li>
              )}
              {score.analysis.avgHoldTime < 7 && (
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                  Try extending your holding period beyond 1 week
                </li>
              )}
              {score.analysis.nftCount === 0 && (
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  Consider exploring NFT markets for diversification
                </li>
              )}
              {score.analysis.swapActivity < 5 && (
                <li className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  Increase trading activity to improve your score
                </li>
              )}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
