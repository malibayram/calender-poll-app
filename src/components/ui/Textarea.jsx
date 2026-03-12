import { forwardRef } from "react";

const Textarea = forwardRef(function Textarea(
  { label, error, className = "", id, ...props },
  ref,
) {
  const textareaId = id || props.name;

  return (
    <div className="space-y-1">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={3}
        className={`
          block w-full rounded-lg border px-3 py-2 text-sm
          transition-colors duration-150
          placeholder:text-gray-400
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
          ${error ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-gray-300"}
          ${className}
        `}
        {...props}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
});

export default Textarea;
