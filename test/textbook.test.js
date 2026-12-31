import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { textbook } from '../bench/textbook.js';
import { runFunction } from '../lib/sandbox.js';
import { diagnoseTextbook, textbookCandidates } from '../bench/textbook-adapter.js';
import { secondPassExamples } from './textbook-examples.js';
import { thirdPassExamples } from './textbook-third-pass-examples.js';

// Expected answers were worked out from each stated rule, not from another rule.
const examples = {
  "sub-add": [
    [
      "503 - 195",
      "698"
    ],
    [
      "47 - 28",
      "75"
    ]
  ],
  "sub-copy-smaller-column": [
    [
      "52 - 38",
      "28"
    ],
    [
      "503 - 195",
      "495"
    ]
  ],
  "sub-column-smaller-larger": [
    [
      "52 - 38",
      "26"
    ],
    [
      "503 - 195",
      "492"
    ]
  ],
  "sub-reverse-answer": [
    [
      "52 - 38",
      "41"
    ],
    [
      "503 - 195",
      "803"
    ]
  ],
  "sub-one-too-large": [
    [
      "52 - 38",
      "15"
    ],
    [
      "503 - 195",
      "309"
    ]
  ],
  "sub-borrow-no-decrement": [
    [
      "52 - 38",
      "24"
    ],
    [
      "503 - 195",
      "418"
    ]
  ],
  "sub-borrow-only-once": [
    [
      "110 - 11",
      "199"
    ],
    [
      "110 - 12",
      "198"
    ]
  ],
  "sub-borrow-decrement-leftmost-only": [
    [
      "503 - 195",
      "318"
    ],
    [
      "704 - 158",
      "556"
    ]
  ],
  "sub-add-borrow-decrement": [
    [
      "52 - 38",
      "34"
    ],
    [
      "503 - 195",
      "528"
    ]
  ],
  "sub-add-borrow-decrement-no-carry": [
    [
      "92 - 5",
      "7"
    ],
    [
      "52 - 38",
      "34"
    ]
  ],
  "sub-borrow-from-one-is-nine": [
    [
      "10 - 1",
      "99"
    ],
    [
      "12 - 3",
      "99"
    ]
  ],
  "sub-borrow-from-one-is-ten": [
    [
      "10 - 1",
      "109"
    ],
    [
      "12 - 3",
      "109"
    ]
  ],
  "sub-borrow-zero-stop": [
    [
      "100 - 1",
      "199"
    ],
    [
      "200 - 1",
      "299"
    ]
  ],
  "sub-borrow-zero-ten": [
    [
      "100 - 1",
      "1109"
    ],
    [
      "100 - 2",
      "1108"
    ]
  ],
  "sub-borrow-across-zero": [
    [
      "503 - 105",
      "298"
    ],
    [
      "303 - 105",
      "98"
    ]
  ],
  "sub-zero-as-ten-and-continue": [
    [
      "503 - 105",
      "3108"
    ],
    [
      "303 - 105",
      "1108"
    ]
  ],
  "sub-borrow-from-bottom": [
    [
      "52 - 38",
      "34"
    ],
    [
      "51 - 27",
      "44"
    ]
  ],
  "sub-double-decrement-one": [
    [
      "110 - 11",
      "89"
    ],
    [
      "210 - 11",
      "189"
    ]
  ],
  "sub-treat-zero-nine": [
    [
      "100 - 1",
      "198"
    ],
    [
      "200 - 1",
      "298"
    ]
  ],
  "sub-equal-nine-decrement": [
    [
      "53 - 33",
      "19"
    ],
    [
      "63 - 43",
      "19"
    ]
  ],
  "sub-once-borrow-always-borrow": [
    [
      "52 - 38",
      "114"
    ],
    [
      "51 - 27",
      "124"
    ]
  ],
  "sub-smaller-larger-with-borrow": [
    [
      "52 - 38",
      "16"
    ],
    [
      "503 - 195",
      "302"
    ]
  ],
  "sub-equal-after-borrow-one": [
    [
      "303 - 105",
      "218"
    ],
    [
      "110 - 11",
      "119"
    ]
  ],
  "sub-borrow-skip-equal": [
    [
      "513 - 118",
      "405"
    ],
    [
      "110 - 11",
      "109"
    ]
  ],
  "sub-nine-as-one-after-borrow": [
    [
      "10 - 9",
      "9"
    ],
    [
      "11 - 9",
      "10"
    ]
  ],
  "sub-ignore-leftmost-one": [
    [
      "123 - 45",
      "-22"
    ],
    [
      "156 - 78",
      "-22"
    ]
  ],
  "sub-units-add-decrement": [
    [
      "52 - 39",
      "21"
    ],
    [
      "47 - 28",
      "25"
    ]
  ],
  "sub-units-add-no-decrement": [
    [
      "52 - 38",
      "30"
    ],
    [
      "47 - 28",
      "35"
    ]
  ],
  "sub-units-one-too-large": [
    [
      "52 - 38",
      "15"
    ],
    [
      "47 - 28",
      "20"
    ]
  ],
  "sub-units-write-bottom": [
    [
      "52 - 38",
      "18"
    ],
    [
      "47 - 28",
      "18"
    ]
  ],
  "sub-zero-bottom-decrements": [
    [
      "10 - 10",
      "90"
    ],
    [
      "11 - 10",
      "91"
    ]
  ],
  "sub-borrow-add-digits": [
    [
      "52 - 38",
      "110"
    ],
    [
      "47 - 28",
      "115"
    ]
  ],
  "sub-zero-over-zero-borrow": [
    [
      "200 - 101",
      "9"
    ],
    [
      "503 - 105",
      "308"
    ]
  ],
  "sub-reversed-operands": [
    [
      "52 - 38",
      "-14"
    ],
    [
      "503 - 195",
      "-308"
    ]
  ],
  "sub-add-back": [
    [
      "52 - 38",
      "52"
    ],
    [
      "503 - 195",
      "503"
    ]
  ],
  "sub-digit-sum": [
    [
      "52 - 38",
      "5"
    ],
    [
      "503 - 195",
      "11"
    ]
  ],
  "sub-ten-too-large": [
    [
      "52 - 38",
      "24"
    ],
    [
      "503 - 195",
      "318"
    ]
  ],
  "sub-zero-minus-bottom": [
    [
      "52 - 38",
      "24"
    ],
    [
      "503 - 195",
      "498"
    ]
  ],
  "add-no-carry": [
    [
      "10 + 190",
      "1100"
    ],
    [
      "468 + 275",
      "61313"
    ]
  ],
  "add-carry-to-ones": [
    [
      "11 + 29",
      "41"
    ],
    [
      "468 + 275",
      "744"
    ]
  ],
  "add-carry-full-column": [
    [
      "11 + 29",
      "130"
    ],
    [
      "468 + 275",
      "863"
    ]
  ],
  "add-carry-twice": [
    [
      "11 + 29",
      "50"
    ],
    [
      "468 + 275",
      "753"
    ]
  ],
  "add-carry-ten": [
    [
      "11 + 29",
      "130"
    ],
    [
      "468 + 275",
      "833"
    ]
  ],
  "add-left-align": [
    [
      "10 + 1",
      "20"
    ],
    [
      "23 + 456",
      "686"
    ]
  ],
  "add-digit-sum": [
    [
      "10 + 1",
      "2"
    ],
    [
      "468 + 275",
      "32"
    ]
  ],
  "add-reverse-second": [
    [
      "10 + 15",
      "61"
    ],
    [
      "468 + 275",
      "1040"
    ]
  ],
  "add-reverse-result": [
    [
      "10 + 8",
      "81"
    ],
    [
      "468 + 275",
      "347"
    ]
  ],
  "add-one-too-large": [
    [
      "10 + 1",
      "12"
    ],
    [
      "468 + 275",
      "744"
    ]
  ],
  "add-ten-too-large": [
    [
      "10 + 1",
      "21"
    ],
    [
      "468 + 275",
      "753"
    ]
  ],
  "add-double-ones": [
    [
      "10 + 1",
      "12"
    ],
    [
      "468 + 275",
      "756"
    ]
  ],
  "add-ignore-tens": [
    [
      "10 + 1",
      "1"
    ],
    [
      "468 + 275",
      "13"
    ]
  ],
  "add-carry-to-hundreds": [
    [
      "11 + 29",
      "140"
    ],
    [
      "468 + 275",
      "843"
    ]
  ],
  "add-column-reversal": [
    [
      "10 + 8",
      "81"
    ],
    [
      "468 + 275",
      "13136"
    ]
  ],
  "add-ignore-hundreds-carry": [
    [
      "10 + 92",
      "2"
    ],
    [
      "468 + 275",
      "643"
    ]
  ],
  "mul-add": [
    [
      "47 x 6",
      "53"
    ],
    [
      "28 x 3",
      "31"
    ]
  ],
  "mul-no-carry": [
    [
      "47 x 6",
      "2442"
    ],
    [
      "38 x 4",
      "1232"
    ]
  ],
  "mul-carry-to-ones": [
    [
      "47 x 6",
      "2446"
    ],
    [
      "38 x 4",
      "1235"
    ]
  ],
  "mul-carry-twice": [
    [
      "47 x 6",
      "286"
    ],
    [
      "38 x 4",
      "155"
    ]
  ],
  "mul-carry-full-product": [
    [
      "47 x 6",
      "662"
    ],
    [
      "38 x 4",
      "442"
    ]
  ],
  "mul-partial-products-not-shifted": [
    [
      "47 x 6",
      "66"
    ],
    [
      "38 x 4",
      "44"
    ]
  ],
  "mul-reverse-multiplicand": [
    [
      "47 x 6",
      "444"
    ],
    [
      "38 x 4",
      "332"
    ]
  ],
  "mul-digit-product": [
    [
      "47 x 6",
      "168"
    ],
    [
      "38 x 4",
      "96"
    ]
  ],
  "mul-reverse-result": [
    [
      "38 x 4",
      "251"
    ],
    [
      "47 x 7",
      "923"
    ]
  ],
  "mul-repeated-addition-short": [
    [
      "47 x 6",
      "235"
    ],
    [
      "38 x 4",
      "114"
    ]
  ],
  "mul-repeated-addition-long": [
    [
      "47 x 6",
      "329"
    ],
    [
      "38 x 4",
      "190"
    ]
  ],
  "mul-ignore-tens": [
    [
      "47 x 6",
      "42"
    ],
    [
      "38 x 4",
      "32"
    ]
  ],
  "frac-add-all": [
    [
      "1/2 + 1/3",
      "2/5"
    ],
    [
      "2/5 + 1/3",
      "3/8"
    ]
  ],
  "frac-numerators-first-denominator": [
    [
      "1/2 + 1/3",
      "2/2"
    ],
    [
      "2/5 + 1/3",
      "3/5"
    ]
  ],
  "frac-denominators-first-numerator": [
    [
      "1/2 + 1/3",
      "1/5"
    ],
    [
      "2/5 + 1/3",
      "2/8"
    ]
  ],
  "frac-product-denominator-original-numerators": [
    [
      "1/2 + 1/3",
      "2/6"
    ],
    [
      "2/5 + 1/3",
      "3/15"
    ]
  ],
  "frac-larger-denominator": [
    [
      "1/2 + 1/3",
      "2/3"
    ],
    [
      "2/5 + 1/3",
      "3/5"
    ]
  ],
  "frac-smaller-denominator": [
    [
      "1/2 + 1/3",
      "2/2"
    ],
    [
      "2/5 + 1/3",
      "3/3"
    ]
  ],
  "frac-cross-add": [
    [
      "1/2 + 1/3",
      "4/3"
    ],
    [
      "2/5 + 1/3",
      "5/6"
    ]
  ],
  "frac-multiply-numerators": [
    [
      "1/2 + 1/3",
      "1/5"
    ],
    [
      "2/5 + 1/3",
      "2/8"
    ]
  ],
  "frac-subtract": [
    [
      "1/2 + 1/3",
      "1/6"
    ],
    [
      "2/5 + 1/3",
      "1/15"
    ]
  ],
  "frac-invert-second": [
    [
      "1/2 + 1/3",
      "7/2"
    ],
    [
      "2/5 + 1/3",
      "17/5"
    ]
  ],
  "frac-leave-unsimplified": [
    [
      "1/2 + 1/4",
      "6/8"
    ],
    [
      "1/3 + 1/6",
      "9/18"
    ]
  ],
  "frac-equal-denominators-add-denominators": [
    [
      "1/2 + 1/2",
      "2/4"
    ],
    [
      "2/5 + 3/5",
      "5/10"
    ]
  ],
  "dec-remove-points": [
    [
      "3.5 + 1.25",
      "160"
    ],
    [
      "0.4 + 0.25",
      "29"
    ]
  ],
  "dec-scaled-integer-answer": [
    [
      "3.5 + 1.25",
      "475"
    ],
    [
      "0.4 + 0.25",
      "65"
    ]
  ],
  "dec-fractional-parts-no-carry": [
    [
      "0.8 + 0.7",
      "0.15"
    ],
    [
      "0.8 + 0.75",
      "0.155"
    ]
  ],
  "dec-only-tenths": [
    [
      "3.5 + 1.25",
      "4.8"
    ],
    [
      "0.15 + 0.25",
      "0.5"
    ]
  ],
  "dec-subtract": [
    [
      "3.5 + 1.25",
      "2.25"
    ],
    [
      "1.2 + 0.4",
      "0.8"
    ]
  ],
  "dec-reverse-result": [
    [
      "3.5 + 1.25",
      "57.4"
    ],
    [
      "0.1 + 0.2",
      "3.0"
    ]
  ],
  "dec-one-tenth-too-large": [
    [
      "3.5 + 1.25",
      "4.85"
    ],
    [
      "0.1 + 0.2",
      "0.4"
    ]
  ],
  "dec-ignore-whole-parts": [
    [
      "3.5 + 1.25",
      "0.75"
    ],
    [
      "1.2 + 0.4",
      "0.6"
    ]
  ],
  "cmp-more-decimal-places": [
    [
      "0.4 or 0.35",
      "0.35"
    ],
    [
      "0.7 or 0.65",
      "0.65"
    ]
  ],
  "cmp-fewer-decimal-places": [
    [
      "0.3 or 0.35",
      "0.3"
    ],
    [
      "0.6 or 0.65",
      "0.6"
    ]
  ],
  "cmp-remove-points": [
    [
      "0.4 or 0.35",
      "0.35"
    ],
    [
      "0.7 or 0.65",
      "0.65"
    ]
  ],
  "cmp-first-fraction-digit-only": [
    [
      "0.3 or 1.2",
      "0.3"
    ],
    [
      "0.9 or 10.1",
      "0.9"
    ]
  ],
  "cmp-last-digit": [
    [
      "0.4 or 0.35",
      "0.35"
    ],
    [
      "0.7 or 0.75",
      "0.7"
    ]
  ],
  "cmp-digit-sum-larger": [
    [
      "0.4 or 0.35",
      "0.35"
    ],
    [
      "0.7 or 0.65",
      "0.65"
    ]
  ],
  "cmp-digit-sum-smaller": [
    [
      "0.9 or 0.11",
      "0.11"
    ],
    [
      "0.8 or 0.12",
      "0.12"
    ]
  ],
  "cmp-always-left": [
    [
      "0.35 or 0.4",
      "0.35"
    ],
    [
      "0.65 or 0.7",
      "0.65"
    ]
  ],
  "round-down": [
    [
      "45",
      "40"
    ],
    [
      "46",
      "40"
    ]
  ],
  "round-up": [
    [
      "41",
      "50"
    ],
    [
      "42",
      "50"
    ]
  ],
  "round-by-tens-digit": [
    [
      "47",
      "40"
    ],
    [
      "39",
      "30"
    ]
  ],
  "round-hundred": [
    [
      "47",
      "0"
    ],
    [
      "149",
      "100"
    ]
  ],
  "round-one": [
    [
      "47",
      "47"
    ],
    [
      "149",
      "149"
    ]
  ],
  "round-half-down": [
    [
      "45",
      "40"
    ],
    [
      "75",
      "70"
    ]
  ],
  "round-by-digit-sum": [
    [
      "14",
      "20"
    ],
    [
      "23",
      "30"
    ]
  ],
  "round-by-units-parity": [
    [
      "41",
      "50"
    ],
    [
      "43",
      "50"
    ]
  ],
  "order-left-to-right": [
    [
      "2 + 3 x 4",
      "20"
    ],
    [
      "5 + 2 x 3",
      "21"
    ]
  ],
  "order-addition-first": [
    [
      "2 + 3 x 4",
      "20"
    ],
    [
      "2 x 3 + 4",
      "14"
    ]
  ],
  "order-add-all": [
    [
      "2 + 3 x 4",
      "9"
    ],
    [
      "2 x 3 + 4",
      "9"
    ]
  ],
  "order-multiply-all": [
    [
      "2 + 3 x 4",
      "24"
    ],
    [
      "2 x 3 + 4",
      "24"
    ]
  ],
  "order-first-operation-only": [
    [
      "2 + 3 x 4",
      "5"
    ],
    [
      "2 x 3 + 4",
      "6"
    ]
  ],
  "order-last-operation-only": [
    [
      "2 + 3 x 4",
      "12"
    ],
    [
      "2 x 3 + 4",
      "7"
    ]
  ],
  "order-outer-product-middle-sum": [
    [
      "5 + 2 x 3",
      "17"
    ],
    [
      "3 + 4 x 2",
      "10"
    ]
  ],
  "order-multiplication-only": [
    [
      "2 + 3 x 4",
      "12"
    ],
    [
      "2 x 3 + 4",
      "6"
    ]
  ],
  "clock-no-carry": [
    [
      "3:45 + 30",
      "3:75"
    ],
    [
      "2:50 + 20",
      "2:70"
    ]
  ],
  "clock-minutes-to-hour": [
    [
      "3:45 + 30",
      "33:45"
    ],
    [
      "2:50 + 20",
      "22:50"
    ]
  ],
  "clock-return-start": [
    [
      "3:45 + 30",
      "3:45"
    ],
    [
      "2:50 + 20",
      "2:50"
    ]
  ],
  "clock-subtract-minutes": [
    [
      "3:45 + 30",
      "3:15"
    ],
    [
      "2:50 + 20",
      "2:30"
    ]
  ],
  "clock-hour-up-raw-minutes": [
    [
      "3:45 + 30",
      "4:75"
    ],
    [
      "2:50 + 20",
      "3:70"
    ]
  ],
  "clock-hundred-minute-cycle": [
    [
      "3:45 + 30",
      "3:75"
    ],
    [
      "2:50 + 20",
      "2:70"
    ]
  ],
  "clock-rollover-keeps-minutes": [
    [
      "3:45 + 30",
      "4:45"
    ],
    [
      "2:50 + 20",
      "3:50"
    ]
  ],
  "clock-add-to-both-fields": [
    [
      "3:45 + 30",
      "33:75"
    ],
    [
      "2:50 + 20",
      "22:70"
    ]
  ],
  "clock-double-rollover": [
    [
      "3:45 + 30",
      "5:15"
    ],
    [
      "2:50 + 20",
      "4:10"
    ]
  ],
  "words-sum": [
    [
      "three hundred five",
      "8"
    ],
    [
      "one hundred twenty",
      "21"
    ]
  ],
  "words-concatenate-ends": [
    [
      "three hundred five",
      "35"
    ],
    [
      "forty-two",
      "402"
    ]
  ],
  "words-hundred-as-ten": [
    [
      "three hundred five",
      "35"
    ],
    [
      "one hundred twenty",
      "30"
    ]
  ],
  "words-hundred-as-thousand": [
    [
      "three hundred five",
      "3005"
    ],
    [
      "one hundred twenty",
      "1020"
    ]
  ],
  "words-reverse-answer": [
    [
      "three hundred five",
      "503"
    ],
    [
      "forty-two",
      "24"
    ]
  ],
  "words-last-only": [
    [
      "three hundred five",
      "5"
    ],
    [
      "forty-two",
      "2"
    ]
  ],
  "words-first-only": [
    [
      "three hundred five",
      "3"
    ],
    [
      "forty-two",
      "40"
    ]
  ],
  "words-product": [
    [
      "three hundred five",
      "15"
    ],
    [
      "forty-two",
      "80"
    ]
  ],
  "words-subtract-ends": [
    [
      "three hundred five",
      "-2"
    ],
    [
      "forty-two",
      "38"
    ]
  ],
  "words-ignore-tens": [
    [
      "forty-two",
      "2"
    ],
    [
      "one hundred twenty",
      "100"
    ]
  ],
  "plural-always-s": [
    [
      "baby",
      "babys"
    ],
    [
      "bus",
      "buss"
    ]
  ],
  "plural-always-es": [
    [
      "baby",
      "babyes"
    ],
    [
      "toy",
      "toyes"
    ]
  ],
  "plural-always-ies": [
    [
      "toy",
      "toies"
    ],
    [
      "cat",
      "caties"
    ]
  ],
  "plural-unchanged": [
    [
      "baby",
      "baby"
    ],
    [
      "toy",
      "toy"
    ]
  ],
  "plural-double-final": [
    [
      "baby",
      "babyys"
    ],
    [
      "toy",
      "toyys"
    ]
  ],
  "plural-drop-final": [
    [
      "baby",
      "babs"
    ],
    [
      "toy",
      "tos"
    ]
  ],
  "plural-y-always-ies": [
    [
      "toy",
      "toies"
    ],
    [
      "key",
      "keies"
    ]
  ],
  "plural-y-always-ys": [
    [
      "baby",
      "babys"
    ],
    [
      "lady",
      "ladys"
    ]
  ],
  "plural-f-always-ves": [
    [
      "roof",
      "rooves"
    ],
    [
      "chief",
      "chieves"
    ]
  ],
  "plural-twice": [
    [
      "baby",
      "babiess"
    ],
    [
      "toy",
      "toyss"
    ]
  ],
  "plural-irregular-regular": [
    [
      "child",
      "childs"
    ],
    [
      "man",
      "mans"
    ]
  ],
  "plural-s-ending-adds-s": [
    [
      "bus",
      "buss"
    ],
    [
      "class",
      "classs"
    ]
  ],
  "plural-ch-sh-add-s": [
    [
      "church",
      "churchs"
    ],
    [
      "brush",
      "brushs"
    ]
  ],
  "past-always-ed": [
    [
      "try",
      "tryed"
    ],
    [
      "go",
      "goed"
    ]
  ],
  "past-always-d": [
    [
      "try",
      "tryd"
    ],
    [
      "play",
      "playd"
    ]
  ],
  "past-double-final-ed": [
    [
      "open",
      "openned"
    ],
    [
      "work",
      "workked"
    ]
  ],
  "past-y-always-ied": [
    [
      "play",
      "plaied"
    ],
    [
      "pay",
      "paied"
    ]
  ],
  "past-vowel-y-unchanged": [
    [
      "play",
      "play"
    ],
    [
      "pay",
      "pay"
    ]
  ],
  "past-drop-e-add-ed": [
    [
      "see",
      "seed"
    ],
    [
      "make",
      "maked"
    ]
  ],
  "past-drop-final-add-ed": [
    [
      "try",
      "tred"
    ],
    [
      "play",
      "plaed"
    ]
  ],
  "past-unchanged": [
    [
      "try",
      "try"
    ],
    [
      "go",
      "go"
    ]
  ],
  "past-add-t": [
    [
      "try",
      "tryt"
    ],
    [
      "go",
      "got"
    ]
  ],
  "past-add-s": [
    [
      "try",
      "trys"
    ],
    [
      "play",
      "plays"
    ]
  ],
  "past-vowel-change-only": [
    [
      "try",
      "trye"
    ],
    [
      "go",
      "goe"
    ]
  ],
  "past-double-after-long-vowel": [
    [
      "rain",
      "rainned"
    ],
    [
      "wait",
      "waitted"
    ]
  ],
  "article-always-a": [
    [
      "hour",
      "a"
    ],
    [
      "honest",
      "a"
    ]
  ],
  "article-always-an": [
    [
      "house",
      "an"
    ],
    [
      "horse",
      "an"
    ]
  ],
  "article-spelling-vowel": [
    [
      "hour",
      "a"
    ],
    [
      "honest",
      "a"
    ]
  ],
  "article-silent-h-as-consonant": [
    [
      "hour",
      "a"
    ],
    [
      "honest",
      "a"
    ]
  ],
  "article-pronounced-h-as-silent": [
    [
      "house",
      "an"
    ],
    [
      "horse",
      "an"
    ]
  ],
  "article-all-u-an": [
    [
      "university",
      "an"
    ],
    [
      "unit",
      "an"
    ]
  ],
  "article-no-u-an": [
    [
      "umbrella",
      "a"
    ],
    [
      "uncle",
      "a"
    ]
  ],
  "article-final-letter-vowel": [
    [
      "hour",
      "a"
    ],
    [
      "honest",
      "a"
    ]
  ],
  ...secondPassExamples,
  ...thirdPassExamples
};

