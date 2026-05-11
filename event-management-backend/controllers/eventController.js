const pool = require('../config/database');
const { getUserIdForClaims } = require('../services/userService');

function mapEventRow(row) {
	return {
		id: row.event_id,
		title: row.title,
		description: row.description,
		date: row.event_date,
		venue: row.venue,
		price: Number(row.ticket_price),
		totalCapacity: row.total_capacity,
		remainingCapacity: row.remaining_capacity,
		status: row.status,
		posterUrl: row.poster_url,
		adminComment: row.admin_comment,
		createdAt: row.created_at,
		society: {
			id: row.society_id,
			name: row.society_full_name,
			email: row.society_email,
			societyName: row.society_name
		},
		stats: {
			ticketsSold: Number(row.tickets_sold || 0),
			waitlistCount: Number(row.waitlist_count || 0)
		}
	};
}

async function fetchEvents({ where = [], params = [], limit = 12, offset = 0, orderBy = 'e.event_date ASC' } = {}) {
	const query = `
		SELECT
			e.*,
			u.full_name AS society_full_name,
			u.email AS society_email,
			u.society_name,
			COALESCE(ticket_counts.tickets_sold, 0) AS tickets_sold,
			COALESCE(waitlist_counts.waitlist_count, 0) AS waitlist_count
		FROM events e
		LEFT JOIN users u ON u.user_id = e.society_id
		LEFT JOIN (
			SELECT event_id, COUNT(*) AS tickets_sold
			FROM tickets
			WHERE status = 'CONFIRMED'
			GROUP BY event_id
		) ticket_counts ON ticket_counts.event_id = e.event_id
		LEFT JOIN (
			SELECT event_id, COUNT(*) AS waitlist_count
			FROM waitlist
			GROUP BY event_id
		) waitlist_counts ON waitlist_counts.event_id = e.event_id
		${where.length ? `WHERE ${where.join(' AND ')}` : ''}
		ORDER BY ${orderBy}
		LIMIT $${params.length + 1}
		OFFSET $${params.length + 2}
	`;

	const result = await pool.query(query, [...params, limit, offset]);
	return result.rows.map(mapEventRow);
}

