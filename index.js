require('dotenv').config();
const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// Initialize Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Health check endpoint
app.get('/', (req, res) => {
  res.send('Supabase backend is running');
});

// API to create a campaign
app.post('/campaigns', async (req, res) => {
  const {
    organizer_id,
    title,
    description,
    game_title,
    entry_fee,
    max_players,
    start_date,
    end_date,
    verification_required = true,
    payout_rule,
    status = 'pending',
  } = req.body;

  if (!organizer_id || !title || !game_title || !entry_fee || !max_players || !start_date || !end_date || !payout_rule) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('campaigns')
      .insert([
        {
          organizer_id,
          title,
          description,
          game_title,
          entry_fee,
          max_players,
          start_date,
          end_date,
          verification_required,
          payout_rule,
          status,
        },
      ]);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json({ message: 'Campaign created', campaign: data[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API to list all campaigns
app.get('/campaigns', async (req, res) => {
  try {
    const { data, error } = await supabase.from('campaigns').select('*');
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});