const thirty = {
  "subtraction": [
    "101 - 12",
    "110 - 19",
    "100 - 10",
    "100 - 1",
    "90 - 1",
    "52 - 38",
    "503 - 195",
    "807 - 83",
    "700 - 681",
    "902 - 145",
    "214 - 56",
    "640 - 360",
    "833 - 27",
    "400 - 162",
    "450 - 221",
    "105 - 89",
    "210 - 111",
    "196 - 67",
    "7 - 1",
    "14 - 12",
    "21 - 23",
    "35 - 34",
    "49 - 45",
    "56 - 12",
    "62 - 58",
    "73 - 28",
    "84 - 59",
    "91 - 77",
    "308 - 122",
    "999 - 999"
  ],
  "addition": [
    "158 + 58",
    "10 + 999",
    "47 + 38",
    "99 + 24",
    "168 + 275",
    "257 + 619",
    "864 + 509",
    "379 + 795",
    "625 + 419",
    "525 + 817",
    "662 + 480",
    "497 + 244",
    "748 + 732",
    "0 + 0",
    "1 + 1",
    "7 + 9",
    "18 + 24",
    "47 + 58",
    "105 + 158",
    "234 + 508",
    "999 + 1",
    "456 + 789",
    "128 + 235",
    "167 + 285",
    "900 + 100",
    "509 + 491",
    "777 + 222",
    "345 + 678",
    "812 + 367",
    "279 + 881"
  ],
  "multiplication": [
    "145 x 12",
    "105 x 3",
    "47 x 6",
    "38 x 4",
    "123 x 4",
    "234 x 4",
    "256 x 4",
    "0 x 8",
    "7 x 0",
    "7 x 1",
    "12 x 34",
    "23 x 14",
    "28 x 45",
    "47 x 9",
    "99 x 9",
    "111 x 7",
    "234 x 6",
    "145 x 3",
    "999 x 9",
    "21 x 12",
    "14 x 23",
    "105 x 12",
    "508 x 4",
    "902 x 5",
    "36 x 7",
    "81 x 8",
    "53 x 6",
    "64 x 9",
    "27 x 4",
    "88 x 6"
  ],
  "adding fractions": [
    "3/4 + 4/6",
    "0/3 + 0/2",
    "0/2 + 0/2",
    "0/2 + 0/3",
    "0/2 + 0/4",
    "0/2 + 0/5",
    "0/2 + 0/6",
    "0/2 + 0/8",
    "0/2 + 1/2",
    "0/2 + 1/3",
    "0/2 + 1/4",
    "0/2 + 1/5",
    "0/2 + 1/6",
    "0/2 + 1/8",
    "0/2 + 2/3",
    "0/2 + 2/4",
    "0/2 + 2/5",
    "0/2 + 2/6",
    "0/2 + 2/8",
    "0/2 + 3/4",
    "0/2 + 3/5",
    "0/2 + 3/6",
    "0/2 + 3/8",
    "0/2 + 4/5",
    "0/2 + 4/6",
    "0/2 + 4/8",
    "0/2 + 5/6",
    "0/2 + 5/8",
    "0/3 + 0/3",
    "0/3 + 0/4"
  ],
  "adding decimals": [
    "10.2 + 0.95",
    "12.345 + 0.67",
    "0.0 + 0.0",
    "0.0 + 0.1",
    "0.0 + 0.2",
    "0.0 + 0.3",
    "0.0 + 0.4",
    "0.0 + 0.5",
    "0.0 + 0.6",
    "0.0 + 0.7",
    "0.0 + 0.8",
    "0.0 + 0.9",
    "0.0 + 0.10",
    "0.0 + 0.12",
    "0.0 + 0.15",
    "0.0 + 0.20",
    "0.0 + 0.25",
    "0.0 + 0.35",
    "0.0 + 0.50",
    "0.0 + 0.60",
    "0.0 + 0.75",
    "0.0 + 0.95",
    "0.0 + 0.99",
    "0.0 + 1.0",
    "0.0 + 1.1",
    "0.0 + 1.2",
    "0.0 + 1.3",
    "0.0 + 1.4",
    "0.0 + 1.5",
    "0.0 + 1.6"
  ],
  "which decimal is larger": [
    "0.12 or 0.120",
    "0.40 or 1.0",
    "5.0 or 0.120",
    "10.35 or 9.120",
    "10.2 or 0.35",
    "0.05 or 0.0",
    "0.35 or 9.0",
    "0.05 or 0.12",
    "0.120 or 0.12",
    "10.0 or 0.0",
    "0.0 or 0.12",
    "0.0 or 0.35",
    "0.0 or 0.40",
    "0.0 or 0.55",
    "0.0 or 0.60",
    "0.0 or 0.99",
    "0.0 or 0.120",
    "0.0 or 1.0",
    "0.0 or 1.05",
    "0.0 or 1.12",
    "0.0 or 1.35",
    "0.0 or 1.40",
    "0.0 or 1.55",
    "0.0 or 1.60",
    "0.0 or 1.99",
    "0.0 or 1.120",
    "0.0 or 2.0",
    "0.0 or 2.05",
    "0.0 or 2.12",
    "0.0 or 2.35"
  ],
  "round to the nearest ten": [
    "26",
    "5",
    "50",
    "1",
    "55",
    "0",
    "4",
    "6",
    "9",
    "10",
    "14",
    "15",
    "16",
    "24",
    "25",
    "45",
    "46",
    "49",
    "51",
    "56",
    "94",
    "95",
    "96",
    "99",
    "100",
    "104",
    "105",
    "106",
    "114",
    "115"
  ],
  "round to the nearest hundred": [
    "151",
    "5",
    "650",
    "10",
    "0",
    "45",
    "94",
    "150",
    "1",
    "4",
    "6",
    "9",
    "14",
    "15",
    "16",
    "24",
    "40",
    "26",
    "46",
    "49",
    "50",
    "51",
    "55",
    "56",
    "95",
    "96",
    "99",
    "100",
    "104",
    "105"
  ],
  "work it out": [
    "2 x 6 + 5",
    "1 + 1 x 1",
    "1 + 1 + 1",
    "1 x 1 + 1",
    "1 x 1 x 1",
    "1 + 1 + 2",
    "1 + 1 x 2",
    "1 x 1 + 2",
    "1 x 1 x 2",
    "1 + 1 + 3",
    "1 + 1 x 3",
    "1 x 1 + 3",
    "1 x 1 x 3",
    "1 + 1 + 4",
    "1 + 1 x 4",
    "1 x 1 + 4",
    "1 x 1 x 4",
    "1 + 1 + 5",
    "1 + 1 x 5",
    "1 x 1 + 5",
    "1 x 1 x 5",
    "1 + 1 + 6",
    "1 + 1 x 6",
    "1 x 1 + 6",
    "1 x 1 x 6",
    "1 + 1 + 7",
    "1 + 1 x 7",
    "1 x 1 + 7",
    "1 x 1 x 7",
    "1 + 1 + 8"
  ],
  "the time after so many minutes": [
    "13:05 + 95",
    "1:00 + 0",
    "1:00 + 5",
    "1:00 + 10",
    "1:00 + 15",
    "1:00 + 20",
    "1:00 + 30",
    "1:00 + 35",
    "1:00 + 40",
    "1:00 + 45",
    "1:00 + 50",
    "1:00 + 60",
    "1:00 + 65",
    "1:00 + 75",
    "1:00 + 95",
    "1:00 + 120",
    "1:05 + 0",
    "1:05 + 5",
    "1:05 + 10",
    "1:05 + 15",
    "1:05 + 20",
    "1:05 + 30",
    "1:05 + 35",
    "1:05 + 40",
    "1:05 + 45",
    "1:05 + 50",
    "1:05 + 60",
    "1:05 + 65",
    "1:05 + 75",
    "1:05 + 95"
  ],
  "write the number in digits": [
    "five hundred sixty-seven",
    "forty-two",
    "nineteen",
    "three hundred five",
    "one hundred twenty",
    "nine hundred ninety-nine",
    "two thousand three hundred four",
    "sixty-eight",
    "seven hundred eleven",
    "twenty-five",
    "one hundred one",
    "eight hundred eighty-eight",
    "thirty-three",
    "two hundred",
    "one thousand one",
    "four hundred forty-four",
    "twelve",
    "five thousand six hundred seventy-eight",
    "six hundred six",
    "seventy-seven",
    "three thousand two hundred ten",
    "nine hundred",
    "eleven",
    "forty",
    "one hundred ninety-nine",
    "two thousand two",
    "eighteen",
    "five hundred five",
    "sixty-one",
    "seven hundred seventy"
  ],
  "plural of the word": [
    "mouse",
    "baby",
    "fish",
    "toy",
    "bus",
    "child",
    "church",
    "cat",
    "box",
    "brush",
    "man",
    "woman",
    "person",
    "goose",
    "foot",
    "tooth",
    "sheep",
    "ox",
    "roof",
    "chief",
    "knife",
    "leaf",
    "book",
    "dog",
    "horse",
    "glass",
    "fox",
    "watch",
    "dish",
    "key"
  ],
  "past tense of the verb": [
    "try",
    "see",
    "play",
    "rain",
    "carry",
    "study",
    "jump",
    "drop",
    "like",
    "dance",
    "go",
    "run",
    "sit",
    "make",
    "eat",
    "drink",
    "swim",
    "sing",
    "ring",
    "write",
    "ride",
    "drive",
    "speak",
    "break",
    "choose",
    "take",
    "give",
    "come",
    "become",
    "wait"
  ],
  "a or an before the word": [
    "university",
    "hour",
    "European",
    "URL",
    "sky",
    "house",
    "X-ray",
    "one",
    "umbrella",
    "honest",
    "heir",
    "horse",
    "unit",
    "apple",
    "banana",
    "piano",
    "orange",
    "dog",
    "cat",
    "uniform",
    "user",
    "union",
    "ewe",
    "honor",
    "honour",
    "idea",
    "ice",
    "engine",
    "table",
    "uncle"
  ]
};

