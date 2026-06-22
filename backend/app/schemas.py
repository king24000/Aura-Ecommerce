from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List
from datetime import datetime


# ---------- Auth ----------
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    role: str
    phone: Optional[str] = None


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Category / Brand ----------
class CategoryBase(BaseModel):
    name: str
    slug: Optional[str] = None
    image: Optional[str] = None
    description: Optional[str] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryOut(CategoryBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


class BrandBase(BaseModel):
    name: str
    slug: Optional[str] = None
    logo: Optional[str] = None
    description: Optional[str] = None


class BrandCreate(BrandBase):
    pass


class BrandOut(BrandBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- Product ----------
class ProductImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    url: str
    position: int = 0


class ProductBase(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    price: float
    sale_price: Optional[float] = None
    category_id: int
    brand_id: int
    sizes: List[str] = []
    colors: List[str] = []
    stock: int = 0
    is_featured: bool = False
    rating: float = 4.5
    review_count: int = 0


class ProductCreate(ProductBase):
    image_urls: List[str] = []


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    sale_price: Optional[float] = None
    category_id: Optional[int] = None
    brand_id: Optional[int] = None
    sizes: Optional[List[str]] = None
    colors: Optional[List[str]] = None
    stock: Optional[int] = None
    is_featured: Optional[bool] = None


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    slug: str
    description: Optional[str]
    price: float
    sale_price: Optional[float]
    effective_price: float
    category_id: int
    brand_id: int
    sizes: List[str] = []
    colors: List[str] = []
    stock: int
    is_featured: bool
    rating: float
    review_count: int
    created_at: datetime
    images: List[ProductImageOut] = []
    category: Optional[CategoryOut] = None
    brand: Optional[BrandOut] = None


# ---------- Cart ----------
class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = 1
    size: Optional[str] = None
    color: Optional[str] = None


class CartItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int
    quantity: int
    size: Optional[str]
    color: Optional[str]
    product: Optional[ProductOut] = None


class CartOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    items: List[CartItemOut] = []


# ---------- Order ----------
class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int
    product_name: str
    product_image: Optional[str]
    quantity: int
    price: float
    size: Optional[str]
    color: Optional[str]


class OrderAddress(BaseModel):
    full_name: str
    phone: str
    address_line: str
    city: str
    state: str
    pincode: str


class OrderCreate(OrderAddress):
    payment_method: str = "COD"


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    order_number: str
    total: float
    status: str
    payment_method: str
    full_name: str
    phone: str
    address_line: str
    city: str
    state: str
    pincode: str
    created_at: datetime
    items: List[OrderItemOut] = []


class OrderStatusUpdate(BaseModel):
    status: str


# ---------- Misc ----------
class Message(BaseModel):
    message: str
