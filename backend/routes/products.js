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

router.get('/:id', async (req, res) => {
	const { id } = req.params;

	if (!/^[a-fA-F0-9]{24}$/.test(id)) {
		res.status(400).send({ error: 'Некорректный идентификатор товара' });
		return;
	}

	try {
		const product = await Product.findById(id);

		if (!product) {
			res.status(404).send({ error: 'Товар не найден' });
			return;
		}

		res.send({ error: null, data: mapProduct(product) });
	} catch {
		res.status(500).send({ error: 'Не удалось получить товар' });
	}
});

module.exports = router;
