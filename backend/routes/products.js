const express = require('express');
const Product = require('../models/Product');
const mapProduct = require('../helpers/mapProduct');

const router = express.Router();

router.get('/', async (req, res) => {
	try {
		const products = await Product.find().sort({ title: 1 });

		res.send({ error: null, data: products.map(mapProduct) });
	} catch {
		res.status(500).send({ error: 'Не удалось получить товары' });
	}
});

module.exports = router;
