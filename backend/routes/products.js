const express = require('express');
const Product = require('../models/Product');
const mapProduct = require('../helpers/mapProduct');
const escapeRegex = require('../helpers/escapeRegex');
const readProductPayload = require('../helpers/readProductPayload');
const authenticated = require('../middlewares/authenticated');
const hasRole = require('../middlewares/hasRole');
const ROLES = require('../constants/roles');

const router = express.Router();
const MAX_SEARCH_LENGTH = 50;

router.get('/', async (req, res) => {
	const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
	const category = typeof req.query.category === 'string' ? req.query.category : '';
	const sort = typeof req.query.sort === 'string' ? req.query.sort : '';

	if (search.length > MAX_SEARCH_LENGTH) {
		res.status(400).send({ error: 'Поисковый запрос слишком длинный' });
		return;
	}

	if (category && !/^[a-fA-F0-9]{24}$/.test(category)) {
		res.status(400).send({ error: 'Некорректный идентификатор категории' });
		return;
	}

	if (sort && sort !== 'price_asc' && sort !== 'price_desc') {
		res.status(400).send({ error: 'Некорректная сортировка' });
		return;
	}

	const filter = {};

	if (search) {
		filter.title = { $regex: escapeRegex(search), $options: 'i' };
	}

	if (category) {
		filter.category = category;
	}

	const sortOption =
		sort === 'price_asc'
			? { price: 1 }
			: sort === 'price_desc'
				? { price: -1 }
				: { title: 1 };

	try {
		const products = await Product.find(filter).populate('category').sort(sortOption);

		res.send({ error: null, data: products.map(mapProduct) });
	} catch {
		res.status(500).send({ error: 'Не удалось получить товары' });
	}
});

router.post('/', authenticated, hasRole([ROLES.ADMIN]), async (req, res) => {
	try {
		const { error, payload } = await readProductPayload(req.body);

		if (error) {
			res.status(400).send({ error });
			return;
		}

		const product = await Product.create(payload);
		await product.populate('category');

		res.send({ error: null, data: mapProduct(product) });
	} catch {
		res.status(500).send({ error: 'Не удалось создать товар' });
	}
});

router.patch('/:id', authenticated, hasRole([ROLES.ADMIN]), async (req, res) => {
	const { id } = req.params;

	if (!/^[a-fA-F0-9]{24}$/.test(id)) {
		res.status(400).send({ error: 'Некорректный идентификатор товара' });
		return;
	}

	try {
		const { error, payload } = await readProductPayload(req.body, { partial: true });

		if (error) {
			res.status(400).send({ error });
			return;
		}

		const product = await Product.findByIdAndUpdate(id, payload, {
			returnDocument: 'after',
			runValidators: true,
		}).populate('category');

		if (!product) {
			res.status(404).send({ error: 'Товар не найден' });
			return;
		}

		res.send({ error: null, data: mapProduct(product) });
	} catch {
		res.status(500).send({ error: 'Не удалось обновить товар' });
	}
});

router.delete('/:id', authenticated, hasRole([ROLES.ADMIN]), async (req, res) => {
	const { id } = req.params;

	if (!/^[a-fA-F0-9]{24}$/.test(id)) {
		res.status(400).send({ error: 'Некорректный идентификатор товара' });
		return;
	}

	try {
		const product = await Product.findByIdAndDelete(id);

		if (!product) {
			res.status(404).send({ error: 'Товар не найден' });
			return;
		}

		res.send({ error: null });
	} catch {
		res.status(500).send({ error: 'Не удалось удалить товар' });
	}
});

router.get('/:id', async (req, res) => {
	const { id } = req.params;

	if (!/^[a-fA-F0-9]{24}$/.test(id)) {
		res.status(400).send({ error: 'Некорректный идентификатор товара' });
		return;
	}

	try {
		const product = await Product.findById(id).populate('category');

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
