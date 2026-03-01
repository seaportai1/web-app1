import { RULE_DEFINITIONS } from '../utils/westernElectricRules';

const RulesToggle = ({ enabledRules, onChange }) => {
  const toggle = (id) => {
    const next = enabledRules.includes(id)
      ? enabledRules.filter((r) => r !== id)
      : [...enabledRules, id].sort((a, b) => a - b);
    onChange(next);
  };

  return (
    <div>
      <p className="label">Western Electric Rules</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {RULE_DEFINITIONS.map((rule) => {
          const active = enabledRules.includes(rule.id);
          return (
            <label
              key={rule.id}
              className={`flex items-start gap-2 p-2 rounded border cursor-pointer text-sm transition-colors ${
                active
                  ? 'border-primary bg-blue-50 text-gray-800'
                  : 'border-gray-200 bg-white text-gray-500'
              }`}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => toggle(rule.id)}
                className="mt-0.5 accent-primary"
              />
              <span>
                <span className="font-semibold">{rule.label}:</span>{' '}
                {rule.description}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default RulesToggle;
