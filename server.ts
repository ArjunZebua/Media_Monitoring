import app from "./app";

const PORT = Number(process.env.PORT) || 3000;

console.log("Starting server...");
console.log("PORT:", PORT);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});