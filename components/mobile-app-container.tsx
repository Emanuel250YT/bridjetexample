"use client"

import { useState } from "react"
import OnboardingScreen from "@/components/screens/onboarding-screen"
import HomeScreen from "@/components/screens/home-screen"
import CardDetailScreen from "@/components/screens/card-detail-screen"

export type Screen = "onboarding" | "home" | "card-detail"

export default function MobileAppContainer() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("onboarding")

  const navigateTo = (screen: Screen) => {
    setCurrentScreen(screen)
  }

  return (
    <div className="h-full w-full bg-white relative font-sans">
      {currentScreen === "onboarding" && <OnboardingScreen onGetStarted={() => navigateTo("home")} />}
      {currentScreen === "home" && <HomeScreen onCardClick={() => navigateTo("card-detail")} />}
      {currentScreen === "card-detail" && <CardDetailScreen onBack={() => navigateTo("home")} />}
    </div>
  )
}
