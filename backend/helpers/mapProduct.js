module.exports = function (product) {
	return {
		id: product.id,
		title: product.title,
		imageUrl: product.image,
		price: product.price,
		quantity: product.quantity,
	};
};
