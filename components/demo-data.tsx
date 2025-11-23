/**
 * Demo data for when RPC calls fail
 * Provides sample data to demonstrate the UI functionality
 */

export const demoTokens = [
  {
    mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    amount: "150250000",
    decimals: 6,
    uiAmount: 150.25,
  },
  {
    mint: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
    amount: "75500000",
    decimals: 6,
    uiAmount: 75.5,
  },
  {
    mint: "mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So",
    amount: "12800000000",
    decimals: 9,
    uiAmount: 12.8,
  },
]

export const demoTransactions = [
  {
    signature: "5j7s8K9mN2pQ3rT4uV5wX6yZ7aB8cD9eF0gH1iJ2kL3mN4oP5qR6sT7uV8wX9yZ0aB1cD2eF3gH4i",
    timestamp: Date.now() - 3600000,
    type: "receive" as const,
    amount: 2.5,
    fee: 0.000005,
    status: "success" as const,
  },
  {
    signature: "4i6r7K8mL1nO2pP3qQ4rR5sS6tT7uU8vV9wW0xX1yY2zZ3aA4bB5cC6dD7eE8fF9gG0hH1iI2jJ3k",
    timestamp: Date.now() - 7200000,
    type: "send" as const,
    amount: 1.2,
    fee: 0.000005,
    status: "success" as const,
  },
  {
    signature: "3h5q6J7kK8lL9mM0nN1oO2pP3qQ4rR5sS6tT7uU8vV9wW0xX1yY2zZ3aA4bB5cC6dD7eE8fF9gG0h",
    timestamp: Date.now() - 10800000,
    type: "send" as const,
    amount: 0.8,
    fee: 0.000025,
    status: "success" as const,
  },
]
