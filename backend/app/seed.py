"""Seed script: creates admin + demo user, categories, brands, and products.
Run with:  python -m app.seed
"""
from app.database import SessionLocal, engine, Base
from app.models import User, Category, Brand, Product, ProductImage, Cart
from app.auth import hash_password, slugify

Base.metadata.create_all(bind=engine)

# Use stable Unsplash image URLs (royalty-free) for realistic catalog imagery.
IMG = "https://images.unsplash.com/{id}?auto=format&fit=crop&w=800&q=80"


def img(url_id: str) -> str:
    return IMG.format(id=url_id)


CATEGORIES = [
    {"name": "Sarees", "desc": "Elegant traditional & contemporary sarees", "image": img("photo-1610030469983-98e550d6193c")},
    {"name": "Kurtis", "desc": "Everyday ethnic comfort", "image": img("photo-1609357605129-26f69add5d6e")},
    {"name": "Dresses", "desc": "From casual to cocktail", "image": img("photo-1572804013309-59a88b7e92f1")},
    {"name": "Tops", "desc": "Trendy tops & blouses", "image": img("photo-1564257631407-4deb1f99d992")},
    {"name": "Bottoms", "desc": "Jeans, trousers & skirts", "image": img("photo-1594633313593-bab3825d0caf")},
    {"name": "Ethnic Wear", "desc": "Lehengas & suits", "image": img("photo-1617922001439-4a2e6562f328")},
]

BRANDS = [
    {"name": "Biba", "logo": img("photo-1617922001439-4a2e6562f328"), "desc": "Premium ethnic fashion"},
    {"name": "Manyavar", "logo": img("photo-1617922001439-4a2e6562f328"), "desc": "Celebration wear"},
    {"name": "Zara", "logo": img("photo-1572804013309-59a88b7e92f1"), "desc": "International fast fashion"},
    {"name": "H&M", "logo": img("photo-1564257631407-4deb1f99d992"), "desc": "Affordable trendy styles"},
    {"name": "W", "logo": img("photo-1610030469983-98e550d6193c"), "desc": "Modern ethnic for women"},
    {"name": "Global Desi", "logo": img("photo-1594633313593-bab3825d0caf"), "desc": "Indo-western fusion"},
]

