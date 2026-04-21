
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { checkout, getMyOrders, getOrder, stripeWebhook } = require('../controllers/orderController');


router.use(protect);

router.post('/checkout', checkout);
router.get('/', getMyOrders);
router.get('/:id', getOrder);

module.exports = router;