import type { Sample } from './samples';

/** Second part of the built-in collection: vegetarian Small Batch dishes for the weekend. */
export const MORE_SMALL: Sample[] = [
  // ---------- Kartoffeln ----------
  {
    id: 'veg-schupfnudeln', title: 'Schupfnudel-Pfanne mit Spitzkohl und Apfel', batch: 'small', effort: 'leicht', price: 1, carb: 'kartoffeln', servings: 2, time: 25,
    ingredients: `500 g Schupfnudeln (Kühlregal)
400 g Spitzkohl
1 Zwiebel
1 Apfel
2 EL Butter
1 TL Kümmel
100 g Schmand
½ Bund Schnittlauch`,
    steps: [
      'Spitzkohl in feine Streifen, Zwiebel in Ringe und Apfel in dünne Spalten schneiden.',
      'Schupfnudeln in der Hälfte der Butter goldbraun braten und herausnehmen.',
      'Restliche Butter in die Pfanne geben, Zwiebel, Spitzkohl und Kümmel 8 Minuten braten, Apfel die letzten 3 Minuten mitbraten.',
      'Schupfnudeln untermischen, mit Salz und Pfeffer abschmecken und mit Schmand und Schnittlauch servieren.',
    ],
  },
  {
    id: 'veg-roesti', title: 'Kartoffelrösti mit Kräuterquark und Apfelsalat', batch: 'small', effort: 'mittel', price: 1, carb: 'kartoffeln', servings: 2, time: 40,
    ingredients: `700 g festkochende Kartoffeln
2 EL Butterschmalz
250 g Quark
3 EL Milch
1 Bund gemischte Kräuter
1 Apfel
80 g Feldsalat
1 Zitrone`,
    steps: [
      'Kartoffeln schälen, grob raspeln, salzen, 5 Minuten stehen lassen und in einem Tuch kräftig ausdrücken.',
      'Butterschmalz erhitzen, die Kartoffelmasse als flache Rösti (2 pro Portion) hineingeben und bei mittlerer Hitze je Seite 6–7 Minuten knusprig braten.',
      'Quark mit Milch und gehackten Kräutern glatt rühren, mit Salz und Pfeffer würzen.',
      'Apfel in feine Stifte schneiden, mit Feldsalat, Zitronensaft und etwas Öl mischen und alles zusammen servieren.',
    ],
  },
  {
    id: 'veg-tortilla', title: 'Spanische Tortilla mit Tomatensalat', batch: 'small', effort: 'mittel', price: 1, carb: 'kartoffeln', servings: 2, time: 45,
    ingredients: `500 g festkochende Kartoffeln
1 Zwiebel
5 Eier
6 EL Olivenöl
300 g Tomaten
1 EL Weißweinessig
½ Bund Petersilie`,
    steps: [
      'Kartoffeln schälen und in 3 mm dünne Scheiben, Zwiebel in feine Streifen schneiden.',
      'Beides im Olivenöl bei mittlerer Hitze 15 Minuten weich garen, ohne dass es stark bräunt. In einem Sieb abtropfen lassen, das Öl auffangen.',
      'Eier verquirlen, salzen, Kartoffeln und Zwiebel unterheben und 5 Minuten ziehen lassen.',
      'In einer kleinen Pfanne mit etwas vom Öl 6 Minuten stocken lassen, mithilfe eines Tellers wenden und weitere 3–4 Minuten garen.',
      'Tomaten in Scheiben schneiden, mit Essig, etwas aufgefangenem Öl, Salz und Petersilie anmachen und dazu servieren.',
    ],
  },
  {
    id: 'veg-blumenkohlschnitzel', title: 'Blumenkohl-Schnitzel mit Kartoffelpüree', batch: 'small', effort: 'mittel', price: 1, carb: 'kartoffeln', servings: 2, time: 50,
    ingredients: `1 Blumenkohl
600 g mehligkochende Kartoffeln
100 ml Milch
30 g Butter
Muskat
2 Eier
4 EL Mehl
80 g Semmelbrösel
1 Zitrone`,
    steps: [
      'Blumenkohl in etwa 2 cm dicke Scheiben schneiden (abfallende Röschen mitverwenden) und 5 Minuten in Salzwasser vorgaren. Gut abtropfen lassen.',
      'Kartoffeln schälen, würfeln und 15–20 Minuten in Salzwasser kochen.',
      'Blumenkohl nacheinander in Mehl, verquirlten Eiern und Semmelbröseln wenden und in reichlich Öl von beiden Seiten goldbraun braten.',
      'Kartoffeln mit heißer Milch und Butter stampfen, mit Muskat und Salz würzen und mit den Schnitzeln und Zitronenspalten servieren.',
    ],
  },
  {
    id: 'veg-spargel-ofen', title: 'Grüner Spargel vom Blech mit Kartoffeln und Feta', batch: 'small', effort: 'leicht', price: 3, carb: 'kartoffeln', servings: 2, time: 45,
    ingredients: `500 g grüner Spargel
600 g kleine Kartoffeln
200 g Cherrytomaten
150 g Feta
3 EL Olivenöl
1 Zitrone
1 TL Honig`,
    steps: [
      'Kartoffeln halbieren, mit zwei Dritteln des Öls und Salz auf einem Blech mischen und bei 200 °C Ober-/Unterhitze 20 Minuten backen.',
      'Holzige Enden vom Spargel abschneiden, Spargel und Tomaten mit dem restlichen Öl dazugeben, Feta darüberbröseln.',
      'Weitere 15 Minuten backen, bis der Spargel bissfest ist.',
      'Zitronensaft mit Honig verrühren und zum Schluss darüberträufeln.',
    ],
  },
  // ---------- Nudeln ----------
  {
    id: 'veg-kuerbis-gnocchi', title: 'Gnocchi mit Kürbis und Salbeibutter', batch: 'small', effort: 'leicht', price: 2, carb: 'nudeln', servings: 2, time: 30,
    ingredients: `500 g Gnocchi (Kühlregal)
400 g Hokkaido-Kürbis
50 g Butter
10 Blätter Salbei
1 Zehe Knoblauch
40 g Walnüsse
40 g Parmesan`,
    steps: [
      'Kürbis in 1 cm große Würfel schneiden und in Öl 10–12 Minuten braten, bis er weich und gebräunt ist. Herausnehmen.',
      'Gnocchi in derselben Pfanne mit etwas Öl goldbraun braten.',
      'Butter zugeben, Salbei, gehackten Knoblauch und grob gehackte Walnüsse darin 2 Minuten aufschäumen lassen.',
      'Kürbis unterheben, mit Salz und Pfeffer abschmecken und mit Parmesan servieren.',
    ],
  },
  {
    id: 'veg-zitronen-ricotta-pasta', title: 'Zitronen-Ricotta-Pasta mit Erbsen', batch: 'small', effort: 'leicht', price: 1, carb: 'nudeln', servings: 2, time: 20,
    ingredients: `250 g Tagliatelle
200 g TK-Erbsen
200 g Ricotta
1 Bio-Zitrone
40 g Parmesan
½ Bund Minze`,
    steps: [
      'Tagliatelle in Salzwasser kochen, Erbsen die letzten 3 Minuten mitgaren. Eine Tasse Nudelwasser aufheben.',
      'Ricotta mit Zitronenabrieb, etwas Zitronensaft, geriebenem Parmesan und etwas Nudelwasser cremig rühren.',
      'Nudeln und Erbsen untermischen, mit Salz und viel Pfeffer abschmecken und mit Minze servieren.',
    ],
  },
  {
    id: 'veg-pasta-norma', title: 'Pasta alla Norma mit Aubergine', batch: 'small', effort: 'leicht', price: 2, carb: 'nudeln', servings: 2, time: 35,
    ingredients: `250 g Rigatoni
1 Aubergine
1 Dose gehackte Tomaten
2 Zehen Knoblauch
1 Prise Chiliflocken
4 EL Olivenöl
80 g Ricotta
½ Bund Basilikum`,
    steps: [
      'Aubergine in 2 cm große Würfel schneiden und im Olivenöl 10 Minuten kräftig braten, bis sie weich und braun sind. Salzen und herausnehmen.',
      'Knoblauch in Scheiben schneiden und mit den Chiliflocken kurz anbraten, Tomaten zugeben und 12 Minuten einköcheln.',
      'Rigatoni kochen, mit der Aubergine in die Sauce geben, kurz durchschwenken und mit Salz und Pfeffer abschmecken.',
      'Mit Ricotta und Basilikum servieren.',
    ],
  },
  {
    id: 'veg-rote-bete-pasta', title: 'Rote-Bete-Pasta mit Walnüssen und Feta', batch: 'small', effort: 'leicht', price: 1, carb: 'nudeln', servings: 2, time: 20,
    ingredients: `250 g Spaghetti
250 g Rote Bete (vorgegart)
100 g Frischkäse
1 Zehe Knoblauch
1 Zitrone
40 g Walnüsse
80 g Feta
½ Bund Dill`,
    steps: [
      'Spaghetti kochen und eine Tasse Nudelwasser aufheben. Walnüsse grob hacken und ohne Fett rösten.',
      'Rote Bete mit Frischkäse, Knoblauch, etwas Zitronensaft und Nudelwasser fein pürieren, mit Salz und Pfeffer würzen.',
      'Sauce in einem Topf kurz erwärmen, Spaghetti unterheben.',
      'Mit Walnüssen, zerbröseltem Feta und Dill servieren.',
    ],
  },
  {
    id: 'veg-ramen', title: 'Schnelle Miso-Ramen mit Ei und Pilzen', batch: 'small', effort: 'mittel', price: 3, carb: 'nudeln', servings: 2, time: 30,
    ingredients: `200 g Ramen-Nudeln
2 Eier
200 g Shiitake-Pilze
1 Pak Choi
2 Frühlingszwiebeln
1 Stück Ingwer (2 cm)
1 Zehe Knoblauch
900 ml Gemüsebrühe
2 EL Misopaste
2 EL Sojasauce
1 EL Sesamöl`,
    steps: [
      'Eier in 7 Minuten wachsweich kochen, abschrecken und pellen.',
      'Pilze in Scheiben schneiden und in neutralem Öl kräftig anbraten, herausnehmen. Ingwer und Knoblauch fein hacken und im selben Topf andünsten.',
      'Brühe angießen und 8 Minuten köcheln. Pak Choi längs vierteln und die letzten 2 Minuten mitgaren. Vom Herd nehmen, Misopaste und Sojasauce einrühren.',
      'Nudeln nach Packungsangabe kochen und auf Schalen verteilen. Mit Brühe, Pak Choi, Pilzen, halbierten Eiern und Frühlingszwiebeln anrichten und mit dem Sesamöl beträufeln.',
    ],
  },
  {
    id: 'veg-erdnussnudeln', title: 'Kalte Erdnussnudeln mit Gurke', batch: 'small', effort: 'leicht', price: 1, carb: 'nudeln', servings: 2, time: 20,
    ingredients: `200 g Mie-Nudeln
1 Gurke
1 Möhre
3 EL Erdnussbutter
3 EL Sojasauce
1 Limette
1 TL Honig
1 Zehe Knoblauch
2 Frühlingszwiebeln
2 EL Sesam`,
    steps: [
      'Nudeln nach Packungsangabe garen, kalt abspülen und abtropfen lassen.',
      'Erdnussbutter mit Sojasauce, Limettensaft, Honig, gepresstem Knoblauch und etwas warmem Wasser glatt rühren.',
      'Gurke und Möhre in feine Stifte, Frühlingszwiebeln in Ringe schneiden.',
      'Sesam ohne Fett rösten. Alles mischen und mit dem Sesam bestreuen.',
    ],
  },
  {
    id: 'veg-brokkoli-pesto', title: 'Pasta mit Brokkoli-Pesto', batch: 'small', effort: 'leicht', price: 1, carb: 'nudeln', servings: 2, time: 25,
    ingredients: `250 g Fusilli
1 Brokkoli
40 g Mandeln
50 g Parmesan
1 Zehe Knoblauch
1 Zitrone
5 EL Olivenöl`,
    steps: [
      'Brokkoli in Röschen teilen und 4 Minuten in Salzwasser kochen, mit einer Schaumkelle herausheben. Fusilli im selben Wasser kochen und eine Tasse Nudelwasser aufheben.',
      'Zwei Drittel des Brokkolis mit Mandeln, Parmesan, Knoblauch, Olivenöl und etwas Zitronensaft zu einem Pesto pürieren, mit Salz und Pfeffer würzen.',
      'Nudeln mit Pesto, dem restlichen Brokkoli und einem Schuss Nudelwasser mischen.',
    ],
  },
  {
    id: 'veg-tortellini-pfanne', title: 'Tortellini in Spinat-Rahm', batch: 'small', effort: 'leicht', price: 2, carb: 'nudeln', servings: 2, time: 15,
    ingredients: `400 g Käse-Tortellini (Kühlregal)
1 Zwiebel
200 g Babyspinat
150 ml Sahne
150 g Cherrytomaten
40 g Parmesan
Muskat`,
    steps: [
      'Zwiebel fein würfeln und in Öl glasig dünsten. Tomaten halbieren und 2 Minuten mitbraten.',
      'Tortellini nach Packungsangabe garen.',
      'Sahne zur Zwiebel geben, aufkochen, Spinat darin zusammenfallen lassen und mit Muskat, Salz und Pfeffer würzen.',
      'Tortellini unterheben und mit Parmesan servieren.',
    ],
  },
  // ---------- Reis ----------
  {
    id: 'veg-bibimbap', title: 'Bibimbap mit Spiegelei', batch: 'small', effort: 'mittel', price: 2, carb: 'reis', servings: 2, time: 40,
    ingredients: `150 g Sushi-Reis
2 Möhren
1 Zucchini
150 g Babyspinat
150 g Champignons
2 Eier
2 EL Gochujang (koreanische Chilipaste)
2 EL Sojasauce
1 EL Sesamöl
1 TL Zucker
1 EL Sesam`,
    steps: [
      'Reis waschen und nach Packungsangabe garen.',
      'Möhren und Zucchini in feine Stifte, Champignons in Scheiben schneiden. Jedes Gemüse und den Spinat nacheinander kurz in der Pfanne braten und leicht salzen.',
      'Gochujang mit Sojasauce, Sesamöl, Zucker und einem Schuss Wasser verrühren.',
      'Eier als Spiegeleier braten. Reis in Schalen geben, Gemüse und Ei darauf anrichten, mit Sauce und Sesam servieren und am Tisch vermengen.',
    ],
  },
  {
    id: 'veg-sushi-bowl', title: 'Sushi-Bowl mit Edamame und Avocado', batch: 'small', effort: 'leicht', price: 3, carb: 'reis', servings: 2, time: 30,
    ingredients: `200 g Sushi-Reis
3 EL Reisessig
1 TL Zucker
150 g TK-Edamame (ohne Schale)
1 Avocado
½ Gurke
1 Möhre
200 g Räuchertofu
3 EL Sojasauce
1 EL Sesam
1 Noriblatt`,
    steps: [
      'Reis waschen, nach Packungsangabe garen und noch warm mit Reisessig, Zucker und etwas Salz mischen.',
      'Edamame 4 Minuten in Salzwasser kochen. Gurke und Möhre in feine Scheiben, Avocado in Spalten und Noriblatt in Streifen schneiden.',
      'Räuchertofu würfeln und in etwas Öl knusprig braten, mit einem Schuss Sojasauce ablöschen.',
      'Reis in Schalen geben, alles darauf anrichten und mit Sesam, Nori und der restlichen Sojasauce servieren.',
    ],
  },
  {
    id: 'veg-spargelrisotto', title: 'Risotto mit grünem Spargel und Zitrone', batch: 'small', effort: 'mittel', price: 3, carb: 'reis', servings: 2, time: 40,
    ingredients: `200 g Risottoreis
400 g grüner Spargel
1 Schalotte
800 ml Gemüsebrühe
50 g Parmesan
30 g Butter
1 Bio-Zitrone`,
    steps: [
      'Holzige Enden vom Spargel abschneiden, die Stangen in 3 cm lange Stücke schneiden, Spitzen beiseitelegen. Brühe heiß halten.',
      'Schalotte fein würfeln und in der Hälfte der Butter glasig dünsten, Reis 2 Minuten mitdünsten.',
      'Nach und nach Brühe angießen und unter Rühren etwa 18 Minuten garen. Spargelstücke nach 8 Minuten, die Spitzen nach 13 Minuten zugeben.',
      'Vom Herd nehmen, restliche Butter, Parmesan, Zitronenabrieb und etwas Zitronensaft unterrühren und mit Salz und Pfeffer abschmecken.',
    ],
  },
  {
    id: 'veg-kuerbisrisotto', title: 'Kürbisrisotto mit Gorgonzola', batch: 'small', effort: 'mittel', price: 2, carb: 'reis', servings: 2, time: 45,
    ingredients: `200 g Risottoreis
400 g Hokkaido-Kürbis
1 Zwiebel
800 ml Gemüsebrühe
80 g Gorgonzola
20 g Butter
4 Zweige Thymian`,
    steps: [
      'Kürbis in 1 cm große Würfel schneiden, Zwiebel fein hacken. Brühe erhitzen.',
      'Zwiebel in der Butter glasig dünsten, die Hälfte des Kürbisses und den Thymian zugeben und 3 Minuten mitdünsten. Reis einrühren.',
      'Nach und nach heiße Brühe angießen und unter Rühren etwa 20 Minuten garen. Währenddessen den restlichen Kürbis in einer zweiten Pfanne in Öl goldbraun braten.',
      'Thymianzweige entfernen, Gorgonzola unter den Risotto rühren, abschmecken und mit dem gebratenen Kürbis servieren.',
    ],
  },
  {
    id: 'veg-tofu-suess-sauer', title: 'Tofu süß-sauer mit Ananas', batch: 'small', effort: 'leicht', price: 2, carb: 'reis', servings: 2, time: 30,
    ingredients: `150 g Reis
250 g Tofu
2 EL Speisestärke
1 rote Paprikaschote
1 Zwiebel
1 kleine Dose Ananas
3 EL Ketchup
2 EL Sojasauce
2 EL Reisessig
1 EL Zucker`,
    steps: [
      'Reis kochen. Tofu trocken tupfen, würfeln, in der Speisestärke wenden und in Öl rundum knusprig braten. Herausnehmen.',
      'Paprika und Zwiebel in Stücke schneiden und bei starker Hitze 4 Minuten braten.',
      'Ananas abgießen und den Saft auffangen. Saft mit Ketchup, Sojasauce, Essig und Zucker verrühren und in die Pfanne geben, 2 Minuten einköcheln.',
      'Ananas und Tofu unterheben und mit Reis servieren.',
    ],
  },
  {
    id: 'veg-pilz-stroganoff', title: 'Pilz-Stroganoff mit Reis', batch: 'small', effort: 'leicht', price: 2, carb: 'reis', servings: 2, time: 30,
    ingredients: `150 g Reis
500 g gemischte Pilze
1 Zwiebel
1 EL Tomatenmark
1 TL Paprikapulver
200 ml Gemüsebrühe
150 g Schmand
1 TL Senf
2 Gewürzgurken
½ Bund Petersilie`,
    steps: [
      'Reis kochen. Pilze in Scheiben schneiden und portionsweise in Öl kräftig bräunen.',
      'Zwiebel in Streifen schneiden und mitbraten, Tomatenmark und Paprikapulver kurz mitrösten.',
      'Mit Brühe ablöschen und 5 Minuten köcheln, Schmand und Senf einrühren und nicht mehr kochen lassen.',
      'Gewürzgurken in feine Streifen schneiden und unterheben, mit Salz und Pfeffer abschmecken und mit Petersilie zum Reis servieren.',
    ],
  },
  // ---------- Bulgur, Couscous, Quinoa ----------
  {
    id: 'veg-bulgur-rote-bete', title: 'Bulgur-Salat mit Roter Bete und Orange', batch: 'small', effort: 'leicht', price: 1, carb: 'bulgur', servings: 2, time: 25,
    ingredients: `150 g Bulgur
250 g Rote Bete (vorgegart)
1 Orange
80 g Feldsalat
100 g Feta
30 g Walnüsse
2 EL Balsamicoessig
3 EL Olivenöl
1 TL Honig`,
    steps: [
      'Bulgur in der doppelten Menge Salzwasser garen und etwas abkühlen lassen.',
      'Orange schälen und filetieren, den Saft dabei auffangen. Rote Bete in Spalten schneiden.',
      'Orangensaft mit Essig, Öl, Honig, Salz und Pfeffer verrühren.',
      'Bulgur, Rote Bete, Orange und Feldsalat mit dem Dressing mischen, Feta und Walnüsse darüberbröseln.',
    ],
  },
  {
    id: 'veg-couscous-puffer', title: 'Couscous-Puffer mit Minzjoghurt', batch: 'small', effort: 'leicht', price: 1, carb: 'couscous', servings: 2, time: 30,
    ingredients: `150 g Couscous
2 Möhren
2 Eier
3 EL Mehl
80 g Feta
1 TL Kreuzkümmel
200 g Joghurt
½ Bund Minze
1 Zitrone`,
    steps: [
      'Couscous mit gut der gleichen Menge kochendem Salzwasser übergießen, 5 Minuten quellen lassen, auflockern und kurz abkühlen lassen.',
      'Möhren fein raspeln und mit Couscous, Eiern, Mehl, zerbröseltem Feta und Kreuzkümmel verkneten, mit Salz und Pfeffer würzen.',
      'Mit feuchten Händen flache Puffer formen (etwa 4 pro Portion) und in Öl je Seite 4 Minuten goldbraun braten.',
      'Joghurt mit gehackter Minze, etwas Zitronensaft und Salz verrühren und dazu servieren.',
    ],
  },
  {
    id: 'veg-quinoa-bratlinge', title: 'Quinoa-Bratlinge mit Gurkensalat', batch: 'small', effort: 'mittel', price: 2, carb: 'quinoa', servings: 2, time: 55,
    ingredients: `150 g Quinoa
1 Zwiebel
1 Ei
40 g Semmelbrösel
60 g geriebener Gouda
1 TL Senf
1 Gurke
150 g Joghurt
1 EL Weißweinessig
½ Bund Dill`,
    steps: [
      'Quinoa heiß abspülen, in der doppelten Menge Salzwasser 15 Minuten garen und 10 Minuten offen ausdampfen lassen.',
      'Zwiebel fein würfeln, mit Quinoa, Ei, Semmelbröseln, Gouda und Senf vermengen, mit Salz und Pfeffer würzen und 10 Minuten ruhen lassen.',
      'Kleine Bratlinge formen und in Öl je Seite 4–5 Minuten braten.',
      'Gurke hobeln, mit Joghurt, Essig, Dill und Salz mischen und zu den Bratlingen servieren.',
    ],
  },
  // ---------- Hülsenfrüchte ----------
  {
    id: 'veg-falafel-bowl', title: 'Falafel-Bowl mit Hummus', batch: 'small', effort: 'mittel', price: 2, carb: 'linsen', servings: 2, time: 40,
    ingredients: `1 Dose Kichererbsen
1 Zwiebel
2 Zehen Knoblauch
1 Bund Petersilie
1 TL Kreuzkümmel
3 EL Mehl
150 g Hummus
200 g Cherrytomaten
½ Gurke
2 EL Tahin
1 Zitrone`,
    steps: [
      'Kichererbsen abspülen und sehr gut abtrocknen. Mit grob geschnittener Zwiebel, Knoblauch, Petersilie, Kreuzkümmel und Salz grob zerkleinern (nicht zu Brei).',
      'Mehl unterkneten, 15 Minuten kühl stellen und zu kleinen Bällchen formen (etwa 6 pro Portion), etwas flach drücken.',
      'In reichlich Öl rundum 6–8 Minuten goldbraun braten.',
      'Tomaten und Gurke schneiden. Tahin mit Zitronensaft, Salz und etwas Wasser cremig rühren.',
      'Hummus, Gemüse und Falafel in Schalen anrichten und mit der Tahin-Sauce beträufeln.',
    ],
  },
  {
    id: 'veg-gigantes', title: 'Weiße Bohnen in Tomatensauce mit Feta', batch: 'small', effort: 'leicht', price: 1, carb: 'linsen', servings: 2, time: 35,
    ingredients: `1 große Dose weiße Riesenbohnen
1 Dose gehackte Tomaten
1 Zwiebel
2 Zehen Knoblauch
1 EL Tomatenmark
1 TL Oregano
1 TL Honig
150 g Feta
½ Baguette`,
    steps: [
      'Zwiebel und Knoblauch hacken und in Olivenöl weich dünsten, Tomatenmark kurz mitrösten.',
      'Tomaten, Oregano und Honig zugeben, 8 Minuten einköcheln und mit Salz und Pfeffer würzen.',
      'Abgespülte Bohnen untermischen, in eine Form geben, Feta darüberbröseln und bei 200 °C Ober-/Unterhitze 15 Minuten überbacken.',
      'Mit Baguette servieren.',
    ],
  },
  {
    id: 'veg-kichererbsen-salat', title: 'Kichererbsen-Salat mit gerösteter Paprika', batch: 'small', effort: 'leicht', price: 1, carb: 'linsen', servings: 2, time: 30,
    ingredients: `1 Dose Kichererbsen
2 rote Paprikaschoten
1 rote Zwiebel
80 g Rucola
100 g Feta
1 TL Kreuzkümmel
1 Zitrone
3 EL Olivenöl`,
    steps: [
      'Paprika in breite Streifen schneiden, mit den abgetropften Kichererbsen, zwei Dritteln des Öls, Kreuzkümmel und Salz auf einem Blech mischen und bei 220 °C Ober-/Unterhitze 20 Minuten rösten.',
      'Zwiebel in feine Ringe schneiden und mit Zitronensaft und etwas Salz 10 Minuten ziehen lassen.',
      'Alles mit Rucola und dem restlichen Öl mischen und mit zerbröseltem Feta servieren.',
    ],
  },
  // ---------- Ohne klassische Beilage ----------
  {
    id: 'veg-halloumi-burger', title: 'Halloumi-Burger mit Avocado', batch: 'small', effort: 'leicht', price: 3, carb: 'ohne', servings: 2, time: 20,
    ingredients: `2 Burgerbrötchen
250 g Halloumi
1 Avocado
1 Tomate
1 rote Zwiebel
2 Handvoll Rucola
3 EL Joghurt
1 TL Honig
1 Limette`,
    steps: [
      'Zwiebel in feine Ringe schneiden und mit etwas Limettensaft und Salz ziehen lassen. Tomate in Scheiben schneiden.',
      'Avocado mit Limettensaft, Salz und Pfeffer zerdrücken. Joghurt mit Honig und etwas Salz verrühren.',
      'Halloumi in 1 cm dicke Scheiben schneiden und ohne Fett je Seite 2–3 Minuten goldbraun braten. Brötchen aufschneiden und kurz mitrösten.',
      'Brötchen mit Joghurtsauce, Avocado, Halloumi, Tomate, Zwiebel und Rucola belegen.',
    ],
  },
  {
    id: 'veg-bauernsalat', title: 'Griechischer Bauernsalat mit Ofenfeta', batch: 'small', effort: 'leicht', price: 2, carb: 'ohne', servings: 2, time: 25,
    ingredients: `200 g Feta
400 g Tomaten
1 Gurke
1 grüne Paprikaschote
1 rote Zwiebel
80 g schwarze Oliven
1 TL Oregano
4 EL Olivenöl
1 EL Rotweinessig
½ Fladenbrot`,
    steps: [
      'Feta in eine kleine Form legen, mit etwas Olivenöl und der Hälfte des Oreganos würzen und bei 200 °C Ober-/Unterhitze 15 Minuten backen.',
      'Tomaten und Gurke in grobe Stücke, Paprika in Streifen und Zwiebel in Ringe schneiden.',
      'Mit Oliven, restlichem Oregano, Olivenöl, Essig, Salz und Pfeffer mischen.',
      'Den warmen Feta auf den Salat geben und mit Fladenbrot servieren.',
    ],
  },
  {
    id: 'veg-quesadillas', title: 'Quesadillas mit Süßkartoffel und schwarzen Bohnen', batch: 'small', effort: 'leicht', price: 2, carb: 'ohne', servings: 2, time: 35,
    ingredients: `4 Weizentortillas
1 Süßkartoffel (ca. 350 g)
1 Dose schwarze Bohnen
1 TL Kreuzkümmel
150 g geriebener Cheddar
2 Frühlingszwiebeln
150 g Schmand
1 Limette`,
    steps: [
      'Süßkartoffel schälen, würfeln, 12 Minuten in Salzwasser weich kochen und mit einer Gabel zerdrücken.',
      'Abgespülte Bohnen, Kreuzkümmel und Frühlingszwiebeln in Ringen untermischen und mit Salz abschmecken.',
      'Je eine Tortillahälfte mit der Masse und Cheddar belegen, zusammenklappen und in der Pfanne ohne Fett je Seite 3 Minuten knusprig braten.',
      'Schmand mit Limettensaft und Salz verrühren und dazu servieren.',
    ],
  },
  {
    id: 'veg-ofencamembert', title: 'Ofencamembert mit Birne und Feldsalat', batch: 'small', effort: 'leicht', price: 2, carb: 'ohne', servings: 2, time: 25,
    ingredients: `1 Ofencamembert (ca. 300 g)
1 Birne
100 g Feldsalat
30 g Walnüsse
2 EL Preiselbeeren (Glas)
2 EL Balsamicoessig
3 EL Olivenöl
1 TL Senf
½ Baguette`,
    steps: [
      'Camembert nach Packungsangabe im Ofen backen (etwa 20 Minuten bei 180 °C Ober-/Unterhitze), das Baguette die letzten 5 Minuten mit aufbacken.',
      'Essig, Olivenöl, Senf, Salz und Pfeffer zu einem Dressing verrühren.',
      'Birne in dünne Spalten schneiden und mit Feldsalat, gehackten Walnüssen und dem Dressing mischen.',
      'Camembert mit Preiselbeeren, Salat und Baguette servieren.',
    ],
  },
  {
    id: 'veg-gefuellte-suesskartoffel', title: 'Gefüllte Ofen-Süßkartoffeln mit Kichererbsen', batch: 'small', effort: 'leicht', price: 1, carb: 'ohne', servings: 2, time: 60,
    ingredients: `2 Süßkartoffeln (je ca. 300 g)
1 Dose Kichererbsen
100 g Babyspinat
1 TL Paprikapulver
1 TL Kreuzkümmel
150 g Joghurt
2 EL Tahin
1 Zitrone`,
    steps: [
      'Süßkartoffeln waschen, mehrfach einstechen und bei 200 °C Ober-/Unterhitze 50 Minuten backen, bis sie weich sind.',
      'Kichererbsen abtropfen lassen, mit Öl, Paprikapulver, Kreuzkümmel und Salz mischen und die letzten 20 Minuten auf dem Blech mitrösten.',
      'Joghurt mit Tahin, Zitronensaft und Salz verrühren.',
      'Süßkartoffeln längs aufschneiden, etwas auflockern und mit Spinat, Kichererbsen und Joghurtsauce füllen.',
    ],
  },
  {
    id: 'veg-kaiserschmarrn', title: 'Kaiserschmarrn mit Zwetschgenröster', batch: 'small', effort: 'mittel', price: 1, carb: 'ohne', servings: 2, time: 30,
    ingredients: `4 Eier
150 g Mehl
250 ml Milch
2 EL Zucker
40 g Butter
30 g Rosinen
1 Glas Zwetschgenröster (oder Pflaumenkompott)
Puderzucker`,
    steps: [
      'Eier trennen. Eigelb mit Mehl, Milch, der Hälfte des Zuckers und einer Prise Salz glatt rühren. Eiweiß steif schlagen und unterheben.',
      'Die Hälfte der Butter in einer großen Pfanne schmelzen, den Teig hineingeben, Rosinen darüberstreuen und bei mittlerer Hitze 5 Minuten backen.',
      'Vierteln, wenden und weitere 3 Minuten backen. Mit zwei Gabeln in Stücke reißen.',
      'Restliche Butter und Zucker zugeben und kurz karamellisieren. Mit Puderzucker und Zwetschgenröster servieren.',
    ],
  },
  {
    id: 'veg-pizza', title: 'Schnelle Pfannenpizza Margherita', batch: 'small', effort: 'leicht', price: 1, carb: 'ohne', servings: 2, time: 30,
    ingredients: `250 g Mehl
2 TL Backpulver
150 g Joghurt
2 EL Olivenöl
200 g passierte Tomaten
1 TL Oregano
125 g Mozzarella
½ Bund Basilikum`,
    steps: [
      'Mehl, Backpulver, Joghurt, die Hälfte des Olivenöls und etwas Salz verkneten, dabei löffelweise so viel Wasser zugeben, bis der Teig glatt ist. 10 Minuten ruhen lassen.',
      'Passierte Tomaten mit Oregano, Salz und Pfeffer verrühren. Mozzarella in kleine Stücke zupfen und abtropfen lassen.',
      'Teig portionsweise flach ausrollen und nacheinander in einer ofenfesten Pfanne mit dem restlichen Öl von einer Seite 3 Minuten anbacken, dann wenden.',
      'Mit Tomatensauce und Mozzarella belegen und zugedeckt 5–6 Minuten fertig garen (oder kurz unter den Backofengrill stellen). Mit Basilikum servieren.',
    ],
  },
  {
    id: 'veg-semmelknoedel', title: 'Semmelknödel mit Rahmpilzen', batch: 'small', effort: 'aufwendig', price: 2, carb: 'ohne', servings: 2, time: 60,
    ingredients: `250 g altbackene Brötchen
200 ml Milch
2 Eier
1 Zwiebel
1 Bund Petersilie
400 g Champignons
150 ml Sahne
100 ml Gemüsebrühe
20 g Butter
Muskat`,
    steps: [
      'Brötchen in kleine Würfel schneiden, mit der heißen Milch übergießen und 15 Minuten ziehen lassen.',
      'Zwiebel fein würfeln und in der Butter glasig dünsten. Die Hälfte davon mit Eiern, der Hälfte der gehackten Petersilie, Muskat und Salz unter die Brötchen kneten.',
      'Mit feuchten Händen Knödel formen (2 pro Portion) und in siedendem, nicht kochendem Salzwasser 20 Minuten gar ziehen lassen.',
      'Champignons in Scheiben schneiden, in Öl kräftig bräunen, die übrige Zwiebel zugeben, mit Brühe und Sahne ablöschen und 5 Minuten einköcheln.',
      'Mit Salz und Pfeffer abschmecken und mit Knödeln und der restlichen Petersilie servieren.',
    ],
  },
];
