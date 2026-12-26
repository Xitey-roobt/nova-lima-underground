// Replace empty URLs only with verified, official files and community links.
export const gameConfig = {
  installerUrl: 'https://github.com/Xitey-roobt/nova-lima-underground/releases/download/v1.0/nova-lima-fps-windows.zip',
  musicUrl: '',
  musicVideoId: 'pZa9bfFkl2w',
  // Arquivo do jogo dentro da pasta public/
  localInstaller: '/nova-lima-fps-windows.zip',
  appleEnabled: false,
  community: { discord: '', youtube: '', instagram: '', contact: '' },
};
export function officialUrl(value: string): string | null {
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : null; } catch { return null; }
}
export function validProfile(name: string, avatar: string): boolean {
  return name.trim().length > 0 && name.trim().length <= 40 && (avatar === '' || officialUrl(avatar) !== null);
}
