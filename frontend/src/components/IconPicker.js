import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import * as FaIcons from 'react-icons/fa';
import * as BiIcons from 'react-icons/bi';
import * as MdIcons from 'react-icons/md';

const FEATURED_ICON_NAMES = [
  ['FaShoppingCart', 'Shopping'],
  ['FaUtensils', 'Food'],
  ['FaTaxi', 'Transport'],
  ['FaDumbbell', 'Fitness'],
  ['FaHeartbeat', 'Health'],
  ['FaHome', 'Home'],
  ['FaFilm', 'Entertainment'],
  ['FaBook', 'Education'],
  ['FaGift', 'Gifts'],
  ['FaMobileAlt', 'Mobile'],
  ['FaPlane', 'Travel'],
  ['FaPizzaSlice', 'Pizza'],
  ['FaGasPump', 'Fuel'],
  ['FaUsers', 'Friends'],
  ['FaHospital', 'Hospital'],
  ['FaBriefcase', 'Salary'],
  ['FaDollarSign', 'Money'],
  ['FaChartLine', 'Investment'],
  ['FaHandshake', 'Business'],
  ['BiCoinStack', 'Bonus'],
  ['FaGraduationCap', 'Scholarship'],
  ['MdCardGiftcard', 'Rewards'],
  ['FaTag', 'General'],
];

const iconSets = [
  { prefix: 'Fa', icons: FaIcons },
  { prefix: 'Bi', icons: BiIcons },
  { prefix: 'Md', icons: MdIcons },
];

const toLabel = (name) =>
  name
    .replace(/^(Fa|Bi|Md)/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\bAlt\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const getIconComponent = (name) => FaIcons[name] || BiIcons[name] || MdIcons[name] || FaIcons.FaTag;

const buildIconOptions = () => {
  const featured = FEATURED_ICON_NAMES.map(([name, label]) => ({
    name,
    label,
    icon: getIconComponent(name),
    featured: true,
  })).filter((option) => option.icon);

  const seen = new Set(featured.map((option) => option.name));
  const generated = iconSets.flatMap(({ prefix, icons }) =>
    Object.entries(icons)
      .filter(([name, Icon]) => name.startsWith(prefix) && typeof Icon === 'function' && !seen.has(name))
      .map(([name, icon]) => ({ name, label: toLabel(name), icon, featured: false }))
  );

  return [...featured, ...generated].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.label.localeCompare(b.label);
  });
};

const ICON_OPTIONS = buildIconOptions();

function IconPicker({ selected, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selectedOption = ICON_OPTIONS.find((opt) => opt.name === selected);
  const SelectedIcon = selectedOption?.icon || FaIcons.FaTag;

  const filteredOptions = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return ICON_OPTIONS.slice(0, 120);

    return ICON_OPTIONS.filter((option) => {
      const haystack = `${option.label} ${option.name}`.toLowerCase();
      return haystack.includes(term);
    }).slice(0, 160);
  }, [query]);

  const closePicker = () => {
    setIsOpen(false);
    setQuery('');
  };

  const modal = (
    <div className="fixed inset-0 z-[999] flex items-stretch justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4">
      <div className="flex h-[100svh] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl sm:h-[86svh] sm:rounded-3xl">
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-semibold text-slate-800">Choose Icon</h3>
              <p className="text-sm text-slate-500">Search and pick one for this category.</p>
            </div>
            <button
              type="button"
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              onClick={closePicker}
              aria-label="Close icon picker"
            >
              <FaIcons.FaTimes className="h-4 w-4" />
            </button>
          </div>

          <div className="relative mt-4">
            <FaIcons.FaSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icons, e.g. rent, food, car"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-base outline-none transition focus:border-emerald-400 focus:bg-white"
              autoFocus
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-8">
          {filteredOptions.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              No icons found. Try another word.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {filteredOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.name}
                    type="button"
                    className={`flex min-h-[88px] flex-col items-center justify-center rounded-2xl border p-2 transition ${
                      selected === option.name
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
                        : 'border-transparent bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                    onClick={() => {
                      onChange(option.name);
                      closePicker();
                    }}
                    title={option.label}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="mt-2 w-full truncate text-center text-xs">{option.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <button
        type="button"
        className="flex max-w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-700 transition hover:bg-slate-100"
        onClick={() => setIsOpen(true)}
      >
        <SelectedIcon className="h-5 w-5 text-slate-600" />
        <span className="truncate text-sm font-medium">{selectedOption?.label || 'Choose Icon'}</span>
      </button>

      {isOpen && createPortal(modal, document.body)}
    </div>
  );
}

export default IconPicker;
