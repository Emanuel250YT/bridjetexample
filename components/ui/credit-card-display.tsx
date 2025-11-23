import { Wifi } from "lucide-react"

export function CreditCardDisplay() {
  return (
    <div className="w-full aspect-[1.586] rounded-2xl p-6 relative overflow-hidden text-white shadow-xl z-10">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#7C3AED] via-[#3B82F6] to-[#0EA5E9]" />

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-between h-full">
        <div className="flex justify-between items-start">
          <span className="font-bold text-lg italic opacity-90">VISA</span>
          <Wifi className="w-6 h-6 rotate-90 opacity-80" />
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-2 opacity-80 mb-6">
            <div className="w-8 h-5 bg-yellow-200/20 rounded-md border border-white/20" />
            <Wifi className="w-4 h-4 rotate-90" />
          </div>

          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <div className="flex gap-4 text-lg font-mono tracking-widest opacity-90">
                <span>••••</span>
                <span>••••</span>
                <span>••••</span>
                <span>9144</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] opacity-70 uppercase tracking-wider">CVC 096</p>
              <p className="font-mono text-sm opacity-90">12/25</p>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Circles */}
      <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-2xl" />
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-500/20 rounded-full blur-2xl" />
    </div>
  )
}
