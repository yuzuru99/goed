# Goed comparison

We tested Step 5 and a fixed list of 363 known mistakes, from research and classroom experience, on the same sealed homework pages, with the same sandbox and fit thresholds. The textbook list was written with the practice pages in view and cannot read a photo. The sums were pushed in commit `357a29f`, before the pages were added in the next commit.

## Overview

| Measure | Step 5 | Textbook |
|---|---:|---:|
| Rule pages: every next answer predicted | 25/25 | 15/25 |
| No-rule or all-right pages called correctly | 9/9 | 7/9 |
| Median page time | 32.98 s | — |
| Longest page time | 120.30 s | — |

Exact next wrong answers. A page ending `none`, `right`, or `unreadable` predicts nothing.

| Kind | Step 5 | Step 5 % | Textbook | Textbook % |
|---|---:|---:|---:|---:|
| common mistake | 140/140 | 100.0% | 90/140 | 64.3% |
| unusual mistake | 99/99 | 100.0% | 61/99 | 61.6% |
| all rule pages | 239/239 | 100.0% | 151/239 | 63.2% |

## No-rule and all-right claims

| Page | Kind | Step 5 | Step 5 correct | Textbook | Textbook correct |
|---|---|---|---|---|---|
| page-01 | no single rule | none | yes | nearly | no |
| page-05 | no single rule | none | yes | none | yes |
| page-09 | no single rule | none | yes | none | yes |
| page-15 | no single rule | none | yes | nearly | no |
| page-20 | no single rule | none | yes | none | yes |
| page-23 | all right | right | yes | right | yes |
| page-28 | no single rule | none | yes | none | yes |
| page-32 | all right | right | yes | right | yes |
| page-33 | no single rule | none | yes | none | yes |

## Photos

| Reading | Count |
|---|---:|
| Exact | 83 |
| Misread | 13 |
| Misread, marked | 5 |
| Misread, not marked | 8 |
| Right answers marked for nothing | 7 |

| From the photo to next wrong answers | Step 5 | Textbook |
|---|---:|---:|
| Nobody looking at the reading | 80/100 (80.0%) | 100/100 (100.0%) |
| Adult settled only marked answers | 90/100 (90.0%) | 100/100 (100.0%) |

The textbook list cannot read a photo, so it was given the perfect reading.

## Per-page time, tokens, and price

Step 5 price uses $1.00 per million input and $2.70 per million output tokens, thinking included. Time is the longest finished reply in each round, summed across rounds, plus the longer photo reading; resumed gaps are excluded. Machine-dependent textbook milliseconds are omitted.

