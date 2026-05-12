require('dotenv').config();
const apiKey = process.env.OMDB_API_KEY
const express = require('express');
const app = express();
const axios = require("axios");
const morgan = require('morgan');

app.use(morgan('dev'));

const cache = {};
const cacheDuration = 24 * 60 * 60 * 1000;

async function getCachedData(url) {
  const now = Date.now();
  const cachedItem = cache[url];

  if (cachedItem && (now - cachedItem.timestamp < cacheDuration)) {
    return cachedItem.data;
  }

  const response = await axios.get(url);
  cache[url] = {
    data: response.data,
    timestamp: now
  };
  return response.data;
}

app.get('/', async (req, res) => {   
    const { i, t } = req.query;
    let omdbUrl = "";
    if (i) {
        // Construct the URL using the IMDb ID
        omdbUrl = `http://www.omdbapi.com/?i=${i}&apikey=${apiKey}`;
        } else if (t) {
        // Construct the URL using the Movie Title
        // encodeURIComponent turns "Baby Driver" into "Baby%20Driver"
        omdbUrl = `http://www.omdbapi.com/?t=${encodeURIComponent(t)}&apikey=${apiKey}`;
    }
    if (omdbUrl) {
       try {
            const movieData = await getCachedData(omdbUrl);
            res.status(200).json(movieData);
        } catch (error) {
            console.log(error);
            res.status(500).send('Internal Server Error');
        }
    } else {
        // Fallback if no query parameters were provided
        res.status(200).send("It's working");
    }
});

// When making calls to the OMDB API make sure to append the '&apikey=8730e0e' parameter
// `http://www.omdbapi.com/?apikey=${apiKey}`
module.exports = app;