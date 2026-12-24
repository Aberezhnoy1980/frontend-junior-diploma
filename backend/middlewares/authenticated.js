const User = require('../models/User');
const { verify } = require('../helpers/token');

module.exports = async function (req, res, next) {
	let tokenData;

	try {
		tokenData = verify(req.cookies.token);
	} catch {
		res.status(401).send({ error: 'Требуется вход' });
		return;
	}

	try {
		const user = await User.findById(tokenData.id);

		if (!user) {
			res.status(401).send({ error: 'Пользователь не найден' });
			return;
		}

		req.user = user;
		next();
	} catch {
		res.status(503).send({ error: 'Не удалось проверить сессию' });
	}
};
