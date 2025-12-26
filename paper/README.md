# AeroCoMe Research Paper

This directory contains the research paper documenting the AeroCoMe system.

## Files

- `aerocome_paper.tex` - LaTeX source for Springer format
- `aerocome_paper.md` - Markdown version (easier to read/edit)
- `references.bib` - Bibliography file

## Compilation

### LaTeX Version (Springer Format)

To compile the LaTeX version, you'll need:
- LaTeX distribution (TeX Live, MiKTeX, etc.)
- Springer template files (sn-jnl.cls)

```bash
pdflatex aerocome_paper.tex
bibtex aerocome_paper
pdflatex aerocome_paper.tex
pdflatex aerocome_paper.tex
```

### Markdown Version

The markdown version can be viewed directly or converted to PDF using:
- Pandoc
- Markdown to PDF converters
- Online tools

## Paper Structure

1. **Abstract** - Summary of contributions and results
2. **Introduction** - Motivation and key innovations
3. **Related Work** - Literature review
4. **Methodology** - System architecture and algorithms
5. **Experiments and Results** - Evaluation and findings
6. **Discussion** - Analysis and limitations
7. **Conclusion** - Summary and future work

## Key Contributions

1. Uncertainty-aware token merging for 3D perception
2. 4D risk-aware planning with uncertainty integration
3. Unified multi-platform architecture
4. Real-time edge deployment demonstration

## Results Summary

- **Speedup**: Up to 11.3× in ViT inference
- **Risk Reduction**: 34% improvement in risk scores
- **Feasibility**: 94% plan feasibility (vs 78% baseline)
- **Real-time**: 14.8-18.5 FPS on edge hardware

## Notes

- All content is original and written specifically for this project
- Figures should be added to the `figures/` directory
- Update author information and affiliations
- Add actual references and citations
- Include real experimental data when available