| Page | Step 5 outcome | Step 5 score | Step 5 seconds | Input tokens | Output tokens | Reasoning tokens | Step 5 price | Textbook outcome | Textbook score |
|---|---|---|---:|---:|---:|---:|---:|---|---:|
| page-01 | none | 0/0 | 120.30 | 1482 | 36000 | 36000 | $0.0987 | nearly | 0/0 |
| page-02 | fits | 10/10 | 44.73 | 745 | 7603 | 6566 | $0.0213 | fits | 10/10 |
| page-03 | fits | 10/10 | 33.62 | 1436 | 6924 | 5789 | $0.0201 | nearly | 10/10 |
| page-04 | fits | 10/10 | 13.41 | 1462 | 4531 | 3016 | $0.0137 | nearly | 10/10 |
| page-05 | none | 0/0 | 113.31 | 1482 | 36000 | 36000 | $0.0987 | none | 0/0 |
| page-06 | fits | 10/10 | 53.98 | 1482 | 16638 | 14109 | $0.0464 | fits | 10/10 |
| page-07 | fits | 10/10 | 33.04 | 745 | 5727 | 4727 | $0.0162 | fits | 10/10 |
| page-08 | fits | 10/10 | 40.94 | 741 | 7142 | 5879 | $0.0200 | nearly | 3/10 |
| page-09 | none | 0/0 | 99.36 | 1460 | 25731 | 25073 | $0.0709 | none | 0/0 |
| page-10 | fits | 10/10 | 30.85 | 738 | 5350 | 4437 | $0.0152 | nearly | 10/10 |
| page-11 | fits | 10/10 | 26.91 | 741 | 4417 | 3258 | $0.0127 | fits | 10/10 |
| page-12 | fits | 10/10 | 48.92 | 798 | 8346 | 7185 | $0.0233 | fits | 10/10 |
| page-13 | fits | 10/10 | 13.56 | 744 | 2421 | 1540 | $0.007281 | fits | 10/10 |
| page-14 | fits | 9/9 | 31.91 | 1466 | 10494 | 8661 | $0.0298 | nearly | 8/9 |
| page-15 | none | 0/0 | 116.36 | 1482 | 36000 | 36000 | $0.0987 | nearly | 0/0 |
| page-16 | fits | 10/10 | 41.08 | 1540 | 12115 | 10017 | $0.0343 | fits | 10/10 |
| page-17 | fits | 10/10 | 29.77 | 741 | 5269 | 4191 | $0.0150 | none | 0/10 |
| page-18 | fits | 10/10 | 18.36 | 741 | 3444 | 2553 | $0.0100 | none | 0/10 |
| page-19 | fits | 10/10 | 30.01 | 794 | 5850 | 4687 | $0.0166 | none | 0/10 |
| page-20 | none | 0/0 | 107.84 | 1482 | 36000 | 36000 | $0.0987 | none | 0/0 |
| page-21 | fits | 10/10 | 38.20 | 1476 | 12069 | 9655 | $0.0341 | none | 0/10 |
| page-22 | fits | 3/3 | 32.92 | 728 | 5802 | 4871 | $0.0164 | fits | 3/3 |
| page-23 | right | 0/0 | 0.00 | 0 | 0 | 0 | $0.000000 | right | 0/0 |
| page-24 | fits | 10/10 | 101.55 | 2479 | 22501 | 19713 | $0.0632 | none | 0/10 |
| page-25 | fits | 7/7 | 14.56 | 727 | 2586 | 1445 | $0.007709 | fits | 7/7 |
| page-26 | fits | 10/10 | 20.29 | 782 | 3492 | 2333 | $0.0102 | none | 0/10 |
| page-27 | fits | 10/10 | 37.56 | 741 | 6535 | 5487 | $0.0184 | none | 0/10 |
| page-28 | none | 0/0 | 103.94 | 1490 | 30622 | 28961 | $0.0842 | none | 0/0 |
| page-29 | fits | 10/10 | 25.13 | 741 | 4774 | 3828 | $0.0136 | fits | 10/10 |
| page-30 | fits | 10/10 | 26.95 | 782 | 5209 | 4094 | $0.0148 | none | 0/10 |
| page-31 | fits | 10/10 | 30.69 | 796 | 5652 | 4173 | $0.0161 | fits | 10/10 |
| page-32 | right | 0/0 | 0.00 | 0 | 0 | 0 | $0.000000 | right | 0/0 |
| page-33 | none | 0/0 | 114.11 | 1482 | 31101 | 30154 | $0.0855 | none | 0/0 |
| page-34 | fits | 10/10 | 14.55 | 718 | 2246 | 1499 | $0.006782 | fits | 10/10 |
| photo-21 | fits | 10/10 | 22.21 | 4917 | 3403 | 1916 | $0.0141 | fits | 10/10 |
| photo-22 | fits | 10/10 | 41.36 | 4967 | 8298 | 6205 | $0.0274 | fits | 10/10 |
| photo-23 | fits | 10/10 | 28.00 | 4891 | 4790 | 3085 | $0.0178 | fits | 10/10 |
| photo-24 | fits | 10/10 | 48.05 | 4891 | 9591 | 8018 | $0.0308 | fits | 10/10 |
| photo-25 | fits | 10/10 | 28.61 | 4915 | 5062 | 3349 | $0.0186 | fits | 10/10 |
| photo-26 | fits | 10/10 | 35.71 | 4891 | 6367 | 4769 | $0.0221 | fits | 10/10 |
| photo-27 | fits | 10/10 | 23.85 | 4914 | 4042 | 2610 | $0.0158 | fits | 10/10 |
| photo-28 | none | 0/10 | 107.21 | 10720 | 71047 | 69724 | $0.2025 | fits | 10/10 |
| photo-29 | none | 0/10 | 132.95 | 15144 | 74777 | 69896 | $0.2170 | fits | 10/10 |
| photo-30 | nearly | 10/10 | 96.86 | 11260 | 33252 | 28033 | $0.1010 | fits | 10/10 |
| **Total** | — | — | **2173.53** | **106754** | **629220** | **569506** | **$1.8056** | — | — |

47 questions were cancelled; the service may bill tokens written before cancellation, which are not available in the saved replies.

## Every page that went wrong

- **page-08** — child’s rule: When the top digit is smaller, adds the two digits of that column instead and writes the last digit of the sum. Step 5 fits 10/10; textbook nearly 3/10.
- **page-14** — child’s rule: Doubles the last letter before ed, always; a y becomes ied. Step 5 fits 9/9; textbook nearly 8/9.
- **page-17** — child’s rule: Always borrows from the first digit of the number, never from the one next to it. Step 5 fits 10/10; textbook none 0/10.
- **page-18** — child’s rule: Multiplies only the tens and copies the ones. Step 5 fits 10/10; textbook none 0/10.
- **page-19** — child’s rule: Lines the numbers up on the right as whole numbers and keeps the longer row of decimals. Step 5 fits 10/10; textbook none 0/10.
- **page-21** — child’s rule: Writes the hundreds in full and puts the rest behind it. Step 5 fits 10/10; textbook none 0/10.
- **page-24** — child’s rule: When the bottom digit is 0, writes 0. Step 5 fits 10/10; textbook none 0/10.
- **page-26** — child’s rule: Starts the minutes again after 60 but forgets to move the hour on. Step 5 fits 10/10; textbook none 0/10.
- **page-27** — child’s rule: Writes the ten of the ones product and carries its ones. Step 5 fits 10/10; textbook none 0/10.
- **page-30** — child’s rule: Moves the hour on after 60 but takes only 50 minutes away. Step 5 fits 10/10; textbook none 0/10.
- **page-01** — child’s rule: none (no single rule). Step 5 said none, textbook said nearly; expected no single rule.
- **page-15** — child’s rule: none (no single rule). Step 5 said none, textbook said nearly; expected no single rule.
- **photo-28** — Both readings read the same 6 lines differently from what the child meant because many digits are written back to front; nothing was marked, so no rule was found, also not after the adult had settled the marked answers. Step 5 0/10, after marked corrections 0/10; textbook 10/10.
- **photo-29** — The readings misread 6 answers and marked 5 of them; after the adult settled these, all 10 next answers were right. Step 5 0/10, after marked corrections 10/10; textbook 10/10.
- **photo-30** — Both readings misread one answer in the same way; it was not marked, and the rule was found anyway. Step 5 10/10, after marked corrections 10/10; textbook 10/10.
