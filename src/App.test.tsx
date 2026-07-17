import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders chart page title', () => {
  render(<App />);
  const heading = screen.getByText(/North Indian Chart/i);
  expect(heading).toBeTruthy();
});
