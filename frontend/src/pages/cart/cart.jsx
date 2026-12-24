import { Link } from 'react-router-dom';
import { useCart } from '../../context/use-cart.js';

export const Cart = () => {
	const { items, setCount, removeItem, total } = useCart();

	if (items.length === 0) {
		return (
			<div className="message">
				<p>Корзина пуста</p>
				<Link to="/">Вернуться в каталог</Link>
			</div>
		);
	}

	return (
		<section className="cart">
			<h2>Корзина</h2>
			<div className="cart-layout">
				<div className="cart-list">
					{items.map((item) => (
						<article className="cart-item" key={item.productId}>
							<img src={item.imageUrl} alt={item.title} />
							<div>
								<p>{item.productId}</p>
								<h3>{item.title}</h3>
								<div className="cart-count">
									<button
										type="button"
										onClick={() => setCount(item.productId, item.count - 1)}
									>
										-
									</button>
									<span>{item.count}</span>
									<button
										type="button"
										onClick={() => setCount(item.productId, item.count + 1)}
									>
										+
									</button>
								</div>
								<p>{item.price * item.count} ₽</p>
							</div>
							<button type="button" onClick={() => removeItem(item.productId)}>
								Удалить
							</button>
						</article>
					))}
				</div>
				<aside className="cart-total">
					<p>Итого</p>
					<p>{total} ₽</p>
				</aside>
			</div>
		</section>
	);
};
