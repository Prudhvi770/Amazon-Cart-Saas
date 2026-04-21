// backend/models/Product.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  price: {
    type: DataTypes.DECIMAL(10, 2), // up to $99,999,999.99
    allowNull: false,
    validate: { min: 0 }
  },
  originalPrice: {
    type: DataTypes.DECIMAL(10, 2) // for showing "was $X" strikethrough
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: { min: 0 }
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  brand: DataTypes.STRING(100),
  images: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0,
    validate: { min: 0, max: 5 }
  },
  reviewCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'products',
  indexes: [
    { fields: ['category'] },      // fast category filtering
    { fields: ['price'] },         // fast price sorting
    { fields: ['isFeatured'] }
  ]
});

module.exports = Product;