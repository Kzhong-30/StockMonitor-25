import React from 'react';
import type { EasingFunction } from '../types';
import styles from './FormFields.module.css';

export interface SectionProps {
  title: string;
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({ title, children }) => (
  <div className={styles.fieldSection}>
    <div className={styles.fieldSectionTitle}>{title}</div>
    <div className={styles.fieldSectionContent}>{children}</div>
  </div>
);

export interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export const NumberField: React.FC<NumberFieldProps> = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}) => (
  <label className={styles.fieldLabel}>
    {label}
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      min={min}
      max={max}
      step={step}
      className={`${styles.fieldInput} ${styles.fieldInputNumber}`}
    />
  </label>
);

export interface SliderFieldProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export const SliderField: React.FC<SliderFieldProps> = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
}) => (
  <label className={styles.fieldLabel}>
    <div className={styles.sliderFieldHeader}>
      <span>{label}</span>
      <span className={styles.sliderFieldValue}>{value}</span>
    </div>
    <input
      type="range"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      min={min}
      max={max}
      step={step}
      className={styles.sliderFieldInput}
    />
  </label>
);

export interface TextFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

export const TextField: React.FC<TextFieldProps> = ({ label, value, onChange }) => (
  <label className={styles.fieldLabel}>
    {label}
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${styles.fieldInput} ${styles.fieldInputText}`}
    />
  </label>
);

export interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({ label, value, onChange }) => (
  <label className={styles.fieldLabel}>
    {label}
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={3}
      className={`${styles.fieldInput} ${styles.fieldInputTextarea}`}
    />
  </label>
);

export interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

export const ColorField: React.FC<ColorFieldProps> = ({ label, value, onChange }) => (
  <label className={styles.fieldLabel}>
    {label}
    <div className={styles.colorFieldRow}>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={styles.colorFieldSwatch}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${styles.fieldInput} ${styles.fieldInputText}`}
        style={{ flex: 1 }}
      />
    </div>
  </label>
);

export interface SelectFieldProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}

export const SelectField: React.FC<SelectFieldProps> = ({ label, value, options, onChange }) => (
  <label className={styles.fieldLabel}>
    {label}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${styles.fieldInput} ${styles.fieldInputSelect}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  </label>
);

export interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

export const CheckboxField: React.FC<CheckboxFieldProps> = ({ label, checked, onChange }) => (
  <label
    className={styles.checkboxField}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className={styles.checkboxFieldInput}
    />
    {label}
  </label>
);

export interface EasingSelectFieldProps {
  value: EasingFunction;
  onChange: (v: EasingFunction) => void;
}

const POWER_EASINGS: { value: EasingFunction; label: string }[] = [
  { value: 'power1.out', label: 'Power1 Out (平滑)' },
  { value: 'power1.in', label: 'Power1 In' },
  { value: 'power1.inOut', label: 'Power1 InOut' },
  { value: 'power2.out', label: 'Power2 Out (推荐)' },
  { value: 'power2.in', label: 'Power2 In' },
  { value: 'power2.inOut', label: 'Power2 InOut' },
  { value: 'power3.out', label: 'Power3 Out' },
  { value: 'power3.in', label: 'Power3 In' },
  { value: 'power3.inOut', label: 'Power3 InOut' },
  { value: 'power4.out', label: 'Power4 Out (强)' },
  { value: 'power4.in', label: 'Power4 In' },
  { value: 'power4.inOut', label: 'Power4 InOut' },
];

const BACK_ELASTIC_BOUNCE_EASINGS: { value: EasingFunction; label: string }[] = [
  { value: 'back.out', label: 'Back Out (带回弹)' },
  { value: 'back.in', label: 'Back In' },
  { value: 'back.inOut', label: 'Back InOut' },
  { value: 'elastic.out', label: 'Elastic Out (弹性)' },
  { value: 'elastic.in', label: 'Elastic In' },
  { value: 'elastic.inOut', label: 'Elastic InOut' },
  { value: 'bounce.out', label: 'Bounce Out (弹跳)' },
  { value: 'bounce.in', label: 'Bounce In' },
  { value: 'bounce.inOut', label: 'Bounce InOut' },
];

const EXPO_EASINGS: { value: EasingFunction; label: string }[] = [
  { value: 'expo.out', label: 'Expo Out (极快)' },
  { value: 'expo.in', label: 'Expo In' },
  { value: 'expo.inOut', label: 'Expo InOut' },
];

const LINEAR_EASINGS: { value: EasingFunction; label: string }[] = [
  { value: 'none', label: '线性 Linear' },
];

export const EasingSelectField: React.FC<EasingSelectFieldProps> = ({ value, onChange }) => (
  <label className={styles.fieldLabel}>
    Easing
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as EasingFunction)}
      className={`${styles.fieldInput} ${styles.fieldInputSelect}`}
    >
      <optgroup label="Power 系列">
        {POWER_EASINGS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </optgroup>
      <optgroup label="Back / Elastic / Bounce">
        {BACK_ELASTIC_BOUNCE_EASINGS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </optgroup>
      <optgroup label="Expo">
        {EXPO_EASINGS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </optgroup>
      <optgroup label="Linear">
        {LINEAR_EASINGS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </optgroup>
    </select>
  </label>
);
