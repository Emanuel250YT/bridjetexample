interface TransactionItemProps {
  icon: any
  title: string
  date: string
  amount: string
  status: "Success" | "Failed"
  isNegative?: boolean
  color?: string
}

export default function TransactionItem({
  icon: Icon,
  title,
  date,
  amount,
  status,
  isNegative = false,
  color = "bg-gray-100",
}: TransactionItemProps) {
  return (
    <div className="flex items-center justify-between p-2">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-full ${color} flex items-center justify-center text-gray-600`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-bold text-gray-900 text-sm">{title}</h4>
          <p className="text-xs text-gray-500 mt-1">{date}</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-bold text-sm ${isNegative ? "text-gray-900" : "text-gray-900"}`}>{amount}</p>
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full ${
            status === "Success" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
          }`}
        >
          {status}
        </span>
      </div>
    </div>
  )
}
