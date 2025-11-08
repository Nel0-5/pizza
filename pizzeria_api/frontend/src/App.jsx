import React, { useState, useEffect } from 'react'
import './App.css'

const API_BASE = '/api'

function App() {
  const [pizzas, setPizzas] = useState([])
  const [orders, setOrders] = useState([])
  const [activeTab, setActiveTab] = useState('pizzas')
  const [loading, setLoading] = useState(false)

  // Форма для нового заказа
  const [newOrder, setNewOrder] = useState({
    customer_name: '',
    pizza_id: '',
    quantity: 1,
    delivery_address: '',
    delivery_time: ''
  })

  // Загрузка пицц
  const loadPizzas = async () => {
    try {
      const response = await fetch(`${API_BASE}/pizzas/`)
      const data = await response.json()
      setPizzas(data)
    } catch (error) {
      console.error('Error loading pizzas:', error)
    }
  }

  // Загрузка заказов
  const loadOrders = async () => {
    try {
      const response = await fetch(`${API_BASE}/orders/`)
      const data = await response.json()
      setOrders(data)
    } catch (error) {
      console.error('Error loading orders:', error)
    }
  }

  // Создание заказа
  const createOrder = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/orders/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newOrder,
          pizza_id: parseInt(newOrder.pizza_id),
          quantity: parseInt(newOrder.quantity)
        }),
      })
      
      if (response.ok) {
        alert('Заказ создан успешно!')
        setNewOrder({
          customer_name: '',
          pizza_id: '',
          quantity: 1,
          delivery_address: '',
          delivery_time: ''
        })
        loadOrders()
      } else {
        alert('Ошибка при создании заказа')
      }
    } catch (error) {
      console.error('Error creating order:', error)
      alert('Ошибка при создании заказа')
    } finally {
      setLoading(false)
    }
  }

  // Удаление заказа
  const deleteOrder = async (orderId) => {
    if (!confirm('Вы уверены, что хотите удалить заказ?')) return
    
    try {
      const response = await fetch(`${API_BASE}/orders/${orderId}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        alert('Заказ удален успешно!')
        loadOrders()
      } else {
        alert('Ошибка при удалении заказа')
      }
    } catch (error) {
      console.error('Error deleting order:', error)
      alert('Ошибка при удалении заказа')
    }
  }

  // Обновление заказа
  const updateOrder = async (orderId, updates) => {
    try {
      const response = await fetch(`${API_BASE}/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })
      
      if (response.ok) {
        alert('Заказ обновлен успешно!')
        loadOrders()
      } else {
        alert('Ошибка при обновлении заказа')
      }
    } catch (error) {
      console.error('Error updating order:', error)
      alert('Ошибка при обновлении заказа')
    }
  }

  useEffect(() => {
    loadPizzas()
    loadOrders()
  }, [])

  return (
    <div className="app">
      <header className="header">
        <h1>🍕 Пиццерия</h1>
        <nav className="tabs">
          <button 
            className={activeTab === 'pizzas' ? 'active' : ''} 
            onClick={() => setActiveTab('pizzas')}
          >
            Меню
          </button>
          <button 
            className={activeTab === 'orders' ? 'active' : ''} 
            onClick={() => setActiveTab('orders')}
          >
            Заказы
          </button>
          <button 
            className={activeTab === 'new' ? 'active' : ''} 
            onClick={() => setActiveTab('new')}
          >
            Новый заказ
          </button>
        </nav>
      </header>

      <main className="main">
        {activeTab === 'pizzas' && (
          <div className="pizzas-list">
            <h2>Наше меню</h2>
            {pizzas.map(pizza => (
              <div key={pizza.id} className="pizza-card">
                <h3>{pizza.name}</h3>
                <p>{pizza.description}</p>
                <div className="pizza-price">{pizza.price} ₽</div>
                <div className={`pizza-status ${pizza.is_available ? 'available' : 'unavailable'}`}>
                  {pizza.is_available ? '✅ В наличии' : '❌ Нет в наличии'}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="orders-list">
            <h2>Все заказы</h2>
            {orders.length === 0 ? (
              <p>Заказов пока нет</p>
            ) : (
              orders.map(order => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <h3>Заказ #{order.id}</h3>
                    <button 
                      className="delete-btn"
                      onClick={() => deleteOrder(order.id)}
                    >
                      Удалить
                    </button>
                  </div>
                  <p><strong>Клиент:</strong> {order.customer_name}</p>
                  <p><strong>Пицца:</strong> {order.pizza.name}</p>
                  <p><strong>Количество:</strong> {order.quantity}</p>
                  <p><strong>Адрес:</strong> {order.delivery_address}</p>
                  <p><strong>Время доставки:</strong> {new Date(order.delivery_time).toLocaleString()}</p>
                  <p><strong>Статус:</strong> {order.status}</p>
                  
                  <div className="order-actions">
                    <input
                      type="text"
                      placeholder="Новый адрес"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          updateOrder(order.id, { delivery_address: e.target.value })
                          e.target.value = ''
                        }
                      }}
                    />
                    <input
                      type="datetime-local"
                      onChange={(e) => updateOrder(order.id, { delivery_time: e.target.value })}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'new' && (
          <div className="new-order">
            <h2>Создать новый заказ</h2>
            <form onSubmit={createOrder} className="order-form">
              <input
                type="text"
                placeholder="Ваше имя"
                value={newOrder.customer_name}
                onChange={(e) => setNewOrder({...newOrder, customer_name: e.target.value})}
                required
              />
              
              <select
                value={newOrder.pizza_id}
                onChange={(e) => setNewOrder({...newOrder, pizza_id: e.target.value})}
                required
              >
                <option value="">Выберите пиццу</option>
                {pizzas.filter(p => p.is_available).map(pizza => (
                  <option key={pizza.id} value={pizza.id}>
                    {pizza.name} - {pizza.price} ₽
                  </option>
                ))}
              </select>
              
              <input
                type="number"
                placeholder="Количество"
                min="1"
                value={newOrder.quantity}
                onChange={(e) => setNewOrder({...newOrder, quantity: e.target.value})}
                required
              />
              
              <input
                type="text"
                placeholder="Адрес доставки"
                value={newOrder.delivery_address}
                onChange={(e) => setNewOrder({...newOrder, delivery_address: e.target.value})}
                required
              />
              
              <input
                type="datetime-local"
                value={newOrder.delivery_time}
                onChange={(e) => setNewOrder({...newOrder, delivery_time: e.target.value})}
                required
              />
              
              <button type="submit" disabled={loading}>
                {loading ? 'Создание...' : 'Создать заказ'}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}

export default App