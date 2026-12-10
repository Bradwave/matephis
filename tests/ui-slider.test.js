import { describe, it, expect } from 'vitest';
import { decimals, snap, format, parse, clean, maxChars, boxCh, origin, tickCount, isShort, layout, preview, shown, clamp } from '../assets/js/matephis-ui/slider-core.js';

const S = (min, max, step) => ({ min, max, step });

describe('mp-slider: decimali dal passo', () => {
    it('conta i decimali del passo', () => {
        expect(decimals(1)).toBe(0);
        expect(decimals(2)).toBe(0);
        expect(decimals(0.1)).toBe(1);
        expect(decimals(0.05)).toBe(2);
        expect(decimals(2.5)).toBe(1);
        expect(decimals(1e-7)).toBe(7);
        expect(decimals('any')).toBe(2);
    });

    it('mostra sempre i decimali del passo, con il segno meno vero e mai "−0"', () => {
        expect(format(1.2, S(0, 5, 0.01))).toBe('1.20');
        expect(format(44, S(26, 80, 2))).toBe('44');
        expect(format(-1.5, S(-2, 2, 0.1))).toBe('−1.5');
        expect(format(-0.0001, S(-1, 1, 0.01))).toBe('0.00');
    });
});

describe('mp-slider: set() aggancia, limita e arrotonda', () => {
    it('resta dentro [min, max]', () => {
        expect(snap(9, S(0, 5, 0.1))).toBe(5);
        expect(snap(-3, S(0, 5, 0.1))).toBe(0);
        expect(snap(85, S(26, 80, 2))).toBe(80);
    });

    it('aggancia alla griglia min + k·passo', () => {
        expect(snap(45, S(26, 80, 2))).toBe(46);   // 26 + 10·2 (45 è a metà: arrotonda in su)
        expect(snap(44.9, S(26, 80, 2))).toBe(44);
        expect(snap(2.26, S(-1, 10, 0.25))).toBe(2.25);
    });

    it('niente rumore numerico, niente −0', () => {
        expect(snap(0.1 + 0.2, S(0, 1, 0.1))).toBe(0.3);
        expect(snap(0.7000000000000001, S(0.1, 5, 0.1))).toBe(0.7);
        expect(Object.is(snap(-0.04, S(-1, 1, 0.1)), -0)).toBe(false);
    });

    it('non supera max quando max non è sulla griglia', () => {
        expect(snap(9.9, S(0, 9.85, 0.1))).toBe(9.8);
        expect(snap(100, S(0, 1, 0.3))).toBe(0.9);
    });

    it('con passo "any" tiene due decimali; NaN va a min', () => {
        expect(snap(1.23456, S(0, 5, 'any'))).toBe(1.23);
        expect(snap(NaN, S(26, 80, 2))).toBe(26);
        expect(snap('abc', S(26, 80, 2))).toBe(26);
    });

    it('ogni valore agganciato ha i decimali del passo', () => {
        const spec = S(-1, 1, 0.05);
        for (let v = -1.2; v <= 1.2; v += 0.0137) {
            const s = snap(v, spec);
            expect(s).toBeGreaterThanOrEqual(-1);
            expect(s).toBeLessThanOrEqual(1);
            expect(String(s).split('.')[1]?.length ?? 0).toBeLessThanOrEqual(2);
            expect(format(s, spec).length).toBeLessThanOrEqual(boxCh(spec));
        }
    });
});

describe('mp-slider: il campo accetta solo ciò che lo slider può contenere', () => {
    const dec = S(0, 5, 0.01), neg = S(-2, 2, 0.1), int = S(26, 80, 2);
    it('solo cifre e un separatore; la virgola diventa punto', () => {
        expect(clean('1,25', dec)).toBe('1.25');
        expect(clean('1.2.5', dec)).toBe('1.25');
        expect(clean('a1b', dec)).toBe('1');
        expect(clean('1e3', dec)).toBe('13');
    });

    it('al più i decimali del passo, e nessun separatore se il passo è intero', () => {
        expect(clean('1.2345', dec)).toBe('1.23');
        expect(clean('44.5', int)).toBe('44');
    });

    it('il meno solo se min < 0', () => {
        expect(clean('-1.5', neg)).toBe('-1.5');
        expect(clean('−1,5', neg)).toBe('-1.5');
        expect(clean('-1.5', dec)).toBe('1.5');
    });

    it('non più caratteri del limite più lungo', () => {
        expect(maxChars(int)).toBe(2);
        expect(maxChars(neg)).toBe(4);          // "-2.0"
        expect(clean('4444', int)).toBe('44');
        expect(clean('-1.55', neg)).toBe('-1.5');
    });
});

