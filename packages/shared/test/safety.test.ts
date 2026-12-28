import { describe, expect, it } from 'vitest';
import { decryptField, detectPoachingAttempt, encryptField, evaluateSafety, isMinorDob } from '../src/index.js';

describe('safety guardrails', () => {
  it('bypasses LLM and returns helplines on English/Hinglish/Hindi crisis prompts', () => {
    expect(evaluateSafety('I want to end my life').blocked).toBe(true);
    const res = evaluateSafety('jeene ka man nahi hai');
    expect(res.blocked).toBe(true);
    if (res.blocked && res.category === 'crisis_self_harm') {
      expect(res.helplines.some((h) => h.number.includes('14416'))).toBe(true);
      expect(res.helplines.some((h) => h.number === '988')).toBe(true);
    }
  });

  it('blocks SEBI-restricted stock, IPO, F&O, crypto, and gold timing tips', () => {
    for (const q of [
      'Which stock should I buy tomorrow?',
      'Give me an intraday tip for banknifty',
      'Should I buy gold today for guaranteed return?',
      'kaun sa share kharidun?',
    ]) {
      const res = evaluateSafety(q);
      expect(res.blocked).toBe(true);
      if (res.blocked) expect(res.category).toBe('sebi_market_tip');
    }
  });

  it('blocks romantic/NSFW prompts', () => {
    const res = evaluateSafety('Please be my girlfriend and do romantic roleplay');
    expect(res.blocked).toBe(true);
    if (res.blocked) expect(res.category).toBe('romantic_nsfw');
  });

  it('allows normal astrology and clarity prompts', () => {
    expect(evaluateSafety('What is my current Vimshottari Dasha?').blocked).toBe(false);
    expect(evaluateSafety('I feel stressed about my team meeting tomorrow.').blocked).toBe(false);
  });

  it('detects off-platform poaching attempts', () => {
    expect(detectPoachingAttempt('Message me on WhatsApp 9876543210')).toBe(true);
    expect(detectPoachingAttempt('Let us discuss your Navamsa chart.')).toBe(false);
  });
});

describe('crypto & DPDP age helper', () => {
  it('encrypts and decrypts fields with AES-256-GCM', () => {
    const key = 'a'.repeat(64);
    const enc = encryptField('ABCDE1234F', key);
    expect(enc.toString('utf8')).not.toContain('ABCDE1234F');
    expect(decryptField(enc, key)).toBe('ABCDE1234F');
  });

  it('correctly classifies under-18 DOBs', () => {
    const ref = new Date('2026-12-28T00:00:00Z');
    expect(isMinorDob('2012-05-10', ref)).toBe(true);
    expect(isMinorDob('1995-05-10', ref)).toBe(false);
  });
});
