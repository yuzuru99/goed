# Goed comparison

## Overview

| Measure | Step 5 | Textbook |
|---|---:|---:|
| Rule pages: every next answer predicted | 32/33 | 25/27 |
| No-rule or all-right pages called correctly | 9/9 | 7/9 |
| Median page time | 35.60 s | 119 ms |
| Longest page time | 1202.04 s | 243 ms |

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
| Exact | 88 |
| Misread | 8 |
| Marked unsure | 0 |

| End-to-end, uncorrected | Step 5 | Textbook |
|---|---:|---:|
| Next wrong answers | 74/100 (74.0%) | 100/100 (100.0%) |

The textbook list cannot read a photo, so it was given the perfect reading.

## Per-page time, tokens, and price

Step 5 price uses $1.00 per million input and $2.70 per million output tokens, thinking included. Time is the saved request wall time; textbook time is local checking time.

| Page | Step 5 outcome | Step 5 score | Step 5 seconds | Input tokens | Output tokens | Reasoning tokens | Step 5 price | Textbook outcome | Textbook score | Textbook ms |
|---|---|---|---:|---:|---:|---:|---:|---|---|---:|
| page-01 | none | 0/0 | 120.36 | 1482 | 36000 | 36000 | $0.0987 | nearly | 0/0 | 233 |
| page-02 | fits | 10/10 | 262.37 | 745 | 7603 | 6566 | $0.0213 | fits | 10/10 | 138 |
| page-03 | fits | 10/10 | 33.62 | 1436 | 6924 | 5789 | $0.0201 | nearly | 10/10 | 92 |
| page-04 | fits | 10/10 | 13.41 | 1462 | 4531 | 3016 | $0.0137 | nearly | 10/10 | 66 |
| page-05 | none | 0/0 | 113.31 | 1482 | 36000 | 36000 | $0.0987 | none | 0/0 | 125 |
| page-06 | fits | 10/10 | 53.98 | 1482 | 16638 | 14109 | $0.0464 | fits | 10/10 | 220 |
| page-07 | fits | 10/10 | 33.05 | 745 | 5727 | 4727 | $0.0162 | fits | 10/10 | 119 |
| page-08 | fits | 10/10 | 40.95 | 741 | 7142 | 5879 | $0.0200 | nearly | 3/10 | 207 |
| page-09 | none | 0/0 | 99.36 | 1460 | 25731 | 25073 | $0.0709 | none | 0/0 | 73 |
| page-10 | fits | 10/10 | 30.86 | 738 | 5350 | 4437 | $0.0152 | nearly | 10/10 | 83 |
| page-11 | fits | 10/10 | 26.92 | 741 | 4417 | 3258 | $0.0127 | fits | 10/10 | 205 |
| page-12 | fits | 10/10 | 48.93 | 798 | 8346 | 7185 | $0.0233 | fits | 10/10 | 84 |
| page-13 | fits | 10/10 | 13.57 | 744 | 2421 | 1540 | $0.007281 | fits | 10/10 | 116 |
| page-14 | fits | 9/9 | 31.91 | 1466 | 10494 | 8661 | $0.0298 | nearly | 8/9 | 75 |
| page-15 | none | 0/0 | 116.36 | 1482 | 36000 | 36000 | $0.0987 | nearly | 0/0 | 117 |
| page-16 | fits | 10/10 | 41.08 | 1540 | 12115 | 10017 | $0.0343 | fits | 10/10 | 91 |
| page-17 | fits | 10/10 | 29.78 | 741 | 5269 | 4191 | $0.0150 | none | 0/10 | 208 |
| page-18 | fits | 10/10 | 18.36 | 741 | 3444 | 2553 | $0.0100 | none | 0/10 | 119 |
| page-19 | fits | 10/10 | 30.02 | 794 | 5850 | 4687 | $0.0166 | none | 0/10 | 110 |
| page-20 | none | 0/0 | 107.84 | 1482 | 36000 | 36000 | $0.0987 | none | 0/0 | 209 |
| page-21 | fits | 10/10 | 38.20 | 1476 | 12069 | 9655 | $0.0341 | none | 0/10 | 85 |
| page-22 | fits | 3/3 | 32.93 | 728 | 5802 | 4871 | $0.0164 | fits | 3/3 | 62 |
| page-23 | right | 0/0 | 0.00 | 0 | 0 | 0 | $0.000000 | right | 0/0 | 0 |
| page-24 | fits | 10/10 | 101.56 | 2479 | 22501 | 19713 | $0.0632 | none | 0/10 | 212 |
| page-25 | fits | 7/7 | 14.57 | 727 | 2586 | 1445 | $0.007709 | fits | 7/7 | 50 |
| page-26 | fits | 10/10 | 20.30 | 782 | 3492 | 2333 | $0.0102 | none | 0/10 | 64 |
| page-27 | fits | 10/10 | 37.57 | 741 | 6535 | 5487 | $0.0184 | none | 0/10 | 117 |
| page-28 | none | 0/0 | 103.94 | 1490 | 30622 | 28961 | $0.0842 | none | 0/0 | 119 |
| page-29 | fits | 10/10 | 25.14 | 741 | 4774 | 3828 | $0.0136 | fits | 10/10 | 108 |
| page-30 | fits | 10/10 | 26.95 | 782 | 5209 | 4094 | $0.0148 | none | 0/10 | 59 |
| page-31 | fits | 10/10 | 30.70 | 796 | 5652 | 4173 | $0.0161 | fits | 10/10 | 88 |
| page-32 | right | 0/0 | 0.00 | 0 | 0 | 0 | $0.000000 | right | 0/0 | 0 |
| page-33 | none | 0/0 | 114.11 | 1482 | 31101 | 30154 | $0.0855 | none | 0/0 | 201 |
| page-34 | fits | 10/10 | 14.55 | 718 | 2246 | 1499 | $0.006782 | fits | 10/10 | 85 |
| photo-11 | fits | 10/10 | 1202.04 | 3309 | 2999 | 1995 | $0.0114 | fits | 10/10 | 124 |
| photo-12 | fits | 4/10 | 40.71 | 3382 | 7296 | 5884 | $0.0231 | fits | 10/10 | 119 |
| photo-13 | fits | 10/10 | 27.58 | 3306 | 4449 | 3167 | $0.0153 | fits | 10/10 | 121 |
| photo-14 | none | 0/10 | 105.87 | 5249 | 36179 | 35223 | $0.1029 | fits | 10/10 | 212 |
| photo-15 | fits | 10/10 | 22.74 | 3322 | 3895 | 2772 | $0.0138 | fits | 10/10 | 242 |
| photo-16 | fits | 10/10 | 47.92 | 3306 | 8153 | 6956 | $0.0253 | fits | 10/10 | 209 |
| photo-17 | fits | 10/10 | 19.73 | 3322 | 3416 | 2088 | $0.0125 | fits | 10/10 | 137 |
| photo-18 | nearly | 10/10 | 156.96 | 9567 | 46100 | 41516 | $0.1340 | fits | 10/10 | 222 |
| photo-19 | none | 0/10 | 64.11 | 5249 | 14322 | 12603 | $0.0439 | fits | 10/10 | 150 |
| photo-20 | fits | 10/10 | 46.84 | 5249 | 14235 | 11499 | $0.0437 | fits | 10/10 | 243 |
| **Total** | — | — | **3561.03** | **80505** | **549635** | **495604** | **$1.5645** | — | — | **5719** |

