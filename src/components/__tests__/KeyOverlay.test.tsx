import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KeyOverlay } from '../KeyOverlay';

function pressKey(key: string, code: string) {
  act(() => {
    fireEvent.keyDown(document, { key, code });
  });
}

function expectInvalidOption(renderOverlay: () => unknown, message: string) {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

  try {
    expect(renderOverlay).toThrow(message);
  } finally {
    consoleError.mockRestore();
  }
}

function renderWithTimeout(timeout: number) {
  return render(<KeyOverlay timeout={timeout} />);
}

function renderWithMaxKeys(maxKeys: number) {
  return render(<KeyOverlay maxKeys={maxKeys} />);
}

describe('KeyOverlay', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('does not render an empty container while idle', () => {
    const { container } = render(<KeyOverlay />);

    expect(container.querySelector('.key-overlay')).not.toBeInTheDocument();
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid timeout %s',
    (timeout) => {
      expectInvalidOption(
        () => renderWithTimeout(timeout),
        'KeyOverlay: timeout must be a finite number greater than 0.'
      );
    }
  );

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid maxKeys %s',
    (maxKeys) => {
      expectInvalidOption(
        () => renderWithMaxKeys(maxKeys),
        'KeyOverlay: maxKeys must be a positive safe integer.'
      );
    }
  );

  it.each([
    ['top-left', { top: '16px', left: '16px', bottom: 'auto', right: 'auto' }],
    ['top-right', { top: '16px', right: '16px', bottom: 'auto', left: 'auto' }],
    ['bottom-left', { bottom: '16px', left: '16px', top: 'auto', right: 'auto' }],
    ['bottom-right', { bottom: '16px', right: '16px', top: 'auto', left: 'auto' }],
    ['center', { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }],
  ])('supports the %s position', (position, expectedStyles) => {
    const { container } = render(<KeyOverlay position={position as 'top-left'} />);
    pressKey('a', 'KeyA');

    expect(container.querySelector('.key-overlay-host')).toHaveStyle(expectedStyles as Record<string, string>);
  });

  it('allows className and inline container styles to customize the overlay', () => {
    const { container } = render(
      <KeyOverlay className="custom-overlay" style={{ bottom: 40, right: 32, opacity: 0.5 }} />
    );
    pressKey('a', 'KeyA');
    const overlay = container.querySelector('.key-overlay');

    expect(overlay).toHaveClass('key-overlay', 'custom-overlay');
    expect(overlay).toHaveStyle({ bottom: '40px', right: '32px', opacity: '0.5' });
  });

  it('renders recent keys with custom key styles and timeout animation duration', () => {
    render(<KeyOverlay timeout={2400} keyStyle={{ color: 'red', borderRadius: 12 }} />);
    pressKey('a', 'KeyA');
    const item = screen.getByText('a');

    expect(item.style.color).toBe('red');
    expect(item.style.borderRadius).toBe('12px');
    expect(item.style.animationDuration).toBe('2400ms');
  });

  it('shows a modifier chord once instead of showing the modifier first', () => {
    render(<KeyOverlay />);
    fireEvent.keyDown(document, { key: 'Shift', code: 'ShiftLeft', shiftKey: true });

    expect(screen.queryByText('Shift')).not.toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'a', code: 'KeyA', shiftKey: true });

    expect(screen.getByText('Shift + a')).toBeInTheDocument();
    expect(screen.queryByText('Shift')).not.toBeInTheDocument();

    fireEvent.keyUp(document, { key: 'a', code: 'KeyA' });
    fireEvent.keyUp(document, { key: 'Shift', code: 'ShiftLeft' });

    expect(screen.getAllByText('Shift + a')).toHaveLength(1);
  });

  it('filters keys using filterKeys', () => {
    render(<KeyOverlay filterKeys={(key) => key !== 'x'} />);
    pressKey('x', 'KeyX');
    pressKey('y', 'KeyY');

    expect(screen.queryByText('x')).not.toBeInTheDocument();
    expect(screen.getByText('y')).toBeInTheDocument();
  });

  it('keeps no more than maxKeys entries', () => {
    render(<KeyOverlay maxKeys={2} />);
    pressKey('a', 'KeyA');
    pressKey('b', 'KeyB');
    pressKey('c', 'KeyC');

    expect(screen.queryByText('a')).not.toBeInTheDocument();
    expect(screen.getByText('b')).toBeInTheDocument();
    expect(screen.getByText('c')).toBeInTheDocument();
  });

  it('removes displayed keys after timeout', () => {
    render(<KeyOverlay timeout={500} />);
    pressKey('a', 'KeyA');
    expect(screen.getByText('a')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(screen.queryByText('a')).not.toBeInTheDocument();
  });

  it('keeps settings opt-in for backward-compatible rendering', () => {
    const { container } = render(<KeyOverlay />);

    expect(screen.queryByRole('button', { name: 'HUD settings' })).not.toBeInTheDocument();
    expect(container.querySelector('.key-overlay-host')).not.toBeInTheDocument();
  });

  it('renders the settings toggle while idle without showing an empty styled overlay', () => {
    const { container } = render(
      <KeyOverlay enableSettings style={{ background: 'gray', padding: 20 }} />
    );

    expect(screen.getByRole('button', { name: 'HUD settings' })).toBeInTheDocument();
    expect(container.querySelector('.key-overlay')).not.toBeInTheDocument();
    expect(container.querySelector('.key-overlay-host')).not.toHaveStyle({ background: 'gray' });
  });

  it('opens and closes the settings panel with its toggle and Escape', () => {
    render(<KeyOverlay enableSettings />);
    const toggle = screen.getByRole('button', { name: 'HUD settings' });

    fireEvent.click(toggle);

    expect(screen.getByRole('region', { name: 'HUD settings' })).toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(toggle, { key: 'Escape' });

    expect(screen.queryByRole('region', { name: 'HUD settings' })).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Escape')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(toggle);

    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('button', { name: 'Close HUD settings' }));

    expect(screen.queryByRole('region', { name: 'HUD settings' })).not.toBeInTheDocument();
    expect(document.activeElement).toBe(toggle);
  });

  it('pauses key capture while the settings panel is open', () => {
    render(<KeyOverlay enableSettings />);
    const toggle = screen.getByRole('button', { name: 'HUD settings' });

    pressKey('a', 'KeyA');
    expect(screen.getByText('a')).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(screen.queryByText('a')).not.toBeInTheDocument();

    pressKey('b', 'KeyB');
    expect(screen.queryByText('b')).not.toBeInTheDocument();

    fireEvent.click(toggle);
    pressKey('c', 'KeyC');
    expect(screen.getByText('c')).toBeInTheDocument();
  });

  it('applies appearance settings to newly displayed keys', () => {
    render(<KeyOverlay enableSettings />);
    const toggle = screen.getByRole('button', { name: 'HUD settings' });

    fireEvent.click(toggle);
    fireEvent.change(screen.getByRole('textbox', { name: 'Key background color' }), {
      target: { value: '#ff0000' },
    });
    fireEvent.change(screen.getByRole('slider', { name: 'Key background opacity' }), {
      target: { value: '50' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'Font family' }), {
      target: { value: 'Arial, sans-serif' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Font size' }), {
      target: { value: '20' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'Text color' }), {
      target: { value: '#00ff00' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Border radius' }), {
      target: { value: '12' },
    });

    fireEvent.click(toggle);
    pressKey('a', 'KeyA');

    const key = screen.getByText('a');
    expect(key.style.backgroundColor).toBe('rgba(255, 0, 0, 0.5)');
    expect(key.style.fontFamily).toBe('Arial, sans-serif');
    expect(key.style.fontSize).toBe('20px');
    expect(key.style.color).toBe('rgb(0, 255, 0)');
    expect(key.style.borderRadius).toBe('12px');
  });

  it('preserves keyStyle values until a matching appearance control is changed', () => {
    render(
      <KeyOverlay
        enableSettings
        keyStyle={{ backgroundColor: 'wheat', color: 'red', fontFamily: 'serif', fontSize: 20, borderRadius: 6 }}
      />
    );
    pressKey('a', 'KeyA');

    const key = screen.getByText('a');
    expect(key.style.backgroundColor).toBe('wheat');
    expect(key.style.color).toBe('red');
    expect(key.style.fontFamily).toBe('serif');
    expect(key.style.fontSize).toBe('20px');
    expect(key.style.borderRadius).toBe('6px');
  });
});
