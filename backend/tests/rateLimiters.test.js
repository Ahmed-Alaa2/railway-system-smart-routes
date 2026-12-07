import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

import { authLimiter } from '../src/middlewares/rateLimiters.js';

test('Auth limiter ignores GET session checks but still limits POST attempts to 10', async (t) => {
    const app = express();
    app.use('/api/auth', authLimiter, (_req, res) => res.sendStatus(200));
    const server = app.listen(0);
    t.after(() => server.close());
    const base = `http://127.0.0.1:${server.address().port}/api/auth`;

    for (let i = 0; i < 15; i++) {
        assert.equal((await fetch(`${base}/is-authenticated`)).status, 200);
    }
    for (let i = 0; i < 10; i++) {
        assert.equal((await fetch(`${base}/login`, { method: 'POST' })).status, 200);
    }
    assert.equal((await fetch(`${base}/login`, { method: 'POST' })).status, 429);
});
