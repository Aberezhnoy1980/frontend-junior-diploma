import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader } from '../../components/loader/loader.jsx';

export const Catalog = () => {
	const [products, setProducts] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		fetch('/api/products')
			.then((response) => {
				if (!response.ok) {
					throw new Error('Не удалось загрузить товары');
				}

				return response.json();
			})
			.then(({ data }) => {
				setProducts(data);
			})
			.catch(() => {
				setError('Не удалось загрузить товары');
			})
			.finally(() => {
				setIsLoading(false);
			});
	}, []);

	if (isLoading) {
		return <Loader />;
	}

	if (error) {
		return <div className="message">{error}</div>;
	}

	if (products.length === 0) {
		return <div className="message">Товары не найдены</div>;
	}

	return (
		<section className="catalog">
			<h2>Каталог</h2>
			<div className="product-list">
				{products.map(({ id, title, imageUrl, price }) => (
					<article className="product-card" key={id}>
						<img src={imageUrl} alt={title} />
						<h2>{title}</h2>
						<p>{price} ₽</p>
						<Link to={`/products/${id}`}>Открыть</Link>
					</article>
				))}
			</div>
		</section>
	);
};