exports.getEvents = async (req, res) => {
	try {
		const {
			search = '',
			society,
			date,
			minPrice,
			maxPrice,
			availability,
			status = 'APPROVED',
			page = 1,
			limit = 12
		} = req.query;

		const filters = ['e.status <> $1'];
		const params = ['DELETED'];

		if (search) {
			params.push(`%${search}%`);
			filters.push(`(e.title ILIKE $${params.length} OR e.description ILIKE $${params.length} OR e.venue ILIKE $${params.length})`);
		}

		if (society) {
			params.push(`%${society}%`);
			filters.push(`(u.society_name ILIKE $${params.length} OR u.full_name ILIKE $${params.length})`);
		}

		if (date) {
			params.push(date);
			filters.push(`DATE(e.event_date) = $${params.length}`);
		}

		if (minPrice) {
			params.push(minPrice);
			filters.push(`e.ticket_price >= $${params.length}`);
		}

		if (maxPrice) {
			params.push(maxPrice);
			filters.push(`e.ticket_price <= $${params.length}`);
		}

		if (availability === 'available') {
			filters.push('e.remaining_capacity > 0');
		}

		if (status && status !== 'all') {
			params.push(status);
			filters.push(`e.status = $${params.length}`);
		}

		const pageNumber = Number(page) || 1;
		const pageSize = Number(limit) || 12;
		const offset = (pageNumber - 1) * pageSize;

		const events = await fetchEvents({ where: filters, params, limit: pageSize, offset });
		const total = await pool.query(
			`SELECT COUNT(*)::int AS count
			 FROM events e
			 LEFT JOIN users u ON u.user_id = e.society_id
			 ${filters.length ? `WHERE ${filters.join(' AND ')}` : ''}`,
			params
		);

		res.json({
			success: true,
			events,
			pagination: {
				page: pageNumber,
				limit: pageSize,
				total: total.rows[0].count,
				pages: Math.ceil(total.rows[0].count / pageSize)
			}
		});
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.getFeaturedEvents = async (req, res) => {
	try {
		const events = await fetchEvents({
			where: ['e.status = $1', 'e.event_date >= NOW()'],
			params: ['APPROVED'],
			limit: 6,
			offset: 0,
			orderBy: 'e.event_date ASC'
		});

		res.json({ success: true, events });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.getMyEvents = async (req, res) => {
	try {
		const society = await getUserIdForClaims(req.user, req.user.role);
		const result = await pool.query(
			`SELECT
				e.*,
				u.full_name AS society_full_name,
				u.email AS society_email,
				u.society_name,
				COALESCE(ticket_counts.tickets_sold, 0) AS tickets_sold,
				COALESCE(waitlist_counts.waitlist_count, 0) AS waitlist_count
			 FROM events e
			 LEFT JOIN users u ON u.user_id = e.society_id
			 LEFT JOIN (
				 SELECT event_id, COUNT(*) AS tickets_sold
				 FROM tickets
				 WHERE status = 'CONFIRMED'
				 GROUP BY event_id
			 ) ticket_counts ON ticket_counts.event_id = e.event_id
			 LEFT JOIN (
				 SELECT event_id, COUNT(*) AS waitlist_count
				 FROM waitlist
				 GROUP BY event_id
			 ) waitlist_counts ON waitlist_counts.event_id = e.event_id
			 WHERE e.society_id = $1
			 ORDER BY e.created_at DESC`,
			[society.user_id]
		);

		res.json({ success: true, events: result.rows.map(mapEventRow) });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.getEventById = async (req, res) => {
	try {
		const { id } = req.params;
		const events = await fetchEvents({
			where: ['e.event_id = $1'],
			params: [id],
			limit: 1,
			offset: 0
		});

		if (!events.length) {
			return res.status(404).json({ success: false, error: 'Event not found' });
		}

		const similarEvents = await fetchEvents({
			where: ['e.event_id <> $1', 'e.status = $2'],
			params: [id, 'APPROVED'],
			limit: 4,
			offset: 0,
			orderBy: 'e.created_at DESC'
		});

		res.json({ success: true, event: events[0], similarEvents });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.createEvent = async (req, res) => {
	try {
		const { title, description, eventDate, venue, ticketPrice, totalCapacity, posterUrl, status } = req.body;

		if (!title || !eventDate || !venue || !ticketPrice || !totalCapacity) {
			return res.status(400).json({ success: false, error: 'Missing required event fields' });
		}

		const society = await getUserIdForClaims(req.user, req.user.role);
		const insert = await pool.query(
			`INSERT INTO events (
				society_id,
				title,
				description,
				event_date,
				venue,
				ticket_price,
				total_capacity,
				remaining_capacity,
				status,
				poster_url
			) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
			RETURNING *`,
			[
				society.user_id,
				title,
				description || null,
				eventDate,
				venue,
				ticketPrice,
				totalCapacity,
				totalCapacity,
				req.user.role === 'admin' && status ? status : 'PENDING',
				posterUrl || null
			]
		);

		res.status(201).json({
			success: true,
			event: mapEventRow({
				...insert.rows[0],
				society_full_name: society.full_name,
				society_email: society.email,
				society_name: society.society_name,
				tickets_sold: 0,
				waitlist_count: 0
			})
		});
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.updateEvent = async (req, res) => {
	try {
		const { id } = req.params;
		const existing = await pool.query('SELECT * FROM events WHERE event_id = $1 LIMIT 1', [id]);

		if (!existing.rows.length) {
			return res.status(404).json({ success: false, error: 'Event not found' });
		}

		const society = await getUserIdForClaims(req.user, req.user.role);
		if (req.user.role !== 'admin' && Number(existing.rows[0].society_id) !== Number(society.user_id)) {
			return res.status(403).json({ success: false, error: 'You can only update your own events' });
		}

		const fields = [];
		const values = [];
		const writable = {
			title: req.body.title,
			description: req.body.description,
			event_date: req.body.eventDate,
			venue: req.body.venue,
			ticket_price: req.body.ticketPrice,
			total_capacity: req.body.totalCapacity,
			poster_url: req.body.posterUrl,
			status: req.body.status
		};

		Object.entries(writable).forEach(([key, value]) => {
			if (value !== undefined && value !== null && value !== '') {
				values.push(value);
				fields.push(`${key} = $${values.length}`);
			}
		});

		if (!fields.length) {
			return res.status(400).json({ success: false, error: 'No fields provided to update' });
		}

		values.push(id);
		const result = await pool.query(
			`UPDATE events SET ${fields.join(', ')} WHERE event_id = $${values.length} RETURNING *`,
			values
		);

		res.json({ success: true, event: result.rows[0] });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.deleteEvent = async (req, res) => {
	try {
		const { id } = req.params;
		const existing = await pool.query('SELECT * FROM events WHERE event_id = $1 LIMIT 1', [id]);

		if (!existing.rows.length) {
			return res.status(404).json({ success: false, error: 'Event not found' });
		}

		const society = await getUserIdForClaims(req.user, req.user.role);
		if (req.user.role !== 'admin' && Number(existing.rows[0].society_id) !== Number(society.user_id)) {
			return res.status(403).json({ success: false, error: 'You can only delete your own events' });
		}

		const result = await pool.query('UPDATE events SET status = $1 WHERE event_id = $2 RETURNING *', ['DELETED', id]);
		res.json({ success: true, event: result.rows[0] });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.uploadPoster = async (req, res) => {
	try {
		if (!req.file) {
			return res.status(400).json({ success: false, error: 'File not received' });
		}

		res.status(200).json({
			success: true,
			message: 'Poster uploaded successfully',
			imageUrl: req.file.location,
			key: req.file.key
		});
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};
