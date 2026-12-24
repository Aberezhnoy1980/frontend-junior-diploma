import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Loader } from '../loader/loader.jsx';

export const PrivateRoute = ({ children, roleId }) => {
	const user = useSelector((state) => state.current);
	const isSessionLoading = useSelector((state) => state.isLoading);
	const sessionError = useSelector((state) => state.error);

	if (isSessionLoading) {
		return <Loader />;
	}

	if (sessionError && !user) {
		return <div className="message">{sessionError}</div>;
	}

	if (!user) {
		return <Navigate to="/login" replace />;
	}

	if (roleId !== undefined && user.roleId !== roleId) {
		return <div className="message">Недостаточно прав</div>;
	}

	return children;
};
