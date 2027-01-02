import { useState } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { CheckboxField, SelectField, TextareaField, TextField } from '../../../components/fields.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { t } from '../../../i18n/i18n.js';
import { moveItem } from '../move-item.js';
import { newItem } from '../site-form.js';
import { ICON_OPTIONS, iconOf } from '../site-icons.js';
import { imageSrc } from '../site-images.js';
import { FeaturedCourses } from './featured-courses.jsx';
import { ImageField } from './image-field.jsx';
import { LinkField } from './link-field.jsx';
import { SectionsField } from './sections-field.jsx';
import styles from './site-form.module.css';

function IconField({ value, onChange, ...rest }) {
  const Icon = iconOf(value);
  return (
    <div className={styles.iconField}>
      <span className={styles.icon}>
        <Icon size={24} aria-hidden="true" />
      </span>
      <SelectField options={ICON_OPTIONS} value={value} onChange={(event) => onChange(event.target.value)} {...rest} />
    </div>
  );
}

function SiteField({ field, value, error, errors, path, onChange }) {
  const { name, label, hint, type, required, rows, maxLength, isOptional } = field;
  if (type === 'list') return <ListField field={field} items={value} errors={errors} path={path} onChange={onChange} />;
  if (type === 'sections') return <SectionsField field={field} value={value} error={error} onChange={onChange} />;
  if (type === 'link') return <LinkField field={field} value={value} error={error} onChange={onChange} />;
  if (type === 'checkbox') return <CheckboxField label={label} hint={hint} checked={value} onChange={(event) => onChange(event.target.checked)} />;
  if (type === 'image') return <ImageField name={name} label={label} hint={hint} isOptional={isOptional} value={value} error={error} onChange={onChange} />;
  if (type === 'courses') return <FeaturedCourses field={field} ids={value} error={error} onChange={onChange} />;
  if (type === 'icon') return <IconField label={label} value={value} error={error} onChange={onChange} />;
  const shared = { label, hint, required, maxLength, error, value, onChange: (event) => onChange(event.target.value) };
  if (type === 'lines') return <TextareaField rows={4} {...shared} />;
  if (type === 'textarea') return <TextareaField rows={rows} {...shared} />;
  return <TextField {...shared} />;
}

export function SiteFields({ fields, values, errors, prefix = '', onChange }) {
  return fields.map((field) => {
    const path = `${prefix}${field.name}`;
    return <SiteField key={field.name} field={field} path={path} value={values[field.name]} error={errors[path]} errors={errors} onChange={(value) => onChange(field.name, value)} />;
  });
}

function ItemPicture({ item }) {
  if (item.image) return <img src={imageSrc(item.image)} alt="" className={styles.thumb} />;
  if (!item.icon) return null;
  const Icon = iconOf(item.icon);
  return <Icon size={24} aria-hidden="true" className={styles.itemIcon} />;
}

function ListField({ field, items, errors, path, onChange }) {
  const { label, itemLabel, fields, max, hint, firstNote, emptyNote } = field;
  const [openIds, setOpenIds] = useState([]);
  const nameOf = (item, index) => (item.title ?? item.name ?? item.label).trim() || `${itemLabel} ${index + 1}`;
  const hasError = (index) => Object.keys(errors).some((key) => key.startsWith(`${path}.${index}.`));
  const toggle = (id) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  const moveTo = (from, to) => onChange(moveItem(items, from, to));
  const add = () => {
    const item = newItem(fields);
    onChange([...items, item]);
    setOpenIds((ids) => [...ids, item.id]);
  };

  return (
    <div role="group" aria-label={label} className={styles.listField}>
      <p className={styles.label} aria-hidden="true">
        {label} <span className={styles.count}>({items.length})</span>
      </p>
      {hint && <p className={styles.note}>{hint}</p>}
      {items.length === 0 && <p className={styles.empty}>{emptyNote ?? t('Chưa có {itemLabel} nào, phần này sẽ được ẩn trên trang.', { itemLabel })}</p>}
      <SortableList items={items} nameOf={nameOf} onMove={moveTo} className={styles.items} rowClassName={styles.item}>
        {(item, index, handle) => {
          const name = nameOf(item, index);
          const isOpen = openIds.includes(item.id) || hasError(index);
          return (
            <>
              <div className={styles.itemHead}>
                {handle}
                <button type="button" className={styles.toggle} aria-expanded={isOpen} onClick={() => toggle(item.id)}>
                  <ItemPicture item={item} />
                  <span className={styles.name}>
                    <strong>{name}</strong>
                    {firstNote && index === 0 && <span className={styles.note}> ({firstNote})</span>}
                  </span>
                  <ChevronDown size={22} aria-hidden="true" />
                </button>
                <ReorderButtons id={item.id} name={name} index={index} count={items.length} onMove={(from, step) => moveTo(from, from + step)} />
              </div>
              {isOpen && (
                <div className={styles.itemBody}>
                  <SiteFields
                    fields={fields}
                    values={item}
                    errors={errors}
                    prefix={`${path}.${index}.`}
                    onChange={(key, value) => onChange((current) => current.map((other) => (other.id === item.id ? { ...other, [key]: value } : other)))}
                  />
                  <div>
                    <Button icon={Trash2} aria-label={t('Bỏ {itemLabel}: {name}', { itemLabel, name })} onClick={() => onChange(items.filter(({ id }) => id !== item.id))}>
                      {t('Bỏ {itemLabel}', { itemLabel })}
                    </Button>
                  </div>
                </div>
              )}
            </>
          );
        }}
      </SortableList>
      <div>
        <Button icon={Plus} disabled={items.length >= max} onClick={add}>
          {t('Thêm {itemLabel}', { itemLabel })}
        </Button>
      </div>
    </div>
  );
}
