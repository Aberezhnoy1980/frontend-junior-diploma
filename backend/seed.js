const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Product = require('./models/Product');
const User = require('./models/User');
const roles = require('./constants/roles');
const { isPasswordLengthValid } = require('./helpers/password');

const products = [
	{
		title: 'Монитор',
		image: 'https://placehold.co/320x240?text=Monitor',
		price: 12000,
		quantity: 8,
	},
	{
		title: 'Холодильник',
		image: 'https://placehold.co/320x240?text=Fridge',
		price: 13000,
		quantity: 3,
	},
	{
		title: 'Мышь',
		image: 'https://placehold.co/320x240?text=Mouse',
		price: 1500,
		quantity: 20,
	},
	{
		title: 'Клавиатура',
		image: 'https://placehold.co/320x240?text=Keyboard',
		price: 3500,
		quantity: 12,
	},
	{
		title: 'Наушники',
		image: 'https://placehold.co/320x240?text=Headphones',
		price: 4500,
		quantity: 6,
	},
];

async function seed() {
	await mongoose.connect(process.env.DB_CONNECTION_STRING);

	for (const product of products) {
		await Product.updateOne(
			{ title: product.title },
			{ $setOnInsert: product },
			{ upsert: true, runValidators: true },
		);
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
