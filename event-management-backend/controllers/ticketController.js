const pool = require('../config/database');
const { getUserIdForClaims } = require('../services/userService');
const { createTicketQrCode } = require('../services/qrService');
const { buildTicketPdfBuffer } = require('../services/pdfService');

async function fetchEventForUpdate(client, eventId) {
	const result = await client.query('SELECT * FROM events WHERE event_id = $1 FOR UPDATE', [eventId]);
	return result.rows[0] || null;
}

async function hasTicketForEvent(client, eventId, studentId) {
	const result = await client.query('SELECT 1 FROM tickets WHERE event_id = $1 AND student_id = $2 LIMIT 1', [eventId, studentId]);
	return result.rows.length > 0;
}

async function hasWaitlistEntry(client, eventId, studentId) {
	const result = await client.query('SELECT 1 FROM waitlist WHERE event_id = $1 AND student_id = $2 LIMIT 1', [eventId, studentId]);
	return result.rows.length > 0;
}

async function createConfirmedTicket(client, eventId, studentId) {
	const result = await client.query(
		`INSERT INTO tickets (event_id, student_id, status)
		 VALUES ($1, $2, 'CONFIRMED')
		 RETURNING *`,
		[eventId, studentId]
	);

	return result.rows[0];
}

async function persistTicketQr(ticket) {
	const qr = await createTicketQrCode({
		ticketId: ticket.ticket_id,
		eventId: ticket.event_id,
		studentId: ticket.student_id,
		ticketCode: `T-${ticket.ticket_id}`
	});

	await pool.query('UPDATE tickets SET qr_code_url = $1 WHERE ticket_id = $2', [qr.qrUrl, ticket.ticket_id]);

	return qr;
}

async function confirmWaitlistedUser(eventId, waitlistRow) {
	const insert = await pool.query(
		`INSERT INTO tickets (event_id, student_id, status)
		 VALUES ($1, $2, 'CONFIRMED')
		 RETURNING *`,
		[eventId, waitlistRow.student_id]
	);

	await pool.query('DELETE FROM waitlist WHERE waitlist_id = $1', [waitlistRow.waitlist_id]);

	return insert.rows[0];
}

async function loadTicketForUser(ticketId, claims) {
	const user = await getUserIdForClaims(claims, claims.role);
	const result = await pool.query(
		`SELECT
			t.*,
			e.title AS event_title,
			e.event_date,
			e.venue AS event_venue,
			e.ticket_price AS event_price,
			e.poster_url,
			s.full_name AS student_name,
			s.email AS student_email
		 FROM tickets t
		 INNER JOIN events e ON e.event_id = t.event_id
		 INNER JOIN users s ON s.user_id = t.student_id
		 WHERE t.ticket_id = $1 AND (t.student_id = $2 OR $3 = 'admin')
		 LIMIT 1`,
		[ticketId, user.user_id, claims.role]
	);

	return { ticket: result.rows[0] || null, user };
}

exports.bookTicket = async (req, res) => {
	const client = await pool.connect();

	try {
		const { eventId } = req.body;
		if (!eventId) {
			return res.status(400).json({ success: false, error: 'eventId is required' });
		}

		const user = await getUserIdForClaims(req.user, 'student');
		await client.query('BEGIN');

		const event = await fetchEventForUpdate(client, eventId);
		if (!event) {
			await client.query('ROLLBACK');
			return res.status(404).json({ success: false, error: 'Event not found' });
		}

		if (!['APPROVED', 'LIVE'].includes(event.status)) {
			await client.query('ROLLBACK');
			return res.status(400).json({ success: false, error: 'Ticket sales are not open for this event' });
		}

		if (await hasTicketForEvent(client, eventId, user.user_id)) {
			await client.query('ROLLBACK');
			return res.status(409).json({ success: false, error: 'You already have a ticket for this event' });
		}

		if (await hasWaitlistEntry(client, eventId, user.user_id)) {
			await client.query('ROLLBACK');
			return res.status(409).json({ success: false, error: 'You are already on the waitlist' });
		}

		if (Number(event.remaining_capacity) <= 0) {
			const waitlist = await client.query('INSERT INTO waitlist (event_id, student_id) VALUES ($1, $2) RETURNING *', [eventId, user.user_id]);
			await client.query('COMMIT');
			return res.status(201).json({
				success: true,
				waitlisted: true,
				message: 'Event is full. You have been added to the waitlist.',
				waitlist: waitlist.rows[0]
			});
		}

		const ticket = await createConfirmedTicket(client, eventId, user.user_id);

		await client.query('UPDATE events SET remaining_capacity = remaining_capacity - 1 WHERE event_id = $1', [eventId]);
		await client.query('COMMIT');

		const qr = await persistTicketQr(ticket);
		const updatedTicket = await pool.query('SELECT * FROM tickets WHERE ticket_id = $1 LIMIT 1', [ticket.ticket_id]);

		return res.status(201).json({
			success: true,
			waitlisted: false,
			ticket: {
				...updatedTicket.rows[0],
				qr_code_url: qr.qrUrl
			}
		});
	} catch (error) {
		try {
			await client.query('ROLLBACK');
		} catch (rollbackError) {
			console.error(rollbackError);
		}
		res.status(500).json({ success: false, error: error.message });
	} finally {
		client.release();
	}
};

