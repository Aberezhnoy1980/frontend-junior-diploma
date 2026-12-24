import { useContext } from 'react';
import { CartContext } from './cart-context.js';

export const useCart = () => {
	return useContext(CartContext);
};
