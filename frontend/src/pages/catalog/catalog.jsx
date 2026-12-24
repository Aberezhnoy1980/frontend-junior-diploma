import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader } from '../../components/loader/loader.jsx';

export const Catalog = () => {
	const [products, setProducts] = useState([]);
	const [categories, setCategories] = useState([]);
	const [searchInput, setSearchInput] = useState('');
	const [search, setSearch] = useState('');
	const [category, setCategory] = useState('');
	const [sort, setSort] = useState('');
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState('');
	const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
	const [categoriesError, setCategoriesError] = useState('');
	const requestIdRef = useRef(0);

	useEffect(() => {
		fetch('/api/categories')
			.then((response) => {
				if (!response.ok) {
					throw new Error('Не удалось загрузить категории');
				}

				return response.json();
			})
			.then(({ data }) => {
				setCategories(data);
			})
			.catch(() => {
				setCategories([]);
				setCategoriesError('Не удалось загрузить категории');
			})
			.finally(() => {
				setIsCategoriesLoading(false);
			});
	}, []);

	useEffect(() => {
		const requestId = ++requestIdRef.current;
		const params = new URLSearchParams();

		if (search) {
			params.set('search', search);
		}

		if (category) {
			params.set('category', category);
		}

		if (sort) {
			params.set('sort', sort);
		}

		const query = params.toString();

		fetch(`/api/products${query ? `?${query}` : ''}`)
			.then((response) => {
				if (!response.ok) {
					throw new Error('Не удалось загрузить товары');
				}

				return response.json();
			})
			.then(({ data }) => {
				if (requestId !== requestIdRef.current) {
					return;
				}

				setProducts(data);
			})
			.catch(() => {
				if (requestId !== requestIdRef.current) {
					return;
				}

				setError('Не удалось загрузить товары');
			})
			.finally(() => {
				if (requestId !== requestIdRef.current) {
					return;
				}

				setIsLoading(false);
			});
	}, [search, category, sort]);

	const startLoading = () => {
		setIsLoading(true);
		setError('');
	};

	const onSearchSubmit = (event) => {
		event.preventDefault();
		const nextSearch = searchInput.trim();

		if (nextSearch === search) {
			return;
		}

		startLoading();
		setSearch(nextSearch);
	};

	const onCategoryClick = (id) => {
		if (id === category) {
			return;
		}

		startLoading();
		setCategory(id);
	};

	const onSortChange = ({ target }) => {
		if (target.value === sort) {
			return;
		}

		startLoading();
		setSort(target.value);
	};

	return (
		<section className="catalog">
			<h2>Каталог</h2>
			<form className="catalog-search" onSubmit={onSearchSubmit}>
				<input
					value={searchInput}
					onChange={({ target }) => setSearchInput(target.value)}
					placeholder="Поиск по названию"
					maxLength={50}
				/>
				<button type="submit">Найти</button>
			</form>
			<div className="catalog-toolbar">
				<div className="catalog-categories">
					<button
						type="button"
						className={category === '' ? 'is-active' : ''}
						onClick={() => onCategoryClick('')}
					>
						Все
					</button>
					{isCategoriesLoading && <span>Загрузка категорий...</span>}
					{categoriesError && <span className="form-error">{categoriesError}</span>}
					{categories.map(({ id, name }) => (
						<button
							type="button"
							key={id}
							className={category === id ? 'is-active' : ''}
							onClick={() => onCategoryClick(id)}
						>
							{name}
						</button>
					))}
				</div>
				<select value={sort} onChange={onSortChange}>
					<option value="">По названию</option>
					<option value="price_asc">Сначала дешёвые</option>
					<option value="price_desc">Сначала дорогие</option>
				</select>
			</div>
			{isLoading && <Loader />}
			{!isLoading && error && <div className="message">{error}</div>}
			{!isLoading && !error && products.length === 0 && (
				<div className="message">Товары не найдены</div>
			)}
			{!isLoading && !error && products.length > 0 && (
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
			)}
		</section>
	);
};
