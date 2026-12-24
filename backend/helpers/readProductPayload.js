const Category = require('../models/Category');

function isHttpUrl(value) {
	try {
		const url = new URL(value);

		return url.protocol === 'http:' || url.protocol === 'https:';
	} catch {
		return false;
	}
}

function readInteger(value) {
	if (typeof value === 'number') {
		return Number.isInteger(value) ? value : null;
	}

	if (typeof value === 'string' && value.trim() !== '') {
		const number = Number(value);

		return Number.isInteger(number) ? number : null;
	}

	return null;
}

async function readProductPayload(body = {}, { partial } = { partial: false }) {
	const payload = {};

	if (!partial || body.title !== undefined) {
		const title = typeof body.title === 'string' ? body.title.trim() : '';

		if (!title) {
			return { error: 'Укажите название товара' };
		}

		payload.title = title;
	}

	if (!partial || body.imageUrl !== undefined) {
		const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';

		if (!isHttpUrl(imageUrl)) {
			return { error: 'Укажите корректный URL фото' };
		}

		payload.image = imageUrl;
	}

	if (!partial || body.price !== undefined) {
		const price = readInteger(body.price);

		if (price === null || price < 0) {
			return { error: 'Цена должна быть целым числом не меньше 0' };
		}

		payload.price = price;
	}

	if (!partial || body.quantity !== undefined) {
		const quantity = readInteger(body.quantity);

		if (quantity === null || quantity < 0) {
			return { error: 'Количество должно быть целым числом не меньше 0' };
		}

		payload.quantity = quantity;
	}

	if (!partial || body.categoryId !== undefined) {
		const categoryId = typeof body.categoryId === 'string' ? body.categoryId : '';

		if (!/^[a-fA-F0-9]{24}$/.test(categoryId)) {
			return { error: 'Некорректный идентификатор категории' };
		}

		const category = await Category.findById(categoryId);

		if (!category) {
			return { error: 'Категория не найдена' };
		}

		payload.category = categoryId;
	}

	if (partial && Object.keys(payload).length === 0) {
		return { error: 'Нет данных для обновления' };
	}

	return { payload };
}

module.exports = readProductPayload;
