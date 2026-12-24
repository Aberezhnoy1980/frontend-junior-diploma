import { request } from '../api/request.js';

let sessionEpoch = 0;

export const loadSession = () => async (dispatch) => {
	const epoch = ++sessionEpoch;
	dispatch({ type: 'LOAD_SESSION_START' });

	try {
		const { data } = await request('/api/me');

		if (epoch !== sessionEpoch) {
			return;
		}

		dispatch({ type: 'SET_USER', payload: data });
	} catch (error) {
		if (epoch !== sessionEpoch) {
			return;
		}

		if (error.status === 401) {
			dispatch({ type: 'SET_USER', payload: null });
			return;
		}

		dispatch({
			type: 'LOAD_SESSION_ERROR',
			payload: error.message,
		});
	}
};

export const login = (credentials) => async (dispatch) => {
	const { data } = await request('/api/login', 'POST', credentials);
	sessionEpoch += 1;
	dispatch({ type: 'SET_USER', payload: data });
};

export const register = (credentials) => async (dispatch) => {
	const { data } = await request('/api/register', 'POST', credentials);
	sessionEpoch += 1;
	dispatch({ type: 'SET_USER', payload: data });
};

export const logout = () => async (dispatch) => {
	try {
		await request('/api/logout', 'POST');
		sessionEpoch += 1;
		dispatch({ type: 'SET_USER', payload: null });
		return true;
	} catch (error) {
		dispatch({
			type: 'LOGOUT_ERROR',
			payload: error.message,
		});
		return false;
	}
};
