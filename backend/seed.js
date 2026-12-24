const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Product = require('./models/Product');
const Category = require('./models/Category');
const User = require('./models/User');
const roles = require('./constants/roles');
const { isPasswordLengthValid } = require('./helpers/password');

const categories = ['Периферия', 'Бытовая', 'Аксессуары'];

const products = [
	{
		title: 'Монитор',
		image: 'https://placehold.co/320x240?text=Monitor',
		price: 12000,
		quantity: 8,
		category: 'Периферия',
	},
	{
		title: 'Холодильник',
		image: 'https://placehold.co/320x240?text=Fridge',
		price: 13000,
		quantity: 3,
		category: 'Бытовая',
	},
	{
		title: 'Мышь',
		image: 'https://placehold.co/320x240?text=Mouse',
		price: 1500,
		quantity: 20,
		category: 'Периферия',
	},
	{
		title: 'Клавиатура',
		image: 'https://placehold.co/320x240?text=Keyboard',
		price: 3500,
		quantity: 12,
		category: 'Периферия',
	},
	{
		title: 'Наушники',
		image: 'https://placehold.co/320x240?text=Headphones',
		price: 4500,
		quantity: 6,
		category: 'Аксессуары',
	},
];

async function seed() {
	await mongoose.connect(process.env.DB_CONNECTION_STRING);

	const categoryIds = {};

	for (const name of categories) {
		await Category.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
		const category = await Category.findOne({ name });
		categoryIds[name] = category.id;
	}

	for (const product of products) {
		const existingProduct = await Product.findOne({ title: product.title });

		if (!existingProduct) {
			await Product.create({
				title: product.title,
				image: product.image,
				price: product.price,
				quantity: product.quantity,
				category: categoryIds[product.category],
			});
			continue;
		}

		if (!existingProduct.category) {
			existingProduct.category = categoryIds[product.category];
			await existingProduct.save();
		}
	}

	const adminLogin = process.env.ADMIN_LOGIN;
	const adminPassword = process.env.ADMIN_PASSWORD;

	if (adminLogin && adminPassword) {
		if (!isPasswordLengthValid(adminPassword)) {
			throw new Error('ADMIN_PASSWORD must be 6-72 bytes');
		}

		const existingAdmin = await User.findOne({ login: adminLogin });

		if (!existingAdmin) {
			await User.create({
				login: adminLogin,
				password: await bcrypt.hash(adminPassword, 10),
				role: roles.ADMIN,
			});
		}
	}

	await mongoose.disconnect();
}

seed().catch((error) => {
	console.error(error);
	process.exit(1);
});