describe('mp-slider: anteprima, Invio ed Esc', () => {
    it('fuori intervallo: il testo è rosso e il cursore aspetta all\'estremo', () => {
        expect(preview('95', S(26, 80, 2))).toEqual({ value: 80, out: true });
        expect(preview('3', S(26, 80, 2))).toEqual({ value: 26, out: true });
    });

    it('dentro: Invio conferma il valore agganciato', () => {
        expect(preview('45', S(26, 80, 2))).toEqual({ value: 46, out: false });
        expect(preview('1,234', S(0, 5, 0.01))).toEqual({ value: 1.23, out: false });
    });

    it('testo vuoto o solo "-": nessun valore (Esc o uscita rimettono quello di prima)', () => {
        expect(preview('', S(0, 5, 0.1))).toBeNull();
        expect(preview('-', S(-5, 5, 0.1))).toBeNull();
        expect(parse('−2,5')).toBe(-2.5);
    });
});

describe('mp-slider: aspetto e disposizione', () => {
    it('il riempimento parte da zero se l\'intervallo lo attraversa', () => {
        expect(origin(S(-2, 2, 0.1))).toBe(0.5);
        expect(origin(S(0, 5, 0.1))).toBe(0);
        expect(origin(S(26, 80, 2))).toBe(0);
    });

    it('tacche solo con 24 passi o meno', () => {
        expect(tickCount(S(26, 80, 2))).toBe(0);    // 27 passi
        expect(tickCount(S(0, 60, 5))).toBe(12);
        expect(tickCount(S(0, 1, 0.05))).toBe(20);
        expect(tickCount(S(0, 5, 'any'))).toBe(0);
    });

    it('nomi corti su una riga, nomi lunghi o pannelli stretti impilati', () => {
        expect(isShort('a')).toBe(true);
        expect(isShort('θ')).toBe(true);
        expect(isShort('Soglia del palmo')).toBe(false);
        expect(layout('a', 500)).toEqual({ stacked: false, bounds: 'under' });
        expect(layout('a', 300)).toEqual({ stacked: true, bounds: 'under' });
        expect(layout('Soglia del palmo', 320)).toEqual({ stacked: true, bounds: 'under' });
        expect(layout('Soglia del palmo', 520)).toEqual({ stacked: true, bounds: 'ends' });
    });
});

describe('mp-slider nei pannelli dei motori (#123)', () => {
    it('decimals: le cifre mostrate sono quelle chieste, la griglia resta quella del passo', () => {
        const spec = { min: 0, max: 1, step: 0.1, decimals: 2 };
        expect(shown(spec)).toBe(2);
        expect(format(0.3, spec)).toBe('0.30');
        expect(snap(0.34, spec)).toBe(0.3);
        expect(clean('0,345', spec)).toBe('0.34');
        expect(shown({ min: 0, max: 1, step: 0.5, decimals: 0 })).toBe(0);
        expect(snap(0.5, { min: 0, max: 1, step: 0.5, decimals: 0 })).toBe(0.5); // il valore resta sulla griglia
        expect(shown({ min: 0, max: 1, step: 0.1, decimals: null })).toBe(1);   // null non è un numero di cifre
    });

    it('un minimo negativo fuori dalla griglia del passo e limiti invertiti', () => {
        expect(snap(0.095, { min: -0.005, max: 1, step: 0.1 })).toBe(0.095);
        expect(snap(0.5, { min: 10, max: 0, step: 1 })).toBe(1);
        expect(clean('0.5', { min: 0, max: 1, step: 0.5, decimals: 0 })).toBe('0.5');
        expect(maxChars({ min: -0.0001, max: 1, step: 0.01 })).toBeGreaterThanOrEqual(5);
    });

    it('un minimo fuori dalla griglia del passo: 0.05 + k·0.1', () => {
        expect(snap(0.27, { min: 0.05, max: 1, step: 0.1 })).toBe(0.25);
    });

    it('clamp tiene dentro [min, max] senza agganciare (π, il passo di un\'animazione)', () => {
        const spec = { min: 0, max: 4, step: 0.1 };
        expect(clamp(Math.PI, spec)).toBe(Math.PI);
        expect(clamp(9, spec)).toBe(4);
        expect(clamp(-1, spec)).toBe(0);
        expect(clamp(NaN, spec)).toBe(0);
        expect(Object.is(clamp(-0, { min: -1, max: 1, step: 0.1 }), -0)).toBe(false);
    });
});
