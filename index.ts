import express from "express";
import path, { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import fs from "fs";

const PORT = 8000;
const app = express();

app.use(express.json()); //agar bisa menerima request body

//getData function
const getData = () => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    const filepath = path.join(__dirname, "./db.json");
    const rawData = fs.readFileSync(filepath).toString();
    return rawData;
};

//writeData function
const writeData = (data: string) => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    const filepath = path.join(__dirname, "./db.json");
    fs.writeFileSync(filepath, data)
}

app.get("/api", (req, res) => {
    res.status(200).send("Welcome to rest-api using express js");
});

app.get("/todos", (req, res) => {
    const result = JSON.parse(getData());
    res.status(200).send(result.todos);
});

//======= GET TODO BY ID =========
app.get("/todos/:id", (req, res) => {
    //get all data users
    const result = JSON.parse(getData());

    //convert id from string to number
    const id = Number(req.params.id);

    //using find() method to find id
    const todo = result.todos.find((t: any) => t.id === id);

    //if to do not found send 404
    if (!todo) {
        return res.status(404).send({ message: "Todo not found" });
    }

    //if to do found send 200
    res.status(200).send(todo);
});

//====== ADD NEW TODO ======
app.post("/todos", (req, res) => {
    //get all data users
    const result = JSON.parse(getData());

    //get latest id
    const latestId = result.todos[result.todos.length - 1].id;

    //tambahkan data baru berdasarkan req body
    result.todos.push({
        id: latestId + 1,
        title: req.body.title,
        completed: req.body.completed,
        createdAt: latestId + 1
    });

    //run writeData function as data added
    writeData(JSON.stringify(result));

    //send response success add new todo
    res.status(200).send({ message: "Add New Todo Succeed." });
})

//====== UPDATE TODO ======
app.put("/todos/:id", (req, res) => {
    //get all data users
    const result = JSON.parse(getData());

    //get id
    const id = Number(req.params.id);

    //find index of todo
    const findTodo = result.todos.findIndex((t: any) => t.id === id);

    //if not found
    if (findTodo === -1) {
        return res.status(404).send({ message: "Todo not found" })
    }

    //update data
    result.todos[findTodo] = {
        ...result.todos[findTodo], //keep old data
        ...req.body, //overwrite with new data
    };

    //save in db.json
    writeData(JSON.stringify(result));

    //send response as data updated
    res.status(200).send({
        message : "Update todo Succeed",
        data: result.todos[findTodo],
    });
});

//====== DELETE TODO ========
app.delete("/todos/:id", (req, res) => {
    //get all data users
    const result = JSON.parse(getData());

    //get id
    const id = Number(req.params.id);

    //find index of todo
    const findTodo = result.todos.findIndex((t: any) => t.id === id);

    //if not found
    if (findTodo === -1) {
        return res.status(404).send({ message: "Todo not found" })
    }

    //remove todo
    const deleteTodo = result.todos.splice(findTodo, 1);

    //save in db.json
    writeData(JSON.stringify(result));

    //send response as data deleted
    res.status(200).send({
        message : "Delete todo Succeed",
        data: deleteTodo[0],
    });
});



app.use((req, res) => res.status(404).send("route not found"));

app.listen(PORT, () => {
    console.log(`server running on port ${PORT}`);
})