const subjects = Object.keys(thirty);

test('the textbook catalog has the required shape and honest source labels', () => {
  assert.ok(Array.isArray(textbook));
  assert.equal(new Set(textbook.map(r => r.id)).size, textbook.length);
  assert.deepEqual([...new Set(textbook.map(r => r.subject))].sort(), [...subjects].sort());
  for (const rule of textbook) {
    assert.equal(typeof rule.fn, 'function');
    assert.equal(typeof rule.rule, 'string');
    assert.ok(rule.rule.length > 0);
    assert.equal(typeof rule.source, 'string');
    assert.ok(rule.source.length > 0);
  }
  const checkedSources = new Set([
    'common classroom observation',
    'Brown & Burton, Diagnostic Models for Procedural Bugs in Basic Mathematical Skills (1978)',
    'Resnick, Beyond Error Analysis: The Role of Understanding in Elementary School Arithmetic (1984)',
    'Rodríguez-Sánchez, Sánchez-García & López-Fernández, Subtraction: More than an Algorithm? (2020), Table 2',
    'Marcus et al., Overregularization in Language Acquisition (1992)'
  ]);
  for (const rule of textbook) assert.ok(checkedSources.has(rule.source), `${rule.id}: unverified source label`);
});

test('every subject meets its mistake-count floor', () => {
  const arithmetic = new Set([
    'subtraction', 'addition', 'multiplication', 'adding fractions', 'adding decimals',
    'which decimal is larger', 'round to the nearest ten', 'round to the nearest hundred', 'work it out'
  ]);
  for (const subject of subjects) {
    const count = textbook.filter(rule => rule.subject === subject).length;
    assert.ok(count >= (arithmetic.has(subject) ? 25 : 15), `${subject}: ${count}`);
  }
});

