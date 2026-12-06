import db from "../config/db.js";

export async function createBet(req, res) {
    try {
        const { title, group_id } = req.body;

        if (typeof title !== "string" || !title.trim() || !group_id) {
            return res.status(400).json({ message: "A topic title and group are required" });
        }

        const [groups] = await db.query(
            "SELECT g.id FROM `groups` g JOIN group_members gm ON gm.group_id = g.id WHERE g.id = ? AND gm.user_id = ?",
            [group_id, req.user.id]
        );

        if (groups.length === 0) {
            return res.status(404).json({ message: "Group not found or user is not a member" });
        }

        const [result] = await db.query(
            "INSERT INTO bet (title, group_id) VALUES (?, ?)",
            [title.trim(), group_id]
        );

        return res.status(201).json({
            message: "Bet topic created successfully",
            bet: { id: result.insertId, title: title.trim(), group_id }
        });
    } catch (error) {
        return res.status(500).json({ message: "Error creating bet", error: error.message });
    }
}

export async function createWager(req, res) {
    try {
        const { prediction, stake, payout, bet_id, group_id } = req.body;
        const user_id = req.user.id;
        const numericStake = Number(stake);
        const numericPayout = Number(payout);

        if (
            !prediction ||
            !bet_id ||
            !user_id ||
            !Number.isFinite(numericStake) ||
            numericStake <= 0 ||
            !Number.isFinite(numericPayout) ||
            numericPayout < 0
        ) {
            return res.status(400).json({ message: "Could not place wager. Invalid data" });
        }

        const [bets] = await db.query(
            "SELECT id, group_id FROM bet WHERE id = ?",
            [bet_id]
        );

        if (bets.length === 0) {
            return res.status(404).json({ message: "Bet not found" });
        }

        const [membership] = await db.query(
            "SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?",
            [bets[0].group_id, user_id]
        );

        if (membership.length === 0) {
            return res.status(403).json({ message: "You must be a member of this group to wager" });
        }

        if (group_id && String(group_id) !== String(bets[0].group_id)) {
            return res.status(400).json({ message: "The bet does not belong to that group" });
        }

        const [result] = await db.query(
            "INSERT INTO wagers (prediction, stake, payout, bet_id, group_id, user_id) VALUES (?, ?, ?, ?, ?, ?)",
            [prediction, numericStake, numericPayout, bet_id, bets[0].group_id, user_id]
        );

        return res.status(201).json({
            message: "Wager created successfully",
            wager: {
                id: result.insertId,
                prediction,
                stake: numericStake,
                payout: numericPayout,
                bet_id,
                group_id: bets[0].group_id,
                user_id
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Error creating wager", error: error.message });
    }
}

export async function displayGroupWagers(req, res) {
    try {
        const { group_id, bet_id } = req.params;

        if (!group_id) {
            return res.status(400).json({ message: "A group ID is required" });
        }

        const conditions = ["w.group_id = ?", "EXISTS (SELECT 1 FROM group_members gm WHERE gm.group_id = w.group_id AND gm.user_id = ?)"];
        const values = [group_id, req.user.id];

        if (bet_id) {
            conditions.push("w.bet_id = ?");
            values.push(bet_id);
        }

        const [wagers] = await db.query(
            `SELECT w.*, u.username
             FROM wagers w
             LEFT JOIN users u ON u.id = w.user_id
             WHERE ${conditions.join(" AND ")}
             ORDER BY w.id DESC`,
            values
        );

        return res.status(200).json({ wagers });
    } catch (error) {
        return res.status(500).json({ message: "Error loading wagers", error: error.message });
    }
}

export async function displayAllBets(req, res) {
    try {
        const [bets] = await db.query(
            `SELECT b.*, g.group_name
             FROM bet b
             JOIN \`groups\` g ON g.id = b.group_id
             JOIN group_members gm ON gm.group_id = g.id AND gm.user_id = ?
             ORDER BY b.id DESC`
            , [req.user.id]
        );

        return res.status(200).json({ message: "Bets loaded successfully", bets });
    } catch (error) {
        return res.status(500).json({ message: "Error loading bets", error: error.message });
    }
}

export async function displayAllGroups(req, res) {
    try {
        const [groups] = await db.query(
            `SELECT g.*
             FROM \`groups\` g
             JOIN group_members gm ON gm.group_id = g.id
             WHERE gm.user_id = ?
             ORDER BY g.id DESC`,
            [req.user.id]
        );

        return res.status(200).json({ message: "Groups loaded successfully", groups });
    } catch (error) {
        return res.status(500).json({ message: "Error loading groups", error: error.message });
    }
}

export async function displaySpecificBets(req, res) {
    try {
        const { id } = req.params;
        const [bets] = await db.query(
            `SELECT b.*, g.group_name
             FROM bet b
             JOIN \`groups\` g ON g.id = b.group_id
             JOIN group_members gm ON gm.group_id = g.id AND gm.user_id = ?
             WHERE b.id = ?`,
            [req.user.id, id]
        );

        if (bets.length === 0) {
            return res.status(404).json({ message: "Bet not found" });
        }

        return res.status(200).json({ bet: bets[0] });
    } catch (error) {
        return res.status(500).json({ message: "Error loading bet", error: error.message });
    }
}

export async function displayGroupBets(req, res) {
    try {
        const { group_id } = req.params;

        if (!group_id) {
            return res.status(400).json({ message: "A group ID is required" });
        }

        const [bets] = await db.query(
            `SELECT b.*, g.group_name
             FROM bet b
             JOIN \`groups\` g ON g.id = b.group_id
             JOIN group_members gm ON gm.group_id = g.id AND gm.user_id = ?
             WHERE b.group_id = ?
             ORDER BY b.id DESC`,
            [req.user.id, group_id]
        );

        return res.status(200).json({ bets });
    } catch (error) {
        return res.status(500).json({ message: "Error loading group bets", error: error.message });
    }
}

export async function displayBetWagers(req, res) {
    try {
        const { id } = req.params;
        const [wagers] = await db.query(
            `SELECT w.*, u.username
             FROM wagers w
             LEFT JOIN users u ON u.id = w.user_id
             JOIN group_members gm ON gm.group_id = w.group_id AND gm.user_id = ?
             WHERE w.bet_id = ?
             ORDER BY w.id DESC`,
            [req.user.id, id]
        );

        return res.status(200).json({ wagers });
    } catch (error) {
        return res.status(500).json({ message: "Error loading bet wagers", error: error.message });
    }
}

export async function cashOutBets(req, res) {
    try {
        const { id } = req.params;
        const [result] = await db.query(
            `UPDATE bet b
             JOIN group_members gm ON gm.group_id = b.group_id
             SET b.status = 'cashed_out'
             WHERE b.id = ? AND gm.user_id = ?`,
            [id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Bet not found" });
        }

        return res.status(200).json({
            message: "Bet updated successfully",
            betId: id,
            status: "cashed_out"
        });
    } catch (error) {
        return res.status(500).json({ message: "Error updating bet", error: error.message });
    }
}


export async function createGroup(req, res) {
    try {
        const { group_name } = req.body;
        const creator_id = req.user.id;

        if (typeof group_name !== "string" || !group_name.trim()) {
            return res.status(400).json({
                message: "A group name is required"
            });
        }

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const [groupResult] = await connection.query(
                "INSERT INTO `groups` (group_name, creator_id) VALUES (?, ?)",
                [group_name.trim(), creator_id]
            );
            await connection.query(
                "INSERT INTO group_members (group_id, user_id) VALUES (?, ?)",
                [groupResult.insertId, creator_id]
            );
            await connection.commit();

            return res.status(201).json({
                message: "Group created successfully",
                group: { id: groupResult.insertId, group_name: group_name.trim(), creator_id }
            });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        return res.status(500).json({
            message: "Failed to create group",
            error: error.message
        });
    }
}