/**
 * The recognition model knows 6900 characters, most of them Chinese. Only these can appear in
 * our cookbooks – ruling the others out avoids mix-ups. Generated from the model's word list.
 */
export const CHARS =
  '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz£°²³·¼½¾ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿĄąĆćČčĘęĚěĞğİıŁłŃńŐőŒœŘřŚśŞşŠšŮůŰűŸŹźŻżŽž–—‘’“”†•…′″€①②③④⑤⑥⑦⑧⑨⑩⑪⑫■□◆○●✓✔';

/** Output numbers of CHARS as [first, count] */
export const RUNS: [number, number][] = [[1, 94], [96, 1], [108, 1], [110, 2], [115, 1], [120, 3], [124, 55], [180, 8], [192, 4], [200, 2], [212, 4], [218, 2], [236, 2], [253, 4], [268, 4], [276, 4], [282, 4], [298, 4], [308, 7], [369, 2], [373, 5], [379, 1], [381, 1], [383, 2], [423, 1], [543, 12], [563, 2], [571, 1], [573, 1], [575, 1], [600, 2]];

/** Output number of the blank between two words; 0 means "no character here" */
export const SPACE = 6905;
