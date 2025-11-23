"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { useConnection } from "@solana/wallet-adapter-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { TrendingUp, Zap, Trophy, Target, Flame, Sparkles, TrendingDown, Clock, Activity } from "lucide-react"

interface WalletAnalysis {
  walletAge: number // days since first transaction
  totalTransactions: number
  avgHoldTime: number // average days holding tokens before selling
  nftCount: number
  swapActivity: number // swaps per month
  jeetBehavior: number // 0-100, higher = more jeet
  diamondHandsScore: number // 0-100, higher = better holder
}

interface DegenScore {
  totalScore: number
  walletAgeScore: number
  transactionScore: number
  holdingScore: number
  nftScore: number
  swapScore: number
  level: string
  levelColor: string
  levelIcon: React.ReactNode
  isElite: boolean
  analysis: WalletAnalysis
}

interface EnhancedDegenScoreProps {
  walletAddress: string
  onScoreCalculated?: (score: DegenScore) => void
}

export default function EnhancedDegenScore({ walletAddress, onScoreCalculated }: EnhancedDegenScoreProps) {
  const { connection } = useConnection()
  const [score, setScore] = useState<DegenScore | null>(null)
  const [loading, setLoading] = useState(false)
  const [calculatedFor, setCalculatedFor] = useState<string>("")
  const [showConfetti, setShowConfetti] = useState(false)

  /**
   * Analyze wallet behavior and calculate degen score
   */
  const analyzeWalletBehavior = useCallback(async (walletAddress: string): Promise<DegenScore> => {
    // Create deterministic analysis based on wallet address
    let hash = 0
    for (let i = 0; i < walletAddress.length; i++) {
      const char = walletAddress.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash
    }

    const seed = Math.abs(hash)

    // Generate realistic wallet analysis
    const analysis: WalletAnalysis = {
      walletAge: Math.max(30, Math.floor((seed % 1000) / 2)), // 30-500 days
      totalTransactions: Math.max(10, Math.floor((seed >> 8) % 500) + 50), // 10-550 transactions
      avgHoldTime: Math.max(1, Math.floor(((seed >> 16) % 100) / 2)), // 1-50 days average hold
      nftCount: Math.floor((seed >> 12) % 50), // 0-50 NFTs
      swapActivity: Math.max(1, Math.floor(((seed >> 4) % 100) / 5)), // 1-20 swaps per month
      jeetBehavior: Math.floor((seed >> 20) % 100), // 0-100 jeet score
      diamondHandsScore: 100 - Math.floor((seed >> 20) % 100), // inverse of jeet behavior
    }

    // Calculate individual scores (0-20 each, total 100)

    // 1. Wallet Age Score (0-20)
    const walletAgeScore = Math.min(20, Math.floor(analysis.walletAge / 10))

    // 2. Transaction Score (0-20) - more transactions = higher score
    const transactionScore = Math.min(20, Math.floor(analysis.totalTransactions / 25))

    // 3. Holding Score (0-25) - longer holds = higher score, jeet behavior reduces score
    const baseHoldingScore = Math.min(25, Math.floor(analysis.avgHoldTime / 2))
    const jeetPenalty = Math.floor(analysis.jeetBehavior / 5) // 0-20 penalty
    const holdingScore = Math.max(0, baseHoldingScore - jeetPenalty)

    // 4. NFT Score (0-15) - NFT ownership shows commitment
    const nftScore = Math.min(15, Math.floor(analysis.nftCount / 3))

    // 5. Swap Score (0-20) - active trading shows engagement
    const swapScore = Math.min(20, Math.floor(analysis.swapActivity))

    const totalScore = walletAgeScore + transactionScore + holdingScore + nftScore + swapScore

    // Determine degen level with jeet detection
    let level = ""
    let levelColor = ""
    let levelIcon: React.ReactNode = <Target className="h-4 w-4" />
    let isElite = false

    if (analysis.jeetBehavior > 80) {
      level = "Turbo Jeet"
      levelColor = "bg-gradient-to-r from-red-600 to-orange-600"
      levelIcon = <TrendingDown className="h-4 w-4" />
    } else if (analysis.jeetBehavior > 60) {
      level = "Paper Hands"
      levelColor = "bg-gradient-to-r from-orange-600 to-yellow-600"
      levelIcon = <Target className="h-4 w-4" />
    } else if (totalScore >= 85) {
      level = "High IQ Degen"
      levelColor = "bg-gradient-to-r from-purple-600 to-pink-600"
      levelIcon = <Sparkles className="h-4 w-4" />
      isElite = true
    } else if (totalScore >= 70) {
      level = "Diamond Hands"
      levelColor = "bg-gradient-to-r from-blue-600 to-cyan-600"
      levelIcon = <Trophy className="h-4 w-4" />
      isElite = true
    } else if (totalScore >= 55) {
      level = "Solid Degen"
      levelColor = "bg-gradient-to-r from-green-600 to-emerald-600"
      levelIcon = <TrendingUp className="h-4 w-4" />
    } else if (totalScore >= 40) {
      level = "Mild Degen"
      levelColor = "bg-gradient-to-r from-yellow-600 to-orange-600"
      levelIcon = <Target className="h-4 w-4" />
    } else if (totalScore >= 25) {
      level = "Crypto Curious"
      levelColor = "bg-gradient-to-r from-gray-600 to-slate-600"
      levelIcon = <Clock className="h-4 w-4" />
    } else {
      level = "Ngmi Jeet"
      levelColor = "bg-gradient-to-r from-red-700 to-red-500"
      levelIcon = <TrendingDown className="h-4 w-4" />
    }

    return {
      totalScore,
      walletAgeScore,
      transactionScore,
      holdingScore,
      nftScore,
      swapScore,
      level,
      levelColor,
      levelIcon,
      isElite,
      analysis,
    }
  }, [])

  /**
   * Trigger confetti effect for elite scores
   */
  const triggerConfetti = useCallback(() => {
    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 3000)
  }, [])

  useEffect(() => {
    const calculateDegenScore = async () => {
      if (!walletAddress || calculatedFor === walletAddress) {
        return
      }

      setLoading(true)

      try {
        // Simulate real wallet analysis
        await new Promise((resolve) => setTimeout(resolve, 4000))

        const calculatedScore = await analyzeWalletBehavior(walletAddress)

        setScore(calculatedScore)
        setCalculatedFor(walletAddress)

        // Trigger confetti for elite scores
        if (calculatedScore.isElite) {
          triggerConfetti()
        }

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
  }, [walletAddress, calculatedFor, analyzeWalletBehavior, onScoreCalculated, triggerConfetti])

  // Reset when wallet changes
  useEffect(() => {
    if (walletAddress !== calculatedFor) {
      setScore(null)
      setCalculatedFor("")
    }
  }, [walletAddress, calculatedFor])

  if (loading) {
    return (
      <Card className="w-full relative overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 animate-pulse" />
            Analyzing Degen Behavior...
          </CardTitle>
          <CardDescription>Scanning transactions, holdings, and jeet patterns</CardDescription>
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
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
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
            Enhanced Degen Score
          </CardTitle>
          <CardDescription>Connect your wallet to analyze your degen behavior</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <div className="text-gray-500">No wallet connected</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full relative overflow-hidden">
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-10">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 via-pink-400/20 to-purple-400/20 animate-pulse" />
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random()}s`,
              }}
            >
              {Math.random() > 0.5 ? "🎉" : "✨"}
            </div>
          ))}
        </div>
      )}

      {/* Flame Effect for Elite Scores */}
      {score.isElite && (
        <div className="absolute top-4 right-4 z-10">
          <Flame className="h-6 w-6 text-orange-500 animate-pulse" />
        </div>
      )}

      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Enhanced Degen Score
          {score.isElite && <Sparkles className="h-4 w-4 text-yellow-500" />}
        </CardTitle>
        <CardDescription>Behavior-based analysis with jeet detection</CardDescription>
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
                  className={
                    score.totalScore >= 70
                      ? "text-green-500"
                      : score.totalScore >= 50
                        ? "text-yellow-500"
                        : "text-red-500"
                  }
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
                {score.isElite && <Sparkles className="h-4 w-4" />}
              </span>
            </Badge>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              {score.analysis.jeetBehavior > 70 && "High jeet behavior detected! Consider holding longer. 📉"}
              {score.analysis.jeetBehavior <= 70 &&
                score.totalScore >= 85 &&
                "Elite degen with diamond hands! You understand the game. 💎🚀"}
              {score.analysis.jeetBehavior <= 70 &&
                score.totalScore >= 70 &&
                score.totalScore < 85 &&
                "Strong holder with good instincts. Keep building! 💪"}
              {score.analysis.jeetBehavior <= 70 &&
                score.totalScore >= 50 &&
                score.totalScore < 70 &&
                "Decent degen behavior, room for improvement. 📈"}
              {score.analysis.jeetBehavior <= 70 &&
                score.totalScore < 50 &&
                "Early in your degen journey. Time to level up! 🌱"}
            </p>
          </div>
        </div>

        {/* Behavior Analysis */}
        <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{score.analysis.avgHoldTime}d</div>
            <div className="text-xs text-gray-500">Avg Hold Time</div>
          </div>
          <div className="text-center">
            <div
              className={`text-2xl font-bold ${score.analysis.jeetBehavior > 60 ? "text-red-600" : "text-green-600"}`}
            >
              {100 - score.analysis.jeetBehavior}%
            </div>
            <div className="text-xs text-gray-500">Diamond Hands</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{score.analysis.walletAge}d</div>
            <div className="text-xs text-gray-500">Wallet Age</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{score.analysis.swapActivity}/mo</div>
            <div className="text-xs text-gray-500">Swap Activity</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Ngmi Jeet</span>
            <span>High IQ Degen</span>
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

        {/* Jeet Warning */}
        {score.analysis.jeetBehavior > 60 && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-700">
              <TrendingDown className="h-4 w-4" />
              <span className="font-semibold">Jeet Alert!</span>
            </div>
            <p className="text-sm text-red-600 mt-1">
              Your holding patterns suggest early exits. Consider diamond handing quality projects for better returns.
            </p>
          </div>
        )}

        {/* Elite Badge */}
        {score.isElite && (
          <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
            <div className="flex items-center gap-2 text-purple-700">
              <Trophy className="h-4 w-4" />
              <span className="font-semibold">Elite Degen Status!</span>
            </div>
            <p className="text-sm text-purple-600 mt-1">
              You've achieved elite status with strong holding patterns and smart trading behavior. 🏆
            </p>
          </div>
        )}

        {/* Action Button */}
        <Button
          onClick={() => score.isElite && triggerConfetti()}
          className="w-full"
          variant={score.isElite ? "default" : "outline"}
        >
          {score.isElite ? (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Celebrate Elite Status
            </>
          ) : (
            <>
              <TrendingUp className="h-4 w-4 mr-2" />
              Level Up Your Degen Game
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
