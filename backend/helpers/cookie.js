function getCookieOptions() {
	return {
		httpOnly: true,
		sameSite: 'lax',
		secure: process.env.COOKIE_SECURE === 'true',
	};
}

module.exports = {
	getCookieOptions,
};
