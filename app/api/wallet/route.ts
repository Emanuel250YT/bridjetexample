import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const walletAddress = request.nextUrl.searchParams.get('address')

  if (!walletAddress) {
    return NextResponse.json(
      { error: 'Wallet address is required' },
      { status: 400 }
    )
  }

  try {
    // Aquí puedes implementar la lógica para obtener información de la wallet
    // Por ahora retornamos un ejemplo
    return NextResponse.json({
      address: walletAddress,
      balance: '1000000',
      network: 'solana',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Error fetching wallet data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch wallet data' },
      { status: 500 }
    )
  }
}
