const express = require("express");

const userRouters = require("./routes/users");
const booksRouters = require("./routes/books");

const app = express();
const PORT = 8081;

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Home Page :-)"
    });
});

app.use("/users", userRouters);
app.use("/books", booksRouters);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route Not Found"
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