for (const rule of textbook) {
  test(`${rule.id} matches two hand-worked examples`, () => {
    const cases = examples[rule.id];
    assert.equal(cases.length, 2);
    for (const [item, expected] of cases) assert.equal(rule.fn(item), expected);
  });
}

for (const subject of subjects) {
  const rules = textbook.filter(rule => rule.subject === subject);
  test(`${subject}: no function throws on thirty items`, () => {
    assert.equal(thirty[subject].length, 30);
    for (const item of thirty[subject]) {
      for (const rule of rules) {
        let output;
        assert.doesNotThrow(() => { output = rule.fn(item); });
        assert.equal(typeof output, 'string', `${rule.id} must return text`);
      }
    }
  });
  test(`${subject}: thirty items distinguish every rule`, () => {
    const signatures = rules.map(rule => JSON.stringify(thirty[subject].map(item => rule.fn(item))));
    assert.equal(new Set(signatures).size, rules.length);
  });
}

test('every function is self-contained in the QuickJS sandbox', async () => {
  for (const rule of textbook) {
    const cases = examples[rule.id];
    const run = await runFunction(rule.fn.toString(), cases.map(([item]) => item), {
      pageAnswers: [],
      budget: { remaining: 1000 }
    });
    assert.equal(run.ok, true, rule.id);
    assert.deepEqual(run.errors, [null, null], rule.id);
    assert.deepEqual(run.outputs, cases.map(([, expected]) => expected), rule.id);
  }
});

