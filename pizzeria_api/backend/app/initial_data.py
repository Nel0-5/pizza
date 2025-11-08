from .database import SessionLocal
from .models import Pizza

def init_pizzas():
    db = SessionLocal()
    
    # Проверяем, есть ли уже пиццы в базе
    existing_pizzas = db.query(Pizza).count()
    if existing_pizzas > 0:
        db.close()
        return
    
    # Список фиксированных пицц
    pizzas_data = [
        {
            "name": "Маргарита",
            "description": "Классическая пицца с томатным соусом, моцареллой и свежим базиликом",
            "price": 450.0
        },
        {
            "name": "Пепперони",
            "description": "Острая пицца с пепперони, моцареллой и томатным соусом",
            "price": 550.0
        },
        {
            "name": "Гавайская",
            "description": "Пицца с ветчиной, ананасами и моцареллой",
            "price": 520.0
        },
        {
            "name": "Четыре сыра",
            "description": "Пицца с моцареллой, горгонзолой, пармезаном и фонтальной",
            "price": 580.0
        },
        {
            "name": "Диабло",
            "description": "Острая пицца с салями, перцем чили, луком и томатным соусом",
            "price": 570.0
        },
        {
            "name": "Вегетарианская",
            "description": "Пицца с болгарским перцем, грибами, оливками, луком и томатами",
            "price": 490.0
        }
    ]
    
    for pizza_data in pizzas_data:
        pizza = Pizza(**pizza_data)
        db.add(pizza)
    
    db.commit()
    db.close()
    print("Initial pizzas data created!")

if __name__ == "__main__":
    init_pizzas()