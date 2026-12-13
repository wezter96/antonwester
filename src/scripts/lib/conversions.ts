declare global {
  interface Window { umami?: { track: (event: string) => unknown } }
}

// Never pass form values to analytics. A blocked tracker must not affect the confirmation.
export async function countConversion(event: 'intro-booked' | 'contact-sent'): Promise<void> {
  try {
    await window.umami?.track(event);
  } catch {
    // The form already succeeded.
  }
}
