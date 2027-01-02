import { Fragment } from 'react';
import { arrangeSections } from '../lib/sections.js';

export function PageSections({ sections, views, startTone }) {
  return arrangeSections(sections, views, startTone).map(({ key, ...place }) => <Fragment key={key}>{views[key](place)}</Fragment>);
}
