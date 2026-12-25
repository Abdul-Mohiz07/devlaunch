import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CommandPalette } from './CommandPalette';

beforeAll(() => {
  // jsdom has no modal dialogs
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});
afterEach(cleanup);

function open() {
  const onNavigate = vi.fn();
  const onClose = vi.fn();
  render(
    <CommandPalette
      open
      onClose={onClose}
      onNavigate={onNavigate}
      fields={[{ id: 'robotics', name: 'Robotics', summary: 'Machines' }]}
      tools={[{ tool: { id: 'git', name: 'Git', category: 'Version Control' } }]}
      projects={[]}
      resources={[]}
    />
  );
  const input = screen.getByRole('combobox');
  const selected = () => screen.getAllByRole('option').find((o) => o.getAttribute('aria-selected') === 'true');
  return { input, selected, onNavigate, onClose };
}

describe('command palette', () => {
  it('lists every section and opens the one chosen with the arrow keys', () => {
    const { input, selected, onNavigate, onClose } = open();
    expect(screen.getAllByRole('option')).toHaveLength(14);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(selected()?.id).toBe(input.getAttribute('aria-activedescendant'));
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onNavigate).toHaveBeenCalledWith('explore');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('wraps around at both ends', () => {
    const { input, selected } = open();
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(selected()?.textContent).toContain('Settings');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(selected()?.textContent).toContain('Overview');
  });

  it('opens the first match with Enter, and does nothing when there is none', () => {
    const { input, onNavigate } = open();
    fireEvent.change(input, { target: { value: 'zzz' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onNavigate).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: 'git' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onNavigate).toHaveBeenCalledWith('toolkits');
  });
});
