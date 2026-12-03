import { describe, expect, it } from 'vitest';
import { escapeHtml } from '../../../src/interface/museum/html-escape.js';

describe('Interface Museum — escapeHtml (Security Poka-Yoke)', () => {
  it('escapes HTML special characters and leaves safe text intact', () => {
    expect(escapeHtml(`<script>alert("xss" & 'test')</script>`)).toBe(
      '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;test&#39;)&lt;/script&gt;',
    );
    expect(escapeHtml('Musée 2046')).toBe('Musée 2046');
  });
});
