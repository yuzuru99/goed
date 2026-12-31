# Goed comparison

## Overview

| Measure | Step 5 | Textbook |
|---|---:|---:|
| Rule pages: every next answer predicted | 25/25 | 15/17 |
| No-rule or all-right pages called correctly | 9/9 | 7/9 |
| Median page time | 32.99 s | 106.5 ms |
| Longest page time | 262.37 s | 224 ms |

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

Second set: pending.

## Per-page time, tokens, and price

Step 5 price uses $1.00 per million input and $2.70 per million output tokens, thinking included. Time is the saved request wall time; textbook time is local checking time.

| Page | Step 5 outcome | Step 5 score | Step 5 seconds | Input tokens | Output tokens | Reasoning tokens | Step 5 price | Textbook outcome | Textbook score | Textbook ms |
|---|---|---|---:|---:|---:|---:|---:|---|---|---:|
| page-01 | none | 0/0 | 120.36 | 1482 | 36000 | 36000 | $0.0987 | nearly | 0/0 | 224 |
| page-02 | fits | 10/10 | 262.37 | 745 | 7603 | 6566 | $0.0213 | fits | 10/10 | 133 |
| page-03 | fits | 10/10 | 33.62 | 1436 | 6924 | 5789 | $0.0201 | nearly | 10/10 | 92 |
| page-04 | fits | 10/10 | 13.41 | 1462 | 4531 | 3016 | $0.0137 | nearly | 10/10 | 72 |
| page-05 | none | 0/0 | 113.31 | 1482 | 36000 | 36000 | $0.0987 | none | 0/0 | 127 |
| page-06 | fits | 10/10 | 53.98 | 1482 | 16638 | 14109 | $0.0464 | fits | 10/10 | 224 |
| page-07 | fits | 10/10 | 33.05 | 745 | 5727 | 4727 | $0.0162 | fits | 10/10 | 132 |
| page-08 | fits | 10/10 | 40.95 | 741 | 7142 | 5879 | $0.0200 | nearly | 3/10 | 210 |
| page-09 | none | 0/0 | 99.36 | 1460 | 25731 | 25073 | $0.0709 | none | 0/0 | 74 |
| page-10 | fits | 10/10 | 30.86 | 738 | 5350 | 4437 | $0.0152 | nearly | 10/10 | 81 |
| page-11 | fits | 10/10 | 26.92 | 741 | 4417 | 3258 | $0.0127 | fits | 10/10 | 205 |
| page-12 | fits | 10/10 | 48.93 | 798 | 8346 | 7185 | $0.0233 | fits | 10/10 | 84 |
| page-13 | fits | 10/10 | 13.57 | 744 | 2421 | 1540 | $0.007281 | fits | 10/10 | 118 |
| page-14 | fits | 9/9 | 31.91 | 1466 | 10494 | 8661 | $0.0298 | nearly | 8/9 | 75 |
| page-15 | none | 0/0 | 116.36 | 1482 | 36000 | 36000 | $0.0987 | nearly | 0/0 | 114 |
| page-16 | fits | 10/10 | 41.08 | 1540 | 12115 | 10017 | $0.0343 | fits | 10/10 | 88 |
| page-17 | fits | 10/10 | 29.78 | 741 | 5269 | 4191 | $0.0150 | none | 0/10 | 199 |
| page-18 | fits | 10/10 | 18.36 | 741 | 3444 | 2553 | $0.0100 | none | 0/10 | 108 |
| page-19 | fits | 10/10 | 30.02 | 794 | 5850 | 4687 | $0.0166 | none | 0/10 | 112 |
| page-20 | none | 0/0 | 107.84 | 1482 | 36000 | 36000 | $0.0987 | none | 0/0 | 196 |
| page-21 | fits | 10/10 | 38.20 | 1476 | 12069 | 9655 | $0.0341 | none | 0/10 | 77 |
| page-22 | fits | 3/3 | 32.93 | 728 | 5802 | 4871 | $0.0164 | fits | 3/3 | 55 |
| page-23 | right | 0/0 | 0.00 | 0 | 0 | 0 | $0.000000 | right | 0/0 | 0 |
| page-24 | fits | 10/10 | 101.56 | 2479 | 22501 | 19713 | $0.0632 | none | 0/10 | 191 |
| page-25 | fits | 7/7 | 14.57 | 727 | 2586 | 1445 | $0.007709 | fits | 7/7 | 45 |
| page-26 | fits | 10/10 | 20.30 | 782 | 3492 | 2333 | $0.0102 | none | 0/10 | 57 |
| page-27 | fits | 10/10 | 37.57 | 741 | 6535 | 5487 | $0.0184 | none | 0/10 | 106 |
| page-28 | none | 0/0 | 103.94 | 1490 | 30622 | 28961 | $0.0842 | none | 0/0 | 112 |
| page-29 | fits | 10/10 | 25.14 | 741 | 4774 | 3828 | $0.0136 | fits | 10/10 | 107 |
| page-30 | fits | 10/10 | 26.95 | 782 | 5209 | 4094 | $0.0148 | none | 0/10 | 56 |
| page-31 | fits | 10/10 | 30.70 | 796 | 5652 | 4173 | $0.0161 | fits | 10/10 | 87 |
| page-32 | right | 0/0 | 0.00 | 0 | 0 | 0 | $0.000000 | right | 0/0 | 0 |
| page-33 | none | 0/0 | 114.11 | 1482 | 31101 | 30154 | $0.0855 | none | 0/0 | 194 |
| page-34 | fits | 10/10 | 14.55 | 718 | 2246 | 1499 | $0.006782 | fits | 10/10 | 78 |
| **Total** | — | — | **1826.55** | **35244** | **408591** | **371901** | **$1.1384** | — | — | **3833** |

