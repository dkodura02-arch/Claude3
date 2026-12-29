import type { Sample } from './samples';

/** Second part of the built-in collection: vegetarian Big Batch dishes (own wording, own amounts). */
export const MORE_BIG: Sample[] = [
  // ---------- Kartoffeln ----------
  {
    id: 'veg-ofenblech-rosenkohl', title: 'Ofenkartoffeln mit Rosenkohl und Senf-Dip', batch: 'big', effort: 'leicht', price: 1, carb: 'kartoffeln', servings: 4, time: 50,
    ingredients: `1,2 kg festkochende Kartoffeln
600 g Rosenkohl
2 rote Zwiebeln
4 EL Olivenöl
1 TL Paprikapulver
250 g Quark
100 g Joghurt
2 EL Senf
1 TL Honig`,
    steps: [
      'Ofen auf 200 °C Umluft vorheizen. Kartoffeln in Spalten, Zwiebeln in Achtel schneiden, Rosenkohl putzen und halbieren.',
      'Kartoffeln mit der Hälfte des Öls, Paprikapulver und Salz auf einem Blech mischen und 15 Minuten backen.',
      'Rosenkohl und Zwiebeln mit dem restlichen Öl dazugeben und weitere 25 Minuten rösten, dabei einmal wenden.',
      'Quark, Joghurt, Senf und Honig verrühren, mit Salz und Pfeffer abschmecken und dazu servieren.',
    ],
  },
  {
    id: 'veg-aloo-gobi', title: 'Aloo Gobi – Kartoffel-Blumenkohl-Curry', batch: 'big', effort: 'leicht', price: 1, carb: 'kartoffeln', servings: 5, time: 45,
    ingredients: `1 Blumenkohl
900 g festkochende Kartoffeln
2 Zwiebeln
3 Zehen Knoblauch
1 Stück Ingwer (3 cm)
1 Dose gehackte Tomaten
2 TL Kreuzkümmel
2 TL Garam Masala
1 TL Kurkuma
250 ml Gemüsebrühe
200 g Joghurt
½ Bund Koriander
1 Fladenbrot`,
    steps: [
      'Blumenkohl in Röschen teilen, Kartoffeln in 2 cm große Würfel schneiden. Zwiebeln, Knoblauch und Ingwer fein hacken.',
      'Zwiebeln in Öl goldbraun braten, Knoblauch, Ingwer, Kreuzkümmel und Kurkuma 1 Minute mitrösten.',
      'Kartoffeln, Tomaten und Brühe zugeben und zugedeckt 10 Minuten köcheln.',
      'Blumenkohl unterheben und weitere 15 Minuten garen, bis alles weich ist.',
      'Garam Masala einrühren, mit Salz abschmecken und mit Joghurt, Koriander und Fladenbrot servieren.',
    ],
  },
  {
    id: 'veg-kartoffel-brokkoli-auflauf', title: 'Kartoffel-Brokkoli-Auflauf', batch: 'big', effort: 'leicht', price: 2, carb: 'kartoffeln', servings: 5, time: 60,
    ingredients: `1,2 kg festkochende Kartoffeln
1 Brokkoli
1 Zwiebel
200 ml Sahne
250 ml Milch
2 Eier
1 TL Senf
Muskat
150 g geriebener Gouda`,
    steps: [
      'Kartoffeln in 5 mm dünne Scheiben schneiden und 8 Minuten in Salzwasser vorkochen. Brokkoli in Röschen teilen und die letzten 2 Minuten mitkochen.',
      'Zwiebel fein würfeln und mit Kartoffeln und Brokkoli in eine große Auflaufform schichten.',
      'Sahne, Milch, Eier und Senf verquirlen, kräftig mit Salz, Pfeffer und Muskat würzen und darübergießen.',
      'Mit Gouda bestreuen und bei 180 °C Umluft 30 Minuten goldbraun backen.',
    ],
  },
  {
    id: 'veg-wirsing-eintopf', title: 'Wirsing-Kartoffel-Eintopf mit weißen Bohnen', batch: 'big', effort: 'leicht', price: 1, carb: 'kartoffeln', servings: 6, time: 60, slowCooker: true,
    notes: 'Slow Cooker: Alles außer Bohnen, Zitrone und Brot 6–7 Std. auf LOW garen, Bohnen die letzte halbe Stunde mitwärmen.',
    ingredients: `1 kleiner Wirsing (ca. 800 g)
800 g Kartoffeln
3 Möhren
2 Zwiebeln
1 Dose weiße Bohnen
1,5 l Gemüsebrühe
1 TL Kümmel
1 EL Senf
1 Zitrone
1 Bauernbrot`,
    steps: [
      'Wirsing vierteln, den Strunk entfernen und die Blätter in Streifen schneiden. Kartoffeln und Möhren würfeln, Zwiebeln hacken.',
      'Zwiebeln in Öl glasig dünsten, Wirsing und Kümmel zugeben und 5 Minuten mitdünsten.',
      'Kartoffeln, Möhren und Brühe zugeben und 25 Minuten köcheln.',
      'Abgetropfte Bohnen und Senf einrühren, 5 Minuten erwärmen, mit Zitronensaft, Salz und Pfeffer abschmecken und mit Brot servieren.',
    ],
  },
  {
    id: 'veg-kartoffelsalat', title: 'Leichter Kartoffelsalat mit Gurke und Radieschen', batch: 'big', effort: 'leicht', price: 1, carb: 'kartoffeln', servings: 5, time: 60,
    ingredients: `1,3 kg festkochende Kartoffeln
1 Gurke
1 Bund Radieschen
1 rote Zwiebel
250 ml Gemüsebrühe
4 EL Weißweinessig
2 EL Senf
5 EL Rapsöl
1 Bund Schnittlauch
5 Eier`,
    steps: [
      'Kartoffeln in der Schale 20–25 Minuten garen, ausdampfen lassen, pellen und in Scheiben schneiden. Eier in 9 Minuten hart kochen.',
      'Zwiebel fein würfeln, mit der heißen Brühe, Essig, Senf, Salz und Pfeffer verrühren und über die warmen Kartoffeln gießen. 15 Minuten ziehen lassen.',
      'Gurke und Radieschen in feine Scheiben schneiden, mit dem Öl unterheben.',
      'Mit Schnittlauch und geviertelten Eiern servieren. Schmeckt am nächsten Tag noch besser.',
    ],
  },
  {
    id: 'veg-borschtsch', title: 'Borschtsch mit Roter Bete und Dill', batch: 'big', effort: 'leicht', price: 1, carb: 'kartoffeln', servings: 6, time: 55, slowCooker: true,
    notes: 'Slow Cooker: Alles außer Essig, Dill, Schmand und Brot 7–8 Std. auf LOW garen.',
    ingredients: `600 g Rote Bete
500 g Kartoffeln
400 g Weißkohl
2 Möhren
1 Zwiebel
2 EL Tomatenmark
1,5 l Gemüsebrühe
2 Lorbeerblätter
2 EL Rotweinessig
1 Bund Dill
200 g Schmand
1 Bauernbrot`,
    steps: [
      'Rote Bete, Kartoffeln und Möhren schälen und würfeln (bei der Roten Bete am besten Handschuhe tragen), Weißkohl in feine Streifen schneiden.',
      'Zwiebel hacken und in Öl andünsten, Tomatenmark kurz mitrösten.',
      'Gemüse, Brühe und Lorbeerblätter zugeben und 35 Minuten köcheln, bis die Bete weich ist.',
      'Lorbeer entfernen, mit Essig, Salz und Pfeffer abschmecken und mit Schmand, Dill und Brot servieren.',
    ],
  },
  // ---------- Nudeln ----------
  {
    id: 'veg-one-pot-pasta', title: 'One-Pot-Pasta mit Tomaten und Spinat', batch: 'big', effort: 'leicht', price: 1, carb: 'nudeln', servings: 4, time: 25,
    ingredients: `500 g Linguine
500 g Cherrytomaten
1 Dose gehackte Tomaten
1 Zwiebel
3 Zehen Knoblauch
900 ml Gemüsebrühe
200 g Babyspinat
3 EL Olivenöl
1 TL Oregano
80 g Parmesan`,
    steps: [
      'Zwiebel und Knoblauch in feine Scheiben schneiden, Cherrytomaten halbieren.',
      'Alles außer Spinat und Parmesan in einen großen Topf geben und aufkochen.',
      'Offen etwa 10 Minuten kochen und oft umrühren, bis die Nudeln gar sind und die Flüssigkeit sämig ist. Bei Bedarf einen Schluck Wasser zugeben.',
      'Spinat unterheben, bis er zusammenfällt. Mit Salz und Pfeffer abschmecken und mit Parmesan servieren.',
    ],
  },
  {
    id: 'veg-kuerbis-lasagne', title: 'Kürbis-Spinat-Lasagne', batch: 'big', effort: 'aufwendig', price: 2, carb: 'nudeln', servings: 6, time: 95,
    ingredients: `1 Hokkaido-Kürbis (ca. 1 kg)
450 g TK-Blattspinat
250 g Ricotta
12 Lasagneplatten
2 Zehen Knoblauch
50 g Butter
50 g Mehl
700 ml Milch
Muskat
150 g geriebener Mozzarella`,
    steps: [
      'Spinat auftauen und ausdrücken. Kürbis entkernen, in dünne Spalten schneiden und mit Öl und Salz bei 200 °C Ober-/Unterhitze 20 Minuten rösten.',
      'Spinat mit Ricotta und gepresstem Knoblauch mischen, mit Salz und Pfeffer würzen.',
      'Butter schmelzen, Mehl einrühren, nach und nach die Milch zugeben und unter Rühren 5 Minuten zu einer Béchamel köcheln. Mit Muskat und Salz würzen.',
      'Béchamel, Lasagneplatten, Kürbis und Spinat-Ricotta abwechselnd in eine Form schichten, mit Béchamel und Mozzarella abschließen.',
      'Bei 180 °C Ober-/Unterhitze 40 Minuten backen und vor dem Anschneiden 10 Minuten ruhen lassen.',
    ],
  },
  {
    id: 'veg-nudelsalat-rucola', title: 'Nudelsalat mit getrockneten Tomaten und Rucola', batch: 'big', effort: 'leicht', price: 2, carb: 'nudeln', servings: 5, time: 25,
    ingredients: `500 g Fusilli
150 g getrocknete Tomaten in Öl
250 g Cherrytomaten
250 g Mini-Mozzarella
80 g Rucola
50 g Pinienkerne
4 EL Balsamicoessig
4 EL Olivenöl
1 TL Honig`,
    steps: [
      'Nudeln in Salzwasser bissfest kochen, kalt abspülen und abtropfen lassen.',
      'Pinienkerne ohne Fett goldbraun rösten. Getrocknete Tomaten in Streifen schneiden, Cherrytomaten und Mozzarella halbieren.',
      'Essig, Olivenöl, Honig, Salz und Pfeffer zu einem Dressing verrühren.',
      'Alles bis auf Rucola und Pinienkerne mischen. Beides erst kurz vor dem Essen unterheben, so bleibt der Salat mehrere Tage frisch.',
    ],
  },
  {
    id: 'veg-pilz-bolognese', title: 'Champignon-Walnuss-Bolognese', batch: 'big', effort: 'mittel', price: 2, carb: 'nudeln', servings: 5, time: 50,
    ingredients: `500 g Rigatoni
600 g Champignons
100 g Walnüsse
2 Möhren
1 Zwiebel
3 Zehen Knoblauch
3 EL Tomatenmark
2 Dosen gehackte Tomaten
2 EL Sojasauce
1 TL Thymian
60 g Parmesan`,
    steps: [
      'Champignons und Walnüsse fein hacken (am schnellsten in der Küchenmaschine), Möhren, Zwiebel und Knoblauch fein würfeln.',
      'Champignons in Öl bei starker Hitze 8–10 Minuten braten, bis die Flüssigkeit verdampft ist und sie bräunen.',
      'Zwiebel, Möhren, Knoblauch und Walnüsse 5 Minuten mitbraten, Tomatenmark kurz mitrösten.',
      'Tomaten, Sojasauce und Thymian zugeben und 25 Minuten köcheln. Mit Salz und Pfeffer abschmecken.',
      'Rigatoni kochen und mit der Sauce und Parmesan servieren.',
    ],
  },
  {
    id: 'veg-ofen-feta-pasta', title: 'Ofen-Feta-Pasta mit Cherrytomaten', batch: 'big', effort: 'leicht', price: 2, carb: 'nudeln', servings: 4, time: 40,
    ingredients: `400 g Feta
800 g Cherrytomaten
4 Zehen Knoblauch
5 EL Olivenöl
1 TL Oregano
1 Prise Chiliflocken
500 g Penne
1 Bund Basilikum`,
    steps: [
      'Ofen auf 200 °C Ober-/Unterhitze vorheizen. Tomaten und geschälte Knoblauchzehen in eine große Auflaufform geben, den Feta in die Mitte setzen.',
      'Mit Öl beträufeln, mit Oregano, Chiliflocken und Pfeffer würzen und 30 Minuten backen.',
      'Penne kochen und eine Tasse Nudelwasser aufheben.',
      'Feta, Tomaten und Knoblauch mit einer Gabel zerdrücken und zu einer Sauce verrühren, Penne und etwas Nudelwasser untermischen und mit Basilikum servieren.',
    ],
  },
  {
    id: 'veg-krautfleckerl', title: 'Krautnudeln mit Spitzkohl', batch: 'big', effort: 'leicht', price: 1, carb: 'nudeln', servings: 4, time: 35,
    ingredients: `1 Spitzkohl (ca. 800 g)
400 g Farfalle
2 Zwiebeln
2 EL Butter
1 EL Zucker
1 TL Kümmel
2 EL Apfelessig
200 g Schmand
1 Bund Petersilie`,
    steps: [
      'Spitzkohl vierteln, Strunk entfernen und den Kohl in 2 cm große Stücke schneiden. Zwiebeln in Streifen schneiden.',
      'Zucker in der Butter leicht karamellisieren, Zwiebeln und Kümmel zugeben und goldbraun braten.',
      'Spitzkohl zugeben, salzen und unter Rühren 12–15 Minuten braten, bis er weich ist und Farbe hat. Mit Essig ablöschen.',
      'Farfalle kochen, abgießen und untermischen. Mit Pfeffer, Schmand und Petersilie servieren.',
    ],
  },
  // ---------- Reis ----------
  {
    id: 'veg-biryani', title: 'Gemüse-Biryani mit Cashewkernen', batch: 'big', effort: 'mittel', price: 2, carb: 'reis', servings: 5, time: 55,
    ingredients: `400 g Basmatireis
1 kleiner Blumenkohl
3 Möhren
200 g TK-Erbsen
2 Zwiebeln
3 Zehen Knoblauch
1 Stück Ingwer (3 cm)
2 EL Currypulver
1 TL Zimt
200 g Joghurt
700 ml Gemüsebrühe
50 g Rosinen
80 g Cashewkerne
½ Bund Koriander`,
    steps: [
      'Reis waschen und 15 Minuten einweichen. Blumenkohl in kleine Röschen teilen, Möhren in Scheiben schneiden, Zwiebeln in Streifen.',
      'Zwiebeln in Öl langsam goldbraun braten. Fein gehackten Knoblauch und Ingwer mit Currypulver und Zimt 1 Minute mitrösten.',
      'Blumenkohl und Möhren zugeben, salzen und 5 Minuten mitbraten, vom Herd nehmen und die Hälfte des Joghurts unterrühren.',
      'Abgetropften Reis, Erbsen und Rosinen darauf verteilen, Brühe angießen, aufkochen und zugedeckt bei kleiner Hitze 18 Minuten garen.',
      '10 Minuten ziehen lassen, inzwischen die Cashewkerne ohne Fett rösten. Reis auflockern und mit Cashewkernen, Koriander und dem restlichen Joghurt servieren.',
    ],
  },
  {
    id: 'veg-thai-curry', title: 'Rotes Thai-Curry mit Tofu', batch: 'big', effort: 'leicht', price: 2, carb: 'reis', servings: 4, time: 35, flexVeg: { amount: '700 g' },
    ingredients: `400 g Tofu
3 EL rote Currypaste (vegan)
2 Dosen Kokosmilch
1 Stück Ingwer (3 cm)
2 EL Sojasauce
1 EL Zucker
1 Limette
350 g Jasminreis
½ Bund Thai-Basilikum`,
    steps: [
      'Tofu trocken tupfen, würfeln und in Öl rundum knusprig braten. Herausnehmen.',
      'Currypaste und fein gehackten Ingwer im Topf anrösten, Kokosmilch zugeben und aufkochen.',
      'Gemüse in mundgerechte Stücke schneiden und je nach Sorte 5–12 Minuten in der Sauce garen. Währenddessen den Reis kochen.',
      'Tofu zugeben, mit Sojasauce, Zucker und Limettensaft abschmecken und mit Thai-Basilikum zum Reis servieren.',
    ],
  },
  {
    id: 'veg-erdnuss-eintopf', title: 'Erdnuss-Eintopf mit Süßkartoffeln', batch: 'big', effort: 'leicht', price: 2, carb: 'reis', servings: 5, time: 45, slowCooker: true,
    notes: 'Slow Cooker: Alles außer Spinat und Reis 5–6 Std. auf LOW garen, den Spinat zum Schluss unterrühren.',
    ingredients: `900 g Süßkartoffeln
1 Dose Kichererbsen
1 Zwiebel
3 Zehen Knoblauch
1 Stück Ingwer (3 cm)
150 g Erdnussbutter
2 EL Tomatenmark
1 Dose gehackte Tomaten
800 ml Gemüsebrühe
1 TL Chiliflocken
200 g Babyspinat
350 g Reis`,
    steps: [
      'Süßkartoffeln schälen und würfeln. Zwiebel, Knoblauch und Ingwer hacken und in Öl andünsten.',
      'Tomatenmark und Chiliflocken kurz mitrösten, dann Süßkartoffeln, Tomaten und Brühe zugeben und 15 Minuten köcheln. Inzwischen den Reis kochen.',
      'Erdnussbutter mit etwas heißer Kochflüssigkeit glatt rühren und mit den abgetropften Kichererbsen zugeben. Weitere 10 Minuten köcheln.',
      'Spinat unterheben, mit Salz abschmecken und mit Reis servieren.',
    ],
  },
  {
    id: 'veg-burrito-bowl', title: 'Burrito-Bowl mit schwarzen Bohnen', batch: 'big', effort: 'leicht', price: 2, carb: 'reis', servings: 4, time: 35,
    ingredients: `300 g Reis
2 Dosen schwarze Bohnen
1 Dose Mais
2 Paprikaschoten
1 rote Zwiebel
250 g Cherrytomaten
2 Avocados
1 Limette
2 TL Kreuzkümmel
1 TL geräuchertes Paprikapulver
200 g Schmand
½ Bund Koriander`,
    steps: [
      'Reis kochen und mit etwas Limettensaft und gehacktem Koriander mischen.',
      'Paprika und Zwiebel in Streifen schneiden und in Öl kräftig anbraten. Abgespülte Bohnen, abgetropften Mais, Kreuzkümmel und Paprikapulver zugeben und 5 Minuten erwärmen, mit Salz abschmecken.',
      'Tomaten vierteln. Avocados erst direkt vor dem Essen aufschneiden und mit Limettensaft beträufeln.',
      'Reis, Bohnengemüse, Tomaten und Avocado in Schüsseln anrichten und mit Schmand servieren.',
    ],
  },
  {
    id: 'veg-djuvec', title: 'Djuvec-Reis aus dem Ofen mit Feta', batch: 'big', effort: 'leicht', price: 1, carb: 'reis', servings: 4, time: 55,
    ingredients: `300 g Langkornreis
3 Paprikaschoten
1 Zucchini
1 Zwiebel
2 Zehen Knoblauch
200 g TK-Erbsen
3 EL Ajvar
1 Dose gehackte Tomaten
600 ml Gemüsebrühe
1 TL Paprikapulver
200 g Feta`,
    steps: [
      'Ofen auf 180 °C Ober-/Unterhitze vorheizen. Paprika, Zucchini und Zwiebel würfeln, Knoblauch hacken.',
      'Gemüse in einem ofenfesten Topf in Öl 5 Minuten anbraten, Ajvar und Paprikapulver kurz mitrösten.',
      'Reis, Tomaten, heiße Brühe und Erbsen unterrühren, salzen und aufkochen.',
      'Zugedeckt 30 Minuten im Ofen garen, bis der Reis die Flüssigkeit aufgenommen hat. Mit zerbröseltem Feta servieren.',
    ],
  },
  {
    id: 'veg-tikka-masala', title: 'Tofu Tikka Masala', batch: 'big', effort: 'mittel', price: 2, carb: 'reis', servings: 4, time: 50,
    ingredients: `500 g Tofu
200 g Joghurt
2 EL Tikka-Masala-Gewürz
1 Zitrone
2 Zwiebeln
3 Zehen Knoblauch
1 Stück Ingwer (3 cm)
3 EL Tomatenmark
500 g passierte Tomaten
200 ml Sahne
350 g Basmatireis
½ Bund Koriander`,
    steps: [
      'Tofu in mundgerechte Stücke zupfen. Joghurt mit der Hälfte des Gewürzes, etwas Zitronensaft und Salz verrühren und den Tofu mindestens 15 Minuten darin marinieren.',
      'Tofu auf einem Blech mit Backpapier bei 220 °C Ober-/Unterhitze 20 Minuten backen, bis er Farbe hat.',
      'Zwiebeln, Knoblauch und Ingwer hacken und in Öl weich dünsten, Tomatenmark und das restliche Gewürz mitrösten.',
      'Passierte Tomaten zugeben und 15 Minuten köcheln, Sahne einrühren und nach Wunsch pürieren. Reis kochen.',
      'Tofu in die Sauce geben, mit Salz und Zitronensaft abschmecken und mit Koriander zum Reis servieren.',
    ],
  },
  // ---------- Hülsenfrüchte ----------
  {
    id: 'veg-bohneneintopf-toskana', title: 'Toskanischer Bohneneintopf mit Mangold', batch: 'big', effort: 'leicht', price: 1, carb: 'linsen', servings: 5, time: 45, slowCooker: true,
    notes: 'Slow Cooker: Alles außer Mangold, Brot und Parmesan 6 Std. auf LOW garen, Mangold die letzten 20 Minuten mitgaren.',
    ingredients: `3 Dosen weiße Bohnen
400 g Mangold
3 Möhren
2 Stangen Staudensellerie
1 Zwiebel
3 Zehen Knoblauch
1 Dose gehackte Tomaten
1 l Gemüsebrühe
1 TL Rosmarin
1 Ciabatta
60 g Parmesan`,
    steps: [
      'Möhren, Sellerie und Zwiebel würfeln, Knoblauch hacken. Mangoldstiele klein, die Blätter in Streifen schneiden.',
      'Möhren, Sellerie, Zwiebel und Mangoldstiele in Olivenöl 8 Minuten andünsten, Knoblauch und Rosmarin kurz mitdünsten.',
      'Tomaten, Brühe und abgetropfte Bohnen zugeben und 20 Minuten köcheln. Ein paar Bohnen am Topfrand zerdrücken, das macht den Eintopf sämig.',
      'Mangoldblätter 3 Minuten mitgaren, mit Salz und Pfeffer abschmecken und mit Parmesan und Ciabatta servieren.',
    ],
  },
  {
    id: 'veg-harira', title: 'Harira – marokkanische Linsensuppe', batch: 'big', effort: 'leicht', price: 1, carb: 'linsen', servings: 6, time: 45, slowCooker: true,
    notes: 'Slow Cooker: Alles außer Zitrone, Kräutern und Fladenbrot 6 Std. auf LOW garen.',
    ingredients: `200 g rote Linsen
1 Dose Kichererbsen
2 Dosen gehackte Tomaten
2 Zwiebeln
2 Stangen Staudensellerie
1 Stück Ingwer (3 cm)
2 TL Kreuzkümmel
1 TL Zimt
1 TL Kurkuma
1,2 l Gemüsebrühe
1 Zitrone
1 Bund Petersilie
1 Fladenbrot`,
    steps: [
      'Zwiebeln, Sellerie und Ingwer fein hacken und in Öl weich dünsten.',
      'Kreuzkümmel, Zimt und Kurkuma zugeben und kurz mitrösten.',
      'Linsen, Tomaten und Brühe zugeben und 20 Minuten köcheln, Kichererbsen weitere 5 Minuten mitgaren.',
      'Mit Zitronensaft, Salz und reichlich gehackter Petersilie abschmecken und mit Fladenbrot servieren.',
    ],
  },
  {
    id: 'veg-linsen-moussaka', title: 'Moussaka mit Linsen', batch: 'big', effort: 'aufwendig', price: 2, carb: 'linsen', servings: 6, time: 120,
    ingredients: `3 Auberginen
250 g braune Linsen
1 Zwiebel
3 Zehen Knoblauch
2 EL Tomatenmark
2 Dosen gehackte Tomaten
1 TL Zimt
1 TL Oregano
50 g Butter
50 g Mehl
600 ml Milch
1 Ei
100 g geriebener Käse`,
    steps: [
      'Zuerst die Linsen aufsetzen, nach Packungsangabe weich kochen und abgießen. Inzwischen Auberginen längs in 1 cm dicke Scheiben schneiden, mit Öl bestreichen, salzen und bei 200 °C Ober-/Unterhitze 25 Minuten backen.',
      'Zwiebel und Knoblauch hacken und anbraten, Tomatenmark mitrösten, Tomaten, Linsen, Zimt und Oregano zugeben und 15 Minuten einköcheln. Mit Salz und Pfeffer abschmecken.',
      'Butter schmelzen, Mehl einrühren, Milch nach und nach zugeben und 5 Minuten köcheln. Vom Herd nehmen, würzen und das Ei unterrühren.',
      'Auberginen und Linsensauce abwechselnd in eine Form schichten, die Béchamel darauf verteilen und mit Käse bestreuen.',
      'Bei 180 °C Ober-/Unterhitze 35 Minuten backen und 10 Minuten ruhen lassen.',
    ],
  },
  {
    id: 'veg-schwarze-bohnen-suppe', title: 'Schwarze-Bohnen-Suppe mit Limette', batch: 'big', effort: 'leicht', price: 1, carb: 'linsen', servings: 5, time: 40, slowCooker: true,
    notes: 'Slow Cooker: Alles außer Mais, Limette, Schmand und Koriander 6 Std. auf LOW garen, danach zum Teil pürieren und den Mais darin erwärmen.',
    ingredients: `3 Dosen schwarze Bohnen
2 Paprikaschoten
2 Zwiebeln
3 Zehen Knoblauch
2 TL Kreuzkümmel
1 TL geräuchertes Paprikapulver
800 ml Gemüsebrühe
1 Dose Mais
1 Limette
150 g Schmand
½ Bund Koriander`,
    steps: [
      'Paprika und Zwiebeln würfeln, Knoblauch hacken und alles in Öl 8 Minuten anbraten.',
      'Kreuzkümmel und Paprikapulver mitrösten, dann Brühe und abgespülte Bohnen zugeben und 20 Minuten köcheln.',
      'Etwa die Hälfte der Suppe grob pürieren, Mais zugeben und kurz erwärmen.',
      'Mit Limettensaft und Salz abschmecken und mit Schmand und Koriander servieren.',
    ],
  },
  // ---------- Bulgur, Couscous, Quinoa ----------
  {
    id: 'veg-taboule', title: 'Taboulé mit Kichererbsen und Feta', batch: 'big', effort: 'leicht', price: 2, carb: 'bulgur', servings: 4, time: 45,
    ingredients: `300 g Bulgur
1 Dose Kichererbsen
400 g Tomaten
1 Gurke
4 Frühlingszwiebeln
2 Bund Petersilie
1 Bund Minze
2 Zitronen
6 EL Olivenöl
200 g Feta`,
    steps: [
      'Bulgur in der doppelten Menge Salzwasser nach Packungsangabe garen und abkühlen lassen.',
      'Tomaten und Gurke fein würfeln, Frühlingszwiebeln in Ringe schneiden, Petersilie und Minze hacken.',
      'Saft der Zitronen mit Olivenöl, Salz und Pfeffer verrühren.',
      'Alles mit den abgespülten Kichererbsen mischen, 15 Minuten ziehen lassen und mit zerbröseltem Feta servieren.',
    ],
  },
  {
    id: 'veg-gefuellte-zucchini', title: 'Gefüllte Zucchini mit Bulgur und Feta', batch: 'big', effort: 'mittel', price: 2, carb: 'bulgur', servings: 4, time: 55,
    ingredients: `4 große Zucchini
200 g Bulgur
1 Zwiebel
2 Zehen Knoblauch
2 EL Tomatenmark
500 g passierte Tomaten
200 g Feta
1 TL Oregano
1 Bund Petersilie`,
    steps: [
      'Bulgur in der doppelten Menge Salzwasser garen. Zucchini längs halbieren, das Fruchtfleisch mit einem Löffel herauslösen und hacken.',
      'Zwiebel und Knoblauch hacken, mit dem Zucchinifleisch in Öl anbraten, Tomatenmark kurz mitrösten.',
      'Bulgur, die Hälfte des Fetas, Oregano und gehackte Petersilie unterrühren, mit Salz und Pfeffer würzen.',
      'Passierte Tomaten würzen und in eine große Form gießen. Zucchini hineinsetzen, füllen und mit dem restlichen Feta bestreuen.',
      'Bei 190 °C Ober-/Unterhitze 30 Minuten backen.',
    ],
  },
  {
    id: 'veg-couscous-harissa', title: 'Ofengemüse-Couscous mit Harissa-Joghurt', batch: 'big', effort: 'leicht', price: 2, carb: 'couscous', servings: 4, time: 45, flexVeg: { amount: '1 kg' },
    ingredients: `300 g Couscous
1 Dose Kichererbsen
2 rote Zwiebeln
4 EL Olivenöl
2 TL Kreuzkümmel
1 Zitrone
300 g Joghurt
1 EL Harissa
50 g Mandeln
½ Bund Minze`,
    steps: [
      'Gemüse in 2–3 cm große Stücke, Zwiebeln in Spalten schneiden und mit abgetropften Kichererbsen, Öl, Kreuzkümmel und Salz auf zwei Blechen mischen.',
      'Bei 200 °C Umluft 30 Minuten rösten, dabei einmal wenden.',
      'Couscous mit der gleichen Menge kochendem Salzwasser übergießen, zugedeckt 5 Minuten quellen lassen und mit Zitronensaft auflockern.',
      'Joghurt mit Harissa und Salz verrühren, Mandeln grob hacken.',
      'Couscous mit Gemüse, Joghurt, Mandeln und Minze anrichten.',
    ],
  },
  {
    id: 'veg-quinoa-eintopf', title: 'Quinoa-Gemüse-Eintopf mit Mais', batch: 'big', effort: 'leicht', price: 2, carb: 'quinoa', servings: 5, time: 40, slowCooker: true,
    notes: 'Slow Cooker: Alles außer Mais, Limette und Avocado 5 Std. auf LOW garen, den Mais die letzte halbe Stunde zugeben.',
    ingredients: `200 g Quinoa
500 g Süßkartoffeln
2 Paprikaschoten
1 Zwiebel
2 Zehen Knoblauch
1 Dose Kidneybohnen
1 Dose Mais
1 Dose gehackte Tomaten
1,2 l Gemüsebrühe
2 TL Kreuzkümmel
1 Limette
1 Avocado`,
    steps: [
      'Quinoa heiß abspülen. Süßkartoffeln und Paprika würfeln, Zwiebel und Knoblauch hacken.',
      'Zwiebel und Knoblauch in Öl andünsten, Kreuzkümmel, Süßkartoffeln und Paprika 3 Minuten mitbraten.',
      'Quinoa, Tomaten und Brühe zugeben und 20 Minuten köcheln.',
      'Abgetropfte Bohnen und Mais 5 Minuten mitwärmen, mit Limettensaft und Salz abschmecken und mit Avocadowürfeln servieren.',
    ],
  },
  // ---------- Ohne klassische Beilage ----------
  {
    id: 'veg-lauch-quiche', title: 'Lauch-Quiche mit Bergkäse', batch: 'big', effort: 'mittel', price: 2, carb: 'ohne', servings: 6, time: 80,
    ingredients: `250 g Mehl
125 g Butter
4 Eier
3 Stangen Lauch
200 g Crème fraîche
100 ml Milch
150 g Bergkäse
Muskat`,
    steps: [
      'Mehl, kalte Butter in Stückchen, 1 Ei (pro Form) und etwas Salz rasch zu einem Teig kneten und 20 Minuten kühl stellen.',
      'Lauch gründlich waschen, in Ringe schneiden und in etwas Öl 8 Minuten weich dünsten.',
      'Crème fraîche, Milch, die übrigen Eier und zwei Drittel des geriebenen Bergkäses verquirlen, mit Salz, Pfeffer und Muskat würzen.',
      'Teig ausrollen, in eine gefettete Springform (28 cm) legen und einen Rand hochziehen. Lauch und Guss darauf verteilen, den restlichen Käse darüberstreuen.',
      'Bei 180 °C Ober-/Unterhitze 40–45 Minuten backen. Schmeckt warm und kalt.',
    ],
  },
  {
    id: 'veg-kuerbissuppe', title: 'Kürbissuppe mit Kokos und Ingwer', batch: 'big', effort: 'leicht', price: 1, carb: 'ohne', servings: 5, time: 35, slowCooker: true,
    notes: 'Slow Cooker: Kürbis, Möhren, Zwiebel, Ingwer, Currypulver und Brühe 5–6 Std. auf LOW garen, dann mit Kokosmilch pürieren und mit Limettensaft und Salz abschmecken.',
    ingredients: `1 Hokkaido-Kürbis (ca. 1,2 kg)
3 Möhren
1 Zwiebel
1 Stück Ingwer (4 cm)
1 EL Currypulver
800 ml Gemüsebrühe
1 Dose Kokosmilch
1 Limette
4 EL Kürbiskerne`,
    steps: [
      'Kürbis entkernen und mit Schale würfeln, Möhren in Scheiben schneiden, Zwiebel und Ingwer hacken.',
      'Zwiebel und Ingwer in Öl andünsten, Kürbis, Möhren und Currypulver 3 Minuten mitdünsten.',
      'Brühe angießen und 20 Minuten köcheln, bis alles weich ist.',
      'Kokosmilch zugeben, fein pürieren und mit Limettensaft und Salz abschmecken. Kürbiskerne ohne Fett rösten und darüberstreuen.',
    ],
  },
  {
    id: 'veg-suesskartoffel-suppe', title: 'Süßkartoffel-Möhren-Suppe mit Erdnuss', batch: 'big', effort: 'leicht', price: 1, carb: 'ohne', servings: 5, time: 35,
    ingredients: `800 g Süßkartoffeln
500 g Möhren
1 Zwiebel
2 Zehen Knoblauch
1 l Gemüsebrühe
3 EL Erdnussbutter
1 TL Kreuzkümmel
1 Orange
½ Bund Koriander`,
    steps: [
      'Süßkartoffeln und Möhren schälen und würfeln, Zwiebel und Knoblauch hacken.',
      'Zwiebel und Knoblauch in Öl andünsten, Kreuzkümmel kurz mitrösten.',
      'Gemüse und Brühe zugeben und 20 Minuten köcheln.',
      'Erdnussbutter und den Saft der Orange zugeben, fein pürieren, mit Salz abschmecken und mit Koriander servieren.',
    ],
  },
];
