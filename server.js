const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const subjects = ["Maths", "English", "Science", "Social Studies", "Coding & Logic", "Creativity & Art"];
const titles = {
  "Maths": ["Number Skills", "Addition & Subtraction", "Shapes and Patterns"],
  "English": ["Words and Vocabulary", "Reading and Comprehension", "Grammar Practice"],
  "Science": ["Living and Non-Living Things", "Our Environment", "Science Explorer"],
  "Social Studies": ["My Community", "Maps and Places", "People and History"],
  "Coding & Logic": ["Patterns and Sequences", "Algorithm Builder", "Logic Puzzles"],
  "Creativity & Art": ["Shapes in Art", "Colour and Design", "Creative Drawing"]
};
const types = ["Printable", "Interactive", "Practice Quiz"];
const levels = ["Easy", "Medium", "Hard"];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const worksheets = [];
for (let grade = 1; grade <= 7; grade++) {
  subjects.forEach((subject, si) => {
    titles[subject].forEach((title, index) => {
      worksheets.push({
        id: `c${grade}-${slug(subject)}-${index + 1}`,
        title: `${title} - Class ${grade}`,
        subject,
        grade,
        type: types[index],
        difficulty: levels[(grade + index + si) % 3],
        popularity: 1000 - (grade * 10 + si * 3 + index),
        activity: index
      });
    });
  });
}

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "NovaPlay Worksheets" }));
app.get("/api/worksheets", (req, res) => {
  const { subject, grade, type, difficulty, search } = req.query;
  let result = worksheets.filter(w =>
    (!subject || w.subject === subject) &&
    (!grade || w.grade === Number(grade)) &&
    (!type || w.type === type) &&
    (!difficulty || w.difficulty === difficulty) &&
    (!search || `${w.title} ${w.subject}`.toLowerCase().includes(String(search).toLowerCase()))
  );
  res.json(result);
});
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "worksheets.html"));
});

app.listen(PORT, () => {
  console.log(`NovaPlay Worksheets running at http://localhost:${PORT}`);
});