test('the best textbook rule wins by matches and ties keep catalog order', async () => {
  const items = Array.from({ length: 9 }, (_, index) => ({ q: `900 - ${index + 1}`, a: String(1000 + index) }));
  const originals = textbook.slice(0, 2);
  const weaker = { ...originals[0], id: 'test-weaker', fn: (s) => Number(s.split(' - ')[1]) <= 6 ? String(999 + Number(s.split(' - ')[1])) : '0' };
  const perfectFirst = { ...originals[0], id: 'test-perfect-first', fn: (s) => String(999 + Number(s.split(' - ')[1])) };
  const perfectSecond = { ...originals[0], id: 'test-perfect-second', fn: (s) => String(1000 + Number(s.split(' - ')[1]) - 1) };
  try {
    textbook.splice(0, 2, weaker, perfectFirst, perfectSecond);
    const result = await diagnoseTextbook({ subject: originals[0].subject, items });
    assert.equal(result.outcome, 'fits');
    assert.deepEqual(result.candidates.map((rule) => rule.id), ['test-perfect-first', 'test-perfect-second']);
    assert.equal(result.js, `s=>(${perfectFirst.fn.toString()})(s)`);
  } finally {
    textbook.splice(0, 3, ...originals);
  }
});

test('the textbook side checks locally certain all-right pages before running rules', async () => {
  const result = await diagnoseTextbook({ subject: 'subtraction', items: ['1 - 1', '2 - 1', '3 - 1', '4 - 1'].map((q) => ({ q, a: String(Number(q.split(' - ')[0]) - Number(q.split(' - ')[1])) })) });
  assert.equal(result.outcome, 'right');
});

