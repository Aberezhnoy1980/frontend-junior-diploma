import { Link } from 'react-router-dom';

export const NotFound = () => {
	return (
		<div className="message">
			<p>Такая страница не существует</p>
			<Link to="/">Вернуться в каталог</Link>
		</div>
	);
};
