import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader } from '../../components/loader/loader.jsx';

const PRODUCT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

export const Product = () => {
	const { id } = useParams();
	const isValidId = PRODUCT_ID_PATTERN.test(id);
	const [product, setProduct] = useState(null);
	const [isLoading, setIsLoading] = useState(isValidId);
	const [error, setError] = useState(isValidId ? '' : 'Некорректный идентификатор товара');

	useEffect(() => {
		if (!isValidId) {
			return;
		}

		fetch(`/api/products/${id}`)
			.then(async (response) => {
				const body = await response.json();

				if (response.status === 404 || response.status === 400) {
					throw new Error(body.error || 'Товар не найден');
				}

				if (!response.ok) {
					throw new Error('Не удалось загрузить товар');
				}

				return body;
			})
			.then(({ data }) => {
				setProduct(data);
			})
			.catch((requestError) => {
				setError(requestError.message);
			})
			.finally(() => {
				setIsLoading(false);
			});
	}, [id, isValidId]);

	if (isLoading) {
		return <Loader />;
	}

	if (error) {
		return (
			<div className="message">
				<p>{error}</p>
				<Link to="/">Вернуться в каталог</Link>
			</div>
		);
	}

	return (
		<section className="product">
			<img src={product.imageUrl} alt={product.title} />
			<div>
				<h2>{product.title}</h2>
				<p>Цена: {product.price} ₽</p>
				<p>В наличии: {product.quantity}</p>
				{product.category && <p>Категория: {product.category.name}</p>}
				<Link to="/">Вернуться в каталог</Link>
			</div>
		</section>
	);
};
