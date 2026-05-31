from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List

import models, schemas, database
from database import engine, get_db

# Auto Create Tables in FastAPI
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Inventory & Order Management API")

# Add CORS Middleware to support frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Inventory & Order Management API", "status": "running"}


# =====================================================================
# 1. PRODUCT MANAGEMENT
# =====================================================================

@app.post("/products", response_model=schemas.ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    db_product = models.Product(
        name=product.name,
        sku=product.sku,
        price=product.price,
        quantity=product.quantity
    )
    try:
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        return db_product
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Product SKU Code '{product.sku}' already exists"
        )

@app.get("/products", response_model=List[schemas.ProductResponse])
def read_products(db: Session = Depends(get_db)):
    return db.query(models.Product).order_by(models.Product.id.desc()).all()

@app.get("/products/{id}", response_model=schemas.ProductResponse)
def read_product_by_id(id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {id} not found"
        )
    return product

@app.put("/products/{id}", response_model=schemas.ProductResponse)
def update_product_by_id(id: int, product_update: schemas.ProductUpdate, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == id).first()
    if not db_product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {id} not found"
        )
    
    update_data = product_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_product, key, value)
        
    try:
        db.commit()
        db.refresh(db_product)
        return db_product
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Conflict: Another product with the updated SKU code already exists"
        )

@app.delete("/products/{id}", status_code=status.HTTP_200_OK)
def delete_product_by_id(id: int, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == id).first()
    if not db_product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {id} not found"
        )
    db.delete(db_product)
    db.commit()
    return {"message": f"Product '{db_product.name}' deleted successfully"}


# =====================================================================
# 2. CUSTOMER MANAGEMENT
# =====================================================================

@app.post("/customers", response_model=schemas.CustomerResponse, status_code=status.HTTP_201_CREATED)
def create_customer(customer: schemas.CustomerCreate, db: Session = Depends(get_db)):
    db_customer = models.Customer(
        full_name=customer.full_name,
        email=customer.email,
        phone=customer.phone
    )
    try:
        db.add(db_customer)
        db.commit()
        db.refresh(db_customer)
        return db_customer
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Customer template with email '{customer.email}' already exists"
        )

@app.get("/customers", response_model=List[schemas.CustomerResponse])
def read_customers(db: Session = Depends(get_db)):
    return db.query(models.Customer).order_by(models.Customer.id.desc()).all()

@app.get("/customers/{id}", response_model=schemas.CustomerResponse)
def read_customer_by_id(id: int, db: Session = Depends(get_db)):
    customer = db.query(models.Customer).filter(models.Customer.id == id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {id} not found"
        )
    return customer

@app.delete("/customers/{id}", status_code=status.HTTP_200_OK)
def delete_customer_by_id(id: int, db: Session = Depends(get_db)):
    db_customer = db.query(models.Customer).filter(models.Customer.id == id).first()
    if not db_customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {id} not found"
        )
    db.delete(db_customer)
    db.commit()
    return {"message": f"Customer '{db_customer.full_name}' deleted successfully"}


# =====================================================================
# 3. ORDER MANAGEMENT
# =====================================================================

@app.post("/orders", response_model=schemas.OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order_data: schemas.OrderCreate, db: Session = Depends(get_db)):
    # 1. Verify Customer exists
    customer = db.query(models.Customer).filter(models.Customer.id == order_data.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer ID {order_data.customer_id} does not exist"
        )

    total_amount = 0.0
    items_to_create = []

    # Start transaction-like checks on items
    for item in order_data.items:
        # Fetch product
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with ID {item.product_id} not found"
            )
        
        # Check stock availability
        if product.quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for Product '{product.name}' (SKU: {product.sku}). Available: {product.quantity}, Ordered: {item.quantity}"
            )
        
        # Calculate amount contribution
        total_amount += product.price * item.quantity

        # Decrement stock count
        product.quantity -= item.quantity

        # Prepare OrderItem
        order_item = models.OrderItem(
            product_id=product.id,
            quantity=item.quantity
        )
        items_to_create.append(order_item)

    # 2. Create the Order
    db_order = models.Order(
        customer_id=customer.id,
        total_amount=total_amount
    )
    db.add(db_order)
    db.flush() # populated DB fields

    # 3. Save line items linked to order
    for order_item in items_to_create:
        order_item.order_id = db_order.id
        db.add(order_item)

    try:
        db.commit()
        db.refresh(db_order)
        return db_order
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process order transaction: {str(e)}"
        )

@app.get("/orders", response_model=List[schemas.OrderResponse])
def read_orders(db: Session = Depends(get_db)):
    return db.query(models.Order).order_by(models.Order.id.desc()).all()

@app.get("/orders/{id}", response_model=schemas.OrderResponse)
def read_order_by_id(id: int, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {id} not found"
        )
    return order

@app.delete("/orders/{id}", status_code=status.HTTP_200_OK)
def cancel_and_delete_order(id: int, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {id} not found"
        )
    
    # Restock products before cancelling the order
    for item in order.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if product:
            product.quantity += item.quantity  # Add the quantity back to stock

    db.delete(order)
    db.commit()
    return {"message": f"Order #{id} was cancelled successfully, and items have been returned to inventory."}


# =====================================================================
# 4. DASHBOARD DETAILS
# =====================================================================

@app.get("/dashboard/stats", response_model=schemas.DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    # Low Stock threshold = less than 10 units in stock
    LOW_STOCK_THRESHOLD = 10
    
    total_products = db.query(models.Product).count()
    total_customers = db.query(models.Customer).count()
    total_orders = db.query(models.Order).count()
    
    low_stock_products = db.query(models.Product).filter(models.Product.quantity < LOW_STOCK_THRESHOLD).all()
    
    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "low_stock_count": len(low_stock_products),
        "low_stock_products": low_stock_products
    }
