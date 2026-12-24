export async function request(url, method = 'GET', data) {
	let response;

	try {
		response = await fetch(url, {
			method,
			credentials: 'include',
			headers: data ? { 'Content-Type': 'application/json' } : undefined,
			body: data ? JSON.stringify(data) : undefined,
		});
	} catch {
		const error = new Error('Не удалось связаться с сервером');
		error.status = 0;
		throw error;
	}

	const body = await response.json();

	if (!response.ok) {
		const error = new Error(body.error || 'Ошибка запроса');
		error.status = response.status;
		throw error;
	}

	return body;
}
