import { Catalog } from './pages/catalog/catalog.jsx';

export const App = () => {
	return (
		<div className="app">
			<header className="header">
				<h1>Витрина</h1>
			</header>
			<main>
				<Catalog />
			</main>
		</div>
	);
};
