export async function requireAdminAutomation(base44: any) {
  try {
    const user = await base44.auth.me();
    return user?.role === 'admin' ? user : null;
  } catch (_) {
    return null;
  }
}