# products keyed by category name, brand name
PRODUCTS = [
    # Sarees
    {"name": "Royal Banarasi Silk Saree", "cat": "Sarees", "brand": "Biba", "price": 4999, "sale": 3999,
     "sizes": ["Free Size"], "colors": ["Maroon", "Gold"], "stock": 18, "rating": 4.8, "reviews": 124,
     "desc": "Handwoven Banarasi silk saree with intricate golden zari work. Perfect for weddings and festive occasions.",
     "images": [img("photo-1610030469983-98e550d6193c"), img("photo-1617922001439-4a2e6562f328")], "featured": True},
    {"name": "Floral Georgette Saree", "cat": "Sarees", "brand": "W", "price": 2499, "sale": 1899,
     "sizes": ["Free Size"], "colors": ["Pink", "Teal"], "stock": 25, "rating": 4.6, "reviews": 88,
     "desc": "Lightweight georgette saree with delicate floral prints. Comfortable for all-day wear.",
     "images": [img("photo-1617922001439-4a2e6562f328"), img("photo-1610030469983-98e550d6193c")], "featured": True},
    {"name": "Kanjivaram Silk Saree", "cat": "Sarees", "brand": "Manyavar", "price": 7999, "sale": None,
     "sizes": ["Free Size"], "colors": ["Red", "Green"], "stock": 10, "rating": 4.9, "reviews": 56,
     "desc": "Authentic South Indian Kanjivaram silk saree with temple border design.",
     "images": [img("photo-1610030469983-98e550d6193c")], "featured": False},

    # Kurtis
    {"name": "Cotton Anarkali Kurti", "cat": "Kurtis", "brand": "Biba", "price": 1299, "sale": 999,
     "sizes": ["S", "M", "L", "XL", "XXL"], "colors": ["Blue", "Yellow", "White"], "stock": 40, "rating": 4.5, "reviews": 210,
     "desc": "Breathable cotton Anarkali kurti with mirror work. Ideal for everyday ethnic style.",
     "images": [img("photo-1609357605129-26f69add5d6e"), img("photo-1610030469983-98e550d6193c")], "featured": True},
    {"name": "Embroidered A-Line Kurti", "cat": "Kurtis", "brand": "Global Desi", "price": 1599, "sale": 1199,
     "sizes": ["XS", "S", "M", "L", "XL"], "colors": ["Maroon", "Black"], "stock": 30, "rating": 4.4, "reviews": 142,
     "desc": "Indo-western A-line kurti with thread embroidery and bell sleeves.",
     "images": [img("photo-1594633313593-bab3825d0caf")], "featured": False},
    {"name": "Straight Fit Office Kurti", "cat": "Kurtis", "brand": "W", "price": 1099, "sale": None,
     "sizes": ["S", "M", "L", "XL"], "colors": ["Navy", "Grey", "Beige"], "stock": 35, "rating": 4.3, "reviews": 98,
     "desc": "Minimalist straight-fit kurti designed for workwear comfort and elegance.",
     "images": [img("photo-1608748010899-18f300247112")], "featured": False},

    # Dresses
    {"name": "Floral Summer Maxi Dress", "cat": "Dresses", "brand": "Zara", "price": 2999, "sale": 2299,
     "sizes": ["XS", "S", "M", "L"], "colors": ["Floral", "Sky Blue"], "stock": 22, "rating": 4.7, "reviews": 167,
     "desc": "Flowy maxi dress with vibrant floral print. Perfect for brunches and vacations.",
     "images": [img("photo-1572804013309-59a88b7e92f1"), img("photo-1564257631407-4deb1f99d992")], "featured": True},
    {"name": "Bodycon Cocktail Dress", "cat": "Dresses", "brand": "H&M", "price": 1999, "sale": 1499,
     "sizes": ["XS", "S", "M", "L", "XL"], "colors": ["Black", "Wine"], "stock": 28, "rating": 4.6, "reviews": 134,
     "desc": "Sleek bodycon dress that hugs your curves. A wardrobe staple for evening parties.",
     "images": [img("photo-1595777457583-95e059d581b8")], "featured": True},
    {"name": "Wrap Midi Dress", "cat": "Dresses", "brand": "Zara", "price": 3499, "sale": None,
     "sizes": ["S", "M", "L"], "colors": ["Olive", "Rust"], "stock": 15, "rating": 4.5, "reviews": 76,
     "desc": "Flattering wrap silhouette in a midi length. Versatile for day or night.",
     "images": [img("photo-1572804013309-59a88b7e92f1")], "featured": False},
    {"name": "Pleated A-Line Dress", "cat": "Dresses", "brand": "H&M", "price": 1799, "sale": 1299,
     "sizes": ["XS", "S", "M", "L"], "colors": ["Pastel Pink", "Lavender"], "stock": 33, "rating": 4.4, "reviews": 110,
     "desc": "Soft pleated A-line dress in dreamy pastel shades.",
     "images": [img("photo-1595777457583-95e059d581b8")], "featured": False},

    # Tops
    {"name": "Off-Shoulder Blouse", "cat": "Tops", "brand": "Zara", "price": 1499, "sale": 999,
     "sizes": ["XS", "S", "M", "L"], "colors": ["White", "Black", "Red"], "stock": 45, "rating": 4.5, "reviews": 189,
     "desc": "Chic off-shoulder blouse with smocked detailing. Pair with high-waist jeans.",
     "images": [img("photo-1564257631407-4deb1f99d992"), img("photo-1572804013309-59a88b7e92f1")], "featured": True},
    {"name": "Silk Camisole Top", "cat": "Tops", "brand": "H&M", "price": 899, "sale": 699,
     "sizes": ["XS", "S", "M", "L", "XL"], "colors": ["Champagne", "Black", "Emerald"], "stock": 50, "rating": 4.3, "reviews": 156,
     "desc": "Lustrous satin camisole with adjustable straps. Layer it or wear it solo.",
     "images": [img("photo-1564257631407-4deb1f99d992")], "featured": False},
    {"name": "Puff Sleeve Crop Top", "cat": "Tops", "brand": "Zara", "price": 1299, "sale": None,
     "sizes": ["S", "M", "L"], "colors": ["Cream", "Lilac"], "stock": 20, "rating": 4.6, "reviews": 92,
     "desc": "Trendy puff-sleeve crop top that adds instant drama to any outfit.",
     "images": [img("photo-1572804013309-59a88b7e92f1")], "featured": True},

    # Bottoms
    {"name": "High-Rise Skinny Jeans", "cat": "Bottoms", "brand": "H&M", "price": 1799, "sale": 1399,
     "sizes": ["26", "28", "30", "32", "34"], "colors": ["Indigo", "Black"], "stock": 38, "rating": 4.4, "reviews": 201,
     "desc": "Figure-flattering high-rise skinny jeans with stretch denim for all-day comfort.",
     "images": [img("photo-1594633313593-bab3825d0caf")], "featured": True},
    {"name": "Pleated Midi Skirt", "cat": "Bottoms", "brand": "Zara", "price": 2299, "sale": 1699,
     "sizes": ["XS", "S", "M", "L"], "colors": ["Metallic", "Rose"], "stock": 17, "rating": 4.7, "reviews": 84,
     "desc": "Elegant pleated midi skirt with a soft shimmer finish.",
     "images": [img("photo-1594633313593-bab3825d0caf")], "featured": False},
    {"name": "Wide-Leg Trousers", "cat": "Bottoms", "brand": "H&M", "price": 1999, "sale": None,
     "sizes": ["XS", "S", "M", "L", "XL"], "colors": ["Beige", "Charcoal"], "stock": 26, "rating": 4.5, "reviews": 67,
     "desc": "Tailored wide-leg trousers for a polished, modern look.",
     "images": [img("photo-1594633313593-bab3825d0caf")], "featured": False},

    # Ethnic Wear
    {"name": "Embroidered Lehenga Choli", "cat": "Ethnic Wear", "brand": "Manyavar", "price": 8999, "sale": 6999,
     "sizes": ["S", "M", "L", "XL"], "colors": ["Pink", "Peach", "Red"], "stock": 12, "rating": 4.9, "reviews": 73,
     "desc": "Heavily embroidered bridal lehenga choli set with matching dupatta. A showstopper.",
     "images": [img("photo-1617922001439-4a2e6562f328"), img("photo-1610030469983-98e550d6193c")], "featured": True},
    {"name": "Palazzo Suit Set", "cat": "Ethnic Wear", "brand": "Biba", "price": 3499, "sale": 2799,
     "sizes": ["S", "M", "L", "XL", "XXL"], "colors": ["Teal", "Mustard"], "stock": 24, "rating": 4.6, "reviews": 118,
     "desc": "Three-piece palazzo suit set with dupatta. Comfortable yet festive.",
     "images": [img("photo-1610030469983-98e550d6193c")], "featured": True},
    {"name": "Sharara Kurta Set", "cat": "Ethnic Wear", "brand": "Global Desi", "price": 2999, "sale": 2299,
     "sizes": ["S", "M", "L", "XL"], "colors": ["Coral", "Green"], "stock": 19, "rating": 4.4, "reviews": 65,
     "desc": "Trendy sharara set with short kurta. Perfect for festive gatherings.",
     "images": [img("photo-1609357605129-26f69add5d6e")], "featured": False},
]


