import { useMemo, useState } from 'react';
import { CartContext } from './cart-context.js';

export const CartProvider = ({ children }) => {
	const [items, setItems] = useState([]);

	const addItem = (product) => {
		setItems((currentItems) => {
			const existingItem = currentItems.find((item) => item.productId === product.id);

			if (!existingItem) {
				if (product.quantity < 1) {
					return currentItems;
				}

				return [
					...currentItems,
					{
						productId: product.id,
						title: product.title,
						imageUrl: product.imageUrl,
						price: product.price,
						count: 1,
						stock: product.quantity,
					},
				];
			}

			return currentItems.map((item) =>
				item.productId === product.id
					? { ...item, count: Math.min(item.count + 1, item.stock) }
					: item,
			);
		});
	};

	const setCount = (productId, count) => {
		setItems((currentItems) =>
			currentItems.map((item) => {
				if (item.productId !== productId) {
					return item;
				}

				const nextCount = Math.min(Math.max(count, 1), item.stock);

				return { ...item, count: nextCount };
			}),
		);
	};

	const removeItem = (productId) => {
		setItems((currentItems) => currentItems.filter((item) => item.productId !== productId));
	};

	const clearCart = () => {
		setItems([]);
	};

	const total = items.reduce((sum, item) => sum + item.price * item.count, 0);

	const value = useMemo(
		() => ({ items, addItem, setCount, removeItem, clearCart, total }),
		[items, total],
	);

	return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
