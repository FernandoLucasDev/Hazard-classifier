export const normalize = (input?: string): string => {
    if (!input) return '';
    const s = String(input).toLowerCase();
    return s
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };
  