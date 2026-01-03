export function formatExpertise(expertise: string | null | undefined): string {
  if (!expertise) return 'Makeup Artist';
  
  const normalized = expertise.toUpperCase().trim();
  
  if (normalized === 'BOTH') return 'HD & Airbrush';
  if (normalized === 'HD') return 'HD Makeup';
  if (normalized === 'AIRBRUSH') return 'Airbrush Makeup';
  
  // Convert "PRO_BRIDAL" -> "Pro Bridal" etc.
  return expertise
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
