"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Users, Zap, Target } from "lucide-react"

interface DegenInsightsProps {
  totalScore: number
  level: string
}

export default function DegenInsights({ totalScore, level }: DegenInsightsProps) {
  const getInsights = () => {
    if (totalScore >= 81) {
      return {
        achievements: ["Turbo Ape Status", "Protocol Master", "Diamond Hands", "Volume Trader"],
        recommendations: ["Consider yield farming strategies", "Explore new protocols", "Share your alpha"],
        stats: ["Top 5% of wallets", "99+ transactions", "15+ protocols used"],
      }
    } else if (totalScore >= 61) {
      return {
        achievements: ["Diamond Hands", "Protocol Explorer", "Token Collector"],
        recommendations: ["Try more DeFi protocols", "Increase transaction frequency", "Explore NFT markets"],
        stats: ["Top 15% of wallets", "50+ transactions", "8+ protocols used"],
      }
    } else if (totalScore >= 41) {
      return {
        achievements: ["Crypto Native", "Token Holder", "Active Trader"],
        recommendations: ["Diversify your portfolio", "Try yield farming", "Explore new tokens"],
        stats: ["Top 35% of wallets", "25+ transactions", "5+ protocols used"],
      }
    } else if (totalScore >= 21) {
      return {
        achievements: ["Getting Started", "First Tokens"],
        recommendations: ["Make more transactions", "Try different protocols", "Build your portfolio"],
        stats: ["Learning phase", "10+ transactions", "2+ protocols used"],
      }
    } else {
      return {
        achievements: ["Welcome to Solana"],
        recommendations: ["Start with basic swaps", "Get some SOL", "Explore Jupiter"],
        stats: ["New to ecosystem", "Few transactions", "Getting started"],
      }
    }
  }

  const insights = getInsights()

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {insights.achievements.map((achievement, index) => (
              <Badge key={index} variant="secondary" className="mr-2 mb-2">
                {achievement}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Level Up
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {insights.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2">
                <Zap className="h-3 w-3 mt-1 text-blue-500 flex-shrink-0" />
                {rec}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Your Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {insights.stats.map((stat, index) => (
              <li key={index} className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                {stat}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
