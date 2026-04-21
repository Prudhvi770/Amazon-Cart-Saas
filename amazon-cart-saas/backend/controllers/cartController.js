
const CartItem = require('../models/Cart');
const Product = require('../models/Product');

exports.getCart = async (req, res) => {
  try {
    const items = await CartItem.findAll({
      where: { userId: req.user.id }
    });

    const detailedItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.productId, {
        attributes: ['id', 'title', 'price', 'images', 'stock']
      });

      if (product) {
        detailedItems.push({
          ...item.toJSON(),
          product
        });
      }
    }

    const subtotal = detailedItems.reduce((sum, item) => {
      return sum + (parseFloat(item.product.price) * item.quantity);
    }, 0);

    res.json({
      items: detailedItems,
      subtotal: subtotal.toFixed(2),
      itemCount: detailedItems.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    const [cartItem, created] = await CartItem.findOrCreate({
      where: { userId: req.user.id, productId },
      defaults: { quantity }
    });

    if (!created) {
      cartItem.quantity = Math.min(cartItem.quantity + quantity, 99);
      await cartItem.save();
    }

    res.status(created ? 201 : 200).json({
      message: 'Cart updated',
      cartItem
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;

    const item = await CartItem.findOne({
      where: { id: req.params.itemId, userId: req.user.id }
    });

    if (!item) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    if (quantity <= 0) {
      await item.destroy();
      return res.json({ message: 'Cart item removed' });
    }

    item.quantity = quantity;
    await item.save();

    res.json({ message: 'Cart updated', item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const deleted = await CartItem.destroy({
      where: { id: req.params.itemId, userId: req.user.id }
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json({ message: 'Item removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};