import express from 'express';
import { createClient } from 'redis';

const app = express();

const redisClient = createClient({
  socket: {
    host: 'redis-14665.c264.ap-south-1-1.ec2.redns.redis-cloud.com',
    port: 14665,
  },
  password: 'dbpassword',
});
await redisClient.connect();

redisClient.on('error', (err) => {
  console.error('Redis error:', err);
});

app.get('/', (req, res) => {
  res.status(200).send('Hello from server.');
});

const mockDB = {
  1: { id: 1, name: 'Alice', age: '21' },
  2: { id: 2, name: 'Bob', age: '22' },
};

app.get('/users/:id', async (req, res) => {
  const userId = req.params.id;

  // Check if data is cached
  const cachedUser = await redisClient.get(`user:${userId}`);
  if (cachedUser) {
    console.log('Data exists in cache.');
    return res.status(200).json({
      status: 'success',
      source: 'cache',
      user: JSON.parse(cachedUser),
    });
  }

  // Fetch data from database
  console.log('Fetching data from database.');
  const user = mockDB[userId];
  if (!user) {
    return res.status(404).json({
      status: 'fail',
      message: 'No user found with that id.',
    });
  }

  // Cache the data
  await redisClient.set(`user:${userId}`, JSON.stringify(user));

  res.status(200).json({
    status: 'success',
    source: 'database',
    user,
  });
});

const port = 8000;
app.listen(port, () => {
  console.log(`Server is listening on port ${port}...`);
});
