import React, { useState } from 'react';
import { Container, TextField, Button, Typography, Box, Alert, Paper, Link } from '@mui/material';
import { postJSON } from '../lib/api.js';
import { EVENT } from '../data/event.js';

const EMPTY = { name: '', email: '', message: '', website: '' };

export default function Contact() {
  const [formData, setFormData] = useState(EMPTY);
  const [status, setStatus] = useState({ state: 'idle', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'sending', text: 'Sending...' });
    const result = await postJSON('/api/contact', formData);
    if (result.ok) {
      setStatus({ state: 'sent', text: "Message sent! We'll get back to you by email." });
      setFormData(EMPTY);
    } else {
      setStatus({ state: 'error', text: result.error });
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Typography variant="h2" gutterBottom>
        Questions?
      </Typography>
      <Typography color="text.secondary" gutterBottom>
        Ask about the menu, changing your order, timing or anything else. Email{' '}
        <Link href={`mailto:${EVENT.contactEmail}`} color="secondary">
          {EVENT.contactEmail}
        </Link>{' '}
        or use the form below.
      </Typography>

      <Paper component="form" onSubmit={handleSubmit} sx={{ p: { xs: 2, sm: 3 }, mt: 3 }}>
        <TextField fullWidth label="Your name" name="name" value={formData.name} onChange={handleChange} margin="normal" inputProps={{ maxLength: 80 }} />
        <TextField fullWidth label="Your email" name="email" type="email" value={formData.email} onChange={handleChange} required margin="normal" inputProps={{ maxLength: 120 }} />
        <TextField
          fullWidth
          label="Your message (include your order ID if it's about an order)"
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          multiline
          rows={8}
          margin="normal"
          inputProps={{ maxLength: 4000 }}
        />
        <Box sx={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }} aria-hidden="true">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
        </Box>
        <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={status.state === 'sending'}>
          {status.state === 'sending' ? 'Sending...' : 'Send'}
        </Button>
        {status.state === 'sent' && <Alert severity="success" sx={{ mt: 2 }}>{status.text}</Alert>}
        {status.state === 'error' && <Alert severity="error" sx={{ mt: 2 }}>{status.text}</Alert>}
      </Paper>
    </Container>
  );
}
