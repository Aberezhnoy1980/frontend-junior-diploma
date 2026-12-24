const mongoose = require('mongoose');

function isHttpUrl(value) {
	try {
		const url = new URL(value);

		return url.protocol === 'http:' || url.protocol === 'https:';
	} catch {
		return false;
	}
}

const ProductSchema = mongoose.Schema(
	{
		title: {
			type: String,
			required: true,
		},
		image: {
			type: String,
			required: true,
			validate: {
				validator: isHttpUrl,
				message: 'Image should be a valid URL',
			},
		},
		price: {
			type: Number,
			required: true,
			min: 0,
			validate: {
				validator: Number.isInteger,
				message: 'Price should be an integer',
			},
		},
		quantity: {
			type: Number,
			required: true,
			min: 0,
			validate: {
				validator: Number.isInteger,
				message: 'Quantity should be an integer',
			},
		},
		category: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Category',
			required: true,
		},
	},
	{ timestamps: true },
);

module.exports = mongoose.model('Product', ProductSchema);
