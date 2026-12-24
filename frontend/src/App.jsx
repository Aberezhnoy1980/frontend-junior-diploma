import { useEffect, useState } from 'react';
import { Link, Route, Routes, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Catalog } from './pages/catalog/catalog.jsx';
import { Product } from './pages/product/product.jsx';
import { NotFound } from './pages/not-found/not-found.jsx';
import { Login } from './pages/login/login.jsx';
import { Register } from './pages/register/register.jsx';
import { Cart } from './pages/cart/cart.jsx';
import { Admin } from './pages/admin/admin.jsx';
import { PrivateRoute } from './components/private-route/private-route.jsx';
import { loadSession, logout } from './actions/session.js';
import { useCart } from './context/use-cart.js';
import { ADMIN } from './constants/roles.js';

const ProductRoute = () => {
	const { id } = useParams();

	return <Product key={id} />;
};

export const App = () => {
	const dispatch = useDispatch();
	const user = useSelector((state) => state.current);
	const sessionError = useSelector((state) => state.error);
	const isSessionLoading = useSelector((state) => state.isLoading);
	const { clearCart } = useCart();
	const [isLoggingOut, setIsLoggingOut] = useState(false);

	useEffect(() => {
		dispatch(loadSession());
	}, [dispatch]);

	const onLogout = async () => {
		if (isLoggingOut) {
			return;
		}

		setIsLoggingOut(true);

		const isLoggedOut = await dispatch(logout());

		if (isLoggedOut) {
			clearCart();
		}

		setIsLoggingOut(false);
	};

	return (
		<div className="app">
			<header className="header">
				<h1>
					<Link to="/">Витрина</Link>
				</h1>
				<nav className="nav">
					{sessionError && <span>{sessionError}</span>}
					{sessionError && !user && (
						<button type="button" onClick={() => dispatch(loadSession())}>
							Повторить
						</button>
					)}
					{!isSessionLoading &&
						(user ? (
							<>
								<Link to="/cart">Корзина</Link>
								{user.roleId === ADMIN && <Link to="/admin">Админка</Link>}
								<span>{user.login}</span>
								<button type="button" onClick={onLogout} disabled={isLoggingOut}>
									{isLoggingOut ? 'Выходим…' : 'Выйти'}
								</button>
							</>
						) : (
							<>
								<Link to="/login">Вход</Link>
								<Link to="/register">Регистрация</Link>
							</>
						))}
				</nav>
			</header>
			<main>
				<Routes>
					<Route path="/" element={<Catalog />} />
					<Route path="/products/:id" element={<ProductRoute />} />
					<Route
						path="/cart"
						element={
							<PrivateRoute>
								<Cart />
							</PrivateRoute>
						}
					/>
					<Route
						path="/admin"
						element={
							<PrivateRoute roleId={ADMIN}>
								<Admin />
							</PrivateRoute>
						}
					/>
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />
					<Route path="*" element={<NotFound />} />
				</Routes>
			</main>
		</div>
	);
};
