"use client"

import { Button } from "@/components/ui/button"
import Image from "next/image"

interface OnboardingScreenProps {
  onGetStarted: () => void
}

export default function OnboardingScreen({ onGetStarted }: OnboardingScreenProps) {
  return (
    <div className="h-full flex flex-col items-center p-6 bg-gradient-to-b from-blue-50 via-white to-blue-50 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-20 -left-20 w-64 h-64 bg-blue-200 rounded-full blur-3xl opacity-30" />
      <div className="absolute bottom-20 -right-20 w-64 h-64 bg-sky-200 rounded-full blur-3xl opacity-30" />

      {/* 3D-like Illustration Placeholder */}
      <div className="flex-1 flex items-center justify-center w-full relative">
        <div className="relative w-72 h-72 flex items-center justify-center">
          <div className="absolute inset-0 bg-blue-100/50 rounded-full blur-2xl transform scale-90" />
          <Image
            src="/images/bridjet-logo.png"
            alt="Bridjet Logo"
            width={288}
            height={288}
            className="w-full h-auto object-contain relative z-10 drop-shadow-xl"
          />
        </div>
      </div>

      {/* Content */}
      <div className="w-full space-y-8 mb-8 z-10">
        <h1 className="text-4xl font-bold text-center leading-tight text-gray-900">
          Effortless financial management at your fingertips
        </h1>

        {/* Pagination Dots */}
        <div className="flex justify-center gap-2">
          <div className="w-8 h-2 bg-blue-600 rounded-full" />
          <div className="w-2 h-2 bg-blue-200 rounded-full" />
          <div className="w-2 h-2 bg-blue-200 rounded-full" />
        </div>

        <Button
          onClick={onGetStarted}
          className="w-full bg-[#0066FF] hover:bg-[#0052CC] text-white rounded-full py-6 text-lg shadow-lg shadow-blue-200"
        >
          Get Started &rarr;
        </Button>
      </div>
    </div>
  )
}
