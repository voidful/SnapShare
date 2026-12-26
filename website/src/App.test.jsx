import { vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock the usePeer hook directly
vi.mock('./hooks/usePeer', () => ({
  usePeer: () => ({
    peerId: 'mock-peer-id',
    connected: false,
    error: null,
    sendData: vi.fn(),
    onData: vi.fn(),
  }),
}));

describe('App', () => {
  test('renders SnapShare app in host mode (no token)', () => {
    render(<App />);
    const headingElement = screen.getByText(/SnapShare/i);
    expect(headingElement).toBeInTheDocument();
  });
});
