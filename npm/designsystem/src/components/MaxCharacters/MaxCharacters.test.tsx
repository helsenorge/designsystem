import { render, screen } from '@testing-library/react';

import MaxCharacters from './MaxCharacters';

describe('Gitt at MaxCharacters skal vises', (): void => {
  describe('Når antall tegn er under grensen', (): void => {
    test('Så vises en teller', (): void => {
      render(<MaxCharacters length={95} maxCharacters={100} maxText={'characters'} />);

      const text = screen.getByText('95/100 characters');
      expect(text).toBeVisible();
      expect(text.closest('[aria-live]')).toHaveAttribute('aria-atomic', 'true');
      expect(text.closest('[aria-live]')).toHaveAttribute('aria-live', 'off');
    });
  });
  describe('Når antall tegn er over 95%', (): void => {
    test('Så vises en teller', (): void => {
      render(<MaxCharacters length={96} maxCharacters={100} maxText={'characters'} />);

      const text = screen.getByText('96/100 characters');
      expect(text).toBeVisible();
      expect(text.closest('[aria-live]')).toHaveAttribute('aria-atomic', 'true');
      expect(text.closest('[aria-live]')).toHaveAttribute('aria-live', 'polite');
    });
  });
  describe('Når antall tegn er over 100%', (): void => {
    test('Så vises en teller', (): void => {
      render(<MaxCharacters length={101} maxCharacters={100} maxText={'characters'} />);

      const text = screen.getByText('101/100 characters');
      expect(text).toBeVisible();
      expect(text.closest('[aria-live]')).toHaveAttribute('aria-atomic', 'true');
      expect(text.closest('[aria-live]')).toHaveAttribute('aria-live', 'polite');
    });
  });
  describe('Når antall tegn er over grensen og feilmelding er satt', (): void => {
    test('Så vises feilmeldingen', (): void => {
      render(<MaxCharacters length={101} maxCharacters={100} maxText={'characters'} errorText="Du kan skrive maks 100 tegn" />);

      expect(screen.getByText('Du kan skrive maks 100 tegn')).toBeVisible();
    });
    test('Så vises ikke feilmeldingen når grensen ikke er overskredet', (): void => {
      render(<MaxCharacters length={100} maxCharacters={100} maxText={'characters'} errorText="Du kan skrive maks 100 tegn" />);

      expect(screen.queryByText('Du kan skrive maks 100 tegn')).not.toBeInTheDocument();
    });
  });
});
