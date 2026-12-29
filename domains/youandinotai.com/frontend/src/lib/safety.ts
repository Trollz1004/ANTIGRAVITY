import { api } from './api';

export async function isSafetyToolsAvailable(): Promise<boolean> {
  try {
    await api.get('/safety/blocks');
    return true;
  } catch (error) {
    // Only "not found" means there are no tools. After any other fault the
    // buttons stay, and the drawer itself says if a report did not go through.
    return (error as { status?: number })?.status !== 404;
  }
}
