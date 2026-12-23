import { toSocketUrl } from '../client';

describe('toSocketUrl', () => {
  it('turns an https address into a secure WebSocket address', () => {
    expect(toSocketUrl('https://vibrator.example.com')).toBe('wss://vibrator.example.com');
    expect(toSocketUrl('HTTPS://vibrator.example.com/ws')).toBe('wss://vibrator.example.com/ws');
  });

  it('turns an http address into a plain WebSocket address', () => {
    expect(toSocketUrl('http://192.168.1.10:8080')).toBe('ws://192.168.1.10:8080');
  });

  it('keeps WebSocket addresses as they are', () => {
    expect(toSocketUrl('wss://vibrator.example.com')).toBe('wss://vibrator.example.com');
    expect(toSocketUrl(' ws://localhost:8080 ')).toBe('ws://localhost:8080');
  });

  it('treats a missing or blank address as no server', () => {
    expect(toSocketUrl(undefined)).toBeNull();
    expect(toSocketUrl('   ')).toBeNull();
  });
});
