import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');

function runRuby(snippet) {
    const harness = `
module Liquid
  class Tag
    def initialize(tag_name, markup, tokens); end
  end
  module Template
    def self.register_tag(name, klass); end
  end
end
require File.join(${JSON.stringify(ROOT)}, '_plugins/icon_tag.rb')
Site = Struct.new(:source)
Ctx = Struct.new(:registers)
ctx = Ctx.new({ site: Site.new(${JSON.stringify(ROOT)}) })
${snippet}
`;
    try {
        return execFileSync('ruby', ['--disable-gems', '-e', harness], { encoding: 'utf8' }).trim();
    } catch (err) {
        if (err && err.code === 'EPERM') {
            return execFileSync('/usr/bin/ruby', ['--disable-gems', '-e', harness], { encoding: 'utf8' }).trim();
        }
        throw err;
    }
}

describe('_plugins/icon_tag.rb', () => {
    it('renders registered SVG with default aria-hidden="true" and replaces/escapes attributes', () => {
        const out = runRuby(`
tag = Matephis::IconTag.new('icon', 'pen class="demo" data-x="a&b"', nil)
puts tag.render(ctx)
`);
        expect(out.startsWith('<svg')).toBe(true);
        expect(out).toContain('class="demo"');
        expect(out).toContain('data-x="a&amp;b"');
        expect(out).toContain('aria-hidden="true"');
    });

    it('omits aria-hidden="true" when an explicit aria-label is provided', () => {
        const out = runRuby(`
tag = Matephis::IconTag.new('icon', 'pen aria-label="Matita"', nil)
puts tag.render(ctx)
`);
        expect(out).toContain('aria-label="Matita"');
        expect(out).not.toContain('aria-hidden="true"');
    });

    it('rejects path traversal and malformed trailing markup', () => {
        const res = runRuby(`
errs = []
begin
  Matephis::IconTag.new('icon', '../../assets/img/icon', nil)
rescue ArgumentError => e
  errs << 'traversal'
end
begin
  Matephis::IconTag.new('icon', "pen bad='single'", nil)
rescue SyntaxError => e
  errs << 'syntax'
end
puts errs.join(',')
`);
        expect(res).toBe('traversal,syntax');
    });
});
