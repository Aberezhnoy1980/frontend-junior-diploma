const express = require('express');
const Category = require('../models/Category');
const mapCategory = require('../helpers/mapCategory');

const router = express.Router();

router.get('/', async (req, res) => {
	try {
		const categories = await Category.find().sort({ name: 1 });

		res.send({ error: null, data: categories.map(mapCategory) });
	} catch {
		res.status(500).send({ error: 'Не удалось получить категории' });
	}
});

module.exports = router;