test('a subject without a textbook list stops the run', async () => {
  await assert.rejects(diagnoseTextbook({ subject: 'unknown subject', items: [{ q: '1', a: '1' }] }), /no textbook list.*unknown subject/i);
});

test('every practice page and photo subject has a textbook list', async () => {
  const read = async (name) => JSON.parse(await readFile(fileURLToPath(new URL(`../bench/practice/${name}.json`, import.meta.url)), 'utf8'));
  const { pages, photos } = { pages: await read('pages'), photos: await read('photos') };
  for (const page of [...pages, ...photos]) {
    assert.ok(textbook.some((rule) => rule.subject === page.subject), `${page.id}: ${page.subject}`);
  }
});

test('every practice page with a rule is solved exactly on the page and all next questions', async () => {
  const read = async (name) => JSON.parse(await readFile(fileURLToPath(new URL(`../bench/practice/${name}.json`, import.meta.url)), 'utf8'));
  const [pages, next] = await Promise.all([read('pages'), read('next')]);
  const ruled = pages.filter((page) => next[page.id]?.rule);
  assert.equal(ruled.length, 23);
  for (const page of ruled) {
    const expected = next[page.id];
    const solved = textbook.filter((rule) => rule.subject === page.subject &&
      page.items.every((item) => rule.fn(item.q) === item.a) &&
      expected.next.every((item) => rule.fn(item.q) === item.child));
    assert.ok(solved.length > 0, `${page.id}: ${expected.rule}`);
  }
});

