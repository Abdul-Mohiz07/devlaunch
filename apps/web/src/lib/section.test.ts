import { beforeEach, describe, expect, it } from 'vitest';
import { saveSection, savedSection } from './section';

beforeEach(() => sessionStorage.clear());

describe('remembering the page across a refresh', () => {
  it('returns nothing before any page was visited', () => {
    expect(savedSection()).toBeNull();
  });
  it('returns the page that was saved last', () => {
    saveSection('toolkits');
    saveSection('settings');
    expect(savedSection()).toBe('settings');
  });
  it('ignores a stored value that is not a page of the app', () => {
    sessionStorage.setItem('devlaunch-section', '<script>');
    expect(savedSection()).toBeNull();
  });
  it('does not fail when storage is blocked', () => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = () => {
      throw new Error('blocked');
    };
    try {
      expect(savedSection()).toBeNull();
    } finally {
      Storage.prototype.getItem = original;
    }
  });
});
