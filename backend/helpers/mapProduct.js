module.exports = function (product) {
	const category = product.category && product.category.name
		? { id: product.category.id, name: product.category.name }
		: null;

	return {
		id: product.id,
		title: product.title,
		imageUrl: product.image,
		price: product.price,
		quantity: product.quantity,
		category,
	};
};
