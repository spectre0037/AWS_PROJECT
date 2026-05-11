const pool = require('../config/database');

exports.getAdminStats = async (req, res) => {
	try {
		const [events, tickets, revenue, users, activeUsers, popularEvents] = await Promise.all([
			pool.query("SELECT COUNT(*)::int AS count FROM events WHERE status <> 'DELETED'"),
			pool.query("SELECT COUNT(*)::int AS count FROM tickets WHERE status = 'CONFIRMED'"),
			pool.query("SELECT COALESCE(SUM(e.ticket_price), 0)::numeric(12,2) AS revenue FROM tickets t INNER JOIN events e ON e.event_id = t.event_id WHERE t.status = 'CONFIRMED'"),
			pool.query("SELECT COUNT(*)::int AS count FROM users"),
			pool.query("SELECT COUNT(*)::int AS count FROM users WHERE is_active = true"),
			pool.query(
				`SELECT e.event_id, e.title, COUNT(t.ticket_id)::int AS tickets_sold
				 FROM events e
				 LEFT JOIN tickets t ON t.event_id = e.event_id AND t.status = 'CONFIRMED'
				 WHERE e.status <> 'DELETED'
				 GROUP BY e.event_id
				 ORDER BY tickets_sold DESC
				 LIMIT 5`
			)
		]);

		res.json({
			success: true,
			stats: {
				totalEvents: events.rows[0].count,
				totalTicketsSold: tickets.rows[0].count,
				revenue: revenue.rows[0].revenue,
				totalUsers: users.rows[0].count,
				activeUsers: activeUsers.rows[0].count,
				popularEvents: popularEvents.rows
			}
		});
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.getAllUsers = async (req, res) => {
	try {
		const { role } = req.query;
		const params = [];
		let where = '';

		if (role) {
			params.push(role);
			where = 'WHERE role = $1';
		}

		const result = await pool.query(`SELECT * FROM users ${where} ORDER BY created_at DESC`, params);
		res.json({ success: true, users: result.rows });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.moderateEvent = async (req, res) => {
	try {
		const { id } = req.params;
		const { status, adminComment } = req.body;

		if (!['APPROVED', 'REJECTED', 'LIVE', 'CLOSED'].includes(status)) {
			return res.status(400).json({ success: false, error: 'Invalid moderation status' });
		}

		const result = await pool.query(
			`UPDATE events
			 SET status = $1,
				 admin_comment = $2
			 WHERE event_id = $3
			 RETURNING *`,
			[status, adminComment || null, id]
		);

		if (!result.rows.length) {
			return res.status(404).json({ success: false, error: 'Event not found' });
		}

		res.json({ success: true, event: result.rows[0] });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.getPlatformAnalytics = async (req, res) => {
	try {
		const [monthlyRevenue, monthlyTickets, eventStatus, waitlistCounts] = await Promise.all([
			pool.query(
				`SELECT TO_CHAR(DATE_TRUNC('month', t.purchase_date), 'YYYY-MM') AS month, COALESCE(SUM(e.ticket_price), 0)::numeric(12,2) AS revenue
				 FROM tickets t
				 INNER JOIN events e ON e.event_id = t.event_id
				 WHERE t.status = 'CONFIRMED'
				 GROUP BY month
				 ORDER BY month DESC
				 LIMIT 12`
			),
			pool.query(
				`SELECT TO_CHAR(DATE_TRUNC('month', purchase_date), 'YYYY-MM') AS month, COUNT(*)::int AS tickets
				 FROM tickets
				 WHERE status = 'CONFIRMED'
				 GROUP BY month
				 ORDER BY month DESC
				 LIMIT 12`
			),
			pool.query(
				`SELECT status, COUNT(*)::int AS count
				 FROM events
				 WHERE status <> 'DELETED'
				 GROUP BY status`),
			pool.query(
				`SELECT e.event_id, e.title, COUNT(w.waitlist_id)::int AS waitlist_count
				 FROM events e
				 LEFT JOIN waitlist w ON w.event_id = e.event_id
				 WHERE e.status <> 'DELETED'
				 GROUP BY e.event_id
				 ORDER BY waitlist_count DESC
				 LIMIT 5`
			)
		]);

		res.json({
			success: true,
			analytics: {
				monthlyRevenue: monthlyRevenue.rows,
				monthlyTickets: monthlyTickets.rows,
				eventStatus: eventStatus.rows,
				waitlistCounts: waitlistCounts.rows
			}
		});
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};
