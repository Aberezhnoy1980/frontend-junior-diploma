import { Link, Route, Routes, useParams } from 'react-router-dom';
import { Catalog } from './pages/catalog/catalog.jsx';
import { Product } from './pages/product/product.jsx';
import { NotFound } from './pages/not-found/not-found.jsx';

const ProductRoute = () => {
	const { id } = useParams();

	return <Product key={id} />;
};

export const App = () => {
	return (
		<div className="app">
			<header className="header">
				<h1>
					<Link to="/">Витрина</Link>
				</h1>
			</header>
			<main>
				<Routes>
					<Route path="/" element={<Catalog />} />
					<Route path="/products/:id" element={<ProductRoute />} />
					<Route path="*" element={<NotFound />} />
				</Routes>
			</main>
		</div>
	);
};