21 questions were cancelled; the service may bill tokens written before cancellation, which are not available in the saved replies.

## Every page that went wrong

- **page-08**: Step 5 fits 10/10. Textbook nearly 3/10: 777 - 519: expected 266, predicted 268; 619 - 344: expected 355, predicted 375; 585 - 37: expected 552, predicted 558; 826 - 431: expected 455, predicted 495; 781 - 76: expected 717, predicted 715; 966 - 85: expected 941, predicted 981; 915 - 189: expected 894, predicted 836.
- **page-14**: Step 5 fits 9/9. Textbook nearly 8/9: play: expected plaied, predicted playyed.
- **page-17**: Step 5 fits 10/10. Textbook none 0/10: 683 - 527: expected 66, predicted nothing; 654 - 148: expected 416, predicted nothing; 853 - 45: expected 718, predicted nothing; 693 - 519: expected 84, predicted nothing; 406 - 77: expected 239, predicted nothing; 411 - 65: expected 256, predicted nothing; 655 - 507: expected 58, predicted nothing; 870 - 737: expected 43, predicted nothing; 947 - 99: expected 758, predicted nothing; 887 - 438: expected 359, predicted nothing.
- **page-18**: Step 5 fits 10/10. Textbook none 0/10: 55 x 7: expected 355, predicted nothing; 79 x 3: expected 219, predicted nothing; 92 x 4: expected 362, predicted nothing; 38 x 8: expected 248, predicted nothing; 85 x 4: expected 325, predicted nothing; 43 x 5: expected 203, predicted nothing; 39 x 8: expected 249, predicted nothing; 28 x 4: expected 88, predicted nothing; 41 x 6: expected 241, predicted nothing; 13 x 6: expected 63, predicted nothing.
- **page-19**: Step 5 fits 10/10. Textbook none 0/10: 2.67 + 9.6: expected 3.63, predicted nothing; 6.5 + 5.62: expected 6.27, predicted nothing; 5.1 + 8.80: expected 9.31, predicted nothing; 3.13 + 2.9: expected 3.42, predicted nothing; 7.5 + 4.74: expected 5.49, predicted nothing; 9.4 + 5.56: expected 6.5, predicted nothing; 4.26 + 9.2: expected 5.18, predicted nothing; 7.2 + 1.37: expected 2.09, predicted nothing; 4.3 + 8.62: expected 9.05, predicted nothing; 8.47 + 2.7: expected 8.74, predicted nothing.
- **page-21**: Step 5 fits 10/10. Textbook none 0/10: four hundred five: expected 4005, predicted nothing; eight hundred six: expected 8006, predicted nothing; five hundred nine: expected 5009, predicted nothing; two hundred four: expected 2004, predicted nothing; five hundred eighty-one: expected 50081, predicted nothing; eight hundred seventy-two: expected 80072, predicted nothing; three hundred twenty-four: expected 30024, predicted nothing; eight hundred thirty-one: expected 80031, predicted nothing; four hundred nine: expected 4009, predicted nothing; four hundred eighty-nine: expected 40089, predicted nothing.
- **page-24**: Step 5 fits 10/10. Textbook none 0/10: 951 - 80: expected 70, predicted nothing; 550 - 60: expected 90, predicted nothing; 860 - 401: expected 409, predicted nothing; 209 - 10: expected 90, predicted nothing; 807 - 62: expected 45, predicted nothing; 737 - 408: expected 309, predicted nothing; 310 - 18: expected 92, predicted nothing; 964 - 302: expected 602, predicted nothing; 263 - 10: expected 50, predicted nothing; 539 - 270: expected 260, predicted nothing.
- **page-26**: Step 5 fits 10/10. Textbook none 0/10: 5:50 + 20: expected 5:10, predicted nothing; 9:25 + 40: expected 9:05, predicted nothing; 8:30 + 45: expected 8:15, predicted nothing; 1:15 + 55: expected 1:10, predicted nothing; 10:55 + 35: expected 10:30, predicted nothing; 8:25 + 55: expected 8:20, predicted nothing; 11:20 + 50: expected 11:10, predicted nothing; 4:55 + 25: expected 4:20, predicted nothing; 10:50 + 25: expected 10:15, predicted nothing; 10:40 + 35: expected 10:15, predicted nothing.
- **page-27**: Step 5 fits 10/10. Textbook none 0/10: 25 x 4: expected 82, predicted nothing; 34 x 7: expected 292, predicted nothing; 67 x 9: expected 576, predicted nothing; 86 x 3: expected 321, predicted nothing; 56 x 4: expected 242, predicted nothing; 86 x 5: expected 403, predicted nothing; 54 x 4: expected 261, predicted nothing; 95 x 5: expected 502, predicted nothing; 87 x 6: expected 504, predicted nothing; 64 x 4: expected 301, predicted nothing.
- **page-30**: Step 5 fits 10/10. Textbook none 0/10: 1:30 + 40: expected 2:20, predicted nothing; 11:45 + 40: expected 12:35, predicted nothing; 9:30 + 55: expected 10:35, predicted nothing; 11:30 + 50: expected 12:30, predicted nothing; 6:40 + 40: expected 7:30, predicted nothing; 10:30 + 55: expected 11:35, predicted nothing; 7:45 + 20: expected 8:15, predicted nothing; 7:05 + 55: expected 8:10, predicted nothing; 6:55 + 25: expected 7:30, predicted nothing; 8:30 + 45: expected 9:25, predicted nothing.
- **page-01** (no single rule): Step 5 said none, textbook said nearly; expected no single rule.
- **page-15** (no single rule): Step 5 said none, textbook said nearly; expected no single rule.
