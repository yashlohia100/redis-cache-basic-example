import express from 'express';

const app = express();

app.get('/', (req, res) => {
  res.status(200).send('Hello from server.');
});

const mockDB = {
  1: { id: 1, name: 'Alice', age: '21' },
  2: { id: 2, name: 'Bob', age: '22' },
};

app.get('/users/:id', (req, res) => {
  const userId = req.params.id;

  const user = mockDB[userId];
  if (!user) {
    return res.status(404).json({
      status: 'fail',
      message: 'No user found with that id.',
    });
  }

  res.status(200).json({
    status: 'success',
    user,
  });
});

const port = 8000;
app.listen(port, () => {
  console.log(`Server is listening on port ${port}...`);
});
