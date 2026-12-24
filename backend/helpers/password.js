const MAX_PASSWORD_BYTES = 72;

function getPasswordByteLength(password) {
	return Buffer.byteLength(password, 'utf8');
}

function isPasswordLengthValid(password) {
	return password.length >= 6 && getPasswordByteLength(password) <= MAX_PASSWORD_BYTES;
}

module.exports = {
	MAX_PASSWORD_BYTES,
	getPasswordByteLength,
	isPasswordLengthValid,
};
