import React, { createContext, useContext, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])

  const addToCart = (item) => {
    setCart(prev => {
      const key = `${item.eventId}-${item.ticketName}`
      const existing = prev.find(c => `${c.eventId}-${c.ticketName}` === key)
      if (existing) {
        return prev.map(c =>
          `${c.eventId}-${c.ticketName}` === key
            ? { ...c, qty: c.qty + item.qty }
            : c
        )
      }
      return [...prev, item]
    })
  }

  const removeFromCart = (eventId, ticketName) => {
    setCart(prev => prev.filter(c => !(c.eventId === eventId && c.ticketName === ticketName)))
  }

  const clearCart = () => setCart([])

  const total = cart.reduce((sum, c) => sum + c.price * c.qty, 0)
  const count = cart.reduce((sum, c) => sum + c.qty, 0)

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