exports.joinWaitlist = async (req, res) => {
	try {
		const { eventId } = req.body;
		if (!eventId) {
			return res.status(400).json({ success: false, error: 'eventId is required' });
		}

		const user = await getUserIdForClaims(req.user, 'student');
		const existingTicket = await pool.query('SELECT 1 FROM tickets WHERE event_id = $1 AND student_id = $2 LIMIT 1', [eventId, user.user_id]);
		if (existingTicket.rows.length) {
			return res.status(409).json({ success: false, error: 'You already have a ticket for this event' });
		}

		const existingWaitlist = await pool.query('SELECT 1 FROM waitlist WHERE event_id = $1 AND student_id = $2 LIMIT 1', [eventId, user.user_id]);
		if (existingWaitlist.rows.length) {
			return res.status(409).json({ success: false, error: 'You are already on the waitlist' });
		}

		const result = await pool.query('INSERT INTO waitlist (event_id, student_id) VALUES ($1, $2) RETURNING *', [eventId, user.user_id]);
		res.status(201).json({ success: true, waitlist: result.rows[0] });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.cancelTicket = async (req, res) => {
	const client = await pool.connect();

	try {
		const { id } = req.params;
		const user = await getUserIdForClaims(req.user, req.user.role);
		await client.query('BEGIN');

		const ticketResult = await client.query(
			`SELECT t.*, e.total_capacity, e.remaining_capacity
			 FROM tickets t
			 INNER JOIN events e ON e.event_id = t.event_id
			 WHERE t.ticket_id = $1
			 FOR UPDATE`,
			[id]
		);

		if (!ticketResult.rows.length) {
			await client.query('ROLLBACK');
			return res.status(404).json({ success: false, error: 'Ticket not found' });
		}

		const ticket = ticketResult.rows[0];
		if (req.user.role !== 'admin' && Number(ticket.student_id) !== Number(user.user_id)) {
			await client.query('ROLLBACK');
			return res.status(403).json({ success: false, error: 'You can only cancel your own ticket' });
		}

		await client.query('UPDATE tickets SET status = $1 WHERE ticket_id = $2', ['CANCELLED', id]);
		await client.query('UPDATE events SET remaining_capacity = LEAST(total_capacity, remaining_capacity + 1) WHERE event_id = $1', [ticket.event_id]);

		const waitlistResult = await client.query('SELECT * FROM waitlist WHERE event_id = $1 ORDER BY joined_at ASC LIMIT 1', [ticket.event_id]);

		let promotedTicket = null;
		if (waitlistResult.rows.length) {
			promotedTicket = await confirmWaitlistedUser(ticket.event_id, waitlistResult.rows[0]);
			await client.query('UPDATE events SET remaining_capacity = remaining_capacity - 1 WHERE event_id = $1', [ticket.event_id]);
		}

		await client.query('COMMIT');

		if (promotedTicket) {
			await persistTicketQr(promotedTicket);
		}

		res.json({ success: true, message: 'Ticket cancelled successfully', promotedTicketId: promotedTicket?.ticket_id || null });
	} catch (error) {
		try {
			await client.query('ROLLBACK');
		} catch (rollbackError) {
			console.error(rollbackError);
		}
		res.status(500).json({ success: false, error: error.message });
	} finally {
		client.release();
	}
};

exports.getMyTickets = async (req, res) => {
	try {
		const user = await getUserIdForClaims(req.user, req.user.role);
		const studentId = req.user.role === 'admin' && req.query.studentId ? req.query.studentId : user.user_id;

		const result = await pool.query(
			`SELECT
				t.*,
				e.title AS event_title,
				e.event_date,
				e.venue AS event_venue,
				e.ticket_price AS event_price,
				e.poster_url,
				s.full_name AS student_name,
				s.email AS student_email
			 FROM tickets t
			 INNER JOIN events e ON e.event_id = t.event_id
			 INNER JOIN users s ON s.user_id = t.student_id
			 WHERE t.student_id = $1
			 ORDER BY t.purchase_date DESC`,
			[studentId]
		);

		res.json({ success: true, tickets: result.rows.map((row) => ({
			id: row.ticket_id,
			status: row.status,
			qrCodeUrl: row.qr_code_url,
			purchaseDate: row.purchase_date,
			event: {
				id: row.event_id,
				title: row.event_title,
				date: row.event_date,
				venue: row.event_venue,
				price: Number(row.event_price || 0),
				posterUrl: row.poster_url
			},
			student: {
				id: row.student_id,
				name: row.student_name,
				email: row.student_email
			}
		})) });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.getTicketQr = async (req, res) => {
	try {
		const { id } = req.params;
		const { ticket } = await loadTicketForUser(id, req.user);

		if (!ticket) {
			return res.status(404).json({ success: false, error: 'Ticket not found' });
		}

		res.json({ success: true, qrCodeUrl: ticket.qr_code_url });
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};

exports.getTicketPdf = async (req, res) => {
	try {
		const { id } = req.params;
		const { ticket, user } = await loadTicketForUser(id, req.user);

		if (!ticket) {
			return res.status(404).json({ success: false, error: 'Ticket not found' });
		}

		const qr = await createTicketQrCode({
			ticketId: ticket.ticket_id,
			eventId: ticket.event_id,
			studentId: ticket.student_id,
			ticketCode: `T-${ticket.ticket_id}`
		});

		const pdfBuffer = await buildTicketPdfBuffer({
			ticket,
			event: ticket,
			user,
			qrBuffer: qr.qrBuffer
		});

		res.setHeader('Content-Type', 'application/pdf');
		res.setHeader('Content-Disposition', `attachment; filename=ticket-${ticket.ticket_id}.pdf`);
		return res.send(pdfBuffer);
	} catch (error) {
		res.status(500).json({ success: false, error: error.message });
	}
};
