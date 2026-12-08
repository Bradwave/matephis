import { describe, it, expect } from 'vitest';
import { normalize, edge, move, typeAhead } from '../assets/js/matephis-ui/select-core.js';

const L = ['—', 'Parabola con parametro', 'Funzione a tratti', 'Asintoti obliqui', 'Derivata come pendenza', 'Integrale come area', 'Seno e coseno', 'Esponenziale e logaritmo', 'Èlica', 'Funzione inversa'];
const none = L.map(() => false);
const off4 = L.map((_, i) => i === 4);

describe('mp-select: frecce, Home/End, pagine', () => {
    it('Home ed End vanno alla prima e all\'ultima opzione sceglibile', () => {
        expect(edge(none)).toBe(0);
        expect(edge(none, -1)).toBe(9);
        expect(edge([true, false, false, true])).toBe(1);
        expect(edge([true, false, false, true], -1)).toBe(2);
        expect(edge([true, true])).toBe(-1);
    });

    it('le frecce saltano le opzioni disattivate e si fermano agli estremi', () => {
        expect(move(off4, 3, 1)).toBe(5);
        expect(move(off4, 5, -1)).toBe(3);
        expect(move(none, 9, 1)).toBe(9);
        expect(move(none, 0, -1)).toBe(0);
    });

    it('PageDown / PageUp si muovono di dieci, senza uscire dalla lista', () => {
        expect(move(none, 0, 10)).toBe(9);
        expect(move(none, 7, -10)).toBe(0);
        expect(move(off4, 2, 3)).toBe(6); // 3, (4 disattivata), 5, 6
    });

    it('senza opzione attiva: giù porta alla prima, su all\'ultima', () => {
        expect(move(none, -1, 1)).toBe(0);
        expect(move(none, -1, -1)).toBe(9);
    });
});

describe('mp-select: scrivere per saltare a un\'opzione', () => {
    it('trova l\'opzione che inizia con il testo, senza maiuscole né accenti', () => {
        expect(normalize('Èlica')).toBe('elica');
        expect(typeAhead(L, none, 0, 'a')).toBe(3);
        expect(typeAhead(L, none, 0, 'INT')).toBe(5);
        expect(typeAhead(L, none, 0, 'el')).toBe(8);
    });

    it('la stessa lettera di nuovo passa alla successiva, e ricomincia dall\'inizio', () => {
        expect(typeAhead(L, none, 0, 'f')).toBe(2);
        expect(typeAhead(L, none, 2, 'f')).toBe(9);
        expect(typeAhead(L, none, 9, 'f')).toBe(2);
        expect(typeAhead(L, none, 2, 'ff')).toBe(9); // "ff" = f di nuovo
    });

    it('una parola più lunga raffina dall\'opzione attiva', () => {
        expect(typeAhead(L, none, 2, 'funzione i')).toBe(9);
        expect(typeAhead(L, none, 2, 'fu')).toBe(2);
    });

    it('salta le disattivate; senza corrispondenza resta dov\'è (-1)', () => {
        expect(typeAhead(L, off4, 0, 'd')).toBe(-1);
        expect(typeAhead(L, none, 0, 'z')).toBe(-1);
        expect(typeAhead(L, none, 0, '')).toBe(-1);
        expect(typeAhead([], [], -1, 'a')).toBe(-1);
    });
});
