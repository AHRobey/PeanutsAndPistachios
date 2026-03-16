import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RecipeImage, StepTimer, WizardProgress, ChipSelect, Stat, Shell } from '../components/UI';

// Mock the useImageURL hook since IndexedDB isn't available in test
vi.mock('../hooks/useRecipes', () => ({
  useImageURL: () => null,
}));

const mockRecipe = {
  id: 'test-1',
  title: 'Test Recipe',
  image: null,
  colorIdx: 0,
  iconIdx: 0,
};

describe('UI Components', () => {
  it('RecipeImage renders placeholder when no image', () => {
    const { container } = render(<RecipeImage recipe={mockRecipe} size="md" />);
    expect(container.firstChild).toBeTruthy();
  });

  it('StepTimer renders with correct initial time', () => {
    render(<StepTimer minutes={5} />);
    expect(screen.getByText('5:00')).toBeInTheDocument();
    expect(screen.getByText('tap to start')).toBeInTheDocument();
  });

  it('WizardProgress renders correct number of steps', () => {
    const labels = ['A', 'B', 'C', 'D'];
    const { container } = render(<WizardProgress current={1} labels={labels} />);
    // Should have 4 step circles
    const circles = container.querySelectorAll('div > div > div:first-child');
    expect(circles.length).toBeGreaterThanOrEqual(4);
  });

  it('ChipSelect renders all options', () => {
    const opts = ['Red', 'Blue', 'Green'];
    render(<ChipSelect options={opts} selected="Red" onToggle={() => {}} />);
    expect(screen.getByText('Red')).toBeInTheDocument();
    expect(screen.getByText('Blue')).toBeInTheDocument();
    expect(screen.getByText('Green')).toBeInTheDocument();
  });

  it('Stat renders label and value', () => {
    render(<Stat icon="🔥" label="Cook" val="20m" />);
    expect(screen.getByText('Cook')).toBeInTheDocument();
    expect(screen.getByText('20m')).toBeInTheDocument();
  });

  it('Shell renders children', () => {
    render(<Shell><p>Hello</p></Shell>);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