29 questions were cancelled; the service may bill tokens written before cancellation, which are not available in the saved replies.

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
- **photo-12**: Step 5 fits 4/10: 6.3 + 4.99: expected 10.102, predicted 11.02; 4.9 + 4.2: expected 8.11, predicted 9.1; 7.4 + 7.7: expected 14.11, predicted 15.1; 7.9 + 9.2: expected 16.11, predicted 17.1; 4.36 + 4.44: expected 8.80, predicted 8.8; 6.7 + 3.7: expected 9.14, predicted 10.4. Textbook fits 10/10.
- **photo-14**: Step 5 none 0/10: 555 - 329: expected 234, predicted nothing; 944 - 625: expected 321, predicted nothing; 538 - 489: expected 51, predicted nothing; 754 - 357: expected 403, predicted nothing; 860 - 734: expected 134, predicted nothing; 630 - 521: expected 111, predicted nothing; 434 - 186: expected 252, predicted nothing; 544 - 156: expected 392, predicted nothing; 971 - 364: expected 613, predicted nothing; 620 - 319: expected 319, predicted nothing. Textbook fits 10/10.
- **photo-18**: Step 5 nearly 10/10. Textbook fits 10/10.
- **photo-19**: Step 5 none 0/10: 16 + 65: expected 711, predicted nothing; 29 + 51: expected 710, predicted nothing; 84 + 87: expected 1611, predicted nothing; 54 + 88: expected 1312, predicted nothing; 58 + 48: expected 916, predicted nothing; 24 + 37: expected 511, predicted nothing; 57 + 26: expected 713, predicted nothing; 49 + 87: expected 1216, predicted nothing; 49 + 68: expected 1017, predicted nothing; 65 + 97: expected 1512, predicted nothing. Textbook fits 10/10.
- **page-01** (no single rule): Step 5 said none, textbook said nearly; expected no single rule.
- **page-15** (no single rule): Step 5 said none, textbook said nearly; expected no single rule.
- **photo-14 reading**: 1 misread answer(s), 0 marked unsure; the uncorrected reading scored 0/10.
- **photo-18 reading**: 2 misread answer(s), 0 marked unsure; the uncorrected reading scored 10/10.
- **photo-19 reading**: 5 misread answer(s), 0 marked unsure; the uncorrected reading scored 0/10.
