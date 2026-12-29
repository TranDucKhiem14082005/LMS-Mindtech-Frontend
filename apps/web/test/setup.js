import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

HTMLDialogElement.prototype.showModal = function showModal() {
  this.setAttribute('open', '');
  this.querySelector('[autofocus], button, input')?.focus();
};
HTMLDialogElement.prototype.close = function close() {
  this.removeAttribute('open');
};
window.scrollTo = () => {};

configure({ asyncUtilTimeout: 5000, getElementError: (message) => new Error(message?.split('\n\n')[0]) });
afterEach(cleanup);
