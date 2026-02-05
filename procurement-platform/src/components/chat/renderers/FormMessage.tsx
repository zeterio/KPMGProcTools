'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FormField } from '@/types';
import { Button, Input, Textarea, Select, Checkbox } from '@/components/ui';
import { staggerContainer, staggerItem } from '@/lib/design-system';

interface FormMessageProps {
  fields: FormField[];
  formId: string;
  submitLabel?: string;
  onSubmit?: (formId: string, values: Record<string, unknown>) => void;
}

export function FormMessage({
  fields,
  formId,
  submitLabel = 'Submit',
  onSubmit,
}: FormMessageProps) {
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const initial: Record<string, unknown> = {};
    fields.forEach((field) => {
      initial[field.id] = field.value ?? (field.type === 'checkbox' ? false : '');
    });
    return initial;
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (fieldId: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    onSubmit?.(formId, values);
  };

  if (isSubmitted) {
    return (
      <div className="text-sm text-green-600 font-medium py-2">
        Form submitted successfully!
      </div>
    );
  }

  const renderField = (field: FormField) => {
    switch (field.type) {
      case 'text':
      case 'number':
      case 'date':
        return (
          <Input
            type={field.type}
            label={field.label}
            placeholder={field.placeholder}
            required={field.required}
            value={String(values[field.id] || '')}
            onChange={(e) => handleChange(field.id, e.target.value)}
          />
        );

      case 'textarea':
        return (
          <Textarea
            label={field.label}
            placeholder={field.placeholder}
            required={field.required}
            value={String(values[field.id] || '')}
            onChange={(e) => handleChange(field.id, e.target.value)}
            rows={3}
          />
        );

      case 'select':
        return (
          <Select
            label={field.label}
            placeholder={field.placeholder || 'Select an option'}
            required={field.required}
            options={field.options || []}
            value={String(values[field.id] || '')}
            onChange={(e) => handleChange(field.id, e.target.value)}
          />
        );

      case 'checkbox':
        return (
          <Checkbox
            label={field.label}
            checked={Boolean(values[field.id])}
            onChange={(e) => handleChange(field.id, e.target.checked)}
          />
        );

      case 'radio':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {field.label}
              {field.required && <span className="text-error ml-1">*</span>}
            </label>
            <div className="space-y-2">
              {field.options?.map((option) => (
                <label
                  key={option.value}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <input
                    type="radio"
                    name={field.id}
                    value={option.value}
                    checked={values[field.id] === option.value}
                    onChange={(e) => handleChange(field.id, e.target.value)}
                    className="w-4 h-4 text-kpmg-blue border-gray-300 focus:ring-kpmg-blue"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        );

      case 'file':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {field.label}
              {field.required && <span className="text-error ml-1">*</span>}
            </label>
            <input
              type="file"
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-kpmg-blue/10 file:text-kpmg-blue hover:file:bg-kpmg-blue/20 cursor-pointer"
              onChange={(e) => {
                const file = e.target.files?.[0];
                handleChange(field.id, file?.name || '');
              }}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="space-y-4"
    >
      {fields.map((field) => (
        <motion.div key={field.id} variants={staggerItem}>
          {renderField(field)}
        </motion.div>
      ))}
      <motion.div variants={staggerItem} className="pt-2">
        <Button type="submit" className="w-full">
          {submitLabel}
        </Button>
      </motion.div>
    </motion.form>
  );
}
