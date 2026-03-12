export default function Checkbox({ label, className = "", id, ...props }) {
  const checkboxId = id || props.name;

  return (
    <label
      htmlFor={checkboxId}
      className={`inline-flex items-center gap-2 cursor-pointer select-none ${className}`}
    >
      <input
        type="checkbox"
        id={checkboxId}
        className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
        {...props}
      />
      {label && <span className="text-sm text-gray-700">{label}</span>}
    </label>
  );
}
