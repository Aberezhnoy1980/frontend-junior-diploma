const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const mapUser = require('../helpers/mapUser');
const { generate } = require('../helpers/token');
const { getCookieOptions } = require('../helpers/cookie');
const { isPasswordLengthValid, getPasswordByteLength } = require('../helpers/password');
const authenticated = require('../middlewares/authenticated');
const roles = require('../constants/roles');

const router = express.Router();

function setTokenCookie(res, token) {
	res.cookie('token', token, getCookieOptions());
}

function readCredentials(body) {
	const login = typeof body.login === 'string' ? body.login.trim() : '';
	const password = typeof body.password === 'string' ? body.password : '';

	return { login, password };
}

router.post('/register', async (req, res) => {
	const { login, password } = readCredentials(req.body);

	if (!login || !isPasswordLengthValid(password)) {
		res.status(400).send({
			error: 'Укажите логин и пароль от 6 символов и не длиннее 72 байт',
		});
		return;
	}

	try {
		const passwordHash = await bcrypt.hash(password, 10);
		const user = await User.create({
			login,
			password: passwordHash,
			role: roles.USER,
		});
		const token = generate({ id: user.id });

		setTokenCookie(res, token);
		res.send({ error: null, data: mapUser(user) });
	} catch (error) {
		if (error.code === 11000) {
			res.status(400).send({ error: 'Такой логин уже есть' });
			return;
		}

		res.status(500).send({ error: 'Не удалось зарегистрироваться' });
	}
});

router.post('/login', async (req, res) => {
	const { login, password } = readCredentials(req.body);

	if (!login || !password) {
		res.status(400).send({ error: 'Укажите логин и пароль' });
		return;
	}

	if (getPasswordByteLength(password) > 72) {
		res.status(400).send({ error: 'Пароль не должен быть длиннее 72 байт' });
		return;
	}

	try {
		const user = await User.findOne({ login });

		if (!user || !(await bcrypt.compare(password, user.password))) {
			res.status(401).send({ error: 'Неверный логин или пароль' });
			return;
		}

		const token = generate({ id: user.id });

		setTokenCookie(res, token);
		res.send({ error: null, data: mapUser(user) });
	} catch {
		res.status(500).send({ error: 'Не удалось войти' });
	}
});

router.post('/logout', (req, res) => {
	res.clearCookie('token', getCookieOptions());
	res.send({ error: null });
});

router.get('/me', authenticated, (req, res) => {
	res.send({ error: null, data: mapUser(req.user) });
});

module.exports = router;
