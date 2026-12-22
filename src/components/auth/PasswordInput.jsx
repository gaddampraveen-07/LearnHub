import React, { useState } from 'react';
import { Eye, EyeOff, Check } from 'lucide-react';
import { getPasswordStrength } from '../../utils/auth';

export const PasswordInput = ({
  id,
  name,
  value,
  onChange,
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  showStrength = false,
  error = '',
  disabled = false,
}) => {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? getPasswordStrength(value) : null;

  const strengthBarColors = [
    'bg-slate-200',
    'bg-rose-500',
    'bg-amber-500',
    'bg-indigo-500',
    'bg-emerald-500',
  ];

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={`w-full pr-11 pl-3.5 py-2.5 rounded-xl bg-white border text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
            error
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
          } disabled:bg-slate-50 disabled:text-slate-400`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {showStrength && value.length > 0 && strength && (
        <div className="mt-2.5 space-y-2">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  strength.score >= level
                    ? strengthBarColors[strength.score]
                    : 'bg-slate-200'
                }`}
              />
            ))}
            <span className="text-[11px] font-medium text-slate-500 ml-1.5 w-14 text-right">
              {strength.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
            {[
              { key: 'length', label: '8+ characters' },
              { key: 'uppercase', label: 'Uppercase letter' },
              { key: 'number', label: 'Number' },
              { key: 'special', label: 'Symbol (!@#$...)' },
            ].map((rule) => {
              const met = strength.checks[rule.key];
              return (
                <div
                  key={rule.key}
                  className={`flex items-center gap-1.5 ${
                    met ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  <Check className={`w-3 h-3 ${met ? 'opacity-100' : 'opacity-30'}`} />
                  <span>{rule.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
