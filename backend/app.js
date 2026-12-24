const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const productsRouter = require('./routes/products');
const categoriesRouter = require('./routes/categories');
const authRouter = require('./routes/auth');

const port = process.env.PORT || 3001;
const app = express();
const frontendDist = path.join(__dirname, '../frontend/dist');

if (!process.env.JWT_SECRET) {
	console.error('JWT_SECRET is required');
	process.exit(1);
}

app.use(express.json());
app.use(cookieParser());
app.use('/api/products', productsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api', authRouter);

app.use('/api', (req, res) => {
	res.status(404).send({ error: 'Метод API не найден' });
});

app.use(express.static(frontendDist));

app.get('*', (req, res) => {
	res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
		if (error) {
			res.status(404).send('Страница не найдена');
		}
	});
});

mongoose
	.connect(process.env.DB_CONNECTION_STRING)
	.then(() => {
		app.listen(port, () => {
			console.log(`Server started on port ${port}`);
		});
	})
	.catch((error) => {
		console.error(error);
		process.exit(1);
	});
