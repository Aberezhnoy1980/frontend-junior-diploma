import { useEffect, useState } from 'react';
import { request } from '../../api/request.js';
import { Input } from '../../components/input/input.jsx';
import { Loader } from '../../components/loader/loader.jsx';

const emptyForm = {
	title: '',
	imageUrl: '',
	price: '',
	quantity: '',
	categoryId: '',
};

export const Admin = () => {
	const [products, setProducts] = useState([]);
	const [categories, setCategories] = useState([]);
	const [form, setForm] = useState(emptyForm);
	const [editingId, setEditingId] = useState('');
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState('');
	const [formError, setFormError] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [deletingId, setDeletingId] = useState('');
	const [reloadKey, setReloadKey] = useState(0);
	const isBusy = isSubmitting || Boolean(deletingId);

	useEffect(() => {
		let cancelled = false;

		Promise.all([request('/api/products'), request('/api/categories')])
			.then(([productsResponse, categoriesResponse]) => {
				if (cancelled) {
					return;
				}

				setProducts(productsResponse.data);
				setCategories(categoriesResponse.data);
			})
			.catch((requestError) => {
				if (!cancelled) {
					setError(requestError.message);
				}
			})
			.finally(() => {
				if (!cancelled) {
					setIsLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [reloadKey]);

	const reload = ({ silent } = {}) => {
		if (!silent) {
			setIsLoading(true);
		}

		setError('');
		setReloadKey((value) => value + 1);
	};

	const onChange = ({ target }) => {
		setForm({ ...form, [target.name]: target.value });
	};

	const onEdit = (product) => {
		if (isBusy) {
			return;
		}

		setEditingId(product.id);
		setForm({
			title: product.title,
			imageUrl: product.imageUrl,
			price: String(product.price),
			quantity: String(product.quantity),
			categoryId: product.category ? product.category.id : '',
		});
		setFormError('');
	};

	const onReset = () => {
		setEditingId('');
		setForm(emptyForm);
		setFormError('');
	};

	const onSubmit = async (event) => {
		event.preventDefault();

		if (isBusy) {
			return;
		}

		setFormError('');
		setIsSubmitting(true);

		const payload = {
			title: form.title,
			imageUrl: form.imageUrl,
			price: form.price,
			quantity: form.quantity,
			categoryId: form.categoryId,
		};

		try {
			if (editingId) {
				await request(`/api/products/${editingId}`, 'PATCH', payload);
			} else {
				await request('/api/products', 'POST', payload);
			}

			onReset();
			reload({ silent: true });
		} catch (requestError) {
			setFormError(requestError.message);
		} finally {
			setIsSubmitting(false);
		}
	};

	const onDelete = async (productId) => {
		if (isBusy || !window.confirm('Удалить товар?')) {
			return;
		}

		setDeletingId(productId);
		setError('');

		try {
			await request(`/api/products/${productId}`, 'DELETE');
			if (editingId === productId) {
				setEditingId('');
				setForm(emptyForm);
				setFormError('');
			}
			reload({ silent: true });
		} catch (requestError) {
			setError(requestError.message);
		} finally {
			setDeletingId('');
		}
	};

	if (isLoading) {
		return <Loader />;
	}

	if (error && products.length === 0) {
		return (
			<div className="message">
				<p>{error}</p>
				<button type="button" onClick={() => reload()}>
					Повторить
				</button>
			</div>
		);
	}

	return (
		<section className="admin">
			<form className="admin-form" onSubmit={onSubmit}>
				<h2>{editingId ? 'Редактирование товара' : 'Новый товар'}</h2>
				<Input
					name="title"
					placeholder="Название"
					value={form.title}
					onChange={onChange}
					disabled={isBusy}
				/>
				<select
					name="categoryId"
					value={form.categoryId}
					onChange={onChange}
					disabled={isBusy}
				>
					<option value="">Категория</option>
					{categories.map(({ id, name }) => (
						<option key={id} value={id}>
							{name}
						</option>
					))}
				</select>
				<Input
					name="price"
					placeholder="Цена"
					value={form.price}
					onChange={onChange}
					disabled={isBusy}
				/>
				<Input
					name="quantity"
					placeholder="Количество"
					value={form.quantity}
					onChange={onChange}
					disabled={isBusy}
				/>
				<Input
					name="imageUrl"
					placeholder="URL фото"
					value={form.imageUrl}
					onChange={onChange}
					disabled={isBusy}
				/>
				<button type="submit" disabled={isBusy}>
					{isSubmitting ? 'Сохранение…' : editingId ? 'Сохранить' : 'Добавить'}
				</button>
				{editingId && (
					<button type="button" onClick={onReset} disabled={isBusy}>
						Отмена
					</button>
				)}
				{isSubmitting && <p>Сохранение…</p>}
				{formError && <p className="form-error">{formError}</p>}
			</form>
			<div className="admin-list">
				{deletingId && <p>Удаление…</p>}
				{error && <p className="form-error">{error}</p>}
				<table className="admin-table">
					<thead>
						<tr>
							<th>Название</th>
							<th>Категория</th>
							<th>Цена</th>
							<th>Кол-во</th>
							<th>Фото</th>
							<th>Действия</th>
						</tr>
					</thead>
					<tbody>
						{products.map((product) => (
							<tr key={product.id}>
								<td>{product.title}</td>
								<td>{product.category ? product.category.name : ''}</td>
								<td>{product.price}</td>
								<td>{product.quantity}</td>
								<td className="admin-url">{product.imageUrl}</td>
								<td>
									<button
										type="button"
										onClick={() => onEdit(product)}
										disabled={isBusy}
									>
										Изменить
									</button>
									<button
										type="button"
										onClick={() => onDelete(product.id)}
										disabled={isBusy}
									>
										{deletingId === product.id ? 'Удаление…' : 'Удалить'}
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
};
