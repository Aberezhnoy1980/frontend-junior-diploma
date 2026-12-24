const initialState = {
	current: null,
	isLoading: true,
	error: '',
};

export const userReducer = (state = initialState, action) => {
	switch (action.type) {
		case 'LOAD_SESSION_START':
			return { ...state, isLoading: true, error: '' };
		case 'SET_USER':
			return { current: action.payload, isLoading: false, error: '' };
		case 'LOAD_SESSION_ERROR':
			return { current: null, isLoading: false, error: action.payload };
		case 'LOGOUT_ERROR':
			return { ...state, error: action.payload };
		default:
			return state;
	}
};
