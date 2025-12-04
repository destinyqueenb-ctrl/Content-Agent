
import React, { useState, useRef, useEffect } from 'react';
import { XIcon } from './icons/XIcon';

interface MultiSelectDropdownProps {
  options: string[];
  selectedOptions: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

export const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({ options, selectedOptions, onChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleOption = (option: string) => {
    if (selectedOptions.includes(option)) {
      onChange(selectedOptions.filter(o => o !== option));
    } else {
      onChange([...selectedOptions, option]);
    }
  };

  const handleRemoveOption = (option: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selectedOptions.filter(o => o !== option));
  };
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Deselect options that are no longer available (e.g., SEO elements when keywords are removed)
    const availableOptionsSet = new Set(options);
    const filteredSelected = selectedOptions.filter(opt => availableOptionsSet.has(opt));
    if (filteredSelected.length !== selectedOptions.length) {
      onChange(filteredSelected);
    }
  }, [options, selectedOptions, onChange]);

  return (
    <div className="relative mt-2" ref={dropdownRef}>
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`flex flex-wrap items-center gap-2 w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-base placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
      >
        {selectedOptions.length === 0 && <span className="text-gray-500 px-1">Select formats...</span>}
        {selectedOptions.map(option => (
          <span key={option} className="flex items-center gap-1 bg-purple-600/50 text-purple-200 text-sm font-medium px-2 py-1 rounded">
            {option}
            <button onClick={(e) => handleRemoveOption(option, e)} className="hover:text-white">
              <XIcon className="w-4 h-4" />
            </button>
          </span>
        ))}
         <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            <svg className={`h-5 w-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg">
          <ul className="max-h-60 overflow-auto p-2">
            {options.map(option => (
              <li
                key={option}
                onClick={() => toggleOption(option)}
                className="flex items-center p-2 rounded-md hover:bg-gray-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedOptions.includes(option)}
                  readOnly
                  className="h-4 w-4 rounded bg-gray-700 border-gray-600 text-purple-600 focus:ring-purple-500"
                />
                <span className="ml-3 text-gray-300">{option}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