test('no mistake is just correct throughout its ordinary thirty-item set', () => {
  for (const subject of ['subtraction', 'addition', 'multiplication', 'adding decimals', 'the time after so many minutes']) {
    for (const rule of textbook.filter((rule) => rule.subject === subject)) {
      const answers = thirty[subject].map((item) => rule.fn(item));
      const correct = answers.map((answer, index) => {
        const q = thirty[subject][index];
        if (subject === 'the time after so many minutes') {
          const [h, m, add] = q.match(/\d+/g).map(Number);
          const total = h * 60 + m + add;
          const hours = Math.floor(total / 60);
          const hour = h > 12 ? String(hours % 24).padStart(2, '0') : String(hours % 12 || 12);
          return `${hour}:${String(total % 60).padStart(2, '0')}`;
        }
        return String(Math.round(Number(q.replace('x', '*')) * 1000) / 1000);
      });
      assert.notDeepEqual(answers, correct, `${rule.id} explains nothing on ordinary items`);
    }
  }
});

test('each textbook function gets its own full checking budget', async () => {
  const originals = textbook.slice(0, 2);
  const slow = (s) => { const start = Date.now(); while (Date.now() - start < 120) {} return s; };
  try {
    textbook.splice(0, 2, ...originals.map((rule) => ({ ...rule, fn: slow })));
    const started = Date.now();
    const candidates = await textbookCandidates({ subject: originals[0].subject, items: Array.from({ length: 5 }, (_, index) => ({ q: `1 + ${index}`, a: `1 + ${index}` })) });
    assert.ok(candidates.length > 2);
    assert.ok(candidates.slice(0, 2).every((rule) => rule.misfits.length === 0));
    assert.ok(Date.now() - started >= 1100, 'both functions must have run for their own budget');
  } finally {
    textbook.splice(0, 2, ...originals);
  }
});

test('a refused or throwing textbook function stops with its name and reason', async () => {
  const original = textbook[0];
  try {
    for (const fn of [(s) => '["1","2","3","4"][0]', () => { throw new Error('broken textbook function'); }]) {
      textbook[0] = { ...original, fn };
      await assert.rejects(textbookCandidates({ subject: original.subject, items: Array.from({ length: 4 }, (_, index) => ({ q: `${index} + 1`, a: String(index + 1) })) }), (error) => {
        assert.match(error.message, new RegExp(original.id));
        assert.match(error.message, /remember|broken textbook function/i);
        return true;
      });
    }
  } finally {
    textbook[0] = original;
  }
});
