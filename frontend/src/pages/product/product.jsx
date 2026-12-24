import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Loader } from '../../components/loader/loader.jsx';
import { useCart } from '../../context/use-cart.js';

const PRODUCT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

export const Product = () => {
	const { id } = useParams();
	const isValidId = PRODUCT_ID_PATTERN.test(id);
	const [product, setProduct] = useState(null);
	const [isLoading, setIsLoading] = useState(isValidId);
	const [error, setError] = useState(isValidId ? '' : 'Некорректный идентификатор товара');
	const user = useSelector((state) => state.current);
	const isSessionLoading = useSelector((state) => state.isLoading);
	const { addItem } = useCart();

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
				{!isSessionLoading &&
					(user ? (
						<button
							type="button"
							disabled={product.quantity < 1}
							onClick={() => addItem(product)}
						>
							В корзину
						</button>
					) : (
						<Link to="/login">Войдите, чтобы добавить в корзину</Link>
					))}
				<Link to="/">Вернуться в каталог</Link>
			</div>
		</section>
	);
};