def run():
    db = SessionLocal()
    try:
        # Users
        if not db.query(User).filter(User.email == "admin@store.com").first():
            admin = User(
                name="Store Admin",
                email="admin@store.com",
                password_hash=hash_password("admin123"),
                role="admin",
                phone="9876543210",
            )
            db.add(admin)
            db.flush()
            db.add(Cart(user_id=admin.id))

        if not db.query(User).filter(User.email == "demo@user.com").first():
            demo = User(
                name="Demo Customer",
                email="demo@user.com",
                password_hash=hash_password("demo123"),
                role="customer",
                phone="9123456780",
            )
            db.add(demo)
            db.flush()
            db.add(Cart(user_id=demo.id))

        # Categories
        cat_map = {}
        for c in CATEGORIES:
            slug = slugify(c["name"])
            obj = db.query(Category).filter(Category.slug == slug).first()
            if not obj:
                obj = Category(name=c["name"], slug=slug, description=c["desc"], image=c["image"])
                db.add(obj)
                db.flush()
            cat_map[c["name"]] = obj

        # Brands
        brand_map = {}
        for b in BRANDS:
            slug = slugify(b["name"])
            obj = db.query(Brand).filter(Brand.slug == slug).first()
            if not obj:
                obj = Brand(name=b["name"], slug=slug, description=b["desc"], logo=b["logo"])
                db.add(obj)
                db.flush()
            brand_map[b["name"]] = obj

        # Products
        for p in PRODUCTS:
            slug = slugify(p["name"])
            if db.query(Product).filter(Product.slug == slug).first():
                continue
            base = slug
            i = 1
            while db.query(Product).filter(Product.slug == slug).first():
                slug = f"{base}-{i}"
                i += 1

            product = Product(
                name=p["name"],
                slug=slug,
                description=p["desc"],
                price=p["price"],
                sale_price=p["sale"],
                category_id=cat_map[p["cat"]].id,
                brand_id=brand_map[p["brand"]].id,
                sizes=",".join(p["sizes"]),
                colors=",".join(p["colors"]),
                stock=p["stock"],
                is_featured=p.get("featured", False),
                rating=p["rating"],
                review_count=p["reviews"],
            )
            db.add(product)
            db.flush()
            for idx, url in enumerate(p["images"]):
                db.add(ProductImage(product_id=product.id, url=url, position=idx))

        db.commit()
        print("Seed completed!")
        print("   Admin login:    admin@store.com / admin123")
        print("   Customer login: demo@user.com  / demo123")
    finally:
        db.close()


if __name__ == "__main__":
    run()
