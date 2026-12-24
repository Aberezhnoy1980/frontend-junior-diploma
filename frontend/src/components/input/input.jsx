export const Input = ({
	type = 'text',
	name,
	placeholder,
	value,
	onChange,
	disabled,
}) => {
	return (
		<input
			type={type}
			name={name}
			placeholder={placeholder}
			value={value}
			onChange={onChange}
			disabled={disabled}
		/>
	);
};
