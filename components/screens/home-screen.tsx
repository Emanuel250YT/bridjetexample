"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Bell,
  Wallet,
  ArrowRightLeft,
  Plus,
  Download,
  ShoppingBag,
  Send,
  Coffee,
  Home,
  CreditCard,
  PieChart,
  Settings,
  Eye,
} from "lucide-react"
import TransactionItem from "@/components/ui/transaction-item"
import ActionButton from "@/components/ui/action-button"
import { BridjetComponent } from "@/bridjet"

interface HomeScreenProps {
  onCardClick: () => void
}

export default function HomeScreen({ onCardClick }: HomeScreenProps) {
  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header section with gradient background */}
      <div className="bg-white p-6 pb-4">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-blue-100">
              <AvatarImage src="/placeholder-user.jpg" alt="User" />
              <AvatarFallback className="bg-blue-100 text-blue-700">EO</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm text-gray-500">14 Oktober 2024</p>
              <h2 className="font-bold text-lg text-gray-900">Elliana J. Ottley</h2>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="rounded-full bg-gray-100 text-gray-900 hover:bg-gray-200">
            <Bell className="h-5 w-5" />
          </Button>
        </div>

        {/* Balance Section */}
        <div className="text-center mb-8">
          <p className="text-gray-500 mb-1">Total Balance</p>
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-4xl font-bold text-gray-900">$12,650.00</h1>
            <Eye className="h-5 w-5 text-gray-400 cursor-pointer" />
          </div>
        </div>

        {/* Actions Grid */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <ActionButton icon={Download} label="Withdraw" color="bg-blue-600" onClick={onCardClick} />
          <ActionButton icon={ArrowRightLeft} label="Transfer" color="bg-blue-600" />
          <ActionButton icon={Plus} label="Top Up" color="bg-blue-600" />
          <ActionButton icon={Wallet} label="Deposit" color="bg-blue-600" />
        </div>

        {/* Banner */}
        <BridjetComponent provider={"worldcoin"}>
          <div className="bg-gradient-to-r from-white to-black rounded-2xl p-4 text-white flex items-center justify-between mb-6 shadow-lg shadow-blue-200 cursor-pointer hover:opacity-95 transition-opacity">
            <div className="flex-1">
              <p className="font-medium text-sm mb-2">Explore your financial report and see the highlights!</p>
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">Learn More</span>
            </div>

            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center relative">
              <div className="absolute -top-2 -right-1 text-2xl">🪙</div>
              <div className="text-2xl">

                <img src="/worldcoin-org-wld-logo.png" alt="" />

              </div>
            </div>



          </div>
        </BridjetComponent>

        <BridjetComponent provider={"default"}>
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-4 text-white flex items-center justify-between mb-6 shadow-lg shadow-blue-200 cursor-pointer hover:opacity-95 transition-opacity">
            <div className="flex-1">
              <p className="font-medium text-sm mb-2">Explore your financial report and see the highlights!</p>
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">Learn More</span>
            </div>

            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center relative">
              <div className="absolute -top-2 -right-1 text-2xl">🪙</div>
              <div className="text-2xl">

                <img src="/images/bridjet-logo.png" alt="" />

              </div>
            </div>



          </div>
        </BridjetComponent>
      </div>

      {/* Transactions Section */}
      <div className="flex-1 bg-white px-6 pb-20 overflow-y-auto">
        <div className="flex justify-between items-center mb-4 sticky top-0 bg-white py-2 z-10">
          <h3 className="font-bold text-lg">Transaction</h3>
          <button className="text-sm text-gray-400 hover:text-blue-600">View All</button>
        </div>

        <div className="space-y-4">
          <TransactionItem
            icon={ShoppingBag}
            title="Online Shopping"
            date="1 Sep 9:20"
            amount="+$120.00"
            status="Success"
            color="bg-gray-100"
          />
          <TransactionItem
            icon={Send}
            title="To: Alisa Salsa"
            date="1 Sep 9:20"
            amount="-$2,000.00"
            status="Failed"
            isNegative
            color="bg-blue-50"
          />
          <TransactionItem
            icon={Coffee}
            title="Buy Food"
            date="1 Sep 9:20"
            amount="+$80.00"
            status="Success"
            color="bg-gray-100"
          />
          <TransactionItem
            icon={ShoppingBag}
            title="Grocery Store"
            date="2 Sep 10:15"
            amount="-$150.50"
            status="Success"
            isNegative
            color="bg-gray-100"
          />
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 pb-8 flex justify-between items-center z-20 rounded-t-[2rem] shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col items-center gap-1">
          <div className="bg-blue-600 text-white p-3 rounded-full shadow-lg shadow-blue-200">
            <Home className="w-6 h-6" />
          </div>
        </div>
        <button className="p-2 text-gray-400 hover:text-blue-600" onClick={onCardClick}>
          <CreditCard className="w-6 h-6" />
        </button>
        <button className="p-2 text-gray-400 hover:text-blue-600">
          <PieChart className="w-6 h-6" />
        </button>
        <button className="p-2 text-gray-400 hover:text-blue-600">
          <Settings className="w-6 h-6" />
        </button>
      </div>
    </div>
  )
}
