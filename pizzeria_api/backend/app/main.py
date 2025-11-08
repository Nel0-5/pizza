from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List

from . import models
from .database import get_db, engine
from .initial_data import init_pizzas
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI(title="Pizzeria API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://pizzeria-frontend.onrender.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Создаем таблицы и заполняем начальными данными при запуске
@app.on_event("startup")
def startup_event():
    models.Base.metadata.create_all(bind=engine)
    init_pizzas()

# Pydantic схемы
from pydantic import BaseModel

class PizzaBase(BaseModel):
    name: str
    description: str
    price: float
    is_available: bool

class PizzaResponse(PizzaBase):
    id: int
    
    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    customer_name: str
    pizza_id: int
    quantity: int = 1
    delivery_address: str
    delivery_time: datetime

class OrderCreate(OrderBase):
    pass

class OrderUpdate(BaseModel):
    delivery_address: str = None
    delivery_time: datetime = None

class OrderResponse(OrderBase):
    id: int
    status: str
    created_at: datetime
    pizza: PizzaResponse
    
    class Config:
        from_attributes = True

# Получение списка всех пицц
@app.get("/pizzas/", response_model=List[PizzaResponse])
def get_pizzas(db: Session = Depends(get_db)):
    pizzas = db.query(models.Pizza).filter(models.Pizza.is_available == True).all()
    return pizzas

# Получение информации о конкретной пицце
@app.get("/pizzas/{pizza_id}", response_model=PizzaResponse)
def get_pizza(pizza_id: int, db: Session = Depends(get_db)):
    pizza = db.query(models.Pizza).filter(models.Pizza.id == pizza_id).first()
    if pizza is None:
        raise HTTPException(status_code=404, detail="Pizza not found")
    return pizza

# Создание заказа
@app.post("/orders/", response_model=OrderResponse)
def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    # Проверяем, существует ли пицца
    pizza = db.query(models.Pizza).filter(models.Pizza.id == order.pizza_id).first()
    if pizza is None:
        raise HTTPException(status_code=404, detail="Pizza not found")
    
    if not pizza.is_available:
        raise HTTPException(status_code=400, detail="Pizza is not available")
    
    # Проверяем количество
    if order.quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")
    
    db_order = models.Order(**order.dict())
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order

# Получение информации о заказе
@app.get("/orders/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

# Обновление заказа (только адрес и время доставки)
@app.put("/orders/{order_id}", response_model=OrderResponse)
def update_order(order_id: int, order_update: OrderUpdate, db: Session = Depends(get_db)):
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    
    update_data = order_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_order, field, value)
    
    db.commit()
    db.refresh(db_order)
    return db_order

# Удаление заказа
@app.delete("/orders/{order_id}")
def delete_order(order_id: int, db: Session = Depends(get_db)):
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if db_order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    
    db.delete(db_order)
    db.commit()
    return {"message": "Order deleted successfully"}

# Получение всех заказов
@app.get("/orders/", response_model=List[OrderResponse])
def get_all_orders(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    orders = db.query(models.Order).offset(skip).limit(limit).all()
    return orders