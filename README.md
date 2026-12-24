# Gentle Lab

[中文说明](README.zh-CN.md) · [Paper on arXiv](https://arxiv.org/abs/2612.38787) · [Genus-three example](examples/genus-3.json)

Gentle Lab converts a **graded locally gentle quiver with relations** into a **graded marked map**, and conversely. Draw the quiver or enter the permutations and grading to compute the AG multiset, genus, parity, Arf invariant when defined, and the additional Arf invariant in genus one.

## Run locally

Download the repository as a ZIP, extract it and open `index.html` in Chrome or Edge. The file contains the full application. It needs no server, package installation or internet connection. Use **EN** or **中文** to change the language. The application starts in English.

Choose **Export / Import** before closing the tab to save your project as JSON. You can also export SVG diagrams and a text report. Reopen a JSON file to resume editing.

## Try an example

Open **Export / Import** and choose [examples/genus-3.json](examples/genus-3.json) from the extracted repository. The map has three vertices and eight edges. It has one generalized boundary component with three marked points and winding number −10.

| Genus | AG multiset | Parity | Arf | Dimension | Global dimension |
| ---: | :--- | ---: | ---: | ---: | ---: |
| 3 | {(3, 13)} | 0 | 1 | 43 | 8 |

Expand **Fundamental cycles, symplectic basis and Arf invariant** to inspect the computation. Select **Graded Koszul dual** to compare the invariants, then **Undo** to return to the original labeling.

## Enter your own data

**From a quiver.** Select **New** and add vertices. In **Arrow** mode, click the source and then the target. In **Zero relation** mode, click two arrows in path order. The path `a b` follows `a` and then `b`. Select the same loop twice for a square-zero relation. In **Move** mode, drag vertices or click an arrow to edit its degree. **Text input** accepts the same data.

**From a marked map.** Select **Enter ζ, α, η** and enter one row per field.

| Field | Input |
| --- | --- |
| ζ | `(^1 2 3 4)` |
| α | `(1 3)(2 4)` |
| η | `1:7 3:-3` |

The caret marks an initial dart. An unmarked cycle represents an interior point. Omitted degrees are zero, and terminal darts must have degree zero. This example gives genus 1, AG = {(1, 3)} and additional Arf invariant 2.

## Mathematical scope

- Inputs are finite connected quivers satisfying Definition 2.29 with quadratic monomial relations and integer degrees. The algebra may be infinite dimensional. Dimension and global dimension refer to the underlying ungraded algebra.
- Interior points contribute separate generalized boundary components. The AG multiset retains multiplicities. An undefined Arf invariant is displayed separately from a value of zero.
- The program contracts a spanning tree and uses symplectic elimination over the field with two elements on the chord intersection matrix. Its basis may differ from the basis obtained by successive cuts in Appendix 8. The program uses integer winding numbers of an intersecting pair of fundamental cycles in genus one.
- Applying Theorem 6.13 to compare perfect derived categories requires smoothness on both sides. Section and example numbers refer to [arXiv v1](https://arxiv.org/abs/2612.38787v1). The built-in examples use the paper's permutations with illustrative integer gradings.

## Citation

Haigang Hu, Xiao-Chuang Wang and Yu Ye. *Marked combinatorial maps and locally gentle algebras* (2026). [arXiv:2612.38787](https://arxiv.org/abs/2612.38787).

```bibtex
@misc{HuWangYe2026Marked,
  author        = {Hu, Haigang and Wang, Xiao-Chuang and Ye, Yu},
  title         = {Marked combinatorial maps and locally gentle algebras},
  year          = {2026},
  eprint        = {2612.38787},
  archivePrefix = {arXiv},
  primaryClass  = {math.RT},
  url           = {https://arxiv.org/abs/2612.38787}
}
```

For reproducibility, record the software release or commit and save the project JSON alongside the results.

## Development

Use Node.js 24 to rebuild and test the program. No npm dependencies are required.

```sh
node work/build.js
node work/test.js
node work/ui-test.js
```

Edit `work/base.html`, `work/gentle.js` or `work/ui.js`, then regenerate `index.html`. The tests check explicit formulas from Example 6.12, round trips, duality and fixed-seed random inputs. The UI tests use a simulated DOM. Before releasing changes, check drawing, file downloads and clipboard operations in a browser.

For a reproducible bug report, include the input, expected result and observed result. Remove any private labels before sharing a project file.

## License

Gentle Lab is distributed under the [MIT License](LICENSE). The standalone HTML includes the full license in its footer. The license covers the software and its accompanying documentation. The cited paper has its own terms on arXiv.
