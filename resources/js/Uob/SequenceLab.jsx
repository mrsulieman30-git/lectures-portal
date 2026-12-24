import { tr } from '@/i18n/tr';
import { useState } from 'react';

// Standard genetic code, codons ordered TTT, TTC, TTA, TTG, TCT … GGG.
const AMINO = tr("FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG");
const ORDER = 'TCAG';
const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };

export const analyse = (input) => {
    const dna = input.toUpperCase().replace(/U/g, 'T').replace(/[^ATGC]/g, '');
    const complement = [...dna].map((b) => PAIR[b]).join('');
    const protein = (dna.match(/.{3}/g) || [])
        .map((codon) => AMINO[[...codon].reduce((n, b) => n * 4 + ORDER.indexOf(b), 0)])
        .join('');

    return {
        length: dna.length,
        gc: dna.length ? ((dna.match(/[GC]/g) || []).length / dna.length) * 100 : 0,
        reverseComplement: [...complement].reverse().join(''),
        mrna: dna.replace(/T/g, 'U'),
        protein,
    };
};

export default function SequenceLab() {
    const [input, setInput] = useState('ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG');
    const result = analyse(input);
    const rows = [
        [tr("Reverse complement"), result.reverseComplement],
        ['mRNA', result.mrna],
        [tr("Protein (* = stop)"), result.protein],
    ];

    return (
        <div className="u-card p-5 sm:p-6">
            <label htmlFor="sequence" className="u-label">{tr("Paste a DNA sequence")}</label>
            <textarea id="sequence" rows={3} value={input} onChange={(e) => setInput(e.target.value.slice(0, 3000))} spellCheck="false" className="u-input font-mono uppercase" />
            <div className="my-4 grid grid-cols-2 gap-3">
                <div><div className="text-2xl font-bold">{result.length}</div><div className="u-muted text-sm">{tr("bases")}</div></div>
                <div><div className="text-2xl font-bold">{result.gc.toFixed(1)}%</div><div className="u-muted text-sm">{tr("GC content")}</div></div>
            </div>
            <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div className="h-full bg-teal-600 transition-all duration-500" style={{ width: `${result.gc}%` }} />
            </div>
            <dl className="space-y-2">
                {rows.map(([label, value]) => (
                    <div key={label}>
                        <dt className="u-muted text-sm">{label}</dt>
                        <dd className="max-h-20 overflow-y-auto break-all font-mono text-sm">{value || '—'}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
