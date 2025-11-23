"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft, MoreHorizontal, PenLine, Repeat, Sliders } from "lucide-react"
import { CreditCardDisplay } from "@/components/ui/credit-card-display"

interface CardDetailScreenProps {
  onBack: () => void
}

export default function CardDetailScreen({ onBack }: CardDetailScreenProps) {
  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white p-6 pb-2 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={onBack} className="hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6 text-gray-900" />
        </Button>
        <h2 className="font-bold text-lg">Detail Card</h2>
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      {/* Card Section */}
      <div className="bg-white px-6 pb-8">
        <div className="relative pt-4 pb-8 flex justify-center">
          {/* Background Card Effect */}
          <div className="absolute top-0 w-[90%] h-48 bg-blue-200 rounded-2xl transform translate-y-2 scale-95 opacity-50" />

          {/* Main Card */}
          <CreditCardDisplay />
        </div>
      </div>

      {/* Actions List */}
      <div className="flex-1 px-6 pt-6 space-y-6 overflow-y-auto">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg">Transaction</h3>
          </div>

          <div className="bg-white rounded-2xl p-2 shadow-sm border border-gray-100">
            <ActionItem icon={MoreHorizontal} title="Activate Card" />
            <div className="h-px bg-gray-50 mx-4" />
            <ActionItem icon={Repeat} title="Replace Card" />
            <div className="h-px bg-gray-50 mx-4" />
            <ActionItem icon={PenLine} title="Setting Limit" />
          </div>
        </div>

        {/* Withdrawals Section */}
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-gray-100">
            <div className="p-2 bg-blue-50 rounded-full">
              <Sliders className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-1">Withdrawals</h4>
              <p className="text-sm text-gray-500 leading-relaxed">You have unlimited free withdrawals this month.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ActionItem({ icon: Icon, title }: { icon: any; title: string }) {
  return (
    <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 rounded-xl transition-colors">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
          <Icon className="w-5 h-5" />
        </div>
        <span className="font-medium text-gray-900">{title}</span>
      </div>
      <div className="text-gray-400">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M9 18L15 12L9 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  )
}
