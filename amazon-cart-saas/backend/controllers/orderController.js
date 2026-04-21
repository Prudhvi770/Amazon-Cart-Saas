const stripe = process.env.STRIPE_SECRET_KEY
  ? require('stripe')(process.env.STRIPE_SECRET_KEY)
  : null;

const { sequelize } = require('../config/database');
const { Order, OrderItem } = require('../models/Order');
const CartItem = require('../models/Cart');
const Product = require('../models/Product');

exports.checkout = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    if (!stripe) {
      await t.rollback();
      return res.status(500).json({ message: 'Stripe is not configured' });
    }

    const { shippingAddress } = req.body;

    const cartItems = await CartItem.findAll({
      where: { userId: req.user.id },
      transaction: t
    });

    if (cartItems.length === 0) {
      await t.rollback();
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const product = await Product.findByPk(item.productId);

      if (!product) {
        await t.rollback();
        return res.status(404).json({ message: 'Product not found' });
      }

      if (product.stock < item.quantity) {
        await t.rollback();
        return res.status(400).json({
          message: `Insufficient stock for: ${product.title}`
        });
      }

      totalAmount += parseFloat(product.price) * item.quantity;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        priceAtPurchase: product.price
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalAmount * 100),
      currency: 'usd'
    });

    const order = await Order.create({
      userId: req.user.id,
      totalAmount: totalAmount.toFixed(2),
      stripePaymentIntentId: paymentIntent.id,
      shippingAddress,
      status: 'pending'
    }, { transaction: t });

    const itemsToInsert = orderItems.map(item => ({
      ...item,
      orderId: order.id
    }));

    await OrderItem.bulkCreate(itemsToInsert, { transaction: t });

    for (const item of orderItems) {
      await Product.decrement('stock', {
        by: item.quantity,
        where: { id: item.productId },
        transaction: t
      });
    }

    await CartItem.destroy({
      where: { userId: req.user.id },
      transaction: t
    });

    await t.commit();

    res.status(201).json({
      order,
      clientSecret: paymentIntent.client_secret
    });

  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};