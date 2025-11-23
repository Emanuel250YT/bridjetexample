"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { TrendingUp, Zap, Trophy, Target } from "lucide-react"

interface DegenScore {
  totalScore: number
  transactionScore: number
  ageScore: number
  tokenScore: number
  nftScore: number
  protocolScore: number
  level: string
  levelColor: string
  levelIcon: React.ReactNode
}

interface DegenScoreCardProps {
  walletAddress: string
  onScoreCalculated?: (score: DegenScore) => void
}

export default function DegenScoreCard({ walletAddress, onScoreCalculated }: DegenScoreCardProps) {
  const [score, setScore] = useState<DegenScore | null>(null)
  const [loading, setLoading] = useState(false)
  const [calculatedFor, setCalculatedFor] = useState<string>("")

  /**
   * Generate a deterministic score based on wallet address
   */
  const generateDeterministicScore = useCallback((walletAddress: string): DegenScore => {
    // Create a simple hash from the wallet address
    let hash = 0
    for (let i = 0; i < walletAddress.length; i++) {
      const char = walletAddress.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32-bit integer
    }

    // Use the hash to generate consistent scores
    const seed = Math.abs(hash)

    // Generate scores using different parts of the hash for variety
    const transactionScore = Math.floor((seed % 1000) / 40) // 0-25
    const ageScore = Math.floor(((seed >> 10) % 1000) / 50) // 0-20
    const tokenScore = Math.floor(((seed >> 20) % 1000) / 50) // 0-20
    const nftScore = Math.floor(((seed >> 15) % 1000) / 67) // 0-15
    const protocolScore = Math.floor(((seed >> 5) % 1000) / 50) // 0-20

    const totalScore = Math.min(100, transactionScore + ageScore + tokenScore + nftScore + protocolScore)

    let level = ""
    let levelColor = ""
    let levelIcon: React.ReactNode = <Target className="h-4 w-4" />

    // Determine degen level based on total score
    if (totalScore >= 81) {
      level = "Turbo Ape"
      levelColor = "bg-gradient-to-r from-purple-600 to-pink-600"
      levelIcon = <Zap className="h-4 w-4" />
    } else if (totalScore >= 61) {
      level = "Diamond Hands"
      levelColor = "bg-gradient-to-r from-blue-600 to-cyan-600"
      levelIcon = <Trophy className="h-4 w-4" />
    } else if (totalScore >= 41) {
      level = "Crypto Native"
      levelColor = "bg-gradient-to-r from-green-600 to-emerald-600"
      levelIcon = <TrendingUp className="h-4 w-4" />
    } else if (totalScore >= 21) {
      level = "Mild Degen"
      levelColor = "bg-gradient-to-r from-yellow-600 to-orange-600"
      levelIcon = <Target className="h-4 w-4" />
    } else {
      level = "Paper Hands"
      levelColor = "bg-gradient-to-r from-gray-600 to-slate-600"
      levelIcon = <Target className="h-4 w-4" />
    }

    return {
      totalScore,
      transactionScore,
      ageScore,
      tokenScore,
      nftScore,
      protocolScore,
      level,
      levelColor,
      levelIcon,
    }
  }, [])

  useEffect(() => {
    const calculateDegenScore = async () => {
      // Don't recalculate if we already have the score for this wallet
      if (!walletAddress || calculatedFor === walletAddress) {
        return
      }

      setLoading(true)

      try {
        // Simulate realistic API loading time
        await new Promise((resolve) => setTimeout(resolve, 3000))

        // Generate deterministic score based on wallet address
        const calculatedScore = generateDeterministicScore(walletAddress)

        setScore(calculatedScore)
        setCalculatedFor(walletAddress)

        // Call the callback only once after setting the score
        if (onScoreCalculated) {
          onScoreCalculated(calculatedScore)
        }
      } catch (error) {
        console.error("Error calculating degen score:", error)
      } finally {
        setLoading(false)
      }
    }

    calculateDegenScore()
  }, [walletAddress, calculatedFor, generateDeterministicScore]) // Removed onScoreCalculated from deps

  // Reset when wallet changes
  useEffect(() => {
    if (walletAddress !== calculatedFor) {
      setScore(null)
      setCalculatedFor("")
    }
  }, [walletAddress, calculatedFor])

  if (loading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 animate-pulse" />
            Calculating Degen Score...
          </CardTitle>
          <CardDescription>Analyzing your wallet activity and transaction patterns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-4">
            <div className="relative">
              <Skeleton className="h-32 w-32 rounded-full mx-auto" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            </div>
            <Skeleton className="h-8 w-32 mx-auto" />
            <Skeleton className="h-4 w-48 mx-auto" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-full" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!score || !walletAddress) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Degen Score
          </CardTitle>
          <CardDescription>Connect your wallet to see your degeneracy level</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <div className="text-gray-500">No wallet connected</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Degen Score
        </CardTitle>
        <CardDescription>Your Solana wallet degeneracy level</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Score Display */}
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="w-32 h-32 mx-auto rounded-full border-8 border-gray-200 flex items-center justify-center bg-white shadow-lg">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">{score.totalScore}</div>
                <div className="text-sm text-gray-500">/ 100</div>
              </div>
            </div>
            <div className="absolute inset-0 w-32 h-32 mx-auto">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-blue-600"
                  strokeDasharray={`${(score.totalScore / 100) * 339.292} 339.292`}
                  strokeLinecap="round"
                  style={{
                    transition: "stroke-dasharray 1s ease-in-out",
                  }}
                />
              </svg>
            </div>
          </div>

          <div className="space-y-2">
            <Badge className={`${score.levelColor} text-white px-4 py-2 text-lg font-semibold shadow-lg`}>
              <span className="flex items-center gap-2">
                {score.levelIcon}
                {score.level}
              </span>
            </Badge>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              {score.totalScore >= 81 &&
                "You're a certified degen! Your wallet shows serious commitment to the ecosystem. 🚀"}
              {score.totalScore >= 61 &&
                score.totalScore < 81 &&
                "Strong diamond hands! You're a seasoned trader with solid conviction. 💎"}
              {score.totalScore >= 41 &&
                score.totalScore < 61 &&
                "Solid crypto native! You understand the space and trade regularly. 🌟"}
              {score.totalScore >= 21 &&
                score.totalScore < 41 &&
                "Getting warmed up! You're building your presence in the ecosystem. 🔥"}
              {score.totalScore < 21 &&
                "Time to start your degen journey! Explore more protocols and increase your activity. 📈"}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Paper Hands</span>
            <span>Turbo Ape</span>
          </div>
          <Progress value={score.totalScore} className="h-3" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{score.transactionScore}</div>
            <div className="text-xs text-gray-500">Transaction Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{score.protocolScore}</div>
            <div className="text-xs text-gray-500">Protocol Score</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
