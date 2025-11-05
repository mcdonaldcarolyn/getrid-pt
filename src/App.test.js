import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

test('renders landing page with heading', () => {
  render(<App />);
  const headingElement = screen.getByText(/What do you want to get rid of?/i);
  expect(headingElement).toBeInTheDocument();
});

test('renders take picture button', () => {
  render(<App />);
  const takePictureButton = screen.getByText(/Take Picture/i);
  expect(takePictureButton).toBeInTheDocument();
});

test('renders upload picture button', () => {
  render(<App />);
  const uploadButton = screen.getByText(/Upload Picture/i);
  expect(uploadButton).toBeInTheDocument();
});

test('shows camera when take picture button is clicked', () => {
  render(<App />);
  const takePictureButton = screen.getByText(/Take Picture/i);
  fireEvent.click(takePictureButton);
  const backButton = screen.getByText(/Back/i);
  expect(backButton).toBeInTheDocument();
});
