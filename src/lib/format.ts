export function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString('en-BD')}`;
}

export function formatOrderStatus(status: string): string {
  switch (status) {
    case 'confirmed_demo':
      return 'Confirmed (Demo)';
    case 'preparing':
      return 'Preparing';
    case 'dispatched':
      return 'Dispatched';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
