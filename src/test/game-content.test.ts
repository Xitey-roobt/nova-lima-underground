import { describe, expect, it } from 'vitest';
import { gameConfig, officialUrl, validProfile } from '@/lib/game-content';
describe('Official project content', () => {
 it('points the installer to the published release', () => expect(officialUrl(gameConfig.installerUrl)).toContain('/releases/download/'));
 it('does not invent an audio file', () => expect(officialUrl(gameConfig.musicUrl)).toBeNull());
 it('accepts only HTTPS official URLs', () => { expect(officialUrl('https://example.org/game.exe')).toBe('https://example.org/game.exe'); expect(officialUrl('javascript:alert(1)')).toBeNull(); expect(officialUrl('http://example.org')).toBeNull(); });
 it('keeps social links unavailable until supplied', () => Object.values(gameConfig.community).forEach(url => expect(officialUrl(url)).toBeNull()));
 it('requires a bounded name and a safe or empty avatar', () => { expect(validProfile('Davi', '')).toBe(true); expect(validProfile('', '')).toBe(false); expect(validProfile('a'.repeat(41), '')).toBe(false); expect(validProfile('Davi', 'javascript:alert(1)')).toBe(false); expect(validProfile('Davi', 'https://example.org/avatar.png')).toBe(true); });
});
