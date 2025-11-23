"use client"

import { Button } from "@/components/ui/button"

interface ActionButtonProps {
  icon: any
  label: string
  color?: string
  onClick?: () => void
}

export default function ActionButton({ icon: Icon, label, color = "bg-purple-600", onClick }: ActionButtonProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        onClick={onClick}
        className={`w-14 h-14 rounded-full ${color} text-white shadow-lg hover:opacity-90 transition-opacity p-0 flex items-center justify-center`}
      >
        <Icon className="w-6 h-6" />
      </Button>
      <span className="text-xs font-medium text-gray-600">{label}</span>
    </div>
  )
}
