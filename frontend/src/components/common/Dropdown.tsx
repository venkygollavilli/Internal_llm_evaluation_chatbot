type Option = {
  label: string;
  value: string | number;
};

type DropdownProps = {
  options: Option[];
  value: string | number;
  onChange: (value: string | number) => void;
};

const Dropdown = ({ options, value, onChange }: DropdownProps) => {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
};

export default Dropdown;
