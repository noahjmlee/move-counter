const express = require('express');
const router = express.Router();

const { getDatabase, saveDatabase } = require('../database');

const moveFields = [
    'move1',
    'move1pp',
    'move2',
    'move2pp',
    'move3',
    'move3pp',
    'move4',
    'move4pp',
];

function getHuntObject(row) {
    return {
        id: row[0],
        name: row[1],
        total_moves: row[2],
        created_at: row[3],
        move1: row[4],
        move1pp: row[5],
        move2: row[6],
        move2pp: row[7],
        move3: row[8],
        move3pp: row[9],
        move4: row[10],
        move4pp: row[11],

        move1pp_current: row[12] ?? row[5],
        move2pp_current: row[13] ?? row[7],
        move3pp_current: row[14] ?? row[9],
        move4pp_current: row[15] ?? row[11],
    };
}

// GET all hunts
router.get('/', (req, res) => {
    try {
        const db = getDatabase();

        const result = db.exec(`
            SELECT * FROM hunts ORDER BY id DESC
        `);

        const hunts = result.length ? result[0].values.map(getHuntObject) : [];

        res.json(hunts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST create hunt
router.post('/', (req, res) => {
    try {
        const { name } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                error: 'Hunt name is required',
            });
        }

        const values = moveFields.map((field) => {
            return req.body[field] ?? null;
        });

        const db = getDatabase();

        db.run(
            `
        INSERT INTO hunts (
            name,
            move1, move1pp,
            move2, move2pp,
            move3, move3pp,
            move4, move4pp,
            move1pp_current,
            move2pp_current,
            move3pp_current,
            move4pp_current
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
            [name.trim(), ...values, values[1], values[3], values[5], values[7]]
        );

        const result = db.exec(
            'SELECT * FROM hunts WHERE id = last_insert_rowid()'
        );

        saveDatabase();

        res.status(201).json(getHuntObject(result[0].values[0]));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT update hunt
router.put('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid hunt ID',
            });
        }

        const db = getDatabase();

        const existing = db.exec('SELECT * FROM hunts WHERE id = ?', [id]);

        if (!existing.length || !existing[0].values.length) {
            return res.status(404).json({
                error: 'Hunt not found',
            });
        }

        const current = getHuntObject(existing[0].values[0]);

        const name = req.body.name === undefined ? current.name : req.body.name;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                error: 'Invalid hunt name',
            });
        }

        const values = moveFields.map((field) => {
            return req.body[field] === undefined
                ? current[field]
                : req.body[field];
        });

        db.run(
            `
            UPDATE hunts SET
                name = ?,
                move1 = ?, move1pp = ?,
                move2 = ?, move2pp = ?,
                move3 = ?, move3pp = ?,
                move4 = ?, move4pp = ?
            WHERE id = ?
        `,
            [name.trim(), ...values, id]
        );

        saveDatabase();

        const updated = db.exec('SELECT * FROM hunts WHERE id = ?', [id]);

        res.json(getHuntObject(updated[0].values[0]));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE hunt
router.delete('/:id', (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid hunt ID',
            });
        }

        const db = getDatabase();

        const existing = db.exec('SELECT id FROM hunts WHERE id = ?', [id]);

        if (!existing.length || !existing[0].values.length) {
            return res.status(404).json({
                error: 'Hunt not found',
            });
        }

        db.run('DELETE FROM hunts WHERE id = ?', [id]);

        saveDatabase();

        res.json({ message: 'Hunt deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Save active hunt progress
router.put('/:id/progress', (req, res) => {
    try {
        const id = Number(req.params.id);
        const db = getDatabase();

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid hunt ID',
            });
        }

        const existing = db.exec('SELECT * FROM hunts WHERE id = ?', [id]);

        if (!existing.length || !existing[0].values.length) {
            return res.status(404).json({
                error: 'Hunt not found',
            });
        }

        const current = getHuntObject(existing[0].values[0]);

        const ppValues = [
            req.body.move1pp_current,
            req.body.move2pp_current,
            req.body.move3pp_current,
            req.body.move4pp_current,
        ];

        const currentPP = [
            current.move1pp_current,
            current.move2pp_current,
            current.move3pp_current,
            current.move4pp_current,
        ];

        const updatedPP = ppValues.map((value, index) => {
            const result =
                value === undefined ? currentPP[index] : Number(value);

            if (!Number.isInteger(result) || result < 0 || result > 64) {
                throw new Error('Invalid PP value');
            }

            return result;
        });

        const totalMoves =
            req.body.total_moves === undefined
                ? current.total_moves
                : Number(req.body.total_moves);

        if (!Number.isSafeInteger(totalMoves) || totalMoves < 0) {
            return res.status(400).json({
                error: 'Invalid move counter',
            });
        }

        db.run(
            `
            UPDATE hunts SET
                move1pp_current = ?,
                move2pp_current = ?,
                move3pp_current = ?,
                move4pp_current = ?,
                total_moves = ?
            WHERE id = ?
        `,
            [...updatedPP, totalMoves, id]
        );

        saveDatabase();

        const updated = db.exec('SELECT * FROM hunts WHERE id = ?', [id]);

        res.json(getHuntObject(updated[0].values[0]));
    } catch (error) {
        res.status(400).json({
            error: error.message,
        });
    }
});

module.exports = router;
