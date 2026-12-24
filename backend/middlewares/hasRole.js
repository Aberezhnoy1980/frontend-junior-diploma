module.exports = function (roles) {
	return (req, res, next) => {
		if (!roles.includes(req.user.role)) {
			res.status(403).send({ error: 'Недостаточно прав' });
			return;
		}

		next();
	};
};
