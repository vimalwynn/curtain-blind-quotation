
import React from 'react';

const InputWrapper: React.FC<{label: string; children: React.ReactNode; error?: string}> = ({ label, children, error }) => (
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
    {children}
    {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
  </div>
);

export const NumberInput: React.FC<{
  label: string, 
  value: number | string, 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
  error?: string
}> = ({ label, value, onChange, error }) => (
  <InputWrapper label={label} error={error}>
    <input 
      type="number" 
      value={value} 
      onChange={onChange} 
      min="0" 
      className={`w-full p-2 bg-gray-900 border rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 ${error ? 'border-red-500 focus:border-red-500' : 'border-gray-600'}`} 
    />
  </InputWrapper>
);

export const SelectInput: React.FC<{label: string, value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, children: React.ReactNode}> = ({ label, value, onChange, children }) => (
  <InputWrapper label={label}>
    <select value={value} onChange={onChange} className="w-full p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 appearance-none bg-no-repeat bg-right pr-8" style={{backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundSize: '1.5em 1.5em' }}>
      {children}
    </select>
  </InputWrapper>
);

export const CheckboxInput: React.FC<{label: string, checked: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void}> = ({ label, checked, onChange }) => (
    <div className="flex items-center">
        <input type="checkbox" id={label} checked={checked} onChange={onChange} className="h-4 w-4 rounded border-gray-400 text-brand-secondary focus:ring-brand-secondary" />
        <label htmlFor={label} className="ml-2 block text-sm text-gray-300">{label}</label>
    </div>
);