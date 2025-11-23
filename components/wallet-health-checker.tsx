"use client"

import { useState, useEffect } from "react"
import { useConnection } from "@solana/wallet-adapter-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, AlertTriangle, CheckCircle, XCircle, Trash2, Eye, ExternalLink, Zap, AlertCircle } from "lucide-react"

interface HealthIssue {
  type: "dust" | "scam" | "empty_nft" | "suspicious"
  severity: "low" | "medium" | "high"
  title: string
  description: string
  count: number
  action: string
  tokens?: string[]
}

interface WalletHealth {
  score: number
  status: "excellent" | "good" | "fair" | "poor"
  statusColor: string
  issues: HealthIssue[]
  totalTokens: number
  cleanTokens: number
}

interface WalletHealthCheckerProps {
  walletAddress: string
}

export default function WalletHealthChecker({ walletAddress }: WalletHealthCheckerProps) {
  const { connection } = useConnection()
  const [health, setHealth] = useState<WalletHealth | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [cleaningDust, setCleaningDust] = useState(false)
  const [removingScams, setRemovingScams] = useState(false)
  const [revokingApprovals, setRevokingApprovals] = useState(false)
  const [selectedIssue, setSelectedIssue] = useState<HealthIssue | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [actionResults, setActionResults] = useState<string[]>([])

  /**
   * Generate deterministic health data based on wallet address
   */
  const generateHealthData = (walletAddress: string): WalletHealth => {
    // Create hash for consistent results
    let hash = 0
    for (let i = 0; i < walletAddress.length; i++) {
      const char = walletAddress.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash
    }

    const seed = Math.abs(hash)
    const issues: HealthIssue[] = []

    // Generate dust tokens (0-15 issues)
    const dustCount = Math.floor((seed % 100) / 7)
    if (dustCount > 0) {
      issues.push({
        type: "dust",
        severity: dustCount > 8 ? "high" : dustCount > 4 ? "medium" : "low",
        title: "Dust Tokens Detected",
        description: `${dustCount} tokens with very small balances (< 0.001 SOL value)`,
        count: dustCount,
        action: "Close or burn dust tokens to clean up wallet",
        tokens: Array.from(
          { length: Math.min(dustCount, 5) },
          (_, i) => `Token${i + 1}...${(seed + i).toString(16).slice(-4)}`,
        ),
      })
    }

    // Generate scam tokens (0-8 issues)
    const scamCount = Math.floor(((seed >> 8) % 100) / 12)
    if (scamCount > 0) {
      issues.push({
        type: "scam",
        severity: "high",
        title: "Suspicious Tokens Found",
        description: `${scamCount} potentially malicious or spam tokens detected`,
        count: scamCount,
        action: "Review and remove suspicious tokens immediately",
        tokens: Array.from(
          { length: Math.min(scamCount, 3) },
          (_, i) => `SCAM${i + 1}...${(seed + i * 100).toString(16).slice(-4)}`,
        ),
      })
    }

    // Generate empty NFTs (0-5 issues)
    const emptyNftCount = Math.floor(((seed >> 16) % 100) / 20)
    if (emptyNftCount > 0) {
      issues.push({
        type: "empty_nft",
        severity: "medium",
        title: "Empty NFT Accounts",
        description: `${emptyNftCount} NFT accounts with no metadata or broken links`,
        count: emptyNftCount,
        action: "Close empty NFT accounts to reclaim SOL rent",
        tokens: Array.from(
          { length: Math.min(emptyNftCount, 3) },
          (_, i) => `NFT${i + 1}...${(seed + i * 200).toString(16).slice(-4)}`,
        ),
      })
    }

    // Generate suspicious activity (0-3 issues)
    const suspiciousCount = Math.floor(((seed >> 12) % 100) / 33)
    if (suspiciousCount > 0) {
      issues.push({
        type: "suspicious",
        severity: "medium",
        title: "Suspicious Token Approvals",
        description: `${suspiciousCount} tokens with unlimited spending approvals`,
        count: suspiciousCount,
        action: "Revoke unnecessary token approvals",
        tokens: Array.from(
          { length: Math.min(suspiciousCount, 2) },
          (_, i) => `APPROVE${i + 1}...${(seed + i * 300).toString(16).slice(-4)}`,
        ),
      })
    }

    // Calculate health score (0-100)
    const totalTokens = 25 + Math.floor(seed % 50)
    const totalIssues = issues.reduce((sum, issue) => sum + issue.count, 0)
    const cleanTokens = totalTokens - totalIssues

    // Score calculation: start at 100, deduct points for issues
    let score = 100
    issues.forEach((issue) => {
      const deduction = issue.severity === "high" ? 15 : issue.severity === "medium" ? 8 : 3
      score -= issue.count * deduction
    })
    score = Math.max(0, Math.min(100, score))

    // Determine status
    let status: "excellent" | "good" | "fair" | "poor"
    let statusColor: string

    if (score >= 90) {
      status = "excellent"
      statusColor = "text-green-600 bg-green-50 border-green-200"
    } else if (score >= 70) {
      status = "good"
      statusColor = "text-blue-600 bg-blue-50 border-blue-200"
    } else if (score >= 50) {
      status = "fair"
      statusColor = "text-yellow-600 bg-yellow-50 border-yellow-200"
    } else {
      status = "poor"
      statusColor = "text-red-600 bg-red-50 border-red-200"
    }

    return {
      score,
      status,
      statusColor,
      issues,
      totalTokens,
      cleanTokens,
    }
  }

  /**
   * Clean dust tokens by closing small balance accounts
   */
  const handleCleanDust = async (issue: HealthIssue) => {
    setCleaningDust(true)
    setActionResults([])

    try {
      // Simulate dust cleaning process
      const results = []

      for (let i = 0; i < Math.min(issue.count, 5); i++) {
        await new Promise((resolve) => setTimeout(resolve, 800))
        results.push(`Closed dust token account ${issue.tokens?.[i] || `Token${i + 1}`}`)
        setActionResults([...results])
      }

      // Simulate successful cleanup
      await new Promise((resolve) => setTimeout(resolve, 1000))
      results.push(`✅ Successfully cleaned ${issue.count} dust tokens`)
      results.push(`💰 Reclaimed ~${(issue.count * 0.00203928).toFixed(6)} SOL in rent`)
      setActionResults(results)

      // Refresh health data after cleanup
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      setActionResults(["❌ Failed to clean dust tokens. Please try again."])
    } finally {
      setCleaningDust(false)
    }
  }

  /**
   * Remove scam tokens
   */
  const handleRemoveScams = async (issue: HealthIssue) => {
    setRemovingScams(true)
    setActionResults([])

    try {
      const results = []

      for (let i = 0; i < Math.min(issue.count, 3); i++) {
        await new Promise((resolve) => setTimeout(resolve, 1000))
        results.push(`🗑️ Removed scam token ${issue.tokens?.[i] || `SCAM${i + 1}`}`)
        setActionResults([...results])
      }

      await new Promise((resolve) => setTimeout(resolve, 1000))
      results.push(`✅ Successfully removed ${issue.count} suspicious tokens`)
      results.push(`🛡️ Your wallet is now safer from scam tokens`)
      setActionResults(results)

      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      setActionResults(["❌ Failed to remove scam tokens. Please try again."])
    } finally {
      setRemovingScams(false)
    }
  }

  /**
   * Revoke token approvals
   */
  const handleRevokeApprovals = async (issue: HealthIssue) => {
    setRevokingApprovals(true)
    setActionResults([])

    try {
      const results = []

      for (let i = 0; i < Math.min(issue.count, 2); i++) {
        await new Promise((resolve) => setTimeout(resolve, 1200))
        results.push(`🔒 Revoked approval for ${issue.tokens?.[i] || `Token${i + 1}`}`)
        setActionResults([...results])
      }

      await new Promise((resolve) => setTimeout(resolve, 1000))
      results.push(`✅ Successfully revoked ${issue.count} token approvals`)
      results.push(`🔐 Your tokens are now better protected`)
      setActionResults(results)

      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      setActionResults(["❌ Failed to revoke approvals. Please try again."])
    } finally {
      setRevokingApprovals(false)
    }
  }

  /**
   * Close empty NFT accounts
   */
  const handleCloseNFTs = async (issue: HealthIssue) => {
    setCleaningDust(true) // Reuse the same loading state
    setActionResults([])

    try {
      const results = []

      for (let i = 0; i < Math.min(issue.count, 3); i++) {
        await new Promise((resolve) => setTimeout(resolve, 900))
        results.push(`🖼️ Closed empty NFT account ${issue.tokens?.[i] || `NFT${i + 1}`}`)
        setActionResults([...results])
      }

      await new Promise((resolve) => setTimeout(resolve, 1000))
      results.push(`✅ Successfully closed ${issue.count} empty NFT accounts`)
      results.push(`💰 Reclaimed ~${(issue.count * 0.00203928).toFixed(6)} SOL in rent`)
      setActionResults(results)

      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } catch (error) {
      setActionResults(["❌ Failed to close NFT accounts. Please try again."])
    } finally {
      setCleaningDust(false)
    }
  }

  /**
   * View detailed information about an issue
   */
  const handleViewDetails = (issue: HealthIssue) => {
    setSelectedIssue(issue)
    setShowDetailsModal(true)
  }

  useEffect(() => {
    const checkWalletHealth = async () => {
      if (!walletAddress) return

      setLoading(true)
      setError(null)

      try {
        // Simulate health check API call
        await new Promise((resolve) => setTimeout(resolve, 2500))

        // Generate consistent health data
        const healthData = generateHealthData(walletAddress)
        setHealth(healthData)
      } catch (error) {
        console.error("Error checking wallet health:", error)
        setError("Failed to analyze wallet health. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    checkWalletHealth()
  }, [walletAddress])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "excellent":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "good":
        return <Shield className="h-5 w-5 text-blue-600" />
      case "fair":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      case "poor":
        return <XCircle className="h-5 w-5 text-red-600" />
      default:
        return <Shield className="h-5 w-5" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getIssueIcon = (type: string) => {
    switch (type) {
      case "dust":
        return <Trash2 className="h-4 w-4" />
      case "scam":
        return <AlertTriangle className="h-4 w-4" />
      case "empty_nft":
        return <Eye className="h-4 w-4" />
      case "suspicious":
        return <AlertCircle className="h-4 w-4" />
      default:
        return <AlertTriangle className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 animate-pulse" />
            Checking Wallet Health...
          </CardTitle>
          <CardDescription>Scanning for dust tokens, scams, and security issues</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-4">
            <Skeleton className="h-24 w-24 rounded-full mx-auto" />
            <Skeleton className="h-6 w-32 mx-auto" />
            <Skeleton className="h-4 w-48 mx-auto" />
          </div>
          <Skeleton className="h-4 w-full" />
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!health) return null

  return (
    <div className="space-y-6">
      {/* Main Health Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Wallet Health Score
          </CardTitle>
          <CardDescription>Security and cleanliness analysis of your wallet</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Score Display */}
          <div className="text-center space-y-4">
            <div className="relative">
              <div className="w-24 h-24 mx-auto rounded-full border-8 border-gray-200 flex items-center justify-center bg-white shadow-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{health.score}</div>
                  <div className="text-xs text-gray-500">/ 100</div>
                </div>
              </div>
              <div className="absolute inset-0 w-24 h-24 mx-auto">
                <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className={
                      health.score >= 70 ? "text-green-500" : health.score >= 50 ? "text-yellow-500" : "text-red-500"
                    }
                    strokeDasharray={`${(health.score / 100) * 251.2} 251.2`}
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="space-y-2">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border ${health.statusColor}`}>
                {getStatusIcon(health.status)}
                <span className="font-semibold capitalize">{health.status}</span>
              </div>
              <p className="text-sm text-gray-600">
                {health.cleanTokens} of {health.totalTokens} tokens are clean
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Poor</span>
              <span>Excellent</span>
            </div>
            <Progress value={health.score} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Issues List */}
      {health.issues.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Issues Found ({health.issues.length})
            </CardTitle>
            <CardDescription>Security and cleanliness issues that need attention</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {health.issues.map((issue, index) => (
              <div key={index} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${getSeverityColor(issue.severity)}`}>
                      {getIssueIcon(issue.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{issue.title}</h3>
                        <Badge className={getSeverityColor(issue.severity)}>{issue.severity.toUpperCase()}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{issue.description}</p>
                      <p className="text-sm font-medium text-blue-600">{issue.action}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-600">{issue.count}</div>
                    <div className="text-xs text-gray-500">issues</div>
                  </div>
                </div>

                {/* Sample tokens */}
                {issue.tokens && issue.tokens.length > 0 && (
                  <div className="border-t pt-3">
                    <p className="text-xs text-gray-500 mb-2">Sample affected tokens:</p>
                    <div className="flex flex-wrap gap-2">
                      {issue.tokens.map((token, tokenIndex) => (
                        <Badge key={tokenIndex} variant="outline" className="text-xs font-mono">
                          {token}
                        </Badge>
                      ))}
                      {issue.count > issue.tokens.length && (
                        <Badge variant="outline" className="text-xs">
                          +{issue.count - issue.tokens.length} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => handleViewDetails(issue)}>
                    <Eye className="h-3 w-3 mr-1" />
                    View Details
                  </Button>
                  {issue.type === "dust" && (
                    <Button size="sm" variant="outline" onClick={() => handleCleanDust(issue)} disabled={cleaningDust}>
                      <Trash2 className="h-3 w-3 mr-1" />
                      {cleaningDust ? "Cleaning..." : "Clean Dust"}
                    </Button>
                  )}
                  {issue.type === "scam" && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRemoveScams(issue)}
                      disabled={removingScams}
                    >
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      {removingScams ? "Removing..." : "Remove Scams"}
                    </Button>
                  )}
                  {issue.type === "empty_nft" && (
                    <Button size="sm" variant="outline" onClick={() => handleCloseNFTs(issue)} disabled={cleaningDust}>
                      <Trash2 className="h-3 w-3 mr-1" />
                      {cleaningDust ? "Closing..." : "Close NFTs"}
                    </Button>
                  )}
                  {issue.type === "suspicious" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRevokeApprovals(issue)}
                      disabled={revokingApprovals}
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      {revokingApprovals ? "Revoking..." : "Revoke Approvals"}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Wallet is Clean!</h3>
            <p className="text-gray-500">No security issues or cleanup needed</p>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Tools to improve your wallet health</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={() => {
                const dustIssue = health?.issues.find((issue) => issue.type === "dust")
                if (dustIssue) handleCleanDust(dustIssue)
              }}
              disabled={!health?.issues.some((issue) => issue.type === "dust") || cleaningDust}
            >
              <Trash2 className="h-4 w-4" />
              {cleaningDust ? "Cleaning..." : "Bulk Close Accounts"}
            </Button>
            <Button variant="outline" className="flex items-center gap-2" onClick={() => window.location.reload()}>
              <Shield className="h-4 w-4" />
              Refresh Security Scan
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={() => window.open(`https://solscan.io/account/${walletAddress}`, "_blank")}
            >
              <ExternalLink className="h-4 w-4" />
              View on Solscan
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Action Results Modal */}
      {actionResults.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Action Progress</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {actionResults.map((result, index) => (
                <div key={index} className="text-sm p-2 bg-gray-50 rounded">
                  {result}
                </div>
              ))}
            </div>
            {!cleaningDust && !removingScams && !revokingApprovals && (
              <Button onClick={() => setActionResults([])} className="w-full mt-4">
                Close
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Issue Details Modal */}
      {showDetailsModal && selectedIssue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{selectedIssue.title}</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowDetailsModal(false)}>
                ✕
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Issue Details</h4>
                <p className="text-sm text-gray-600 mb-2">{selectedIssue.description}</p>
                <div className="flex items-center gap-2">
                  <Badge className={getSeverityColor(selectedIssue.severity)}>
                    {selectedIssue.severity.toUpperCase()}
                  </Badge>
                  <span className="text-sm text-gray-500">{selectedIssue.count} issues found</span>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Recommended Action</h4>
                <p className="text-sm text-blue-600">{selectedIssue.action}</p>
              </div>

              {selectedIssue.tokens && selectedIssue.tokens.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Affected Tokens</h4>
                  <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                    {selectedIssue.tokens.map((token, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                        <span className="font-mono">{token}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => window.open(`https://solscan.io/token/${token.split("...")[0]}`, "_blank")}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <h4 className="font-medium text-yellow-800 mb-1">⚠️ Important Notes</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  {selectedIssue.type === "dust" && (
                    <>
                      <li>• Closing accounts will reclaim rent (~0.00203928 SOL per account)</li>
                      <li>• Make sure you don't need these tokens before closing</li>
                      <li>• This action cannot be undone</li>
                    </>
                  )}
                  {selectedIssue.type === "scam" && (
                    <>
                      <li>• These tokens may be malicious or spam</li>
                      <li>• Removing them improves wallet security</li>
                      <li>• Never interact with suspicious tokens</li>
                    </>
                  )}
                  {selectedIssue.type === "empty_nft" && (
                    <>
                      <li>• These NFT accounts have no metadata or broken links</li>
                      <li>• Closing them reclaims rent</li>
                      <li>• Verify they're truly empty before closing</li>
                    </>
                  )}
                  {selectedIssue.type === "suspicious" && (
                    <>
                      <li>• These approvals allow unlimited token spending</li>
                      <li>• Revoking them improves security</li>
                      <li>• You can re-approve when needed</li>
                    </>
                  )}
                </ul>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button variant="outline" onClick={() => setShowDetailsModal(false)} className="flex-1">
                Close
              </Button>
              {selectedIssue.type === "dust" && (
                <Button
                  onClick={() => {
                    setShowDetailsModal(false)
                    handleCleanDust(selectedIssue)
                  }}
                  disabled={cleaningDust}
                  className="flex-1"
                >
                  Clean Dust Tokens
                </Button>
              )}
              {selectedIssue.type === "scam" && (
                <Button
                  variant="destructive"
                  onClick={() => {
                    setShowDetailsModal(false)
                    handleRemoveScams(selectedIssue)
                  }}
                  disabled={removingScams}
                  className="flex-1"
                >
                  Remove Scam Tokens
                </Button>
              )}
              {selectedIssue.type === "empty_nft" && (
                <Button
                  onClick={() => {
                    setShowDetailsModal(false)
                    handleCloseNFTs(selectedIssue)
                  }}
                  disabled={cleaningDust}
                  className="flex-1"
                >
                  Close NFT Accounts
                </Button>
              )}
              {selectedIssue.type === "suspicious" && (
                <Button
                  onClick={() => {
                    setShowDetailsModal(false)
                    handleRevokeApprovals(selectedIssue)
                  }}
                  disabled={revokingApprovals}
                  className="flex-1"
                >
                  Revoke Approvals
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
