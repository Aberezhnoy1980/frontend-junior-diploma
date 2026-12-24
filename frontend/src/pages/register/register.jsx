import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../actions/session.js';
import { Input } from '../../components/input/input.jsx';
import { Loader } from '../../components/loader/loader.jsx';

export const Register = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const user = useSelector((state) => state.current);
	const isSessionLoading = useSelector((state) => state.isLoading);
	const [form, setForm] = useState({ login: '', password: '', passcheck: '' });
	const [error, setError] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);

	if (isSessionLoading) {
		return <Loader />;
	}

	if (user) {
		return <Navigate to="/" />;
	}

	const onChange = ({ target }) => {
		setForm({ ...form, [target.name]: target.value });
	};

	const onSubmit = async (event) => {
		event.preventDefault();

		if (isSubmitting) {
			return;
		}

		if (form.password !== form.passcheck) {
			setError('Пароли не совпадают');
			return;
		}

		setIsSubmitting(true);
		setError('');

		try {
			await dispatch(register({ login: form.login, password: form.password }));
			navigate('/');
		} catch (requestError) {
			setError(requestError.message);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<section className="auth">
			<h2>Регистрация</h2>
			<form onSubmit={onSubmit}>
				<Input
					name="login"
					placeholder="Логин"
					value={form.login}
					onChange={onChange}
					disabled={isSubmitting}
				/>
				<Input
					name="password"
					type="password"
					placeholder="Пароль"
					value={form.password}
					onChange={onChange}
					disabled={isSubmitting}
				/>
				<Input
					name="passcheck"
					type="password"
					placeholder="Повтор пароля"
					value={form.passcheck}
					onChange={onChange}
					disabled={isSubmitting}
				/>
				<button type="submit" disabled={isSubmitting}>
					{isSubmitting ? 'Регистрируем…' : 'Зарегистрироваться'}
				</button>
			</form>
			{error && <p className="form-error">{error}</p>}
			<Link to="/login">Вход</Link>
		</section>
	);
};
