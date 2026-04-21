
require('dotenv').config();
const { sequelize } = require('./config/database');
const Product = require('./models/Product');
const User = require('./models/User');

const products = [
  {
    title: 'Apple AirPods Pro (2nd Gen)',
    description: 'Active noise cancellation, Adaptive Transparency, Personalized Spatial Audio.',
    price: 189.99, originalPrice: 249.00,
    stock: 150, category: 'Electronics', brand: 'Apple',
    images: ['https://via.placeholder.com/400x400?text=AirPods+Pro'],
    rating: 4.8, reviewCount: 12450, isFeatured: true
  },
  {
    title: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise canceling with 30-hour battery life.',
    price: 279.99, originalPrice: 349.99,
    stock: 80, category: 'Electronics', brand: 'Sony',
    images: ['https://via.placeholder.com/400x400?text=Sony+XM5'],
    rating: 4.7, reviewCount: 8900
  },
  {
    title: 'Samsung 65" QLED 4K TV',
    description: 'Quantum HDR, 120Hz refresh rate, built-in Alexa.',
    price: 897.99, originalPrice: 1199.99,
    stock: 30, category: 'Electronics', brand: 'Samsung',
    images: ['https://via.placeholder.com/400x400?text=Samsung+TV'],
    rating: 4.6, reviewCount: 3200
  },
  {
    title: 'Nike Air Max 270',
    description: 'The Nike Air Max 270 delivers unrivaled comfort all day long.',
    price: 99.95, originalPrice: 150.00,
    stock: 200, category: 'Shoes', brand: 'Nike',
    images: ['https://via.placeholder.com/400x400?text=Nike+Air+Max'],
    rating: 4.5, reviewCount: 5600, isFeatured: true
  },
  {
    title: 'Instant Pot Duo 7-in-1',
    description: 'Pressure cooker, slow cooker, rice cooker, steamer, sauté, yogurt maker.',
    price: 79.99, originalPrice: 99.99,
    stock: 120, category: 'Kitchen', brand: 'Instant Pot',
    images: ['https://via.placeholder.com/400x400?text=Instant+Pot'],
    rating: 4.7, reviewCount: 22000
  },
  {
    title: 'Kindle Paperwhite (16GB)',
    description: 'Waterproof, glare-free display, 3 months free Kindle Unlimited.',
    price: 139.99, originalPrice: 159.99,
    stock: 95, category: 'Books & E-Readers', brand: 'Amazon',
    images: ['https://via.placeholder.com/400x400?text=Kindle'],
    rating: 4.8, reviewCount: 31000, isFeatured: true
  },
  {
    title: 'Logitech MX Master 3S Mouse',
    description: '8000 DPI, near-silent clicks, works on any surface.',
    price: 69.99, originalPrice: 99.99,
    stock: 180, category: 'Computers', brand: 'Logitech',
    images: ['https://via.placeholder.com/400x400?text=MX+Master'],
    rating: 4.8, reviewCount: 7800
  },
  {
    title: 'LEGO Technic Lamborghini Set',
    description: '3696 pieces, 1:8 scale, fully functional gearbox.',
    price: 379.99, originalPrice: 449.99,
    stock: 45, category: 'Toys', brand: 'LEGO',
    images: ['https://via.placeholder.com/400x400?text=LEGO+Lambo'],
    rating: 4.9, reviewCount: 1200
  }
];

const seed = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    await Product.destroy({ where: {}, truncate: true });

    await Product.bulkCreate(products);
    console.log(`✅ Seeded ${products.length} products`);

    await User.destroy({ where: { email: 'admin@example.com' } });
    await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin@123',
      role: 'admin'
    });
    console.log(' Admin user created: admin@example.com / Admin@123');

    process.exit(0);
  } catch (err) {
    console.error(' Seed failed:', err.message);
    process.exit(1);
  }
};

seed();