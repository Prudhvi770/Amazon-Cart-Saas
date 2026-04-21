// backend/models/Cart.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CartItem = sequelize.define('CartItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  productId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: { min: 1, max: 99 }
  }
}, {
  tableName: 'cart_items',
  indexes: [
    { fields: ['userId'] },
    { unique: true, fields: ['userId', 'productId'] } // one row per user+product
  ]
});

module.exports = CartItem;