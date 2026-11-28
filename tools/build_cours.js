// Génère un .pptx par cours (assets/cours/) à partir de tools/cours.json.
// Usage : node tools/build_cours.js <chemin vers apply_theme.js (optionnel)>
const fs = require("fs"), path = require("path");
const pptxgen = require("pptxgenjs");
const root = path.join(__dirname, "..");
const cours = JSON.parse(fs.readFileSync(path.join(__dirname, "cours.json"), "utf8"));
const applyThemePath = process.argv[2];
const applyTheme = applyThemePath ? require(applyThemePath).applyTheme : null;
const out = path.join(root, "assets", "cours");
fs.mkdirSync(out, { recursive: true });

function lighten(hex, f) {
  const n = parseInt(hex, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (c) => Math.round(c + (255 - c) * f).toString(16).padStart(2, "0");
  return (m(r) + m(g) + m(b)).toUpperCase();
}

(async () => {
  for (const c of cours) {
    const THEME = {
      name: "MMLB Cours",
      headFontFace: "Cambria", bodyFontFace: "Calibri",
      colors: { dk1: "0F1B2B", lt1: "FFFFFF", dk2: "1C3152", lt2: "F2F4F5",
        accent1: c.accent, accent2: lighten(c.accent, 0.88), accent3: "8E6D22", accent4: "5B6675",
        accent5: "D6DCE2", accent6: "A04A2C", hlink: "1C3152", folHlink: "5B6675" },
    };
    const pres = new pptxgen();
    pres.layout = "LAYOUT_16x9";
    pres.author = "Matthieu Moreau-Le Breton";
    pres.title = c.titre;
    pres.subject = c.sous_titre;
    pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
    const C = pres.SchemeColor;

    pres.defineSlideMaster({
      title: "Titre", background: { color: c.accent },
      objects: [
        { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.35, w: 8.8, h: 1.5, fontSize: 38, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
        { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.0, w: 8.8, h: 0.6, fontSize: 18, italic: true, color: C.background1, margin: 0 }, text: "" } },
        { placeholder: { options: { name: "meta", type: "body", x: 0.6, y: 4.45, w: 8.8, h: 0.6, fontSize: 12, color: C.background1, margin: 0 }, text: "" } },
      ],
    });
    pres.defineSlideMaster({
      title: "Contenu", background: { color: "FFFFFF" },
      objects: [
        { placeholder: { options: { name: "title", type: "title", x: 1.3, y: 0.4, w: 8.2, h: 0.75, fontSize: 28, bold: true, color: C.text2, valign: "middle", align: "left", margin: 0 }, text: "" } },
        { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 1.45, w: 5.4, h: 3.45, fontSize: 15, color: C.text1, valign: "top", margin: 0 }, text: "" } },
        { text: { text: c.titre + " · Matthieu Moreau-Le Breton", options: { x: 0.6, y: 5.12, w: 7.5, h: 0.3, fontSize: 10, color: C.accent4, margin: 0 } } },
      ],
      slideNumber: { x: 9.0, y: 5.12, w: 0.5, h: 0.3, fontSize: 10, color: "5B6675", align: "right" },
    });

    pres.addSection({ title: "Introduction" });
    const s0 = pres.addSlide({ masterName: "Titre", sectionTitle: "Introduction" });
    s0.addText(c.titre, { placeholder: "title" });
    s0.addText(c.sous_titre, { placeholder: "body" });
    s0.addText(c.public + "\nAperçu du cours · Matthieu Moreau-Le Breton", { placeholder: "meta" });
    s0.addNotes("Aperçu du cours « " + c.titre + " » en dix diapositives.");

    pres.addSection({ title: "Contenu" });
    c.diapos.forEach((d, i) => {
      const s = pres.addSlide({ masterName: "Contenu", sectionTitle: "Contenu" });
      s.addShape(pres.shapes.OVAL, { x: 0.6, y: 0.47, w: 0.6, h: 0.6, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "Numero" });
      s.addText(String(i + 1), { x: 0.6, y: 0.47, w: 0.6, h: 0.6, align: "center", valign: "middle", fontSize: 18, bold: true, color: C.background1, fontFace: "Cambria", margin: 0, isTextBox: true, objectName: "NumeroTexte" });
      s.addText(d.t, { placeholder: "title" });
      s.addText(d.b.map((t, j) => ({ text: t, options: { bullet: true, fontSize: 16, paraSpaceAfter: 12, breakLine: j < d.b.length - 1 } })), { placeholder: "body" });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.4, y: 1.45, w: 3.1, h: 3.45, rectRadius: 0.08, fill: { color: C.accent2 }, line: { type: "none" }, objectName: "Encadre" });
      s.addText("À retenir", { x: 6.65, y: 1.65, w: 2.6, h: 0.35, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1, margin: 0, isTextBox: true, objectName: "EncadreTitre" });
      s.addText(d.k, { x: 6.65, y: 2.1, w: 2.6, h: 2.6, fontSize: 16, italic: true, fontFace: "Cambria", color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "EncadreTexte" });
    });

    const file = path.join(out, c.fichier);
    await pres.writeFile({ fileName: file });
    if (applyTheme) await applyTheme(file, THEME);
    console.log("ok", file);
  }
})();
